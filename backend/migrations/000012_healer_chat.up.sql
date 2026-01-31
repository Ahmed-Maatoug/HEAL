-- Healer AI Chat System
-- Migration: 000008_healer_chat.up.sql

-- Chat sessions table
CREATE TABLE healer_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    title VARCHAR(255), -- Auto-generated from first message
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    is_archived BOOLEAN NOT NULL DEFAULT FALSE
);

-- Chat messages table
CREATE TABLE healer_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES healer_sessions(id) ON DELETE CASCADE,
    role VARCHAR(20) NOT NULL CHECK (role IN ('user', 'assistant')),
    content TEXT NOT NULL,
    page_context JSONB, -- Stores context at time of message
    tokens_used INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_healer_sessions_student ON healer_sessions(student_id, updated_at DESC);
CREATE INDEX idx_healer_sessions_active ON healer_sessions(student_id) WHERE is_archived = FALSE;
CREATE INDEX idx_healer_messages_session ON healer_messages(session_id, created_at);

-- Trigger to auto-update updated_at on session
CREATE OR REPLACE FUNCTION update_healer_session_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE healer_sessions SET updated_at = NOW() WHERE id = NEW.session_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_healer_message_update_session
    AFTER INSERT ON healer_messages
    FOR EACH ROW
    EXECUTE FUNCTION update_healer_session_timestamp();

-- Comment for documentation
COMMENT ON TABLE healer_sessions IS 'Healer AI chat sessions per student';
COMMENT ON TABLE healer_messages IS 'Individual messages within Healer chat sessions';
COMMENT ON COLUMN healer_messages.page_context IS 'JSON containing page context at message time (pageType, courseId, etc.)';
