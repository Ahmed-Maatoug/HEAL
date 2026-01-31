package service

import (
	"context"
	"encoding/json"
	"fmt"
	"log"
	"sync"
	"time"

	"github.com/neurovers/heal/backend/internal/domain"
	"github.com/neurovers/heal/backend/internal/events"
	"github.com/neurovers/heal/backend/internal/repository"
	"github.com/redis/go-redis/v9"
)

// GamificationService handles star awards, leaderboards, and badges
// It subscribes to achievement events and awards stars accordingly
type GamificationService struct {
	repo    *repository.GamificationRepository
	redis   *redis.Client
	emitter events.EventEmitter
	mu      sync.RWMutex
}

// NewGamificationService creates a new GamificationService and subscribes to events
func NewGamificationService(
	repo *repository.GamificationRepository,
	redisClient *redis.Client,
	emitter events.EventEmitter,
) *GamificationService {
	svc := &GamificationService{
		repo:    repo,
		redis:   redisClient,
		emitter: emitter,
	}

	// Subscribe to achievement events
	svc.registerEventHandlers()

	log.Println("[GamificationService] Initialized and subscribed to achievement events")

	return svc
}

// registerEventHandlers subscribes to achievement events that award stars
func (s *GamificationService) registerEventHandlers() {
	// Subscribe to specific achievement events
	s.emitter.Subscribe(events.EventExamCompleted, events.HandlerFunc(s.handleExamCompleted))
	s.emitter.Subscribe(events.EventCourseCompleted, events.HandlerFunc(s.handleCourseCompleted))
	s.emitter.Subscribe(events.EventSeriesCompleted, events.HandlerFunc(s.handleSeriesCompleted))
	s.emitter.Subscribe(events.EventStreakMilestone, events.HandlerFunc(s.handleStreakMilestone))
}

// ============================================
// EVENT HANDLERS
// ============================================

// handleExamCompleted awards stars for exam completion
func (s *GamificationService) handleExamCompleted(ctx context.Context, event events.Event) error {
	// Only award for passed exams
	passed, ok := event.Payload["passed"].(bool)
	if !ok || !passed {
		return nil
	}

	// Extract exam info from payload
	correctCount := 0
	if c, ok := event.Payload["correctCount"].(int); ok {
		correctCount = c
	} else if c, ok := event.Payload["correctCount"].(float64); ok {
		correctCount = int(c)
	}

	score := 0.0
	if s, ok := event.Payload["score"].(float64); ok {
		score = s
	}

	maxScore := 100.0
	if m, ok := event.Payload["maxScore"].(float64); ok {
		maxScore = m
	}

	// Calculate stars
	totalStars := domain.CalculateExamStars(correctCount, score, maxScore)

	if totalStars <= 0 {
		return nil
	}

	// Get source info for metadata
	examTitle := "Exam"
	if t, ok := event.Payload["examTitle"].(string); ok {
		examTitle = t
	}

	var examID *int64
	if id, ok := event.Payload["examId"].(int64); ok {
		examID = &id
	} else if id, ok := event.Payload["examId"].(float64); ok {
		idInt := int64(id)
		examID = &idInt
	}

	// Create metadata
	metadata, _ := json.Marshal(map[string]interface{}{
		"examTitle":    examTitle,
		"correctCount": correctCount,
		"score":        score,
		"maxScore":     maxScore,
	})

	return s.awardStars(ctx, event.UserID, totalStars, domain.StarSourceQCMCorrect, examID, metadata, examTitle)
}

// handleCourseCompleted awards stars for course completion
func (s *GamificationService) handleCourseCompleted(ctx context.Context, event events.Event) error {
	courseName := "Course"
	if n, ok := event.Payload["courseName"].(string); ok {
		courseName = n
	}

	var courseID *int64
	if id, ok := event.Payload["courseId"].(int64); ok {
		courseID = &id
	} else if id, ok := event.Payload["courseId"].(float64); ok {
		idInt := int64(id)
		courseID = &idInt
	}

	metadata, _ := json.Marshal(map[string]interface{}{
		"courseName": courseName,
	})

	return s.awardStars(ctx, event.UserID, domain.StarRules.CourseCompletion, domain.StarSourceCourseComplete, courseID, metadata, courseName)
}

