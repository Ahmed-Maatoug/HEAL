-- ============================================
-- HEAL RANK: FACULTY & NATIONAL RANKINGS
-- Migration: 000014_faculty_national_rankings
-- Date: January 2026
-- ============================================

-- ============================================
-- 1. EXTEND CACHED_LEADERBOARD TABLE
-- Add scope_type and faculty columns for faculty/national rankings
-- ============================================

-- Add scope columns
ALTER TABLE cached_leaderboard
  ADD COLUMN IF NOT EXISTS scope_type VARCHAR(20) NOT NULL DEFAULT 'national',
  ADD COLUMN IF NOT EXISTS faculty VARCHAR(50);

-- Add check constraint for valid scope combinations
ALTER TABLE cached_leaderboard
  ADD CONSTRAINT chk_leaderboard_scope
  CHECK (
    (scope_type = 'national' AND faculty IS NULL) OR
    (scope_type = 'faculty' AND faculty IN ('FM_TUNIS', 'FM_MONASTIR', 'FM_SOUSSE', 'FM_SFAX'))
  );

-- Drop old unique constraint if exists
ALTER TABLE cached_leaderboard
  DROP CONSTRAINT IF EXISTS cached_leaderboard_period_type_period_key_user_id_key;

-- Add new unique constraint with scope
ALTER TABLE cached_leaderboard
  ADD CONSTRAINT cached_leaderboard_scope_unique
  UNIQUE (scope_type, faculty, period_type, period_key, user_id);

-- ============================================
-- 2. CREATE PERFORMANCE INDEXES
-- Optimize queries for faculty and national leaderboards
-- ============================================

-- Index for faculty leaderboard queries (top 20 per faculty)
CREATE INDEX IF NOT EXISTS idx_leaderboard_faculty_scope
  ON cached_leaderboard(scope_type, faculty, period_type, period_key, rank)
  WHERE scope_type = 'faculty';

-- Index for national leaderboard queries (top 50 national)
CREATE INDEX IF NOT EXISTS idx_leaderboard_national_scope
  ON cached_leaderboard(scope_type, period_type, period_key, rank)
  WHERE scope_type = 'national';

