package repository

import (
	"context"
	"fmt"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
)

type AnalyticsRepository struct {
	db *pgxpool.Pool
}

func NewAnalyticsRepository(db *pgxpool.Pool) *AnalyticsRepository {
	return &AnalyticsRepository{db: db}
}

// Engagement Stats
type EngagementStats struct {
	ActiveUsersToday   int64   `json:"activeUsersToday"`
	ActiveUsers7Days   int64   `json:"activeUsers7Days"`
	ActiveUsers30Days  int64   `json:"activeUsers30Days"`
	TotalSessions      int64   `json:"totalSessions"`
	AvgSessionDuration float64 `json:"avgSessionDuration"`
	NewUsersToday      int64   `json:"newUsersToday"`
	NewUsers7Days      int64   `json:"newUsers7Days"`
	NewUsers30Days     int64   `json:"newUsers30Days"`
}

func (r *AnalyticsRepository) GetEngagementStats(ctx context.Context) (*EngagementStats, error) {
	stats := &EngagementStats{}

	queries := []struct {
		query string
		dest  interface{}
	}{
		{"SELECT COUNT(*) FROM users WHERE last_login_at >= CURRENT_DATE", &stats.ActiveUsersToday},
		{"SELECT COUNT(*) FROM users WHERE last_login_at >= NOW() - INTERVAL '7 days'", &stats.ActiveUsers7Days},
		{"SELECT COUNT(*) FROM users WHERE last_login_at >= NOW() - INTERVAL '30 days'", &stats.ActiveUsers30Days},
		{"SELECT COUNT(*) FROM users WHERE created_at >= CURRENT_DATE", &stats.NewUsersToday},
		{"SELECT COUNT(*) FROM users WHERE created_at >= NOW() - INTERVAL '7 days'", &stats.NewUsers7Days},
		{"SELECT COUNT(*) FROM users WHERE created_at >= NOW() - INTERVAL '30 days'", &stats.NewUsers30Days},
	}

	for _, q := range queries {
		if err := r.db.QueryRow(ctx, q.query).Scan(q.dest); err != nil {
			return nil, fmt.Errorf("query %s: %w", q.query, err)
		}
	}

	// Get session stats from healer_sessions as a proxy for user sessions
	sessionQuery := `SELECT COUNT(*) FROM healer_sessions WHERE created_at >= NOW() - INTERVAL '30 days'`
	r.db.QueryRow(ctx, sessionQuery).Scan(&stats.TotalSessions)

	return stats, nil
}

type ActiveUserTrend struct {
	Date  string `json:"date"`
	Count int64  `json:"count"`
}

func (r *AnalyticsRepository) GetActiveUsersTrend(ctx context.Context, days int) ([]ActiveUserTrend, error) {
	query := `
		SELECT
			date_trunc('day', last_login_at)::date as date,
			COUNT(DISTINCT id) as count
		FROM users
		WHERE last_login_at >= NOW() - INTERVAL '1 day' * $1
		GROUP BY date_trunc('day', last_login_at)::date
		ORDER BY date ASC`

	rows, err := r.db.Query(ctx, query, days)
	if err != nil {
		return nil, fmt.Errorf("query active users trend: %w", err)
	}
	defer rows.Close()

	trends := []ActiveUserTrend{}
	for rows.Next() {
		var t ActiveUserTrend
		var date time.Time
		if err := rows.Scan(&date, &t.Count); err != nil {
			return nil, fmt.Errorf("scan trend: %w", err)
		}
		t.Date = date.Format("2006-01-02")
		trends = append(trends, t)
	}

	return trends, nil
}

// Learning Stats
type LearningStats struct {
	TotalExamsCompleted   int64   `json:"totalExamsCompleted"`
	TotalQuestionsAnswered int64  `json:"totalQuestionsAnswered"`
	AvgExamScore          float64 `json:"avgExamScore"`
	CorrectAnswerRate     float64 `json:"correctAnswerRate"`
	TotalLessonsCompleted int64   `json:"totalLessonsCompleted"`
	AvgCourseCompletion   float64 `json:"avgCourseCompletion"`
}

