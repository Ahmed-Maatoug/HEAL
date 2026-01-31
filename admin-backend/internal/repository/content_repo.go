package repository

import (
	"context"
	"fmt"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/neurovers/heal/admin-backend/internal/domain"
)

type ContentRepository struct {
	db *pgxpool.Pool
}

func NewContentRepository(db *pgxpool.Pool) *ContentRepository {
	return &ContentRepository{db: db}
}

// Specialty methods
func (r *ContentRepository) GetAllSpecialties(ctx context.Context, params domain.PaginationParams, status string) (*domain.PaginatedResult[domain.Specialty], error) {
	baseQuery := `FROM specialties s WHERE 1=1`
	args := []interface{}{}
	argIndex := 1

	if status != "" {
		baseQuery += fmt.Sprintf(" AND status = $%d", argIndex)
		args = append(args, status)
		argIndex++
	}

	countQuery := "SELECT COUNT(*) " + baseQuery
	var totalCount int64
	if err := r.db.QueryRow(ctx, countQuery, args...).Scan(&totalCount); err != nil {
		return nil, fmt.Errorf("count specialties: %w", err)
	}

	dataQuery := `SELECT s.id, s.code, s.title, s.description, s.price, s.duration_weeks,
		s.level, s.target_audience, s.status, s.thumbnail_url, s.created_at, s.updated_at,
		(SELECT COUNT(*) FROM modules m WHERE m.specialty_id = s.id) as module_count ` + baseQuery +
		fmt.Sprintf(" ORDER BY s.title LIMIT $%d OFFSET $%d", argIndex, argIndex+1)
	args = append(args, params.PageSize, params.Offset())

	rows, err := r.db.Query(ctx, dataQuery, args...)
	if err != nil {
		return nil, fmt.Errorf("query specialties: %w", err)
	}
	defer rows.Close()

	specialties := []domain.Specialty{}
	for rows.Next() {
		var s domain.Specialty
		if err := rows.Scan(&s.ID, &s.Code, &s.Title, &s.Description, &s.Price, &s.DurationWeeks,
			&s.Level, &s.TargetAudience, &s.Status, &s.ThumbnailURL, &s.CreatedAt, &s.UpdatedAt,
			&s.ModuleCount); err != nil {
			return nil, fmt.Errorf("scan specialty: %w", err)
		}
		specialties = append(specialties, s)
	}

	totalPages := int(totalCount) / params.PageSize
	if int(totalCount)%params.PageSize > 0 {
		totalPages++
	}

	return &domain.PaginatedResult[domain.Specialty]{
		Items:      specialties,
		TotalCount: totalCount,
		Page:       params.Page,
		PageSize:   params.PageSize,
		TotalPages: totalPages,
	}, nil
}

func (r *ContentRepository) GetSpecialtyByID(ctx context.Context, id int64) (*domain.Specialty, error) {
	query := `SELECT id, code, title, description, price, duration_weeks, level, target_audience,
		status, thumbnail_url, created_at, updated_at,
		(SELECT COUNT(*) FROM modules m WHERE m.specialty_id = specialties.id) as module_count
		FROM specialties WHERE id = $1`

	var s domain.Specialty
	err := r.db.QueryRow(ctx, query, id).Scan(&s.ID, &s.Code, &s.Title, &s.Description, &s.Price,
		&s.DurationWeeks, &s.Level, &s.TargetAudience, &s.Status, &s.ThumbnailURL,
		&s.CreatedAt, &s.UpdatedAt, &s.ModuleCount)
	if err != nil {
		if err == pgx.ErrNoRows {
			return nil, nil
		}
		return nil, fmt.Errorf("get specialty by id: %w", err)
	}
	return &s, nil
}

func (r *ContentRepository) CreateSpecialty(ctx context.Context, s *domain.Specialty) error {
	query := `INSERT INTO specialties (code, title, description, price, duration_weeks, level,
		target_audience, status, thumbnail_url, created_at, updated_at)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW(), NOW()) RETURNING id, created_at, updated_at`
	return r.db.QueryRow(ctx, query, s.Code, s.Title, s.Description, s.Price, s.DurationWeeks,
		s.Level, s.TargetAudience, s.Status, s.ThumbnailURL).Scan(&s.ID, &s.CreatedAt, &s.UpdatedAt)
}

