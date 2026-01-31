package repository

import (
	"context"
	"fmt"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/neurovers/heal/backend/internal/domain"
)

type ProgressRepository struct {
	db *pgxpool.Pool
}

func NewProgressRepository(db *pgxpool.Pool) *ProgressRepository {
	return &ProgressRepository{db: db}
}

// GetCertificationSeriesProgress gets progress for a single certification series
func (r *ProgressRepository) GetCertificationSeriesProgress(ctx context.Context, studentID, seriesID int64) (*domain.QCMProgress, error) {
	p := &domain.QCMProgress{}
	query := `
		SELECT id, student_id, progress_type, certification_series_id, module_id, exam_id,
		       faculty, year, exam_day, total_questions, correct_answers, incorrect_answers,
		       completion_percentage, best_score, latest_score, attempt_count, is_completed,
		       first_completed_at, last_attempt_at, created_at, updated_at
		FROM qcm_progress
		WHERE student_id = $1 AND certification_series_id = $2 AND progress_type = 'CERTIFICATION_SERIES'
	`
	err := r.db.QueryRow(ctx, query, studentID, seriesID).Scan(
		&p.ID, &p.StudentID, &p.ProgressType, &p.CertificationSeriesID, &p.ModuleID, &p.ExamID,
		&p.Faculty, &p.Year, &p.ExamDay, &p.TotalQuestions, &p.CorrectAnswers, &p.IncorrectAnswers,
		&p.CompletionPercentage, &p.BestScore, &p.LatestScore, &p.AttemptCount, &p.IsCompleted,
		&p.FirstCompletedAt, &p.LastAttemptAt, &p.CreatedAt, &p.UpdatedAt,
	)
	if err == pgx.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, fmt.Errorf("failed to get certification series progress: %w", err)
	}
	return p, nil
}

// GetCertificationSeriesProgressBatch gets progress for multiple series in one query (prevents N+1)
func (r *ProgressRepository) GetCertificationSeriesProgressBatch(ctx context.Context, studentID int64, seriesIDs []int64) (map[int64]*domain.QCMProgress, error) {
	if len(seriesIDs) == 0 {
		return make(map[int64]*domain.QCMProgress), nil
	}

	query := `
		SELECT id, student_id, progress_type, certification_series_id, module_id, exam_id,
		       faculty, year, exam_day, total_questions, correct_answers, incorrect_answers,
		       completion_percentage, best_score, latest_score, attempt_count, is_completed,
		       first_completed_at, last_attempt_at, created_at, updated_at
		FROM qcm_progress
		WHERE student_id = $1
		  AND progress_type = 'CERTIFICATION_SERIES'
		  AND certification_series_id = ANY($2)
	`
	rows, err := r.db.Query(ctx, query, studentID, seriesIDs)
	if err != nil {
		return nil, fmt.Errorf("failed to batch get certification series progress: %w", err)
	}
	defer rows.Close()

	result := make(map[int64]*domain.QCMProgress)
	for rows.Next() {
		p := &domain.QCMProgress{}
		if err := rows.Scan(
			&p.ID, &p.StudentID, &p.ProgressType, &p.CertificationSeriesID, &p.ModuleID, &p.ExamID,
			&p.Faculty, &p.Year, &p.ExamDay, &p.TotalQuestions, &p.CorrectAnswers, &p.IncorrectAnswers,
			&p.CompletionPercentage, &p.BestScore, &p.LatestScore, &p.AttemptCount, &p.IsCompleted,
			&p.FirstCompletedAt, &p.LastAttemptAt, &p.CreatedAt, &p.UpdatedAt,
		); err != nil {
			return nil, fmt.Errorf("failed to scan progress: %w", err)
		}
		if p.CertificationSeriesID != nil {
			result[*p.CertificationSeriesID] = p
		}
	}
	return result, nil
}

