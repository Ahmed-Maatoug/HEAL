package main

import (
	"bufio"
	"context"
	"encoding/json"
	"fmt"
	"log"
	"os"
	"regexp"
	"strings"

	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/joho/godotenv"
	"github.com/ledongthuc/pdf"
)

func main() {
	// Load .env file
	if err := godotenv.Load(); err != nil {
		log.Println("No .env file found, using environment variables")
	}

	// Build database URL
	dbURL := fmt.Sprintf("postgres://%s:%s@%s:%s/%s?sslmode=%s",
		getEnv("DB_USER", "heal"),
		getEnv("DB_PASSWORD", "heal"),
		getEnv("DB_HOST", "localhost"),
		getEnv("DB_PORT", "5432"),
		getEnv("DB_NAME", "healapp"),
		getEnv("DB_SSL_MODE", "disable"),
	)

	// Connect to database
	ctx := context.Background()
	pool, err := pgxpool.New(ctx, dbURL)
	if err != nil {
		log.Fatalf("Failed to connect to database: %v", err)
	}
	defer pool.Close()

	log.Println("Connected to database")

	// Run seeders
	if err := seedUniversities(ctx, pool); err != nil {
		log.Fatalf("Failed to seed universities: %v", err)
	}

	if err := seedSpecialties(ctx, pool); err != nil {
		log.Fatalf("Failed to seed specialties: %v", err)
	}

	if err := seedCertificationDays(ctx, pool); err != nil {
		log.Fatalf("Failed to seed certification days: %v", err)
	}

	if err := seedSubscriptionPlans(ctx, pool); err != nil {
		log.Fatalf("Failed to seed subscription plans: %v", err)
	}

	if err := seedSampleContent(ctx, pool); err != nil {
		log.Fatalf("Failed to seed sample content: %v", err)
	}

	// Seed from classification file if paths are provided
	classificationPath := getEnv("CLASSIFICATION_PATH", "/home/hamza/Documents/WORK/NeuroVers/heal/docs/certif_classification.txt")
	coursPath := getEnv("COURS_PDF_PATH", "/home/hamza/Documents/WORK/NeuroVers/new/cours.pdf")
	seriePath := getEnv("SERIE_PDF_PATH", "/home/hamza/Documents/WORK/NeuroVers/new/serie.pdf")
	examPath := getEnv("EXAM_PDF_PATH", "/home/hamza/Documents/WORK/NeuroVers/new/exam.pdf")

	if err := seedFromClassification(ctx, pool, classificationPath, coursPath, seriePath, examPath); err != nil {
		log.Fatalf("Failed to seed from classification: %v", err)
	}

	// Seed F.M.Tunis 2026 Jour 1 exam
	if err := SeedTunis2026Exam(ctx, pool); err != nil {
		log.Fatalf("Failed to seed F.M.Tunis 2026 exam: %v", err)
	}

	log.Println("Seeding completed successfully!")
}

func getEnv(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return defaultValue
}

func seedUniversities(ctx context.Context, pool *pgxpool.Pool) error {
	log.Println("Seeding universities...")

	universities := []struct {
		Name string
		Code string
		City string
	}{
		{"Faculté de Médecine de Tunis", "FMT", "Tunis"},
		{"Faculté de Médecine de Sfax", "FMS", "Sfax"},
		{"Faculté de Médecine de Sousse", "FMSS", "Sousse"},
		{"Faculté de Médecine de Monastir", "FMM", "Monastir"},
		{"Faculté de Médecine Ibn El Jazzar de Sousse", "FMIJS", "Sousse"},
	}

	for _, u := range universities {
		_, err := pool.Exec(ctx, `
			INSERT INTO universities (name, code, city, country)
			VALUES ($1, $2, $3, 'Tunisia')
			ON CONFLICT (code) DO NOTHING`,
			u.Name, u.Code, u.City)
		if err != nil {
			return err
		}
	}

	log.Printf("Seeded %d universities", len(universities))
	return nil
}

