package domain

import (
	"fmt"
	"io"
	"strings"
	"time"
)

// HighlightColor represents the highlight color enum
type HighlightColor string

const (
	HighlightColorYellow HighlightColor = "yellow"
	HighlightColorGreen  HighlightColor = "green"
	HighlightColorCyan   HighlightColor = "cyan"
	HighlightColorPink   HighlightColor = "pink"
	HighlightColorOrange HighlightColor = "orange"
)

// MarshalGQL implements the graphql.Marshaler interface for HighlightColor
// Converts lowercase DB value to uppercase GraphQL enum value
func (c HighlightColor) MarshalGQL(w io.Writer) {
	w.Write([]byte(`"` + strings.ToUpper(string(c)) + `"`))
}

// UnmarshalGQL implements the graphql.Unmarshaler interface for HighlightColor
// Converts uppercase GraphQL enum value to lowercase DB value
func (c *HighlightColor) UnmarshalGQL(v interface{}) error {
	str, ok := v.(string)
	if !ok {
		return fmt.Errorf("HighlightColor must be a string")
	}
	*c = HighlightColor(strings.ToLower(str))
	return nil
}

// Highlight represents a user's text highlight in a course
type Highlight struct {
	ID                int64          `db:"id" json:"id"`
	UserID            int64          `db:"user_id" json:"userId"`
	CertificationSlug string         `db:"certification_slug" json:"certificationSlug"`
	ObjectiveSlug     string         `db:"objective_slug" json:"objectiveSlug"`
	CourseID          *string        `db:"course_id" json:"courseId,omitempty"`
	SectionID         string         `db:"section_id" json:"sectionId"`
	Text              string         `db:"text" json:"text"`
	StartOffset       int            `db:"start_offset" json:"startOffset"`
	EndOffset         int            `db:"end_offset" json:"endOffset"`
	Color             HighlightColor `db:"color" json:"color"`
	Note              *string        `db:"note" json:"note,omitempty"`
	CreatedAt         time.Time      `db:"created_at" json:"createdAt"`
	UpdatedAt         time.Time      `db:"updated_at" json:"updatedAt"`
}

// HighlightAnnotation represents a note attached to a highlight
type HighlightAnnotation struct {
	ID          int64     `db:"id" json:"id"`
	HighlightID int64     `db:"highlight_id" json:"highlightId"`
	Content     string    `db:"content" json:"content"`
	CreatedAt   time.Time `db:"created_at" json:"createdAt"`
	UpdatedAt   time.Time `db:"updated_at" json:"updatedAt"`
}

// HighlightFlashcard represents a flashcard created from a highlight
type HighlightFlashcard struct {
	ID          int64     `db:"id" json:"id"`
	HighlightID int64     `db:"highlight_id" json:"highlightId"`
	Front       string    `db:"front" json:"front"`
	Back        string    `db:"back" json:"back"`
	CreatedAt   time.Time `db:"created_at" json:"createdAt"`
}

// HighlightNotebookEntry represents a notebook entry linked to a highlight
type HighlightNotebookEntry struct {
	ID          int64     `db:"id" json:"id"`
	HighlightID int64     `db:"highlight_id" json:"highlightId"`
	Content     string    `db:"content" json:"content"`
	CreatedAt   time.Time `db:"created_at" json:"createdAt"`
}
