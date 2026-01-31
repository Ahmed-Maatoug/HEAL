-- Rollback migration: Drop the session mode lookup index

DROP INDEX IF EXISTS idx_qcm_sessions_mode_lookup;