func seedSpecialties(ctx context.Context, pool *pgxpool.Pool) error {
	log.Println("Seeding specialties...")

	specialties := []struct {
		Code        string
		Title       string
		Description string
		Price       float64
	}{
		{"CARDIO", "Cardiologie", "Étude du cœur et des vaisseaux sanguins", 99.00},
		{"NEURO", "Neurologie", "Étude du système nerveux", 99.00},
		{"PNEUMO", "Pneumologie", "Étude des poumons et des voies respiratoires", 99.00},
		{"GASTRO", "Gastro-entérologie", "Étude du système digestif", 99.00},
		{"NEPHRO", "Néphrologie", "Étude des reins", 99.00},
		{"ENDOC", "Endocrinologie", "Étude du système endocrinien", 99.00},
		{"HEMATO", "Hématologie", "Étude du sang", 99.00},
		{"RHUMA", "Rhumatologie", "Étude des articulations et des muscles", 99.00},
		{"DERMA", "Dermatologie", "Étude de la peau", 99.00},
		{"INFEC", "Maladies Infectieuses", "Étude des maladies infectieuses", 99.00},
		{"PEDIA", "Pédiatrie", "Médecine de l'enfant", 99.00},
		{"GYNECO", "Gynécologie-Obstétrique", "Santé de la femme", 99.00},
		{"PSYCH", "Psychiatrie", "Santé mentale", 99.00},
		{"UROLO", "Urologie", "Étude du système urinaire", 99.00},
		{"ORL", "ORL", "Oto-rhino-laryngologie", 99.00},
		{"OPHTA", "Ophtalmologie", "Étude des yeux", 99.00},
	}

	for _, s := range specialties {
		_, err := pool.Exec(ctx, `
			INSERT INTO specialties (code, title, description, price, status)
			VALUES ($1, $2, $3, $4, 'ACTIVE')
			ON CONFLICT (code) DO NOTHING`,
			s.Code, s.Title, s.Description, s.Price)
		if err != nil {
			return err
		}
	}

	log.Printf("Seeded %d specialties", len(specialties))
	return nil
}

func seedCertificationDays(ctx context.Context, pool *pgxpool.Pool) error {
	log.Println("Seeding certification days and specialties...")

	// Certification Days
	days := []struct {
		Name     string
		NameFr   string
		Sequence int
	}{
		{"Day 1", "Jour 1", 1},
		{"Day 2", "Jour 2", 2},
	}

	for _, d := range days {
		_, err := pool.Exec(ctx, `
			INSERT INTO certification_days (name, name_fr, sequence)
			VALUES ($1, $2, $3)
			ON CONFLICT DO NOTHING`,
			d.Name, d.NameFr, d.Sequence)
		if err != nil {
			return err
		}
	}

	// Get day IDs
	var day1ID, day2ID int64
	pool.QueryRow(ctx, "SELECT id FROM certification_days WHERE sequence = 1").Scan(&day1ID)
	pool.QueryRow(ctx, "SELECT id FROM certification_days WHERE sequence = 2").Scan(&day2ID)

	// Certification Specialties for Day 1
	day1Specs := []struct {
		Name     string
		Slug     string
		Sequence int
	}{
		{"Cardiologie", "cardiologie", 1},
		{"Pneumologie", "pneumologie", 2},
		{"Gastro-entérologie", "gastro-enterologie", 3},
		{"Neurologie", "neurologie", 4},
		{"Néphrologie", "nephrologie", 5},
		{"Endocrinologie", "endocrinologie", 6},
		{"Hématologie", "hematologie", 7},
		{"Rhumatologie", "rhumatologie", 8},
	}

	// Certification Specialties for Day 2
	day2Specs := []struct {
		Name     string
		Slug     string
		Sequence int
	}{
		{"Pédiatrie", "pediatrie", 1},
		{"Gynécologie-Obstétrique", "gynecologie-obstetrique", 2},
		{"Psychiatrie", "psychiatrie", 3},
		{"Dermatologie", "dermatologie", 4},
		{"Maladies Infectieuses", "maladies-infectieuses", 5},
		{"Urologie", "urologie", 6},
		{"ORL", "orl", 7},
		{"Ophtalmologie", "ophtalmologie", 8},
	}

	for _, s := range day1Specs {
		_, err := pool.Exec(ctx, `
			INSERT INTO certification_specialties (day_id, name, slug, sequence, is_active)
			VALUES ($1, $2, $3, $4, true)
			ON CONFLICT (slug) DO NOTHING`,
			day1ID, s.Name, s.Slug, s.Sequence)
		if err != nil {
			return err
		}
	}

	for _, s := range day2Specs {
		_, err := pool.Exec(ctx, `
			INSERT INTO certification_specialties (day_id, name, slug, sequence, is_active)
			VALUES ($1, $2, $3, $4, true)
			ON CONFLICT (slug) DO NOTHING`,
			day2ID, s.Name, s.Slug, s.Sequence)
		if err != nil {
			return err
		}
	}

	log.Printf("Seeded %d certification days with specialties", len(days))
	return nil
}

