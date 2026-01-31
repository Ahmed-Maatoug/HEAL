package domain

import "time"

// NotificationPreferences stores user's notification delivery preferences
type NotificationPreferences struct {
	UserID int64 `db:"user_id" json:"userId"`

	// Channel master switches
	EmailEnabled bool `db:"email_enabled" json:"emailEnabled"`
	PushEnabled  bool `db:"push_enabled" json:"pushEnabled"`
	InAppEnabled bool `db:"in_app_enabled" json:"inAppEnabled"`

	// Security notifications (password changes, login alerts, 2FA)
	SecurityEmail bool `db:"security_email" json:"securityEmail"`
	SecurityPush  bool `db:"security_push" json:"securityPush"`
	SecurityInApp bool `db:"security_in_app" json:"securityInApp"`

	// Achievement notifications (course/exam completed, streaks)
	AchievementsEmail bool `db:"achievements_email" json:"achievementsEmail"`
	AchievementsPush  bool `db:"achievements_push" json:"achievementsPush"`
	AchievementsInApp bool `db:"achievements_in_app" json:"achievementsInApp"`

	// Progress notifications (progress updates, grade updates)
	ProgressEmail bool `db:"progress_email" json:"progressEmail"`
	ProgressPush  bool `db:"progress_push" json:"progressPush"`
	ProgressInApp bool `db:"progress_in_app" json:"progressInApp"`

	// Reminders (exam reminders, study reminders)
	RemindersEmail bool `db:"reminders_email" json:"remindersEmail"`
	RemindersPush  bool `db:"reminders_push" json:"remindersPush"`
	RemindersInApp bool `db:"reminders_in_app" json:"remindersInApp"`

	// Content notifications (new content, announcements)
	ContentEmail bool `db:"content_email" json:"contentEmail"`
	ContentPush  bool `db:"content_push" json:"contentPush"`
	ContentInApp bool `db:"content_in_app" json:"contentInApp"`

	// Billing notifications
	BillingEmail bool `db:"billing_email" json:"billingEmail"`
	BillingPush  bool `db:"billing_push" json:"billingPush"`
	BillingInApp bool `db:"billing_in_app" json:"billingInApp"`

	// Social notifications
	SocialEmail bool `db:"social_email" json:"socialEmail"`
	SocialPush  bool `db:"social_push" json:"socialPush"`
	SocialInApp bool `db:"social_in_app" json:"socialInApp"`

	// Marketing notifications
	MarketingEmail bool `db:"marketing_email" json:"marketingEmail"`
	MarketingPush  bool `db:"marketing_push" json:"marketingPush"`
	MarketingInApp bool `db:"marketing_in_app" json:"marketingInApp"`

	// Quiet hours
	QuietHoursEnabled bool   `db:"quiet_hours_enabled" json:"quietHoursEnabled"`
	QuietHoursStart   string `db:"quiet_hours_start" json:"quietHoursStart"`
	QuietHoursEnd     string `db:"quiet_hours_end" json:"quietHoursEnd"`

	// Digest preferences
	DailyDigestEnabled  bool   `db:"daily_digest_enabled" json:"dailyDigestEnabled"`
	WeeklyDigestEnabled bool   `db:"weekly_digest_enabled" json:"weeklyDigestEnabled"`
	DigestDay           int    `db:"digest_day" json:"digestDay"`
	DigestTime          string `db:"digest_time" json:"digestTime"`

	// Timestamps
	CreatedAt time.Time `db:"created_at" json:"createdAt"`
	UpdatedAt time.Time `db:"updated_at" json:"updatedAt"`
}

