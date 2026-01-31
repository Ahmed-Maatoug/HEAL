package repository

import (
	"context"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/neurovers/heal/backend/internal/domain"
)

type FlashcardRepository struct {
	db *pgxpool.Pool
}

func NewFlashcardRepository(db *pgxpool.Pool) *FlashcardRepository {
	return &FlashcardRepository{db: db}
}

// Deck operations

func (r *FlashcardRepository) GetDecksByStudent(ctx context.Context, studentID int64) ([]*domain.FlashcardDeck, error) {
	query := `
		SELECT id, owner_student_id, title, description, specialty_id, module_id,
		       difficulty, is_public, created_at, updated_at
		FROM flashcard_decks
		WHERE owner_student_id = $1
		ORDER BY updated_at DESC`

	rows, err := r.db.Query(ctx, query, studentID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var decks []*domain.FlashcardDeck
	for rows.Next() {
		d := &domain.FlashcardDeck{}
		err := rows.Scan(
			&d.ID, &d.OwnerStudentID, &d.Title, &d.Description, &d.SpecialtyID,
			&d.ModuleID, &d.Difficulty, &d.IsPublic, &d.CreatedAt, &d.UpdatedAt,
		)
		if err != nil {
			return nil, err
		}
		decks = append(decks, d)
	}
	return decks, nil
}

func (r *FlashcardRepository) GetPublicDecks(ctx context.Context) ([]*domain.FlashcardDeck, error) {
	query := `
		SELECT id, owner_student_id, title, description, specialty_id, module_id,
		       difficulty, is_public, created_at, updated_at
		FROM flashcard_decks
		WHERE is_public = true
		ORDER BY created_at DESC`

	rows, err := r.db.Query(ctx, query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var decks []*domain.FlashcardDeck
	for rows.Next() {
		d := &domain.FlashcardDeck{}
		err := rows.Scan(
			&d.ID, &d.OwnerStudentID, &d.Title, &d.Description, &d.SpecialtyID,
			&d.ModuleID, &d.Difficulty, &d.IsPublic, &d.CreatedAt, &d.UpdatedAt,
		)
		if err != nil {
			return nil, err
		}
		decks = append(decks, d)
	}
	return decks, nil
}

func (r *FlashcardRepository) GetDeckByID(ctx context.Context, id int64) (*domain.FlashcardDeck, error) {
	query := `
		SELECT id, owner_student_id, title, description, specialty_id, module_id,
		       difficulty, is_public, created_at, updated_at
		FROM flashcard_decks
		WHERE id = $1`

	d := &domain.FlashcardDeck{}
	err := r.db.QueryRow(ctx, query, id).Scan(
		&d.ID, &d.OwnerStudentID, &d.Title, &d.Description, &d.SpecialtyID,
		&d.ModuleID, &d.Difficulty, &d.IsPublic, &d.CreatedAt, &d.UpdatedAt,
	)
	if err != nil {
		return nil, err
	}
	return d, nil
}

func (r *FlashcardRepository) CreateDeck(ctx context.Context, d *domain.FlashcardDeck) error {
	query := `
		INSERT INTO flashcard_decks (owner_student_id, title, description, specialty_id, module_id, difficulty, is_public)
		VALUES ($1, $2, $3, $4, $5, $6, $7)
		RETURNING id, created_at, updated_at`

	return r.db.QueryRow(ctx, query,
		d.OwnerStudentID, d.Title, d.Description, d.SpecialtyID,
		d.ModuleID, d.Difficulty, d.IsPublic,
	).Scan(&d.ID, &d.CreatedAt, &d.UpdatedAt)
}

func (r *FlashcardRepository) UpdateDeck(ctx context.Context, d *domain.FlashcardDeck) error {
	query := `
		UPDATE flashcard_decks
		SET title = $2, description = $3, specialty_id = $4, module_id = $5,
		    difficulty = $6, is_public = $7, updated_at = NOW()
		WHERE id = $1
		RETURNING updated_at`

	return r.db.QueryRow(ctx, query,
		d.ID, d.Title, d.Description, d.SpecialtyID,
		d.ModuleID, d.Difficulty, d.IsPublic,
	).Scan(&d.UpdatedAt)
}

func (r *FlashcardRepository) DeleteDeck(ctx context.Context, id int64) error {
	_, err := r.db.Exec(ctx, "DELETE FROM flashcard_decks WHERE id = $1", id)
	return err
}

func (r *FlashcardRepository) GetDeckCardCount(ctx context.Context, deckID int64) (int, error) {
	var count int
	err := r.db.QueryRow(ctx, "SELECT COUNT(*) FROM flashcards WHERE deck_id = $1", deckID).Scan(&count)
	return count, err
}

func (r *FlashcardRepository) CopyDeck(ctx context.Context, sourceDeckID int64, newOwnerID int64) (*domain.FlashcardDeck, error) {
	// Get source deck
	source, err := r.GetDeckByID(ctx, sourceDeckID)
	if err != nil {
		return nil, err
	}

	// Create new deck
	newDeck := &domain.FlashcardDeck{
		OwnerStudentID: &newOwnerID,
		Title:          source.Title + " (Copy)",
		Description:    source.Description,
		SpecialtyID:    source.SpecialtyID,
		ModuleID:       source.ModuleID,
		Difficulty:     source.Difficulty,
		IsPublic:       false,
	}
	if err := r.CreateDeck(ctx, newDeck); err != nil {
		return nil, err
	}

	// Copy all cards
	cards, err := r.GetCardsByDeck(ctx, sourceDeckID)
	if err != nil {
		return nil, err
	}

	for _, card := range cards {
		newCard := &domain.Flashcard{
			DeckID:       newDeck.ID,
			FrontContent: card.FrontContent,
			BackContent:  card.BackContent,
			Hint:         card.Hint,
			EaseFactor:   2.5,
			IntervalDays: 0,
		}
		if err := r.CreateCard(ctx, newCard); err != nil {
			return nil, err
		}
	}

	return newDeck, nil
}

// Card operations

func (r *FlashcardRepository) GetCardsByDeck(ctx context.Context, deckID int64) ([]*domain.Flashcard, error) {
	query := `
		SELECT id, deck_id, front_content, back_content, hint, sequence,
		       ease_factor, interval_days, repetitions, next_review_at,
		       review_count, correct_count, is_mastered, created_at, updated_at
		FROM flashcards
		WHERE deck_id = $1
		ORDER BY sequence`

	rows, err := r.db.Query(ctx, query, deckID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var cards []*domain.Flashcard
	for rows.Next() {
		c := &domain.Flashcard{}
		err := rows.Scan(
			&c.ID, &c.DeckID, &c.FrontContent, &c.BackContent, &c.Hint, &c.Sequence,
			&c.EaseFactor, &c.IntervalDays, &c.Repetitions, &c.NextReviewAt,
			&c.ReviewCount, &c.CorrectCount, &c.IsMastered, &c.CreatedAt, &c.UpdatedAt,
		)
		if err != nil {
			return nil, err
		}
		cards = append(cards, c)
	}
	return cards, nil
}

func (r *FlashcardRepository) GetCardByID(ctx context.Context, id int64) (*domain.Flashcard, error) {
	query := `
		SELECT id, deck_id, front_content, back_content, hint, sequence,
		       ease_factor, interval_days, repetitions, next_review_at,
		       review_count, correct_count, is_mastered, created_at, updated_at
		FROM flashcards
		WHERE id = $1`

	c := &domain.Flashcard{}
	err := r.db.QueryRow(ctx, query, id).Scan(
		&c.ID, &c.DeckID, &c.FrontContent, &c.BackContent, &c.Hint, &c.Sequence,
		&c.EaseFactor, &c.IntervalDays, &c.Repetitions, &c.NextReviewAt,
		&c.ReviewCount, &c.CorrectCount, &c.IsMastered, &c.CreatedAt, &c.UpdatedAt,
	)
	if err != nil {
		return nil, err
	}
	return c, nil
}

func (r *FlashcardRepository) CreateCard(ctx context.Context, c *domain.Flashcard) error {
	// Get next sequence number
	var maxSeq int
	r.db.QueryRow(ctx, "SELECT COALESCE(MAX(sequence), 0) FROM flashcards WHERE deck_id = $1", c.DeckID).Scan(&maxSeq)
	c.Sequence = maxSeq + 1

	query := `
		INSERT INTO flashcards (deck_id, front_content, back_content, hint, sequence, ease_factor, interval_days)
		VALUES ($1, $2, $3, $4, $5, 2.5, 0)
		RETURNING id, created_at, updated_at`

	return r.db.QueryRow(ctx, query,
		c.DeckID, c.FrontContent, c.BackContent, c.Hint, c.Sequence,
	).Scan(&c.ID, &c.CreatedAt, &c.UpdatedAt)
}

func (r *FlashcardRepository) UpdateCard(ctx context.Context, c *domain.Flashcard) error {
	query := `
		UPDATE flashcards
		SET front_content = $2, back_content = $3, hint = $4, updated_at = NOW()
		WHERE id = $1
		RETURNING updated_at`

	return r.db.QueryRow(ctx, query,
		c.ID, c.FrontContent, c.BackContent, c.Hint,
	).Scan(&c.UpdatedAt)
}

func (r *FlashcardRepository) DeleteCard(ctx context.Context, id int64) error {
	_, err := r.db.Exec(ctx, "DELETE FROM flashcards WHERE id = $1", id)
	return err
}

func (r *FlashcardRepository) GetDueCards(ctx context.Context, studentID int64, deckID *int64) ([]*domain.Flashcard, error) {
	var query string
	var args []interface{}

	if deckID != nil {
		query = `
			SELECT f.id, f.deck_id, f.front_content, f.back_content, f.hint, f.sequence,
			       f.ease_factor, f.interval_days, f.repetitions, f.next_review_at,
			       f.review_count, f.correct_count, f.is_mastered, f.created_at, f.updated_at
			FROM flashcards f
			JOIN flashcard_decks d ON f.deck_id = d.id
			WHERE d.owner_student_id = $1 AND f.deck_id = $2
			  AND (f.next_review_at IS NULL OR f.next_review_at <= NOW())
			  AND f.is_mastered = false
			ORDER BY f.next_review_at NULLS FIRST`
		args = []interface{}{studentID, *deckID}
	} else {
		query = `
			SELECT f.id, f.deck_id, f.front_content, f.back_content, f.hint, f.sequence,
			       f.ease_factor, f.interval_days, f.repetitions, f.next_review_at,
			       f.review_count, f.correct_count, f.is_mastered, f.created_at, f.updated_at
			FROM flashcards f
			JOIN flashcard_decks d ON f.deck_id = d.id
			WHERE d.owner_student_id = $1
			  AND (f.next_review_at IS NULL OR f.next_review_at <= NOW())
			  AND f.is_mastered = false
			ORDER BY f.next_review_at NULLS FIRST`
		args = []interface{}{studentID}
	}

	rows, err := r.db.Query(ctx, query, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var cards []*domain.Flashcard
	for rows.Next() {
		c := &domain.Flashcard{}
		err := rows.Scan(
			&c.ID, &c.DeckID, &c.FrontContent, &c.BackContent, &c.Hint, &c.Sequence,
			&c.EaseFactor, &c.IntervalDays, &c.Repetitions, &c.NextReviewAt,
			&c.ReviewCount, &c.CorrectCount, &c.IsMastered, &c.CreatedAt, &c.UpdatedAt,
		)
		if err != nil {
			return nil, err
		}
		cards = append(cards, c)
	}
	return cards, nil
}

// ReviewCard updates card based on review quality using SM-2 algorithm
func (r *FlashcardRepository) ReviewCard(ctx context.Context, cardID int64, quality int) (*domain.Flashcard, error) {
	// Get current card
	card, err := r.GetCardByID(ctx, cardID)
	if err != nil {
		return nil, err
	}

	// SM-2 algorithm implementation
	// quality: 1 = AGAIN, 2 = HARD, 3 = GOT_IT
	ef := card.EaseFactor
	interval := card.IntervalDays
	reps := card.Repetitions

	if quality < 2 {
		// Failed - reset
		reps = 0
		interval = 1
	} else {
		// Calculate new ease factor
		if quality == 2 {
			ef = ef - 0.15
		} else {
			ef = ef + 0.1
		}
		if ef < 1.3 {
			ef = 1.3
		}

		// Calculate new interval
		if reps == 0 {
			interval = 1
		} else if reps == 1 {
			interval = 6
		} else {
			interval = int(float64(interval) * ef)
		}
		reps++
	}

	// Check mastery (5+ correct reviews)
	correctCount := card.CorrectCount
	if quality >= 2 {
		correctCount++
	}
	isMastered := correctCount >= 5

	nextReview := time.Now().Add(time.Duration(interval) * 24 * time.Hour)

	query := `
		UPDATE flashcards
		SET ease_factor = $2, interval_days = $3, repetitions = $4,
		    next_review_at = $5, review_count = review_count + 1,
		    correct_count = $6, is_mastered = $7, updated_at = NOW()
		WHERE id = $1
		RETURNING ease_factor, interval_days, repetitions, next_review_at, review_count, correct_count, is_mastered, updated_at`

	err = r.db.QueryRow(ctx, query,
		cardID, ef, interval, reps, nextReview, correctCount, isMastered,
	).Scan(
		&card.EaseFactor, &card.IntervalDays, &card.Repetitions,
		&card.NextReviewAt, &card.ReviewCount, &card.CorrectCount,
		&card.IsMastered, &card.UpdatedAt,
	)
	if err != nil {
		return nil, err
	}

	return card, nil
}

// Settings operations

func (r *FlashcardRepository) GetSettings(ctx context.Context, userID int64) (*domain.FlashcardSettings, error) {
	query := `
		SELECT user_id, again_interval_minutes, hard_interval_minutes, got_it_interval_minutes,
		       enable_adaptive_intervals, mastery_threshold, updated_at
		FROM flashcard_settings
		WHERE user_id = $1`

	s := &domain.FlashcardSettings{}
	err := r.db.QueryRow(ctx, query, userID).Scan(
		&s.UserID, &s.AgainIntervalMinutes, &s.HardIntervalMinutes, &s.GotItIntervalMinutes,
		&s.EnableAdaptiveIntervals, &s.MasteryThreshold, &s.UpdatedAt,
	)
	if err != nil {
		// Return default settings if not found
		return &domain.FlashcardSettings{
			UserID:                  userID,
			AgainIntervalMinutes:    1,
			HardIntervalMinutes:     10,
			GotItIntervalMinutes:    1440,
			EnableAdaptiveIntervals: true,
			MasteryThreshold:        5,
		}, nil
	}
	return s, nil
}

func (r *FlashcardRepository) UpsertSettings(ctx context.Context, s *domain.FlashcardSettings) error {
	query := `
		INSERT INTO flashcard_settings (user_id, again_interval_minutes, hard_interval_minutes,
		                                got_it_interval_minutes, enable_adaptive_intervals, mastery_threshold)
		VALUES ($1, $2, $3, $4, $5, $6)
		ON CONFLICT (user_id) DO UPDATE SET
		    again_interval_minutes = EXCLUDED.again_interval_minutes,
		    hard_interval_minutes = EXCLUDED.hard_interval_minutes,
		    got_it_interval_minutes = EXCLUDED.got_it_interval_minutes,
		    enable_adaptive_intervals = EXCLUDED.enable_adaptive_intervals,
		    mastery_threshold = EXCLUDED.mastery_threshold,
		    updated_at = NOW()
		RETURNING updated_at`

	return r.db.QueryRow(ctx, query,
		s.UserID, s.AgainIntervalMinutes, s.HardIntervalMinutes,
		s.GotItIntervalMinutes, s.EnableAdaptiveIntervals, s.MasteryThreshold,
	).Scan(&s.UpdatedAt)
}

// Stats

func (r *FlashcardRepository) GetDeckStats(ctx context.Context, deckID int64) (mastered, due, newCount int, err error) {
	query := `
		SELECT
			COUNT(*) FILTER (WHERE is_mastered = true) as mastered,
			COUNT(*) FILTER (WHERE is_mastered = false AND next_review_at IS NOT NULL AND next_review_at <= NOW()) as due,
			COUNT(*) FILTER (WHERE is_mastered = false AND next_review_at IS NULL) as new
		FROM flashcards
		WHERE deck_id = $1`

	err = r.db.QueryRow(ctx, query, deckID).Scan(&mastered, &due, &newCount)
	return
}
