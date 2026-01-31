package repository

import (
	"context"
	"fmt"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/neurovers/heal/backend/internal/domain"
	"github.com/neurovers/heal/backend/internal/events"
)

type CourseProgressRepository struct {
	db           *pgxpool.Pool
	eventEmitter events.EventEmitter
}

func NewCourseProgressRepository(db *pgxpool.Pool, eventEmitter events.EventEmitter) *CourseProgressRepository {
	return &CourseProgressRepository{
		db:           db,
		eventEmitter: eventEmitter,
	}
}

// GetCourseProgress retrieves progress for a specific student and course
// Performance: Single query with indexes on student_id and course_id
func (r *CourseProgressRepository) GetCourseProgress(ctx context.Context, studentID, courseID int64) (*domain.CourseProgress, error) {
	var progress domain.CourseProgress

	query := `
		SELECT id, student_id, course_id, completed_lessons, total_lessons,
		       completion_percentage, is_completed, first_completed_at,
		       last_updated_at, created_at
		FROM course_progress
		WHERE student_id = $1 AND course_id = $2
	`

	err := r.db.QueryRow(ctx, query, studentID, courseID).Scan(
		&progress.ID,
		&progress.StudentID,
		&progress.CourseID,
		&progress.CompletedLessons,
		&progress.TotalLessons,
		&progress.CompletionPercentage,
		&progress.IsCompleted,
		&progress.FirstCompletedAt,
		&progress.LastUpdatedAt,
		&progress.CreatedAt,
	)
	if err == pgx.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, fmt.Errorf("failed to get course progress: %w", err)
	}

	return &progress, nil
}

// UpsertLessonCompletion adds a lesson to completed lessons and updates progress
// Performance: Uses INSERT ... ON CONFLICT for atomic upsert
// Returns: Updated progress and boolean indicating if course was just completed
func (r *CourseProgressRepository) UpsertLessonCompletion(
	ctx context.Context,
	studentID, courseID, lessonID int64,
	totalLessons int,
) (*domain.CourseProgress, bool, error) {
	// Start transaction for atomicity
	tx, err := r.db.Begin(ctx)
	if err != nil {
		return nil, false, fmt.Errorf("failed to begin transaction: %w", err)
	}
	defer tx.Rollback(ctx)

	// Get or create progress record with row lock
	var progress domain.CourseProgress
	getQuery := `
		SELECT id, student_id, course_id, completed_lessons, total_lessons,
		       completion_percentage, is_completed, first_completed_at,
		       last_updated_at, created_at
		FROM course_progress
		WHERE student_id = $1 AND course_id = $2
		FOR UPDATE
	`

	err = tx.QueryRow(ctx, getQuery, studentID, courseID).Scan(
		&progress.ID,
		&progress.StudentID,
		&progress.CourseID,
		&progress.CompletedLessons,
		&progress.TotalLessons,
		&progress.CompletionPercentage,
		&progress.IsCompleted,
		&progress.FirstCompletedAt,
		&progress.LastUpdatedAt,
		&progress.CreatedAt,
	)
	if err == pgx.ErrNoRows {
		// Create new progress record
		progress = domain.CourseProgress{
			StudentID:        studentID,
			CourseID:         courseID,
			CompletedLessons: domain.Int64Array{},
			TotalLessons:     totalLessons,
		}
	} else if err != nil {
		return nil, false, fmt.Errorf("failed to get progress: %w", err)
	}

	// Add lesson if not already completed
	wasAdded := progress.CompletedLessons.Add(lessonID)
	if !wasAdded {
		// Lesson already completed, just return current progress
		if err := tx.Commit(ctx); err != nil {
			return nil, false, fmt.Errorf("failed to commit transaction: %w", err)
		}
		return &progress, false, nil
	}

	// Update total lessons if provided is greater
	if totalLessons > progress.TotalLessons {
		progress.TotalLessons = totalLessons
	}

	// Calculate completion percentage
	if progress.TotalLessons > 0 {
		progress.CompletionPercentage = (float64(progress.CompletedLessons.Count()) / float64(progress.TotalLessons)) * 100
	}

	// Check if course just became completed
	wasJustCompleted := false
	if progress.CompletionPercentage >= 100 && !progress.IsCompleted {
		progress.IsCompleted = true
		now := time.Now()
		progress.FirstCompletedAt = &now
		wasJustCompleted = true
	}

	// Upsert progress record
	upsertQuery := `
		INSERT INTO course_progress (
			student_id, course_id, completed_lessons, total_lessons,
			completion_percentage, is_completed, first_completed_at
		) VALUES (
			$1, $2, $3, $4, $5, $6, $7
		)
		ON CONFLICT (student_id, course_id)
		DO UPDATE SET
			completed_lessons = EXCLUDED.completed_lessons,
			total_lessons = EXCLUDED.total_lessons,
			completion_percentage = EXCLUDED.completion_percentage,
			is_completed = EXCLUDED.is_completed,
			first_completed_at = COALESCE(course_progress.first_completed_at, EXCLUDED.first_completed_at)
		RETURNING id, last_updated_at, created_at
	`

	err = tx.QueryRow(ctx, upsertQuery,
		progress.StudentID,
		progress.CourseID,
		progress.CompletedLessons,
		progress.TotalLessons,
		progress.CompletionPercentage,
		progress.IsCompleted,
		progress.FirstCompletedAt,
	).Scan(&progress.ID, &progress.LastUpdatedAt, &progress.CreatedAt)
	if err != nil {
		return nil, false, fmt.Errorf("failed to upsert progress: %w", err)
	}

	// Commit transaction
	if err := tx.Commit(ctx); err != nil {
		return nil, false, fmt.Errorf("failed to commit transaction: %w", err)
	}

	// Emit course completion event if just completed
	// Performance: Async event emission (non-blocking)
	if wasJustCompleted && r.eventEmitter != nil {
		r.eventEmitter.Emit(ctx, events.NewEvent(
			events.EventCourseCompleted,
			studentID,
			map[string]interface{}{
				"courseId":             courseID,
				"completionPercentage": progress.CompletionPercentage,
				"totalLessons":         progress.TotalLessons,
				"shouldCelebrate":      true,
			},
		))
	}

	return &progress, wasJustCompleted, nil
}

