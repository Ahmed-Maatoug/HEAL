package repository

import (
	"context"
	"fmt"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/neurovers/heal/backend/internal/domain"
)

type ExamRepository struct {
	db *pgxpool.Pool
}

func NewExamRepository(db *pgxpool.Pool) *ExamRepository {
	return &ExamRepository{db: db}
}

// Exam operations
func (r *ExamRepository) GetAllExams(ctx context.Context, examType *string, specialtyID, moduleID *int64, status *string) ([]*domain.Exam, error) {
	query := `
		SELECT id, title, description, specialty_id, module_id, exam_type,
		       time_limit_minutes, max_score, passing_score, status, created_at, updated_at
		FROM exams
		WHERE ($1::text IS NULL OR exam_type = $1)
		  AND ($2::bigint IS NULL OR specialty_id = $2)
		  AND ($3::bigint IS NULL OR module_id = $3)
		  AND ($4::text IS NULL OR status = $4)
		ORDER BY created_at DESC
	`
	rows, err := r.db.Query(ctx, query, examType, specialtyID, moduleID, status)
	if err != nil {
		return nil, fmt.Errorf("failed to get exams: %w", err)
	}
	defer rows.Close()

	var exams []*domain.Exam
	for rows.Next() {
		e := &domain.Exam{}
		if err := rows.Scan(
			&e.ID, &e.Title, &e.Description, &e.SpecialtyID, &e.ModuleID, &e.ExamType,
			&e.TimeLimitMinutes, &e.MaxScore, &e.PassingScore, &e.Status, &e.CreatedAt, &e.UpdatedAt,
		); err != nil {
			return nil, fmt.Errorf("failed to scan exam: %w", err)
		}
		exams = append(exams, e)
	}
	return exams, nil
}

func (r *ExamRepository) GetExamByID(ctx context.Context, id int64) (*domain.Exam, error) {
	e := &domain.Exam{}
	query := `
		SELECT id, title, description, specialty_id, module_id, exam_type,
		       time_limit_minutes, max_score, passing_score, status, created_at, updated_at
		FROM exams WHERE id = $1
	`
	err := r.db.QueryRow(ctx, query, id).Scan(
		&e.ID, &e.Title, &e.Description, &e.SpecialtyID, &e.ModuleID, &e.ExamType,
		&e.TimeLimitMinutes, &e.MaxScore, &e.PassingScore, &e.Status, &e.CreatedAt, &e.UpdatedAt,
	)
	if err == pgx.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, fmt.Errorf("failed to get exam: %w", err)
	}
	return e, nil
}

func (r *ExamRepository) GetExamsByIDs(ctx context.Context, ids []int64) ([]*domain.Exam, error) {
	query := `
		SELECT id, title, description, specialty_id, module_id, exam_type,
		       time_limit_minutes, max_score, passing_score, status, created_at, updated_at
		FROM exams WHERE id = ANY($1)
	`
	rows, err := r.db.Query(ctx, query, ids)
	if err != nil {
		return nil, fmt.Errorf("failed to get exams by IDs: %w", err)
	}
	defer rows.Close()

	examMap := make(map[int64]*domain.Exam)
	for rows.Next() {
		e := &domain.Exam{}
		if err := rows.Scan(
			&e.ID, &e.Title, &e.Description, &e.SpecialtyID, &e.ModuleID, &e.ExamType,
			&e.TimeLimitMinutes, &e.MaxScore, &e.PassingScore, &e.Status, &e.CreatedAt, &e.UpdatedAt,
		); err != nil {
			return nil, fmt.Errorf("failed to scan exam: %w", err)
		}
		examMap[e.ID] = e
	}

	result := make([]*domain.Exam, len(ids))
	for i, id := range ids {
		result[i] = examMap[id]
	}
	return result, nil
}

func (r *ExamRepository) GetExamsByModule(ctx context.Context, moduleID int64) ([]*domain.Exam, error) {
	query := `
		SELECT id, title, description, specialty_id, module_id, exam_type,
		       time_limit_minutes, max_score, passing_score, status, created_at, updated_at
		FROM exams WHERE module_id = $1 AND status = 'ACTIVE'
		ORDER BY created_at DESC
	`
	rows, err := r.db.Query(ctx, query, moduleID)
	if err != nil {
		return nil, fmt.Errorf("failed to get exams by module: %w", err)
	}
	defer rows.Close()

	var exams []*domain.Exam
	for rows.Next() {
		e := &domain.Exam{}
		if err := rows.Scan(
			&e.ID, &e.Title, &e.Description, &e.SpecialtyID, &e.ModuleID, &e.ExamType,
			&e.TimeLimitMinutes, &e.MaxScore, &e.PassingScore, &e.Status, &e.CreatedAt, &e.UpdatedAt,
		); err != nil {
			return nil, fmt.Errorf("failed to scan exam: %w", err)
		}
		exams = append(exams, e)
	}
	return exams, nil
}

