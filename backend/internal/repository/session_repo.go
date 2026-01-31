package repository

import (
	"context"
	"encoding/json"
	"fmt"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/neurovers/heal/backend/internal/domain"
)

type SessionRepository struct {
	db *pgxpool.Pool
}

func NewSessionRepository(db *pgxpool.Pool) *SessionRepository {
	return &SessionRepository{db: db}
}

// generateSessionID creates a unique session identifier
func generateSessionID() string {
	return fmt.Sprintf("session-%s", uuid.New().String())
}

// GetActiveSession finds an in-progress session for the given criteria
func (r *SessionRepository) GetActiveSession(ctx context.Context, studentID int64, examType domain.ProgressType, examID, seriesID, moduleID *int64, faculty, year, examDay *string) (*domain.QCMSession, error) {
	s := &domain.QCMSession{}

	// Build query based on exam type
	var query string
	var args []interface{}

	switch examType {
	case domain.ProgressTypeCertificationSeries:
		query = `
			SELECT id, session_id, student_id, exam_type, exam_id, series_id, module_id,
			       faculty, year, exam_day, mode, status, time_limit_minutes, elapsed_seconds,
			       current_question_index, total_questions, answers, bookmarks, notes,
			       started_at, completed_at, last_updated_at, created_at
			FROM qcm_sessions
			WHERE student_id = $1 AND exam_type = $2 AND series_id = $3 AND status = 'IN_PROGRESS'
			ORDER BY created_at DESC LIMIT 1
		`
		args = []interface{}{studentID, examType, seriesID}

	case domain.ProgressTypeObjectiveSeries:
		query = `
			SELECT id, session_id, student_id, exam_type, exam_id, series_id, module_id,
			       faculty, year, exam_day, mode, status, time_limit_minutes, elapsed_seconds,
			       current_question_index, total_questions, answers, bookmarks, notes,
			       started_at, completed_at, last_updated_at, created_at
			FROM qcm_sessions
			WHERE student_id = $1 AND exam_type = $2 AND module_id = $3 AND faculty = $4 AND year = $5 AND status = 'IN_PROGRESS'
			ORDER BY created_at DESC LIMIT 1
		`
		args = []interface{}{studentID, examType, moduleID, faculty, year}

	case domain.ProgressTypeExam:
		query = `
			SELECT id, session_id, student_id, exam_type, exam_id, series_id, module_id,
			       faculty, year, exam_day, mode, status, time_limit_minutes, elapsed_seconds,
			       current_question_index, total_questions, answers, bookmarks, notes,
			       started_at, completed_at, last_updated_at, created_at
			FROM qcm_sessions
			WHERE student_id = $1 AND exam_type = $2 AND exam_day = $3 AND faculty = $4 AND year = $5 AND status = 'IN_PROGRESS'
			ORDER BY created_at DESC LIMIT 1
		`
		args = []interface{}{studentID, examType, examDay, faculty, year}

	default:
		return nil, fmt.Errorf("invalid exam type: %s", examType)
	}

	err := r.db.QueryRow(ctx, query, args...).Scan(
		&s.ID, &s.SessionID, &s.StudentID, &s.ExamType, &s.ExamID, &s.SeriesID, &s.ModuleID,
		&s.Faculty, &s.Year, &s.ExamDay, &s.Mode, &s.Status, &s.TimeLimitMinutes, &s.ElapsedSeconds,
		&s.CurrentQuestionIndex, &s.TotalQuestions, &s.Answers, &s.Bookmarks, &s.Notes,
		&s.StartedAt, &s.CompletedAt, &s.LastUpdatedAt, &s.CreatedAt,
	)
	if err == pgx.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, fmt.Errorf("failed to get active session: %w", err)
	}
	return s, nil
}

