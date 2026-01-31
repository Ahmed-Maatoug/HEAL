package repository

import (
	"context"
	"encoding/json"
	"fmt"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/neurovers/heal/backend/internal/domain"
)

// TunisiaLocation is UTC+1
var TunisiaLocation *time.Location

func init() {
	var err error
	TunisiaLocation, err = time.LoadLocation("Africa/Tunis")
	if err != nil {
		// Fallback to fixed offset UTC+1
		TunisiaLocation = time.FixedZone("Tunisia", 1*60*60)
	}
}

type GamificationRepository struct {
	db *pgxpool.Pool
}

func NewGamificationRepository(db *pgxpool.Pool) *GamificationRepository {
	return &GamificationRepository{db: db}
}

// ============================================
// STAR TRANSACTIONS
// ============================================

// InsertStarTransaction inserts a new star transaction and returns the inserted record
func (r *GamificationRepository) InsertStarTransaction(ctx context.Context, tx *domain.StarTransaction) error {
	query := `
		INSERT INTO star_transactions (user_id, amount, source_type, source_id, metadata, created_at)
		VALUES ($1, $2, $3, $4, $5, NOW())
		RETURNING id, created_at
	`
	metadata := []byte("{}")
	if tx.Metadata != nil {
		metadata = tx.Metadata
	}

	err := r.db.QueryRow(ctx, query,
		tx.UserID,
		tx.Amount,
		tx.SourceType,
		tx.SourceID,
		metadata,
	).Scan(&tx.ID, &tx.CreatedAt)

	if err != nil {
		return fmt.Errorf("failed to insert star transaction: %w", err)
	}
	return nil
}

// GetUserStarsForPeriod returns total stars for a user since a given time
func (r *GamificationRepository) GetUserStarsForPeriod(ctx context.Context, userID int64, since time.Time) (int64, error) {
	var total int64
	query := `
		SELECT COALESCE(SUM(amount), 0)
		FROM star_transactions
		WHERE user_id = $1 AND created_at >= $2
	`
	if err := r.db.QueryRow(ctx, query, userID, since).Scan(&total); err != nil {
		return 0, fmt.Errorf("failed to get user stars for period: %w", err)
	}
	return total, nil
}

// GetUserTotalStars returns total stars for a user (all time)
func (r *GamificationRepository) GetUserTotalStars(ctx context.Context, userID int64) (int64, error) {
	var total int64
	query := `SELECT total_stars_cached FROM users WHERE id = $1`
	if err := r.db.QueryRow(ctx, query, userID).Scan(&total); err != nil {
		if err == pgx.ErrNoRows {
			return 0, nil
		}
		return 0, fmt.Errorf("failed to get user total stars: %w", err)
	}
	return total, nil
}

// UpdateUserTotalStars updates the cached total stars for a user
func (r *GamificationRepository) UpdateUserTotalStars(ctx context.Context, userID int64) (int64, error) {
	query := `
		UPDATE users
		SET total_stars_cached = (
			SELECT COALESCE(SUM(amount), 0)
			FROM star_transactions
			WHERE user_id = $1
		)
		WHERE id = $1
		RETURNING total_stars_cached
	`
	var newTotal int64
	if err := r.db.QueryRow(ctx, query, userID).Scan(&newTotal); err != nil {
		return 0, fmt.Errorf("failed to update user total stars: %w", err)
	}
	return newTotal, nil
}

// IncrementUserStars adds stars to user's cached total (faster than full recalc)
func (r *GamificationRepository) IncrementUserStars(ctx context.Context, userID int64, amount int) (int64, error) {
	query := `
		UPDATE users
		SET total_stars_cached = total_stars_cached + $2
		WHERE id = $1
		RETURNING total_stars_cached
	`
	var newTotal int64
	if err := r.db.QueryRow(ctx, query, userID, amount).Scan(&newTotal); err != nil {
		return 0, fmt.Errorf("failed to increment user stars: %w", err)
	}
	return newTotal, nil
}

// ============================================
// LEADERBOARD
// ============================================

