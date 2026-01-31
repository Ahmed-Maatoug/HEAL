package repository

import (
	"context"
	"fmt"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
)

type HealerRepository struct {
	db *pgxpool.Pool
}

func NewHealerRepository(db *pgxpool.Pool) *HealerRepository {
	return &HealerRepository{db: db}
}

type HealerStats struct {
	TotalSessions            int64   `json:"totalSessions"`
	TotalMessages            int64   `json:"totalMessages"`
	TotalTokensUsed          int64   `json:"totalTokensUsed"`
	AverageMessagesPerSession float64 `json:"averageMessagesPerSession"`
	ActiveUsersCount         int64   `json:"activeUsersCount"`
	AvgTokensPerSession      float64 `json:"avgTokensPerSession"`
}

type HealerUserTokenStats struct {
	UserID             int64     `json:"userId"`
	UserName           string    `json:"userName"`
	Email              string    `json:"email"`
	SessionCount       int64     `json:"sessionCount"`
	TotalTokensUsed    int64     `json:"totalTokensUsed"`
	AvgTokensPerSession float64   `json:"avgTokensPerSession"`
	LastActivity       time.Time `json:"lastActivity"`
}

type HealerSession struct {
	ID            int64     `json:"id"`
	StudentID     int64     `json:"studentId"`
	StudentName   string    `json:"studentName"`
	StudentEmail  string    `json:"studentEmail"`
	Title         string    `json:"title"`
	Context       *string   `json:"context,omitempty"`
	MessagesCount int       `json:"messagesCount"`
	TokensUsed    int64     `json:"tokensUsed"`
	CreatedAt     time.Time `json:"createdAt"`
	UpdatedAt     time.Time `json:"updatedAt"`
}

type HealerMessage struct {
	ID         int64     `json:"id"`
	SessionID  int64     `json:"sessionId"`
	Role       string    `json:"role"`
	Content    string    `json:"content"`
	TokensUsed *int64    `json:"tokensUsed,omitempty"`
	CreatedAt  time.Time `json:"createdAt"`
}

type HealerUserFilter struct {
	Page     int
	PageSize int
}

type PaginatedHealerUserStats struct {
	Items      []HealerUserTokenStats `json:"items"`
	TotalCount int64                  `json:"totalCount"`
	Page       int                    `json:"page"`
	PageSize   int                    `json:"pageSize"`
	TotalPages int                    `json:"totalPages"`
}

func (r *HealerRepository) GetStats(ctx context.Context) (*HealerStats, error) {
	stats := &HealerStats{}

	// Total sessions
	err := r.db.QueryRow(ctx, `SELECT COUNT(*) FROM healer_sessions`).Scan(&stats.TotalSessions)
	if err != nil {
		return nil, fmt.Errorf("count sessions: %w", err)
	}

	// Total messages
	err = r.db.QueryRow(ctx, `SELECT COUNT(*) FROM healer_messages`).Scan(&stats.TotalMessages)
	if err != nil {
		return nil, fmt.Errorf("count messages: %w", err)
	}

	// Total tokens used
	err = r.db.QueryRow(ctx, `SELECT COALESCE(SUM(tokens_used), 0) FROM healer_messages`).Scan(&stats.TotalTokensUsed)
	if err != nil {
		return nil, fmt.Errorf("sum tokens: %w", err)
	}

	// Average messages per session
	if stats.TotalSessions > 0 {
		stats.AverageMessagesPerSession = float64(stats.TotalMessages) / float64(stats.TotalSessions)
	}

	// Active users count (users with at least one session)
	err = r.db.QueryRow(ctx, `SELECT COUNT(DISTINCT student_id) FROM healer_sessions`).Scan(&stats.ActiveUsersCount)
	if err != nil {
		return nil, fmt.Errorf("count active users: %w", err)
	}

	// Average tokens per session
	if stats.TotalSessions > 0 {
		stats.AvgTokensPerSession = float64(stats.TotalTokensUsed) / float64(stats.TotalSessions)
	}

	return stats, nil
}