// GetBatchCourseProgress retrieves progress for multiple courses
// Performance: Single query with IN clause to prevent N+1 queries
func (r *CourseProgressRepository) GetBatchCourseProgress(
	ctx context.Context,
	studentID int64,
	courseIDs []int64,
) (map[int64]*domain.CourseProgress, error) {
	if len(courseIDs) == 0 {
		return make(map[int64]*domain.CourseProgress), nil
	}

	query := `
		SELECT id, student_id, course_id, completed_lessons, total_lessons,
		       completion_percentage, is_completed, first_completed_at,
		       last_updated_at, created_at
		FROM course_progress
		WHERE student_id = $1 AND course_id = ANY($2)
	`

	rows, err := r.db.Query(ctx, query, studentID, courseIDs)
	if err != nil {
		return nil, fmt.Errorf("failed to get batch progress: %w", err)
	}
	defer rows.Close()

	// Convert to map for O(1) lookups
	result := make(map[int64]*domain.CourseProgress)
	for rows.Next() {
		var progress domain.CourseProgress
		err := rows.Scan(
			&progress.ID,
			&progress.StudentID,
			&progress.CourseID,
			&progress.CompletedLessons,
			&progress.TotalLessons,
			&progress.CompletionPercentage,
			&progress.IsCompleted,
			&progress.FirstCompletedAt,
			&progress.LastUpdatedAt,
			&progress.CreatedAt,
		)
		if err != nil {
			return nil, fmt.Errorf("failed to scan progress: %w", err)
		}
		result[progress.CourseID] = &progress
	}

	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("error iterating rows: %w", err)
	}

	return result, nil
}

// DeleteCourseProgress removes progress record (useful for testing or resets)
func (r *CourseProgressRepository) DeleteCourseProgress(ctx context.Context, studentID, courseID int64) error {
	query := `DELETE FROM course_progress WHERE student_id = $1 AND course_id = $2`

	_, err := r.db.Exec(ctx, query, studentID, courseID)
	if err != nil {
		return fmt.Errorf("failed to delete course progress: %w", err)
	}

	return nil
}