// NotificationPreferencesInput for creating/updating preferences
type NotificationPreferencesInput struct {
	// Channel master switches
	EmailEnabled *bool `json:"emailEnabled,omitempty"`
	PushEnabled  *bool `json:"pushEnabled,omitempty"`
	InAppEnabled *bool `json:"inAppEnabled,omitempty"`

	// Security
	SecurityEmail *bool `json:"securityEmail,omitempty"`
	SecurityPush  *bool `json:"securityPush,omitempty"`
	SecurityInApp *bool `json:"securityInApp,omitempty"`

	// Achievements
	AchievementsEmail *bool `json:"achievementsEmail,omitempty"`
	AchievementsPush  *bool `json:"achievementsPush,omitempty"`
	AchievementsInApp *bool `json:"achievementsInApp,omitempty"`

	// Progress
	ProgressEmail *bool `json:"progressEmail,omitempty"`
	ProgressPush  *bool `json:"progressPush,omitempty"`
	ProgressInApp *bool `json:"progressInApp,omitempty"`

	// Reminders
	RemindersEmail *bool `json:"remindersEmail,omitempty"`
	RemindersPush  *bool `json:"remindersPush,omitempty"`
	RemindersInApp *bool `json:"remindersInApp,omitempty"`

	// Content
	ContentEmail *bool `json:"contentEmail,omitempty"`
	ContentPush  *bool `json:"contentPush,omitempty"`
	ContentInApp *bool `json:"contentInApp,omitempty"`

	// Billing
	BillingEmail *bool `json:"billingEmail,omitempty"`
	BillingPush  *bool `json:"billingPush,omitempty"`
	BillingInApp *bool `json:"billingInApp,omitempty"`

	// Social
	SocialEmail *bool `json:"socialEmail,omitempty"`
	SocialPush  *bool `json:"socialPush,omitempty"`
	SocialInApp *bool `json:"socialInApp,omitempty"`

	// Marketing
	MarketingEmail *bool `json:"marketingEmail,omitempty"`
	MarketingPush  *bool `json:"marketingPush,omitempty"`
	MarketingInApp *bool `json:"marketingInApp,omitempty"`

	// Quiet hours
	QuietHoursEnabled *bool   `json:"quietHoursEnabled,omitempty"`
	QuietHoursStart   *string `json:"quietHoursStart,omitempty"`
	QuietHoursEnd     *string `json:"quietHoursEnd,omitempty"`

	// Digest
	DailyDigestEnabled  *bool   `json:"dailyDigestEnabled,omitempty"`
	WeeklyDigestEnabled *bool   `json:"weeklyDigestEnabled,omitempty"`
	DigestDay           *int    `json:"digestDay,omitempty"`
	DigestTime          *string `json:"digestTime,omitempty"`
}

// DefaultNotificationPreferences returns default preferences for new users
func DefaultNotificationPreferences(userID int64) *NotificationPreferences {
	return &NotificationPreferences{
		UserID:            userID,
		EmailEnabled:      true,
		PushEnabled:       true,
		InAppEnabled:      true,
		SecurityEmail:     true,
		SecurityPush:      true,
		SecurityInApp:     true,
		AchievementsEmail: true,
		AchievementsPush:  true,
		AchievementsInApp: true,
		ProgressEmail:     true,
		ProgressPush:      true,
		ProgressInApp:     true,
		RemindersEmail:    true,
		RemindersPush:     true,
		RemindersInApp:    true,
		ContentEmail:      false,
		ContentPush:       true,
		ContentInApp:      true,
		BillingEmail:      true,
		BillingPush:       false,
		BillingInApp:      true,
		SocialEmail:       false,
		SocialPush:        true,
		SocialInApp:       true,
		MarketingEmail:    false,
		MarketingPush:     false,
		MarketingInApp:    false,
		QuietHoursEnabled: false,
		QuietHoursStart:   "22:00:00",
		QuietHoursEnd:     "08:00:00",
		DailyDigestEnabled:  false,
		WeeklyDigestEnabled: true,
		DigestDay:           1, // Monday
		DigestTime:          "09:00:00",
	}
}

// NotificationChannel represents delivery channels
type NotificationChannel string

const (
	ChannelEmail NotificationChannel = "EMAIL"
	ChannelPush  NotificationChannel = "PUSH"
	ChannelInApp NotificationChannel = "IN_APP"
)

// ShouldSend checks if a notification should be sent for a given category and channel
func (p *NotificationPreferences) ShouldSend(category NotificationCategory, channel NotificationChannel) bool {
	// Check master switch first
	switch channel {
	case ChannelEmail:
		if !p.EmailEnabled {
			return false
		}
	case ChannelPush:
		if !p.PushEnabled {
			return false
		}
	case ChannelInApp:
		if !p.InAppEnabled {
			return false
		}
	}

	// Check category-specific preference
	switch category {
	case CategorySecurity:
		switch channel {
		case ChannelEmail:
			return p.SecurityEmail
		case ChannelPush:
			return p.SecurityPush
		case ChannelInApp:
			return p.SecurityInApp
		}
	case CategoryAchievement:
		switch channel {
		case ChannelEmail:
			return p.AchievementsEmail
		case ChannelPush:
			return p.AchievementsPush
		case ChannelInApp:
			return p.AchievementsInApp
		}
	case CategoryBilling:
		switch channel {
		case ChannelEmail:
			return p.BillingEmail
		case ChannelPush:
			return p.BillingPush
		case ChannelInApp:
			return p.BillingInApp
		}
	case CategorySystem:
		// System notifications always sent
		return true
	case CategoryOnboarding:
		// Onboarding notifications always sent
		return true
	}

	// Default to checking progress/content/reminders based on notification type
	return true
}