// GetObjectiveProgress gets progress for a single objective (module/faculty/year combination)
func (r *ProgressRepository) GetObjectiveProgress(ctx context.Context, studentID, moduleID int64, faculty, year string) (*domain.QCMProgress, error) {
	p := &domain.QCMProgress{}
	query := `
		SELECT id, student_id, progress_type, certification_series_id, module_id, exam_id,
		       faculty, year, exam_day, total_questions, correct_answers, incorrect_answers,
		       completion_percentage, best_score, latest_score, attempt_count, is_completed,
		       first_completed_at, last_attempt_at, created_at, updated_at
		FROM qcm_progress
		WHERE student_id = $1 AND module_id = $2 AND faculty = $3 AND year = $4
		  AND progress_type = 'OBJECTIVE_SERIES'
	`
	err := r.db.QueryRow(ctx, query, studentID, moduleID, faculty, year).Scan(
		&p.ID, &p.StudentID, &p.ProgressType, &p.CertificationSeriesID, &p.ModuleID, &p.ExamID,
		&p.Faculty, &p.Year, &p.ExamDay, &p.TotalQuestions, &p.CorrectAnswers, &p.IncorrectAnswers,
		&p.CompletionPercentage, &p.BestScore, &p.LatestScore, &p.AttemptCount, &p.IsCompleted,
		&p.FirstCompletedAt, &p.LastAttemptAt, &p.CreatedAt, &p.UpdatedAt,
	)
	if err == pgx.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, fmt.Errorf("failed to get objective progress: %w", err)
	}
	return p, nil
}

// GetObjectiveProgressBatch gets progress for multiple faculty/year combinations in one query
func (r *ProgressRepository) GetObjectiveProgressBatch(ctx context.Context, studentID, moduleID int64, pairs []domain.FacultyYearPair) (map[string]*domain.QCMProgress, error) {
	if len(pairs) == 0 {
		return make(map[string]*domain.QCMProgress), nil
	}

	// Build WHERE clause with OR conditions for each faculty/year pair
	conditions := make([]string, len(pairs))
	args := []interface{}{studentID, moduleID}
	argIndex := 3

	for i, pair := range pairs {
		conditions[i] = fmt.Sprintf("(faculty = $%d AND year = $%d)", argIndex, argIndex+1)
		args = append(args, pair.Faculty, pair.Year)
		argIndex += 2
	}

	query := fmt.Sprintf(`
		SELECT id, student_id, progress_type, certification_series_id, module_id, exam_id,
		       faculty, year, exam_day, total_questions, correct_answers, incorrect_answers,
		       completion_percentage, best_score, latest_score, attempt_count, is_completed,
		       first_completed_at, last_attempt_at, created_at, updated_at
		FROM qcm_progress
		WHERE student_id = $1
		  AND module_id = $2
		  AND progress_type = 'OBJECTIVE_SERIES'
		  AND (%s)
	`, strings.Join(conditions, " OR "))

	rows, err := r.db.Query(ctx, query, args...)
	if err != nil {
		return nil, fmt.Errorf("failed to batch get objective progress: %w", err)
	}
	defer rows.Close()

	result := make(map[string]*domain.QCMProgress)
	for rows.Next() {
		p := &domain.QCMProgress{}
		if err := rows.Scan(
			&p.ID, &p.StudentID, &p.ProgressType, &p.CertificationSeriesID, &p.ModuleID, &p.ExamID,
			&p.Faculty, &p.Year, &p.ExamDay, &p.TotalQuestions, &p.CorrectAnswers, &p.IncorrectAnswers,
			&p.CompletionPercentage, &p.BestScore, &p.LatestScore, &p.AttemptCount, &p.IsCompleted,
			&p.FirstCompletedAt, &p.LastAttemptAt, &p.CreatedAt, &p.UpdatedAt,
		); err != nil {
			return nil, fmt.Errorf("failed to scan progress: %w", err)
		}
		if p.Faculty != nil && p.Year != nil {
			key := fmt.Sprintf("%s-%s", *p.Faculty, *p.Year)
			result[key] = p
		}
	}
	return result, nil
}

