-- Rollback: Remove source reference columns from answers table

DROP INDEX IF EXISTS idx_answers_source_chapter;
DROP INDEX IF EXISTS idx_answers_source_lesson;
ALTER TABLE answers DROP COLUMN IF EXISTS source_chapter_id;
ALTER TABLE answers DROP COLUMN IF EXISTS source_lesson_id;