-- Index for user-specific queries (find user's rank across scopes)
CREATE INDEX IF NOT EXISTS idx_leaderboard_user_faculty
  ON cached_leaderboard(user_id, scope_type, faculty, period_type);

-- ============================================
-- 3. CLEAN UP OLD DATA
-- Remove daily and weekly leaderboard entries
-- ============================================

-- Delete old daily leaderboard entries
DELETE FROM cached_leaderboard
WHERE period_type = 'daily';

-- Delete old weekly leaderboard entries
DELETE FROM cached_leaderboard
WHERE period_type = 'weekly';

-- ============================================
-- 4. CLEAN UP OLD BADGES
-- Remove daily and weekly badges
-- ============================================

-- Delete daily grinder badges
DELETE FROM user_badges
WHERE badge_type = 'DAILY_GRINDER';

-- Delete week warrior badges
DELETE FROM user_badges
WHERE badge_type = 'WEEK_WARRIOR';

-- ============================================
-- 5. BACKFILL FACULTY RANKINGS
-- Populate faculty leaderboards from star_transactions
-- ============================================

-- Tunisia helper functions for period calculations
CREATE OR REPLACE FUNCTION get_tunisia_time() RETURNS TIMESTAMPTZ AS $$
BEGIN
    RETURN NOW() AT TIME ZONE 'Africa/Tunis';
END;
$$ LANGUAGE plpgsql IMMUTABLE;

CREATE OR REPLACE FUNCTION get_tunisia_month_start() RETURNS TIMESTAMPTZ AS $$
BEGIN
    RETURN DATE_TRUNC('month', get_tunisia_time());
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Backfill faculty rankings for all-time period
INSERT INTO cached_leaderboard (scope_type, faculty, period_type, period_key, user_id, total_stars, rank, updated_at)
WITH faculty_rankings AS (
    SELECT
        s.faculty,
        st.user_id,
        SUM(st.amount) as total_stars,
        ROW_NUMBER() OVER (
            PARTITION BY s.faculty
            ORDER BY SUM(st.amount) DESC, MIN(st.created_at) ASC
        ) as rank
    FROM star_transactions st
    JOIN users u ON st.user_id = u.id
    JOIN students s ON u.id = s.user_id
    WHERE s.faculty IN ('FM_TUNIS', 'FM_MONASTIR', 'FM_SOUSSE', 'FM_SFAX')
    GROUP BY s.faculty, st.user_id
    HAVING SUM(st.amount) > 0
)
SELECT
    'faculty' as scope_type,
    faculty,
    'all_time' as period_type,
    'all' as period_key,
    user_id,
    total_stars,
    rank,
    NOW() as updated_at
FROM faculty_rankings
WHERE rank <= 20  -- Only cache top 20 per faculty
ON CONFLICT (scope_type, faculty, period_type, period_key, user_id)
DO UPDATE SET
    total_stars = EXCLUDED.total_stars,
    rank = EXCLUDED.rank,
    updated_at = NOW();

-- Backfill faculty rankings for monthly period (current month)
INSERT INTO cached_leaderboard (scope_type, faculty, period_type, period_key, user_id, total_stars, rank, updated_at)
WITH faculty_rankings AS (
    SELECT
        s.faculty,
        st.user_id,
        SUM(st.amount) as total_stars,
        ROW_NUMBER() OVER (
            PARTITION BY s.faculty
            ORDER BY SUM(st.amount) DESC, MIN(st.created_at) ASC
        ) as rank
    FROM star_transactions st
    JOIN users u ON st.user_id = u.id
    JOIN students s ON u.id = s.user_id
    WHERE s.faculty IN ('FM_TUNIS', 'FM_MONASTIR', 'FM_SOUSSE', 'FM_SFAX')
      AND st.created_at >= get_tunisia_month_start()
    GROUP BY s.faculty, st.user_id
    HAVING SUM(st.amount) > 0
)
SELECT
    'faculty' as scope_type,
    faculty,
    'monthly' as period_type,
    TO_CHAR(get_tunisia_time(), 'YYYY-MM') as period_key,
    user_id,
    total_stars,
    rank,
    NOW() as updated_at
FROM faculty_rankings
WHERE rank <= 20  -- Only cache top 20 per faculty
ON CONFLICT (scope_type, faculty, period_type, period_key, user_id)
DO UPDATE SET
    total_stars = EXCLUDED.total_stars,
    rank = EXCLUDED.rank,
    updated_at = NOW();

-- ============================================
-- 6. BACKFILL NATIONAL RANKINGS
-- Populate national leaderboards from star_transactions
-- ============================================

-- Backfill national rankings for all-time period
INSERT INTO cached_leaderboard (scope_type, faculty, period_type, period_key, user_id, total_stars, rank, updated_at)
WITH national_rankings AS (
    SELECT
        user_id,
        SUM(amount) as total_stars,
        ROW_NUMBER() OVER (
            ORDER BY SUM(amount) DESC, MIN(created_at) ASC
        ) as rank
    FROM star_transactions
    GROUP BY user_id
    HAVING SUM(amount) > 0
)
SELECT
    'national' as scope_type,
    NULL as faculty,
    'all_time' as period_type,
    'all' as period_key,
    user_id,
    total_stars,
    rank,
    NOW() as updated_at
FROM national_rankings
WHERE rank <= 50  -- Only cache top 50 national
ON CONFLICT (scope_type, faculty, period_type, period_key, user_id)
DO UPDATE SET
    total_stars = EXCLUDED.total_stars,
    rank = EXCLUDED.rank,
    updated_at = NOW();

-- Backfill national rankings for monthly period (current month)
INSERT INTO cached_leaderboard (scope_type, faculty, period_type, period_key, user_id, total_stars, rank, updated_at)
WITH national_rankings AS (
    SELECT
        user_id,
        SUM(amount) as total_stars,
        ROW_NUMBER() OVER (
            ORDER BY SUM(amount) DESC, MIN(created_at) ASC
        ) as rank
    FROM star_transactions
    WHERE created_at >= get_tunisia_month_start()
    GROUP BY user_id
    HAVING SUM(amount) > 0
)
SELECT
    'national' as scope_type,
    NULL as faculty,
    'monthly' as period_type,
    TO_CHAR(get_tunisia_time(), 'YYYY-MM') as period_key,
    user_id,
    total_stars,
    rank,
    NOW() as updated_at
FROM national_rankings
WHERE rank <= 50  -- Only cache top 50 national
ON CONFLICT (scope_type, faculty, period_type, period_key, user_id)
DO UPDATE SET
    total_stars = EXCLUDED.total_stars,
    rank = EXCLUDED.rank,
    updated_at = NOW();

-- ============================================
-- 7. MIGRATION COMPLETE
-- ============================================

-- Analyze tables for query planner optimization
ANALYZE cached_leaderboard;
ANALYZE star_transactions;
ANALYZE students;