// GetExamProgress gets progress for a single exam (day/faculty/year combination)
func (r *ProgressRepository) GetExamProgress(ctx context.Context, studentID int64, examDay, faculty, year string) (*domain.QCMProgress, error) {
	p := &domain.QCMProgress{}
	query := `
		SELECT id, student_id, progress_type, certification_series_id, module_id, exam_id,
		       faculty, year, exam_day, total_questions, correct_answers, incorrect_answers,
		       completion_percentage, best_score, latest_score, attempt_count, is_completed,
		       first_completed_at, last_attempt_at, created_at, updated_at
		FROM qcm_progress
		WHERE student_id = $1 AND exam_day = $2 AND faculty = $3 AND year = $4
		  AND progress_type = 'EXAM'
	`
	err := r.db.QueryRow(ctx, query, studentID, examDay, faculty, year).Scan(
		&p.ID, &p.StudentID, &p.ProgressType, &p.CertificationSeriesID, &p.ModuleID, &p.ExamID,
		&p.Faculty, &p.Year, &p.ExamDay, &p.TotalQuestions, &p.CorrectAnswers, &p.IncorrectAnswers,
		&p.CompletionPercentage, &p.BestScore, &p.LatestScore, &p.AttemptCount, &p.IsCompleted,
		&p.FirstCompletedAt, &p.LastAttemptAt, &p.CreatedAt, &p.UpdatedAt,
	)
	if err == pgx.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, fmt.Errorf("failed to get exam progress: %w", err)
	}
	return p, nil
}

// GetExamProgressBatch gets progress for multiple faculty/year combinations for a specific day
func (r *ProgressRepository) GetExamProgressBatch(ctx context.Context, studentID int64, examDay string, pairs []domain.FacultyYearPair) (map[string]*domain.QCMProgress, error) {
	if len(pairs) == 0 {
		return make(map[string]*domain.QCMProgress), nil
	}

	// Build WHERE clause with OR conditions for each faculty/year pair
	conditions := make([]string, len(pairs))
	args := []interface{}{studentID, examDay}
	argIndex := 3

	for i, pair := range pairs {
		conditions[i] = fmt.Sprintf("(faculty = $%d AND year = $%d)", argIndex, argIndex+1)
		args = append(args, pair.Faculty, pair.Year)
		argIndex += 2
	}

	query := fmt.Sprintf(`
		SELECT id, student_id, progress_type, certification_series_id, module_id, exam_id,
		       faculty, year, exam_day, total_questions, correct_answers, incorrect_answers,
		       completion_percentage, best_score, latest_score, attempt_count, is_completed,
		       first_completed_at, last_attempt_at, created_at, updated_at
		FROM qcm_progress
		WHERE student_id = $1
		  AND exam_day = $2
		  AND progress_type = 'EXAM'
		  AND (%s)
	`, strings.Join(conditions, " OR "))

	rows, err := r.db.Query(ctx, query, args...)
	if err != nil {
		return nil, fmt.Errorf("failed to batch get exam progress: %w", err)
	}
	defer rows.Close()

	result := make(map[string]*domain.QCMProgress)
	for rows.Next() {
		p := &domain.QCMProgress{}
		if err := rows.Scan(
			&p.ID, &p.StudentID, &p.ProgressType, &p.CertificationSeriesID, &p.ModuleID, &p.ExamID,
			&p.Faculty, &p.Year, &p.ExamDay, &p.TotalQuestions, &p.CorrectAnswers, &p.IncorrectAnswers,
			&p.CompletionPercentage, &p.BestScore, &p.LatestScore, &p.AttemptCount, &p.IsCompleted,
			&p.FirstCompletedAt, &p.LastAttemptAt, &p.CreatedAt, &p.UpdatedAt,
		); err != nil {
			return nil, fmt.Errorf("failed to scan progress: %w", err)
		}
		if p.Faculty != nil && p.Year != nil {
			key := fmt.Sprintf("%s-%s", *p.Faculty, *p.Year)
			result[key] = p
		}
	}
	return result, nil
}

