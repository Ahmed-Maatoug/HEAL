-- User notification preferences table
-- Allows users to customize which notifications they receive and through which channels

CREATE TABLE user_notification_preferences (
    user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,

    -- Channel preferences (master switches)
    email_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    push_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    in_app_enabled BOOLEAN NOT NULL DEFAULT TRUE,

    -- Category preferences (granular control)
    -- Security notifications (password changes, login alerts, 2FA)
    security_email BOOLEAN NOT NULL DEFAULT TRUE,
    security_push BOOLEAN NOT NULL DEFAULT TRUE,
    security_in_app BOOLEAN NOT NULL DEFAULT TRUE,

    -- Achievement notifications (course/exam completed, streaks, milestones)
    achievements_email BOOLEAN NOT NULL DEFAULT TRUE,
    achievements_push BOOLEAN NOT NULL DEFAULT TRUE,
    achievements_in_app BOOLEAN NOT NULL DEFAULT TRUE,

    -- Progress notifications (progress updates, grade updates)
    progress_email BOOLEAN NOT NULL DEFAULT TRUE,
    progress_push BOOLEAN NOT NULL DEFAULT TRUE,
    progress_in_app BOOLEAN NOT NULL DEFAULT TRUE,

    -- Reminders (exam reminders, study reminders, subscription expiry)
    reminders_email BOOLEAN NOT NULL DEFAULT TRUE,
    reminders_push BOOLEAN NOT NULL DEFAULT TRUE,
    reminders_in_app BOOLEAN NOT NULL DEFAULT TRUE,

    -- Content notifications (new content, announcements)
    content_email BOOLEAN NOT NULL DEFAULT FALSE,
    content_push BOOLEAN NOT NULL DEFAULT TRUE,
    content_in_app BOOLEAN NOT NULL DEFAULT TRUE,

    -- Billing notifications (payment success, subscription updates)
    billing_email BOOLEAN NOT NULL DEFAULT TRUE,
    billing_push BOOLEAN NOT NULL DEFAULT FALSE,
    billing_in_app BOOLEAN NOT NULL DEFAULT TRUE,

    -- Social notifications (if applicable - comments, mentions)
    social_email BOOLEAN NOT NULL DEFAULT FALSE,
    social_push BOOLEAN NOT NULL DEFAULT TRUE,
    social_in_app BOOLEAN NOT NULL DEFAULT TRUE,

    -- Marketing notifications (promotions, newsletters)
    marketing_email BOOLEAN NOT NULL DEFAULT FALSE,
    marketing_push BOOLEAN NOT NULL DEFAULT FALSE,
    marketing_in_app BOOLEAN NOT NULL DEFAULT FALSE,

    -- Schedule preferences
    quiet_hours_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    quiet_hours_start TIME DEFAULT '22:00:00',
    quiet_hours_end TIME DEFAULT '08:00:00',

    -- Digest preferences
    daily_digest_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    weekly_digest_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    digest_day INTEGER DEFAULT 1, -- 0=Sunday, 1=Monday, etc.
    digest_time TIME DEFAULT '09:00:00',

    -- Timestamps
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create index for fast lookups
CREATE INDEX idx_notification_prefs_user ON user_notification_preferences(user_id);

-- Function to auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_notification_preferences_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-update timestamp
CREATE TRIGGER trigger_update_notification_preferences_timestamp
    BEFORE UPDATE ON user_notification_preferences
    FOR EACH ROW
    EXECUTE FUNCTION update_notification_preferences_timestamp();

-- Insert default preferences for existing users
INSERT INTO user_notification_preferences (user_id)
SELECT id FROM users
ON CONFLICT (user_id) DO NOTHING;