// GetLeaderboard returns the leaderboard for a given period
func (r *GamificationRepository) GetLeaderboard(ctx context.Context, period domain.LeaderboardPeriod, limit, offset int) ([]domain.LeaderboardEntry, int, error) {
	periodKey := r.getPeriodKey(period)

	// Get total count
	var total int
	countQuery := `
		SELECT COUNT(DISTINCT user_id)
		FROM cached_leaderboard
		WHERE period_type = $1 AND period_key = $2
	`
	if err := r.db.QueryRow(ctx, countQuery, string(period), periodKey).Scan(&total); err != nil {
		return nil, 0, fmt.Errorf("failed to count leaderboard entries: %w", err)
	}

	// Get entries with user info
	query := `
		SELECT
			cl.user_id,
			CASE
				WHEN u.privacy_mode = TRUE THEN 'Anonymous Student #' || u.anonymous_number
				ELSE COALESCE(u.name, 'Unknown User')
			END as display_name,
			u.avatar_url,
			cl.total_stars,
			cl.rank
		FROM cached_leaderboard cl
		JOIN users u ON cl.user_id = u.id
		WHERE cl.period_type = $1 AND cl.period_key = $2
		ORDER BY cl.rank ASC
		LIMIT $3 OFFSET $4
	`
	rows, err := r.db.Query(ctx, query, string(period), periodKey, limit, offset)
	if err != nil {
		return nil, 0, fmt.Errorf("failed to get leaderboard: %w", err)
	}
	defer rows.Close()

	var entries []domain.LeaderboardEntry
	for rows.Next() {
		var e domain.LeaderboardEntry
		if err := rows.Scan(&e.UserID, &e.DisplayName, &e.AvatarURL, &e.TotalStars, &e.Rank); err != nil {
			return nil, 0, fmt.Errorf("failed to scan leaderboard entry: %w", err)
		}
		e.Badges = []string{} // Will be populated later
		entries = append(entries, e)
	}

	return entries, total, nil
}

// GetUserRank returns the user's rank for a given period
func (r *GamificationRepository) GetUserRank(ctx context.Context, userID int64, period domain.LeaderboardPeriod) (*int, int64, error) {
	periodKey := r.getPeriodKey(period)

	query := `
		SELECT rank, total_stars
		FROM cached_leaderboard
		WHERE period_type = $1 AND period_key = $2 AND user_id = $3
	`
	var rank int
	var stars int64
	err := r.db.QueryRow(ctx, query, string(period), periodKey, userID).Scan(&rank, &stars)
	if err != nil {
		if err == pgx.ErrNoRows {
			return nil, 0, nil
		}
		return nil, 0, fmt.Errorf("failed to get user rank: %w", err)
	}
	return &rank, stars, nil
}

// GetUserRankInfo returns complete rank info for the header stats pill
func (r *GamificationRepository) GetUserRankInfo(ctx context.Context, userID int64) (*domain.UserRankInfo, error) {
	info := &domain.UserRankInfo{}

	// Get total stars, privacy mode, and faculty
	userQuery := `
		SELECT u.total_stars_cached, u.privacy_mode, COALESCE(s.faculty, 'FM_TUNIS')
		FROM users u
		LEFT JOIN students s ON u.id = s.user_id
		WHERE u.id = $1
	`
	if err := r.db.QueryRow(ctx, userQuery, userID).Scan(&info.TotalStars, &info.PrivacyMode, &info.Faculty); err != nil {
		if err == pgx.ErrNoRows {
			return nil, nil
		}
		return nil, fmt.Errorf("failed to get user info: %w", err)
	}

	// Get faculty ranks (monthly + all-time)
	facultyMonthlyRank, facultyMonthlyStars, _ := r.GetUserFacultyRank(ctx, userID, domain.PeriodMonthly)
	info.FacultyMonthlyRank = facultyMonthlyRank
	info.MonthlyStars = facultyMonthlyStars

	facultyAllTimeRank, _, _ := r.GetUserFacultyRank(ctx, userID, domain.PeriodAllTime)
	info.FacultyAllTimeRank = facultyAllTimeRank

	// Get national ranks (monthly + all-time)
	nationalMonthlyRank, _, _ := r.GetUserNationalRank(ctx, userID, domain.PeriodMonthly)
	info.NationalMonthlyRank = nationalMonthlyRank

	nationalAllTimeRank, _, _ := r.GetUserNationalRank(ctx, userID, domain.PeriodAllTime)
	info.NationalAllTimeRank = nationalAllTimeRank

	// Get badges
	badges, err := r.GetUserBadges(ctx, userID)
	if err != nil {
		info.Badges = []domain.UserBadge{}
	} else {
		info.Badges = badges
	}

	return info, nil
}