// GetSessionByID retrieves a session by its session_id
func (r *SessionRepository) GetSessionByID(ctx context.Context, sessionID string) (*domain.QCMSession, error) {
	s := &domain.QCMSession{}
	query := `
		SELECT id, session_id, student_id, exam_type, exam_id, series_id, module_id,
		       faculty, year, exam_day, mode, status, time_limit_minutes, elapsed_seconds,
		       current_question_index, total_questions, answers, bookmarks, notes,
		       started_at, completed_at, last_updated_at, created_at
		FROM qcm_sessions
		WHERE session_id = $1
	`
	err := r.db.QueryRow(ctx, query, sessionID).Scan(
		&s.ID, &s.SessionID, &s.StudentID, &s.ExamType, &s.ExamID, &s.SeriesID, &s.ModuleID,
		&s.Faculty, &s.Year, &s.ExamDay, &s.Mode, &s.Status, &s.TimeLimitMinutes, &s.ElapsedSeconds,
		&s.CurrentQuestionIndex, &s.TotalQuestions, &s.Answers, &s.Bookmarks, &s.Notes,
		&s.StartedAt, &s.CompletedAt, &s.LastUpdatedAt, &s.CreatedAt,
	)
	if err == pgx.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, fmt.Errorf("failed to get session by ID: %w", err)
	}
	return s, nil
}

// CreateSession creates a new QCM session
func (r *SessionRepository) CreateSession(ctx context.Context, input *domain.SessionInput, studentID int64) (*domain.QCMSession, error) {
	sessionID := generateSessionID()
	now := time.Now()

	// Default JSON values
	emptyObj := json.RawMessage("{}")
	emptyArr := json.RawMessage("[]")

	query := `
		INSERT INTO qcm_sessions (
			session_id, student_id, exam_type, exam_id, series_id, module_id,
			faculty, year, exam_day, mode, status, time_limit_minutes,
			elapsed_seconds, current_question_index, total_questions,
			answers, bookmarks, notes, started_at, last_updated_at
		) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20)
		RETURNING id, session_id, student_id, exam_type, exam_id, series_id, module_id,
		          faculty, year, exam_day, mode, status, time_limit_minutes, elapsed_seconds,
		          current_question_index, total_questions, answers, bookmarks, notes,
		          started_at, completed_at, last_updated_at, created_at
	`

	s := &domain.QCMSession{}
	err := r.db.QueryRow(ctx, query,
		sessionID, studentID, input.ExamType, input.ExamID, input.SeriesID, input.ModuleID,
		input.Faculty, input.Year, input.ExamDay, input.Mode, domain.SessionStatusInProgress, input.TimeLimitMinutes,
		0, 0, input.TotalQuestions, emptyObj, emptyArr, emptyObj, now, now,
	).Scan(
		&s.ID, &s.SessionID, &s.StudentID, &s.ExamType, &s.ExamID, &s.SeriesID, &s.ModuleID,
		&s.Faculty, &s.Year, &s.ExamDay, &s.Mode, &s.Status, &s.TimeLimitMinutes, &s.ElapsedSeconds,
		&s.CurrentQuestionIndex, &s.TotalQuestions, &s.Answers, &s.Bookmarks, &s.Notes,
		&s.StartedAt, &s.CompletedAt, &s.LastUpdatedAt, &s.CreatedAt,
	)
	if err != nil {
		return nil, fmt.Errorf("failed to create session: %w", err)
	}
	return s, nil
}

// UpdateSession updates session progress (single UPDATE, no transaction overhead)
func (r *SessionRepository) UpdateSession(ctx context.Context, sessionID string, input *domain.SessionUpdateInput) error {
	// Build dynamic UPDATE query based on provided fields
	setClauses := []string{}
	args := []interface{}{}
	argIdx := 1

	if input.CurrentQuestionIndex != nil {
		setClauses = append(setClauses, fmt.Sprintf("current_question_index = $%d", argIdx))
		args = append(args, *input.CurrentQuestionIndex)
		argIdx++
	}
	if input.ElapsedSeconds != nil {
		setClauses = append(setClauses, fmt.Sprintf("elapsed_seconds = $%d", argIdx))
		args = append(args, *input.ElapsedSeconds)
		argIdx++
	}
	if input.Answers != nil {
		setClauses = append(setClauses, fmt.Sprintf("answers = $%d", argIdx))
		args = append(args, input.Answers)
		argIdx++
	}
	if input.Bookmarks != nil {
		setClauses = append(setClauses, fmt.Sprintf("bookmarks = $%d", argIdx))
		args = append(args, input.Bookmarks)
		argIdx++
	}
	if input.Notes != nil {
		setClauses = append(setClauses, fmt.Sprintf("notes = $%d", argIdx))
		args = append(args, input.Notes)
		argIdx++
	}

	if len(setClauses) == 0 {
		return nil // Nothing to update
	}

	// Add session_id as the last argument
	args = append(args, sessionID)

	query := fmt.Sprintf(`
		UPDATE qcm_sessions
		SET %s
		WHERE session_id = $%d AND status = 'IN_PROGRESS'
	`, joinStrings(setClauses, ", "), argIdx)

	result, err := r.db.Exec(ctx, query, args...)
	if err != nil {
		return fmt.Errorf("failed to update session: %w", err)
	}
	if result.RowsAffected() == 0 {
		return fmt.Errorf("session not found or already completed")
	}
	return nil
}

