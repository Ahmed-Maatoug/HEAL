package domain

import (
	"encoding/json"
	"time"
)

// ProgressType defines the type of QCM progress being tracked
type ProgressType string

const (
	ProgressTypeCertificationSeries ProgressType = "CERTIFICATION_SERIES"
	ProgressTypeObjectiveSeries     ProgressType = "OBJECTIVE_SERIES"
	ProgressTypeExam                ProgressType = "EXAM"
)

// SessionStatus defines the current state of a QCM session
type SessionStatus string

const (
	SessionStatusInProgress SessionStatus = "IN_PROGRESS"
	SessionStatusCompleted  SessionStatus = "COMPLETED"
	SessionStatusAbandoned  SessionStatus = "ABANDONED"
)

// SessionMode defines the exam mode (standard or timed)
type SessionMode string

const (
	SessionModeStandard SessionMode = "standard"
	SessionModeTimed    SessionMode = "timed"
)

// QCMProgress tracks user progress on a specific QCM (series or exam)
type QCMProgress struct {
	ID           int64        `db:"id" json:"id"`
	StudentID    int64        `db:"student_id" json:"studentId"`
	ProgressType ProgressType `db:"progress_type" json:"progressType"`

	// Type-specific foreign keys (one populated based on progress_type)
	CertificationSeriesID *int64 `db:"certification_series_id" json:"certificationSeriesId,omitempty"`
	ModuleID              *int64 `db:"module_id" json:"moduleId,omitempty"`
	ExamID                *int64 `db:"exam_id" json:"examId,omitempty"`

	// Context identifiers
	Faculty *string `db:"faculty" json:"faculty,omitempty"`
	Year    *string `db:"year" json:"year,omitempty"`
	ExamDay *string `db:"exam_day" json:"examDay,omitempty"`

	// Progress metrics
	TotalQuestions       int      `db:"total_questions" json:"totalQuestions"`
	CorrectAnswers       int      `db:"correct_answers" json:"correctAnswers"`
	IncorrectAnswers     int      `db:"incorrect_answers" json:"incorrectAnswers"`
	CompletionPercentage float64  `db:"completion_percentage" json:"completionPercentage"`
	BestScore            *float64 `db:"best_score" json:"bestScore,omitempty"`
	LatestScore          *float64 `db:"latest_score" json:"latestScore,omitempty"`
	AttemptCount         int      `db:"attempt_count" json:"attemptCount"`

	// Status
	IsCompleted      bool       `db:"is_completed" json:"isCompleted"`
	FirstCompletedAt *time.Time `db:"first_completed_at" json:"firstCompletedAt,omitempty"`
	LastAttemptAt    *time.Time `db:"last_attempt_at" json:"lastAttemptAt,omitempty"`

	// Timestamps
	CreatedAt time.Time `db:"created_at" json:"createdAt"`
	UpdatedAt time.Time `db:"updated_at" json:"updatedAt"`
}

// QCMSession represents a user's active or completed QCM session
type QCMSession struct {
	ID        int64        `db:"id" json:"id"`
	SessionID string       `db:"session_id" json:"sessionId"`
	StudentID int64        `db:"student_id" json:"studentId"`
	ExamType  ProgressType `db:"exam_type" json:"examType"`

	// Type-specific references
	ExamID   *int64 `db:"exam_id" json:"examId,omitempty"`
	SeriesID *int64 `db:"series_id" json:"seriesId,omitempty"`

	// Context for objective/exam types
	ModuleID *int64  `db:"module_id" json:"moduleId,omitempty"`
	Faculty  *string `db:"faculty" json:"faculty,omitempty"`
	Year     *string `db:"year" json:"year,omitempty"`
	ExamDay  *string `db:"exam_day" json:"examDay,omitempty"`

	// Session configuration
	Mode             SessionMode   `db:"mode" json:"mode"`
	Status           SessionStatus `db:"status" json:"status"`
	TimeLimitMinutes *int          `db:"time_limit_minutes" json:"timeLimitMinutes,omitempty"`

	// Progress data
	ElapsedSeconds       int             `db:"elapsed_seconds" json:"elapsedSeconds"`
	CurrentQuestionIndex int             `db:"current_question_index" json:"currentQuestionIndex"`
	TotalQuestions       int             `db:"total_questions" json:"totalQuestions"`
	Answers              json.RawMessage `db:"answers" json:"answers"`
	Bookmarks            json.RawMessage `db:"bookmarks" json:"bookmarks"`
	Notes                json.RawMessage `db:"notes" json:"notes"`

	// Timestamps
	StartedAt     time.Time  `db:"started_at" json:"startedAt"`
	CompletedAt   *time.Time `db:"completed_at" json:"completedAt,omitempty"`
	LastUpdatedAt time.Time  `db:"last_updated_at" json:"lastUpdatedAt"`
	CreatedAt     time.Time  `db:"created_at" json:"createdAt"`
}

// FacultyYearPair represents a faculty/year combination for batch queries
type FacultyYearPair struct {
	Faculty string `json:"faculty"`
	Year    string `json:"year"`
}

// SessionInput for creating/getting sessions
type SessionInput struct {
	ExamType         ProgressType `json:"examType"`
	ExamID           *int64       `json:"examId,omitempty"`
	SeriesID         *int64       `json:"seriesId,omitempty"`
	ModuleID         *int64       `json:"moduleId,omitempty"`
	Faculty          *string      `json:"faculty,omitempty"`
	Year             *string      `json:"year,omitempty"`
	ExamDay          *string      `json:"examDay,omitempty"`
	Mode             SessionMode  `json:"mode"`
	TimeLimitMinutes *int         `json:"timeLimitMinutes,omitempty"`
	TotalQuestions   int          `json:"totalQuestions"`
}

// SessionUpdateInput for updating session progress
type SessionUpdateInput struct {
	CurrentQuestionIndex *int             `json:"currentQuestionIndex,omitempty"`
	ElapsedSeconds       *int             `json:"elapsedSeconds,omitempty"`
	Answers              json.RawMessage  `json:"answers,omitempty"`
	Bookmarks            json.RawMessage  `json:"bookmarks,omitempty"`
	Notes                json.RawMessage  `json:"notes,omitempty"`
}

// SessionCompletionResult returned after completing a session
type SessionCompletionResult struct {
	SessionID     string   `json:"sessionId"`
	Score         float64  `json:"score"`
	MaxScore      float64  `json:"maxScore"`
	Passed        bool     `json:"passed"`
	CorrectCount  int      `json:"correctCount"`
	TotalCount    int      `json:"totalCount"`
	BestScore     *float64 `json:"bestScore,omitempty"`
	AttemptNumber int      `json:"attemptNumber"`
}

// SpecialtyOverallProgress for aggregated specialty progress
type SpecialtyOverallProgress struct {
	CompletedSeries   int     `json:"completedSeries"`
	TotalSeries       int     `json:"totalSeries"`
	OverallPercentage float64 `json:"overallPercentage"`
}
