-- Rollback Course Progress Tracking

DROP TRIGGER IF EXISTS trigger_update_course_progress_timestamp ON course_progress;
DROP FUNCTION IF EXISTS update_course_progress_timestamp();

DROP INDEX IF EXISTS idx_course_progress_lessons;
DROP INDEX IF EXISTS idx_course_progress_course;
DROP INDEX IF EXISTS idx_course_progress_completed;
DROP INDEX IF EXISTS idx_course_progress_student;

DROP TABLE IF EXISTS course_progress;
