package repository

import (
	"context"
	"fmt"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/neurovers/heal/backend/internal/domain"
)

type ContentRepository struct {
	db *pgxpool.Pool
}

func NewContentRepository(db *pgxpool.Pool) *ContentRepository {
	return &ContentRepository{db: db}
}

// Specialty operations
func (r *ContentRepository) GetAllSpecialties(ctx context.Context) ([]*domain.Specialty, error) {
	query := `
		SELECT id, code, title, description, price, duration_weeks, level,
		       target_audience, status, thumbnail_url, created_at, updated_at
		FROM specialties
		WHERE status = 'ACTIVE'
		ORDER BY title
	`
	rows, err := r.db.Query(ctx, query)
	if err != nil {
		return nil, fmt.Errorf("failed to get specialties: %w", err)
	}
	defer rows.Close()

	var specialties []*domain.Specialty
	for rows.Next() {
		s := &domain.Specialty{}
		if err := rows.Scan(
			&s.ID, &s.Code, &s.Title, &s.Description, &s.Price, &s.DurationWeeks,
			&s.Level, &s.TargetAudience, &s.Status, &s.ThumbnailURL, &s.CreatedAt, &s.UpdatedAt,
		); err != nil {
			return nil, fmt.Errorf("failed to scan specialty: %w", err)
		}
		specialties = append(specialties, s)
	}
	return specialties, nil
}

func (r *ContentRepository) GetSpecialtyByID(ctx context.Context, id int64) (*domain.Specialty, error) {
	s := &domain.Specialty{}
	query := `
		SELECT id, code, title, description, price, duration_weeks, level,
		       target_audience, status, thumbnail_url, created_at, updated_at
		FROM specialties WHERE id = $1
	`
	err := r.db.QueryRow(ctx, query, id).Scan(
		&s.ID, &s.Code, &s.Title, &s.Description, &s.Price, &s.DurationWeeks,
		&s.Level, &s.TargetAudience, &s.Status, &s.ThumbnailURL, &s.CreatedAt, &s.UpdatedAt,
	)
	if err == pgx.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, fmt.Errorf("failed to get specialty: %w", err)
	}
	return s, nil
}

func (r *ContentRepository) GetSpecialtyByCode(ctx context.Context, code string) (*domain.Specialty, error) {
	s := &domain.Specialty{}
	query := `
		SELECT id, code, title, description, price, duration_weeks, level,
		       target_audience, status, thumbnail_url, created_at, updated_at
		FROM specialties WHERE code = $1
	`
	err := r.db.QueryRow(ctx, query, code).Scan(
		&s.ID, &s.Code, &s.Title, &s.Description, &s.Price, &s.DurationWeeks,
		&s.Level, &s.TargetAudience, &s.Status, &s.ThumbnailURL, &s.CreatedAt, &s.UpdatedAt,
	)
	if err == pgx.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, fmt.Errorf("failed to get specialty by code: %w", err)
	}
	return s, nil
}

func (r *ContentRepository) GetSpecialtiesByIDs(ctx context.Context, ids []int64) ([]*domain.Specialty, error) {
	query := `
		SELECT id, code, title, description, price, duration_weeks, level,
		       target_audience, status, thumbnail_url, created_at, updated_at
		FROM specialties WHERE id = ANY($1)
	`
	rows, err := r.db.Query(ctx, query, ids)
	if err != nil {
		return nil, fmt.Errorf("failed to get specialties by IDs: %w", err)
	}
	defer rows.Close()

	specialtyMap := make(map[int64]*domain.Specialty)
	for rows.Next() {
		s := &domain.Specialty{}
		if err := rows.Scan(
			&s.ID, &s.Code, &s.Title, &s.Description, &s.Price, &s.DurationWeeks,
			&s.Level, &s.TargetAudience, &s.Status, &s.ThumbnailURL, &s.CreatedAt, &s.UpdatedAt,
		); err != nil {
			return nil, fmt.Errorf("failed to scan specialty: %w", err)
		}
		specialtyMap[s.ID] = s
	}

	result := make([]*domain.Specialty, len(ids))
	for i, id := range ids {
		result[i] = specialtyMap[id]
	}
	return result, nil
}

func (r *ContentRepository) GetModuleCountBySpecialty(ctx context.Context, specialtyID int64) (int, error) {
	var count int
	query := `SELECT COUNT(*) FROM modules WHERE specialty_id = $1`
	err := r.db.QueryRow(ctx, query, specialtyID).Scan(&count)
	return count, err
}

