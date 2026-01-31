package domain

import (
	"encoding/json"
	"time"
)

// ============================================
// STAR SOURCE TYPES
// ============================================

// StarSourceType represents the origin of star awards
type StarSourceType string

const (
	StarSourceQCMCorrect     StarSourceType = "QCM_CORRECT"
	StarSourceCourseComplete StarSourceType = "COURSE_COMPLETE"
	StarSourceSeriesComplete StarSourceType = "SERIES_COMPLETE"
	StarSourceExamPercentile StarSourceType = "EXAM_PERCENTILE"
	StarSourceStreakBonus    StarSourceType = "STREAK_BONUS"
	StarSourceBadgeBonus     StarSourceType = "BADGE_BONUS"
	StarSourceSeedBonus      StarSourceType = "SEED_BONUS"
)

// ============================================
// LEADERBOARD PERIODS
// ============================================

// LeaderboardPeriod represents time periods for leaderboard
type LeaderboardPeriod string

const (
	PeriodMonthly LeaderboardPeriod = "monthly"
	PeriodAllTime LeaderboardPeriod = "all_time"
)

// Valid returns true if the period is valid
func (p LeaderboardPeriod) Valid() bool {
	switch p {
	case PeriodMonthly, PeriodAllTime:
		return true
	}
	return false
}

// ============================================
// LEADERBOARD SCOPE
// ============================================

// LeaderboardScope represents the scope of ranking
type LeaderboardScope string

const (
	ScopeFaculty  LeaderboardScope = "faculty"
	ScopeNational LeaderboardScope = "national"
)

// Valid returns true if the scope is valid
func (s LeaderboardScope) Valid() bool {
	switch s {
	case ScopeFaculty, ScopeNational:
		return true
	}
	return false
}

// Note: Faculty type is defined as StudentFaculty in user.go
// We'll use StudentFaculty for faculty-scoped leaderboards

// ============================================
// BADGE TYPES
// ============================================

// BadgeType represents achievement badges
type BadgeType string

const (
	BadgeFacultyChampion BadgeType = "FACULTY_CHAMPION" // Top 3 per faculty monthly
	BadgeNationalLegend  BadgeType = "NATIONAL_LEGEND"  // Top 3 national monthly
	BadgeTitanOfMedicine BadgeType = "TITAN_OF_MEDICINE" // Legacy/special badge
)

// BadgeEmoji returns the emoji for display
func (b BadgeType) Emoji() string {
	switch b {
	case BadgeFacultyChampion:
		return "🏆"
	case BadgeNationalLegend:
		return "👑"
	case BadgeTitanOfMedicine:
		return "⚕️"
	default:
		return "🏅"
	}
}

// BadgeColor returns the hex color for display
func (b BadgeType) Color() string {
	switch b {
	case BadgeFacultyChampion:
		return "#3b82f6" // Blue
	case BadgeNationalLegend:
		return "#ef4444" // Red/Gold
	case BadgeTitanOfMedicine:
		return "#8b5cf6" // Purple
	default:
		return "#6b7280"
	}
}

// ============================================
// STAR TRANSACTION
// ============================================

// StarTransaction represents a single star award event
type StarTransaction struct {
	ID         int64           `db:"id" json:"id"`
	UserID     int64           `db:"user_id" json:"userId"`
	Amount     int             `db:"amount" json:"amount"`
	SourceType StarSourceType  `db:"source_type" json:"sourceType"`
	SourceID   *int64          `db:"source_id" json:"sourceId,omitempty"`
	Metadata   json.RawMessage `db:"metadata" json:"metadata,omitempty"`
	CreatedAt  time.Time       `db:"created_at" json:"createdAt"`
}

// ============================================
// CACHED LEADERBOARD
// ============================================

// CachedLeaderboard represents a pre-computed leaderboard entry
type CachedLeaderboard struct {
	ID         int64     `db:"id" json:"id"`
	PeriodType string    `db:"period_type" json:"periodType"`
	PeriodKey  string    `db:"period_key" json:"periodKey"`
	UserID     int64     `db:"user_id" json:"userId"`
	TotalStars int64     `db:"total_stars" json:"totalStars"`
	Rank       int       `db:"rank" json:"rank"`
	UpdatedAt  time.Time `db:"updated_at" json:"updatedAt"`
}

// ============================================
// LEADERBOARD ENTRY (API Response)
// ============================================

// LeaderboardEntry represents a single leaderboard row for API response
type LeaderboardEntry struct {
	UserID        int64     `json:"userId"`
	DisplayName   string    `json:"displayName"`
	AvatarURL     *string   `json:"avatarUrl,omitempty"`
	Faculty       *string   `json:"faculty,omitempty"` // NEW: Faculty for national view
	TotalStars    int64     `json:"totalStars"`
	Rank          *int      `json:"rank,omitempty"` // CHANGED: Nullable - only for top N
	IsCurrentUser bool      `json:"isCurrentUser"`
	Badges        []string  `json:"badges"`
}

