package repository

import (
	"context"
	"fmt"

	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/neurovers/heal/admin-backend/internal/domain"
)

type DashboardRepository struct {
	db *pgxpool.Pool
}

func NewDashboardRepository(db *pgxpool.Pool) *DashboardRepository {
	return &DashboardRepository{db: db}
}

func (r *DashboardRepository) GetStats(ctx context.Context) (*domain.DashboardStats, error) {
	stats := &domain.DashboardStats{}

	// Use a single batch query for better performance
	queries := []struct {
		query string
		dest  *int64
	}{
		{"SELECT COUNT(*) FROM users", &stats.TotalUsers},
		{"SELECT COUNT(*) FROM users WHERE role = 'STUDENT'", &stats.TotalStudents},
		{"SELECT COUNT(*) FROM users WHERE role = 'ADMIN'", &stats.TotalAdmins},
		{"SELECT COUNT(*) FROM specialties", &stats.TotalSpecialties},
		{"SELECT COUNT(*) FROM modules", &stats.TotalModules},
		{"SELECT COUNT(*) FROM lessons", &stats.TotalLessons},
		{"SELECT COUNT(*) FROM exams", &stats.TotalExams},
		{"SELECT COUNT(*) FROM questions", &stats.TotalQuestions},
		{"SELECT COUNT(*) FROM users WHERE last_login_at > NOW() - INTERVAL '7 days'", &stats.ActiveUsers7Days},
	}

	for _, q := range queries {
		if err := r.db.QueryRow(ctx, q.query).Scan(q.dest); err != nil {
			return nil, fmt.Errorf("query %s: %w", q.query, err)
		}
	}

	return stats, nil
}

type RecentActivity struct {
	Type        string `json:"type"`
	Description string `json:"description"`
	Timestamp   string `json:"timestamp"`
	UserID      *int64 `json:"userId,omitempty"`
	UserName    string `json:"userName,omitempty"`
}

func (r *DashboardRepository) GetRecentActivity(ctx context.Context, limit int) ([]RecentActivity, error) {
	// Get recent user registrations
	query := `
		SELECT 'user_registration' as type,
			   CONCAT(first_name, ' ', last_name, ' registered') as description,
			   created_at::text as timestamp,
			   id as user_id,
			   CONCAT(first_name, ' ', last_name) as user_name
		FROM users
		ORDER BY created_at DESC
		LIMIT $1`

	rows, err := r.db.Query(ctx, query, limit)
	if err != nil {
		return nil, fmt.Errorf("query recent activity: %w", err)
	}
	defer rows.Close()

	activities := []RecentActivity{}
	for rows.Next() {
		var a RecentActivity
		if err := rows.Scan(&a.Type, &a.Description, &a.Timestamp, &a.UserID, &a.UserName); err != nil {
			return nil, fmt.Errorf("scan activity: %w", err)
		}
		activities = append(activities, a)
	}

	return activities, nil
}