func (r *AnalyticsRepository) GetLearningStats(ctx context.Context) (*LearningStats, error) {
	stats := &LearningStats{}

	// Total exams completed
	r.db.QueryRow(ctx, `SELECT COUNT(*) FROM exam_submissions WHERE completed_at IS NOT NULL`).Scan(&stats.TotalExamsCompleted)

	// Total questions answered
	r.db.QueryRow(ctx, `SELECT COUNT(*) FROM submission_answers`).Scan(&stats.TotalQuestionsAnswered)

	// Average exam score
	r.db.QueryRow(ctx, `
		SELECT COALESCE(AVG(score * 100.0 / NULLIF(max_score, 0)), 0)
		FROM exam_submissions
		WHERE completed_at IS NOT NULL AND max_score > 0
	`).Scan(&stats.AvgExamScore)

	// Correct answer rate
	r.db.QueryRow(ctx, `
		SELECT COALESCE(
			COUNT(*) FILTER (WHERE is_correct = true) * 100.0 / NULLIF(COUNT(*), 0), 0
		) FROM submission_answers
	`).Scan(&stats.CorrectAnswerRate)

	// Lessons completed
	r.db.QueryRow(ctx, `SELECT COUNT(*) FROM lesson_progress WHERE status = 'COMPLETED'`).Scan(&stats.TotalLessonsCompleted)

	// Average course completion
	r.db.QueryRow(ctx, `SELECT COALESCE(AVG(completion_percentage), 0) FROM course_progress`).Scan(&stats.AvgCourseCompletion)

	return stats, nil
}

type ExamScoreTrend struct {
	Date     string  `json:"date"`
	AvgScore float64 `json:"avgScore"`
	Count    int64   `json:"count"`
}

func (r *AnalyticsRepository) GetExamScoresTrend(ctx context.Context, days int) ([]ExamScoreTrend, error) {
	query := `
		SELECT
			date_trunc('day', completed_at)::date as date,
			COALESCE(AVG(score * 100.0 / NULLIF(max_score, 0)), 0) as avg_score,
			COUNT(*) as count
		FROM exam_submissions
		WHERE completed_at >= NOW() - INTERVAL '1 day' * $1
			AND completed_at IS NOT NULL
			AND max_score > 0
		GROUP BY date_trunc('day', completed_at)::date
		ORDER BY date ASC`

	rows, err := r.db.Query(ctx, query, days)
	if err != nil {
		return nil, fmt.Errorf("query exam scores trend: %w", err)
	}
	defer rows.Close()

	trends := []ExamScoreTrend{}
	for rows.Next() {
		var t ExamScoreTrend
		var date time.Time
		if err := rows.Scan(&date, &t.AvgScore, &t.Count); err != nil {
			return nil, fmt.Errorf("scan trend: %w", err)
		}
		t.Date = date.Format("2006-01-02")
		trends = append(trends, t)
	}

	return trends, nil
}

type SpecialtyProgress struct {
	SpecialtyID   int64   `json:"specialtyId"`
	SpecialtyName string  `json:"specialtyName"`
	AvgCompletion float64 `json:"avgCompletion"`
	StudentCount  int64   `json:"studentCount"`
}

func (r *AnalyticsRepository) GetProgressBySpecialty(ctx context.Context) ([]SpecialtyProgress, error) {
	query := `
		SELECT
			s.id,
			s.title,
			COALESCE(AVG(cp.completion_percentage), 0) as avg_completion,
			COUNT(DISTINCT cp.student_id) as student_count
		FROM specialties s
		LEFT JOIN course_progress cp ON cp.course_id = s.id
		GROUP BY s.id, s.title
		ORDER BY avg_completion DESC
		LIMIT 20`

	rows, err := r.db.Query(ctx, query)
	if err != nil {
		return nil, fmt.Errorf("query specialty progress: %w", err)
	}
	defer rows.Close()

	results := []SpecialtyProgress{}
	for rows.Next() {
		var p SpecialtyProgress
		if err := rows.Scan(&p.SpecialtyID, &p.SpecialtyName, &p.AvgCompletion, &p.StudentCount); err != nil {
			return nil, fmt.Errorf("scan progress: %w", err)
		}
		results = append(results, p)
	}

	return results, nil
}

// Revenue Stats
type RevenueStats struct {
	TotalRevenue         float64 `json:"totalRevenue"`
	RevenueThisMonth     float64 `json:"revenueThisMonth"`
	RevenueLastMonth     float64 `json:"revenueLastMonth"`
	ActiveSubscriptions  int64   `json:"activeSubscriptions"`
	NewSubscriptions     int64   `json:"newSubscriptions"`
	CancelledSubscriptions int64 `json:"cancelledSubscriptions"`
	CouponDiscountsGiven float64 `json:"couponDiscountsGiven"`
	TotalCouponsUsed     int64   `json:"totalCouponsUsed"`
}