func (r *HealerRepository) GetUserTokenStats(ctx context.Context, filter HealerUserFilter) (*PaginatedHealerUserStats, error) {
	// Count total users with sessions
	var totalCount int64
	err := r.db.QueryRow(ctx, `
		SELECT COUNT(DISTINCT hs.student_id)
		FROM healer_sessions hs
	`).Scan(&totalCount)
	if err != nil {
		return nil, fmt.Errorf("count users: %w", err)
	}

	query := `
		SELECT
			u.id as user_id,
			u.first_name || ' ' || u.last_name as user_name,
			u.email,
			COUNT(DISTINCT hs.id) as session_count,
			COALESCE(SUM(hm.tokens_used), 0) as total_tokens_used,
			CASE
				WHEN COUNT(DISTINCT hs.id) > 0 THEN COALESCE(SUM(hm.tokens_used), 0)::float / COUNT(DISTINCT hs.id)
				ELSE 0
			END as avg_tokens_per_session,
			MAX(hs.updated_at) as last_activity
		FROM healer_sessions hs
		JOIN students st ON hs.student_id = st.id
		JOIN users u ON st.user_id = u.id
		LEFT JOIN healer_messages hm ON hs.id = hm.session_id
		GROUP BY u.id, u.first_name, u.last_name, u.email
		ORDER BY total_tokens_used DESC
		LIMIT $1 OFFSET $2
	`

	rows, err := r.db.Query(ctx, query, filter.PageSize, (filter.Page-1)*filter.PageSize)
	if err != nil {
		return nil, fmt.Errorf("query user stats: %w", err)
	}
	defer rows.Close()

	var items []HealerUserTokenStats
	for rows.Next() {
		var s HealerUserTokenStats
		if err := rows.Scan(
			&s.UserID, &s.UserName, &s.Email,
			&s.SessionCount, &s.TotalTokensUsed, &s.AvgTokensPerSession,
			&s.LastActivity,
		); err != nil {
			return nil, fmt.Errorf("scan user stats: %w", err)
		}
		items = append(items, s)
	}

	if items == nil {
		items = []HealerUserTokenStats{}
	}

	totalPages := int(totalCount) / filter.PageSize
	if int(totalCount)%filter.PageSize > 0 {
		totalPages++
	}

	return &PaginatedHealerUserStats{
		Items:      items,
		TotalCount: totalCount,
		Page:       filter.Page,
		PageSize:   filter.PageSize,
		TotalPages: totalPages,
	}, nil
}

func (r *HealerRepository) GetSessionByID(ctx context.Context, id int64) (*HealerSession, error) {
	query := `
		SELECT
			hs.id, hs.student_id,
			u.first_name || ' ' || u.last_name as student_name,
			u.email as student_email,
			hs.title, hs.context,
			(SELECT COUNT(*) FROM healer_messages WHERE session_id = hs.id) as messages_count,
			COALESCE((SELECT SUM(tokens_used) FROM healer_messages WHERE session_id = hs.id), 0) as tokens_used,
			hs.created_at, hs.updated_at
		FROM healer_sessions hs
		JOIN students st ON hs.student_id = st.id
		JOIN users u ON st.user_id = u.id
		WHERE hs.id = $1
	`

	var s HealerSession
	if err := r.db.QueryRow(ctx, query, id).Scan(
		&s.ID, &s.StudentID, &s.StudentName, &s.StudentEmail,
		&s.Title, &s.Context, &s.MessagesCount, &s.TokensUsed,
		&s.CreatedAt, &s.UpdatedAt,
	); err != nil {
		return nil, fmt.Errorf("get session: %w", err)
	}

	return &s, nil
}

func (r *HealerRepository) GetSessionMessages(ctx context.Context, sessionID int64) ([]HealerMessage, error) {
	query := `
		SELECT id, session_id, role, content, tokens_used, created_at
		FROM healer_messages
		WHERE session_id = $1
		ORDER BY created_at ASC
	`

	rows, err := r.db.Query(ctx, query, sessionID)
	if err != nil {
		return nil, fmt.Errorf("query messages: %w", err)
	}
	defer rows.Close()

	var messages []HealerMessage
	for rows.Next() {
		var m HealerMessage
		if err := rows.Scan(&m.ID, &m.SessionID, &m.Role, &m.Content, &m.TokensUsed, &m.CreatedAt); err != nil {
			return nil, fmt.Errorf("scan message: %w", err)
		}
		messages = append(messages, m)
	}

	if messages == nil {
		messages = []HealerMessage{}
	}

	return messages, nil
}
