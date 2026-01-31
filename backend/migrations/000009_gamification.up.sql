-- ============================================
-- HEAL RANK GAMIFICATION ENGINE
-- Migration: 000009_gamification
-- Date: January 2026
-- ============================================

-- ============================================
-- 1. STAR TRANSACTIONS TABLE
-- Audit log of all star awards
-- ============================================
CREATE TABLE IF NOT EXISTS star_transactions (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    amount INTEGER NOT NULL,
    source_type VARCHAR(50) NOT NULL, -- 'QCM_CORRECT', 'COURSE_COMPLETE', 'SERIES_COMPLETE', 'EXAM_PERCENTILE', 'STREAK_BONUS', 'BADGE_BONUS'
    source_id BIGINT, -- Reference to exam_id, course_id, series_id, etc.
    metadata JSONB DEFAULT '{}', -- Additional context (exam title, score, correct count, etc.)
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for user's star history (paginated queries)
CREATE INDEX idx_star_tx_user_created ON star_transactions(user_id, created_at DESC);

-- Index for period-based aggregation queries
CREATE INDEX idx_star_tx_created ON star_transactions(created_at);

-- Composite index for recent transaction queries (user + amount + time)
CREATE INDEX idx_star_tx_recent ON star_transactions(user_id, amount, created_at DESC);

-- ============================================
-- 2. CACHED LEADERBOARD TABLE
-- Pre-computed leaderboard positions per period
-- ============================================
CREATE TABLE IF NOT EXISTS cached_leaderboard (
    id BIGSERIAL PRIMARY KEY,
    period_type VARCHAR(20) NOT NULL, -- 'daily', 'weekly', 'monthly', 'all_time'
    period_key VARCHAR(20) NOT NULL, -- '2026-01-21', '2026-W03', '2026-01', 'all'
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    total_stars BIGINT NOT NULL DEFAULT 0,
    rank INTEGER NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(period_type, period_key, user_id)
);

-- Index for fast leaderboard queries (get top N by rank)
CREATE INDEX idx_leaderboard_period_rank ON cached_leaderboard(period_type, period_key, rank);

-- Index for finding user's rank in all periods
CREATE INDEX idx_leaderboard_user ON cached_leaderboard(user_id, period_type);

-- ============================================
-- 3. USER BADGES TABLE
-- Awarded badges for top performers
-- ============================================
CREATE TABLE IF NOT EXISTS user_badges (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    badge_type VARCHAR(50) NOT NULL, -- 'DAILY_GRINDER', 'WEEK_WARRIOR', 'TITAN_OF_MEDICINE'
    period_start DATE NOT NULL, -- Start of the day/week/month period
    rank_position INTEGER NOT NULL CHECK (rank_position BETWEEN 1 AND 3), -- 1st, 2nd, or 3rd place
    stars_earned BIGINT NOT NULL,
    awarded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, badge_type, period_start)
);

-- Index for fetching user's badges
CREATE INDEX idx_badges_user ON user_badges(user_id, awarded_at DESC);

-- Index for fetching recent badge awards (for notifications)
CREATE INDEX idx_badges_awarded ON user_badges(awarded_at DESC);

-- Index for badge type queries
CREATE INDEX idx_badges_type_period ON user_badges(badge_type, period_start DESC);

-- ============================================
-- 4. ADD COLUMNS TO USERS TABLE
-- ============================================
ALTER TABLE users ADD COLUMN IF NOT EXISTS privacy_mode BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS total_stars_cached BIGINT NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN IF NOT EXISTS anonymous_number INTEGER;

-- Generate unique anonymous numbers for existing users
DO $$
DECLARE
    user_record RECORD;
    counter INTEGER := 1;
BEGIN
    FOR user_record IN SELECT id FROM users WHERE anonymous_number IS NULL ORDER BY created_at LOOP
        UPDATE users SET anonymous_number = counter WHERE id = user_record.id;
        counter := counter + 1;
    END LOOP;
END $$;

-- Add unique constraint after population
ALTER TABLE users ADD CONSTRAINT users_anonymous_number_unique UNIQUE (anonymous_number);

-- Create sequence for future anonymous numbers
CREATE SEQUENCE IF NOT EXISTS anonymous_number_seq START WITH 10001;

-- Set default for new users
ALTER TABLE users ALTER COLUMN anonymous_number SET DEFAULT nextval('anonymous_number_seq');

-- ============================================
-- 5. AUTO-UPDATE TRIGGER FOR UPDATED_AT
-- ============================================
CREATE OR REPLACE FUNCTION update_cached_leaderboard_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_cached_leaderboard_updated_at
    BEFORE UPDATE ON cached_leaderboard
    FOR EACH ROW
    EXECUTE FUNCTION update_cached_leaderboard_updated_at();

-- ============================================
-- 6. FUNCTION: Get Tunisia Time (UTC+1)
-- ============================================
CREATE OR REPLACE FUNCTION get_tunisia_time()
RETURNS TIMESTAMPTZ AS $$
BEGIN
    RETURN NOW() AT TIME ZONE 'Africa/Tunis';
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- ============================================
-- 7. FUNCTION: Get Period Key
-- ============================================
CREATE OR REPLACE FUNCTION get_period_key(period_type VARCHAR, ts TIMESTAMPTZ DEFAULT NOW())
RETURNS VARCHAR AS $$
DECLARE
    tunisia_ts TIMESTAMPTZ;
