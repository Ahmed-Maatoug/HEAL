package repository

import (
	"context"
	"fmt"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/neurovers/heal/admin-backend/internal/domain"
)

type ExamRepository struct {
	db *pgxpool.Pool
}

func NewExamRepository(db *pgxpool.Pool) *ExamRepository {
	return &ExamRepository{db: db}
}

// Exam methods
func (r *ExamRepository) GetAllExams(ctx context.Context, params domain.PaginationParams, examType string, specialtyID int64, status string) (*domain.PaginatedResult[domain.Exam], error) {
	baseQuery := `FROM exams e WHERE 1=1`
	args := []interface{}{}
	argIndex := 1

	if examType != "" {
		baseQuery += fmt.Sprintf(" AND exam_type = $%d", argIndex)
		args = append(args, examType)
		argIndex++
	}
	if specialtyID > 0 {
		baseQuery += fmt.Sprintf(" AND specialty_id = $%d", argIndex)
		args = append(args, specialtyID)
		argIndex++
	}
	if status != "" {
		baseQuery += fmt.Sprintf(" AND status = $%d", argIndex)
		args = append(args, status)
		argIndex++
	}

	countQuery := "SELECT COUNT(*) " + baseQuery
	var totalCount int64
	if err := r.db.QueryRow(ctx, countQuery, args...).Scan(&totalCount); err != nil {
		return nil, fmt.Errorf("count exams: %w", err)
	}

	dataQuery := `SELECT e.id, e.title, e.description, e.specialty_id, e.module_id, e.exam_type,
		e.time_limit_minutes, e.max_score, e.passing_score, e.status, e.created_at, e.updated_at,
		(SELECT COUNT(*) FROM questions q WHERE q.exam_id = e.id) as question_count ` + baseQuery +
		fmt.Sprintf(" ORDER BY e.created_at DESC LIMIT $%d OFFSET $%d", argIndex, argIndex+1)
	args = append(args, params.PageSize, params.Offset())

	rows, err := r.db.Query(ctx, dataQuery, args...)
	if err != nil {
		return nil, fmt.Errorf("query exams: %w", err)
	}
	defer rows.Close()

	exams := []domain.Exam{}
	for rows.Next() {
		var e domain.Exam
		if err := rows.Scan(&e.ID, &e.Title, &e.Description, &e.SpecialtyID, &e.ModuleID,
			&e.ExamType, &e.TimeLimitMinutes, &e.MaxScore, &e.PassingScore, &e.Status,
			&e.CreatedAt, &e.UpdatedAt, &e.QuestionCount); err != nil {
			return nil, fmt.Errorf("scan exam: %w", err)
		}
		exams = append(exams, e)
	}

	totalPages := int(totalCount) / params.PageSize
	if int(totalCount)%params.PageSize > 0 {
		totalPages++
	}

	return &domain.PaginatedResult[domain.Exam]{
		Items:      exams,
		TotalCount: totalCount,
		Page:       params.Page,
		PageSize:   params.PageSize,
		TotalPages: totalPages,
	}, nil
}

func (r *ExamRepository) GetExamByID(ctx context.Context, id int64) (*domain.Exam, error) {
	query := `SELECT id, title, description, specialty_id, module_id, exam_type,
		time_limit_minutes, max_score, passing_score, status, created_at, updated_at,
		(SELECT COUNT(*) FROM questions q WHERE q.exam_id = exams.id) as question_count
		FROM exams WHERE id = $1`

	var e domain.Exam
	err := r.db.QueryRow(ctx, query, id).Scan(&e.ID, &e.Title, &e.Description, &e.SpecialtyID,
		&e.ModuleID, &e.ExamType, &e.TimeLimitMinutes, &e.MaxScore, &e.PassingScore,
		&e.Status, &e.CreatedAt, &e.UpdatedAt, &e.QuestionCount)
	if err != nil {
		if err == pgx.ErrNoRows {
			return nil, nil
		}
		return nil, fmt.Errorf("get exam by id: %w", err)
	}
	return &e, nil
}

func (r *ExamRepository) CreateExam(ctx context.Context, e *domain.Exam) error {
	query := `INSERT INTO exams (title, description, specialty_id, module_id, exam_type,
		time_limit_minutes, max_score, passing_score, status, created_at, updated_at)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW(), NOW()) RETURNING id, created_at, updated_at`
	return r.db.QueryRow(ctx, query, e.Title, e.Description, e.SpecialtyID, e.ModuleID,
		e.ExamType, e.TimeLimitMinutes, e.MaxScore, e.PassingScore, e.Status).Scan(&e.ID, &e.CreatedAt, &e.UpdatedAt)
}

