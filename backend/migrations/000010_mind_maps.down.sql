-- Rollback Migration: Mind Maps Feature

-- Drop triggers first
DROP TRIGGER IF EXISTS trigger_overlays_last_edited ON user_mind_map_overlays;
DROP TRIGGER IF EXISTS trigger_mind_maps_updated_at ON mind_maps;

-- Drop functions
DROP FUNCTION IF EXISTS update_overlay_last_edited();
DROP FUNCTION IF EXISTS update_mind_map_updated_at();

-- Drop tables (order matters due to foreign keys)
DROP TABLE IF EXISTS user_mind_map_favorites;
DROP TABLE IF EXISTS user_mind_map_overlays;
DROP TABLE IF EXISTS mind_maps;