BEGIN
    tunisia_ts := ts AT TIME ZONE 'Africa/Tunis';

    CASE period_type
        WHEN 'daily' THEN
            RETURN TO_CHAR(tunisia_ts, 'YYYY-MM-DD');
        WHEN 'weekly' THEN
            -- ISO week number (Monday-based)
            RETURN TO_CHAR(tunisia_ts, 'IYYY') || '-W' || LPAD(TO_CHAR(tunisia_ts, 'IW'), 2, '0');
        WHEN 'monthly' THEN
            RETURN TO_CHAR(tunisia_ts, 'YYYY-MM');
        WHEN 'all_time' THEN
            RETURN 'all';
        ELSE
            RETURN 'unknown';
    END CASE;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- ============================================
-- 8. SEED DATA FOR TESTING
-- Ensure Hamza.Allani.JOB@gmail.com is in Top 5
-- ============================================
DO $$
DECLARE
    hamza_id BIGINT;
BEGIN
    -- Get Hamza's user ID
    SELECT id INTO hamza_id FROM users WHERE email = 'Hamza.Allani.JOB@gmail.com';

    IF hamza_id IS NOT NULL THEN
        -- Insert seed stars (5000 to ensure Top 5)
        INSERT INTO star_transactions (user_id, amount, source_type, metadata, created_at)
        VALUES (
            hamza_id,
            5000,
            'SEED_BONUS',
            '{"reason": "Initial seed data for testing", "seeded_at": "2026-01-21"}'::jsonb,
            NOW()
        )
        ON CONFLICT DO NOTHING;

        -- Update cached total
        UPDATE users SET total_stars_cached = 5000 WHERE id = hamza_id;

        RAISE NOTICE 'Seeded 5000 stars for Hamza.Allani.JOB@gmail.com (user_id: %)', hamza_id;
    ELSE
        RAISE NOTICE 'User Hamza.Allani.JOB@gmail.com not found - skipping seed data';
    END IF;
END $$;

-- ============================================
-- 9. SEED FAKE LEADERBOARD DATA (50 users)
-- Creates realistic leaderboard distribution
-- ============================================
DO $$
DECLARE
    user_rec RECORD;
    star_amount INTEGER;
    counter INTEGER := 0;
    today_key VARCHAR;
    week_key VARCHAR;
    month_key VARCHAR;
BEGIN
    today_key := get_period_key('daily');
    week_key := get_period_key('weekly');
    month_key := get_period_key('monthly');

    FOR user_rec IN
        SELECT id FROM users
        WHERE email != 'Hamza.Allani.JOB@gmail.com'
        ORDER BY RANDOM()
        LIMIT 50
    LOOP
        counter := counter + 1;

        -- Generate realistic star distribution (higher at top, lower toward bottom)
        star_amount := GREATEST(50, 4500 - (counter * 80) + FLOOR(RANDOM() * 200));

        -- Insert star transaction
        INSERT INTO star_transactions (user_id, amount, source_type, metadata, created_at)
        VALUES (
            user_rec.id,
            star_amount,
            'SEED_BONUS',
            jsonb_build_object('reason', 'Seed data', 'rank_seed', counter),
            NOW() - (counter || ' hours')::INTERVAL
        )
        ON CONFLICT DO NOTHING;

        -- Update cached total
        UPDATE users SET total_stars_cached = star_amount WHERE id = user_rec.id;

        -- Insert into cached leaderboard for all periods
        INSERT INTO cached_leaderboard (period_type, period_key, user_id, total_stars, rank)
        VALUES
            ('daily', today_key, user_rec.id, star_amount, counter),
            ('weekly', week_key, user_rec.id, star_amount, counter),
            ('monthly', month_key, user_rec.id, star_amount, counter),
            ('all_time', 'all', user_rec.id, star_amount, counter)
        ON CONFLICT (period_type, period_key, user_id) DO UPDATE
            SET total_stars = EXCLUDED.total_stars, rank = EXCLUDED.rank;
    END LOOP;

    RAISE NOTICE 'Seeded leaderboard data for % users', counter;
END $$;

-- ============================================
-- 10. COMMENTS FOR DOCUMENTATION
-- ============================================
COMMENT ON TABLE star_transactions IS 'Audit log of all star (XP) awards in the gamification system';
COMMENT ON TABLE cached_leaderboard IS 'Pre-computed leaderboard positions refreshed by background job';
COMMENT ON TABLE user_badges IS 'Badges awarded to top 3 performers (daily, weekly, monthly)';
COMMENT ON COLUMN users.privacy_mode IS 'When true, user appears as "Anonymous Student #X" in leaderboard';
COMMENT ON COLUMN users.total_stars_cached IS 'Cached total stars for fast header display (updated on each award)';
COMMENT ON COLUMN users.anonymous_number IS 'Unique number for anonymous display (e.g., "Anonymous Student #42")';
