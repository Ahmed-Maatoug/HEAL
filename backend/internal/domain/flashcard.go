package domain

import (
	"time"
)

type FlashcardDeck struct {
	ID               int64      `db:"id" json:"id"`
	OwnerStudentID   *int64     `db:"owner_student_id" json:"ownerStudentId,omitempty"`
	Title            string     `db:"title" json:"title"`
	Description      *string    `db:"description" json:"description,omitempty"`
	SpecialtyID      *int64     `db:"specialty_id" json:"specialtyId,omitempty"`
	ModuleID         *int64     `db:"module_id" json:"moduleId,omitempty"`
	Difficulty       Difficulty `db:"difficulty" json:"difficulty"`
	TargetClassLevels []string  `db:"target_class_levels" json:"targetClassLevels,omitempty"`
	IsPublic         bool       `db:"is_public" json:"isPublic"`
	CreatedAt        time.Time  `db:"created_at" json:"createdAt"`
	UpdatedAt        time.Time  `db:"updated_at" json:"updatedAt"`
}

type Flashcard struct {
	ID            int64      `db:"id" json:"id"`
	DeckID        int64      `db:"deck_id" json:"deckId"`
	FrontContent  string     `db:"front_content" json:"frontContent"`
	BackContent   string     `db:"back_content" json:"backContent"`
	Hint          *string    `db:"hint" json:"hint,omitempty"`
	Sequence      int        `db:"sequence" json:"sequence"`
	EaseFactor    float64    `db:"ease_factor" json:"easeFactor"`
	IntervalDays  int        `db:"interval_days" json:"intervalDays"`
	Repetitions   int        `db:"repetitions" json:"repetitions"`
	NextReviewAt  *time.Time `db:"next_review_at" json:"nextReviewAt,omitempty"`
	ReviewCount   int        `db:"review_count" json:"reviewCount"`
	CorrectCount  int        `db:"correct_count" json:"correctCount"`
	IsMastered    bool       `db:"is_mastered" json:"isMastered"`
	CreatedAt     time.Time  `db:"created_at" json:"createdAt"`
	UpdatedAt     time.Time  `db:"updated_at" json:"updatedAt"`
}

type FlashcardReview struct {
	ID          int64     `db:"id" json:"id"`
	FlashcardID int64     `db:"flashcard_id" json:"flashcardId"`
	StudentID   int64     `db:"student_id" json:"studentId"`
	Quality     int       `db:"quality" json:"quality"` // 1=AGAIN, 2=HARD, 3=GOT_IT
	ReviewedAt  time.Time `db:"reviewed_at" json:"reviewedAt"`
}

type FlashcardSettings struct {
	UserID                   int64     `db:"user_id" json:"userId"`
	AgainIntervalMinutes     int       `db:"again_interval_minutes" json:"againIntervalMinutes"`
	HardIntervalMinutes      int       `db:"hard_interval_minutes" json:"hardIntervalMinutes"`
	GotItIntervalMinutes     int       `db:"got_it_interval_minutes" json:"gotItIntervalMinutes"`
	EnableAdaptiveIntervals  bool      `db:"enable_adaptive_intervals" json:"enableAdaptiveIntervals"`
	MasteryThreshold         int       `db:"mastery_threshold" json:"masteryThreshold"`
	UpdatedAt                time.Time `db:"updated_at" json:"updatedAt"`
}

// Default settings
func DefaultFlashcardSettings(userID int64) *FlashcardSettings {
	return &FlashcardSettings{
		UserID:                  userID,
		AgainIntervalMinutes:    1,
		HardIntervalMinutes:     10,
		GotItIntervalMinutes:    1440, // 1 day
		EnableAdaptiveIntervals: true,
		MasteryThreshold:        5,
		UpdatedAt:               time.Now(),
	}
}
