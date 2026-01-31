-- Rollback: Healer AI Chat System
-- Migration: 000008_healer_chat.down.sql

DROP TRIGGER IF EXISTS trigger_healer_message_update_session ON healer_messages;
DROP FUNCTION IF EXISTS update_healer_session_timestamp();
DROP TABLE IF EXISTS healer_messages;
DROP TABLE IF EXISTS healer_sessions;
