package repository

import (
	"context"
	"fmt"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/neurovers/heal/admin-backend/internal/domain"
)

type GamificationRepository struct {
	db *pgxpool.Pool
}

func NewGamificationRepository(db *pgxpool.Pool) *GamificationRepository {
	return &GamificationRepository{db: db}
}

// Star Transactions
func (r *GamificationRepository) GetStarTransactions(ctx context.Context, params domain.PaginationParams) (*domain.PaginatedResult[domain.StarTransaction], error) {
	var totalCount int64
	r.db.QueryRow(ctx, "SELECT COUNT(*) FROM star_transactions").Scan(&totalCount)

	query := `
		SELECT st.id, st.user_id, st.amount, st.source_type, st.source_id, st.metadata, st.created_at,
			u.email, CONCAT(u.first_name, ' ', u.last_name) as user_name
		FROM star_transactions st
		LEFT JOIN users u ON u.id = st.user_id
		ORDER BY st.created_at DESC
		LIMIT $1 OFFSET $2`

	rows, err := r.db.Query(ctx, query, params.PageSize, params.Offset())
	if err != nil {
		return nil, fmt.Errorf("query star transactions: %w", err)
	}
	defer rows.Close()

	transactions := []domain.StarTransaction{}
	for rows.Next() {
		var t domain.StarTransaction
		var email, name *string
		if err := rows.Scan(&t.ID, &t.UserID, &t.Amount, &t.SourceType, &t.SourceID, &t.Metadata, &t.CreatedAt, &email, &name); err != nil {
			return nil, fmt.Errorf("scan transaction: %w", err)
		}
		if email != nil {
			t.UserEmail = *email
		}
		if name != nil {
			t.UserName = *name
		}
		transactions = append(transactions, t)
	}

	totalPages := int(totalCount) / params.PageSize
	if int(totalCount)%params.PageSize > 0 {
		totalPages++
	}

	return &domain.PaginatedResult[domain.StarTransaction]{
		Items:      transactions,
		TotalCount: totalCount,
		Page:       params.Page,
		PageSize:   params.PageSize,
		TotalPages: totalPages,
	}, nil
}

// Gamification Stats
type GamificationStats struct {
	TotalStarsAwarded   int64   `json:"totalStarsAwarded"`
	StarsAwardedToday   int64   `json:"starsAwardedToday"`
	StarsAwarded7Days   int64   `json:"starsAwarded7Days"`
	TotalBadgesAwarded  int64   `json:"totalBadgesAwarded"`
	BadgesAwardedToday  int64   `json:"badgesAwardedToday"`
	AvgStarsPerUser     float64 `json:"avgStarsPerUser"`
	TopEarnerStars      int64   `json:"topEarnerStars"`
	ActiveLeaderboards  int64   `json:"activeLeaderboards"`
}

func (r *GamificationRepository) GetStats(ctx context.Context) (*GamificationStats, error) {
	stats := &GamificationStats{}

	// Total stars awarded
	r.db.QueryRow(ctx, `SELECT COALESCE(SUM(amount), 0) FROM star_transactions WHERE amount > 0`).Scan(&stats.TotalStarsAwarded)

	// Stars awarded today
	r.db.QueryRow(ctx, `SELECT COALESCE(SUM(amount), 0) FROM star_transactions WHERE amount > 0 AND created_at >= CURRENT_DATE`).Scan(&stats.StarsAwardedToday)

	// Stars awarded last 7 days
	r.db.QueryRow(ctx, `SELECT COALESCE(SUM(amount), 0) FROM star_transactions WHERE amount > 0 AND created_at >= NOW() - INTERVAL '7 days'`).Scan(&stats.StarsAwarded7Days)

	// Total badges awarded
	r.db.QueryRow(ctx, `SELECT COUNT(*) FROM user_badges`).Scan(&stats.TotalBadgesAwarded)

	// Badges awarded today
	r.db.QueryRow(ctx, `SELECT COUNT(*) FROM user_badges WHERE awarded_at >= CURRENT_DATE`).Scan(&stats.BadgesAwardedToday)

	// Average stars per user
	r.db.QueryRow(ctx, `SELECT COALESCE(AVG(total_stars_cached), 0) FROM users WHERE total_stars_cached > 0`).Scan(&stats.AvgStarsPerUser)

	// Top earner stars
	r.db.QueryRow(ctx, `SELECT COALESCE(MAX(total_stars_cached), 0) FROM users`).Scan(&stats.TopEarnerStars)

	// Active leaderboards (distinct period types)
	r.db.QueryRow(ctx, `SELECT COUNT(DISTINCT period_type) FROM cached_leaderboard`).Scan(&stats.ActiveLeaderboards)

	return stats, nil
}