func (r *AnalyticsRepository) GetRevenueStats(ctx context.Context) (*RevenueStats, error) {
	stats := &RevenueStats{}

	// Total revenue
	r.db.QueryRow(ctx, `SELECT COALESCE(SUM(amount_tnd), 0) FROM payments WHERE status = 'COMPLETED'`).Scan(&stats.TotalRevenue)

	// Revenue this month
	r.db.QueryRow(ctx, `
		SELECT COALESCE(SUM(amount_tnd), 0) FROM payments
		WHERE status = 'COMPLETED'
		AND completed_at >= date_trunc('month', CURRENT_DATE)
	`).Scan(&stats.RevenueThisMonth)

	// Revenue last month
	r.db.QueryRow(ctx, `
		SELECT COALESCE(SUM(amount_tnd), 0) FROM payments
		WHERE status = 'COMPLETED'
		AND completed_at >= date_trunc('month', CURRENT_DATE) - INTERVAL '1 month'
		AND completed_at < date_trunc('month', CURRENT_DATE)
	`).Scan(&stats.RevenueLastMonth)

	// Active subscriptions
	r.db.QueryRow(ctx, `SELECT COUNT(*) FROM subscriptions WHERE status = 'ACTIVE'`).Scan(&stats.ActiveSubscriptions)

	// New subscriptions this month
	r.db.QueryRow(ctx, `
		SELECT COUNT(*) FROM subscriptions
		WHERE created_at >= date_trunc('month', CURRENT_DATE)
	`).Scan(&stats.NewSubscriptions)

	// Cancelled subscriptions this month
	r.db.QueryRow(ctx, `
		SELECT COUNT(*) FROM subscriptions
		WHERE status = 'CANCELLED'
		AND updated_at >= date_trunc('month', CURRENT_DATE)
	`).Scan(&stats.CancelledSubscriptions)

	// Coupon stats
	r.db.QueryRow(ctx, `SELECT COUNT(*) FROM coupon_usages`).Scan(&stats.TotalCouponsUsed)

	return stats, nil
}

type RevenueTrend struct {
	Date    string  `json:"date"`
	Revenue float64 `json:"revenue"`
	Count   int64   `json:"count"`
}

func (r *AnalyticsRepository) GetRevenueTrend(ctx context.Context, days int) ([]RevenueTrend, error) {
	query := `
		SELECT
			date_trunc('day', completed_at)::date as date,
			COALESCE(SUM(amount_tnd), 0) as revenue,
			COUNT(*) as count
		FROM payments
		WHERE status = 'COMPLETED'
			AND completed_at >= NOW() - INTERVAL '1 day' * $1
		GROUP BY date_trunc('day', completed_at)::date
		ORDER BY date ASC`

	rows, err := r.db.Query(ctx, query, days)
	if err != nil {
		return nil, fmt.Errorf("query revenue trend: %w", err)
	}
	defer rows.Close()

	trends := []RevenueTrend{}
	for rows.Next() {
		var t RevenueTrend
		var date time.Time
		if err := rows.Scan(&date, &t.Revenue, &t.Count); err != nil {
			return nil, fmt.Errorf("scan trend: %w", err)
		}
		t.Date = date.Format("2006-01-02")
		trends = append(trends, t)
	}

	return trends, nil
}

type SubscriptionPlanStats struct {
	PlanID      int64   `json:"planId"`
	PlanName    string  `json:"planName"`
	ActiveCount int64   `json:"activeCount"`
	Revenue     float64 `json:"revenue"`
}

func (r *AnalyticsRepository) GetSubscriptionsByPlan(ctx context.Context) ([]SubscriptionPlanStats, error) {
	query := `
		SELECT
			sp.id,
			sp.name,
			COUNT(s.id) FILTER (WHERE s.status = 'ACTIVE') as active_count,
			COALESCE(SUM(p.amount_tnd) FILTER (WHERE p.status = 'COMPLETED'), 0) as revenue
		FROM subscription_plans sp
		LEFT JOIN subscriptions s ON s.plan_id = sp.id
		LEFT JOIN payments p ON p.subscription_id = s.id
		GROUP BY sp.id, sp.name
		ORDER BY active_count DESC`

	rows, err := r.db.Query(ctx, query)
	if err != nil {
		return nil, fmt.Errorf("query subscription stats: %w", err)
	}
	defer rows.Close()

	results := []SubscriptionPlanStats{}
	for rows.Next() {
		var s SubscriptionPlanStats
		if err := rows.Scan(&s.PlanID, &s.PlanName, &s.ActiveCount, &s.Revenue); err != nil {
			return nil, fmt.Errorf("scan stats: %w", err)
		}
		results = append(results, s)
	}

	return results, nil
}

// Overview combining all stats
type AnalyticsOverview struct {
	Engagement *EngagementStats `json:"engagement"`
	Learning   *LearningStats   `json:"learning"`
	Revenue    *RevenueStats    `json:"revenue"`
}

func (r *AnalyticsRepository) GetOverview(ctx context.Context) (*AnalyticsOverview, error) {
	engagement, err := r.GetEngagementStats(ctx)
	if err != nil {
		return nil, err
	}

	learning, err := r.GetLearningStats(ctx)
	if err != nil {
		return nil, err
	}

	revenue, err := r.GetRevenueStats(ctx)
	if err != nil {
		return nil, err
	}

	return &AnalyticsOverview{
		Engagement: engagement,
		Learning:   learning,
		Revenue:    revenue,
	}, nil
}
