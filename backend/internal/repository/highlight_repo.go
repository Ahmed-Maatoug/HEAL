package repository

import (
	"context"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/neurovers/heal/backend/internal/domain"
)

type HighlightRepository struct {
	db *pgxpool.Pool
}

func NewHighlightRepository(db *pgxpool.Pool) *HighlightRepository {
	return &HighlightRepository{db: db}
}

// GetHighlightsByCourse retrieves all highlights for a user in a specific course
func (r *HighlightRepository) GetHighlightsByCourse(ctx context.Context, userID int64, certificationSlug, objectiveSlug string) ([]*domain.Highlight, error) {
	query := `
		SELECT id, user_id, certification_slug, objective_slug, course_id,
		       section_id, text, start_offset, end_offset, color, note,
		       created_at, updated_at
		FROM highlights
		WHERE user_id = $1 AND certification_slug = $2 AND objective_slug = $3
		ORDER BY created_at ASC`

	rows, err := r.db.Query(ctx, query, userID, certificationSlug, objectiveSlug)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var highlights []*domain.Highlight
	for rows.Next() {
		h := &domain.Highlight{}
		err := rows.Scan(
			&h.ID, &h.UserID, &h.CertificationSlug, &h.ObjectiveSlug, &h.CourseID,
			&h.SectionID, &h.Text, &h.StartOffset, &h.EndOffset, &h.Color, &h.Note,
			&h.CreatedAt, &h.UpdatedAt,
		)
		if err != nil {
			return nil, err
		}
		highlights = append(highlights, h)
	}

	if err = rows.Err(); err != nil {
		return nil, err
	}

	return highlights, nil
}

// GetHighlightByID retrieves a single highlight with ownership check
func (r *HighlightRepository) GetHighlightByID(ctx context.Context, id int64, userID int64) (*domain.Highlight, error) {
	query := `
		SELECT id, user_id, certification_slug, objective_slug, course_id,
		       section_id, text, start_offset, end_offset, color, note,
		       created_at, updated_at
		FROM highlights
		WHERE id = $1 AND user_id = $2`

	h := &domain.Highlight{}
	err := r.db.QueryRow(ctx, query, id, userID).Scan(
		&h.ID, &h.UserID, &h.CertificationSlug, &h.ObjectiveSlug, &h.CourseID,
		&h.SectionID, &h.Text, &h.StartOffset, &h.EndOffset, &h.Color, &h.Note,
		&h.CreatedAt, &h.UpdatedAt,
	)
	if err == pgx.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	return h, nil
}

// CreateHighlight creates a new highlight
func (r *HighlightRepository) CreateHighlight(ctx context.Context, h *domain.Highlight) error {
	query := `
		INSERT INTO highlights (user_id, certification_slug, objective_slug, course_id,
		                        section_id, text, start_offset, end_offset, color, note)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
		RETURNING id, created_at, updated_at`

	return r.db.QueryRow(ctx, query,
		h.UserID, h.CertificationSlug, h.ObjectiveSlug, h.CourseID,
		h.SectionID, h.Text, h.StartOffset, h.EndOffset, h.Color, h.Note,
	).Scan(&h.ID, &h.CreatedAt, &h.UpdatedAt)
}

// UpdateHighlight updates highlight color and note
func (r *HighlightRepository) UpdateHighlight(ctx context.Context, h *domain.Highlight) error {
	query := `
		UPDATE highlights
		SET color = $2, note = $3, updated_at = NOW()
		WHERE id = $1 AND user_id = $4
		RETURNING updated_at`

	err := r.db.QueryRow(ctx, query, h.ID, h.Color, h.Note, h.UserID).Scan(&h.UpdatedAt)
	if err == pgx.ErrNoRows {
		return nil // No rows affected means highlight doesn't exist or user doesn't own it
	}
	return err
}

// DeleteHighlight removes a highlight with ownership check
func (r *HighlightRepository) DeleteHighlight(ctx context.Context, id int64, userID int64) error {
	query := `DELETE FROM highlights WHERE id = $1 AND user_id = $2`
	_, err := r.db.Exec(ctx, query, id, userID)
	return err
}

// Annotation methods

// CreateAnnotation creates a new annotation for a highlight
func (r *HighlightRepository) CreateAnnotation(ctx context.Context, a *domain.HighlightAnnotation) error {
	query := `
		INSERT INTO highlight_annotations (highlight_id, content)
		VALUES ($1, $2)
		RETURNING id, created_at, updated_at`

	return r.db.QueryRow(ctx, query, a.HighlightID, a.Content).Scan(&a.ID, &a.CreatedAt, &a.UpdatedAt)
}