func seedSubscriptionPlans(ctx context.Context, pool *pgxpool.Pool) error {
	log.Println("Seeding subscription plans...")

	plans := []struct {
		Code         string
		Name         string
		Description  string
		PriceTND     float64
		DurationDays int
		Features     string
	}{
		{
			"MONTHLY",
			"Abonnement Mensuel",
			"Accès complet pendant 1 mois",
			29.00,
			30,
			`["Accès illimité aux cours", "QBank complet", "Flashcards", "Support prioritaire"]`,
		},
		{
			"QUARTERLY",
			"Abonnement Trimestriel",
			"Accès complet pendant 3 mois - Économisez 15%",
			74.00,
			90,
			`["Accès illimité aux cours", "QBank complet", "Flashcards", "Support prioritaire", "Examens blancs"]`,
		},
		{
			"YEARLY",
			"Abonnement Annuel",
			"Accès complet pendant 1 an - Économisez 30%",
			249.00,
			365,
			`["Accès illimité aux cours", "QBank complet", "Flashcards", "Support prioritaire", "Examens blancs", "Certificat de completion"]`,
		},
	}

	for _, p := range plans {
		_, err := pool.Exec(ctx, `
			INSERT INTO subscription_plans (code, name, description, price_tnd, duration_days, features, is_active)
			VALUES ($1, $2, $3, $4, $5, $6::jsonb, true)
			ON CONFLICT (code) DO UPDATE SET
				name = EXCLUDED.name,
				description = EXCLUDED.description,
				price_tnd = EXCLUDED.price_tnd,
				duration_days = EXCLUDED.duration_days,
				features = EXCLUDED.features`,
			p.Code, p.Name, p.Description, p.PriceTND, p.DurationDays, p.Features)
		if err != nil {
			return err
		}
	}

	log.Printf("Seeded %d subscription plans", len(plans))
	return nil
}

