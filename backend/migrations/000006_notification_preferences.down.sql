-- Rollback notification preferences

DROP TRIGGER IF EXISTS trigger_update_notification_preferences_timestamp ON user_notification_preferences;
DROP FUNCTION IF EXISTS update_notification_preferences_timestamp();
DROP INDEX IF EXISTS idx_notification_prefs_user;
DROP TABLE IF EXISTS user_notification_preferences;