func (r *ExamRepository) GetExamsBySpecialty(ctx context.Context, specialtyID int64) ([]*domain.Exam, error) {
	query := `
		SELECT id, title, description, specialty_id, module_id, exam_type,
		       time_limit_minutes, max_score, passing_score, status, created_at, updated_at
		FROM exams WHERE specialty_id = $1 AND status = 'ACTIVE'
		ORDER BY created_at DESC
	`
	rows, err := r.db.Query(ctx, query, specialtyID)
	if err != nil {
		return nil, fmt.Errorf("failed to get exams by specialty: %w", err)
	}
	defer rows.Close()

	var exams []*domain.Exam
	for rows.Next() {
		e := &domain.Exam{}
		if err := rows.Scan(
			&e.ID, &e.Title, &e.Description, &e.SpecialtyID, &e.ModuleID, &e.ExamType,
			&e.TimeLimitMinutes, &e.MaxScore, &e.PassingScore, &e.Status, &e.CreatedAt, &e.UpdatedAt,
		); err != nil {
			return nil, fmt.Errorf("failed to scan exam: %w", err)
		}
		exams = append(exams, e)
	}
	return exams, nil
}

func (r *ExamRepository) GetQuestionCount(ctx context.Context, examID int64) (int, error) {
	var count int
	query := `SELECT COUNT(*) FROM questions WHERE exam_id = $1`
	err := r.db.QueryRow(ctx, query, examID).Scan(&count)
	return count, err
}

func (r *ExamRepository) GetQuestionCountsBySpecialty(ctx context.Context) (map[int64]int, error) {
	query := `
		SELECT e.specialty_id, COUNT(q.id)
		FROM questions q
		JOIN exams e ON q.exam_id = e.id
		WHERE e.specialty_id IS NOT NULL
		GROUP BY e.specialty_id
	`
	rows, err := r.db.Query(ctx, query)
	if err != nil {
		return nil, fmt.Errorf("failed to get question counts: %w", err)
	}
	defer rows.Close()

	counts := make(map[int64]int)
	for rows.Next() {
		var specialtyID int64
		var count int
		if err := rows.Scan(&specialtyID, &count); err != nil {
			return nil, fmt.Errorf("failed to scan count: %w", err)
		}
		counts[specialtyID] = count
	}
	return counts, nil
}

// Question operations
func (r *ExamRepository) GetQuestionsByExam(ctx context.Context, examID int64) ([]*domain.Question, error) {
	query := `
		SELECT id, exam_id, question_text, question_type, difficulty, points,
		       sequence, lesson_id, metadata, created_at
		FROM questions
		WHERE exam_id = $1
		ORDER BY sequence
	`
	rows, err := r.db.Query(ctx, query, examID)
	if err != nil {
		return nil, fmt.Errorf("failed to get questions: %w", err)
	}
	defer rows.Close()

	var questions []*domain.Question
	for rows.Next() {
		q := &domain.Question{}
		if err := rows.Scan(
			&q.ID, &q.ExamID, &q.QuestionText, &q.QuestionType, &q.Difficulty,
			&q.Points, &q.Sequence, &q.LessonID, &q.Metadata, &q.CreatedAt,
		); err != nil {
			return nil, fmt.Errorf("failed to scan question: %w", err)
		}
		questions = append(questions, q)
	}
	return questions, nil
}

func (r *ExamRepository) GetQuestionByID(ctx context.Context, id int64) (*domain.Question, error) {
	q := &domain.Question{}
	query := `
		SELECT id, exam_id, question_text, question_type, difficulty, points,
		       sequence, lesson_id, metadata, created_at
		FROM questions WHERE id = $1
	`
	err := r.db.QueryRow(ctx, query, id).Scan(
		&q.ID, &q.ExamID, &q.QuestionText, &q.QuestionType, &q.Difficulty,
		&q.Points, &q.Sequence, &q.LessonID, &q.Metadata, &q.CreatedAt,
	)
	if err == pgx.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, fmt.Errorf("failed to get question: %w", err)
	}
	return q, nil
}