// RefreshLeaderboard refreshes the cached leaderboard for all periods (legacy method - now calls faculty/national refresh)
func (r *GamificationRepository) RefreshLeaderboard(ctx context.Context) error {
	// Refresh faculty leaderboards
	if err := r.RefreshFacultyLeaderboards(ctx); err != nil {
		return fmt.Errorf("failed to refresh faculty leaderboards: %w", err)
	}

	// Refresh national leaderboards
	if err := r.RefreshNationalLeaderboards(ctx); err != nil {
		return fmt.Errorf("failed to refresh national leaderboards: %w", err)
	}

	return nil
}

func (r *GamificationRepository) refreshPeriodLeaderboard(ctx context.Context, period domain.LeaderboardPeriod) error {
	periodKey := r.getPeriodKey(period)
	since := r.getPeriodStart(period)

	// Build aggregate query based on period
	var query string
	if period == domain.PeriodAllTime {
		query = `
			WITH ranked AS (
				SELECT
					user_id,
					SUM(amount) as total_stars,
					ROW_NUMBER() OVER (ORDER BY SUM(amount) DESC, MIN(created_at) ASC) as rank
				FROM star_transactions
				GROUP BY user_id
				HAVING SUM(amount) > 0
			)
			INSERT INTO cached_leaderboard (period_type, period_key, user_id, total_stars, rank, updated_at)
			SELECT $1, $2, user_id, total_stars, rank, NOW()
			FROM ranked
			ON CONFLICT (period_type, period_key, user_id)
			DO UPDATE SET total_stars = EXCLUDED.total_stars, rank = EXCLUDED.rank, updated_at = NOW()
		`
		_, err := r.db.Exec(ctx, query, string(period), periodKey)
		return err
	}

	query = `
		WITH ranked AS (
			SELECT
				user_id,
				SUM(amount) as total_stars,
				ROW_NUMBER() OVER (ORDER BY SUM(amount) DESC, MIN(created_at) ASC) as rank
			FROM star_transactions
			WHERE created_at >= $3
			GROUP BY user_id
			HAVING SUM(amount) > 0
		)
		INSERT INTO cached_leaderboard (period_type, period_key, user_id, total_stars, rank, updated_at)
		SELECT $1, $2, user_id, total_stars, rank, NOW()
		FROM ranked
		ON CONFLICT (period_type, period_key, user_id)
		DO UPDATE SET total_stars = EXCLUDED.total_stars, rank = EXCLUDED.rank, updated_at = NOW()
	`
	_, err := r.db.Exec(ctx, query, string(period), periodKey, since)
	return err
}

// GetTopNForPeriod returns the top N users for badge awards
func (r *GamificationRepository) GetTopNForPeriod(ctx context.Context, period domain.LeaderboardPeriod, periodStart time.Time, n int) ([]domain.LeaderboardEntry, error) {
	periodKey := r.formatPeriodKey(period, periodStart)

	query := `
		SELECT
			cl.user_id,
			CASE
				WHEN u.privacy_mode = TRUE THEN 'Anonymous Student #' || u.anonymous_number
				ELSE COALESCE(u.name, 'Unknown User')
			END as display_name,
			u.avatar_url,
			cl.total_stars,
			cl.rank
		FROM cached_leaderboard cl
		JOIN users u ON cl.user_id = u.id
		WHERE cl.period_type = $1 AND cl.period_key = $2
		ORDER BY cl.rank ASC
		LIMIT $3
	`
	rows, err := r.db.Query(ctx, query, string(period), periodKey, n)
	if err != nil {
		return nil, fmt.Errorf("failed to get top N: %w", err)
	}
	defer rows.Close()

	var entries []domain.LeaderboardEntry
	for rows.Next() {
		var e domain.LeaderboardEntry
		if err := rows.Scan(&e.UserID, &e.DisplayName, &e.AvatarURL, &e.TotalStars, &e.Rank); err != nil {
			return nil, fmt.Errorf("failed to scan entry: %w", err)
		}
		entries = append(entries, e)
	}

	return entries, nil
}

// ============================================
// BADGES
// ============================================

