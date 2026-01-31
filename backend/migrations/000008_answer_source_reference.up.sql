-- Migration: Add source reference columns to answers table
-- This allows each QCM answer option to reference a source lesson/chapter for course navigation

-- Add source_lesson_id column (links to lessons table)
ALTER TABLE answers
ADD COLUMN IF NOT EXISTS source_lesson_id INTEGER REFERENCES lessons(id) ON DELETE SET NULL;

-- Add source_chapter_id column (links to chapters table)
ALTER TABLE answers
ADD COLUMN IF NOT EXISTS source_chapter_id INTEGER REFERENCES chapters(id) ON DELETE SET NULL;

-- Create partial indexes for efficient lookup (only index non-null values)
CREATE INDEX IF NOT EXISTS idx_answers_source_lesson
ON answers(source_lesson_id)
WHERE source_lesson_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_answers_source_chapter
ON answers(source_chapter_id)
WHERE source_chapter_id IS NOT NULL;

-- Add comments for documentation
COMMENT ON COLUMN answers.source_lesson_id IS 'Reference to the lesson that explains/justifies this answer option';
COMMENT ON COLUMN answers.source_chapter_id IS 'Reference to the chapter that explains/justifies this answer option';
