package domain

import (
	"database/sql/driver"
	"encoding/json"
	"time"
)

// CourseProgress represents a student's progress through a specific course
type CourseProgress struct {
	ID                   int64     `json:"id" db:"id"`
	StudentID            int64     `json:"student_id" db:"student_id"`
	CourseID             int64     `json:"course_id" db:"course_id"`
	CompletedLessons     Int64Array `json:"completed_lessons" db:"completed_lessons"`
	TotalLessons         int       `json:"total_lessons" db:"total_lessons"`
	CompletionPercentage float64   `json:"completion_percentage" db:"completion_percentage"`
	IsCompleted          bool      `json:"is_completed" db:"is_completed"`
	FirstCompletedAt     *time.Time `json:"first_completed_at,omitempty" db:"first_completed_at"`
	LastUpdatedAt        time.Time `json:"last_updated_at" db:"last_updated_at"`
	CreatedAt            time.Time `json:"created_at" db:"created_at"`
}

// Int64Array represents a JSONB array of int64 values in PostgreSQL
// Performance: Using JSONB for flexible lesson ID storage
type Int64Array []int64

// Value implements the driver.Valuer interface for database storage
func (ia Int64Array) Value() (driver.Value, error) {
	if ia == nil {
		return json.Marshal([]int64{})
	}
	return json.Marshal(ia)
}

// Scan implements the sql.Scanner interface for database retrieval
func (ia *Int64Array) Scan(value interface{}) error {
	if value == nil {
		*ia = []int64{}
		return nil
	}

	bytes, ok := value.([]byte)
	if !ok {
		return nil
	}

	return json.Unmarshal(bytes, ia)
}

// Contains checks if the array contains a specific lesson ID
// Performance: O(n) lookup, acceptable for typical lesson counts (<100)
func (ia Int64Array) Contains(lessonID int64) bool {
	for _, id := range ia {
		if id == lessonID {
			return true
		}
	}
	return false
}

// Add adds a lesson ID if not already present
// Returns true if added, false if already exists
func (ia *Int64Array) Add(lessonID int64) bool {
	if ia.Contains(lessonID) {
		return false
	}
	*ia = append(*ia, lessonID)
	return true
}

// Remove removes a lesson ID if present
// Returns true if removed, false if not found
func (ia *Int64Array) Remove(lessonID int64) bool {
	for i, id := range *ia {
		if id == lessonID {
			*ia = append((*ia)[:i], (*ia)[i+1:]...)
			return true
		}
	}
	return false
}

// Count returns the number of completed lessons
func (ia Int64Array) Count() int {
	return len(ia)
}
