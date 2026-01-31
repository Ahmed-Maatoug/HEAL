package repository

import (
	"context"

	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/neurovers/heal/backend/internal/domain"
)

type NoteRepository struct {
	db *pgxpool.Pool
}

func NewNoteRepository(db *pgxpool.Pool) *NoteRepository {
	return &NoteRepository{db: db}
}

func (r *NoteRepository) GetNotesByStudent(ctx context.Context, studentID int64, limit, offset int) ([]*domain.Note, int, error) {
	// Get total count
	var total int
	err := r.db.QueryRow(ctx, "SELECT COUNT(*) FROM notes WHERE owner_student_id = $1", studentID).Scan(&total)
	if err != nil {
		return nil, 0, err
	}

	query := `
		SELECT id, owner_student_id, title, content, color, tags, is_pinned, is_favorite,
		       specialty_id, module_id, chapter_id, lesson_id, source_reference, created_at, updated_at
		FROM notes
		WHERE owner_student_id = $1
		ORDER BY is_pinned DESC, updated_at DESC
		LIMIT $2 OFFSET $3`

	rows, err := r.db.Query(ctx, query, studentID, limit, offset)
	if err != nil {
		return nil, 0, err
	}
	defer rows.Close()

	var notes []*domain.Note
	for rows.Next() {
		n := &domain.Note{}
		err := rows.Scan(
			&n.ID, &n.OwnerStudentID, &n.Title, &n.Content, &n.Color, &n.Tags,
			&n.IsPinned, &n.IsFavorite, &n.SpecialtyID, &n.ModuleID, &n.ChapterID,
			&n.LessonID, &n.SourceReference, &n.CreatedAt, &n.UpdatedAt,
		)
		if err != nil {
			return nil, 0, err
		}
		notes = append(notes, n)
	}
	return notes, total, nil
}

func (r *NoteRepository) GetNoteByID(ctx context.Context, id int64) (*domain.Note, error) {
	query := `
		SELECT id, owner_student_id, title, content, color, tags, is_pinned, is_favorite,
		       specialty_id, module_id, chapter_id, lesson_id, source_reference, created_at, updated_at
		FROM notes
		WHERE id = $1`

	n := &domain.Note{}
	err := r.db.QueryRow(ctx, query, id).Scan(
		&n.ID, &n.OwnerStudentID, &n.Title, &n.Content, &n.Color, &n.Tags,
		&n.IsPinned, &n.IsFavorite, &n.SpecialtyID, &n.ModuleID, &n.ChapterID,
		&n.LessonID, &n.SourceReference, &n.CreatedAt, &n.UpdatedAt,
	)
	if err != nil {
		return nil, err
	}
	return n, nil
}

func (r *NoteRepository) CreateNote(ctx context.Context, n *domain.Note) error {
	query := `
		INSERT INTO notes (owner_student_id, title, content, color, tags, is_pinned, is_favorite,
		                   specialty_id, module_id, chapter_id, lesson_id, source_reference)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
		RETURNING id, created_at, updated_at`

	return r.db.QueryRow(ctx, query,
		n.OwnerStudentID, n.Title, n.Content, n.Color, n.Tags, n.IsPinned, n.IsFavorite,
		n.SpecialtyID, n.ModuleID, n.ChapterID, n.LessonID, n.SourceReference,
	).Scan(&n.ID, &n.CreatedAt, &n.UpdatedAt)
}

func (r *NoteRepository) UpdateNote(ctx context.Context, n *domain.Note) error {
	query := `
		UPDATE notes
		SET title = $2, content = $3, color = $4, tags = $5, updated_at = NOW()
		WHERE id = $1
		RETURNING updated_at`

	return r.db.QueryRow(ctx, query,
		n.ID, n.Title, n.Content, n.Color, n.Tags,
	).Scan(&n.UpdatedAt)
}