// CompleteSession marks session as completed and updates progress (transactional)
func (r *SessionRepository) CompleteSession(ctx context.Context, sessionID string, progressRepo *ProgressRepository, score float64, correctCount, totalCount int) (*domain.SessionCompletionResult, error) {
	tx, err := r.db.Begin(ctx)
	if err != nil {
		return nil, fmt.Errorf("failed to begin transaction: %w", err)
	}
	defer tx.Rollback(ctx)

	now := time.Now()

	// Get and lock the session
	var session domain.QCMSession
	query := `
		SELECT id, session_id, student_id, exam_type, exam_id, series_id, module_id,
		       faculty, year, exam_day, mode, status, time_limit_minutes, elapsed_seconds,
		       current_question_index, total_questions, answers, bookmarks, notes,
		       started_at, completed_at, last_updated_at, created_at
		FROM qcm_sessions
		WHERE session_id = $1
		FOR UPDATE
	`
	err = tx.QueryRow(ctx, query, sessionID).Scan(
		&session.ID, &session.SessionID, &session.StudentID, &session.ExamType, &session.ExamID, &session.SeriesID, &session.ModuleID,
		&session.Faculty, &session.Year, &session.ExamDay, &session.Mode, &session.Status, &session.TimeLimitMinutes, &session.ElapsedSeconds,
		&session.CurrentQuestionIndex, &session.TotalQuestions, &session.Answers, &session.Bookmarks, &session.Notes,
		&session.StartedAt, &session.CompletedAt, &session.LastUpdatedAt, &session.CreatedAt,
	)
	if err == pgx.ErrNoRows {
		return nil, fmt.Errorf("session not found")
	}
	if err != nil {
		return nil, fmt.Errorf("failed to get session: %w", err)
	}

	if session.Status != domain.SessionStatusInProgress {
		return nil, fmt.Errorf("session is not in progress")
	}

	// Update session status to completed
	updateQuery := `
		UPDATE qcm_sessions
		SET status = 'COMPLETED', completed_at = $2
		WHERE session_id = $1
	`
	_, err = tx.Exec(ctx, updateQuery, sessionID, now)
	if err != nil {
		return nil, fmt.Errorf("failed to complete session: %w", err)
	}

	// Build progress record based on session type
	progress := &domain.QCMProgress{
		StudentID:      session.StudentID,
		ProgressType:   session.ExamType,
		TotalQuestions: totalCount,
		CorrectAnswers: correctCount,
		IncorrectAnswers: totalCount - correctCount,
		LatestScore:    &score,
	}

	switch session.ExamType {
	case domain.ProgressTypeCertificationSeries:
		progress.CertificationSeriesID = session.SeriesID
	case domain.ProgressTypeObjectiveSeries:
		progress.ModuleID = session.ModuleID
		progress.Faculty = session.Faculty
		progress.Year = session.Year
	case domain.ProgressTypeExam:
		progress.ExamID = session.ExamID
		progress.ExamDay = session.ExamDay
		progress.Faculty = session.Faculty
		progress.Year = session.Year
	}

	// Get current progress to calculate attempt number and best score
	var attemptCount int
	var bestScore *float64

	// Query current progress within transaction
	var progressQuery string
	var progressArgs []interface{}

	switch session.ExamType {
	case domain.ProgressTypeCertificationSeries:
		progressQuery = `
			SELECT attempt_count, best_score FROM qcm_progress
			WHERE student_id = $1 AND certification_series_id = $2 AND progress_type = 'CERTIFICATION_SERIES'
		`
		progressArgs = []interface{}{session.StudentID, session.SeriesID}
	case domain.ProgressTypeObjectiveSeries:
		progressQuery = `
			SELECT attempt_count, best_score FROM qcm_progress
			WHERE student_id = $1 AND module_id = $2 AND faculty = $3 AND year = $4 AND progress_type = 'OBJECTIVE_SERIES'
		`
		progressArgs = []interface{}{session.StudentID, session.ModuleID, session.Faculty, session.Year}
	case domain.ProgressTypeExam:
		progressQuery = `
			SELECT attempt_count, best_score FROM qcm_progress
			WHERE student_id = $1 AND exam_day = $2 AND faculty = $3 AND year = $4 AND progress_type = 'EXAM'
		`
		progressArgs = []interface{}{session.StudentID, session.ExamDay, session.Faculty, session.Year}
	}

	err = tx.QueryRow(ctx, progressQuery, progressArgs...).Scan(&attemptCount, &bestScore)
	if err == pgx.ErrNoRows {
		attemptCount = 0
		bestScore = nil
	} else if err != nil {
		return nil, fmt.Errorf("failed to get existing progress: %w", err)
	}

	// Update best score
	if bestScore == nil || score > *bestScore {
		bestScore = &score
	}

	// Commit transaction
	if err := tx.Commit(ctx); err != nil {
		return nil, fmt.Errorf("failed to commit transaction: %w", err)
	}

	// Upsert progress outside transaction (separate operation)
	if err := progressRepo.UpsertProgress(ctx, progress); err != nil {
		// Log error but don't fail the completion
		fmt.Printf("Warning: failed to update progress: %v\n", err)
	}

	return &domain.SessionCompletionResult{
		SessionID:     sessionID,
		Score:         score,
		MaxScore:      100,
		Passed:        score >= 50, // 50% passing threshold
		CorrectCount:  correctCount,
		TotalCount:    totalCount,
		BestScore:     bestScore,
		AttemptNumber: attemptCount + 1,
	}, nil
}