// Module operations
func (r *ContentRepository) GetModulesBySpecialty(ctx context.Context, specialtyID int64) ([]*domain.Module, error) {
	query := `
		SELECT id, specialty_id, title, description, sequence, estimated_hours, created_at
		FROM modules
		WHERE specialty_id = $1
		ORDER BY sequence
	`
	rows, err := r.db.Query(ctx, query, specialtyID)
	if err != nil {
		return nil, fmt.Errorf("failed to get modules: %w", err)
	}
	defer rows.Close()

	var modules []*domain.Module
	for rows.Next() {
		m := &domain.Module{}
		if err := rows.Scan(
			&m.ID, &m.SpecialtyID, &m.Title, &m.Description, &m.Sequence, &m.EstimatedHours, &m.CreatedAt,
		); err != nil {
			return nil, fmt.Errorf("failed to scan module: %w", err)
		}
		modules = append(modules, m)
	}
	return modules, nil
}

func (r *ContentRepository) GetModuleByID(ctx context.Context, id int64) (*domain.Module, error) {
	m := &domain.Module{}
	query := `
		SELECT id, specialty_id, title, description, sequence, estimated_hours, created_at
		FROM modules WHERE id = $1
	`
	err := r.db.QueryRow(ctx, query, id).Scan(
		&m.ID, &m.SpecialtyID, &m.Title, &m.Description, &m.Sequence, &m.EstimatedHours, &m.CreatedAt,
	)
	if err == pgx.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, fmt.Errorf("failed to get module: %w", err)
	}
	return m, nil
}

func (r *ContentRepository) GetModulesByIDs(ctx context.Context, ids []int64) ([]*domain.Module, error) {
	query := `
		SELECT id, specialty_id, title, description, sequence, estimated_hours, created_at
		FROM modules WHERE id = ANY($1)
	`
	rows, err := r.db.Query(ctx, query, ids)
	if err != nil {
		return nil, fmt.Errorf("failed to get modules by IDs: %w", err)
	}
	defer rows.Close()

	moduleMap := make(map[int64]*domain.Module)
	for rows.Next() {
		m := &domain.Module{}
		if err := rows.Scan(
			&m.ID, &m.SpecialtyID, &m.Title, &m.Description, &m.Sequence, &m.EstimatedHours, &m.CreatedAt,
		); err != nil {
			return nil, fmt.Errorf("failed to scan module: %w", err)
		}
		moduleMap[m.ID] = m
	}

	result := make([]*domain.Module, len(ids))
	for i, id := range ids {
		result[i] = moduleMap[id]
	}
	return result, nil
}

func (r *ContentRepository) GetChapterCountByModule(ctx context.Context, moduleID int64) (int, error) {
	var count int
	query := `SELECT COUNT(*) FROM chapters WHERE module_id = $1`
	err := r.db.QueryRow(ctx, query, moduleID).Scan(&count)
	return count, err
}

// Chapter operations
func (r *ContentRepository) GetChaptersByModule(ctx context.Context, moduleID int64) ([]*domain.Chapter, error) {
	query := `
		SELECT id, module_id, title, description, sequence, estimated_hours, created_at
		FROM chapters
		WHERE module_id = $1
		ORDER BY sequence
	`
	rows, err := r.db.Query(ctx, query, moduleID)
	if err != nil {
		return nil, fmt.Errorf("failed to get chapters: %w", err)
	}
	defer rows.Close()

	var chapters []*domain.Chapter
	for rows.Next() {
		c := &domain.Chapter{}
		if err := rows.Scan(
			&c.ID, &c.ModuleID, &c.Title, &c.Description, &c.Sequence, &c.EstimatedHours, &c.CreatedAt,
		); err != nil {
			return nil, fmt.Errorf("failed to scan chapter: %w", err)
		}
		chapters = append(chapters, c)
	}
	return chapters, nil
}

func (r *ContentRepository) GetChapterByID(ctx context.Context, id int64) (*domain.Chapter, error) {
	c := &domain.Chapter{}
	query := `
		SELECT id, module_id, title, description, sequence, estimated_hours, created_at
		FROM chapters WHERE id = $1
	`
	err := r.db.QueryRow(ctx, query, id).Scan(
		&c.ID, &c.ModuleID, &c.Title, &c.Description, &c.Sequence, &c.EstimatedHours, &c.CreatedAt,
	)
	if err == pgx.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, fmt.Errorf("failed to get chapter: %w", err)
	}
	return c, nil
}