func (r *ContentRepository) UpdateSpecialty(ctx context.Context, s *domain.Specialty) error {
	query := `UPDATE specialties SET code = $1, title = $2, description = $3, price = $4,
		duration_weeks = $5, level = $6, target_audience = $7, status = $8, thumbnail_url = $9,
		updated_at = NOW() WHERE id = $10`
	_, err := r.db.Exec(ctx, query, s.Code, s.Title, s.Description, s.Price, s.DurationWeeks,
		s.Level, s.TargetAudience, s.Status, s.ThumbnailURL, s.ID)
	return err
}

func (r *ContentRepository) DeleteSpecialty(ctx context.Context, id int64) error {
	query := `UPDATE specialties SET status = 'ARCHIVED', updated_at = NOW() WHERE id = $1`
	_, err := r.db.Exec(ctx, query, id)
	return err
}

// Module methods
func (r *ContentRepository) GetAllModules(ctx context.Context, params domain.PaginationParams, specialtyID int64) (*domain.PaginatedResult[domain.Module], error) {
	baseQuery := `FROM modules m WHERE 1=1`
	args := []interface{}{}
	argIndex := 1

	if specialtyID > 0 {
		baseQuery += fmt.Sprintf(" AND specialty_id = $%d", argIndex)
		args = append(args, specialtyID)
		argIndex++
	}

	countQuery := "SELECT COUNT(*) " + baseQuery
	var totalCount int64
	if err := r.db.QueryRow(ctx, countQuery, args...).Scan(&totalCount); err != nil {
		return nil, fmt.Errorf("count modules: %w", err)
	}

	dataQuery := `SELECT m.id, m.specialty_id, m.title, m.description, m.sequence, m.estimated_hours, m.created_at,
		(SELECT COUNT(*) FROM chapters c WHERE c.module_id = m.id) as chapter_count ` + baseQuery +
		fmt.Sprintf(" ORDER BY m.sequence LIMIT $%d OFFSET $%d", argIndex, argIndex+1)
	args = append(args, params.PageSize, params.Offset())

	rows, err := r.db.Query(ctx, dataQuery, args...)
	if err != nil {
		return nil, fmt.Errorf("query modules: %w", err)
	}
	defer rows.Close()

	modules := []domain.Module{}
	for rows.Next() {
		var m domain.Module
		if err := rows.Scan(&m.ID, &m.SpecialtyID, &m.Title, &m.Description, &m.Sequence,
			&m.EstimatedHours, &m.CreatedAt, &m.ChapterCount); err != nil {
			return nil, fmt.Errorf("scan module: %w", err)
		}
		modules = append(modules, m)
	}

	totalPages := int(totalCount) / params.PageSize
	if int(totalCount)%params.PageSize > 0 {
		totalPages++
	}

	return &domain.PaginatedResult[domain.Module]{
		Items:      modules,
		TotalCount: totalCount,
		Page:       params.Page,
		PageSize:   params.PageSize,
		TotalPages: totalPages,
	}, nil
}

func (r *ContentRepository) GetModuleByID(ctx context.Context, id int64) (*domain.Module, error) {
	query := `SELECT id, specialty_id, title, description, sequence, estimated_hours, created_at,
		(SELECT COUNT(*) FROM chapters c WHERE c.module_id = modules.id) as chapter_count
		FROM modules WHERE id = $1`

	var m domain.Module
	err := r.db.QueryRow(ctx, query, id).Scan(&m.ID, &m.SpecialtyID, &m.Title, &m.Description,
		&m.Sequence, &m.EstimatedHours, &m.CreatedAt, &m.ChapterCount)
	if err != nil {
		if err == pgx.ErrNoRows {
			return nil, nil
		}
		return nil, fmt.Errorf("get module by id: %w", err)
	}
	return &m, nil
}

func (r *ContentRepository) CreateModule(ctx context.Context, m *domain.Module) error {
	query := `INSERT INTO modules (specialty_id, title, description, sequence, estimated_hours, created_at)
		VALUES ($1, $2, $3, $4, $5, NOW()) RETURNING id, created_at`
	return r.db.QueryRow(ctx, query, m.SpecialtyID, m.Title, m.Description, m.Sequence,
		m.EstimatedHours).Scan(&m.ID, &m.CreatedAt)
}

func (r *ContentRepository) UpdateModule(ctx context.Context, m *domain.Module) error {
	query := `UPDATE modules SET specialty_id = $1, title = $2, description = $3, sequence = $4,
		estimated_hours = $5 WHERE id = $6`
	_, err := r.db.Exec(ctx, query, m.SpecialtyID, m.Title, m.Description, m.Sequence,
		m.EstimatedHours, m.ID)
	return err
}