func (r *ExamRepository) GetQuestionsByIDs(ctx context.Context, ids []int64) ([]*domain.Question, error) {
	query := `
		SELECT id, exam_id, question_text, question_type, difficulty, points,
		       sequence, lesson_id, metadata, created_at
		FROM questions WHERE id = ANY($1)
	`
	rows, err := r.db.Query(ctx, query, ids)
	if err != nil {
		return nil, fmt.Errorf("failed to get questions by IDs: %w", err)
	}
	defer rows.Close()

	questionMap := make(map[int64]*domain.Question)
	for rows.Next() {
		q := &domain.Question{}
		if err := rows.Scan(
			&q.ID, &q.ExamID, &q.QuestionText, &q.QuestionType, &q.Difficulty,
			&q.Points, &q.Sequence, &q.LessonID, &q.Metadata, &q.CreatedAt,
		); err != nil {
			return nil, fmt.Errorf("failed to scan question: %w", err)
		}
		questionMap[q.ID] = q
	}

	result := make([]*domain.Question, len(ids))
	for i, id := range ids {
		result[i] = questionMap[id]
	}
	return result, nil
}

// Answer operations
func (r *ExamRepository) GetAnswersByQuestion(ctx context.Context, questionID int64) ([]*domain.Answer, error) {
	query := `
		SELECT id, question_id, answer_text, is_correct, sequence, explanation
		FROM answers
		WHERE question_id = $1
		ORDER BY sequence
	`
	rows, err := r.db.Query(ctx, query, questionID)
	if err != nil {
		return nil, fmt.Errorf("failed to get answers: %w", err)
	}
	defer rows.Close()

	var answers []*domain.Answer
	for rows.Next() {
		a := &domain.Answer{}
		if err := rows.Scan(&a.ID, &a.QuestionID, &a.AnswerText, &a.IsCorrect, &a.Sequence, &a.Explanation); err != nil {
			return nil, fmt.Errorf("failed to scan answer: %w", err)
		}
		answers = append(answers, a)
	}
	return answers, nil
}

func (r *ExamRepository) GetAnswersByQuestions(ctx context.Context, questionIDs []int64) (map[int64][]*domain.Answer, error) {
	query := `
		SELECT id, question_id, answer_text, is_correct, sequence, explanation
		FROM answers
		WHERE question_id = ANY($1)
		ORDER BY question_id, sequence
	`
	rows, err := r.db.Query(ctx, query, questionIDs)
	if err != nil {
		return nil, fmt.Errorf("failed to get answers: %w", err)
	}
	defer rows.Close()

	answers := make(map[int64][]*domain.Answer)
	for rows.Next() {
		a := &domain.Answer{}
		if err := rows.Scan(&a.ID, &a.QuestionID, &a.AnswerText, &a.IsCorrect, &a.Sequence, &a.Explanation); err != nil {
			return nil, fmt.Errorf("failed to scan answer: %w", err)
		}
		answers[a.QuestionID] = append(answers[a.QuestionID], a)
	}
	return answers, nil
}

func (r *ExamRepository) GetCorrectAnswerIDs(ctx context.Context, questionID int64) ([]int64, error) {
	query := `SELECT id FROM answers WHERE question_id = $1 AND is_correct = TRUE`
	rows, err := r.db.Query(ctx, query, questionID)
	if err != nil {
		return nil, fmt.Errorf("failed to get correct answers: %w", err)
	}
	defer rows.Close()

	var ids []int64
	for rows.Next() {
		var id int64
		if err := rows.Scan(&id); err != nil {
			return nil, fmt.Errorf("failed to scan answer ID: %w", err)
		}
		ids = append(ids, id)
	}
	return ids, nil
}

// Submission operations
func (r *ExamRepository) CreateSubmission(ctx context.Context, sub *domain.ExamSubmission) error {
	// Get the next attempt number
	var attemptNumber int
	countQuery := `SELECT COALESCE(MAX(attempt_number), 0) + 1 FROM exam_submissions WHERE exam_id = $1 AND student_id = $2`
	if err := r.db.QueryRow(ctx, countQuery, sub.ExamID, sub.StudentID).Scan(&attemptNumber); err != nil {
		return fmt.Errorf("failed to get attempt number: %w", err)
	}
	sub.AttemptNumber = attemptNumber

	query := `
		INSERT INTO exam_submissions (exam_id, student_id, attempt_number, score, max_score, passed, time_spent_seconds, started_at, completed_at)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
		RETURNING id, created_at
	`
	return r.db.QueryRow(ctx, query,
		sub.ExamID, sub.StudentID, sub.AttemptNumber, sub.Score, sub.MaxScore,
		sub.Passed, sub.TimeSpentSeconds, sub.StartedAt, sub.CompletedAt,
	).Scan(&sub.ID, &sub.CreatedAt)
}