// UpsertProgress creates or updates progress record
func (r *ProgressRepository) UpsertProgress(ctx context.Context, p *domain.QCMProgress) error {
	now := time.Now()
	p.LastAttemptAt = &now
	p.AttemptCount++

	// Calculate completion percentage based on answered questions (not correctness)
	if p.TotalQuestions > 0 {
		answeredQuestions := p.CorrectAnswers + p.IncorrectAnswers
		p.CompletionPercentage = float64(answeredQuestions) / float64(p.TotalQuestions) * 100
	}

	// Update best score if applicable
	if p.LatestScore != nil {
		if p.BestScore == nil || *p.LatestScore > *p.BestScore {
			p.BestScore = p.LatestScore
		}
	}

	// Mark as completed if all questions were answered
	answeredQuestions := p.CorrectAnswers + p.IncorrectAnswers
	if answeredQuestions == p.TotalQuestions && p.TotalQuestions > 0 {
		p.IsCompleted = true
		if p.FirstCompletedAt == nil {
			p.FirstCompletedAt = &now
		}
	}

	var query string
	var args []interface{}

	switch p.ProgressType {
	case domain.ProgressTypeCertificationSeries:
		query = `
			INSERT INTO qcm_progress (
				student_id, progress_type, certification_series_id,
				total_questions, correct_answers, incorrect_answers, completion_percentage,
				best_score, latest_score, attempt_count, is_completed, first_completed_at, last_attempt_at
			) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
			ON CONFLICT (student_id, certification_series_id)
			WHERE progress_type = 'CERTIFICATION_SERIES' AND certification_series_id IS NOT NULL
			DO UPDATE SET
				total_questions = EXCLUDED.total_questions,
				correct_answers = EXCLUDED.correct_answers,
				incorrect_answers = EXCLUDED.incorrect_answers,
				completion_percentage = EXCLUDED.completion_percentage,
				best_score = GREATEST(qcm_progress.best_score, EXCLUDED.best_score),
				latest_score = EXCLUDED.latest_score,
				attempt_count = qcm_progress.attempt_count + 1,
				is_completed = EXCLUDED.is_completed,
				first_completed_at = COALESCE(qcm_progress.first_completed_at, EXCLUDED.first_completed_at),
				last_attempt_at = EXCLUDED.last_attempt_at
		`
		args = []interface{}{
			p.StudentID, p.ProgressType, p.CertificationSeriesID,
			p.TotalQuestions, p.CorrectAnswers, p.IncorrectAnswers, p.CompletionPercentage,
			p.BestScore, p.LatestScore, p.AttemptCount, p.IsCompleted, p.FirstCompletedAt, p.LastAttemptAt,
		}

	case domain.ProgressTypeObjectiveSeries:
		query = `
			INSERT INTO qcm_progress (
				student_id, progress_type, module_id, faculty, year,
				total_questions, correct_answers, incorrect_answers, completion_percentage,
				best_score, latest_score, attempt_count, is_completed, first_completed_at, last_attempt_at
			) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
			ON CONFLICT (student_id, module_id, faculty, year)
			WHERE progress_type = 'OBJECTIVE_SERIES' AND module_id IS NOT NULL
			DO UPDATE SET
				total_questions = EXCLUDED.total_questions,
				correct_answers = EXCLUDED.correct_answers,
				incorrect_answers = EXCLUDED.incorrect_answers,
				completion_percentage = EXCLUDED.completion_percentage,
				best_score = GREATEST(qcm_progress.best_score, EXCLUDED.best_score),
				latest_score = EXCLUDED.latest_score,
				attempt_count = qcm_progress.attempt_count + 1,
				is_completed = EXCLUDED.is_completed,
				first_completed_at = COALESCE(qcm_progress.first_completed_at, EXCLUDED.first_completed_at),
				last_attempt_at = EXCLUDED.last_attempt_at
		`
		args = []interface{}{
			p.StudentID, p.ProgressType, p.ModuleID, p.Faculty, p.Year,
			p.TotalQuestions, p.CorrectAnswers, p.IncorrectAnswers, p.CompletionPercentage,
			p.BestScore, p.LatestScore, p.AttemptCount, p.IsCompleted, p.FirstCompletedAt, p.LastAttemptAt,
		}

	case domain.ProgressTypeExam:
		query = `
			INSERT INTO qcm_progress (
				student_id, progress_type, exam_id, exam_day, faculty, year,
				total_questions, correct_answers, incorrect_answers, completion_percentage,
				best_score, latest_score, attempt_count, is_completed, first_completed_at, last_attempt_at
			) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
			ON CONFLICT (student_id, exam_day, faculty, year)
			WHERE progress_type = 'EXAM' AND exam_day IS NOT NULL
			DO UPDATE SET
				total_questions = EXCLUDED.total_questions,
				correct_answers = EXCLUDED.correct_answers,
				incorrect_answers = EXCLUDED.incorrect_answers,
				completion_percentage = EXCLUDED.completion_percentage,
				best_score = GREATEST(qcm_progress.best_score, EXCLUDED.best_score),
				latest_score = EXCLUDED.latest_score,
				attempt_count = qcm_progress.attempt_count + 1,
				is_completed = EXCLUDED.is_completed,
				first_completed_at = COALESCE(qcm_progress.first_completed_at, EXCLUDED.first_completed_at),
				last_attempt_at = EXCLUDED.last_attempt_at
		`
		args = []interface{}{
			p.StudentID, p.ProgressType, p.ExamID, p.ExamDay, p.Faculty, p.Year,
			p.TotalQuestions, p.CorrectAnswers, p.IncorrectAnswers, p.CompletionPercentage,
			p.BestScore, p.LatestScore, p.AttemptCount, p.IsCompleted, p.FirstCompletedAt, p.LastAttemptAt,
		}

	default:
		return fmt.Errorf("invalid progress type: %s", p.ProgressType)
	}

	_, err := r.db.Exec(ctx, query, args...)
	if err != nil {
		return fmt.Errorf("failed to upsert progress: %w", err)
	}
	return nil
}