func seedSampleContent(ctx context.Context, pool *pgxpool.Pool) error {
	log.Println("Seeding sample content (modules, chapters, lessons, exams)...")

	// Get Cardiology specialty ID
	var cardioID int64
	err := pool.QueryRow(ctx, "SELECT id FROM specialties WHERE code = 'CARDIO'").Scan(&cardioID)
	if err != nil {
		return fmt.Errorf("cardiology specialty not found: %v", err)
	}

	// Create sample module
	var moduleID int64
	err = pool.QueryRow(ctx, `
		INSERT INTO modules (specialty_id, title, description, sequence, estimated_hours)
		VALUES ($1, 'Douleurs thoraciques', 'Évaluation et prise en charge des douleurs thoraciques', 1, 4.0)
		ON CONFLICT DO NOTHING
		RETURNING id`,
		cardioID).Scan(&moduleID)
	if err != nil {
		// Module might already exist, try to get it
		pool.QueryRow(ctx, "SELECT id FROM modules WHERE specialty_id = $1 AND sequence = 1", cardioID).Scan(&moduleID)
	}

	if moduleID == 0 {
		log.Println("Sample module already exists, skipping content seeding")
		return nil
	}

	// Create sample chapters
	chapters := []struct {
		Title    string
		Sequence int
	}{
		{"Introduction aux douleurs thoraciques", 1},
		{"Diagnostic différentiel", 2},
		{"Examens complémentaires", 3},
		{"Prise en charge thérapeutique", 4},
	}

	for _, c := range chapters {
		var chapterID int64
		err := pool.QueryRow(ctx, `
			INSERT INTO chapters (module_id, title, sequence)
			VALUES ($1, $2, $3)
			RETURNING id`,
			moduleID, c.Title, c.Sequence).Scan(&chapterID)
		if err != nil {
			continue
		}

		// Create sample lessons for each chapter
		lessons := []struct {
			Title           string
			DurationMinutes int
		}{
			{fmt.Sprintf("%s - Partie 1", c.Title), 15},
			{fmt.Sprintf("%s - Partie 2", c.Title), 15},
		}

		for i, l := range lessons {
			_, err := pool.Exec(ctx, `
				INSERT INTO lessons (chapter_id, title, sequence, media_type, duration_minutes, is_mandatory)
				VALUES ($1, $2, $3, 'VIDEO', $4, true)`,
				chapterID, l.Title, i+1, l.DurationMinutes)
			if err != nil {
				continue
			}
		}
	}

	// Create sample exam
	var examID int64
	err = pool.QueryRow(ctx, `
		INSERT INTO exams (title, description, specialty_id, module_id, exam_type, time_limit_minutes, max_score, passing_score, status)
		VALUES ('QCM Douleurs thoraciques', 'Test de connaissances sur les douleurs thoraciques', $1, $2, 'MODULE_EXAM', 30, 100, 60, 'ACTIVE')
		RETURNING id`,
		cardioID, moduleID).Scan(&examID)
	if err != nil {
		log.Println("Sample exam already exists")
		return nil
	}

	// Create sample questions
	questions := []struct {
		Text       string
		Type       string
		Difficulty string
		Points     int
	}{
		{"Quel est le signe principal de l'infarctus du myocarde ?", "SINGLE_CHOICE", "MEDIUM", 5},
		{"Parmi les propositions suivantes, lesquelles sont des causes de douleur thoracique ?", "MULTIPLE_CHOICE", "MEDIUM", 5},
		{"L'ECG est toujours anormal lors d'un infarctus du myocarde.", "TRUE_FALSE", "EASY", 5},
		{"Quelle est la première étape de la prise en charge d'une douleur thoracique aiguë ?", "SINGLE_CHOICE", "HARD", 10},
		{"Quels examens complémentaires sont indiqués en première intention ?", "MULTIPLE_CHOICE", "MEDIUM", 5},
	}

	for i, q := range questions {
		var questionID int64
		err := pool.QueryRow(ctx, `
			INSERT INTO questions (exam_id, question_text, question_type, difficulty, points, sequence)
			VALUES ($1, $2, $3, $4, $5, $6)
			RETURNING id`,
			examID, q.Text, q.Type, q.Difficulty, q.Points, i+1).Scan(&questionID)
		if err != nil {
			continue
		}

		// Create sample answers based on question type
		if q.Type == "TRUE_FALSE" {
			pool.Exec(ctx, `
				INSERT INTO answers (question_id, answer_text, is_correct, sequence)
				VALUES ($1, 'Vrai', false, 1), ($1, 'Faux', true, 2)`,
				questionID)
		} else {
			answers := []struct {
				Text      string
				IsCorrect bool
			}{
				{"Option A - Réponse correcte", true},
				{"Option B - Réponse incorrecte", false},
				{"Option C - Réponse incorrecte", false},
				{"Option D - Réponse incorrecte", false},
			}
			for j, a := range answers {
				pool.Exec(ctx, `
					INSERT INTO answers (question_id, answer_text, is_correct, sequence)
					VALUES ($1, $2, $3, $4)`,
					questionID, a.Text, a.IsCorrect, j+1)
			}
		}
	}

	// Create certification series for cardiology
	var certSpecID int64
	pool.QueryRow(ctx, "SELECT id FROM certification_specialties WHERE slug = 'cardiologie'").Scan(&certSpecID)

	if certSpecID > 0 && examID > 0 {
		_, err = pool.Exec(ctx, `
			INSERT INTO certification_series (certification_specialty_id, exam_id, name, slug, description, estimated_time_minutes, difficulty, sequence, is_active)
			VALUES ($1, $2, 'S1 - Douleurs thoraciques aigues', 's1-douleurs-thoraciques', 'Série sur les douleurs thoraciques aiguës', 30, 'MEDIUM', 1, true)
			ON CONFLICT DO NOTHING`,
			certSpecID, examID)
		if err != nil {
			log.Printf("Error creating certification series: %v", err)
		}
	}

	// Create sample flashcard deck
	_, err = pool.Exec(ctx, `
		INSERT INTO flashcard_decks (title, description, specialty_id, module_id, difficulty, is_public)
		VALUES ('Cardiologie - Douleurs thoraciques', 'Flashcards pour réviser les douleurs thoraciques', $1, $2, 'MEDIUM', true)
		ON CONFLICT DO NOTHING`,
		cardioID, moduleID)

	// Get the deck ID and add some cards
	var deckID int64
	pool.QueryRow(ctx, "SELECT id FROM flashcard_decks WHERE specialty_id = $1 AND is_public = true LIMIT 1", cardioID).Scan(&deckID)

	if deckID > 0 {
		flashcards := []struct {
			Front string
			Back  string
		}{
			{"Quels sont les 3 signes typiques de l'infarctus du myocarde ?", "1. Douleur thoracique constrictive\n2. Irradiation au bras gauche\n3. Durée > 20 minutes"},
			{"Que signifie STEMI ?", "ST-Elevation Myocardial Infarction - Infarctus du myocarde avec sus-décalage du segment ST"},
			{"Délai cible pour la reperfusion en cas de STEMI ?", "< 90 minutes (porte-ballon) ou < 120 minutes (porte-aiguille) pour la fibrinolyse"},
			{"Biomarqueur le plus spécifique de l'infarctus ?", "Troponine cardiaque (TnI ou TnT)"},
			{"Traitement initial de l'angor instable ?", "MONA: Morphine, Oxygène, Nitré, Aspirine"},
		}

		for i, f := range flashcards {
			pool.Exec(ctx, `
				INSERT INTO flashcards (deck_id, front_content, back_content, sequence, ease_factor, interval_days)
				VALUES ($1, $2, $3, $4, 2.5, 0)
				ON CONFLICT DO NOTHING`,
				deckID, f.Front, f.Back, i+1)
		}
	}

	log.Println("Seeded sample content successfully")
	return nil
}

