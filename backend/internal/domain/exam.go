package domain

import (
	"encoding/json"
	"time"
)

type ExamType string

const (
	ExamTypeQuiz                ExamType = "QUIZ"
	ExamTypeModuleExam          ExamType = "MODULE_EXAM"
	ExamTypeChapterExam         ExamType = "CHAPTER_EXAM"
	ExamTypeObjectiveSeries     ExamType = "OBJECTIVE_SERIES"
	ExamTypeCertificationSeries ExamType = "CERTIFICATION_SERIES"
	ExamTypeMockExam            ExamType = "MOCK_EXAM"
	ExamTypeFinalExam           ExamType = "FINAL_EXAM"
	ExamTypePracticeExam        ExamType = "PRACTICE_EXAM"
)

type QuestionType string

const (
	QuestionTypeSingleChoice   QuestionType = "SINGLE_CHOICE"
	QuestionTypeMultipleChoice QuestionType = "MULTIPLE_CHOICE"
	QuestionTypeTrueFalse      QuestionType = "TRUE_FALSE"
)

type Difficulty string

const (
	DifficultyEasy   Difficulty = "EASY"
	DifficultyMedium Difficulty = "MEDIUM"
	DifficultyHard   Difficulty = "HARD"
)

type Exam struct {
	ID               int64         `db:"id" json:"id"`
	Title            string        `db:"title" json:"title"`
	Description      *string       `db:"description" json:"description,omitempty"`
	SpecialtyID      *int64        `db:"specialty_id" json:"specialtyId,omitempty"`
	ModuleID         *int64        `db:"module_id" json:"moduleId,omitempty"`
	ExamType         ExamType      `db:"exam_type" json:"examType"`
	TimeLimitMinutes *int          `db:"time_limit_minutes" json:"timeLimitMinutes,omitempty"`
	MaxScore         int           `db:"max_score" json:"maxScore"`
	PassingScore     int           `db:"passing_score" json:"passingScore"`
	Status           ContentStatus `db:"status" json:"status"`
	CreatedAt        time.Time     `db:"created_at" json:"createdAt"`
	UpdatedAt        time.Time     `db:"updated_at" json:"updatedAt"`
}

type Question struct {
	ID           int64           `db:"id" json:"id"`
	ExamID       int64           `db:"exam_id" json:"examId"`
	QuestionText string          `db:"question_text" json:"questionText"`
	QuestionType QuestionType    `db:"question_type" json:"questionType"`
	Difficulty   Difficulty      `db:"difficulty" json:"difficulty"`
	Points       int             `db:"points" json:"points"`
	Sequence     int             `db:"sequence" json:"sequence"`
	LessonID     *int64          `db:"lesson_id" json:"lessonId,omitempty"`
	Metadata     json.RawMessage `db:"metadata" json:"metadata,omitempty"`
	CreatedAt    time.Time       `db:"created_at" json:"createdAt"`
}

type Answer struct {
	ID          int64   `db:"id" json:"id"`
	QuestionID  int64   `db:"question_id" json:"questionId"`
	AnswerText  string  `db:"answer_text" json:"answerText"`
	IsCorrect   bool    `db:"is_correct" json:"isCorrect"`
	Sequence    int     `db:"sequence" json:"sequence"`
	Explanation *string `db:"explanation" json:"explanation,omitempty"`
}

type ExamSubmission struct {
	ID               int64      `db:"id" json:"id"`
	ExamID           int64      `db:"exam_id" json:"examId"`
	StudentID        int64      `db:"student_id" json:"studentId"`
	AttemptNumber    int        `db:"attempt_number" json:"attemptNumber"`
	Score            *float64   `db:"score" json:"score,omitempty"`
	MaxScore         *float64   `db:"max_score" json:"maxScore,omitempty"`
	Passed           *bool      `db:"passed" json:"passed,omitempty"`
	TimeSpentSeconds *int       `db:"time_spent_seconds" json:"timeSpentSeconds,omitempty"`
	StartedAt        *time.Time `db:"started_at" json:"startedAt,omitempty"`
	CompletedAt      *time.Time `db:"completed_at" json:"completedAt,omitempty"`
	CreatedAt        time.Time  `db:"created_at" json:"createdAt"`
}

type SubmissionAnswer struct {
	ID                int64   `db:"id" json:"id"`
	SubmissionID      int64   `db:"submission_id" json:"submissionId"`
	QuestionID        int64   `db:"question_id" json:"questionId"`
	SelectedAnswerIDs []int64 `db:"selected_answer_ids" json:"selectedAnswerIds"`
	IsCorrect         *bool   `db:"is_correct" json:"isCorrect,omitempty"`
	PointsEarned      *float64 `db:"points_earned" json:"pointsEarned,omitempty"`
	TimeSpentSeconds  *int    `db:"time_spent_seconds" json:"timeSpentSeconds,omitempty"`
}

type QuestionHistory struct {
	ID            int64      `db:"id" json:"id"`
	StudentID     int64      `db:"student_id" json:"studentId"`
	QuestionID    int64      `db:"question_id" json:"questionId"`
	IsCorrect     *bool      `db:"is_correct" json:"isCorrect,omitempty"`
	IsMarked      bool       `db:"is_marked" json:"isMarked"`
	IsOmitted     bool       `db:"is_omitted" json:"isOmitted"`
	AttemptCount  int        `db:"attempt_count" json:"attemptCount"`
	UserNote      *string    `db:"user_note" json:"userNote,omitempty"`
	LastAttemptAt *time.Time `db:"last_attempt_at" json:"lastAttemptAt,omitempty"`
	CreatedAt     time.Time  `db:"created_at" json:"createdAt"`
}

// Certification Series
type CertificationDay struct {
	ID          int64     `db:"id" json:"id"`
	Name        string    `db:"name" json:"name"`
	NameFr      string    `db:"name_fr" json:"nameFr"`
	Description *string   `db:"description" json:"description,omitempty"`
	Sequence    int       `db:"sequence" json:"sequence"`
	CreatedAt   time.Time `db:"created_at" json:"createdAt"`
}

type CertificationSpecialty struct {
	ID          int64     `db:"id" json:"id"`
	DayID       int64     `db:"day_id" json:"dayId"`
	Name        string    `db:"name" json:"name"`
	Slug        string    `db:"slug" json:"slug"`
	Description *string   `db:"description" json:"description,omitempty"`
	IconURL     *string   `db:"icon_url" json:"iconUrl,omitempty"`
	Sequence    int       `db:"sequence" json:"sequence"`
	IsActive    bool      `db:"is_active" json:"isActive"`
	CreatedAt   time.Time `db:"created_at" json:"createdAt"`
}

type CertificationSeries struct {
	ID                       int64      `db:"id" json:"id"`
	CertificationSpecialtyID int64      `db:"certification_specialty_id" json:"certificationSpecialtyId"`
	ExamID                   int64      `db:"exam_id" json:"examId"`
	Name                     string     `db:"name" json:"name"`
	Slug                     string     `db:"slug" json:"slug"`
	Description              *string    `db:"description" json:"description,omitempty"`
	EstimatedTimeMinutes     *int       `db:"estimated_time_minutes" json:"estimatedTimeMinutes,omitempty"`
	Difficulty               Difficulty `db:"difficulty" json:"difficulty"`
	Sequence                 int        `db:"sequence" json:"sequence"`
	IsActive                 bool       `db:"is_active" json:"isActive"`
	CreatedAt                time.Time  `db:"created_at" json:"createdAt"`
}
