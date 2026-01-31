-- Rollback notification system enhancements

-- Drop new indexes
DROP INDEX CONCURRENTLY IF EXISTS idx_notifications_user_sent;
DROP INDEX CONCURRENTLY IF EXISTS idx_notifications_unread_partial;
DROP INDEX CONCURRENTLY IF EXISTS idx_notifications_user_category_sent;

-- Drop category column
ALTER TABLE notifications DROP COLUMN IF EXISTS category;

-- Restore original type constraint
ALTER TABLE notifications DROP CONSTRAINT IF EXISTS notifications_type_check;
ALTER TABLE notifications ADD CONSTRAINT notifications_type_check CHECK (type IN (
    'WELCOME', 'ACCOUNT_LINKED', 'EXAM_REMINDER', 'GRADE_UPDATE',
    'PAYMENT_SUCCESS', 'SUBSCRIPTION_EXPIRY', 'SUBSCRIPTION_UPDATED',
    'SYSTEM_ANNOUNCEMENT', 'INFO', 'COURSE_COMPLETED',
    'PASSWORD_UPDATED', 'PROFILE_UPDATED', 'WARNING', 'ERROR'
));
