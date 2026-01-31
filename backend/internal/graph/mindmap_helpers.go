package graph

import (
	"fmt"
	"strings"
)

// ============================================
// DAY CLASSIFICATION DATA (mirrors frontend)
// ============================================

// certificationData represents a certification with its objectives
type certificationData struct {
	Name       string
	Slug       string
	Color      string
	Objectives []string
}

// dayData represents a day with its certifications
type dayData struct {
	Label          string
	Certifications []certificationData
}

// dayClassification - exact mirror of frontend DAY_CLASSIFICATION
var dayClassification = map[int]dayData{
	1: {
		Label: "Jour 1",
		Certifications: []certificationData{
			{Name: "Cardiologie – CCV", Slug: "cardiologie-ccv", Color: "#ef4444", Objectives: []string{
				"Ischémie aiguë des membres",
				"Syndromes coronariens aigus",
				"Endocardites infectieuses",
				"Douleurs thoraciques aiguës",
				"Maladies veineuses thrombo-emboliques",
				"Hypertension artérielle",
			}},
			{Name: "Chirurgie Générale", Slug: "chirurgie-generale", Color: "#f97316", Objectives: []string{
				"Occlusions intestinales aiguës",
				"Hémorragies digestives",
				"Hydatidoses hépatiques et pulmonaires",
				"Péritonites aiguës",
				"Cancers colorectaux",
				"Appendicite aiguë",
			}},
			{Name: "Gastro-entérologie", Slug: "gastro-enterologie", Color: "#eab308", Objectives: []string{
				"Hépatites virales",
				"Diarrhées chroniques",
				"Ictères",
				"Ulcère gastrique et duodénal",
			}},
			{Name: "Gynécologie – Obstétrique", Slug: "gynecologie-obstetrique", Color: "#ec4899", Objectives: []string{
				"Cancer du col de l'utérus",
				"Métrorragies",
				"Cancer du sein",
				"Contraception",
				"Prééclampsies et éclampsies",
				"Grossesse extra-utérine",
			}},
			{Name: "Neurologie", Slug: "neurologie", Color: "#8b5cf6", Objectives: []string{
				"Accident vasculaire cérébral",
				"Céphalées",
				"Épilepsies",
			}},
			{Name: "ORL et Ophtalmologie", Slug: "orl-ophtalmologie", Color: "#06b6d4", Objectives: []string{
				"Cancer du cavum",
				"Œil rouge",
				"Dysphagies",
				"Infections des voies aériennes supérieures",
			}},
			{Name: "Pneumologie", Slug: "pneumologie", Color: "#3b82f6", Objectives: []string{
				"Infections respiratoires basses",
				"Tuberculose pulmonaire commune",
				"Broncho-pneumopathie chronique obstructive (BPCO)",
				"Cancers broncho-pulmonaires",
				"Asthme",
			}},
			{Name: "Psychiatrie", Slug: "psychiatrie", Color: "#a855f7", Objectives: []string{
				"États confusionnels",
				"Troubles anxieux",
				"Troubles de l'humeur",
				"Schizophrénie",
			}},
		},
	},
	2: {
		Label: "Jour 2",
		Certifications: []certificationData{
			{Name: "Endocrinologie", Slug: "endocrinologie", Color: "#f59e0b", Objectives: []string{
				"Hyperthyroïdies",
				"Hypothyroïdies de l'enfant et de l'adulte",
				"Diabète sucré",
				"Dyslipidémies",
				"Hypercalcémies",
				"Insuffisance surrénalienne aiguë",
			}},
			{Name: "Hématologie", Slug: "hematologie", Color: "#dc2626", Objectives: []string{
				"Purpuras",
				"Splénomégalies",
				"Transfusion sanguine",
				"Anémies",
				"Adénopathies superficielles",
			}},
			{Name: "Maladies Infectieuses", Slug: "maladies-infectieuses", Color: "#16a34a", Objectives: []string{
				"Méningites bactériennes",
				"Méningites virales",
				"Infections sexuellement transmissibles (IST)",
			}},
			{Name: "Néphrologie", Slug: "nephrologie", Color: "#0891b2", Objectives: []string{
				"Troubles de l'hydratation et dyskaliémies",
				"Troubles acido-basiques",
				"Hématuries",
				"Insuffisance rénale aiguë",
				"Œdèmes",
			}},
			{Name: "Orthopédie – Rhumatologie", Slug: "orthopedie-rhumatologie", Color: "#78716c", Objectives: []string{
				"Polyarthrite rhumatoïde",
				"Arthrite septique",
				"Fractures ouvertes de la jambe",
			}},
			{Name: "Pédiatrie", Slug: "pediatrie", Color: "#f472b6", Objectives: []string{
				"Vaccinations",
				"Bronchiolite",
				"Déshydratation aiguë de l'enfant",
			}},
			{Name: "Réanimation – Urgences", Slug: "reanimation-urgences", Color: "#b91c1c", Objectives: []string{
				"Coma",
				"Prise en charge de la douleur aiguë",
				"Brûlures cutanées",
				"État de choc hémorragique",
				"Traumatisme crânien",
				"État de choc cardiogénique",
				"Intoxications aiguës",
				"États septiques graves",
				"Arrêt cardio-respiratoire",
				"Polytraumatismes",
			}},
			{Name: "Urologie", Slug: "urologie", Color: "#7c3aed", Objectives: []string{
				"Infections urinaires",
				"Lithiases urinaires",
				"Tumeur de la prostate",
			}},
		},
	},
}

// toSlug converts a string to a URL-friendly slug
func toSlug(s string) string {
	s = strings.ToLower(s)
	// Simple normalization - remove accents and special chars
	replacer := strings.NewReplacer(
		"é", "e", "è", "e", "ê", "e", "ë", "e",
		"à", "a", "â", "a", "ä", "a",
		"î", "i", "ï", "i",
		"ô", "o", "ö", "o", "œ", "oe",
		"ù", "u", "û", "u", "ü", "u",
		"ç", "c",
		"–", "-", "—", "-",
		" ", "-", "'", "", "(", "", ")", "",
	)
	s = replacer.Replace(s)
	// Remove consecutive hyphens and trim
	for strings.Contains(s, "--") {
		s = strings.ReplaceAll(s, "--", "-")
	}
	s = strings.Trim(s, "-")
	return s
}

// parseIDMindMap converts string ID to int64
func parseIDMindMap(id string) (int64, error) {
	var result int64
	_, err := fmt.Sscanf(id, "%d", &result)
	return result, err
}