func (r *NoteRepository) DeleteNote(ctx context.Context, id int64) error {
	_, err := r.db.Exec(ctx, "DELETE FROM notes WHERE id = $1", id)
	return err
}

func (r *NoteRepository) PinNote(ctx context.Context, id int64, pinned bool) (*domain.Note, error) {
	query := `
		UPDATE notes SET is_pinned = $2, updated_at = NOW() WHERE id = $1
		RETURNING id, owner_student_id, title, content, color, tags, is_pinned, is_favorite,
		          specialty_id, module_id, chapter_id, lesson_id, source_reference, created_at, updated_at`

	n := &domain.Note{}
	err := r.db.QueryRow(ctx, query, id, pinned).Scan(
		&n.ID, &n.OwnerStudentID, &n.Title, &n.Content, &n.Color, &n.Tags,
		&n.IsPinned, &n.IsFavorite, &n.SpecialtyID, &n.ModuleID, &n.ChapterID,
		&n.LessonID, &n.SourceReference, &n.CreatedAt, &n.UpdatedAt,
	)
	if err != nil {
		return nil, err
	}
	return n, nil
}

func (r *NoteRepository) FavoriteNote(ctx context.Context, id int64, favorite bool) (*domain.Note, error) {
	query := `
		UPDATE notes SET is_favorite = $2, updated_at = NOW() WHERE id = $1
		RETURNING id, owner_student_id, title, content, color, tags, is_pinned, is_favorite,
		          specialty_id, module_id, chapter_id, lesson_id, source_reference, created_at, updated_at`

	n := &domain.Note{}
	err := r.db.QueryRow(ctx, query, id, favorite).Scan(
		&n.ID, &n.OwnerStudentID, &n.Title, &n.Content, &n.Color, &n.Tags,
		&n.IsPinned, &n.IsFavorite, &n.SpecialtyID, &n.ModuleID, &n.ChapterID,
		&n.LessonID, &n.SourceReference, &n.CreatedAt, &n.UpdatedAt,
	)
	if err != nil {
		return nil, err
	}
	return n, nil
}

func (r *NoteRepository) GetTags(ctx context.Context, studentID int64) ([]string, error) {
	query := `
		SELECT DISTINCT unnest(tags) as tag
		FROM notes
		WHERE owner_student_id = $1
		ORDER BY tag`

	rows, err := r.db.Query(ctx, query, studentID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var tags []string
	for rows.Next() {
		var tag string
		if err := rows.Scan(&tag); err != nil {
			return nil, err
		}
		tags = append(tags, tag)
	}
	return tags, nil
}

func (r *NoteRepository) GetStats(ctx context.Context, studentID int64) (total, pinned, favorites int, err error) {
	query := `
		SELECT
			COUNT(*) as total,
			COUNT(*) FILTER (WHERE is_pinned = true) as pinned,
			COUNT(*) FILTER (WHERE is_favorite = true) as favorites
		FROM notes
		WHERE owner_student_id = $1`

	err = r.db.QueryRow(ctx, query, studentID).Scan(&total, &pinned, &favorites)
	return
}

func (r *NoteRepository) DuplicateNote(ctx context.Context, noteID int64, studentID int64) (*domain.Note, error) {
	source, err := r.GetNoteByID(ctx, noteID)
	if err != nil {
		return nil, err
	}

	newNote := &domain.Note{
		OwnerStudentID:  studentID,
		Title:           source.Title + " (Copy)",
		Content:         source.Content,
		Color:           source.Color,
		Tags:            source.Tags,
		IsPinned:        false,
		IsFavorite:      false,
		SpecialtyID:     source.SpecialtyID,
		ModuleID:        source.ModuleID,
		ChapterID:       source.ChapterID,
		LessonID:        source.LessonID,
		SourceReference: source.SourceReference,
	}

	err = r.CreateNote(ctx, newNote)
	if err != nil {
		return nil, err
	}
	return newNote, nil
}