// handleSeriesCompleted awards stars for series completion
func (s *GamificationService) handleSeriesCompleted(ctx context.Context, event events.Event) error {
	seriesName := "Series"
	if n, ok := event.Payload["seriesName"].(string); ok {
		seriesName = n
	}

	var seriesID *int64
	if id, ok := event.Payload["seriesId"].(int64); ok {
		seriesID = &id
	} else if id, ok := event.Payload["seriesId"].(float64); ok {
		idInt := int64(id)
		seriesID = &idInt
	}

	metadata, _ := json.Marshal(map[string]interface{}{
		"seriesName": seriesName,
	})

	return s.awardStars(ctx, event.UserID, domain.StarRules.SeriesCompletion, domain.StarSourceSeriesComplete, seriesID, metadata, seriesName)
}

// handleStreakMilestone awards bonus stars for streak achievements
func (s *GamificationService) handleStreakMilestone(ctx context.Context, event events.Event) error {
	days := 0
	if d, ok := event.Payload["days"].(int); ok {
		days = d
	} else if d, ok := event.Payload["days"].(float64); ok {
		days = int(d)
	}

	var stars int
	switch {
	case days >= 30:
		stars = domain.StarRules.StreakMilestone30Day
	case days >= 7:
		stars = domain.StarRules.StreakMilestone7Day
	default:
		return nil
	}

	metadata, _ := json.Marshal(map[string]interface{}{
		"streakDays": days,
	})

	sourceName := fmt.Sprintf("%d Day Streak", days)
	return s.awardStars(ctx, event.UserID, stars, domain.StarSourceStreakBonus, nil, metadata, sourceName)
}

// ============================================
// CORE STAR AWARD LOGIC
// ============================================

// awardStars inserts a star transaction and emits the award event
func (s *GamificationService) awardStars(
	ctx context.Context,
	userID int64,
	amount int,
	sourceType domain.StarSourceType,
	sourceID *int64,
	metadata json.RawMessage,
	sourceName string,
) error {
	if amount <= 0 {
		return nil
	}

	// Create transaction
	tx := &domain.StarTransaction{
		UserID:     userID,
		Amount:     amount,
		SourceType: sourceType,
		SourceID:   sourceID,
		Metadata:   metadata,
	}

	// Insert transaction and update user's cached total atomically
	newTotal, err := s.repo.AddStarsWithTransaction(ctx, tx)
	if err != nil {
		log.Printf("[GamificationService] Failed to award stars: %v", err)
		return fmt.Errorf("failed to award stars: %w", err)
	}

	log.Printf("[GamificationService] Awarded %d stars to user %d (new total: %d) for %s",
		amount, userID, newTotal, sourceName)

	// Update Redis cache
	s.updateRedisStars(ctx, userID, newTotal)

	// Emit star award event for frontend animation
	s.emitter.Emit(ctx, events.NewEvent(
		events.EventStarsAwarded,
		userID,
		map[string]interface{}{
			"amount":     amount,
			"newTotal":   newTotal,
			"sourceType": string(sourceType),
			"sourceName": sourceName,
			"animate":    true,
		},
	))

	// Publish to Redis for WebSocket real-time delivery
	s.publishStarAward(ctx, userID, amount, newTotal, sourceType, sourceName)

	return nil
}

// ============================================
// REDIS CACHING
// ============================================