// AwardBadge awards a badge to a user
func (r *GamificationRepository) AwardBadge(ctx context.Context, badge *domain.UserBadge) error {
	query := `
		INSERT INTO user_badges (user_id, badge_type, period_start, rank_position, stars_earned, awarded_at)
		VALUES ($1, $2, $3, $4, $5, NOW())
		ON CONFLICT (user_id, badge_type, period_start) DO NOTHING
		RETURNING id, awarded_at
	`
	err := r.db.QueryRow(ctx, query,
		badge.UserID,
		badge.BadgeType,
		badge.PeriodStart,
		badge.RankPosition,
		badge.StarsEarned,
	).Scan(&badge.ID, &badge.AwardedAt)

	if err != nil && err != pgx.ErrNoRows {
		return fmt.Errorf("failed to award badge: %w", err)
	}
	return nil
}

// GetUserBadges returns all badges for a user
func (r *GamificationRepository) GetUserBadges(ctx context.Context, userID int64) ([]domain.UserBadge, error) {
	query := `
		SELECT id, user_id, badge_type, period_start, rank_position, stars_earned, awarded_at
		FROM user_badges
		WHERE user_id = $1
		ORDER BY awarded_at DESC
	`
	rows, err := r.db.Query(ctx, query, userID)
	if err != nil {
		return nil, fmt.Errorf("failed to get user badges: %w", err)
	}
	defer rows.Close()

	var badges []domain.UserBadge
	for rows.Next() {
		var b domain.UserBadge
		if err := rows.Scan(&b.ID, &b.UserID, &b.BadgeType, &b.PeriodStart, &b.RankPosition, &b.StarsEarned, &b.AwardedAt); err != nil {
			return nil, fmt.Errorf("failed to scan badge: %w", err)
		}
		badges = append(badges, b)
	}

	return badges, nil
}

// GetUserBadgeTypes returns badge type names for a user (for leaderboard display)
func (r *GamificationRepository) GetUserBadgeTypes(ctx context.Context, userID int64) ([]string, error) {
	query := `
		SELECT DISTINCT badge_type
		FROM user_badges
		WHERE user_id = $1
		ORDER BY badge_type
	`
	rows, err := r.db.Query(ctx, query, userID)
	if err != nil {
		return nil, fmt.Errorf("failed to get user badge types: %w", err)
	}
	defer rows.Close()

	var badges []string
	for rows.Next() {
		var badge string
		if err := rows.Scan(&badge); err != nil {
			return nil, fmt.Errorf("failed to scan badge type: %w", err)
		}
		badges = append(badges, badge)
	}

	return badges, nil
}

// ============================================
// PRIVACY
// ============================================

// UpdatePrivacyMode updates the user's privacy mode setting
func (r *GamificationRepository) UpdatePrivacyMode(ctx context.Context, userID int64, anonymous bool) error {
	query := `UPDATE users SET privacy_mode = $2 WHERE id = $1`
	_, err := r.db.Exec(ctx, query, userID, anonymous)
	if err != nil {
		return fmt.Errorf("failed to update privacy mode: %w", err)
	}
	return nil
}

// GetPrivacyMode returns the user's current privacy mode setting
func (r *GamificationRepository) GetPrivacyMode(ctx context.Context, userID int64) (bool, error) {
	var privacyMode bool
	query := `SELECT privacy_mode FROM users WHERE id = $1`
	if err := r.db.QueryRow(ctx, query, userID).Scan(&privacyMode); err != nil {
		return false, fmt.Errorf("failed to get privacy mode: %w", err)
	}
	return privacyMode, nil
}

// ============================================
// HELPER FUNCTIONS
// ============================================

func (r *GamificationRepository) getPeriodKey(period domain.LeaderboardPeriod) string {
	now := time.Now().In(TunisiaLocation)
	return r.formatPeriodKey(period, now)
}

func (r *GamificationRepository) formatPeriodKey(period domain.LeaderboardPeriod, t time.Time) string {
	t = t.In(TunisiaLocation)
	switch period {
	case domain.PeriodMonthly:
		return t.Format("2006-01")
	case domain.PeriodAllTime:
		return "all"
	default:
		return "unknown"
	}
}

