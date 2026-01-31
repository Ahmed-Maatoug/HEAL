-- Heal EdTech Platform - Initial Schema Migration
-- Version: 000001
-- Description: Complete database schema for Heal platform

-- ============================================
-- USERS & AUTHENTICATION
-- ============================================

CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255),
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone_number VARCHAR(20),
    profile_picture_url TEXT,
    role VARCHAR(20) DEFAULT 'STUDENT' CHECK (role IN ('STUDENT', 'INSTRUCTOR', 'ADMIN')),
    status VARCHAR(20) DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE', 'SUSPENDED')),
    email_verified BOOLEAN DEFAULT FALSE,
    email_verified_at TIMESTAMPTZ,
    onboarding_completed_at TIMESTAMPTZ,
    last_login_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE social_accounts (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    provider VARCHAR(20) NOT NULL CHECK (provider IN ('google', 'facebook')),
    provider_user_id VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    access_token TEXT,
    refresh_token TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(provider, provider_user_id)
);

CREATE TABLE refresh_tokens (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    token_hash VARCHAR(255) NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    revoked_at TIMESTAMPTZ
);

CREATE TABLE password_resets (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    token_hash VARCHAR(255) NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    used_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE universities (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    code VARCHAR(50) UNIQUE NOT NULL,
    city VARCHAR(100),
    country VARCHAR(100) DEFAULT 'Tunisia',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE students (
    id SERIAL PRIMARY KEY,
    user_id INTEGER UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    university_id INTEGER REFERENCES universities(id),
    year_of_study VARCHAR(20),
    class_level VARCHAR(20),
    learning_streak INTEGER DEFAULT 0,
    last_streak_date DATE,
    total_study_time_minutes INTEGER DEFAULT 0,
    last_activity_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- CONTENT: COURSES
-- ============================================

CREATE TABLE specialties (
    id SERIAL PRIMARY KEY,
    code VARCHAR(50) UNIQUE NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) DEFAULT 0,
    duration_weeks INTEGER DEFAULT 0,
    level VARCHAR(20),
    target_audience TEXT,
    status VARCHAR(20) DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'DRAFT', 'ARCHIVED')),
    thumbnail_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE modules (
    id SERIAL PRIMARY KEY,
    specialty_id INTEGER REFERENCES specialties(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    sequence INTEGER NOT NULL,
    estimated_hours DECIMAL(4,1) DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE chapters (
    id SERIAL PRIMARY KEY,
    module_id INTEGER REFERENCES modules(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    sequence INTEGER NOT NULL,
    estimated_hours DECIMAL(4,1) DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE lessons (
    id SERIAL PRIMARY KEY,
    chapter_id INTEGER REFERENCES chapters(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    sequence INTEGER NOT NULL,
    media_type VARCHAR(20) CHECK (media_type IN ('PDF', 'VIDEO', 'AUDIO', 'TEXT', 'INTERACTIVE')),
    resource_url TEXT,
    duration_minutes INTEGER DEFAULT 0,
    is_mandatory BOOLEAN DEFAULT TRUE,
    content_json JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- ASSESSMENTS
-- ============================================

CREATE TABLE exams (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    specialty_id INTEGER REFERENCES specialties(id),
    module_id INTEGER REFERENCES modules(id),
    exam_type VARCHAR(30) NOT NULL CHECK (exam_type IN (
        'QUIZ', 'MODULE_EXAM', 'CHAPTER_EXAM', 'OBJECTIVE_SERIES',
        'CERTIFICATION_SERIES', 'MOCK_EXAM', 'FINAL_EXAM', 'PRACTICE_EXAM'
    )),
    time_limit_minutes INTEGER,
    max_score INTEGER DEFAULT 100,
    passing_score INTEGER DEFAULT 50,
    status VARCHAR(20) DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'DRAFT', 'ARCHIVED')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE questions (
    id SERIAL PRIMARY KEY,
    exam_id INTEGER REFERENCES exams(id) ON DELETE CASCADE,
    question_text TEXT NOT NULL,
    question_type VARCHAR(20) NOT NULL CHECK (question_type IN ('SINGLE_CHOICE', 'MULTIPLE_CHOICE', 'TRUE_FALSE')),
    difficulty VARCHAR(10) DEFAULT 'MEDIUM' CHECK (difficulty IN ('EASY', 'MEDIUM', 'HARD')),
    points INTEGER DEFAULT 1,
    sequence INTEGER NOT NULL,
    lesson_id INTEGER REFERENCES lessons(id),
    metadata JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE answers (
    id SERIAL PRIMARY KEY,
    question_id INTEGER REFERENCES questions(id) ON DELETE CASCADE,
    answer_text TEXT NOT NULL,
    is_correct BOOLEAN DEFAULT FALSE,
    sequence INTEGER NOT NULL,
    explanation TEXT
);

CREATE TABLE exam_submissions (
    id SERIAL PRIMARY KEY,
    exam_id INTEGER REFERENCES exams(id),
    student_id INTEGER REFERENCES students(id),
    attempt_number INTEGER DEFAULT 1,
    score DECIMAL(5,2),
    max_score DECIMAL(5,2),
    passed BOOLEAN,
    time_spent_seconds INTEGER,
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE submission_answers (
    id SERIAL PRIMARY KEY,
    submission_id INTEGER REFERENCES exam_submissions(id) ON DELETE CASCADE,
    question_id INTEGER REFERENCES questions(id),
    selected_answer_ids INTEGER[],
    is_correct BOOLEAN,
    points_earned DECIMAL(4,2),
    time_spent_seconds INTEGER
);

CREATE TABLE question_history (
    id SERIAL PRIMARY KEY,
    student_id INTEGER REFERENCES students(id),
    question_id INTEGER REFERENCES questions(id),
    is_correct BOOLEAN,
    is_marked BOOLEAN DEFAULT FALSE,
    is_omitted BOOLEAN DEFAULT FALSE,
    attempt_count INTEGER DEFAULT 1,
    user_note TEXT,
    last_attempt_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(student_id, question_id)
);

-- ============================================
-- CERTIFICATION SERIES
-- ============================================

CREATE TABLE certification_days (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    name_fr VARCHAR(100) NOT NULL,
    description TEXT,
    sequence INTEGER NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE certification_specialties (
    id SERIAL PRIMARY KEY,
    day_id INTEGER REFERENCES certification_days(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    icon_url TEXT,
    sequence INTEGER NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE certification_series (
    id SERIAL PRIMARY KEY,
    certification_specialty_id INTEGER REFERENCES certification_specialties(id),
    exam_id INTEGER REFERENCES exams(id),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(100) NOT NULL,
    description TEXT,
    estimated_time_minutes INTEGER,
    difficulty VARCHAR(10) CHECK (difficulty IN ('EASY', 'MEDIUM', 'HARD')),
    sequence INTEGER NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- FLASHCARDS
-- ============================================

CREATE TABLE flashcard_decks (
    id SERIAL PRIMARY KEY,
    owner_student_id INTEGER REFERENCES students(id),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    specialty_id INTEGER REFERENCES specialties(id),
    module_id INTEGER REFERENCES modules(id),
    difficulty VARCHAR(10) DEFAULT 'MEDIUM' CHECK (difficulty IN ('EASY', 'MEDIUM', 'HARD')),
    target_class_levels VARCHAR(20)[],
    is_public BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE flashcards (
    id SERIAL PRIMARY KEY,
    deck_id INTEGER REFERENCES flashcard_decks(id) ON DELETE CASCADE,
    front_content TEXT NOT NULL,
    back_content TEXT NOT NULL,
    hint TEXT,
    sequence INTEGER NOT NULL,
    ease_factor DECIMAL(3,2) DEFAULT 2.5,
    interval_days INTEGER DEFAULT 0,
    repetitions INTEGER DEFAULT 0,
    next_review_at TIMESTAMPTZ,
    review_count INTEGER DEFAULT 0,
    correct_count INTEGER DEFAULT 0,
    is_mastered BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE flashcard_reviews (
    id SERIAL PRIMARY KEY,
    flashcard_id INTEGER REFERENCES flashcards(id) ON DELETE CASCADE,
    student_id INTEGER REFERENCES students(id),
    quality INTEGER CHECK (quality BETWEEN 1 AND 3),
    reviewed_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE flashcard_settings (
    user_id INTEGER PRIMARY KEY REFERENCES users(id),
    again_interval_minutes INTEGER DEFAULT 1,
    hard_interval_minutes INTEGER DEFAULT 10,
    got_it_interval_minutes INTEGER DEFAULT 1440,
    enable_adaptive_intervals BOOLEAN DEFAULT TRUE,
    mastery_threshold INTEGER DEFAULT 5,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- NOTES
-- ============================================

CREATE TABLE notes (
    id SERIAL PRIMARY KEY,
    owner_student_id INTEGER REFERENCES students(id),
    title VARCHAR(255) NOT NULL,
    content TEXT,
    color VARCHAR(20) DEFAULT '#ffffff',
    tags TEXT[],
    is_pinned BOOLEAN DEFAULT FALSE,
    is_favorite BOOLEAN DEFAULT FALSE,
    specialty_id INTEGER REFERENCES specialties(id),
    module_id INTEGER REFERENCES modules(id),
    chapter_id INTEGER REFERENCES chapters(id),
    lesson_id INTEGER REFERENCES lessons(id),
    source_reference TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- SUBSCRIPTIONS & PAYMENTS
-- ============================================

CREATE TABLE subscription_plans (
    id SERIAL PRIMARY KEY,
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    price_tnd DECIMAL(10,2) NOT NULL,
    duration_days INTEGER NOT NULL,
    features JSONB,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE subscriptions (
    id SERIAL PRIMARY KEY,
    student_id INTEGER REFERENCES students(id),
    plan_id INTEGER REFERENCES subscription_plans(id),
    status VARCHAR(20) DEFAULT 'PENDING' CHECK (status IN ('ACTIVE', 'EXPIRED', 'CANCELLED', 'PENDING')),
    started_at TIMESTAMPTZ,
    expires_at TIMESTAMPTZ,
    auto_renew BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE payments (
    id SERIAL PRIMARY KEY,
    student_id INTEGER REFERENCES students(id),
    subscription_id INTEGER REFERENCES subscriptions(id),
    gateway VARCHAR(20) NOT NULL CHECK (gateway IN ('CLICTOPAY', 'KONNECT', 'FLOUSI')),
    gateway_transaction_id VARCHAR(255),
    amount_tnd DECIMAL(10,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'TND',
    status VARCHAR(20) DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'COMPLETED', 'FAILED', 'REFUNDED')),
    payment_method VARCHAR(50),
    metadata JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    completed_at TIMESTAMPTZ
);

CREATE TABLE coupons (
    id SERIAL PRIMARY KEY,
    code VARCHAR(50) UNIQUE NOT NULL,
    discount_type VARCHAR(20) NOT NULL CHECK (discount_type IN ('PERCENTAGE', 'FIXED')),
    discount_value DECIMAL(10,2) NOT NULL,
    max_uses INTEGER,
    used_count INTEGER DEFAULT 0,
    valid_from TIMESTAMPTZ,
    valid_until TIMESTAMPTZ,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE coupon_usages (
    id SERIAL PRIMARY KEY,
    coupon_id INTEGER REFERENCES coupons(id),
    student_id INTEGER REFERENCES students(id),
    payment_id INTEGER REFERENCES payments(id),
    used_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- NOTIFICATIONS
-- ============================================

CREATE TABLE notifications (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(30) NOT NULL CHECK (type IN (
        'WELCOME', 'ACCOUNT_LINKED', 'EXAM_REMINDER', 'GRADE_UPDATE',
        'PAYMENT_SUCCESS', 'SUBSCRIPTION_EXPIRY', 'SUBSCRIPTION_UPDATED',
        'SYSTEM_ANNOUNCEMENT', 'INFO', 'COURSE_COMPLETED',
        'PASSWORD_UPDATED', 'PROFILE_UPDATED', 'WARNING', 'ERROR'
    )),
    is_read BOOLEAN DEFAULT FALSE,
    priority VARCHAR(10) DEFAULT 'MEDIUM' CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH', 'URGENT')),
    action_url TEXT,
    metadata JSONB,
    sent_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- STUDY PLANNER
-- ============================================

CREATE TABLE study_plans (
    id SERIAL PRIMARY KEY,
    student_id INTEGER REFERENCES students(id),
    name VARCHAR(255) NOT NULL,
    exam_date DATE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE study_tasks (
    id SERIAL PRIMARY KEY,
    plan_id INTEGER REFERENCES study_plans(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    task_type VARCHAR(30) NOT NULL CHECK (task_type IN (
        'TUTORIAL', 'REVIEW_FLASHCARDS', 'PRACTICE_QUESTIONS', 'MOCK_EXAM', 'REVISION'
    )),
    linked_module_id INTEGER REFERENCES modules(id),
    linked_deck_id INTEGER REFERENCES flashcard_decks(id),
    linked_exam_id INTEGER REFERENCES exams(id),
    due_date DATE,
    time_estimate_minutes INTEGER,
    completed BOOLEAN DEFAULT FALSE,
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- USER PROGRESS TRACKING
-- ============================================

CREATE TABLE lesson_progress (
    id SERIAL PRIMARY KEY,
    student_id INTEGER REFERENCES students(id),
    lesson_id INTEGER REFERENCES lessons(id),
    status VARCHAR(20) DEFAULT 'NOT_STARTED' CHECK (status IN ('NOT_STARTED', 'IN_PROGRESS', 'COMPLETED')),
    time_spent_minutes INTEGER DEFAULT 0,
    last_accessed_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    UNIQUE(student_id, lesson_id)
);

CREATE TABLE user_activity_log (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    activity_type VARCHAR(50) NOT NULL,
    title VARCHAR(255),
    description TEXT,
    metadata JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_students_user ON students(user_id);
CREATE INDEX idx_refresh_tokens_user ON refresh_tokens(user_id);
CREATE INDEX idx_refresh_tokens_expires ON refresh_tokens(expires_at);
CREATE INDEX idx_modules_specialty ON modules(specialty_id);
CREATE INDEX idx_chapters_module ON chapters(module_id);
CREATE INDEX idx_lessons_chapter ON lessons(chapter_id);
CREATE INDEX idx_questions_exam ON questions(exam_id);
CREATE INDEX idx_answers_question ON answers(question_id);
CREATE INDEX idx_submissions_student ON exam_submissions(student_id);
CREATE INDEX idx_submissions_exam ON exam_submissions(exam_id);
CREATE INDEX idx_question_history_student ON question_history(student_id);
CREATE INDEX idx_question_history_marked ON question_history(student_id, is_marked) WHERE is_marked = TRUE;
CREATE INDEX idx_certif_specialties_day ON certification_specialties(day_id);
CREATE INDEX idx_certif_series_specialty ON certification_series(certification_specialty_id);
CREATE INDEX idx_flashcard_decks_owner ON flashcard_decks(owner_student_id);
CREATE INDEX idx_flashcards_deck ON flashcards(deck_id);
CREATE INDEX idx_flashcards_due ON flashcards(next_review_at) WHERE next_review_at IS NOT NULL;
CREATE INDEX idx_notes_student ON notes(owner_student_id);
CREATE INDEX idx_notes_tags ON notes USING GIN(tags);
CREATE INDEX idx_subscriptions_student ON subscriptions(student_id);
CREATE INDEX idx_subscriptions_status ON subscriptions(status) WHERE status = 'ACTIVE';
CREATE INDEX idx_payments_student ON payments(student_id);
CREATE INDEX idx_notifications_user_unread ON notifications(user_id, is_read) WHERE is_read = FALSE;
CREATE INDEX idx_study_plans_student ON study_plans(student_id);
CREATE INDEX idx_study_tasks_plan ON study_tasks(plan_id);
CREATE INDEX idx_lesson_progress_student ON lesson_progress(student_id);
CREATE INDEX idx_activity_log_user ON user_activity_log(user_id);

-- ============================================
-- SEED DATA: Universities
-- ============================================

INSERT INTO universities (name, code, city) VALUES
    ('Faculté de Médecine de Tunis', 'FMT', 'Tunis'),
    ('Faculté de Médecine de Sousse', 'FMS', 'Sousse'),
    ('Faculté de Médecine de Sfax', 'FMSF', 'Sfax'),
    ('Faculté de Médecine de Monastir', 'FMM', 'Monastir');

-- ============================================
-- SEED DATA: Subscription Plans
-- ============================================

INSERT INTO subscription_plans (code, name, description, price_tnd, duration_days, features, is_active) VALUES
    ('FREE', 'Gratuit', 'Accès de base à la plateforme', 0, 365,
     '["Accès limité aux cours", "50 questions/mois", "Flashcards de base"]'::jsonb, true),
    ('PREMIUM', 'Premium', 'Accès complet à toutes les fonctionnalités', 29.99, 30,
     '["Accès illimité aux cours", "Questions illimitées", "Flashcards avancées", "Analyses détaillées", "AI Chat", "Planificateur d''études"]'::jsonb, true),
    ('PREMIUM_YEARLY', 'Premium Annuel', 'Meilleure valeur - Économisez 40%', 199.99, 365,
     '["Tout le Premium", "Économie de 40%", "Support prioritaire"]'::jsonb, true);

-- ============================================
-- SEED DATA: Certification Days
-- ============================================

INSERT INTO certification_days (name, name_fr, description, sequence) VALUES
    ('Day 1', 'Jour 1', 'Premier jour des épreuves', 1),
    ('Day 2', 'Jour 2', 'Deuxième jour des épreuves', 2);
