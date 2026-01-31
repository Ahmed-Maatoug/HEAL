package domain

import (
	"time"
)

type Note struct {
	ID              int64     `db:"id" json:"id"`
	OwnerStudentID  int64     `db:"owner_student_id" json:"ownerStudentId"`
	Title           string    `db:"title" json:"title"`
	Content         *string   `db:"content" json:"content,omitempty"`
	Color           string    `db:"color" json:"color"`
	Tags            []string  `db:"tags" json:"tags,omitempty"`
	IsPinned        bool      `db:"is_pinned" json:"isPinned"`
	IsFavorite      bool      `db:"is_favorite" json:"isFavorite"`
	SpecialtyID     *int64    `db:"specialty_id" json:"specialtyId,omitempty"`
	ModuleID        *int64    `db:"module_id" json:"moduleId,omitempty"`
	ChapterID       *int64    `db:"chapter_id" json:"chapterId,omitempty"`
	LessonID        *int64    `db:"lesson_id" json:"lessonId,omitempty"`
	SourceReference *string   `db:"source_reference" json:"sourceReference,omitempty"`
	CreatedAt       time.Time `db:"created_at" json:"createdAt"`
	UpdatedAt       time.Time `db:"updated_at" json:"updatedAt"`
}
