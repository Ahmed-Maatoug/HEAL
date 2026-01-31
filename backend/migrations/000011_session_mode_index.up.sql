-- Migration: Add composite index for efficient mode-specific session queries
-- This index dramatically improves query performance for fetching active sessions by mode

CREATE INDEX IF NOT EXISTS idx_qcm_sessions_mode_lookup ON qcm_sessions (
    student_id,
    exam_type,
    mode,
    status
)
WHERE status = 'IN_PROGRESS';

-- Add comment for documentation
COMMENT ON INDEX idx_qcm_sessions_mode_lookup IS 'Partial index for efficient mode-specific active session lookups. Supports queries filtering by student_id, exam_type, mode, and status=IN_PROGRESS';