// updateRedisStars updates the user's star count in Redis
func (s *GamificationService) updateRedisStars(ctx context.Context, userID int64, totalStars int64) {
	cacheKey := fmt.Sprintf("user:stars:%d", userID)
	if err := s.redis.Set(ctx, cacheKey, totalStars, 5*time.Minute).Err(); err != nil {
		log.Printf("[GamificationService] Failed to update Redis stars cache: %v", err)
	}

	// Also update the daily/weekly/monthly sorted sets
	now := time.Now().In(repository.TunisiaLocation)

	// Daily leaderboard
	dailyKey := fmt.Sprintf("leaderboard:daily:%s", now.Format("2006-01-02"))
	s.redis.ZIncrBy(ctx, dailyKey, float64(totalStars), fmt.Sprintf("%d", userID))
	s.redis.Expire(ctx, dailyKey, 48*time.Hour)

	// Weekly leaderboard
	year, week := now.ISOWeek()
	weeklyKey := fmt.Sprintf("leaderboard:weekly:%d-W%02d", year, week)
	s.redis.ZIncrBy(ctx, weeklyKey, float64(totalStars), fmt.Sprintf("%d", userID))
	s.redis.Expire(ctx, weeklyKey, 8*24*time.Hour)

	// Monthly leaderboard
	monthlyKey := fmt.Sprintf("leaderboard:monthly:%s", now.Format("2006-01"))
	s.redis.ZIncrBy(ctx, monthlyKey, float64(totalStars), fmt.Sprintf("%d", userID))
	s.redis.Expire(ctx, monthlyKey, 32*24*time.Hour)

	// All-time leaderboard
	s.redis.ZIncrBy(ctx, "leaderboard:all_time", float64(totalStars), fmt.Sprintf("%d", userID))
}

// GetCachedStars returns the user's star count from Redis cache
func (s *GamificationService) GetCachedStars(ctx context.Context, userID int64) (int64, bool) {
	cacheKey := fmt.Sprintf("user:stars:%d", userID)
	val, err := s.redis.Get(ctx, cacheKey).Int64()
	if err != nil {
		return 0, false
	}
	return val, true
}

// InvalidateStarsCache removes the user's star cache
func (s *GamificationService) InvalidateStarsCache(ctx context.Context, userID int64) {
	cacheKey := fmt.Sprintf("user:stars:%d", userID)
	s.redis.Del(ctx, cacheKey)
}

// publishStarAward publishes a star award to Redis pub/sub for WebSocket delivery
func (s *GamificationService) publishStarAward(
	ctx context.Context,
	userID int64,
	amount int,
	newTotal int64,
	sourceType domain.StarSourceType,
	sourceName string,
) {
	channel := fmt.Sprintf("stars:%d", userID)

	awardEvent := domain.StarAwardEvent{
		UserID:     userID,
		Amount:     amount,
		NewTotal:   newTotal,
		SourceType: sourceType,
		SourceName: sourceName,
		Animate:    true,
	}

	data, err := json.Marshal(awardEvent)
	if err != nil {
		log.Printf("[GamificationService] Failed to marshal star award event: %v", err)
		return
	}

	if err := s.redis.Publish(ctx, channel, data).Err(); err != nil {
		log.Printf("[GamificationService] Failed to publish star award: %v", err)
	}
}

// ============================================
// LEADERBOARD METHODS
// ============================================

// GetLeaderboard returns the leaderboard for a given period
func (s *GamificationService) GetLeaderboard(ctx context.Context, period domain.LeaderboardPeriod, limit, offset int) (*domain.LeaderboardResponse, error) {
	entries, total, err := s.repo.GetLeaderboard(ctx, period, limit, offset)
	if err != nil {
		return nil, err
	}

	// Batch fetch badges for all users
	userIDs := make([]int64, len(entries))
	for i, e := range entries {
		userIDs[i] = e.UserID
	}

	badgesMap, err := s.repo.GetBadgesForUsers(ctx, userIDs)
	if err != nil {
		log.Printf("[GamificationService] Failed to fetch badges: %v", err)
		badgesMap = make(map[int64][]string)
	}

	// Populate badges for each entry
	for i := range entries {
		if badges, ok := badgesMap[entries[i].UserID]; ok {
			entries[i].Badges = badges
		} else {
			entries[i].Badges = []string{}
		}
	}

	return &domain.LeaderboardResponse{
		Entries:    entries,
		TotalCount: total,
	}, nil
}