func (r *ContentRepository) GetChaptersByIDs(ctx context.Context, ids []int64) ([]*domain.Chapter, error) {
	query := `
		SELECT id, module_id, title, description, sequence, estimated_hours, created_at
		FROM chapters WHERE id = ANY($1)
	`
	rows, err := r.db.Query(ctx, query, ids)
	if err != nil {
		return nil, fmt.Errorf("failed to get chapters by IDs: %w", err)
	}
	defer rows.Close()

	chapterMap := make(map[int64]*domain.Chapter)
	for rows.Next() {
		c := &domain.Chapter{}
		if err := rows.Scan(
			&c.ID, &c.ModuleID, &c.Title, &c.Description, &c.Sequence, &c.EstimatedHours, &c.CreatedAt,
		); err != nil {
			return nil, fmt.Errorf("failed to scan chapter: %w", err)
		}
		chapterMap[c.ID] = c
	}

	result := make([]*domain.Chapter, len(ids))
	for i, id := range ids {
		result[i] = chapterMap[id]
	}
	return result, nil
}

func (r *ContentRepository) GetLessonCountByChapter(ctx context.Context, chapterID int64) (int, error) {
	var count int
	query := `SELECT COUNT(*) FROM lessons WHERE chapter_id = $1`
	err := r.db.QueryRow(ctx, query, chapterID).Scan(&count)
	return count, err
}

// Lesson operations
func (r *ContentRepository) GetLessonsByChapter(ctx context.Context, chapterID int64) ([]*domain.Lesson, error) {
	query := `
		SELECT id, chapter_id, title, description, sequence, media_type,
		       resource_url, duration_minutes, is_mandatory, content_json, created_at
		FROM lessons
		WHERE chapter_id = $1
		ORDER BY sequence
	`
	rows, err := r.db.Query(ctx, query, chapterID)
	if err != nil {
		return nil, fmt.Errorf("failed to get lessons: %w", err)
	}
	defer rows.Close()

	var lessons []*domain.Lesson
	for rows.Next() {
		l := &domain.Lesson{}
		if err := rows.Scan(
			&l.ID, &l.ChapterID, &l.Title, &l.Description, &l.Sequence, &l.MediaType,
			&l.ResourceURL, &l.DurationMinutes, &l.IsMandatory, &l.ContentJSON, &l.CreatedAt,
		); err != nil {
			return nil, fmt.Errorf("failed to scan lesson: %w", err)
		}
		lessons = append(lessons, l)
	}
	return lessons, nil
}

func (r *ContentRepository) GetLessonByID(ctx context.Context, id int64) (*domain.Lesson, error) {
	l := &domain.Lesson{}
	query := `
		SELECT id, chapter_id, title, description, sequence, media_type,
		       resource_url, duration_minutes, is_mandatory, content_json, created_at
		FROM lessons WHERE id = $1
	`
	err := r.db.QueryRow(ctx, query, id).Scan(
		&l.ID, &l.ChapterID, &l.Title, &l.Description, &l.Sequence, &l.MediaType,
		&l.ResourceURL, &l.DurationMinutes, &l.IsMandatory, &l.ContentJSON, &l.CreatedAt,
	)
	if err == pgx.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, fmt.Errorf("failed to get lesson: %w", err)
	}
	return l, nil
}

func (r *ContentRepository) GetLessonsByIDs(ctx context.Context, ids []int64) ([]*domain.Lesson, error) {
	query := `
		SELECT id, chapter_id, title, description, sequence, media_type,
		       resource_url, duration_minutes, is_mandatory, content_json, created_at
		FROM lessons WHERE id = ANY($1)
	`
	rows, err := r.db.Query(ctx, query, ids)
	if err != nil {
		return nil, fmt.Errorf("failed to get lessons by IDs: %w", err)
	}
	defer rows.Close()

	lessonMap := make(map[int64]*domain.Lesson)
	for rows.Next() {
		l := &domain.Lesson{}
		if err := rows.Scan(
			&l.ID, &l.ChapterID, &l.Title, &l.Description, &l.Sequence, &l.MediaType,
			&l.ResourceURL, &l.DurationMinutes, &l.IsMandatory, &l.ContentJSON, &l.CreatedAt,
		); err != nil {
			return nil, fmt.Errorf("failed to scan lesson: %w", err)
		}
		lessonMap[l.ID] = l
	}

	result := make([]*domain.Lesson, len(ids))
	for i, id := range ids {
		result[i] = lessonMap[id]
	}
	return result, nil
}