func (r *ExamRepository) GetSubmissionByID(ctx context.Context, id int64) (*domain.ExamSubmission, error) {
	sub := &domain.ExamSubmission{}
	query := `
		SELECT id, exam_id, student_id, attempt_number, score, max_score, passed,
		       time_spent_seconds, started_at, completed_at, created_at
		FROM exam_submissions WHERE id = $1
	`
	err := r.db.QueryRow(ctx, query, id).Scan(
		&sub.ID, &sub.ExamID, &sub.StudentID, &sub.AttemptNumber, &sub.Score,
		&sub.MaxScore, &sub.Passed, &sub.TimeSpentSeconds, &sub.StartedAt, &sub.CompletedAt, &sub.CreatedAt,
	)
	if err == pgx.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, fmt.Errorf("failed to get submission: %w", err)
	}
	return sub, nil
}

func (r *ExamRepository) GetSubmissionsByStudent(ctx context.Context, studentID int64, examID *int64) ([]*domain.ExamSubmission, error) {
	query := `
		SELECT id, exam_id, student_id, attempt_number, score, max_score, passed,
		       time_spent_seconds, started_at, completed_at, created_at
		FROM exam_submissions
		WHERE student_id = $1 AND ($2::bigint IS NULL OR exam_id = $2)
		ORDER BY created_at DESC
	`
	rows, err := r.db.Query(ctx, query, studentID, examID)
	if err != nil {
		return nil, fmt.Errorf("failed to get submissions: %w", err)
	}
	defer rows.Close()

	var submissions []*domain.ExamSubmission
	for rows.Next() {
		sub := &domain.ExamSubmission{}
		if err := rows.Scan(
			&sub.ID, &sub.ExamID, &sub.StudentID, &sub.AttemptNumber, &sub.Score,
			&sub.MaxScore, &sub.Passed, &sub.TimeSpentSeconds, &sub.StartedAt, &sub.CompletedAt, &sub.CreatedAt,
		); err != nil {
			return nil, fmt.Errorf("failed to scan submission: %w", err)
		}
		submissions = append(submissions, sub)
	}
	return submissions, nil
}

func (r *ExamRepository) GetSubmissionsByExam(ctx context.Context, examID, studentID int64) ([]*domain.ExamSubmission, error) {
	query := `
		SELECT id, exam_id, student_id, attempt_number, score, max_score, passed,
		       time_spent_seconds, started_at, completed_at, created_at
		FROM exam_submissions
		WHERE exam_id = $1 AND student_id = $2
		ORDER BY attempt_number DESC
	`
	rows, err := r.db.Query(ctx, query, examID, studentID)
	if err != nil {
		return nil, fmt.Errorf("failed to get submissions: %w", err)
	}
	defer rows.Close()

	var submissions []*domain.ExamSubmission
	for rows.Next() {
		sub := &domain.ExamSubmission{}
		if err := rows.Scan(
			&sub.ID, &sub.ExamID, &sub.StudentID, &sub.AttemptNumber, &sub.Score,
			&sub.MaxScore, &sub.Passed, &sub.TimeSpentSeconds, &sub.StartedAt, &sub.CompletedAt, &sub.CreatedAt,
		); err != nil {
			return nil, fmt.Errorf("failed to scan submission: %w", err)
		}
		submissions = append(submissions, sub)
	}
	return submissions, nil
}

// Submission answer operations
func (r *ExamRepository) CreateSubmissionAnswer(ctx context.Context, sa *domain.SubmissionAnswer) error {
	query := `
		INSERT INTO submission_answers (submission_id, question_id, selected_answer_ids, is_correct, points_earned, time_spent_seconds)
		VALUES ($1, $2, $3, $4, $5, $6)
		RETURNING id
	`
	return r.db.QueryRow(ctx, query,
		sa.SubmissionID, sa.QuestionID, sa.SelectedAnswerIDs, sa.IsCorrect, sa.PointsEarned, sa.TimeSpentSeconds,
	).Scan(&sa.ID)
}

