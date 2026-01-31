package repository

import (
	"context"
	"fmt"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/neurovers/heal/admin-backend/internal/domain"
)

type FlashcardRepository struct {
	db *pgxpool.Pool
}

func NewFlashcardRepository(db *pgxpool.Pool) *FlashcardRepository {
	return &FlashcardRepository{db: db}
}

// Deck methods
func (r *FlashcardRepository) GetAllDecks(ctx context.Context, params domain.PaginationParams, isPublic *bool) (*domain.PaginatedResult[domain.FlashcardDeck], error) {
	baseQuery := `FROM flashcard_decks d WHERE 1=1`
	args := []interface{}{}
	argIndex := 1

	if isPublic != nil {
		baseQuery += fmt.Sprintf(" AND is_public = $%d", argIndex)
		args = append(args, *isPublic)
		argIndex++
	}

	countQuery := "SELECT COUNT(*) " + baseQuery
	var totalCount int64
	if err := r.db.QueryRow(ctx, countQuery, args...).Scan(&totalCount); err != nil {
		return nil, fmt.Errorf("count decks: %w", err)
	}

	dataQuery := `SELECT d.id, d.owner_student_id, d.title, d.description, d.is_public, d.created_at, d.updated_at,
		(SELECT COUNT(*) FROM flashcards f WHERE f.deck_id = d.id) as card_count ` + baseQuery +
		fmt.Sprintf(" ORDER BY d.created_at DESC LIMIT $%d OFFSET $%d", argIndex, argIndex+1)
	args = append(args, params.PageSize, params.Offset())

	rows, err := r.db.Query(ctx, dataQuery, args...)
	if err != nil {
		return nil, fmt.Errorf("query decks: %w", err)
	}
	defer rows.Close()

	decks := []domain.FlashcardDeck{}
	for rows.Next() {
		var d domain.FlashcardDeck
		if err := rows.Scan(&d.ID, &d.StudentID, &d.Name, &d.Description, &d.IsPublic,
			&d.CreatedAt, &d.UpdatedAt, &d.CardCount); err != nil {
			return nil, fmt.Errorf("scan deck: %w", err)
		}
		decks = append(decks, d)
	}

	totalPages := int(totalCount) / params.PageSize
	if int(totalCount)%params.PageSize > 0 {
		totalPages++
	}

	return &domain.PaginatedResult[domain.FlashcardDeck]{
		Items:      decks,
		TotalCount: totalCount,
		Page:       params.Page,
		PageSize:   params.PageSize,
		TotalPages: totalPages,
	}, nil
}

func (r *FlashcardRepository) GetDeckByID(ctx context.Context, id int64) (*domain.FlashcardDeck, error) {
	query := `SELECT id, owner_student_id, title, description, is_public, created_at, updated_at,
		(SELECT COUNT(*) FROM flashcards f WHERE f.deck_id = flashcard_decks.id) as card_count
		FROM flashcard_decks WHERE id = $1`

	var d domain.FlashcardDeck
	err := r.db.QueryRow(ctx, query, id).Scan(&d.ID, &d.StudentID, &d.Name, &d.Description,
		&d.IsPublic, &d.CreatedAt, &d.UpdatedAt, &d.CardCount)
	if err != nil {
		if err == pgx.ErrNoRows {
			return nil, nil
		}
		return nil, fmt.Errorf("get deck by id: %w", err)
	}
	return &d, nil
}

func (r *FlashcardRepository) CreateDeck(ctx context.Context, d *domain.FlashcardDeck) error {
	query := `INSERT INTO flashcard_decks (student_id, name, description, is_public, created_at, updated_at)
		VALUES ($1, $2, $3, $4, NOW(), NOW()) RETURNING id, created_at, updated_at`
	return r.db.QueryRow(ctx, query, d.StudentID, d.Name, d.Description, d.IsPublic).Scan(&d.ID, &d.CreatedAt, &d.UpdatedAt)
}

func (r *FlashcardRepository) UpdateDeck(ctx context.Context, d *domain.FlashcardDeck) error {
	query := `UPDATE flashcard_decks SET name = $1, description = $2, is_public = $3, updated_at = NOW() WHERE id = $4`
	_, err := r.db.Exec(ctx, query, d.Name, d.Description, d.IsPublic, d.ID)
	return err
}

func (r *FlashcardRepository) DeleteDeck(ctx context.Context, id int64) error {
	// Delete cards first, then deck
	_, err := r.db.Exec(ctx, `DELETE FROM flashcards WHERE deck_id = $1`, id)
	if err != nil {
		return fmt.Errorf("delete cards: %w", err)
	}
	_, err = r.db.Exec(ctx, `DELETE FROM flashcard_decks WHERE id = $1`, id)
	return err
}