// Lesson progress operations
func (r *ContentRepository) GetLessonProgress(ctx context.Context, studentID, lessonID int64) (*domain.LessonProgress, error) {
	p := &domain.LessonProgress{}
	query := `
		SELECT id, student_id, lesson_id, status, time_spent_minutes,
		       last_accessed_at, completed_at
		FROM lesson_progress
		WHERE student_id = $1 AND lesson_id = $2
	`
	err := r.db.QueryRow(ctx, query, studentID, lessonID).Scan(
		&p.ID, &p.StudentID, &p.LessonID, &p.Status, &p.TimeSpentMinutes,
		&p.LastAccessedAt, &p.CompletedAt,
	)
	if err == pgx.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, fmt.Errorf("failed to get lesson progress: %w", err)
	}
	return p, nil
}

func (r *ContentRepository) UpsertLessonProgress(ctx context.Context, progress *domain.LessonProgress) error {
	query := `
		INSERT INTO lesson_progress (student_id, lesson_id, status, time_spent_minutes, last_accessed_at, completed_at)
		VALUES ($1, $2, $3, $4, NOW(), $5)
		ON CONFLICT (student_id, lesson_id)
		DO UPDATE SET
			status = $3,
			time_spent_minutes = lesson_progress.time_spent_minutes + $4,
			last_accessed_at = NOW(),
			completed_at = COALESCE($5, lesson_progress.completed_at)
		RETURNING id
	`
	return r.db.QueryRow(ctx, query,
		progress.StudentID, progress.LessonID, progress.Status,
		progress.TimeSpentMinutes, progress.CompletedAt,
	).Scan(&progress.ID)
}

func (r *ContentRepository) GetLessonProgressByStudent(ctx context.Context, studentID int64, lessonIDs []int64) ([]*domain.LessonProgress, error) {
	query := `
		SELECT id, student_id, lesson_id, status, time_spent_minutes,
		       last_accessed_at, completed_at
		FROM lesson_progress
		WHERE student_id = $1 AND lesson_id = ANY($2)
	`
	rows, err := r.db.Query(ctx, query, studentID, lessonIDs)
	if err != nil {
		return nil, fmt.Errorf("failed to get lesson progress: %w", err)
	}
	defer rows.Close()

	progressMap := make(map[int64]*domain.LessonProgress)
	for rows.Next() {
		p := &domain.LessonProgress{}
		if err := rows.Scan(
			&p.ID, &p.StudentID, &p.LessonID, &p.Status, &p.TimeSpentMinutes,
			&p.LastAccessedAt, &p.CompletedAt,
		); err != nil {
			return nil, fmt.Errorf("failed to scan lesson progress: %w", err)
		}
		progressMap[p.LessonID] = p
	}

	result := make([]*domain.LessonProgress, len(lessonIDs))
	for i, id := range lessonIDs {
		result[i] = progressMap[id]
	}
	return result, nil
}

func (r *ContentRepository) GetCompletedLessonCount(ctx context.Context, studentID int64, chapterID int64) (int, error) {
	var count int
	query := `
		SELECT COUNT(*)
		FROM lesson_progress lp
		JOIN lessons l ON lp.lesson_id = l.id
		WHERE lp.student_id = $1 AND l.chapter_id = $2 AND lp.status = 'COMPLETED'
	`
	err := r.db.QueryRow(ctx, query, studentID, chapterID).Scan(&count)
	return count, err
}

func (r *ContentRepository) GetTotalLessonCount(ctx context.Context, chapterID int64) (int, error) {
	var count int
	query := `SELECT COUNT(*) FROM lessons WHERE chapter_id = $1`
	err := r.db.QueryRow(ctx, query, chapterID).Scan(&count)
	return count, err
}

// Get module progress for a student
func (r *ContentRepository) GetModuleProgress(ctx context.Context, studentID, moduleID int64) (completed int, total int, err error) {
	query := `
		SELECT
			(SELECT COUNT(*) FROM lesson_progress lp
			 JOIN lessons l ON lp.lesson_id = l.id
			 JOIN chapters c ON l.chapter_id = c.id
			 WHERE lp.student_id = $1 AND c.module_id = $2 AND lp.status = 'COMPLETED') as completed,
			(SELECT COUNT(*) FROM lessons l
			 JOIN chapters c ON l.chapter_id = c.id
			 WHERE c.module_id = $2) as total
	`
	err = r.db.QueryRow(ctx, query, studentID, moduleID).Scan(&completed, &total)
	return
}

