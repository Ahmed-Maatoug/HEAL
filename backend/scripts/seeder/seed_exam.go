package main

import (
	"context"
	"encoding/json"
	"fmt"

	"github.com/jackc/pgx/v5/pgxpool"
)

// SeedAnswer represents an answer for seeding
type SeedAnswer struct {
	Text      string
	IsCorrect bool
}

// SeedQuestion represents a question for seeding
type SeedQuestion struct {
	Text         string
	Type         string // MULTIPLE_CHOICE, SINGLE_CHOICE
	Difficulty   string // EASY, MEDIUM, HARD
	Points       int
	Explanation  string
	ClinicalCase string // Optional clinical case context
	Answers      []SeedAnswer
}

// SeedExam represents an exam for seeding
type SeedExam struct {
	Title            string
	Description      string
	ExamType         string // CERTIFICATION_SERIES, MODULE_EXAM, etc.
	TimeLimitMinutes int
	MaxScore         int
	PassingScore     int
	Questions        []SeedQuestion
}

// InsertExam inserts a complete exam with questions and answers
func InsertExam(ctx context.Context, pool *pgxpool.Pool, exam SeedExam) (int64, error) {
	// Start transaction
	tx, err := pool.Begin(ctx)
	if err != nil {
		return 0, fmt.Errorf("failed to begin transaction: %w", err)
	}
	defer tx.Rollback(ctx)

	// Insert exam
	var examID int64
	err = tx.QueryRow(ctx, `
		INSERT INTO exams (title, description, exam_type, time_limit_minutes, max_score, passing_score, status)
		VALUES ($1, $2, $3, $4, $5, $6, 'ACTIVE')
		RETURNING id`,
		exam.Title,
		exam.Description,
		exam.ExamType,
		exam.TimeLimitMinutes,
		exam.MaxScore,
		exam.PassingScore,
	).Scan(&examID)
	if err != nil {
		return 0, fmt.Errorf("failed to insert exam: %w", err)
	}

	// Insert questions
	for i, q := range exam.Questions {
		var questionID int64

		// Combine clinical case with question text if present
		questionText := q.Text
		if q.ClinicalCase != "" {
			questionText = q.ClinicalCase + "\n\n---\n\n" + q.Text
		}

		// Build metadata JSON with explanation
		metadata := map[string]interface{}{
			"explanation": q.Explanation,
		}
		metadataJSON, _ := json.Marshal(metadata)

		err = tx.QueryRow(ctx, `
			INSERT INTO questions (exam_id, question_text, question_type, difficulty, points, sequence, metadata)
			VALUES ($1, $2, $3, $4, $5, $6, $7)
			RETURNING id`,
			examID,
			questionText,
			q.Type,
			q.Difficulty,
			q.Points,
			i+1,
			metadataJSON,
		).Scan(&questionID)
		if err != nil {
			return 0, fmt.Errorf("failed to insert question %d: %w", i+1, err)
		}

		// Insert answers
		for j, a := range q.Answers {
			_, err = tx.Exec(ctx, `
				INSERT INTO answers (question_id, answer_text, is_correct, sequence)
				VALUES ($1, $2, $3, $4)`,
				questionID,
				a.Text,
				a.IsCorrect,
				j+1,
			)
			if err != nil {
				return 0, fmt.Errorf("failed to insert answer %d for question %d: %w", j+1, i+1, err)
			}
		}
	}

	// Commit transaction
	if err = tx.Commit(ctx); err != nil {
		return 0, fmt.Errorf("failed to commit transaction: %w", err)
	}

	return examID, nil
}

// CheckExamExists checks if an exam with the given title already exists
func CheckExamExists(ctx context.Context, pool *pgxpool.Pool, title string) (bool, error) {
	var exists bool
	err := pool.QueryRow(ctx, `
		SELECT EXISTS(SELECT 1 FROM exams WHERE title = $1)`,
		title,
	).Scan(&exists)
	return exists, err
}
