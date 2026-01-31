package domain

import (
	"encoding/json"
	"time"
)

// NotificationType represents the type of notification
type NotificationType string

const (
	// Onboarding
	NotificationTypeWelcome            NotificationType = "WELCOME"
	NotificationTypeOnboardingComplete NotificationType = "ONBOARDING_COMPLETE"

	// Security
	NotificationTypeAccountLinked     NotificationType = "ACCOUNT_LINKED"
	NotificationTypePasswordUpdated   NotificationType = "PASSWORD_UPDATED"
	NotificationTypeProfileUpdated    NotificationType = "PROFILE_UPDATED"
	NotificationTypeTwoFactorEnabled  NotificationType = "TWO_FACTOR_ENABLED"
	NotificationTypeTwoFactorDisabled NotificationType = "TWO_FACTOR_DISABLED"
	NotificationTypeLoginNewDevice    NotificationType = "LOGIN_NEW_DEVICE"

	// Achievement
	NotificationTypeCourseCompleted    NotificationType = "COURSE_COMPLETED"
	NotificationTypeSeriesCompleted    NotificationType = "SERIES_COMPLETED"
	NotificationTypeObjectiveCompleted NotificationType = "OBJECTIVE_COMPLETED"
	NotificationTypeLessonCompleted    NotificationType = "LESSON_COMPLETED"
	NotificationTypeExamCompleted      NotificationType = "EXAM_COMPLETED"
	NotificationTypeStreakMilestone    NotificationType = "STREAK_MILESTONE"
	NotificationTypeFlashcardMastery   NotificationType = "FLASHCARD_MASTERY"

	// Billing
	NotificationTypePaymentSuccess      NotificationType = "PAYMENT_SUCCESS"
	NotificationTypeSubscriptionExpiry  NotificationType = "SUBSCRIPTION_EXPIRY"
	NotificationTypeSubscriptionUpdated NotificationType = "SUBSCRIPTION_UPDATED"
	NotificationTypeSubscriptionRenewed NotificationType = "SUBSCRIPTION_RENEWED"
	NotificationTypeTrialEnding         NotificationType = "TRIAL_ENDING"

	// System
	NotificationTypeExamReminder       NotificationType = "EXAM_REMINDER"
	NotificationTypeGradeUpdate        NotificationType = "GRADE_UPDATE"
	NotificationTypeSystemAnnouncement NotificationType = "SYSTEM_ANNOUNCEMENT"
	NotificationTypeInfo               NotificationType = "INFO"
	NotificationTypeWarning            NotificationType = "WARNING"
	NotificationTypeError              NotificationType = "ERROR"
)

// NotificationCategory groups notification types for filtering
type NotificationCategory string

const (
	CategoryOnboarding  NotificationCategory = "ONBOARDING"
	CategorySecurity    NotificationCategory = "SECURITY"
	CategoryAchievement NotificationCategory = "ACHIEVEMENT"
	CategoryBilling     NotificationCategory = "BILLING"
	CategorySystem      NotificationCategory = "SYSTEM"
)

// Priority represents notification priority level
type Priority string

const (
	PriorityLow    Priority = "LOW"
	PriorityMedium Priority = "MEDIUM"
	PriorityHigh   Priority = "HIGH"
	PriorityUrgent Priority = "URGENT"
)

// Notification represents a user notification
type Notification struct {
	ID        int64                `db:"id" json:"id"`
	UserID    int64                `db:"user_id" json:"userId"`
	Title     string               `db:"title" json:"title"`
	Message   string               `db:"message" json:"message"`
	Type      NotificationType     `db:"type" json:"type"`
	Category  NotificationCategory `db:"category" json:"category"`
	IsRead    bool                 `db:"is_read" json:"isRead"`
	Priority  Priority             `db:"priority" json:"priority"`
	ActionURL *string              `db:"action_url" json:"actionUrl,omitempty"`
	Metadata  json.RawMessage      `db:"metadata" json:"metadata,omitempty"`
	SentAt    time.Time            `db:"sent_at" json:"sentAt"`
}