func (r *ContentRepository) DeleteModule(ctx context.Context, id int64) error {
	query := `DELETE FROM modules WHERE id = $1`
	_, err := r.db.Exec(ctx, query, id)
	return err
}

func (r *ContentRepository) ReorderModules(ctx context.Context, specialtyID int64, reorders []struct{ ID, Sequence int64 }) error {
	tx, err := r.db.Begin(ctx)
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)

	for _, r := range reorders {
		_, err := tx.Exec(ctx, `UPDATE modules SET sequence = $1 WHERE id = $2 AND specialty_id = $3`,
			r.Sequence, r.ID, specialtyID)
		if err != nil {
			return err
		}
	}

	return tx.Commit(ctx)
}

// Chapter methods
func (r *ContentRepository) GetAllChapters(ctx context.Context, params domain.PaginationParams, moduleID int64) (*domain.PaginatedResult[domain.Chapter], error) {
	baseQuery := `FROM chapters c WHERE 1=1`
	args := []interface{}{}
	argIndex := 1

	if moduleID > 0 {
		baseQuery += fmt.Sprintf(" AND module_id = $%d", argIndex)
		args = append(args, moduleID)
		argIndex++
	}

	countQuery := "SELECT COUNT(*) " + baseQuery
	var totalCount int64
	if err := r.db.QueryRow(ctx, countQuery, args...).Scan(&totalCount); err != nil {
		return nil, fmt.Errorf("count chapters: %w", err)
	}

	dataQuery := `SELECT c.id, c.module_id, c.title, c.description, c.sequence, c.estimated_hours, c.created_at,
		(SELECT COUNT(*) FROM lessons l WHERE l.chapter_id = c.id) as lesson_count ` + baseQuery +
		fmt.Sprintf(" ORDER BY c.sequence LIMIT $%d OFFSET $%d", argIndex, argIndex+1)
	args = append(args, params.PageSize, params.Offset())

	rows, err := r.db.Query(ctx, dataQuery, args...)
	if err != nil {
		return nil, fmt.Errorf("query chapters: %w", err)
	}
	defer rows.Close()

	chapters := []domain.Chapter{}
	for rows.Next() {
		var c domain.Chapter
		if err := rows.Scan(&c.ID, &c.ModuleID, &c.Title, &c.Description, &c.Sequence,
			&c.EstimatedHours, &c.CreatedAt, &c.LessonCount); err != nil {
			return nil, fmt.Errorf("scan chapter: %w", err)
		}
		chapters = append(chapters, c)
	}

	totalPages := int(totalCount) / params.PageSize
	if int(totalCount)%params.PageSize > 0 {
		totalPages++
	}

	return &domain.PaginatedResult[domain.Chapter]{
		Items:      chapters,
		TotalCount: totalCount,
		Page:       params.Page,
		PageSize:   params.PageSize,
		TotalPages: totalPages,
	}, nil
}

func (r *ContentRepository) GetChapterByID(ctx context.Context, id int64) (*domain.Chapter, error) {
	query := `SELECT id, module_id, title, description, sequence, estimated_hours, created_at,
		(SELECT COUNT(*) FROM lessons l WHERE l.chapter_id = chapters.id) as lesson_count
		FROM chapters WHERE id = $1`

	var c domain.Chapter
	err := r.db.QueryRow(ctx, query, id).Scan(&c.ID, &c.ModuleID, &c.Title, &c.Description,
		&c.Sequence, &c.EstimatedHours, &c.CreatedAt, &c.LessonCount)
	if err != nil {
		if err == pgx.ErrNoRows {
			return nil, nil
		}
		return nil, fmt.Errorf("get chapter by id: %w", err)
	}
	return &c, nil
}

func (r *ContentRepository) CreateChapter(ctx context.Context, c *domain.Chapter) error {
	query := `INSERT INTO chapters (module_id, title, description, sequence, estimated_hours, created_at)
		VALUES ($1, $2, $3, $4, $5, NOW()) RETURNING id, created_at`
	return r.db.QueryRow(ctx, query, c.ModuleID, c.Title, c.Description, c.Sequence,
		c.EstimatedHours).Scan(&c.ID, &c.CreatedAt)
}

func (r *ContentRepository) UpdateChapter(ctx context.Context, c *domain.Chapter) error {
	query := `UPDATE chapters SET module_id = $1, title = $2, description = $3, sequence = $4,
		estimated_hours = $5 WHERE id = $6`
	_, err := r.db.Exec(ctx, query, c.ModuleID, c.Title, c.Description, c.Sequence,
		c.EstimatedHours, c.ID)
	return err
}