// ResetSession archives current session and creates a fresh one
func (r *SessionRepository) ResetSession(ctx context.Context, sessionID string) (*domain.QCMSession, error) {
	tx, err := r.db.Begin(ctx)
	if err != nil {
		return nil, fmt.Errorf("failed to begin transaction: %w", err)
	}
	defer tx.Rollback(ctx)

	// Get the current session
	var oldSession domain.QCMSession
	query := `
		SELECT id, session_id, student_id, exam_type, exam_id, series_id, module_id,
		       faculty, year, exam_day, mode, time_limit_minutes, total_questions
		FROM qcm_sessions
		WHERE session_id = $1
		FOR UPDATE
	`
	err = tx.QueryRow(ctx, query, sessionID).Scan(
		&oldSession.ID, &oldSession.SessionID, &oldSession.StudentID, &oldSession.ExamType,
		&oldSession.ExamID, &oldSession.SeriesID, &oldSession.ModuleID,
		&oldSession.Faculty, &oldSession.Year, &oldSession.ExamDay, &oldSession.Mode,
		&oldSession.TimeLimitMinutes, &oldSession.TotalQuestions,
	)
	if err == pgx.ErrNoRows {
		return nil, fmt.Errorf("session not found")
	}
	if err != nil {
		return nil, fmt.Errorf("failed to get session: %w", err)
	}

	// Archive the old session
	archiveQuery := `UPDATE qcm_sessions SET status = 'ABANDONED' WHERE session_id = $1`
	_, err = tx.Exec(ctx, archiveQuery, sessionID)
	if err != nil {
		return nil, fmt.Errorf("failed to archive session: %w", err)
	}

	// Create new session
	newSessionID := generateSessionID()
	now := time.Now()
	emptyObj := json.RawMessage("{}")
	emptyArr := json.RawMessage("[]")

	insertQuery := `
		INSERT INTO qcm_sessions (
			session_id, student_id, exam_type, exam_id, series_id, module_id,
			faculty, year, exam_day, mode, status, time_limit_minutes,
			elapsed_seconds, current_question_index, total_questions,
			answers, bookmarks, notes, started_at, last_updated_at
		) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20)
		RETURNING id, session_id, student_id, exam_type, exam_id, series_id, module_id,
		          faculty, year, exam_day, mode, status, time_limit_minutes, elapsed_seconds,
		          current_question_index, total_questions, answers, bookmarks, notes,
		          started_at, completed_at, last_updated_at, created_at
	`

	newSession := &domain.QCMSession{}
	err = tx.QueryRow(ctx, insertQuery,
		newSessionID, oldSession.StudentID, oldSession.ExamType, oldSession.ExamID, oldSession.SeriesID, oldSession.ModuleID,
		oldSession.Faculty, oldSession.Year, oldSession.ExamDay, oldSession.Mode, domain.SessionStatusInProgress, oldSession.TimeLimitMinutes,
		0, 0, oldSession.TotalQuestions, emptyObj, emptyArr, emptyObj, now, now,
	).Scan(
		&newSession.ID, &newSession.SessionID, &newSession.StudentID, &newSession.ExamType, &newSession.ExamID, &newSession.SeriesID, &newSession.ModuleID,
		&newSession.Faculty, &newSession.Year, &newSession.ExamDay, &newSession.Mode, &newSession.Status, &newSession.TimeLimitMinutes, &newSession.ElapsedSeconds,
		&newSession.CurrentQuestionIndex, &newSession.TotalQuestions, &newSession.Answers, &newSession.Bookmarks, &newSession.Notes,
		&newSession.StartedAt, &newSession.CompletedAt, &newSession.LastUpdatedAt, &newSession.CreatedAt,
	)
	if err != nil {
		return nil, fmt.Errorf("failed to create new session: %w", err)
	}

	if err := tx.Commit(ctx); err != nil {
		return nil, fmt.Errorf("failed to commit transaction: %w", err)
	}

	return newSession, nil
}