// GetFacultyLeaderboard returns the leaderboard for a specific faculty
func (s *GamificationService) GetFacultyLeaderboard(
	ctx context.Context,
	faculty domain.StudentFaculty,
	period domain.LeaderboardPeriod,
	limit, offset int,
) (*domain.LeaderboardResponse, error) {
	entries, total, err := s.repo.GetFacultyLeaderboard(ctx, faculty, period, limit, offset)
	if err != nil {
		return nil, err
	}

	// Batch fetch badges for all users
	userIDs := make([]int64, len(entries))
	for i, e := range entries {
		userIDs[i] = e.UserID
	}

	badgesMap, err := s.repo.GetBadgesForUsers(ctx, userIDs)
	if err != nil {
		log.Printf("[GamificationService] Failed to fetch badges: %v", err)
		badgesMap = make(map[int64][]string)
	}

	// Populate badges for each entry
	for i := range entries {
		if badges, ok := badgesMap[entries[i].UserID]; ok {
			entries[i].Badges = badges
		} else {
			entries[i].Badges = []string{}
		}
	}

	facultyStr := string(faculty)
	return &domain.LeaderboardResponse{
		Entries:    entries,
		TotalCount: total,
		Scope:      "faculty",
		Faculty:    &facultyStr,
	}, nil
}

// GetNationalLeaderboard returns the national leaderboard across all faculties
func (s *GamificationService) GetNationalLeaderboard(
	ctx context.Context,
	period domain.LeaderboardPeriod,
	limit, offset int,
) (*domain.LeaderboardResponse, error) {
	entries, total, err := s.repo.GetNationalLeaderboard(ctx, period, limit, offset)
	if err != nil {
		return nil, err
	}

	// Batch fetch badges for all users
	userIDs := make([]int64, len(entries))
	for i, e := range entries {
		userIDs[i] = e.UserID
	}

	badgesMap, err := s.repo.GetBadgesForUsers(ctx, userIDs)
	if err != nil {
		log.Printf("[GamificationService] Failed to fetch badges: %v", err)
		badgesMap = make(map[int64][]string)
	}

	// Populate badges for each entry
	for i := range entries {
		if badges, ok := badgesMap[entries[i].UserID]; ok {
			entries[i].Badges = badges
		} else {
			entries[i].Badges = []string{}
		}
	}

	return &domain.LeaderboardResponse{
		Entries:    entries,
		TotalCount: total,
		Scope:      "national",
		Faculty:    nil,
	}, nil
}

// GetUserRankInfo returns the user's rank info for the header stats pill
func (s *GamificationService) GetUserRankInfo(ctx context.Context, userID int64) (*domain.UserRankInfo, error) {
	return s.repo.GetUserRankInfo(ctx, userID)
}

// MarkCurrentUser marks the current user in the leaderboard response
func (s *GamificationService) MarkCurrentUser(resp *domain.LeaderboardResponse, currentUserID int64) {
	for i := range resp.Entries {
		if resp.Entries[i].UserID == currentUserID {
			resp.Entries[i].IsCurrentUser = true
			resp.CurrentUserEntry = &resp.Entries[i]
			break
		}
	}
}

// ============================================
// BADGE METHODS
// ============================================

// AwardBadge awards a badge to a user
func (s *GamificationService) AwardBadge(ctx context.Context, userID int64, badgeType domain.BadgeType, periodStart time.Time, rank int, starsEarned int64) error {
	badge := &domain.UserBadge{
		UserID:       userID,
		BadgeType:    badgeType,
		PeriodStart:  periodStart,
		RankPosition: rank,
		StarsEarned:  starsEarned,
	}

	if err := s.repo.AwardBadge(ctx, badge); err != nil {
		return err
	}

	log.Printf("[GamificationService] Awarded %s badge to user %d (rank %d)", badgeType, userID, rank)

	// Emit badge award event
	s.emitter.Emit(ctx, events.NewEvent(
		events.EventBadgeAwarded,
		userID,
		map[string]interface{}{
			"badgeType":    string(badgeType),
			"periodStart":  periodStart.Format("2006-01-02"),
			"rankPosition": rank,
			"starsEarned":  starsEarned,
		},
	))

	return nil
}