// GetAnnotationsByHighlight retrieves all annotations for a highlight
func (r *HighlightRepository) GetAnnotationsByHighlight(ctx context.Context, highlightID int64) ([]*domain.HighlightAnnotation, error) {
	query := `
		SELECT id, highlight_id, content, created_at, updated_at
		FROM highlight_annotations
		WHERE highlight_id = $1
		ORDER BY created_at ASC`

	rows, err := r.db.Query(ctx, query, highlightID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var annotations []*domain.HighlightAnnotation
	for rows.Next() {
		a := &domain.HighlightAnnotation{}
		if err := rows.Scan(&a.ID, &a.HighlightID, &a.Content, &a.CreatedAt, &a.UpdatedAt); err != nil {
			return nil, err
		}
		annotations = append(annotations, a)
	}

	if err = rows.Err(); err != nil {
		return nil, err
	}

	return annotations, nil
}

// UpdateAnnotation updates an annotation's content
func (r *HighlightRepository) UpdateAnnotation(ctx context.Context, a *domain.HighlightAnnotation) error {
	query := `
		UPDATE highlight_annotations
		SET content = $2, updated_at = NOW()
		WHERE id = $1
		RETURNING updated_at`

	err := r.db.QueryRow(ctx, query, a.ID, a.Content).Scan(&a.UpdatedAt)
	if err == pgx.ErrNoRows {
		return nil
	}
	return err
}

// DeleteAnnotation removes an annotation
func (r *HighlightRepository) DeleteAnnotation(ctx context.Context, id int64) error {
	query := `DELETE FROM highlight_annotations WHERE id = $1`
	_, err := r.db.Exec(ctx, query, id)
	return err
}

// Flashcard methods

// CreateFlashcard creates a new flashcard from a highlight
func (r *HighlightRepository) CreateFlashcard(ctx context.Context, f *domain.HighlightFlashcard) error {
	query := `
		INSERT INTO highlight_flashcards (highlight_id, front, back)
		VALUES ($1, $2, $3)
		RETURNING id, created_at`

	return r.db.QueryRow(ctx, query, f.HighlightID, f.Front, f.Back).Scan(&f.ID, &f.CreatedAt)
}

// GetFlashcardsByHighlight retrieves all flashcards for a highlight
func (r *HighlightRepository) GetFlashcardsByHighlight(ctx context.Context, highlightID int64) ([]*domain.HighlightFlashcard, error) {
	query := `
		SELECT id, highlight_id, front, back, created_at
		FROM highlight_flashcards
		WHERE highlight_id = $1
		ORDER BY created_at ASC`

	rows, err := r.db.Query(ctx, query, highlightID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var flashcards []*domain.HighlightFlashcard
	for rows.Next() {
		f := &domain.HighlightFlashcard{}
		if err := rows.Scan(&f.ID, &f.HighlightID, &f.Front, &f.Back, &f.CreatedAt); err != nil {
			return nil, err
		}
		flashcards = append(flashcards, f)
	}

	if err = rows.Err(); err != nil {
		return nil, err
	}

	return flashcards, nil
}

// Notebook methods

// CreateNotebookEntry creates a new notebook entry from a highlight
func (r *HighlightRepository) CreateNotebookEntry(ctx context.Context, n *domain.HighlightNotebookEntry) error {
	query := `
		INSERT INTO highlight_notebook_entries (highlight_id, content)
		VALUES ($1, $2)
		RETURNING id, created_at`

	return r.db.QueryRow(ctx, query, n.HighlightID, n.Content).Scan(&n.ID, &n.CreatedAt)
}

// GetNotebookEntriesByHighlight retrieves all notebook entries for a highlight
func (r *HighlightRepository) GetNotebookEntriesByHighlight(ctx context.Context, highlightID int64) ([]*domain.HighlightNotebookEntry, error) {
	query := `
		SELECT id, highlight_id, content, created_at
		FROM highlight_notebook_entries
		WHERE highlight_id = $1
		ORDER BY created_at ASC`

	rows, err := r.db.Query(ctx, query, highlightID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var entries []*domain.HighlightNotebookEntry
	for rows.Next() {
		n := &domain.HighlightNotebookEntry{}
		if err := rows.Scan(&n.ID, &n.HighlightID, &n.Content, &n.CreatedAt); err != nil {
			return nil, err
		}
		entries = append(entries, n)
	}

	if err = rows.Err(); err != nil {
		return nil, err
	}

	return entries, nil
}
