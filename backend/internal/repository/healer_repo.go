package repository

import (
	"context"
	"fmt"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/neurovers/heal/backend/internal/domain"
)

// HealerRepository handles persistence for Healer AI chat sessions
type HealerRepository struct {
	db *pgxpool.Pool
}

// NewHealerRepository creates a new HealerRepository
func NewHealerRepository(db *pgxpool.Pool) *HealerRepository {
	return &HealerRepository{db: db}
}

// GetOrCreateSession gets the most recent active session or creates a new one
func (r *HealerRepository) GetOrCreateSession(ctx context.Context, studentID int64) (*domain.HealerSession, error) {
	// Try to get most recent non-archived session from last 24 hours
	session, err := r.GetRecentActiveSession(ctx, studentID)
	if err != nil && err != pgx.ErrNoRows {
		return nil, err
	}
	if session != nil {
		return session, nil
	}

	// Create new session
	return r.CreateSession(ctx, studentID)
}

// GetRecentActiveSession gets the most recent non-archived session within 24 hours
func (r *HealerRepository) GetRecentActiveSession(ctx context.Context, studentID int64) (*domain.HealerSession, error) {
	query := `
		SELECT id, student_id, title, created_at, updated_at, is_archived
		FROM healer_sessions
		WHERE student_id = $1
		  AND is_archived = FALSE
		  AND updated_at > NOW() - INTERVAL '24 hours'
		ORDER BY updated_at DESC
		LIMIT 1
	`

	var session domain.HealerSession
	err := r.db.QueryRow(ctx, query, studentID).Scan(
		&session.ID,
		&session.StudentID,
		&session.Title,
		&session.CreatedAt,
		&session.UpdatedAt,
		&session.IsArchived,
	)
	if err != nil {
		if err == pgx.ErrNoRows {
			return nil, nil
		}
		return nil, fmt.Errorf("failed to get recent session: %w", err)
	}

	return &session, nil
}

// CreateSession creates a new chat session
func (r *HealerRepository) CreateSession(ctx context.Context, studentID int64) (*domain.HealerSession, error) {
	query := `
		INSERT INTO healer_sessions (student_id)
		VALUES ($1)
		RETURNING id, student_id, title, created_at, updated_at, is_archived
	`

	var session domain.HealerSession
	err := r.db.QueryRow(ctx, query, studentID).Scan(
		&session.ID,
		&session.StudentID,
		&session.Title,
		&session.CreatedAt,
		&session.UpdatedAt,
		&session.IsArchived,
	)
	if err != nil {
		return nil, fmt.Errorf("failed to create session: %w", err)
	}

	return &session, nil
}

// GetSessionByID gets a session by ID
func (r *HealerRepository) GetSessionByID(ctx context.Context, sessionID string) (*domain.HealerSession, error) {
	query := `
		SELECT id, student_id, title, created_at, updated_at, is_archived
		FROM healer_sessions
		WHERE id = $1
	`

	var session domain.HealerSession
	err := r.db.QueryRow(ctx, query, sessionID).Scan(
		&session.ID,
		&session.StudentID,
		&session.Title,
		&session.CreatedAt,
		&session.UpdatedAt,
		&session.IsArchived,
	)
	if err != nil {
		if err == pgx.ErrNoRows {
			return nil, nil
		}
		return nil, fmt.Errorf("failed to get session: %w", err)
	}

	return &session, nil
}

// GetSessionsByStudentID gets all sessions for a student
func (r *HealerRepository) GetSessionsByStudentID(ctx context.Context, studentID int64, limit, offset int) ([]*domain.HealerSession, error) {
	query := `
		SELECT id, student_id, title, created_at, updated_at, is_archived
		FROM healer_sessions
		WHERE student_id = $1 AND is_archived = FALSE
		ORDER BY updated_at DESC
		LIMIT $2 OFFSET $3
	`

	rows, err := r.db.Query(ctx, query, studentID, limit, offset)
	if err != nil {
		return nil, fmt.Errorf("failed to get sessions: %w", err)
	}
	defer rows.Close()

	var sessions []*domain.HealerSession
	for rows.Next() {
		var session domain.HealerSession
		if err := rows.Scan(
			&session.ID,
			&session.StudentID,
			&session.Title,
			&session.CreatedAt,
			&session.UpdatedAt,
			&session.IsArchived,
		); err != nil {
			return nil, fmt.Errorf("failed to scan session: %w", err)
		}
		sessions = append(sessions, &session)
	}

	return sessions, nil
}

// UpdateSessionTitle updates the title of a session
func (r *HealerRepository) UpdateSessionTitle(ctx context.Context, sessionID string, title string) error {
	query := `UPDATE healer_sessions SET title = $1, updated_at = NOW() WHERE id = $2`
	_, err := r.db.Exec(ctx, query, title, sessionID)
	if err != nil {
		return fmt.Errorf("failed to update session title: %w", err)
	}
	return nil
}

