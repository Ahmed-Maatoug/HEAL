-- 000013_student_profile_fields.up.sql
-- Description: Add profile fields to students table for faculty, status, promotion, and specialty

-- Add new profile columns to students table
ALTER TABLE students
    ADD COLUMN IF NOT EXISTS faculty VARCHAR(50),
    ADD COLUMN IF NOT EXISTS student_status VARCHAR(30),
    ADD COLUMN IF NOT EXISTS promotion VARCHAR(20),
    ADD COLUMN IF NOT EXISTS specialty VARCHAR(150);

-- Create indexes for filtering/searching
CREATE INDEX IF NOT EXISTS idx_students_faculty ON students(faculty) WHERE faculty IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_students_status ON students(student_status) WHERE student_status IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_students_promotion ON students(promotion) WHERE promotion IS NOT NULL;

-- Add check constraint for valid faculty values
ALTER TABLE students ADD CONSTRAINT chk_students_faculty
    CHECK (faculty IS NULL OR faculty IN ('FM_TUNIS', 'FM_MONASTIR', 'FM_SOUSSE', 'FM_SFAX'));

-- Add check constraint for valid status values
ALTER TABLE students ADD CONSTRAINT chk_students_status
    CHECK (student_status IS NULL OR student_status IN ('OTHER', 'RESIDENT', 'DOCTOR', 'EXTERN', 'GENERALIST', 'GAP_YEAR'));

-- Comments for documentation
COMMENT ON COLUMN students.faculty IS 'Medical faculty: FM_TUNIS, FM_MONASTIR, FM_SOUSSE, FM_SFAX';
COMMENT ON COLUMN students.student_status IS 'Current status: OTHER, RESIDENT, DOCTOR, EXTERN, GENERALIST, GAP_YEAR';
COMMENT ON COLUMN students.promotion IS 'Graduation year range, e.g., 2020-2026';
COMMENT ON COLUMN students.specialty IS 'Medical specialty from the predefined list (52 options)';
