-- 000013_student_profile_fields.down.sql
-- Rollback: Remove profile fields from students table

ALTER TABLE students DROP CONSTRAINT IF EXISTS chk_students_faculty;
ALTER TABLE students DROP CONSTRAINT IF EXISTS chk_students_status;

DROP INDEX IF EXISTS idx_students_faculty;
DROP INDEX IF EXISTS idx_students_status;
DROP INDEX IF EXISTS idx_students_promotion;

ALTER TABLE students
    DROP COLUMN IF EXISTS faculty,
    DROP COLUMN IF EXISTS student_status,
    DROP COLUMN IF EXISTS promotion,
    DROP COLUMN IF EXISTS specialty;