// Leaderboard
func (r *GamificationRepository) GetLeaderboard(ctx context.Context, periodType string, limit int) ([]domain.LeaderboardEntry, error) {
	query := `
		SELECT cl.id, cl.period_type, cl.period_key, cl.user_id, cl.total_stars, cl.rank, cl.updated_at,
			u.email, CONCAT(u.first_name, ' ', u.last_name) as user_name
		FROM cached_leaderboard cl
		LEFT JOIN users u ON u.id = cl.user_id
		WHERE cl.period_type = $1
		ORDER BY cl.rank ASC
		LIMIT $2`

	rows, err := r.db.Query(ctx, query, periodType, limit)
	if err != nil {
		return nil, fmt.Errorf("query leaderboard: %w", err)
	}
	defer rows.Close()

	entries := []domain.LeaderboardEntry{}
	for rows.Next() {
		var e domain.LeaderboardEntry
		var email, name *string
		if err := rows.Scan(&e.ID, &e.PeriodType, &e.PeriodKey, &e.UserID, &e.TotalStars, &e.Rank, &e.UpdatedAt, &email, &name); err != nil {
			return nil, fmt.Errorf("scan entry: %w", err)
		}
		if email != nil {
			e.UserEmail = *email
		}
		if name != nil {
			e.UserName = *name
		}
		entries = append(entries, e)
	}

	return entries, nil
}

// Badges
func (r *GamificationRepository) GetAllBadges(ctx context.Context, params domain.PaginationParams) (*domain.PaginatedResult[domain.UserBadge], error) {
	var totalCount int64
	r.db.QueryRow(ctx, "SELECT COUNT(*) FROM user_badges").Scan(&totalCount)

	query := `
		SELECT ub.id, ub.user_id, ub.badge_type, ub.period_start, ub.rank_position, ub.stars_earned, ub.awarded_at,
			u.email, CONCAT(u.first_name, ' ', u.last_name) as user_name
		FROM user_badges ub
		LEFT JOIN users u ON u.id = ub.user_id
		ORDER BY ub.awarded_at DESC
		LIMIT $1 OFFSET $2`

	rows, err := r.db.Query(ctx, query, params.PageSize, params.Offset())
	if err != nil {
		return nil, fmt.Errorf("query badges: %w", err)
	}
	defer rows.Close()

	badges := []domain.UserBadge{}
	for rows.Next() {
		var b domain.UserBadge
		var email, name *string
		if err := rows.Scan(&b.ID, &b.UserID, &b.BadgeType, &b.PeriodStart, &b.RankPosition, &b.StarsEarned, &b.AwardedAt, &email, &name); err != nil {
			return nil, fmt.Errorf("scan badge: %w", err)
		}
		if email != nil {
			b.UserEmail = *email
		}
		if name != nil {
			b.UserName = *name
		}
		badges = append(badges, b)
	}

	totalPages := int(totalCount) / params.PageSize
	if int(totalCount)%params.PageSize > 0 {
		totalPages++
	}

	return &domain.PaginatedResult[domain.UserBadge]{
		Items:      badges,
		TotalCount: totalCount,
		Page:       params.Page,
		PageSize:   params.PageSize,
		TotalPages: totalPages,
	}, nil
}

// Star earning trends
type StarTrend struct {
	Date  string `json:"date"`
	Stars int64  `json:"stars"`
	Count int64  `json:"count"`
}

func (r *GamificationRepository) GetStarTrend(ctx context.Context, days int) ([]StarTrend, error) {
	query := `
		SELECT
			date_trunc('day', created_at)::date as date,
			SUM(amount) as stars,
			COUNT(*) as count
		FROM star_transactions
		WHERE amount > 0 AND created_at >= NOW() - INTERVAL '1 day' * $1
		GROUP BY date_trunc('day', created_at)::date
		ORDER BY date ASC`

	rows, err := r.db.Query(ctx, query, days)
	if err != nil {
		return nil, fmt.Errorf("query star trend: %w", err)
	}
	defer rows.Close()

	trends := []StarTrend{}
	for rows.Next() {
		var t StarTrend
		var date time.Time
		if err := rows.Scan(&date, &t.Stars, &t.Count); err != nil {
			return nil, fmt.Errorf("scan trend: %w", err)
		}
		t.Date = date.Format("2006-01-02")
		trends = append(trends, t)
	}

	return trends, nil
}

// Stars by source type
type StarsBySource struct {
	SourceType string `json:"sourceType"`
	TotalStars int64  `json:"totalStars"`
	Count      int64  `json:"count"`
}

func (r *GamificationRepository) GetStarsBySource(ctx context.Context) ([]StarsBySource, error) {
	query := `
		SELECT
			source_type,
			SUM(amount) as total_stars,
			COUNT(*) as count
		FROM star_transactions
		WHERE amount > 0
		GROUP BY source_type
		ORDER BY total_stars DESC`

	rows, err := r.db.Query(ctx, query)
	if err != nil {
		return nil, fmt.Errorf("query stars by source: %w", err)
	}
	defer rows.Close()

	results := []StarsBySource{}
	for rows.Next() {
		var s StarsBySource
		if err := rows.Scan(&s.SourceType, &s.TotalStars, &s.Count); err != nil {
			return nil, fmt.Errorf("scan result: %w", err)
		}
		results = append(results, s)
	}

	return results, nil
}