// ClassificationData represents the parsed classification structure
type ClassificationData struct {
	Days []DayData
}

type DayData struct {
	Name        string
	Specialties []SpecialtyData
}

type SpecialtyData struct {
	Name       string
	Objectives []string
}

// PDFContent holds extracted PDF content
type PDFContent struct {
	Type          string `json:"type"`
	SourceFile    string `json:"sourceFile"`
	ExtractedText string `json:"extractedText"`
	PageCount     int    `json:"pageCount"`
}

// parseClassificationFile parses the certif_classification.txt file
func parseClassificationFile(filePath string) (*ClassificationData, error) {
	file, err := os.Open(filePath)
	if err != nil {
		return nil, fmt.Errorf("failed to open classification file: %w", err)
	}
	defer file.Close()

	data := &ClassificationData{}
	var currentDay *DayData
	var currentSpecialty *SpecialtyData

	dayPattern := regexp.MustCompile(`^\*\*(?:DAY\s*\d+|J\d+)\*\*$`)
	specialtyPattern := regexp.MustCompile(`^\*\s+\*\*(.+?)\s*==\*\*$`)
	objectivePattern := regexp.MustCompile(`^\s+\*\s+(.+)$`)

	scanner := bufio.NewScanner(file)
	for scanner.Scan() {
		line := scanner.Text()

		// Skip empty lines and separators
		if strings.TrimSpace(line) == "" || strings.TrimSpace(line) == "---" {
			continue
		}

		// Check for day header
		if dayPattern.MatchString(strings.TrimSpace(line)) {
			if currentDay != nil && currentSpecialty != nil {
				currentDay.Specialties = append(currentDay.Specialties, *currentSpecialty)
				currentSpecialty = nil
			}
			if currentDay != nil {
				data.Days = append(data.Days, *currentDay)
			}
			dayName := strings.TrimSpace(line)
			dayName = strings.Trim(dayName, "*")
			currentDay = &DayData{Name: dayName}
			continue
		}

		// Check for specialty
		if matches := specialtyPattern.FindStringSubmatch(line); len(matches) > 1 {
			if currentDay != nil && currentSpecialty != nil {
				currentDay.Specialties = append(currentDay.Specialties, *currentSpecialty)
			}
			currentSpecialty = &SpecialtyData{Name: strings.TrimSpace(matches[1])}
			continue
		}

		// Check for objective
		if matches := objectivePattern.FindStringSubmatch(line); len(matches) > 1 {
			if currentSpecialty != nil {
				currentSpecialty.Objectives = append(currentSpecialty.Objectives, strings.TrimSpace(matches[1]))
			}
			continue
		}
	}

	// Add last specialty and day
	if currentDay != nil {
		if currentSpecialty != nil {
			currentDay.Specialties = append(currentDay.Specialties, *currentSpecialty)
		}
		data.Days = append(data.Days, *currentDay)
	}

	if err := scanner.Err(); err != nil {
		return nil, fmt.Errorf("error reading classification file: %w", err)
	}

	return data, nil
}