// ArchiveSession archives a session
func (r *HealerRepository) ArchiveSession(ctx context.Context, sessionID string) error {
	query := `UPDATE healer_sessions SET is_archived = TRUE, updated_at = NOW() WHERE id = $1`
	_, err := r.db.Exec(ctx, query, sessionID)
	if err != nil {
		return fmt.Errorf("failed to archive session: %w", err)
	}
	return nil
}

// AddMessage adds a message to a session
func (r *HealerRepository) AddMessage(ctx context.Context, sessionID string, role string, content string, pageContext *domain.HealerContext, tokensUsed int) (*domain.HealerMessage, error) {
	var contextJSON []byte
	var err error
	if pageContext != nil {
		contextJSON, err = pageContext.ToJSON()
		if err != nil {
			return nil, fmt.Errorf("failed to serialize context: %w", err)
		}
	}

	query := `
		INSERT INTO healer_messages (session_id, role, content, page_context, tokens_used)
		VALUES ($1, $2, $3, $4, $5)
		RETURNING id, session_id, role, content, page_context, tokens_used, created_at
	`

	var msg domain.HealerMessage
	var contextBytes []byte
	err = r.db.QueryRow(ctx, query, sessionID, role, content, contextJSON, tokensUsed).Scan(
		&msg.ID,
		&msg.SessionID,
		&msg.Role,
		&msg.Content,
		&contextBytes,
		&msg.TokensUsed,
		&msg.CreatedAt,
	)
	if err != nil {
		return nil, fmt.Errorf("failed to add message: %w", err)
	}

	if contextBytes != nil {
		msg.PageContext, _ = domain.HealerContextFromJSON(contextBytes)
	}

	return &msg, nil
}

// GetMessagesBySessionID gets all messages for a session
func (r *HealerRepository) GetMessagesBySessionID(ctx context.Context, sessionID string) ([]*domain.HealerMessage, error) {
	query := `
		SELECT id, session_id, role, content, page_context, tokens_used, created_at
		FROM healer_messages
		WHERE session_id = $1
		ORDER BY created_at ASC
	`

	rows, err := r.db.Query(ctx, query, sessionID)
	if err != nil {
		return nil, fmt.Errorf("failed to get messages: %w", err)
	}
	defer rows.Close()

	var messages []*domain.HealerMessage
	for rows.Next() {
		var msg domain.HealerMessage
		var contextBytes []byte
		if err := rows.Scan(
			&msg.ID,
			&msg.SessionID,
			&msg.Role,
			&msg.Content,
			&contextBytes,
			&msg.TokensUsed,
			&msg.CreatedAt,
		); err != nil {
			return nil, fmt.Errorf("failed to scan message: %w", err)
		}
		if contextBytes != nil {
			msg.PageContext, _ = domain.HealerContextFromJSON(contextBytes)
		}
		messages = append(messages, &msg)
	}

	return messages, nil
}

// GetRecentMessages gets the most recent messages for context building
func (r *HealerRepository) GetRecentMessages(ctx context.Context, sessionID string, limit int) ([]*domain.HealerMessage, error) {
	query := `
		SELECT id, session_id, role, content, page_context, tokens_used, created_at
		FROM healer_messages
		WHERE session_id = $1
		ORDER BY created_at DESC
		LIMIT $2
	`

	rows, err := r.db.Query(ctx, query, sessionID, limit)
	if err != nil {
		return nil, fmt.Errorf("failed to get recent messages: %w", err)
	}
	defer rows.Close()

	var messages []*domain.HealerMessage
	for rows.Next() {
		var msg domain.HealerMessage
		var contextBytes []byte
		if err := rows.Scan(
			&msg.ID,
			&msg.SessionID,
			&msg.Role,
			&msg.Content,
			&contextBytes,
			&msg.TokensUsed,
			&msg.CreatedAt,
		); err != nil {
			return nil, fmt.Errorf("failed to scan message: %w", err)
		}
		if contextBytes != nil {
			msg.PageContext, _ = domain.HealerContextFromJSON(contextBytes)
		}
		messages = append(messages, &msg)
	}

	// Reverse to get chronological order
	for i, j := 0, len(messages)-1; i < j; i, j = i+1, j-1 {
		messages[i], messages[j] = messages[j], messages[i]
	}

	return messages, nil
}

// CleanupOldSessions archives sessions older than the specified duration
func (r *HealerRepository) CleanupOldSessions(ctx context.Context, olderThan time.Duration) (int64, error) {
	cutoff := time.Now().Add(-olderThan)
	query := `
		UPDATE healer_sessions
		SET is_archived = TRUE
		WHERE is_archived = FALSE AND updated_at < $1
	`

	result, err := r.db.Exec(ctx, query, cutoff)
	if err != nil {
		return 0, fmt.Errorf("failed to cleanup old sessions: %w", err)
	}

	return result.RowsAffected(), nil
}