func (r *GamificationRepository) getPeriodStart(period domain.LeaderboardPeriod) time.Time {
	now := time.Now().In(TunisiaLocation)
	switch period {
	case domain.PeriodMonthly:
		return time.Date(now.Year(), now.Month(), 1, 0, 0, 0, 0, TunisiaLocation)
	case domain.PeriodAllTime:
		return time.Time{}
	default:
		return time.Time{}
	}
}

// ============================================
// BATCH OPERATIONS (for populating badges in leaderboard)
// ============================================

// GetBadgesForUsers returns badges for multiple users at once
func (r *GamificationRepository) GetBadgesForUsers(ctx context.Context, userIDs []int64) (map[int64][]string, error) {
	if len(userIDs) == 0 {
		return make(map[int64][]string), nil
	}

	query := `
		SELECT user_id, badge_type
		FROM user_badges
		WHERE user_id = ANY($1)
	`
	rows, err := r.db.Query(ctx, query, userIDs)
	if err != nil {
		return nil, fmt.Errorf("failed to get badges for users: %w", err)
	}
	defer rows.Close()

	result := make(map[int64][]string)
	for rows.Next() {
		var userID int64
		var badgeType string
		if err := rows.Scan(&userID, &badgeType); err != nil {
			return nil, fmt.Errorf("failed to scan badge: %w", err)
		}
		result[userID] = append(result[userID], badgeType)
	}

	return result, nil
}

// AddStarsWithTransaction inserts a star transaction and updates user total atomically
func (r *GamificationRepository) AddStarsWithTransaction(ctx context.Context, tx *domain.StarTransaction) (int64, error) {
	dbTx, err := r.db.Begin(ctx)
	if err != nil {
		return 0, fmt.Errorf("failed to begin transaction: %w", err)
	}
	defer dbTx.Rollback(ctx)

	// Insert star transaction
	insertQuery := `
		INSERT INTO star_transactions (user_id, amount, source_type, source_id, metadata, created_at)
		VALUES ($1, $2, $3, $4, $5, NOW())
		RETURNING id, created_at
	`
	metadata := []byte("{}")
	if tx.Metadata != nil {
		metadata = tx.Metadata
	}

	err = dbTx.QueryRow(ctx, insertQuery,
		tx.UserID,
		tx.Amount,
		tx.SourceType,
		tx.SourceID,
		metadata,
	).Scan(&tx.ID, &tx.CreatedAt)

	if err != nil {
		return 0, fmt.Errorf("failed to insert star transaction: %w", err)
	}

	// Update user's cached total
	updateQuery := `
		UPDATE users
		SET total_stars_cached = total_stars_cached + $2
		WHERE id = $1
		RETURNING total_stars_cached
	`
	var newTotal int64
	if err := dbTx.QueryRow(ctx, updateQuery, tx.UserID, tx.Amount).Scan(&newTotal); err != nil {
		return 0, fmt.Errorf("failed to update user total: %w", err)
	}

	if err := dbTx.Commit(ctx); err != nil {
		return 0, fmt.Errorf("failed to commit transaction: %w", err)
	}

	return newTotal, nil
}

// GetStarHistory returns recent star transactions for a user
func (r *GamificationRepository) GetStarHistory(ctx context.Context, userID int64, limit int) ([]domain.StarTransaction, error) {
	query := `
		SELECT id, user_id, amount, source_type, source_id, metadata, created_at
		FROM star_transactions
		WHERE user_id = $1
		ORDER BY created_at DESC
		LIMIT $2
	`
	rows, err := r.db.Query(ctx, query, userID, limit)
	if err != nil {
		return nil, fmt.Errorf("failed to get star history: %w", err)
	}
	defer rows.Close()

	var transactions []domain.StarTransaction
	for rows.Next() {
		var t domain.StarTransaction
		var metadata []byte
		if err := rows.Scan(&t.ID, &t.UserID, &t.Amount, &t.SourceType, &t.SourceID, &metadata, &t.CreatedAt); err != nil {
			return nil, fmt.Errorf("failed to scan transaction: %w", err)
		}
		if metadata != nil {
			t.Metadata = json.RawMessage(metadata)
		}
		transactions = append(transactions, t)
	}

	return transactions, nil
}

// ============================================
// FACULTY & NATIONAL LEADERBOARDS
// ============================================

