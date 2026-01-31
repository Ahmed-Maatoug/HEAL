package repository

import (
	"context"
	"fmt"

	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/neurovers/heal/admin-backend/internal/domain"
)

type NotificationRepository struct {
	db *pgxpool.Pool
}

func NewNotificationRepository(db *pgxpool.Pool) *NotificationRepository {
	return &NotificationRepository{db: db}
}

func (r *NotificationRepository) GetAll(ctx context.Context, params domain.PaginationParams, category string) (*domain.PaginatedResult[domain.Notification], error) {
	baseQuery := `FROM notifications WHERE 1=1`
	args := []interface{}{}
	argIndex := 1

	if category != "" {
		baseQuery += fmt.Sprintf(" AND category = $%d", argIndex)
		args = append(args, category)
		argIndex++
	}

	countQuery := "SELECT COUNT(*) " + baseQuery
	var totalCount int64
	if err := r.db.QueryRow(ctx, countQuery, args...).Scan(&totalCount); err != nil {
		return nil, fmt.Errorf("count notifications: %w", err)
	}

	dataQuery := `SELECT id, user_id, title, message, type, is_read, priority, action_url, metadata, sent_at, COALESCE(category, 'SYSTEM') ` + baseQuery +
		fmt.Sprintf(" ORDER BY sent_at DESC LIMIT $%d OFFSET $%d", argIndex, argIndex+1)
	args = append(args, params.PageSize, params.Offset())

	rows, err := r.db.Query(ctx, dataQuery, args...)
	if err != nil {
		return nil, fmt.Errorf("query notifications: %w", err)
	}
	defer rows.Close()

	notifications := []domain.Notification{}
	for rows.Next() {
		var n domain.Notification
		if err := rows.Scan(&n.ID, &n.UserID, &n.Title, &n.Message, &n.Type,
			&n.IsRead, &n.Priority, &n.ActionURL, &n.Metadata, &n.SentAt, &n.Category); err != nil {
			return nil, fmt.Errorf("scan notification: %w", err)
		}
		notifications = append(notifications, n)
	}

	totalPages := int(totalCount) / params.PageSize
	if int(totalCount)%params.PageSize > 0 {
		totalPages++
	}

	return &domain.PaginatedResult[domain.Notification]{
		Items:      notifications,
		TotalCount: totalCount,
		Page:       params.Page,
		PageSize:   params.PageSize,
		TotalPages: totalPages,
	}, nil
}

func (r *NotificationRepository) Create(ctx context.Context, n *domain.Notification) error {
	query := `INSERT INTO notifications (user_id, type, category, title, message, action_url, priority, metadata, is_read, sent_at)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, false, NOW()) RETURNING id, sent_at`
	return r.db.QueryRow(ctx, query, n.UserID, n.Type, n.Category, n.Title, n.Message, n.ActionURL, n.Priority, n.Metadata).Scan(&n.ID, &n.SentAt)
}

// Broadcast creates notification for all active users
func (r *NotificationRepository) Broadcast(ctx context.Context, notifType domain.NotificationType, category domain.NotificationCategory, title, message string, actionURL *string) (int64, error) {
	query := `INSERT INTO notifications (user_id, type, category, title, message, action_url, priority, metadata, is_read, sent_at)
		SELECT id, $1, $2, $3, $4, $5, 'NORMAL', '{}', false, NOW()
		FROM users WHERE status = 'ACTIVE'`

	result, err := r.db.Exec(ctx, query, notifType, category, title, message, actionURL)
	if err != nil {
		return 0, fmt.Errorf("broadcast notification: %w", err)
	}

	return result.RowsAffected(), nil
}

// SendToUsers creates notification for specific user IDs
func (r *NotificationRepository) SendToUsers(ctx context.Context, userIDs []int64, notifType domain.NotificationType, category domain.NotificationCategory, title, message string, actionURL *string) error {
	tx, err := r.db.Begin(ctx)
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)

	for _, userID := range userIDs {
		_, err := tx.Exec(ctx, `INSERT INTO notifications (user_id, type, category, title, message, action_url, priority, metadata, is_read, sent_at)
			VALUES ($1, $2, $3, $4, $5, $6, 'NORMAL', '{}', false, NOW())`,
			userID, notifType, category, title, message, actionURL)
		if err != nil {
			return fmt.Errorf("create notification for user %d: %w", userID, err)
		}
	}

	return tx.Commit(ctx)
}

func (r *NotificationRepository) Delete(ctx context.Context, id int64) error {
	_, err := r.db.Exec(ctx, `DELETE FROM notifications WHERE id = $1`, id)
	return err
}

// DeleteByUser deletes all notifications for a user
func (r *NotificationRepository) DeleteByUser(ctx context.Context, userID int64) error {
	_, err := r.db.Exec(ctx, `DELETE FROM notifications WHERE user_id = $1`, userID)
	return err
}