// LeaderboardResponse represents the full leaderboard API response
type LeaderboardResponse struct {
	Entries          []LeaderboardEntry  `json:"entries"`
	TotalCount       int                 `json:"totalCount"`
	CurrentUserEntry *LeaderboardEntry   `json:"currentUserEntry,omitempty"`
	Scope            string              `json:"scope"`           // NEW: "faculty" or "national"
	Faculty          *string             `json:"faculty,omitempty"` // NEW: Only for faculty scope
}

// ============================================
// USER RANK INFO (Header Stats)
// ============================================

// UserRankInfo represents the user's gamification stats for the header
type UserRankInfo struct {
	TotalStars          int64       `json:"totalStars"`
	FacultyMonthlyRank  *int        `json:"facultyMonthlyRank,omitempty"`  // NEW: Faculty rank (monthly)
	FacultyAllTimeRank  *int        `json:"facultyAllTimeRank,omitempty"`  // NEW: Faculty rank (all-time)
	NationalMonthlyRank *int        `json:"nationalMonthlyRank,omitempty"` // NEW: National rank (monthly)
	NationalAllTimeRank *int        `json:"nationalAllTimeRank,omitempty"` // NEW: National rank (all-time)
	MonthlyStars        int64       `json:"monthlyStars"`
	Faculty             string      `json:"faculty"` // NEW: User's faculty
	Badges              []UserBadge `json:"badges"`
	PrivacyMode         bool        `json:"privacyMode"`
}

// ============================================
// USER BADGE
// ============================================

// UserBadge represents a badge awarded to a user
type UserBadge struct {
	ID           int64     `db:"id" json:"id"`
	UserID       int64     `db:"user_id" json:"userId"`
	BadgeType    BadgeType `db:"badge_type" json:"badgeType"`
	PeriodStart  time.Time `db:"period_start" json:"periodStart"`
	RankPosition int       `db:"rank_position" json:"rankPosition"`
	StarsEarned  int64     `db:"stars_earned" json:"starsEarned"`
	AwardedAt    time.Time `db:"awarded_at" json:"awardedAt"`
}

// ============================================
// STAR AWARD EVENT (for WebSocket/Animations)
// ============================================

// StarAwardEvent represents a star award event for real-time updates
type StarAwardEvent struct {
	UserID     int64          `json:"userId"`
	Amount     int            `json:"amount"`
	NewTotal   int64          `json:"newTotal"`
	SourceType StarSourceType `json:"sourceType"`
	SourceName string         `json:"sourceName,omitempty"`
	Animate    bool           `json:"animate"`
}

// ============================================
// STAR CALCULATION RULES
// ============================================

// StarRules defines the star award amounts
var StarRules = struct {
	PerCorrectAnswer     int
	CourseCompletion     int
	SeriesCompletion     int
	ExamBonus80Percent   int
	ExamBonus90Percent   int
	StreakMilestone7Day  int
	StreakMilestone30Day int
}{
	PerCorrectAnswer:     10,
	CourseCompletion:     100,
	SeriesCompletion:     150,
	ExamBonus80Percent:   25,
	ExamBonus90Percent:   50,
	StreakMilestone7Day:  50,
	StreakMilestone30Day: 200,
}

// ============================================
// HELPER FUNCTIONS
// ============================================

// CalculateExamStars calculates total stars for an exam submission
func CalculateExamStars(correctCount int, score, maxScore float64) int {
	// Base: 10 stars per correct answer
	baseStars := correctCount * StarRules.PerCorrectAnswer

	// Percentile bonus
	var bonusStars int
	if maxScore > 0 {
		percentile := (score / maxScore) * 100
		if percentile >= 90 {
			bonusStars = StarRules.ExamBonus90Percent
		} else if percentile >= 80 {
			bonusStars = StarRules.ExamBonus80Percent
		}
	}

	return baseStars + bonusStars
}

// GetAnonymousDisplayName returns the anonymous display name for a user
func GetAnonymousDisplayName(anonymousNumber int) string {
	return "Anonymous Student #" + itoa(anonymousNumber)
}

// Simple int to string conversion without importing strconv
func itoa(i int) string {
	if i == 0 {
		return "0"
	}
	neg := i < 0
	if neg {
		i = -i
	}
	var b [20]byte
	bp := len(b)
	for i > 0 {
		bp--
		b[bp] = byte('0' + i%10)
		i /= 10
	}
	if neg {
		bp--
		b[bp] = '-'
	}
	return string(b[bp:])
}
