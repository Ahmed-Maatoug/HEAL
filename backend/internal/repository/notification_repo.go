package repository

import (
	"context"
	"fmt"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/neurovers/heal/backend/internal/domain"
)

type NotificationRepository struct {
	db *pgxpool.Pool
}

func NewNotificationRepository(db *pgxpool.Pool) *NotificationRepository {
	return &NotificationRepository{db: db}
}

// GetByUserID returns paginated notifications for a user
func (r *NotificationRepository) GetByUserID(ctx context.Context, userID int64, limit, offset int) ([]*domain.Notification, int, error) {
	// Get total count
	var total int
	countQuery := `SELECT COUNT(*) FROM notifications WHERE user_id = $1`
	if err := r.db.QueryRow(ctx, countQuery, userID).Scan(&total); err != nil {
		return nil, 0, fmt.Errorf("failed to count notifications: %w", err)
	}

	// Get notifications - uses idx_notifications_user_sent index for fast retrieval
	query := `
		SELECT id, user_id, title, message, type, COALESCE(category, 'SYSTEM') as category,
		       is_read, priority, action_url, metadata, sent_at
		FROM notifications
		WHERE user_id = $1
		ORDER BY sent_at DESC
		LIMIT $2 OFFSET $3
	`
	rows, err := r.db.Query(ctx, query, userID, limit, offset)
	if err != nil {
		return nil, 0, fmt.Errorf("failed to get notifications: %w", err)
	}
	defer rows.Close()

	var notifications []*domain.Notification
	for rows.Next() {
		n := &domain.Notification{}
		if err := rows.Scan(
			&n.ID, &n.UserID, &n.Title, &n.Message, &n.Type, &n.Category,
			&n.IsRead, &n.Priority, &n.ActionURL, &n.Metadata, &n.SentAt,
		); err != nil {
			return nil, 0, fmt.Errorf("failed to scan notification: %w", err)
		}
		notifications = append(notifications, n)
	}

	return notifications, total, nil
}

// GetUnreadByUserID returns unread notifications for a user
func (r *NotificationRepository) GetUnreadByUserID(ctx context.Context, userID int64) ([]*domain.Notification, error) {
	query := `
		SELECT id, user_id, title, message, type, COALESCE(category, 'SYSTEM') as category,
		       is_read, priority, action_url, metadata, sent_at
		FROM notifications
		WHERE user_id = $1 AND is_read = FALSE
		ORDER BY sent_at DESC
	`
	rows, err := r.db.Query(ctx, query, userID)
	if err != nil {
		return nil, fmt.Errorf("failed to get unread notifications: %w", err)
	}
	defer rows.Close()

	var notifications []*domain.Notification
	for rows.Next() {
		n := &domain.Notification{}
		if err := rows.Scan(
			&n.ID, &n.UserID, &n.Title, &n.Message, &n.Type, &n.Category,
			&n.IsRead, &n.Priority, &n.ActionURL, &n.Metadata, &n.SentAt,
		); err != nil {
			return nil, fmt.Errorf("failed to scan notification: %w", err)
		}
		notifications = append(notifications, n)
	}

	return notifications, nil
}

// GetUnreadCount returns the count of unread notifications for a user
// Uses the partial index idx_notifications_unread_partial for O(1) performance
func (r *NotificationRepository) GetUnreadCount(ctx context.Context, userID int64) (int, error) {
	var count int
	query := `SELECT COUNT(*) FROM notifications WHERE user_id = $1 AND is_read = FALSE`
	if err := r.db.QueryRow(ctx, query, userID).Scan(&count); err != nil {
		return 0, fmt.Errorf("failed to count unread notifications: %w", err)
	}
	return count, nil
}

// GetByID returns a notification by ID
func (r *NotificationRepository) GetByID(ctx context.Context, id int64) (*domain.Notification, error) {
	n := &domain.Notification{}
	query := `
		SELECT id, user_id, title, message, type, COALESCE(category, 'SYSTEM') as category,
		       is_read, priority, action_url, metadata, sent_at
		FROM notifications WHERE id = $1
	`
	err := r.db.QueryRow(ctx, query, id).Scan(
		&n.ID, &n.UserID, &n.Title, &n.Message, &n.Type, &n.Category,
		&n.IsRead, &n.Priority, &n.ActionURL, &n.Metadata, &n.SentAt,
	)
	if err == pgx.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, fmt.Errorf("failed to get notification: %w", err)
	}
	return n, nil
}