// GetCompletedSession gets the most recent completed session for lookup
func (r *SessionRepository) GetCompletedSession(ctx context.Context, studentID int64, examType domain.ProgressType, examID, seriesID, moduleID *int64, faculty, year, examDay *string) (*domain.QCMSession, error) {
	s := &domain.QCMSession{}

	var query string
	var args []interface{}

	switch examType {
	case domain.ProgressTypeCertificationSeries:
		query = `
			SELECT id, session_id, student_id, exam_type, exam_id, series_id, module_id,
			       faculty, year, exam_day, mode, status, time_limit_minutes, elapsed_seconds,
			       current_question_index, total_questions, answers, bookmarks, notes,
			       started_at, completed_at, last_updated_at, created_at
			FROM qcm_sessions
			WHERE student_id = $1 AND exam_type = $2 AND series_id = $3 AND status = 'COMPLETED'
			ORDER BY completed_at DESC LIMIT 1
		`
		args = []interface{}{studentID, examType, seriesID}

	case domain.ProgressTypeObjectiveSeries:
		query = `
			SELECT id, session_id, student_id, exam_type, exam_id, series_id, module_id,
			       faculty, year, exam_day, mode, status, time_limit_minutes, elapsed_seconds,
			       current_question_index, total_questions, answers, bookmarks, notes,
			       started_at, completed_at, last_updated_at, created_at
			FROM qcm_sessions
			WHERE student_id = $1 AND exam_type = $2 AND module_id = $3 AND faculty = $4 AND year = $5 AND status = 'COMPLETED'
			ORDER BY completed_at DESC LIMIT 1
		`
		args = []interface{}{studentID, examType, moduleID, faculty, year}

	case domain.ProgressTypeExam:
		query = `
			SELECT id, session_id, student_id, exam_type, exam_id, series_id, module_id,
			       faculty, year, exam_day, mode, status, time_limit_minutes, elapsed_seconds,
			       current_question_index, total_questions, answers, bookmarks, notes,
			       started_at, completed_at, last_updated_at, created_at
			FROM qcm_sessions
			WHERE student_id = $1 AND exam_type = $2 AND exam_day = $3 AND faculty = $4 AND year = $5 AND status = 'COMPLETED'
			ORDER BY completed_at DESC LIMIT 1
		`
		args = []interface{}{studentID, examType, examDay, faculty, year}

	default:
		return nil, fmt.Errorf("invalid exam type: %s", examType)
	}

	err := r.db.QueryRow(ctx, query, args...).Scan(
		&s.ID, &s.SessionID, &s.StudentID, &s.ExamType, &s.ExamID, &s.SeriesID, &s.ModuleID,
		&s.Faculty, &s.Year, &s.ExamDay, &s.Mode, &s.Status, &s.TimeLimitMinutes, &s.ElapsedSeconds,
		&s.CurrentQuestionIndex, &s.TotalQuestions, &s.Answers, &s.Bookmarks, &s.Notes,
		&s.StartedAt, &s.CompletedAt, &s.LastUpdatedAt, &s.CreatedAt,
	)
	if err == pgx.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, fmt.Errorf("failed to get completed session: %w", err)
	}
	return s, nil
}

