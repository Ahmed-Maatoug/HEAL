-- Course Progress Tracking Table
-- Tracks student progress through courses (lesson completion, overall completion percentage)
-- Performance: Indexes optimized for fast lookups and completion queries

CREATE TABLE IF NOT EXISTS course_progress (
    id BIGSERIAL PRIMARY KEY,
    student_id BIGINT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    course_id BIGINT NOT NULL,
    completed_lessons JSONB DEFAULT '[]'::jsonb NOT NULL,
    total_lessons INT NOT NULL DEFAULT 0,
    completion_percentage DECIMAL(5,2) DEFAULT 0.00 NOT NULL CHECK (completion_percentage >= 0 AND completion_percentage <= 100),
    is_completed BOOLEAN DEFAULT FALSE NOT NULL,
    first_completed_at TIMESTAMPTZ,
    last_updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,

    -- Ensure one progress record per student per course
    UNIQUE(student_id, course_id)
);

-- Performance Index: Fast lookups by student
CREATE INDEX idx_course_progress_student ON course_progress(student_id);

-- Performance Index: Fast completed course queries (partial index for efficiency)
CREATE INDEX idx_course_progress_completed
ON course_progress(student_id, is_completed)
WHERE is_completed = TRUE;

-- Performance Index: Fast course lookup
CREATE INDEX idx_course_progress_course ON course_progress(course_id);

-- Performance Index: JSONB containment for lesson lookup
CREATE INDEX idx_course_progress_lessons ON course_progress USING GIN (completed_lessons);

-- Trigger: Auto-update last_updated_at on changes
CREATE OR REPLACE FUNCTION update_course_progress_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.last_updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_course_progress_timestamp
BEFORE UPDATE ON course_progress
FOR EACH ROW
EXECUTE FUNCTION update_course_progress_timestamp();

-- Comment for documentation
COMMENT ON TABLE course_progress IS 'Tracks student progress through courses including lesson completion and overall percentage';
COMMENT ON COLUMN course_progress.completed_lessons IS 'JSONB array of completed lesson IDs for efficient storage and querying';
COMMENT ON COLUMN course_progress.is_completed IS 'True when completion_percentage reaches 100%';
COMMENT ON COLUMN course_progress.first_completed_at IS 'Timestamp of first 100% completion (used for celebration triggers)';
