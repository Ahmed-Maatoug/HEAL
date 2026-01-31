-- Heal EdTech Platform - Admin Feedback Tables Migration
-- Version: 000016
-- Description: Tables for reviews, error reports, and university change requests

-- ============================================
-- REVIEWS (Student testimonials/feedback)
-- ============================================

CREATE TABLE reviews (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    reviewer_name VARCHAR(100) NOT NULL,
    reviewer_role VARCHAR(100), -- e.g., "MD Candidate", "3rd Year Resident"
    reviewer_institution VARCHAR(255),
    content TEXT NOT NULL,
    rating INTEGER CHECK (rating BETWEEN 1 AND 5),
    is_approved BOOLEAN DEFAULT FALSE,
    is_featured BOOLEAN DEFAULT FALSE,
    admin_notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_reviews_approved ON reviews(is_approved);
CREATE INDEX idx_reviews_featured ON reviews(is_featured);
CREATE INDEX idx_reviews_user ON reviews(user_id);

-- ============================================
-- ERROR REPORTS (QCM/Exam error signals)
-- ============================================

CREATE TABLE error_reports (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    question_id INTEGER REFERENCES questions(id) ON DELETE SET NULL,
    exam_id INTEGER REFERENCES exams(id) ON DELETE SET NULL,
    category VARCHAR(30) NOT NULL CHECK (category IN ('explanation', 'statement', 'duplicate', 'answers', 'other')),
    description TEXT,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'reviewing', 'resolved', 'rejected')),
    admin_notes TEXT,
    resolved_by INTEGER REFERENCES users(id),
    resolved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_error_reports_status ON error_reports(status);
CREATE INDEX idx_error_reports_category ON error_reports(category);
CREATE INDEX idx_error_reports_question ON error_reports(question_id);
CREATE INDEX idx_error_reports_user ON error_reports(user_id);

-- ============================================
-- UNIVERSITY CHANGE REQUESTS
-- ============================================

CREATE TABLE university_change_requests (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    student_id INTEGER REFERENCES students(id) ON DELETE CASCADE,
    current_university_id INTEGER REFERENCES universities(id),
    requested_university_id INTEGER REFERENCES universities(id),
    reason TEXT,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    admin_notes TEXT,
    processed_by INTEGER REFERENCES users(id),
    processed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_uni_change_requests_status ON university_change_requests(status);
CREATE INDEX idx_uni_change_requests_user ON university_change_requests(user_id);