// extractPDFText extracts text content from a PDF file
func extractPDFText(filePath string) (*PDFContent, error) {
	f, r, err := pdf.Open(filePath)
	if err != nil {
		return nil, fmt.Errorf("failed to open PDF: %w", err)
	}
	defer f.Close()

	var textBuilder strings.Builder
	pageCount := r.NumPage()

	for pageNum := 1; pageNum <= pageCount; pageNum++ {
		p := r.Page(pageNum)
		if p.V.IsNull() {
			continue
		}

		text, err := p.GetPlainText(nil)
		if err != nil {
			continue
		}
		textBuilder.WriteString(text)
		textBuilder.WriteString("\n\n")
	}

	// Determine content type from file name
	contentType := "cours"
	if strings.Contains(strings.ToLower(filePath), "serie") {
		contentType = "serie"
	} else if strings.Contains(strings.ToLower(filePath), "exam") {
		contentType = "exam"
	}

	return &PDFContent{
		Type:          contentType,
		SourceFile:    filePath,
		ExtractedText: textBuilder.String(),
		PageCount:     pageCount,
	}, nil
}

// seedFromClassification seeds the database from the classification file and PDFs
func seedFromClassification(ctx context.Context, pool *pgxpool.Pool, classificationPath, coursPath, seriePath, examPath string) error {
	log.Println("Seeding content from classification file...")

	// Parse classification file
	data, err := parseClassificationFile(classificationPath)
	if err != nil {
		return fmt.Errorf("failed to parse classification: %w", err)
	}

	log.Printf("Parsed %d days from classification file", len(data.Days))

	// Extract PDF content
	var coursContent, serieContent, examContent *PDFContent

	if coursPath != "" {
		coursContent, err = extractPDFText(coursPath)
		if err != nil {
			log.Printf("Warning: Failed to extract cours PDF: %v", err)
		} else {
			log.Printf("Extracted cours PDF: %d pages", coursContent.PageCount)
		}
	}

	if seriePath != "" {
		serieContent, err = extractPDFText(seriePath)
		if err != nil {
			log.Printf("Warning: Failed to extract serie PDF: %v", err)
		} else {
			log.Printf("Extracted serie PDF: %d pages", serieContent.PageCount)
		}
	}

	if examPath != "" {
		examContent, err = extractPDFText(examPath)
		if err != nil {
			log.Printf("Warning: Failed to extract exam PDF: %v", err)
		} else {
			log.Printf("Extracted exam PDF: %d pages", examContent.PageCount)
		}
	}

	// Create specialties from days
	for dayIdx, day := range data.Days {
		dayNum := dayIdx + 1
		specialtyCode := fmt.Sprintf("RESIDANAT_J%d", dayNum)
		specialtyTitle := fmt.Sprintf("Résidanat - Jour %d", dayNum)

		// Create or get specialty
		var specialtyID int64
		err := pool.QueryRow(ctx, `
			INSERT INTO specialties (code, title, description, price, status)
			VALUES ($1, $2, $3, 0, 'ACTIVE')
			ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title
			RETURNING id`,
			specialtyCode, specialtyTitle, fmt.Sprintf("Programme du Jour %d du Résidanat", dayNum),
		).Scan(&specialtyID)
		if err != nil {
			return fmt.Errorf("failed to create specialty %s: %w", specialtyCode, err)
		}

		log.Printf("Created specialty: %s (ID: %d) with %d medical specialties", specialtyTitle, specialtyID, len(day.Specialties))

		// Create modules from medical specialties
		for specIdx, spec := range day.Specialties {
			// Create module
			var moduleID int64
			err := pool.QueryRow(ctx, `
				INSERT INTO modules (specialty_id, title, description, sequence, estimated_hours)
				VALUES ($1, $2, $3, $4, $5)
				ON CONFLICT DO NOTHING
				RETURNING id`,
				specialtyID, spec.Name, fmt.Sprintf("Module: %s", spec.Name), specIdx+1, float64(len(spec.Objectives)*2),
			).Scan(&moduleID)
			if err != nil {
				// Module might already exist
				pool.QueryRow(ctx, `SELECT id FROM modules WHERE specialty_id = $1 AND title = $2`, specialtyID, spec.Name).Scan(&moduleID)
				if moduleID == 0 {
					log.Printf("Warning: Could not create/get module %s", spec.Name)
					continue
				}
			}

			log.Printf("  Module: %s (ID: %d) with %d objectives", spec.Name, moduleID, len(spec.Objectives))

			// Create chapters from objectives
			for objIdx, objective := range spec.Objectives {
				var chapterID int64
				err := pool.QueryRow(ctx, `
					INSERT INTO chapters (module_id, title, description, sequence)
					VALUES ($1, $2, $3, $4)
					ON CONFLICT DO NOTHING
					RETURNING id`,
					moduleID, objective, fmt.Sprintf("Objectif: %s", objective), objIdx+1,
				).Scan(&chapterID)
				if err != nil {
					// Chapter might already exist
					pool.QueryRow(ctx, `SELECT id FROM chapters WHERE module_id = $1 AND title = $2`, moduleID, objective).Scan(&chapterID)
					if chapterID == 0 {
						continue
					}
				}

				// Create lessons for cours, serie, exam
				lessonTypes := []struct {
					title       string
					mediaType   string
					content     *PDFContent
					sequence    int
				}{
					{fmt.Sprintf("Cours: %s", objective), "PDF", coursContent, 1},
					{fmt.Sprintf("Série QCM: %s", objective), "PDF", serieContent, 2},
					{fmt.Sprintf("Examen: %s", objective), "PDF", examContent, 3},
				}

				for _, lt := range lessonTypes {
					var contentJSON []byte
					if lt.content != nil {
						// Create content JSON specific to this lesson
						lessonContent := PDFContent{
							Type:          lt.content.Type,
							SourceFile:    lt.content.SourceFile,
							ExtractedText: lt.content.ExtractedText,
							PageCount:     lt.content.PageCount,
						}
						contentJSON, _ = json.Marshal(lessonContent)
					}

					_, err := pool.Exec(ctx, `
						INSERT INTO lessons (chapter_id, title, description, sequence, media_type, duration_minutes, is_mandatory, content_json)
						VALUES ($1, $2, $3, $4, $5, 30, true, $6)
						ON CONFLICT DO NOTHING`,
						chapterID, lt.title, fmt.Sprintf("Contenu pour %s", objective), lt.sequence, lt.mediaType, contentJSON,
					)
					if err != nil {
						log.Printf("Warning: Could not create lesson %s: %v", lt.title, err)
					}
				}
			}
		}
	}

	// Count what was seeded
	var specialtyCount, moduleCount, chapterCount, lessonCount int
	pool.QueryRow(ctx, `SELECT COUNT(*) FROM specialties WHERE code LIKE 'RESIDANAT%'`).Scan(&specialtyCount)
	pool.QueryRow(ctx, `SELECT COUNT(*) FROM modules m JOIN specialties s ON m.specialty_id = s.id WHERE s.code LIKE 'RESIDANAT%'`).Scan(&moduleCount)
	pool.QueryRow(ctx, `SELECT COUNT(*) FROM chapters c JOIN modules m ON c.module_id = m.id JOIN specialties s ON m.specialty_id = s.id WHERE s.code LIKE 'RESIDANAT%'`).Scan(&chapterCount)
	pool.QueryRow(ctx, `SELECT COUNT(*) FROM lessons l JOIN chapters c ON l.chapter_id = c.id JOIN modules m ON c.module_id = m.id JOIN specialties s ON m.specialty_id = s.id WHERE s.code LIKE 'RESIDANAT%'`).Scan(&lessonCount)

	log.Printf("Seeded from classification: %d specialties, %d modules, %d chapters, %d lessons", specialtyCount, moduleCount, chapterCount, lessonCount)

	return nil
}
