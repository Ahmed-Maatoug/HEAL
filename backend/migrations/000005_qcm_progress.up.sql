-- ============================================
-- QCM PROGRESS TRACKING SYSTEM
-- Migration: 000005_qcm_progress
-- ============================================

-- Unified progress tracking table for all QCM types
-- Uses discriminator pattern for type-specific fields
CREATE TABLE qcm_progress (
    id SERIAL PRIMARY KEY,
    student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,

    -- Progress type discriminator
    progress_type VARCHAR(30) NOT NULL CHECK (progress_type IN (
        'CERTIFICATION_SERIES',
        'OBJECTIVE_SERIES',
        'EXAM'
    )),

    -- Type-specific foreign keys (one set populated based on progress_type)
    certification_series_id INTEGER REFERENCES certification_series(id) ON DELETE CASCADE,
    module_id INTEGER REFERENCES modules(id) ON DELETE CASCADE,
    exam_id INTEGER REFERENCES exams(id) ON DELETE CASCADE,

    -- Context identifiers for filtering
    faculty VARCHAR(20),
    year VARCHAR(4),
    exam_day VARCHAR(10),

    -- Progress metrics
    total_questions INTEGER NOT NULL DEFAULT 0,
    correct_answers INTEGER NOT NULL DEFAULT 0,
    incorrect_answers INTEGER NOT NULL DEFAULT 0,
    completion_percentage DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    best_score DECIMAL(5,2),
    latest_score DECIMAL(5,2),
    attempt_count INTEGER NOT NULL DEFAULT 0,

    -- Status
    is_completed BOOLEAN NOT NULL DEFAULT FALSE,
    first_completed_at TIMESTAMPTZ,
    last_attempt_at TIMESTAMPTZ,

    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Unique constraints per progress type (partial unique indexes)
CREATE UNIQUE INDEX idx_unique_cert_series_progress
    ON qcm_progress(student_id, certification_series_id)
    WHERE progress_type = 'CERTIFICATION_SERIES' AND certification_series_id IS NOT NULL;

CREATE UNIQUE INDEX idx_unique_objective_progress
    ON qcm_progress(student_id, module_id, faculty, year)
    WHERE progress_type = 'OBJECTIVE_SERIES' AND module_id IS NOT NULL;

CREATE UNIQUE INDEX idx_unique_exam_progress
    ON qcm_progress(student_id, exam_day, faculty, year)
    WHERE progress_type = 'EXAM' AND exam_day IS NOT NULL;

-- Performance indexes for common queries
CREATE INDEX idx_qcm_progress_student ON qcm_progress(student_id);
CREATE INDEX idx_qcm_progress_type ON qcm_progress(progress_type);
CREATE INDEX idx_qcm_progress_cert_series ON qcm_progress(certification_series_id)
    WHERE certification_series_id IS NOT NULL;
CREATE INDEX idx_qcm_progress_objective ON qcm_progress(module_id, faculty, year)
    WHERE module_id IS NOT NULL;
CREATE INDEX idx_qcm_progress_exam ON qcm_progress(exam_day, faculty, year)
    WHERE exam_day IS NOT NULL;
CREATE INDEX idx_qcm_progress_completed ON qcm_progress(student_id, is_completed)
    WHERE is_completed = TRUE;

-- ============================================
-- SESSION PERSISTENCE TABLE
-- Replaces in-memory/localStorage session storage
-- ============================================

CREATE TABLE qcm_sessions (
    id SERIAL PRIMARY KEY,
    session_id VARCHAR(100) UNIQUE NOT NULL,
    student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,

    -- Session type (matches progress_type)
    exam_type VARCHAR(30) NOT NULL CHECK (exam_type IN (
        'CERTIFICATION_SERIES', 'OBJECTIVE_SERIES', 'EXAM'
    )),

    -- Type-specific references
    exam_id INTEGER REFERENCES exams(id) ON DELETE SET NULL,
    series_id INTEGER REFERENCES certification_series(id) ON DELETE SET NULL,

    -- Context for objective/exam types
    module_id INTEGER REFERENCES modules(id) ON DELETE SET NULL,
    faculty VARCHAR(20),
    year VARCHAR(4),
    exam_day VARCHAR(10),

    -- Session configuration
    mode VARCHAR(20) NOT NULL DEFAULT 'standard' CHECK (mode IN ('standard', 'timed')),
    status VARCHAR(20) NOT NULL DEFAULT 'IN_PROGRESS' CHECK (status IN (
        'IN_PROGRESS', 'COMPLETED', 'ABANDONED'
    )),

    -- Progress data
    time_limit_minutes INTEGER,
    elapsed_seconds INTEGER NOT NULL DEFAULT 0,
    current_question_index INTEGER NOT NULL DEFAULT 0,
    total_questions INTEGER NOT NULL,

    -- JSONB fields for flexible storage
    answers JSONB NOT NULL DEFAULT '{}',
    bookmarks JSONB NOT NULL DEFAULT '[]',
    notes JSONB NOT NULL DEFAULT '{}',

    -- Timestamps
    started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMPTZ,
    last_updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Performance indexes for session queries
CREATE INDEX idx_sessions_student ON qcm_sessions(student_id);
CREATE INDEX idx_sessions_student_active ON qcm_sessions(student_id, status)
    WHERE status = 'IN_PROGRESS';
CREATE INDEX idx_sessions_exam_type ON qcm_sessions(exam_type);
CREATE INDEX idx_sessions_lookup ON qcm_sessions(student_id, exam_type, exam_id, series_id)
    WHERE status = 'IN_PROGRESS';

-- Trigger to auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_qcm_progress_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_qcm_progress_updated_at
    BEFORE UPDATE ON qcm_progress
    FOR EACH ROW
    EXECUTE FUNCTION update_qcm_progress_timestamp();

CREATE OR REPLACE FUNCTION update_qcm_session_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.last_updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_qcm_session_updated_at
    BEFORE UPDATE ON qcm_sessions
    FOR EACH ROW
    EXECUTE FUNCTION update_qcm_session_timestamp();