// GetAllActiveSessionsForExam fetches BOTH standard and timed sessions for priority determination
func (r *SessionRepository) GetAllActiveSessionsForExam(ctx context.Context, studentID int64, examType domain.ProgressType, examID, seriesID, moduleID *int64, faculty, year, examDay *string) ([]*domain.QCMSession, error) {
	var query string
	var args []interface{}

	switch examType {
	case domain.ProgressTypeCertificationSeries:
		query = `
			SELECT id, session_id, student_id, exam_type, exam_id, series_id, module_id,
			       faculty, year, exam_day, mode, status, time_limit_minutes, elapsed_seconds,
			       current_question_index, total_questions, answers, bookmarks, notes,
			       started_at, completed_at, last_updated_at, created_at
			FROM qcm_sessions
			WHERE student_id = $1 AND exam_type = $2 AND series_id = $3 AND status = 'IN_PROGRESS'
			ORDER BY last_updated_at DESC
		`
		args = []interface{}{studentID, examType, seriesID}

	case domain.ProgressTypeObjectiveSeries:
		query = `
			SELECT id, session_id, student_id, exam_type, exam_id, series_id, module_id,
			       faculty, year, exam_day, mode, status, time_limit_minutes, elapsed_seconds,
			       current_question_index, total_questions, answers, bookmarks, notes,
			       started_at, completed_at, last_updated_at, created_at
			FROM qcm_sessions
			WHERE student_id = $1 AND exam_type = $2 AND module_id = $3 AND faculty = $4 AND year = $5 AND status = 'IN_PROGRESS'
			ORDER BY last_updated_at DESC
		`
		args = []interface{}{studentID, examType, moduleID, faculty, year}

	case domain.ProgressTypeExam:
		query = `
			SELECT id, session_id, student_id, exam_type, exam_id, series_id, module_id,
			       faculty, year, exam_day, mode, status, time_limit_minutes, elapsed_seconds,
			       current_question_index, total_questions, answers, bookmarks, notes,
			       started_at, completed_at, last_updated_at, created_at
			FROM qcm_sessions
			WHERE student_id = $1 AND exam_type = $2 AND exam_day = $3 AND faculty = $4 AND year = $5 AND status = 'IN_PROGRESS'
			ORDER BY last_updated_at DESC
		`
		args = []interface{}{studentID, examType, examDay, faculty, year}

	default:
		return nil, fmt.Errorf("invalid exam type: %s", examType)
	}

	rows, err := r.db.Query(ctx, query, args...)
	if err != nil {
		return nil, fmt.Errorf("failed to query active sessions: %w", err)
	}
	defer rows.Close()

	sessions := []*domain.QCMSession{}
	for rows.Next() {
		s := &domain.QCMSession{}
		err := rows.Scan(
			&s.ID, &s.SessionID, &s.StudentID, &s.ExamType, &s.ExamID, &s.SeriesID, &s.ModuleID,
			&s.Faculty, &s.Year, &s.ExamDay, &s.Mode, &s.Status, &s.TimeLimitMinutes, &s.ElapsedSeconds,
			&s.CurrentQuestionIndex, &s.TotalQuestions, &s.Answers, &s.Bookmarks, &s.Notes,
			&s.StartedAt, &s.CompletedAt, &s.LastUpdatedAt, &s.CreatedAt,
		)
		if err != nil {
			return nil, fmt.Errorf("failed to scan session: %w", err)
		}
		sessions = append(sessions, s)
	}

	return sessions, nil
}

// ArchiveSessionByMode marks session as ABANDONED when user switches modes
func (r *SessionRepository) ArchiveSessionByMode(ctx context.Context, studentID int64, examType domain.ProgressType, mode string, examID, seriesID, moduleID *int64, faculty, year, examDay *string) error {
	var query string
	var args []interface{}

	switch examType {
	case domain.ProgressTypeCertificationSeries:
		query = `
			UPDATE qcm_sessions
			SET status = 'ABANDONED', last_updated_at = NOW()
			WHERE student_id = $1 AND exam_type = $2 AND mode = $3 AND series_id = $4 AND status = 'IN_PROGRESS'
		`
		args = []interface{}{studentID, examType, mode, seriesID}

	case domain.ProgressTypeObjectiveSeries:
		query = `
			UPDATE qcm_sessions
			SET status = 'ABANDONED', last_updated_at = NOW()
			WHERE student_id = $1 AND exam_type = $2 AND mode = $3 AND module_id = $4 AND faculty = $5 AND year = $6 AND status = 'IN_PROGRESS'
		`
		args = []interface{}{studentID, examType, mode, moduleID, faculty, year}

	case domain.ProgressTypeExam:
		query = `
			UPDATE qcm_sessions
			SET status = 'ABANDONED', last_updated_at = NOW()
			WHERE student_id = $1 AND exam_type = $2 AND mode = $3 AND exam_day = $4 AND faculty = $5 AND year = $6 AND status = 'IN_PROGRESS'
		`
		args = []interface{}{studentID, examType, mode, examDay, faculty, year}

	default:
		return fmt.Errorf("invalid exam type: %s", examType)
	}

	_, err := r.db.Exec(ctx, query, args...)
	if err != nil {
		return fmt.Errorf("failed to archive session: %w", err)
	}

	return nil
}

