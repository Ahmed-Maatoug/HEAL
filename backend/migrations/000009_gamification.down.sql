-- ============================================
-- HEAL RANK GAMIFICATION ENGINE
-- Rollback Migration: 000009_gamification
-- ============================================

-- Drop triggers
DROP TRIGGER IF EXISTS trigger_cached_leaderboard_updated_at ON cached_leaderboard;
DROP FUNCTION IF EXISTS update_cached_leaderboard_updated_at();

-- Drop helper functions
DROP FUNCTION IF EXISTS get_period_key(VARCHAR, TIMESTAMPTZ);
DROP FUNCTION IF EXISTS get_tunisia_time();

-- Drop indexes
DROP INDEX IF EXISTS idx_star_tx_user_created;
DROP INDEX IF EXISTS idx_star_tx_created;
DROP INDEX IF EXISTS idx_star_tx_recent;
DROP INDEX IF EXISTS idx_leaderboard_period_rank;
DROP INDEX IF EXISTS idx_leaderboard_user;
DROP INDEX IF EXISTS idx_badges_user;
DROP INDEX IF EXISTS idx_badges_awarded;
DROP INDEX IF EXISTS idx_badges_type_period;

-- Drop tables
DROP TABLE IF EXISTS user_badges;
DROP TABLE IF EXISTS cached_leaderboard;
DROP TABLE IF EXISTS star_transactions;

-- Remove columns from users table
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_anonymous_number_unique;
ALTER TABLE users DROP COLUMN IF EXISTS privacy_mode;
ALTER TABLE users DROP COLUMN IF EXISTS total_stars_cached;
ALTER TABLE users DROP COLUMN IF EXISTS anonymous_number;

-- Drop sequence
DROP SEQUENCE IF EXISTS anonymous_number_seq;