func (r *ContentRepository) DeleteChapter(ctx context.Context, id int64) error {
	query := `DELETE FROM chapters WHERE id = $1`
	_, err := r.db.Exec(ctx, query, id)
	return err
}

// Lesson methods
func (r *ContentRepository) GetAllLessons(ctx context.Context, params domain.PaginationParams, chapterID int64) (*domain.PaginatedResult[domain.Lesson], error) {
	baseQuery := `FROM lessons WHERE 1=1`
	args := []interface{}{}
	argIndex := 1

	if chapterID > 0 {
		baseQuery += fmt.Sprintf(" AND chapter_id = $%d", argIndex)
		args = append(args, chapterID)
		argIndex++
	}

	countQuery := "SELECT COUNT(*) " + baseQuery
	var totalCount int64
	if err := r.db.QueryRow(ctx, countQuery, args...).Scan(&totalCount); err != nil {
		return nil, fmt.Errorf("count lessons: %w", err)
	}

	dataQuery := `SELECT id, chapter_id, title, description, sequence, media_type, resource_url,
		duration_minutes, is_mandatory, content_json, created_at ` + baseQuery +
		fmt.Sprintf(" ORDER BY sequence LIMIT $%d OFFSET $%d", argIndex, argIndex+1)
	args = append(args, params.PageSize, params.Offset())

	rows, err := r.db.Query(ctx, dataQuery, args...)
	if err != nil {
		return nil, fmt.Errorf("query lessons: %w", err)
	}
	defer rows.Close()

	lessons := []domain.Lesson{}
	for rows.Next() {
		var l domain.Lesson
		if err := rows.Scan(&l.ID, &l.ChapterID, &l.Title, &l.Description, &l.Sequence,
			&l.MediaType, &l.ResourceURL, &l.DurationMinutes, &l.IsMandatory, &l.ContentJSON,
			&l.CreatedAt); err != nil {
			return nil, fmt.Errorf("scan lesson: %w", err)
		}
		lessons = append(lessons, l)
	}

	totalPages := int(totalCount) / params.PageSize
	if int(totalCount)%params.PageSize > 0 {
		totalPages++
	}

	return &domain.PaginatedResult[domain.Lesson]{
		Items:      lessons,
		TotalCount: totalCount,
		Page:       params.Page,
		PageSize:   params.PageSize,
		TotalPages: totalPages,
	}, nil
}

func (r *ContentRepository) GetLessonByID(ctx context.Context, id int64) (*domain.Lesson, error) {
	query := `SELECT id, chapter_id, title, description, sequence, media_type, resource_url,
		duration_minutes, is_mandatory, content_json, created_at FROM lessons WHERE id = $1`

	var l domain.Lesson
	err := r.db.QueryRow(ctx, query, id).Scan(&l.ID, &l.ChapterID, &l.Title, &l.Description,
		&l.Sequence, &l.MediaType, &l.ResourceURL, &l.DurationMinutes, &l.IsMandatory,
		&l.ContentJSON, &l.CreatedAt)
	if err != nil {
		if err == pgx.ErrNoRows {
			return nil, nil
		}
		return nil, fmt.Errorf("get lesson by id: %w", err)
	}
	return &l, nil
}

func (r *ContentRepository) CreateLesson(ctx context.Context, l *domain.Lesson) error {
	query := `INSERT INTO lessons (chapter_id, title, description, sequence, media_type, resource_url,
		duration_minutes, is_mandatory, content_json, created_at)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW()) RETURNING id, created_at`
	return r.db.QueryRow(ctx, query, l.ChapterID, l.Title, l.Description, l.Sequence,
		l.MediaType, l.ResourceURL, l.DurationMinutes, l.IsMandatory, l.ContentJSON).Scan(&l.ID, &l.CreatedAt)
}

func (r *ContentRepository) UpdateLesson(ctx context.Context, l *domain.Lesson) error {
	query := `UPDATE lessons SET chapter_id = $1, title = $2, description = $3, sequence = $4,
		media_type = $5, resource_url = $6, duration_minutes = $7, is_mandatory = $8, content_json = $9
		WHERE id = $10`
	_, err := r.db.Exec(ctx, query, l.ChapterID, l.Title, l.Description, l.Sequence,
		l.MediaType, l.ResourceURL, l.DurationMinutes, l.IsMandatory, l.ContentJSON, l.ID)
	return err
}

func (r *ContentRepository) DeleteLesson(ctx context.Context, id int64) error {
	query := `DELETE FROM lessons WHERE id = $1`
	_, err := r.db.Exec(ctx, query, id)
	return err
}
