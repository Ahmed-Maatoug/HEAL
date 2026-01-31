-- Rollback migration 000005_qcm_progress

-- Drop triggers first
DROP TRIGGER IF EXISTS trigger_qcm_session_updated_at ON qcm_sessions;
DROP TRIGGER IF EXISTS trigger_qcm_progress_updated_at ON qcm_progress;

-- Drop functions
DROP FUNCTION IF EXISTS update_qcm_session_timestamp();
DROP FUNCTION IF EXISTS update_qcm_progress_timestamp();

-- Drop tables (cascades indexes)
DROP TABLE IF EXISTS qcm_sessions;
DROP TABLE IF EXISTS qcm_progress;
