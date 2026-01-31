package domain

import (
	"encoding/json"
	"time"
)

type ContentStatus string

const (
	ContentStatusActive   ContentStatus = "ACTIVE"
	ContentStatusDraft    ContentStatus = "DRAFT"
	ContentStatusArchived ContentStatus = "ARCHIVED"
)

type MediaType string

const (
	MediaTypePDF         MediaType = "PDF"
	MediaTypeVideo       MediaType = "VIDEO"
	MediaTypeAudio       MediaType = "AUDIO"
	MediaTypeText        MediaType = "TEXT"
	MediaTypeInteractive MediaType = "INTERACTIVE"
)

type Specialty struct {
	ID             int64         `db:"id" json:"id"`
	Code           string        `db:"code" json:"code"`
	Title          string        `db:"title" json:"title"`
	Description    *string       `db:"description" json:"description,omitempty"`
	Price          float64       `db:"price" json:"price"`
	DurationWeeks  int           `db:"duration_weeks" json:"durationWeeks"`
	Level          *string       `db:"level" json:"level,omitempty"`
	TargetAudience *string       `db:"target_audience" json:"targetAudience,omitempty"`
	Status         ContentStatus `db:"status" json:"status"`
	ThumbnailURL   *string       `db:"thumbnail_url" json:"thumbnailUrl,omitempty"`
	CreatedAt      time.Time     `db:"created_at" json:"createdAt"`
	UpdatedAt      time.Time     `db:"updated_at" json:"updatedAt"`
}

type Module struct {
	ID             int64     `db:"id" json:"id"`
	SpecialtyID    int64     `db:"specialty_id" json:"specialtyId"`
	Title          string    `db:"title" json:"title"`
	Description    *string   `db:"description" json:"description,omitempty"`
	Sequence       int       `db:"sequence" json:"sequence"`
	EstimatedHours float64   `db:"estimated_hours" json:"estimatedHours"`
	CreatedAt      time.Time `db:"created_at" json:"createdAt"`
}

type Chapter struct {
	ID             int64     `db:"id" json:"id"`
	ModuleID       int64     `db:"module_id" json:"moduleId"`
	Title          string    `db:"title" json:"title"`
	Description    *string   `db:"description" json:"description,omitempty"`
	Sequence       int       `db:"sequence" json:"sequence"`
	EstimatedHours float64   `db:"estimated_hours" json:"estimatedHours"`
	CreatedAt      time.Time `db:"created_at" json:"createdAt"`
}

type Lesson struct {
	ID              int64           `db:"id" json:"id"`
	ChapterID       int64           `db:"chapter_id" json:"chapterId"`
	Title           string          `db:"title" json:"title"`
	Description     *string         `db:"description" json:"description,omitempty"`
	Sequence        int             `db:"sequence" json:"sequence"`
	MediaType       MediaType       `db:"media_type" json:"mediaType"`
	ResourceURL     *string         `db:"resource_url" json:"resourceUrl,omitempty"`
	DurationMinutes int             `db:"duration_minutes" json:"durationMinutes"`
	IsMandatory     bool            `db:"is_mandatory" json:"isMandatory"`
	ContentJSON     json.RawMessage `db:"content_json" json:"content,omitempty"`
	CreatedAt       time.Time       `db:"created_at" json:"createdAt"`
}

type LessonProgress struct {
	ID               int64      `db:"id" json:"id"`
	StudentID        int64      `db:"student_id" json:"studentId"`
	LessonID         int64      `db:"lesson_id" json:"lessonId"`
	Status           string     `db:"status" json:"status"`
	TimeSpentMinutes int        `db:"time_spent_minutes" json:"timeSpentMinutes"`
	LastAccessedAt   *time.Time `db:"last_accessed_at" json:"lastAccessedAt,omitempty"`
	CompletedAt      *time.Time `db:"completed_at" json:"completedAt,omitempty"`
}

type UserActivityLog struct {
	ID           int64           `db:"id" json:"id"`
	UserID       int64           `db:"user_id" json:"userId"`
	ActivityType string          `db:"activity_type" json:"activityType"`
	Title        *string         `db:"title" json:"title,omitempty"`
	Description  *string         `db:"description" json:"description,omitempty"`
	Metadata     json.RawMessage `db:"metadata" json:"metadata,omitempty"`
	CreatedAt    time.Time       `db:"created_at" json:"createdAt"`
}

// List item types - optimized for list queries, excluding heavy fields
// These are used for listing endpoints to reduce payload size and improve performance

// SpecialtyListItem - excludes description for list views
type SpecialtyListItem struct {
	ID            int64         `db:"id" json:"id"`
	Code          string        `db:"code" json:"code"`
	Title         string        `db:"title" json:"title"`
	Price         float64       `db:"price" json:"price"`
	DurationWeeks int           `db:"duration_weeks" json:"durationWeeks"`
	Level         *string       `db:"level" json:"level,omitempty"`
	Status        ContentStatus `db:"status" json:"status"`
	ThumbnailURL  *string       `db:"thumbnail_url" json:"thumbnailUrl,omitempty"`
	CreatedAt     time.Time     `db:"created_at" json:"createdAt"`
}

// ModuleListItem - excludes description for list views
type ModuleListItem struct {
	ID          int64   `db:"id" json:"id"`
	SpecialtyID int64   `db:"specialty_id" json:"specialtyId"`
	Title       string  `db:"title" json:"title"`
	Sequence    int     `db:"sequence" json:"sequence"`
}

// ChapterListItem - excludes description for list views
type ChapterListItem struct {
	ID       int64  `db:"id" json:"id"`
	ModuleID int64  `db:"module_id" json:"moduleId"`
	Title    string `db:"title" json:"title"`
	Sequence int    `db:"sequence" json:"sequence"`
}

// LessonListItem - excludes content_json (CRITICAL - can be megabytes) and description
type LessonListItem struct {
	ID              int64     `db:"id" json:"id"`
	ChapterID       int64     `db:"chapter_id" json:"chapterId"`
	Title           string    `db:"title" json:"title"`
	Sequence        int       `db:"sequence" json:"sequence"`
	MediaType       MediaType `db:"media_type" json:"mediaType"`
	DurationMinutes int       `db:"duration_minutes" json:"durationMinutes"`
}
