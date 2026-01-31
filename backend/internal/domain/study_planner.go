package domain

import (
	"time"
)

type TaskType string

const (
	TaskTypeTutorial          TaskType = "TUTORIAL"
	TaskTypeReviewFlashcards  TaskType = "REVIEW_FLASHCARDS"
	TaskTypePracticeQuestions TaskType = "PRACTICE_QUESTIONS"
	TaskTypeMockExam          TaskType = "MOCK_EXAM"
	TaskTypeRevision          TaskType = "REVISION"
)

type StudyPlan struct {
	ID        int64      `db:"id" json:"id"`
	StudentID int64      `db:"student_id" json:"studentId"`
	Name      string     `db:"name" json:"name"`
	ExamDate  *time.Time `db:"exam_date" json:"examDate,omitempty"`
	CreatedAt time.Time  `db:"created_at" json:"createdAt"`
	UpdatedAt time.Time  `db:"updated_at" json:"updatedAt"`
}

type StudyTask struct {
	ID                  int64      `db:"id" json:"id"`
	PlanID              int64      `db:"plan_id" json:"planId"`
	Title               string     `db:"title" json:"title"`
	TaskType            TaskType   `db:"task_type" json:"taskType"`
	LinkedModuleID      *int64     `db:"linked_module_id" json:"linkedModuleId,omitempty"`
	LinkedDeckID        *int64     `db:"linked_deck_id" json:"linkedDeckId,omitempty"`
	LinkedExamID        *int64     `db:"linked_exam_id" json:"linkedExamId,omitempty"`
	DueDate             *time.Time `db:"due_date" json:"dueDate,omitempty"`
	TimeEstimateMinutes *int       `db:"time_estimate_minutes" json:"timeEstimateMinutes,omitempty"`
	Completed           bool       `db:"completed" json:"completed"`
	CompletedAt         *time.Time `db:"completed_at" json:"completedAt,omitempty"`
	CreatedAt           time.Time  `db:"created_at" json:"createdAt"`
}