func (r *ExamRepository) GetSubmissionAnswers(ctx context.Context, submissionID int64) ([]*domain.SubmissionAnswer, error) {
	query := `
		SELECT id, submission_id, question_id, selected_answer_ids, is_correct, points_earned, time_spent_seconds
		FROM submission_answers
		WHERE submission_id = $1
	`
	rows, err := r.db.Query(ctx, query, submissionID)
	if err != nil {
		return nil, fmt.Errorf("failed to get submission answers: %w", err)
	}
	defer rows.Close()

	var answers []*domain.SubmissionAnswer
	for rows.Next() {
		sa := &domain.SubmissionAnswer{}
		if err := rows.Scan(
			&sa.ID, &sa.SubmissionID, &sa.QuestionID, &sa.SelectedAnswerIDs,
			&sa.IsCorrect, &sa.PointsEarned, &sa.TimeSpentSeconds,
		); err != nil {
			return nil, fmt.Errorf("failed to scan submission answer: %w", err)
		}
		answers = append(answers, sa)
	}
	return answers, nil
}

// Question history operations
func (r *ExamRepository) GetQuestionHistory(ctx context.Context, studentID, questionID int64) (*domain.QuestionHistory, error) {
	h := &domain.QuestionHistory{}
	query := `
		SELECT id, student_id, question_id, is_correct, is_marked, is_omitted,
		       attempt_count, user_note, last_attempt_at, created_at
		FROM question_history
		WHERE student_id = $1 AND question_id = $2
	`
	err := r.db.QueryRow(ctx, query, studentID, questionID).Scan(
		&h.ID, &h.StudentID, &h.QuestionID, &h.IsCorrect, &h.IsMarked, &h.IsOmitted,
		&h.AttemptCount, &h.UserNote, &h.LastAttemptAt, &h.CreatedAt,
	)
	if err == pgx.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, fmt.Errorf("failed to get question history: %w", err)
	}
	return h, nil
}

func (r *ExamRepository) UpsertQuestionHistory(ctx context.Context, h *domain.QuestionHistory) error {
	query := `
		INSERT INTO question_history (student_id, question_id, is_correct, is_marked, is_omitted, attempt_count, user_note, last_attempt_at)
		VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())
		ON CONFLICT (student_id, question_id)
		DO UPDATE SET
			is_correct = COALESCE($3, question_history.is_correct),
			is_marked = COALESCE($4, question_history.is_marked),
			is_omitted = COALESCE($5, question_history.is_omitted),
			attempt_count = question_history.attempt_count + 1,
			user_note = COALESCE($7, question_history.user_note),
			last_attempt_at = NOW()
		RETURNING id, created_at
	`
	return r.db.QueryRow(ctx, query,
		h.StudentID, h.QuestionID, h.IsCorrect, h.IsMarked, h.IsOmitted, h.AttemptCount, h.UserNote,
	).Scan(&h.ID, &h.CreatedAt)
}

func (r *ExamRepository) MarkQuestion(ctx context.Context, studentID, questionID int64, marked bool) (*domain.QuestionHistory, error) {
	query := `
		INSERT INTO question_history (student_id, question_id, is_marked, last_attempt_at)
		VALUES ($1, $2, $3, NOW())
		ON CONFLICT (student_id, question_id)
		DO UPDATE SET is_marked = $3
		RETURNING id, student_id, question_id, is_correct, is_marked, is_omitted, attempt_count, user_note, last_attempt_at, created_at
	`
	h := &domain.QuestionHistory{}
	err := r.db.QueryRow(ctx, query, studentID, questionID, marked).Scan(
		&h.ID, &h.StudentID, &h.QuestionID, &h.IsCorrect, &h.IsMarked, &h.IsOmitted,
		&h.AttemptCount, &h.UserNote, &h.LastAttemptAt, &h.CreatedAt,
	)
	if err != nil {
		return nil, fmt.Errorf("failed to mark question: %w", err)
	}
	return h, nil
}

func (r *ExamRepository) AddQuestionNote(ctx context.Context, studentID, questionID int64, note string) (*domain.QuestionHistory, error) {
	query := `
		INSERT INTO question_history (student_id, question_id, user_note, last_attempt_at)
		VALUES ($1, $2, $3, NOW())
		ON CONFLICT (student_id, question_id)
		DO UPDATE SET user_note = $3
		RETURNING id, student_id, question_id, is_correct, is_marked, is_omitted, attempt_count, user_note, last_attempt_at, created_at
	`
	h := &domain.QuestionHistory{}
	err := r.db.QueryRow(ctx, query, studentID, questionID, note).Scan(
		&h.ID, &h.StudentID, &h.QuestionID, &h.IsCorrect, &h.IsMarked, &h.IsOmitted,
		&h.AttemptCount, &h.UserNote, &h.LastAttemptAt, &h.CreatedAt,
	)
	if err != nil {
		return nil, fmt.Errorf("failed to add question note: %w", err)
	}
	return h, nil
}