// Get chapter progress for a student
func (r *ContentRepository) GetChapterProgress(ctx context.Context, studentID, chapterID int64) (completed int, total int, err error) {
	query := `
		SELECT
			(SELECT COUNT(*) FROM lesson_progress lp
			 JOIN lessons l ON lp.lesson_id = l.id
			 WHERE lp.student_id = $1 AND l.chapter_id = $2 AND lp.status = 'COMPLETED') as completed,
			(SELECT COUNT(*) FROM lessons WHERE chapter_id = $2) as total
	`
	err = r.db.QueryRow(ctx, query, studentID, chapterID).Scan(&completed, &total)
	return
}

// GetSpecialtyProgress returns completed and total lessons for a specialty (course)
func (r *ContentRepository) GetSpecialtyProgress(ctx context.Context, studentID, specialtyID int64) (completed int, total int, err error) {
	query := `
		SELECT
			(SELECT COUNT(*) FROM lesson_progress lp
			 JOIN lessons l ON lp.lesson_id = l.id
			 JOIN chapters c ON l.chapter_id = c.id
			 JOIN modules m ON c.module_id = m.id
			 WHERE lp.student_id = $1 AND m.specialty_id = $2 AND lp.status = 'COMPLETED') as completed,
			(SELECT COUNT(*) FROM lessons l
			 JOIN chapters c ON l.chapter_id = c.id
			 JOIN modules m ON c.module_id = m.id
			 WHERE m.specialty_id = $2) as total
	`
	err = r.db.QueryRow(ctx, query, studentID, specialtyID).Scan(&completed, &total)
	return
}

// GetSpecialtyIDByLesson returns the specialty ID for a given lesson
func (r *ContentRepository) GetSpecialtyIDByLesson(ctx context.Context, lessonID int64) (int64, error) {
	var specialtyID int64
	query := `
		SELECT m.specialty_id
		FROM lessons l
		JOIN chapters c ON l.chapter_id = c.id
		JOIN modules m ON c.module_id = m.id
		WHERE l.id = $1
	`
	err := r.db.QueryRow(ctx, query, lessonID).Scan(&specialtyID)
	return specialtyID, err
}

// ============================================
// OPTIMIZED LIST OPERATIONS (ForList methods)
// These exclude heavy fields like content_json and description
// ============================================

// GetAllSpecialtiesForList - optimized for list views, excludes description
func (r *ContentRepository) GetAllSpecialtiesForList(ctx context.Context) ([]*domain.SpecialtyListItem, error) {
	query := `
		SELECT id, code, title, price, duration_weeks, level, status, thumbnail_url, created_at
		FROM specialties
		WHERE status = 'ACTIVE'
		ORDER BY title
	`
	rows, err := r.db.Query(ctx, query)
	if err != nil {
		return nil, fmt.Errorf("failed to get specialties: %w", err)
	}
	defer rows.Close()

	var specialties []*domain.SpecialtyListItem
	for rows.Next() {
		s := &domain.SpecialtyListItem{}
		if err := rows.Scan(
			&s.ID, &s.Code, &s.Title, &s.Price, &s.DurationWeeks,
			&s.Level, &s.Status, &s.ThumbnailURL, &s.CreatedAt,
		); err != nil {
			return nil, fmt.Errorf("failed to scan specialty: %w", err)
		}
		specialties = append(specialties, s)
	}
	return specialties, nil
}

// GetModulesBySpecialtyForList - optimized for list views, excludes description and estimated_hours
func (r *ContentRepository) GetModulesBySpecialtyForList(ctx context.Context, specialtyID int64) ([]*domain.ModuleListItem, error) {
	query := `
		SELECT id, specialty_id, title, sequence
		FROM modules
		WHERE specialty_id = $1
		ORDER BY sequence
	`
	rows, err := r.db.Query(ctx, query, specialtyID)
	if err != nil {
		return nil, fmt.Errorf("failed to get modules: %w", err)
	}
	defer rows.Close()

	var modules []*domain.ModuleListItem
	for rows.Next() {
		m := &domain.ModuleListItem{}
		if err := rows.Scan(&m.ID, &m.SpecialtyID, &m.Title, &m.Sequence); err != nil {
			return nil, fmt.Errorf("failed to scan module: %w", err)
		}
		modules = append(modules, m)
	}
	return modules, nil
}