func (r *ExamRepository) UpdateExam(ctx context.Context, e *domain.Exam) error {
	query := `UPDATE exams SET title = $1, description = $2, specialty_id = $3, module_id = $4,
		exam_type = $5, time_limit_minutes = $6, max_score = $7, passing_score = $8, status = $9,
		updated_at = NOW() WHERE id = $10`
	_, err := r.db.Exec(ctx, query, e.Title, e.Description, e.SpecialtyID, e.ModuleID,
		e.ExamType, e.TimeLimitMinutes, e.MaxScore, e.PassingScore, e.Status, e.ID)
	return err
}

func (r *ExamRepository) DeleteExam(ctx context.Context, id int64) error {
	query := `UPDATE exams SET status = 'ARCHIVED', updated_at = NOW() WHERE id = $1`
	_, err := r.db.Exec(ctx, query, id)
	return err
}

// Question methods
func (r *ExamRepository) GetQuestionsByExamID(ctx context.Context, examID int64) ([]domain.Question, error) {
	query := `SELECT id, exam_id, question_text, question_type, difficulty, points, sequence,
		lesson_id, metadata, created_at FROM questions WHERE exam_id = $1 ORDER BY sequence`

	rows, err := r.db.Query(ctx, query, examID)
	if err != nil {
		return nil, fmt.Errorf("query questions: %w", err)
	}
	defer rows.Close()

	questions := []domain.Question{}
	for rows.Next() {
		var q domain.Question
		if err := rows.Scan(&q.ID, &q.ExamID, &q.QuestionText, &q.QuestionType, &q.Difficulty,
			&q.Points, &q.Sequence, &q.LessonID, &q.Metadata, &q.CreatedAt); err != nil {
			return nil, fmt.Errorf("scan question: %w", err)
		}
		questions = append(questions, q)
	}
	return questions, nil
}

func (r *ExamRepository) GetQuestionByID(ctx context.Context, id int64) (*domain.Question, error) {
	query := `SELECT id, exam_id, question_text, question_type, difficulty, points, sequence,
		lesson_id, metadata, created_at FROM questions WHERE id = $1`

	var q domain.Question
	err := r.db.QueryRow(ctx, query, id).Scan(&q.ID, &q.ExamID, &q.QuestionText, &q.QuestionType,
		&q.Difficulty, &q.Points, &q.Sequence, &q.LessonID, &q.Metadata, &q.CreatedAt)
	if err != nil {
		if err == pgx.ErrNoRows {
			return nil, nil
		}
		return nil, fmt.Errorf("get question by id: %w", err)
	}

	// Load answers for this question
	answers, err := r.GetAnswersByQuestionID(ctx, id)
	if err != nil {
		return nil, err
	}
	q.Answers = answers

	return &q, nil
}

func (r *ExamRepository) CreateQuestion(ctx context.Context, q *domain.Question) error {
	query := `INSERT INTO questions (exam_id, question_text, question_type, difficulty, points,
		sequence, lesson_id, metadata, created_at)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW()) RETURNING id, created_at`
	return r.db.QueryRow(ctx, query, q.ExamID, q.QuestionText, q.QuestionType, q.Difficulty,
		q.Points, q.Sequence, q.LessonID, q.Metadata).Scan(&q.ID, &q.CreatedAt)
}

func (r *ExamRepository) UpdateQuestion(ctx context.Context, q *domain.Question) error {
	query := `UPDATE questions SET exam_id = $1, question_text = $2, question_type = $3,
		difficulty = $4, points = $5, sequence = $6, lesson_id = $7, metadata = $8 WHERE id = $9`
	_, err := r.db.Exec(ctx, query, q.ExamID, q.QuestionText, q.QuestionType, q.Difficulty,
		q.Points, q.Sequence, q.LessonID, q.Metadata, q.ID)
	return err
}

func (r *ExamRepository) DeleteQuestion(ctx context.Context, id int64) error {
	// Delete answers first, then question
	_, err := r.db.Exec(ctx, `DELETE FROM answers WHERE question_id = $1`, id)
	if err != nil {
		return fmt.Errorf("delete answers: %w", err)
	}
	_, err = r.db.Exec(ctx, `DELETE FROM questions WHERE id = $1`, id)
	return err
}

func (r *ExamRepository) ReorderQuestions(ctx context.Context, examID int64, reorders []struct{ ID, Sequence int64 }) error {
	tx, err := r.db.Begin(ctx)
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)

	for _, ro := range reorders {
		_, err := tx.Exec(ctx, `UPDATE questions SET sequence = $1 WHERE id = $2 AND exam_id = $3`,
			ro.Sequence, ro.ID, examID)
		if err != nil {
			return err
		}
	}

	return tx.Commit(ctx)
}

