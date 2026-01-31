package repository

import (
	"context"
	"fmt"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
)

type NotesRepository struct {
	db *pgxpool.Pool
}

func NewNotesRepository(db *pgxpool.Pool) *NotesRepository {
	return &NotesRepository{db: db}
}

type Note struct {
	ID           int64     `json:"id"`
	StudentID    int64     `json:"studentId"`
	StudentName  string    `json:"studentName"`
	StudentEmail string    `json:"studentEmail"`
	LessonID     *int64    `json:"lessonId,omitempty"`
	LessonTitle  *string   `json:"lessonTitle,omitempty"`
	ChapterID    *int64    `json:"chapterId,omitempty"`
	ChapterTitle *string   `json:"chapterTitle,omitempty"`
	Title        string    `json:"title"`
	Content      string    `json:"content"`
	Tags         []string  `json:"tags"`
	Color        string    `json:"color"`
	IsPinned     bool      `json:"isPinned"`
	IsFavorite   bool      `json:"isFavorite"`
	CreatedAt    time.Time `json:"createdAt"`
	UpdatedAt    time.Time `json:"updatedAt"`
}

type NoteFilter struct {
	Page      int
	PageSize  int
	StudentID *int64
}

type PaginatedNotes struct {
	Items      []Note `json:"items"`
	TotalCount int64  `json:"totalCount"`
	Page       int    `json:"page"`
	PageSize   int    `json:"pageSize"`
	TotalPages int    `json:"totalPages"`
}

func (r *NotesRepository) GetAllNotes(ctx context.Context, filter NoteFilter) (*PaginatedNotes, error) {
	// Count total
	countQuery := `SELECT COUNT(*) FROM notes n`
	args := []interface{}{}
	argPos := 1

	if filter.StudentID != nil {
		countQuery += fmt.Sprintf(" WHERE n.owner_student_id = $%d", argPos)
		args = append(args, *filter.StudentID)
		argPos++
	}

	var totalCount int64
	if err := r.db.QueryRow(ctx, countQuery, args...).Scan(&totalCount); err != nil {
		return nil, fmt.Errorf("count notes: %w", err)
	}

	// Main query
	query := `
		SELECT
			n.id, n.owner_student_id,
			u.first_name || ' ' || u.last_name as student_name,
			u.email as student_email,
			n.lesson_id, l.title as lesson_title,
			n.chapter_id, c.title as chapter_title,
			n.title, COALESCE(n.content, '') as content,
			COALESCE(n.tags, '{}') as tags,
			COALESCE(n.color, '#ffffff') as color,
			COALESCE(n.is_pinned, false) as is_pinned,
			COALESCE(n.is_favorite, false) as is_favorite,
			n.created_at, n.updated_at
		FROM notes n
		JOIN students st ON n.owner_student_id = st.id
		JOIN users u ON st.user_id = u.id
		LEFT JOIN lessons l ON n.lesson_id = l.id
		LEFT JOIN chapters c ON n.chapter_id = c.id
		WHERE 1=1`

	args = []interface{}{}
	argPos = 1

	if filter.StudentID != nil {
		query += fmt.Sprintf(" AND n.owner_student_id = $%d", argPos)
		args = append(args, *filter.StudentID)
		argPos++
	}

	query += " ORDER BY n.created_at DESC"
	query += fmt.Sprintf(" LIMIT $%d OFFSET $%d", argPos, argPos+1)
	args = append(args, filter.PageSize, (filter.Page-1)*filter.PageSize)

	rows, err := r.db.Query(ctx, query, args...)
	if err != nil {
		return nil, fmt.Errorf("query notes: %w", err)
	}
	defer rows.Close()

	notes := []Note{}
	for rows.Next() {
		var n Note
		if err := rows.Scan(
			&n.ID, &n.StudentID, &n.StudentName, &n.StudentEmail,
			&n.LessonID, &n.LessonTitle,
			&n.ChapterID, &n.ChapterTitle,
			&n.Title, &n.Content, &n.Tags, &n.Color,
			&n.IsPinned, &n.IsFavorite,
			&n.CreatedAt, &n.UpdatedAt,
		); err != nil {
			return nil, fmt.Errorf("scan note: %w", err)
		}
		notes = append(notes, n)
	}

	totalPages := int(totalCount) / filter.PageSize
	if int(totalCount)%filter.PageSize > 0 {
		totalPages++
	}

	return &PaginatedNotes{
		Items:      notes,
		TotalCount: totalCount,
		Page:       filter.Page,
		PageSize:   filter.PageSize,
		TotalPages: totalPages,
	}, nil
}

func (r *NotesRepository) GetNoteByID(ctx context.Context, id int64) (*Note, error) {
	query := `
		SELECT
			n.id, n.owner_student_id,
			u.first_name || ' ' || u.last_name as student_name,
			u.email as student_email,
			n.lesson_id, l.title as lesson_title,
			n.chapter_id, c.title as chapter_title,
			n.title, COALESCE(n.content, '') as content,
			COALESCE(n.tags, '{}') as tags,
			COALESCE(n.color, '#ffffff') as color,
			COALESCE(n.is_pinned, false) as is_pinned,
			COALESCE(n.is_favorite, false) as is_favorite,
			n.created_at, n.updated_at
		FROM notes n
		JOIN students st ON n.owner_student_id = st.id
		JOIN users u ON st.user_id = u.id
		LEFT JOIN lessons l ON n.lesson_id = l.id
		LEFT JOIN chapters c ON n.chapter_id = c.id
		WHERE n.id = $1`

	var n Note
	if err := r.db.QueryRow(ctx, query, id).Scan(
		&n.ID, &n.StudentID, &n.StudentName, &n.StudentEmail,
		&n.LessonID, &n.LessonTitle,
		&n.ChapterID, &n.ChapterTitle,
		&n.Title, &n.Content, &n.Tags, &n.Color,
		&n.IsPinned, &n.IsFavorite,
		&n.CreatedAt, &n.UpdatedAt,
	); err != nil {
		return nil, fmt.Errorf("get note: %w", err)
	}

	return &n, nil
}