// GetChaptersByModuleForList - optimized for list views, excludes description and estimated_hours
func (r *ContentRepository) GetChaptersByModuleForList(ctx context.Context, moduleID int64) ([]*domain.ChapterListItem, error) {
	query := `
		SELECT id, module_id, title, sequence
		FROM chapters
		WHERE module_id = $1
		ORDER BY sequence
	`
	rows, err := r.db.Query(ctx, query, moduleID)
	if err != nil {
		return nil, fmt.Errorf("failed to get chapters: %w", err)
	}
	defer rows.Close()

	var chapters []*domain.ChapterListItem
	for rows.Next() {
		c := &domain.ChapterListItem{}
		if err := rows.Scan(&c.ID, &c.ModuleID, &c.Title, &c.Sequence); err != nil {
			return nil, fmt.Errorf("failed to scan chapter: %w", err)
		}
		chapters = append(chapters, c)
	}
	return chapters, nil
}

// GetLessonsByChapterForList - CRITICAL: excludes content_json (can be megabytes!)
func (r *ContentRepository) GetLessonsByChapterForList(ctx context.Context, chapterID int64) ([]*domain.LessonListItem, error) {
	query := `
		SELECT id, chapter_id, title, sequence, media_type, duration_minutes
		FROM lessons
		WHERE chapter_id = $1
		ORDER BY sequence
	`
	rows, err := r.db.Query(ctx, query, chapterID)
	if err != nil {
		return nil, fmt.Errorf("failed to get lessons: %w", err)
	}
	defer rows.Close()

	var lessons []*domain.LessonListItem
	for rows.Next() {
		l := &domain.LessonListItem{}
		if err := rows.Scan(&l.ID, &l.ChapterID, &l.Title, &l.Sequence, &l.MediaType, &l.DurationMinutes); err != nil {
			return nil, fmt.Errorf("failed to scan lesson: %w", err)
		}
		lessons = append(lessons, l)
	}
	return lessons, nil
}

// Create operations (for seeding)
func (r *ContentRepository) CreateSpecialty(ctx context.Context, s *domain.Specialty) error {
	query := `
		INSERT INTO specialties (code, title, description, price, duration_weeks, level, target_audience, status, thumbnail_url)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
		RETURNING id, created_at, updated_at
	`
	return r.db.QueryRow(ctx, query,
		s.Code, s.Title, s.Description, s.Price, s.DurationWeeks,
		s.Level, s.TargetAudience, s.Status, s.ThumbnailURL,
	).Scan(&s.ID, &s.CreatedAt, &s.UpdatedAt)
}

func (r *ContentRepository) CreateModule(ctx context.Context, m *domain.Module) error {
	query := `
		INSERT INTO modules (specialty_id, title, description, sequence, estimated_hours)
		VALUES ($1, $2, $3, $4, $5)
		RETURNING id, created_at
	`
	return r.db.QueryRow(ctx, query,
		m.SpecialtyID, m.Title, m.Description, m.Sequence, m.EstimatedHours,
	).Scan(&m.ID, &m.CreatedAt)
}

func (r *ContentRepository) CreateChapter(ctx context.Context, c *domain.Chapter) error {
	query := `
		INSERT INTO chapters (module_id, title, description, sequence, estimated_hours)
		VALUES ($1, $2, $3, $4, $5)
		RETURNING id, created_at
	`
	return r.db.QueryRow(ctx, query,
		c.ModuleID, c.Title, c.Description, c.Sequence, c.EstimatedHours,
	).Scan(&c.ID, &c.CreatedAt)
}

func (r *ContentRepository) CreateLesson(ctx context.Context, l *domain.Lesson) error {
	query := `
		INSERT INTO lessons (chapter_id, title, description, sequence, media_type, resource_url, duration_minutes, is_mandatory, content_json)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
		RETURNING id, created_at
	`
	return r.db.QueryRow(ctx, query,
		l.ChapterID, l.Title, l.Description, l.Sequence, l.MediaType,
		l.ResourceURL, l.DurationMinutes, l.IsMandatory, l.ContentJSON,
	).Scan(&l.ID, &l.CreatedAt)
}