// MarkAsRead marks a notification as read
func (r *NotificationRepository) MarkAsRead(ctx context.Context, id int64) (*domain.Notification, error) {
	n := &domain.Notification{}
	query := `
		UPDATE notifications SET is_read = TRUE
		WHERE id = $1
		RETURNING id, user_id, title, message, type, COALESCE(category, 'SYSTEM') as category,
		          is_read, priority, action_url, metadata, sent_at
	`
	err := r.db.QueryRow(ctx, query, id).Scan(
		&n.ID, &n.UserID, &n.Title, &n.Message, &n.Type, &n.Category,
		&n.IsRead, &n.Priority, &n.ActionURL, &n.Metadata, &n.SentAt,
	)
	if err == pgx.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, fmt.Errorf("failed to mark notification as read: %w", err)
	}
	return n, nil
}

// MarkAllAsRead marks all notifications for a user as read
func (r *NotificationRepository) MarkAllAsRead(ctx context.Context, userID int64) (int, error) {
	result, err := r.db.Exec(ctx, `
		UPDATE notifications SET is_read = TRUE
		WHERE user_id = $1 AND is_read = FALSE
	`, userID)
	if err != nil {
		return 0, fmt.Errorf("failed to mark all notifications as read: %w", err)
	}
	return int(result.RowsAffected()), nil
}

// Create creates a new notification
func (r *NotificationRepository) Create(ctx context.Context, n *domain.Notification) error {
	// Default category to SYSTEM if not set
	category := n.Category
	if category == "" {
		category = domain.CategorySystem
	}

	query := `
		INSERT INTO notifications (user_id, title, message, type, category, priority, action_url, metadata)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
		RETURNING id, sent_at
	`
	return r.db.QueryRow(ctx, query,
		n.UserID, n.Title, n.Message, n.Type, category, n.Priority, n.ActionURL, n.Metadata,
	).Scan(&n.ID, &n.SentAt)
}

// Delete deletes a notification
func (r *NotificationRepository) Delete(ctx context.Context, id int64) error {
	_, err := r.db.Exec(ctx, `DELETE FROM notifications WHERE id = $1`, id)
	return err
}

// ============================================
// NOTIFICATION PREFERENCES
// ============================================

// GetPreferences returns notification preferences for a user
func (r *NotificationRepository) GetPreferences(ctx context.Context, userID int64) (*domain.NotificationPreferences, error) {
	p := &domain.NotificationPreferences{}
	query := `
		SELECT user_id, email_enabled, push_enabled, in_app_enabled,
		       security_email, security_push, security_in_app,
		       achievements_email, achievements_push, achievements_in_app,
		       progress_email, progress_push, progress_in_app,
		       reminders_email, reminders_push, reminders_in_app,
		       content_email, content_push, content_in_app,
		       billing_email, billing_push, billing_in_app,
		       social_email, social_push, social_in_app,
		       marketing_email, marketing_push, marketing_in_app,
		       quiet_hours_enabled, quiet_hours_start, quiet_hours_end,
		       daily_digest_enabled, weekly_digest_enabled, digest_day, digest_time,
		       created_at, updated_at
		FROM user_notification_preferences
		WHERE user_id = $1
	`
	err := r.db.QueryRow(ctx, query, userID).Scan(
		&p.UserID, &p.EmailEnabled, &p.PushEnabled, &p.InAppEnabled,
		&p.SecurityEmail, &p.SecurityPush, &p.SecurityInApp,
		&p.AchievementsEmail, &p.AchievementsPush, &p.AchievementsInApp,
		&p.ProgressEmail, &p.ProgressPush, &p.ProgressInApp,
		&p.RemindersEmail, &p.RemindersPush, &p.RemindersInApp,
		&p.ContentEmail, &p.ContentPush, &p.ContentInApp,
		&p.BillingEmail, &p.BillingPush, &p.BillingInApp,
		&p.SocialEmail, &p.SocialPush, &p.SocialInApp,
		&p.MarketingEmail, &p.MarketingPush, &p.MarketingInApp,
		&p.QuietHoursEnabled, &p.QuietHoursStart, &p.QuietHoursEnd,
		&p.DailyDigestEnabled, &p.WeeklyDigestEnabled, &p.DigestDay, &p.DigestTime,
		&p.CreatedAt, &p.UpdatedAt,
	)
	if err == pgx.ErrNoRows {
		// Return default preferences if none exist
		return domain.DefaultNotificationPreferences(userID), nil
	}
	if err != nil {
		return nil, fmt.Errorf("failed to get notification preferences: %w", err)
	}
	return p, nil
}