func (r *ExamRepository) GetMarkedQuestions(ctx context.Context, studentID int64, limit, offset int) ([]*domain.QuestionHistory, int, error) {
	// Get total count
	var total int
	countQuery := `SELECT COUNT(*) FROM question_history WHERE student_id = $1 AND is_marked = TRUE`
	if err := r.db.QueryRow(ctx, countQuery, studentID).Scan(&total); err != nil {
		return nil, 0, fmt.Errorf("failed to count marked questions: %w", err)
	}

	query := `
		SELECT id, student_id, question_id, is_correct, is_marked, is_omitted,
		       attempt_count, user_note, last_attempt_at, created_at
		FROM question_history
		WHERE student_id = $1 AND is_marked = TRUE
		ORDER BY last_attempt_at DESC
		LIMIT $2 OFFSET $3
	`
	rows, err := r.db.Query(ctx, query, studentID, limit, offset)
	if err != nil {
		return nil, 0, fmt.Errorf("failed to get marked questions: %w", err)
	}
	defer rows.Close()

	var history []*domain.QuestionHistory
	for rows.Next() {
		h := &domain.QuestionHistory{}
		if err := rows.Scan(
			&h.ID, &h.StudentID, &h.QuestionID, &h.IsCorrect, &h.IsMarked, &h.IsOmitted,
			&h.AttemptCount, &h.UserNote, &h.LastAttemptAt, &h.CreatedAt,
		); err != nil {
			return nil, 0, fmt.Errorf("failed to scan question history: %w", err)
		}
		history = append(history, h)
	}
	return history, total, nil
}

func (r *ExamRepository) GetQuestionHistoryByStudent(ctx context.Context, studentID int64, questionIDs []int64) (map[int64]*domain.QuestionHistory, error) {
	query := `
		SELECT id, student_id, question_id, is_correct, is_marked, is_omitted,
		       attempt_count, user_note, last_attempt_at, created_at
		FROM question_history
		WHERE student_id = $1 AND question_id = ANY($2)
	`
	rows, err := r.db.Query(ctx, query, studentID, questionIDs)
	if err != nil {
		return nil, fmt.Errorf("failed to get question history: %w", err)
	}
	defer rows.Close()

	history := make(map[int64]*domain.QuestionHistory)
	for rows.Next() {
		h := &domain.QuestionHistory{}
		if err := rows.Scan(
			&h.ID, &h.StudentID, &h.QuestionID, &h.IsCorrect, &h.IsMarked, &h.IsOmitted,
			&h.AttemptCount, &h.UserNote, &h.LastAttemptAt, &h.CreatedAt,
		); err != nil {
			return nil, fmt.Errorf("failed to scan question history: %w", err)
		}
		history[h.QuestionID] = h
	}
	return history, nil
}

// QBank stats
func (r *ExamRepository) GetQBankStats(ctx context.Context, studentID int64, specialtyID *int64) (*QBankStats, error) {
	query := `
		WITH question_stats AS (
			SELECT
				COUNT(DISTINCT q.id) as total,
				COUNT(DISTINCT CASE WHEN qh.id IS NULL THEN q.id END) as unused,
				COUNT(DISTINCT CASE WHEN qh.is_correct = TRUE THEN q.id END) as correct,
				COUNT(DISTINCT CASE WHEN qh.is_correct = FALSE THEN q.id END) as incorrect,
				COUNT(DISTINCT CASE WHEN qh.is_marked = TRUE THEN q.id END) as marked,
				COUNT(DISTINCT CASE WHEN qh.is_omitted = TRUE THEN q.id END) as omitted
			FROM questions q
			JOIN exams e ON q.exam_id = e.id
			LEFT JOIN question_history qh ON q.id = qh.question_id AND qh.student_id = $1
			WHERE e.status = 'ACTIVE' AND ($2::bigint IS NULL OR e.specialty_id = $2)
		)
		SELECT total, unused, correct, incorrect, marked, omitted FROM question_stats
	`
	stats := &QBankStats{}
	err := r.db.QueryRow(ctx, query, studentID, specialtyID).Scan(
		&stats.Total, &stats.Unused, &stats.Correct, &stats.Incorrect, &stats.Marked, &stats.Omitted,
	)
	if err != nil {
		return nil, fmt.Errorf("failed to get QBank stats: %w", err)
	}
	return stats, nil
}

type QBankStats struct {
	Total     int
	Unused    int
	Correct   int
	Incorrect int
	Marked    int
	Omitted   int
}