// GetActiveSessionByMode finds an in-progress session for the given criteria WITH mode filter
func (r *SessionRepository) GetActiveSessionByMode(ctx context.Context, studentID int64, examType domain.ProgressType, mode string, examID, seriesID, moduleID *int64, faculty, year, examDay *string) (*domain.QCMSession, error) {
	s := &domain.QCMSession{}

	var query string
	var args []interface{}

	switch examType {
	case domain.ProgressTypeCertificationSeries:
		query = `
			SELECT id, session_id, student_id, exam_type, exam_id, series_id, module_id,
			       faculty, year, exam_day, mode, status, time_limit_minutes, elapsed_seconds,
			       current_question_index, total_questions, answers, bookmarks, notes,
			       started_at, completed_at, last_updated_at, created_at
			FROM qcm_sessions
			WHERE student_id = $1 AND exam_type = $2 AND series_id = $3 AND mode = $4 AND status = 'IN_PROGRESS'
			ORDER BY last_updated_at DESC LIMIT 1
		`
		args = []interface{}{studentID, examType, seriesID, mode}

	case domain.ProgressTypeObjectiveSeries:
		query = `
			SELECT id, session_id, student_id, exam_type, exam_id, series_id, module_id,
			       faculty, year, exam_day, mode, status, time_limit_minutes, elapsed_seconds,
			       current_question_index, total_questions, answers, bookmarks, notes,
			       started_at, completed_at, last_updated_at, created_at
			FROM qcm_sessions
			WHERE student_id = $1 AND exam_type = $2 AND module_id = $3 AND faculty = $4 AND year = $5 AND mode = $6 AND status = 'IN_PROGRESS'
			ORDER BY last_updated_at DESC LIMIT 1
		`
		args = []interface{}{studentID, examType, moduleID, faculty, year, mode}

	case domain.ProgressTypeExam:
		query = `
			SELECT id, session_id, student_id, exam_type, exam_id, series_id, module_id,
			       faculty, year, exam_day, mode, status, time_limit_minutes, elapsed_seconds,
			       current_question_index, total_questions, answers, bookmarks, notes,
			       started_at, completed_at, last_updated_at, created_at
			FROM qcm_sessions
			WHERE student_id = $1 AND exam_type = $2 AND exam_day = $3 AND faculty = $4 AND year = $5 AND mode = $6 AND status = 'IN_PROGRESS'
			ORDER BY last_updated_at DESC LIMIT 1
		`
		args = []interface{}{studentID, examType, examDay, faculty, year, mode}

	default:
		return nil, fmt.Errorf("invalid exam type: %s", examType)
	}

	err := r.db.QueryRow(ctx, query, args...).Scan(
		&s.ID, &s.SessionID, &s.StudentID, &s.ExamType, &s.ExamID, &s.SeriesID, &s.ModuleID,
		&s.Faculty, &s.Year, &s.ExamDay, &s.Mode, &s.Status, &s.TimeLimitMinutes, &s.ElapsedSeconds,
		&s.CurrentQuestionIndex, &s.TotalQuestions, &s.Answers, &s.Bookmarks, &s.Notes,
		&s.StartedAt, &s.CompletedAt, &s.LastUpdatedAt, &s.CreatedAt,
	)
	if err == pgx.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, fmt.Errorf("failed to get active session by mode: %w", err)
	}
	return s, nil
}

// Helper function to join strings
func joinStrings(strs []string, sep string) string {
	result := ""
	for i, s := range strs {
		if i > 0 {
			result += sep
		}
		result += s
	}
	return result
}
