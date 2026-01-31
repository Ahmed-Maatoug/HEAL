-- Highlights table for storing user text highlights in courses
CREATE TABLE IF NOT EXISTS highlights (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,

    -- Course context (for routing and filtering)
    certification_slug VARCHAR(100) NOT NULL,
    objective_slug VARCHAR(100) NOT NULL,
    course_id VARCHAR(100), -- Optional: from CourseMetadata

    -- Highlight position and content
    section_id VARCHAR(100) NOT NULL,
    text TEXT NOT NULL,
    start_offset INTEGER NOT NULL,
    end_offset INTEGER NOT NULL,

    -- Styling
    color VARCHAR(20) NOT NULL CHECK (color IN ('yellow', 'green', 'cyan', 'pink', 'orange')),

    -- Optional note
    note TEXT,

    -- Timestamps
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    -- Unique constraint to prevent duplicate highlights at same position
    CONSTRAINT highlights_unique_position UNIQUE (user_id, certification_slug, objective_slug, section_id, start_offset, end_offset)
);

-- Indexes for efficient queries
CREATE INDEX IF NOT EXISTS idx_highlights_user_course ON highlights(user_id, certification_slug, objective_slug);
CREATE INDEX IF NOT EXISTS idx_highlights_created_at ON highlights(created_at DESC);

-- Annotations table (for highlight notes)
CREATE TABLE IF NOT EXISTS highlight_annotations (
    id SERIAL PRIMARY KEY,
    highlight_id INTEGER NOT NULL REFERENCES highlights(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Flashcards linked to highlights
CREATE TABLE IF NOT EXISTS highlight_flashcards (
    id SERIAL PRIMARY KEY,
    highlight_id INTEGER NOT NULL REFERENCES highlights(id) ON DELETE CASCADE,
    front TEXT NOT NULL,
    back TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Notebook entries linked to highlights
CREATE TABLE IF NOT EXISTS highlight_notebook_entries (
    id SERIAL PRIMARY KEY,
    highlight_id INTEGER NOT NULL REFERENCES highlights(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