// GetFacultyLeaderboard returns leaderboard for a specific faculty
func (r *GamificationRepository) GetFacultyLeaderboard(
	ctx context.Context,
	faculty domain.StudentFaculty,
	period domain.LeaderboardPeriod,
	limit, offset int,
) ([]domain.LeaderboardEntry, int, error) {
	periodKey := r.getPeriodKey(period)

	// Get total count (only top 20)
	var total int
	countQuery := `
		SELECT COUNT(DISTINCT user_id)
		FROM cached_leaderboard
		WHERE scope_type = 'faculty'
		  AND faculty = $1
		  AND period_type = $2
		  AND period_key = $3
		  AND rank <= 20
	`
	if err := r.db.QueryRow(ctx, countQuery, string(faculty), string(period), periodKey).Scan(&total); err != nil {
		return nil, 0, fmt.Errorf("failed to count faculty leaderboard: %w", err)
	}

	// Get entries (only top 20)
	query := `
		SELECT
			cl.user_id,
			CASE
				WHEN u.privacy_mode = TRUE THEN 'Anonymous Student #' || u.anonymous_number::TEXT
				ELSE COALESCE(u.first_name || ' ' || u.last_name, 'Unknown User')
			END as display_name,
			u.profile_picture_url,
			s.faculty,
			cl.total_stars,
			cl.rank
		FROM cached_leaderboard cl
		JOIN users u ON cl.user_id = u.id
		JOIN students s ON u.id = s.user_id
		WHERE cl.scope_type = 'faculty'
		  AND cl.faculty = $1
		  AND cl.period_type = $2
		  AND cl.period_key = $3
		  AND cl.rank <= 20
		ORDER BY cl.rank ASC
		LIMIT $4 OFFSET $5
	`

	rows, err := r.db.Query(ctx, query, string(faculty), string(period), periodKey, limit, offset)
	if err != nil {
		return nil, 0, fmt.Errorf("failed to get faculty leaderboard: %w", err)
	}
	defer rows.Close()

	var entries []domain.LeaderboardEntry
	for rows.Next() {
		var e domain.LeaderboardEntry
		var rank int
		var facultyStr string
		if err := rows.Scan(&e.UserID, &e.DisplayName, &e.AvatarURL, &facultyStr, &e.TotalStars, &rank); err != nil {
			return nil, 0, fmt.Errorf("failed to scan entry: %w", err)
		}
		e.Rank = &rank
		e.Faculty = &facultyStr
		e.Badges = []string{}
		entries = append(entries, e)
	}

	return entries, total, nil
}

// GetNationalLeaderboard returns national leaderboard across all faculties
func (r *GamificationRepository) GetNationalLeaderboard(
	ctx context.Context,
	period domain.LeaderboardPeriod,
	limit, offset int,
) ([]domain.LeaderboardEntry, int, error) {
	periodKey := r.getPeriodKey(period)

	// Get total count (only top 50)
	var total int
	countQuery := `
		SELECT COUNT(DISTINCT user_id)
		FROM cached_leaderboard
		WHERE scope_type = 'national'
		  AND period_type = $1
		  AND period_key = $2
		  AND rank <= 50
	`
	if err := r.db.QueryRow(ctx, countQuery, string(period), periodKey).Scan(&total); err != nil {
		return nil, 0, fmt.Errorf("failed to count national leaderboard: %w", err)
	}

	// Get entries (only top 50)
	query := `
		SELECT
			cl.user_id,
			CASE
				WHEN u.privacy_mode = TRUE THEN 'Anonymous Student #' || u.anonymous_number::TEXT
				ELSE COALESCE(u.first_name || ' ' || u.last_name, 'Unknown User')
			END as display_name,
			u.profile_picture_url,
			s.faculty,
			cl.total_stars,
			cl.rank
		FROM cached_leaderboard cl
		JOIN users u ON cl.user_id = u.id
		LEFT JOIN students s ON u.id = s.user_id
		WHERE cl.scope_type = 'national'
		  AND cl.period_type = $1
		  AND cl.period_key = $2
		  AND cl.rank <= 50
		ORDER BY cl.rank ASC
		LIMIT $3 OFFSET $4
	`

	rows, err := r.db.Query(ctx, query, string(period), periodKey, limit, offset)
	if err != nil {
		return nil, 0, fmt.Errorf("failed to get national leaderboard: %w", err)
	}
	defer rows.Close()

	var entries []domain.LeaderboardEntry
	for rows.Next() {
		var e domain.LeaderboardEntry
		var rank int
		var facultyStr *string
		if err := rows.Scan(&e.UserID, &e.DisplayName, &e.AvatarURL, &facultyStr, &e.TotalStars, &rank); err != nil {
			return nil, 0, fmt.Errorf("failed to scan entry: %w", err)
		}
		e.Rank = &rank
		e.Faculty = facultyStr
		e.Badges = []string{}
		entries = append(entries, e)
	}

	return entries, total, nil
}

