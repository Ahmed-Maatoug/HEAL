-- ============================================
-- ROLLBACK: FACULTY & NATIONAL RANKINGS
-- Migration: 000014_faculty_national_rankings
-- Date: January 2026
-- ============================================

-- ============================================
-- 1. DROP HELPER FUNCTIONS
-- ============================================

DROP FUNCTION IF EXISTS get_tunisia_time();
DROP FUNCTION IF EXISTS get_tunisia_month_start();

-- ============================================
-- 2. DROP NEW INDEXES
-- ============================================

DROP INDEX IF EXISTS idx_leaderboard_faculty_scope;
DROP INDEX IF EXISTS idx_leaderboard_national_scope;
DROP INDEX IF EXISTS idx_leaderboard_user_faculty;

-- ============================================
-- 3. RESTORE OLD UNIQUE CONSTRAINT
-- ============================================

-- Drop new constraint
ALTER TABLE cached_leaderboard
  DROP CONSTRAINT IF EXISTS cached_leaderboard_scope_unique;

-- Restore old constraint (without scope columns)
ALTER TABLE cached_leaderboard
  ADD CONSTRAINT cached_leaderboard_period_type_period_key_user_id_key
  UNIQUE (period_type, period_key, user_id);

-- ============================================
-- 4. REMOVE SCOPE COLUMNS
-- ============================================

-- Drop check constraint
ALTER TABLE cached_leaderboard
  DROP CONSTRAINT IF EXISTS chk_leaderboard_scope;

-- Remove scope columns
ALTER TABLE cached_leaderboard
  DROP COLUMN IF EXISTS faculty;

ALTER TABLE cached_leaderboard
  DROP COLUMN IF EXISTS scope_type;

-- ============================================
-- 5. CLEAN UP FACULTY/NATIONAL LEADERBOARD DATA
-- ============================================

-- Delete all faculty-specific leaderboard entries
DELETE FROM cached_leaderboard
WHERE period_type IN ('monthly', 'all_time');

-- Note: We cannot restore daily/weekly data as it was deleted
-- A full leaderboard refresh would be needed after rollback

-- ============================================
-- ROLLBACK COMPLETE
-- Note: Daily and weekly leaderboard data cannot be restored
-- A manual refresh of leaderboards would be required
-- ============================================