// Certification series operations
func (r *ExamRepository) GetAllCertificationDays(ctx context.Context) ([]*domain.CertificationDay, error) {
	query := `
		SELECT id, name, name_fr, description, sequence, created_at
		FROM certification_days
		ORDER BY sequence
	`
	rows, err := r.db.Query(ctx, query)
	if err != nil {
		return nil, fmt.Errorf("failed to get certification days: %w", err)
	}
	defer rows.Close()

	var days []*domain.CertificationDay
	for rows.Next() {
		d := &domain.CertificationDay{}
		if err := rows.Scan(&d.ID, &d.Name, &d.NameFr, &d.Description, &d.Sequence, &d.CreatedAt); err != nil {
			return nil, fmt.Errorf("failed to scan certification day: %w", err)
		}
		days = append(days, d)
	}
	return days, nil
}

func (r *ExamRepository) GetCertificationDayByID(ctx context.Context, id int64) (*domain.CertificationDay, error) {
	d := &domain.CertificationDay{}
	query := `SELECT id, name, name_fr, description, sequence, created_at FROM certification_days WHERE id = $1`
	err := r.db.QueryRow(ctx, query, id).Scan(&d.ID, &d.Name, &d.NameFr, &d.Description, &d.Sequence, &d.CreatedAt)
	if err == pgx.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, fmt.Errorf("failed to get certification day: %w", err)
	}
	return d, nil
}

func (r *ExamRepository) GetCertificationSpecialtiesByDay(ctx context.Context, dayID int64) ([]*domain.CertificationSpecialty, error) {
	query := `
		SELECT id, day_id, name, slug, description, icon_url, sequence, is_active, created_at
		FROM certification_specialties
		WHERE day_id = $1 AND is_active = TRUE
		ORDER BY sequence
	`
	rows, err := r.db.Query(ctx, query, dayID)
	if err != nil {
		return nil, fmt.Errorf("failed to get certification specialties: %w", err)
	}
	defer rows.Close()

	var specialties []*domain.CertificationSpecialty
	for rows.Next() {
		s := &domain.CertificationSpecialty{}
		if err := rows.Scan(
			&s.ID, &s.DayID, &s.Name, &s.Slug, &s.Description, &s.IconURL, &s.Sequence, &s.IsActive, &s.CreatedAt,
		); err != nil {
			return nil, fmt.Errorf("failed to scan certification specialty: %w", err)
		}
		specialties = append(specialties, s)
	}
	return specialties, nil
}

func (r *ExamRepository) GetCertificationSpecialtyByID(ctx context.Context, id int64) (*domain.CertificationSpecialty, error) {
	s := &domain.CertificationSpecialty{}
	query := `
		SELECT id, day_id, name, slug, description, icon_url, sequence, is_active, created_at
		FROM certification_specialties WHERE id = $1
	`
	err := r.db.QueryRow(ctx, query, id).Scan(
		&s.ID, &s.DayID, &s.Name, &s.Slug, &s.Description, &s.IconURL, &s.Sequence, &s.IsActive, &s.CreatedAt,
	)
	if err == pgx.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, fmt.Errorf("failed to get certification specialty: %w", err)
	}
	return s, nil
}

func (r *ExamRepository) GetCertificationSpecialtyBySlug(ctx context.Context, slug string) (*domain.CertificationSpecialty, error) {
	s := &domain.CertificationSpecialty{}
	query := `
		SELECT id, day_id, name, slug, description, icon_url, sequence, is_active, created_at
		FROM certification_specialties WHERE slug = $1
	`
	err := r.db.QueryRow(ctx, query, slug).Scan(
		&s.ID, &s.DayID, &s.Name, &s.Slug, &s.Description, &s.IconURL, &s.Sequence, &s.IsActive, &s.CreatedAt,
	)
	if err == pgx.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, fmt.Errorf("failed to get certification specialty by slug: %w", err)
	}
	return s, nil
}

func (r *ExamRepository) GetCertificationSeriesBySpecialty(ctx context.Context, specialtyID int64) ([]*domain.CertificationSeries, error) {
	query := `
		SELECT id, certification_specialty_id, exam_id, name, slug, description,
		       estimated_time_minutes, difficulty, sequence, is_active, created_at
		FROM certification_series
		WHERE certification_specialty_id = $1 AND is_active = TRUE
		ORDER BY sequence
	`
	rows, err := r.db.Query(ctx, query, specialtyID)
	if err != nil {
		return nil, fmt.Errorf("failed to get certification series: %w", err)
	}
	defer rows.Close()

	var series []*domain.CertificationSeries
	for rows.Next() {
		s := &domain.CertificationSeries{}
		if err := rows.Scan(
			&s.ID, &s.CertificationSpecialtyID, &s.ExamID, &s.Name, &s.Slug, &s.Description,
			&s.EstimatedTimeMinutes, &s.Difficulty, &s.Sequence, &s.IsActive, &s.CreatedAt,
		); err != nil {
			return nil, fmt.Errorf("failed to scan certification series: %w", err)
		}
		series = append(series, s)
	}
	return series, nil
}