// UpsertPreferences creates or updates notification preferences
func (r *NotificationRepository) UpsertPreferences(ctx context.Context, userID int64, input *domain.NotificationPreferencesInput) (*domain.NotificationPreferences, error) {
	// Get current preferences or defaults
	current, err := r.GetPreferences(ctx, userID)
	if err != nil {
		return nil, err
	}

	// Apply updates from input
	if input.EmailEnabled != nil {
		current.EmailEnabled = *input.EmailEnabled
	}
	if input.PushEnabled != nil {
		current.PushEnabled = *input.PushEnabled
	}
	if input.InAppEnabled != nil {
		current.InAppEnabled = *input.InAppEnabled
	}
	if input.SecurityEmail != nil {
		current.SecurityEmail = *input.SecurityEmail
	}
	if input.SecurityPush != nil {
		current.SecurityPush = *input.SecurityPush
	}
	if input.SecurityInApp != nil {
		current.SecurityInApp = *input.SecurityInApp
	}
	if input.AchievementsEmail != nil {
		current.AchievementsEmail = *input.AchievementsEmail
	}
	if input.AchievementsPush != nil {
		current.AchievementsPush = *input.AchievementsPush
	}
	if input.AchievementsInApp != nil {
		current.AchievementsInApp = *input.AchievementsInApp
	}
	if input.ProgressEmail != nil {
		current.ProgressEmail = *input.ProgressEmail
	}
	if input.ProgressPush != nil {
		current.ProgressPush = *input.ProgressPush
	}
	if input.ProgressInApp != nil {
		current.ProgressInApp = *input.ProgressInApp
	}
	if input.RemindersEmail != nil {
		current.RemindersEmail = *input.RemindersEmail
	}
	if input.RemindersPush != nil {
		current.RemindersPush = *input.RemindersPush
	}
	if input.RemindersInApp != nil {
		current.RemindersInApp = *input.RemindersInApp
	}
	if input.ContentEmail != nil {
		current.ContentEmail = *input.ContentEmail
	}
	if input.ContentPush != nil {
		current.ContentPush = *input.ContentPush
	}
	if input.ContentInApp != nil {
		current.ContentInApp = *input.ContentInApp
	}
	if input.BillingEmail != nil {
		current.BillingEmail = *input.BillingEmail
	}
	if input.BillingPush != nil {
		current.BillingPush = *input.BillingPush
	}
	if input.BillingInApp != nil {
		current.BillingInApp = *input.BillingInApp
	}
	if input.SocialEmail != nil {
		current.SocialEmail = *input.SocialEmail
	}
	if input.SocialPush != nil {
		current.SocialPush = *input.SocialPush
	}
	if input.SocialInApp != nil {
		current.SocialInApp = *input.SocialInApp
	}
	if input.MarketingEmail != nil {
		current.MarketingEmail = *input.MarketingEmail
	}
	if input.MarketingPush != nil {
		current.MarketingPush = *input.MarketingPush
	}
	if input.MarketingInApp != nil {
		current.MarketingInApp = *input.MarketingInApp
	}
	if input.QuietHoursEnabled != nil {
		current.QuietHoursEnabled = *input.QuietHoursEnabled
	}
	if input.QuietHoursStart != nil {
		current.QuietHoursStart = *input.QuietHoursStart
	}
	if input.QuietHoursEnd != nil {
		current.QuietHoursEnd = *input.QuietHoursEnd
	}
	if input.DailyDigestEnabled != nil {
		current.DailyDigestEnabled = *input.DailyDigestEnabled
	}
	if input.WeeklyDigestEnabled != nil {
		current.WeeklyDigestEnabled = *input.WeeklyDigestEnabled
	}
	if input.DigestDay != nil {
		current.DigestDay = *input.DigestDay
	}
	if input.DigestTime != nil {
		current.DigestTime = *input.DigestTime
	}

	// Upsert
	query := `
		INSERT INTO user_notification_preferences (
			user_id, email_enabled, push_enabled, in_app_enabled,
			security_email, security_push, security_in_app,
			achievements_email, achievements_push, achievements_in_app,
			progress_email, progress_push, progress_in_app,
			reminders_email, reminders_push, reminders_in_app,
			content_email, content_push, content_in_app,
			billing_email, billing_push, billing_in_app,
			social_email, social_push, social_in_app,
			marketing_email, marketing_push, marketing_in_app,
			quiet_hours_enabled, quiet_hours_start, quiet_hours_end,
			daily_digest_enabled, weekly_digest_enabled, digest_day, digest_time
		) VALUES (
			$1, $2, $3, $4,
			$5, $6, $7,
			$8, $9, $10,
			$11, $12, $13,
			$14, $15, $16,
			$17, $18, $19,
			$20, $21, $22,
			$23, $24, $25,
			$26, $27, $28,
			$29, $30, $31,
			$32, $33, $34, $35
		)
		ON CONFLICT (user_id) DO UPDATE SET
			email_enabled = EXCLUDED.email_enabled,
			push_enabled = EXCLUDED.push_enabled,
			in_app_enabled = EXCLUDED.in_app_enabled,
			security_email = EXCLUDED.security_email,
			security_push = EXCLUDED.security_push,
			security_in_app = EXCLUDED.security_in_app,
			achievements_email = EXCLUDED.achievements_email,
			achievements_push = EXCLUDED.achievements_push,
			achievements_in_app = EXCLUDED.achievements_in_app,
			progress_email = EXCLUDED.progress_email,
			progress_push = EXCLUDED.progress_push,
			progress_in_app = EXCLUDED.progress_in_app,
			reminders_email = EXCLUDED.reminders_email,
			reminders_push = EXCLUDED.reminders_push,
			reminders_in_app = EXCLUDED.reminders_in_app,
			content_email = EXCLUDED.content_email,
			content_push = EXCLUDED.content_push,
			content_in_app = EXCLUDED.content_in_app,
			billing_email = EXCLUDED.billing_email,
			billing_push = EXCLUDED.billing_push,
			billing_in_app = EXCLUDED.billing_in_app,
			social_email = EXCLUDED.social_email,
			social_push = EXCLUDED.social_push,
			social_in_app = EXCLUDED.social_in_app,
			marketing_email = EXCLUDED.marketing_email,
			marketing_push = EXCLUDED.marketing_push,
			marketing_in_app = EXCLUDED.marketing_in_app,
			quiet_hours_enabled = EXCLUDED.quiet_hours_enabled,
			quiet_hours_start = EXCLUDED.quiet_hours_start,
			quiet_hours_end = EXCLUDED.quiet_hours_end,
			daily_digest_enabled = EXCLUDED.daily_digest_enabled,
			weekly_digest_enabled = EXCLUDED.weekly_digest_enabled,
			digest_day = EXCLUDED.digest_day,
			digest_time = EXCLUDED.digest_time,
			updated_at = NOW()
		RETURNING updated_at
	`

	err = r.db.QueryRow(ctx, query,
		userID, current.EmailEnabled, current.PushEnabled, current.InAppEnabled,
		current.SecurityEmail, current.SecurityPush, current.SecurityInApp,
		current.AchievementsEmail, current.AchievementsPush, current.AchievementsInApp,
		current.ProgressEmail, current.ProgressPush, current.ProgressInApp,
		current.RemindersEmail, current.RemindersPush, current.RemindersInApp,
		current.ContentEmail, current.ContentPush, current.ContentInApp,
		current.BillingEmail, current.BillingPush, current.BillingInApp,
		current.SocialEmail, current.SocialPush, current.SocialInApp,
		current.MarketingEmail, current.MarketingPush, current.MarketingInApp,
		current.QuietHoursEnabled, current.QuietHoursStart, current.QuietHoursEnd,
		current.DailyDigestEnabled, current.WeeklyDigestEnabled, current.DigestDay, current.DigestTime,
	).Scan(&current.UpdatedAt)

	if err != nil {
		return nil, fmt.Errorf("failed to upsert notification preferences: %w", err)
	}

	current.UserID = userID
	return current, nil
}

// ResetPreferences resets notification preferences to defaults
func (r *NotificationRepository) ResetPreferences(ctx context.Context, userID int64) (*domain.NotificationPreferences, error) {
	// Delete existing and let the next GetPreferences return defaults
	_, err := r.db.Exec(ctx, `DELETE FROM user_notification_preferences WHERE user_id = $1`, userID)
	if err != nil {
		return nil, fmt.Errorf("failed to reset notification preferences: %w", err)
	}

	return domain.DefaultNotificationPreferences(userID), nil
}