// GetUserBadges returns all badges for a user
func (s *GamificationService) GetUserBadges(ctx context.Context, userID int64) ([]domain.UserBadge, error) {
	return s.repo.GetUserBadges(ctx, userID)
}

// ============================================
// PRIVACY METHODS
// ============================================

// UpdatePrivacyMode updates the user's privacy mode setting
func (s *GamificationService) UpdatePrivacyMode(ctx context.Context, userID int64, anonymous bool) error {
	return s.repo.UpdatePrivacyMode(ctx, userID, anonymous)
}

// ============================================
// REFRESH METHODS (Called by cron jobs)
// ============================================

// RefreshLeaderboards refreshes all cached leaderboards (faculty + national)
func (s *GamificationService) RefreshLeaderboards(ctx context.Context) error {
	log.Println("[GamificationService] Refreshing faculty and national leaderboards...")

	// Refresh faculty leaderboards
	if err := s.repo.RefreshFacultyLeaderboards(ctx); err != nil {
		log.Printf("[GamificationService] Failed to refresh faculty leaderboards: %v", err)
		return err
	}

	// Refresh national leaderboards
	if err := s.repo.RefreshNationalLeaderboards(ctx); err != nil {
		log.Printf("[GamificationService] Failed to refresh national leaderboards: %v", err)
		return err
	}

	log.Println("[GamificationService] Leaderboards refreshed successfully")
	return nil
}

// AwardFacultyBadges awards badges to top 3 per faculty for the last month
func (s *GamificationService) AwardFacultyBadges(ctx context.Context) error {
	now := time.Now().In(repository.TunisiaLocation)
	firstOfLastMonth := time.Date(now.Year(), now.Month()-1, 1, 0, 0, 0, 0, repository.TunisiaLocation)

	faculties := []domain.StudentFaculty{
		domain.FacultyTunis,
		domain.FacultyMonastir,
		domain.FacultySousse,
		domain.FacultySfax,
	}

	for _, faculty := range faculties {
		top3, _, err := s.repo.GetFacultyLeaderboard(ctx, faculty, domain.PeriodMonthly, 3, 0)
		if err != nil {
			log.Printf("[GamificationService] Failed to get top 3 for %s: %v", faculty, err)
			continue
		}

		for _, entry := range top3 {
			if entry.Rank != nil && *entry.Rank <= 3 {
				if err := s.AwardBadge(ctx, entry.UserID, domain.BadgeFacultyChampion, firstOfLastMonth, *entry.Rank, entry.TotalStars); err != nil {
					log.Printf("[GamificationService] Failed to award faculty badge to user %d: %v", entry.UserID, err)
				}
			}
		}
	}

	return nil
}

// AwardNationalBadges awards badges to top 3 national for the last month
func (s *GamificationService) AwardNationalBadges(ctx context.Context) error {
	now := time.Now().In(repository.TunisiaLocation)
	firstOfLastMonth := time.Date(now.Year(), now.Month()-1, 1, 0, 0, 0, 0, repository.TunisiaLocation)

	top3, _, err := s.repo.GetNationalLeaderboard(ctx, domain.PeriodMonthly, 3, 0)
	if err != nil {
		return fmt.Errorf("failed to get national top 3: %w", err)
	}

	for _, entry := range top3 {
		if entry.Rank != nil && *entry.Rank <= 3 {
			if err := s.AwardBadge(ctx, entry.UserID, domain.BadgeNationalLegend, firstOfLastMonth, *entry.Rank, entry.TotalStars); err != nil {
				log.Printf("[GamificationService] Failed to award national badge to user %d: %v", entry.UserID, err)
			} else {
				log.Printf("[GamificationService] User %d is national legend (rank %d)", entry.UserID, *entry.Rank)
			}
		}
	}

	return nil
}

// ============================================
// STAR HISTORY
// ============================================

// GetStarHistory returns recent star transactions for a user
func (s *GamificationService) GetStarHistory(ctx context.Context, userID int64, limit int) ([]domain.StarTransaction, error) {
	return s.repo.GetStarHistory(ctx, userID, limit)
}