func (r *ExamRepository) GetCertificationSeriesByID(ctx context.Context, id int64) (*domain.CertificationSeries, error) {
	s := &domain.CertificationSeries{}
	query := `
		SELECT id, certification_specialty_id, exam_id, name, slug, description,
		       estimated_time_minutes, difficulty, sequence, is_active, created_at
		FROM certification_series WHERE id = $1
	`
	err := r.db.QueryRow(ctx, query, id).Scan(
		&s.ID, &s.CertificationSpecialtyID, &s.ExamID, &s.Name, &s.Slug, &s.Description,
		&s.EstimatedTimeMinutes, &s.Difficulty, &s.Sequence, &s.IsActive, &s.CreatedAt,
	)
	if err == pgx.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, fmt.Errorf("failed to get certification series: %w", err)
	}
	return s, nil
}

func (r *ExamRepository) GetSeriesCountBySpecialty(ctx context.Context, specialtyID int64) (int, error) {
	var count int
	query := `SELECT COUNT(*) FROM certification_series WHERE certification_specialty_id = $1 AND is_active = TRUE`
	err := r.db.QueryRow(ctx, query, specialtyID).Scan(&count)
	return count, err
}

// Create operations (for seeding)
func (r *ExamRepository) CreateExam(ctx context.Context, e *domain.Exam) error {
	query := `
		INSERT INTO exams (title, description, specialty_id, module_id, exam_type, time_limit_minutes, max_score, passing_score, status)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
		RETURNING id, created_at, updated_at
	`
	return r.db.QueryRow(ctx, query,
		e.Title, e.Description, e.SpecialtyID, e.ModuleID, e.ExamType,
		e.TimeLimitMinutes, e.MaxScore, e.PassingScore, e.Status,
	).Scan(&e.ID, &e.CreatedAt, &e.UpdatedAt)
}

func (r *ExamRepository) CreateQuestion(ctx context.Context, q *domain.Question) error {
	query := `
		INSERT INTO questions (exam_id, question_text, question_type, difficulty, points, sequence, lesson_id, metadata)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
		RETURNING id, created_at
	`
	return r.db.QueryRow(ctx, query,
		q.ExamID, q.QuestionText, q.QuestionType, q.Difficulty, q.Points, q.Sequence, q.LessonID, q.Metadata,
	).Scan(&q.ID, &q.CreatedAt)
}

func (r *ExamRepository) CreateAnswer(ctx context.Context, a *domain.Answer) error {
	query := `
		INSERT INTO answers (question_id, answer_text, is_correct, sequence, explanation)
		VALUES ($1, $2, $3, $4, $5)
		RETURNING id
	`
	return r.db.QueryRow(ctx, query,
		a.QuestionID, a.AnswerText, a.IsCorrect, a.Sequence, a.Explanation,
	).Scan(&a.ID)
}

func (r *ExamRepository) CreateCertificationSpecialty(ctx context.Context, s *domain.CertificationSpecialty) error {
	query := `
		INSERT INTO certification_specialties (day_id, name, slug, description, icon_url, sequence, is_active)
		VALUES ($1, $2, $3, $4, $5, $6, $7)
		RETURNING id, created_at
	`
	return r.db.QueryRow(ctx, query,
		s.DayID, s.Name, s.Slug, s.Description, s.IconURL, s.Sequence, s.IsActive,
	).Scan(&s.ID, &s.CreatedAt)
}

func (r *ExamRepository) CreateCertificationSeries(ctx context.Context, s *domain.CertificationSeries) error {
	query := `
		INSERT INTO certification_series (certification_specialty_id, exam_id, name, slug, description, estimated_time_minutes, difficulty, sequence, is_active)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
		RETURNING id, created_at
	`
	return r.db.QueryRow(ctx, query,
		s.CertificationSpecialtyID, s.ExamID, s.Name, s.Slug, s.Description,
		s.EstimatedTimeMinutes, s.Difficulty, s.Sequence, s.IsActive,
	).Scan(&s.ID, &s.CreatedAt)
}
