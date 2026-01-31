-- ============================================
-- NOTIFICATION SYSTEM ENHANCEMENTS
-- Performance optimized for millions of records
-- ============================================

-- Add category column for filtering notifications by type
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS category VARCHAR(20) DEFAULT 'SYSTEM';

-- Add category constraint
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'notifications_category_check'
    ) THEN
        ALTER TABLE notifications ADD CONSTRAINT notifications_category_check
            CHECK (category IN ('ONBOARDING', 'SECURITY', 'ACHIEVEMENT', 'BILLING', 'SYSTEM'));
    END IF;
END$$;

-- Drop existing type constraint and add expanded version with new types
ALTER TABLE notifications DROP CONSTRAINT IF EXISTS notifications_type_check;
ALTER TABLE notifications ADD CONSTRAINT notifications_type_check CHECK (type IN (
    -- Onboarding
    'WELCOME',
    'ONBOARDING_COMPLETE',
    -- Security
    'ACCOUNT_LINKED',
    'PASSWORD_UPDATED',
    'PROFILE_UPDATED',
    'TWO_FACTOR_ENABLED',
    'TWO_FACTOR_DISABLED',
    'LOGIN_NEW_DEVICE',
    -- Achievement
    'COURSE_COMPLETED',
    'SERIES_COMPLETED',
    'OBJECTIVE_COMPLETED',
    'LESSON_COMPLETED',
    'STREAK_MILESTONE',
    'FLASHCARD_MASTERY',
    -- Billing
    'PAYMENT_SUCCESS',
    'SUBSCRIPTION_EXPIRY',
    'SUBSCRIPTION_UPDATED',
    'SUBSCRIPTION_RENEWED',
    'TRIAL_ENDING',
    -- System
    'EXAM_REMINDER',
    'GRADE_UPDATE',
    'SYSTEM_ANNOUNCEMENT',
    'INFO',
    'WARNING',
    'ERROR'
));

-- ============================================
-- CRITICAL PERFORMANCE INDEXES
-- These ensure <50ms query times
-- ============================================

-- Composite index for paginated queries: GET notifications for user ordered by time
-- This is the PRIMARY query pattern - fetching recent notifications
-- Note: CONCURRENTLY removed for migration compatibility (use in production for large tables)
CREATE INDEX IF NOT EXISTS idx_notifications_user_sent
    ON notifications(user_id, sent_at DESC);

-- Partial index for unread count - extremely efficient COUNT queries
-- Only indexes unread notifications, making COUNT(*) WHERE is_read = FALSE very fast
CREATE INDEX IF NOT EXISTS idx_notifications_unread_partial
    ON notifications(user_id)
    WHERE is_read = FALSE;

-- Composite index for category filtering (optional but useful for filtering)
CREATE INDEX IF NOT EXISTS idx_notifications_user_category_sent
    ON notifications(user_id, category, sent_at DESC);

-- ============================================
-- UPDATE EXISTING DATA
-- Set category based on type for existing notifications
-- ============================================
UPDATE notifications SET category = CASE
    WHEN type IN ('WELCOME', 'ONBOARDING_COMPLETE') THEN 'ONBOARDING'
    WHEN type IN ('ACCOUNT_LINKED', 'PASSWORD_UPDATED', 'PROFILE_UPDATED', 'TWO_FACTOR_ENABLED', 'TWO_FACTOR_DISABLED', 'LOGIN_NEW_DEVICE') THEN 'SECURITY'
    WHEN type IN ('COURSE_COMPLETED', 'SERIES_COMPLETED', 'OBJECTIVE_COMPLETED', 'LESSON_COMPLETED', 'STREAK_MILESTONE', 'FLASHCARD_MASTERY') THEN 'ACHIEVEMENT'
    WHEN type IN ('PAYMENT_SUCCESS', 'SUBSCRIPTION_EXPIRY', 'SUBSCRIPTION_UPDATED', 'SUBSCRIPTION_RENEWED', 'TRIAL_ENDING') THEN 'BILLING'
    ELSE 'SYSTEM'
END
WHERE category IS NULL OR category = 'SYSTEM';