// GetUserFacultyRank returns user's rank within their faculty
func (r *GamificationRepository) GetUserFacultyRank(
	ctx context.Context,
	userID int64,
	period domain.LeaderboardPeriod,
) (*int, int64, error) {
	periodKey := r.getPeriodKey(period)

	query := `
		SELECT cl.rank, cl.total_stars
		FROM cached_leaderboard cl
		WHERE cl.scope_type = 'faculty'
		  AND cl.period_type = $1
		  AND cl.period_key = $2
		  AND cl.user_id = $3
		  AND cl.rank <= 20
	`

	var rank int
	var stars int64
	err := r.db.QueryRow(ctx, query, string(period), periodKey, userID).Scan(&rank, &stars)
	if err != nil {
		if err == pgx.ErrNoRows {
			// User not in top 20, return nil rank
			return nil, 0, nil
		}
		return nil, 0, fmt.Errorf("failed to get user faculty rank: %w", err)
	}
	return &rank, stars, nil
}

// GetUserNationalRank returns user's national rank
func (r *GamificationRepository) GetUserNationalRank(
	ctx context.Context,
	userID int64,
	period domain.LeaderboardPeriod,
) (*int, int64, error) {
	periodKey := r.getPeriodKey(period)

	query := `
		SELECT cl.rank, cl.total_stars
		FROM cached_leaderboard cl
		WHERE cl.scope_type = 'national'
		  AND cl.period_type = $1
		  AND cl.period_key = $2
		  AND cl.user_id = $3
		  AND cl.rank <= 50
	`

	var rank int
	var stars int64
	err := r.db.QueryRow(ctx, query, string(period), periodKey, userID).Scan(&rank, &stars)
	if err != nil {
		if err == pgx.ErrNoRows {
			return nil, 0, nil
		}
		return nil, 0, fmt.Errorf("failed to get user national rank: %w", err)
	}
	return &rank, stars, nil
}

// RefreshFacultyLeaderboards refreshes cached leaderboards for all faculties
func (r *GamificationRepository) RefreshFacultyLeaderboards(ctx context.Context) error {
	faculties := []domain.StudentFaculty{
		domain.FacultyTunis,
		domain.FacultyMonastir,
		domain.FacultySousse,
		domain.FacultySfax,
	}
	periods := []domain.LeaderboardPeriod{domain.PeriodMonthly, domain.PeriodAllTime}

	for _, faculty := range faculties {
		for _, period := range periods {
			if err := r.refreshFacultyPeriodLeaderboard(ctx, faculty, period); err != nil {
				return fmt.Errorf("failed to refresh %s %s leaderboard: %w", faculty, period, err)
			}
		}
	}

	return nil
}