// Flashcard methods
func (r *FlashcardRepository) GetAllCards(ctx context.Context, params domain.PaginationParams, deckID int64) (*domain.PaginatedResult[domain.Flashcard], error) {
	baseQuery := `FROM flashcards WHERE deck_id = $1`
	args := []interface{}{deckID}

	countQuery := "SELECT COUNT(*) " + baseQuery
	var totalCount int64
	if err := r.db.QueryRow(ctx, countQuery, args...).Scan(&totalCount); err != nil {
		return nil, fmt.Errorf("count cards: %w", err)
	}

	dataQuery := `SELECT id, deck_id, front, back, question_id, lesson_id, tags, created_at, updated_at ` + baseQuery +
		` ORDER BY created_at DESC LIMIT $2 OFFSET $3`
	args = append(args, params.PageSize, params.Offset())

	rows, err := r.db.Query(ctx, dataQuery, args...)
	if err != nil {
		return nil, fmt.Errorf("query cards: %w", err)
	}
	defer rows.Close()

	cards := []domain.Flashcard{}
	for rows.Next() {
		var c domain.Flashcard
		if err := rows.Scan(&c.ID, &c.DeckID, &c.Front, &c.Back, &c.QuestionID, &c.LessonID,
			&c.Tags, &c.CreatedAt, &c.UpdatedAt); err != nil {
			return nil, fmt.Errorf("scan card: %w", err)
		}
		cards = append(cards, c)
	}

	totalPages := int(totalCount) / params.PageSize
	if int(totalCount)%params.PageSize > 0 {
		totalPages++
	}

	return &domain.PaginatedResult[domain.Flashcard]{
		Items:      cards,
		TotalCount: totalCount,
		Page:       params.Page,
		PageSize:   params.PageSize,
		TotalPages: totalPages,
	}, nil
}

func (r *FlashcardRepository) GetCardByID(ctx context.Context, id int64) (*domain.Flashcard, error) {
	query := `SELECT id, deck_id, front, back, question_id, lesson_id, tags, created_at, updated_at
		FROM flashcards WHERE id = $1`

	var c domain.Flashcard
	err := r.db.QueryRow(ctx, query, id).Scan(&c.ID, &c.DeckID, &c.Front, &c.Back, &c.QuestionID,
		&c.LessonID, &c.Tags, &c.CreatedAt, &c.UpdatedAt)
	if err != nil {
		if err == pgx.ErrNoRows {
			return nil, nil
		}
		return nil, fmt.Errorf("get card by id: %w", err)
	}
	return &c, nil
}

func (r *FlashcardRepository) CreateCard(ctx context.Context, c *domain.Flashcard) error {
	query := `INSERT INTO flashcards (deck_id, front, back, question_id, lesson_id, tags, created_at, updated_at)
		VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW()) RETURNING id, created_at, updated_at`
	return r.db.QueryRow(ctx, query, c.DeckID, c.Front, c.Back, c.QuestionID, c.LessonID,
		c.Tags).Scan(&c.ID, &c.CreatedAt, &c.UpdatedAt)
}

func (r *FlashcardRepository) UpdateCard(ctx context.Context, c *domain.Flashcard) error {
	query := `UPDATE flashcards SET front = $1, back = $2, question_id = $3, lesson_id = $4,
		tags = $5, updated_at = NOW() WHERE id = $6`
	_, err := r.db.Exec(ctx, query, c.Front, c.Back, c.QuestionID, c.LessonID, c.Tags, c.ID)
	return err
}

func (r *FlashcardRepository) DeleteCard(ctx context.Context, id int64) error {
	_, err := r.db.Exec(ctx, `DELETE FROM flashcards WHERE id = $1`, id)
	return err
}

func (r *FlashcardRepository) BulkCreateCards(ctx context.Context, cards []domain.Flashcard) error {
	tx, err := r.db.Begin(ctx)
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)

	for i := range cards {
		c := &cards[i]
		err := tx.QueryRow(ctx, `INSERT INTO flashcards (deck_id, front, back, question_id,
			lesson_id, tags, created_at, updated_at)
			VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW()) RETURNING id, created_at, updated_at`,
			c.DeckID, c.Front, c.Back, c.QuestionID, c.LessonID, c.Tags).Scan(&c.ID, &c.CreatedAt, &c.UpdatedAt)
		if err != nil {
			return fmt.Errorf("create card: %w", err)
		}
	}

	return tx.Commit(ctx)
}