// GetSpecialtyOverallProgress gets aggregated progress for a certification specialty
func (r *ProgressRepository) GetSpecialtyOverallProgress(ctx context.Context, studentID, specialtyID int64) (*domain.SpecialtyOverallProgress, error) {
	query := `
		SELECT
			COUNT(CASE WHEN p.is_completed = TRUE THEN 1 END) as completed,
			COUNT(cs.id) as total,
			COALESCE(AVG(p.completion_percentage), 0) as avg_pct
		FROM certification_series cs
		LEFT JOIN qcm_progress p ON p.certification_series_id = cs.id
			AND p.student_id = $1 AND p.progress_type = 'CERTIFICATION_SERIES'
		WHERE cs.certification_specialty_id = $2 AND cs.is_active = TRUE
	`
	var result domain.SpecialtyOverallProgress
	err := r.db.QueryRow(ctx, query, studentID, specialtyID).Scan(
		&result.CompletedSeries, &result.TotalSeries, &result.OverallPercentage,
	)
	if err != nil {
		return nil, fmt.Errorf("failed to get specialty overall progress: %w", err)
	}
	return &result, nil
}

// GetProgressByStudent gets all progress records for a student (for dashboard/analytics)
func (r *ProgressRepository) GetProgressByStudent(ctx context.Context, studentID int64, progressType *domain.ProgressType) ([]*domain.QCMProgress, error) {
	query := `
		SELECT id, student_id, progress_type, certification_series_id, module_id, exam_id,
		       faculty, year, exam_day, total_questions, correct_answers, incorrect_answers,
		       completion_percentage, best_score, latest_score, attempt_count, is_completed,
		       first_completed_at, last_attempt_at, created_at, updated_at
		FROM qcm_progress
		WHERE student_id = $1 AND ($2::text IS NULL OR progress_type = $2)
		ORDER BY last_attempt_at DESC
	`
	rows, err := r.db.Query(ctx, query, studentID, progressType)
	if err != nil {
		return nil, fmt.Errorf("failed to get student progress: %w", err)
	}
	defer rows.Close()

	var results []*domain.QCMProgress
	for rows.Next() {
		p := &domain.QCMProgress{}
		if err := rows.Scan(
			&p.ID, &p.StudentID, &p.ProgressType, &p.CertificationSeriesID, &p.ModuleID, &p.ExamID,
			&p.Faculty, &p.Year, &p.ExamDay, &p.TotalQuestions, &p.CorrectAnswers, &p.IncorrectAnswers,
			&p.CompletionPercentage, &p.BestScore, &p.LatestScore, &p.AttemptCount, &p.IsCompleted,
			&p.FirstCompletedAt, &p.LastAttemptAt, &p.CreatedAt, &p.UpdatedAt,
		); err != nil {
			return nil, fmt.Errorf("failed to scan progress: %w", err)
		}
		results = append(results, p)
	}
	return results, nil
}