// refreshFacultyPeriodLeaderboard refreshes a specific faculty+period leaderboard
func (r *GamificationRepository) refreshFacultyPeriodLeaderboard(
	ctx context.Context,
	faculty domain.StudentFaculty,
	period domain.LeaderboardPeriod,
) error {
	periodKey := r.getPeriodKey(period)
	since := r.getPeriodStart(period)

	var query string
	var args []interface{}

	if period == domain.PeriodAllTime {
		query = `
			WITH ranked AS (
				SELECT
					st.user_id,
					SUM(st.amount) as total_stars,
					ROW_NUMBER() OVER (ORDER BY SUM(st.amount) DESC, MIN(st.created_at) ASC) as rank
				FROM star_transactions st
				JOIN students s ON st.user_id = s.user_id
				WHERE s.faculty = $3
				GROUP BY st.user_id
				HAVING SUM(st.amount) > 0
			)
			INSERT INTO cached_leaderboard (scope_type, faculty, period_type, period_key, user_id, total_stars, rank, updated_at)
			SELECT 'faculty', $3, $1, $2, user_id, total_stars, rank, NOW()
			FROM ranked
			WHERE rank <= 20
			ON CONFLICT (scope_type, faculty, period_type, period_key, user_id)
			DO UPDATE SET total_stars = EXCLUDED.total_stars, rank = EXCLUDED.rank, updated_at = NOW()
		`
		args = []interface{}{string(period), periodKey, string(faculty)}
	} else {
		query = `
			WITH ranked AS (
				SELECT
					st.user_id,
					SUM(st.amount) as total_stars,
					ROW_NUMBER() OVER (ORDER BY SUM(st.amount) DESC, MIN(st.created_at) ASC) as rank
				FROM star_transactions st
				JOIN students s ON st.user_id = s.user_id
				WHERE s.faculty = $3 AND st.created_at >= $4
				GROUP BY st.user_id
				HAVING SUM(st.amount) > 0
			)
			INSERT INTO cached_leaderboard (scope_type, faculty, period_type, period_key, user_id, total_stars, rank, updated_at)
			SELECT 'faculty', $3, $1, $2, user_id, total_stars, rank, NOW()
			FROM ranked
			WHERE rank <= 20
			ON CONFLICT (scope_type, faculty, period_type, period_key, user_id)
			DO UPDATE SET total_stars = EXCLUDED.total_stars, rank = EXCLUDED.rank, updated_at = NOW()
		`
		args = []interface{}{string(period), periodKey, string(faculty), since}
	}

	_, err := r.db.Exec(ctx, query, args...)
	return err
}

// RefreshNationalLeaderboards refreshes cached national leaderboards
func (r *GamificationRepository) RefreshNationalLeaderboards(ctx context.Context) error {
	periods := []domain.LeaderboardPeriod{domain.PeriodMonthly, domain.PeriodAllTime}

	for _, period := range periods {
		if err := r.refreshNationalPeriodLeaderboard(ctx, period); err != nil {
			return fmt.Errorf("failed to refresh national %s leaderboard: %w", period, err)
		}
	}

	return nil
}

// refreshNationalPeriodLeaderboard refreshes a specific national period leaderboard
func (r *GamificationRepository) refreshNationalPeriodLeaderboard(
	ctx context.Context,
	period domain.LeaderboardPeriod,
) error {
	periodKey := r.getPeriodKey(period)
	since := r.getPeriodStart(period)

	var query string
	var args []interface{}

	if period == domain.PeriodAllTime {
		query = `
			WITH ranked AS (
				SELECT
					user_id,
					SUM(amount) as total_stars,
					ROW_NUMBER() OVER (ORDER BY SUM(amount) DESC, MIN(created_at) ASC) as rank
				FROM star_transactions
				GROUP BY user_id
				HAVING SUM(amount) > 0
			)
			INSERT INTO cached_leaderboard (scope_type, faculty, period_type, period_key, user_id, total_stars, rank, updated_at)
			SELECT 'national', NULL, $1, $2, user_id, total_stars, rank, NOW()
			FROM ranked
			WHERE rank <= 50
			ON CONFLICT (scope_type, faculty, period_type, period_key, user_id)
			DO UPDATE SET total_stars = EXCLUDED.total_stars, rank = EXCLUDED.rank, updated_at = NOW()
		`
		args = []interface{}{string(period), periodKey}
	} else {
		query = `
			WITH ranked AS (
				SELECT
					user_id,
					SUM(amount) as total_stars,
					ROW_NUMBER() OVER (ORDER BY SUM(amount) DESC, MIN(created_at) ASC) as rank
				FROM star_transactions
				WHERE created_at >= $3
				GROUP BY user_id
				HAVING SUM(amount) > 0
			)
			INSERT INTO cached_leaderboard (scope_type, faculty, period_type, period_key, user_id, total_stars, rank, updated_at)
			SELECT 'national', NULL, $1, $2, user_id, total_stars, rank, NOW()
			FROM ranked
			WHERE rank <= 50
			ON CONFLICT (scope_type, faculty, period_type, period_key, user_id)
			DO UPDATE SET total_stars = EXCLUDED.total_stars, rank = EXCLUDED.rank, updated_at = NOW()
		`
		args = []interface{}{string(period), periodKey, since}
	}

	_, err := r.db.Exec(ctx, query, args...)
	return err
}