// Answer methods - GRANULAR CRUD
func (r *ExamRepository) GetAnswersByQuestionID(ctx context.Context, questionID int64) ([]domain.Answer, error) {
	query := `SELECT id, question_id, answer_text, is_correct, sequence, explanation,
		source_lesson_id, source_chapter_id FROM answers WHERE question_id = $1 ORDER BY sequence`

	rows, err := r.db.Query(ctx, query, questionID)
	if err != nil {
		return nil, fmt.Errorf("query answers: %w", err)
	}
	defer rows.Close()

	answers := []domain.Answer{}
	for rows.Next() {
		var a domain.Answer
		if err := rows.Scan(&a.ID, &a.QuestionID, &a.AnswerText, &a.IsCorrect, &a.Sequence,
			&a.Explanation, &a.SourceLessonID, &a.SourceChapterID); err != nil {
			return nil, fmt.Errorf("scan answer: %w", err)
		}
		answers = append(answers, a)
	}
	return answers, nil
}

func (r *ExamRepository) GetAnswerByID(ctx context.Context, id int64) (*domain.Answer, error) {
	query := `SELECT id, question_id, answer_text, is_correct, sequence, explanation,
		source_lesson_id, source_chapter_id FROM answers WHERE id = $1`

	var a domain.Answer
	err := r.db.QueryRow(ctx, query, id).Scan(&a.ID, &a.QuestionID, &a.AnswerText, &a.IsCorrect,
		&a.Sequence, &a.Explanation, &a.SourceLessonID, &a.SourceChapterID)
	if err != nil {
		if err == pgx.ErrNoRows {
			return nil, nil
		}
		return nil, fmt.Errorf("get answer by id: %w", err)
	}
	return &a, nil
}

func (r *ExamRepository) CreateAnswer(ctx context.Context, a *domain.Answer) error {
	query := `INSERT INTO answers (question_id, answer_text, is_correct, sequence, explanation,
		source_lesson_id, source_chapter_id)
		VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`
	return r.db.QueryRow(ctx, query, a.QuestionID, a.AnswerText, a.IsCorrect, a.Sequence,
		a.Explanation, a.SourceLessonID, a.SourceChapterID).Scan(&a.ID)
}

func (r *ExamRepository) UpdateAnswer(ctx context.Context, a *domain.Answer) error {
	query := `UPDATE answers SET answer_text = $1, is_correct = $2, sequence = $3, explanation = $4,
		source_lesson_id = $5, source_chapter_id = $6 WHERE id = $7`
	_, err := r.db.Exec(ctx, query, a.AnswerText, a.IsCorrect, a.Sequence, a.Explanation,
		a.SourceLessonID, a.SourceChapterID, a.ID)
	return err
}

func (r *ExamRepository) UpdateAnswerSourceReference(ctx context.Context, id int64, sourceLessonID, sourceChapterID *int64) error {
	query := `UPDATE answers SET source_lesson_id = $1, source_chapter_id = $2 WHERE id = $3`
	_, err := r.db.Exec(ctx, query, sourceLessonID, sourceChapterID, id)
	return err
}

func (r *ExamRepository) DeleteAnswer(ctx context.Context, id int64) error {
	query := `DELETE FROM answers WHERE id = $1`
	_, err := r.db.Exec(ctx, query, id)
	return err
}

func (r *ExamRepository) ReorderAnswers(ctx context.Context, questionID int64, reorders []struct{ ID, Sequence int64 }) error {
	tx, err := r.db.Begin(ctx)
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)

	for _, ro := range reorders {
		_, err := tx.Exec(ctx, `UPDATE answers SET sequence = $1 WHERE id = $2 AND question_id = $3`,
			ro.Sequence, ro.ID, questionID)
		if err != nil {
			return err
		}
	}

	return tx.Commit(ctx)
}

// Bulk import questions
func (r *ExamRepository) BulkCreateQuestions(ctx context.Context, questions []domain.Question) error {
	tx, err := r.db.Begin(ctx)
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)

	for i := range questions {
		q := &questions[i]
		err := tx.QueryRow(ctx, `INSERT INTO questions (exam_id, question_text, question_type, difficulty,
			points, sequence, lesson_id, metadata, created_at)
			VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW()) RETURNING id, created_at`,
			q.ExamID, q.QuestionText, q.QuestionType, q.Difficulty, q.Points, q.Sequence,
			q.LessonID, q.Metadata).Scan(&q.ID, &q.CreatedAt)
		if err != nil {
			return fmt.Errorf("create question: %w", err)
		}

		// Create answers for this question
		for j := range q.Answers {
			a := &q.Answers[j]
			a.QuestionID = q.ID
			err := tx.QueryRow(ctx, `INSERT INTO answers (question_id, answer_text, is_correct,
				sequence, explanation, source_lesson_id, source_chapter_id)
				VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
				a.QuestionID, a.AnswerText, a.IsCorrect, a.Sequence, a.Explanation,
				a.SourceLessonID, a.SourceChapterID).Scan(&a.ID)
			if err != nil {
				return fmt.Errorf("create answer: %w", err)
			}
		}
	}

	return tx.Commit(ctx)
}
