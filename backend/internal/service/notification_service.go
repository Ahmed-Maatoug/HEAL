package service

import (
	"context"
	"encoding/json"
	"fmt"
	"log"
	"time"

	"github.com/neurovers/heal/backend/internal/domain"
	"github.com/neurovers/heal/backend/internal/events"
	"github.com/neurovers/heal/backend/internal/repository"
	"github.com/redis/go-redis/v9"
)

// NotificationService is the central service for creating and managing notifications
// It subscribes to domain events and automatically creates appropriate notifications
type NotificationService struct {
	notifRepo *repository.NotificationRepository
	redis     *redis.Client
	emitter   events.EventEmitter
}

// NewNotificationService creates a new NotificationService and subscribes to events
func NewNotificationService(
	notifRepo *repository.NotificationRepository,
	redisClient *redis.Client,
	emitter events.EventEmitter,
) *NotificationService {
	svc := &NotificationService{
		notifRepo: notifRepo,
		redis:     redisClient,
		emitter:   emitter,
	}

	// Subscribe to all events for notification creation
	svc.registerEventHandlers()

	log.Println("[NotificationService] Initialized and subscribed to events")

	return svc
}

// registerEventHandlers subscribes to all domain events
func (s *NotificationService) registerEventHandlers() {
	// Use SubscribeAll to catch all events
	s.emitter.SubscribeAll(s)
}

// HandleEvent implements events.EventHandler
// This is called for every domain event and creates appropriate notifications
func (s *NotificationService) HandleEvent(ctx context.Context, event events.Event) error {
	notification := s.eventToNotification(event)
	if notification == nil {
		// Event doesn't require a notification
		return nil
	}

	// Create notification in DB
	if err := s.notifRepo.Create(ctx, notification); err != nil {
		return fmt.Errorf("failed to create notification: %w", err)
	}

	log.Printf("[NotificationService] Created %s notification for user %d",
		notification.Type, notification.UserID)

	// Invalidate Redis cache for unread count
	s.InvalidateUnreadCount(ctx, event.UserID)

	// Publish to Redis for real-time WebSocket delivery
	s.publishToWebSocket(ctx, notification)

	return nil
}

// eventToNotification transforms a domain event into a notification
func (s *NotificationService) eventToNotification(event events.Event) *domain.Notification {
	var title, message string
	var notifType domain.NotificationType
	var category domain.NotificationCategory
	var priority domain.Priority = domain.PriorityMedium
	var actionURL *string

	switch event.Type {
	// ===== ONBOARDING EVENTS =====
	case events.EventUserRegistered:
		title = "Welcome to HEAL!"
		message = "Your learning journey begins now. Start exploring courses and track your progress."
		notifType = domain.NotificationTypeWelcome
		category = domain.CategoryOnboarding
		url := "/dashboard"
		actionURL = &url

	case events.EventOnboardingComplete:
		title = "Profile Complete!"
		message = "Great job setting up your profile. You're all set to start learning."
		notifType = domain.NotificationTypeOnboardingComplete
		category = domain.CategoryOnboarding

	// ===== SECURITY EVENTS =====
	case events.EventPasswordChanged:
		title = "Password Updated"
		message = "Your password has been successfully changed. If you didn't make this change, please contact support immediately."
		notifType = domain.NotificationTypePasswordUpdated
		category = domain.CategorySecurity
		priority = domain.PriorityHigh

	case events.EventProfileUpdated:
		title = "Profile Updated"
		message = "Your profile information has been updated."
		notifType = domain.NotificationTypeProfileUpdated
		category = domain.CategorySecurity

	case events.EventTwoFactorEnabled:
		title = "Two-Factor Authentication Enabled"
		message = "Your account is now more secure with 2FA. You'll need your authenticator app for future logins."
		notifType = domain.NotificationTypeTwoFactorEnabled
		category = domain.CategorySecurity
		priority = domain.PriorityHigh
		url := "/settings/security"
		actionURL = &url

	case events.EventTwoFactorDisabled:
		title = "Two-Factor Authentication Disabled"
		message = "2FA has been disabled on your account. Consider re-enabling it for better security."
		notifType = domain.NotificationTypeTwoFactorDisabled
		category = domain.CategorySecurity
		priority = domain.PriorityHigh

	case events.EventSocialAccountLinked:
		provider := "social"
		if p, ok := event.Payload["provider"].(string); ok {
			provider = p
		}
		title = "Account Linked"
		message = fmt.Sprintf("Your %s account has been successfully linked.", provider)
		notifType = domain.NotificationTypeAccountLinked
		category = domain.CategorySecurity

	case events.EventLoginNewDevice:
		device := "new device"
		if d, ok := event.Payload["device"].(string); ok {
			device = d
		}
		title = "New Login Detected"
		message = fmt.Sprintf("A new login was detected from %s. If this wasn't you, please secure your account.", device)
		notifType = domain.NotificationTypeLoginNewDevice
		category = domain.CategorySecurity
		priority = domain.PriorityHigh

	// ===== ACHIEVEMENT EVENTS =====
	case events.EventCourseCompleted:
		courseName := "a course"
		if name, ok := event.Payload["courseName"].(string); ok {
			courseName = name
		}
		title = "Course Completed!"
		message = fmt.Sprintf("Congratulations! You've completed %s. Keep up the great work!", courseName)
		notifType = domain.NotificationTypeCourseCompleted
		category = domain.CategoryAchievement
		priority = domain.PriorityHigh
		if courseURL, ok := event.Payload["courseUrl"].(string); ok {
			actionURL = &courseURL
		}

	case events.EventSeriesCompleted:
		seriesName := "a series"
		if name, ok := event.Payload["seriesName"].(string); ok {
			seriesName = name
		}
		title = "Series Completed!"
		message = fmt.Sprintf("Amazing! You've mastered the %s series. You're making excellent progress!", seriesName)
		notifType = domain.NotificationTypeSeriesCompleted
		category = domain.CategoryAchievement
		priority = domain.PriorityHigh

	case events.EventObjectiveCompleted:
		objectiveName := "an objective"
		if name, ok := event.Payload["objectiveName"].(string); ok {
			objectiveName = name
		}
		title = "Objective Achieved!"
		message = fmt.Sprintf("You've completed %s. One step closer to your learning goals!", objectiveName)
		notifType = domain.NotificationTypeObjectiveCompleted
		category = domain.CategoryAchievement

	case events.EventLessonCompleted:
		lessonName := "a lesson"
		if name, ok := event.Payload["lessonName"].(string); ok {
			lessonName = name
		}
		title = "Lesson Complete"
		message = fmt.Sprintf("Well done! You've finished %s.", lessonName)
		notifType = domain.NotificationTypeLessonCompleted
		category = domain.CategoryAchievement

	case events.EventExamCompleted:
		examTitle := "an exam"
		if name, ok := event.Payload["examTitle"].(string); ok {
			examTitle = name
		}
		passed := false
		if p, ok := event.Payload["passed"].(bool); ok {
			passed = p
		}
		if passed {
			title = "Exam Passed!"
			message = fmt.Sprintf("Congratulations! You passed %s. Great work!", examTitle)
			priority = domain.PriorityHigh
		} else {
			title = "Exam Completed"
			message = fmt.Sprintf("You've completed %s. Review your results and try again!", examTitle)
		}
		notifType = domain.NotificationTypeExamCompleted
		category = domain.CategoryAchievement
		if examURL, ok := event.Payload["examUrl"].(string); ok {
			actionURL = &examURL
		}

	case events.EventStreakMilestone:
		days := 7
		if d, ok := event.Payload["days"].(int); ok {
			days = d
		}
		title = fmt.Sprintf("%d Day Streak!", days)
		message = fmt.Sprintf("You've been learning for %d days in a row. Incredible dedication!", days)
		notifType = domain.NotificationTypeStreakMilestone
		category = domain.CategoryAchievement
		priority = domain.PriorityHigh

	case events.EventFlashcardMastery:
		deckName := "a deck"
		if name, ok := event.Payload["deckName"].(string); ok {
			deckName = name
		}
		title = "Flashcard Mastery!"
		message = fmt.Sprintf("You've mastered all cards in %s. Your memory is on fire!", deckName)
		notifType = domain.NotificationTypeFlashcardMastery
		category = domain.CategoryAchievement

	// ===== BILLING EVENTS =====
	case events.EventPaymentSuccess:
		amount := ""
		if a, ok := event.Payload["amount"].(string); ok {
			amount = a
		}
		title = "Payment Successful"
		if amount != "" {
			message = fmt.Sprintf("Your payment of %s has been processed successfully.", amount)
		} else {
			message = "Your payment has been processed successfully. Thank you!"
		}
		notifType = domain.NotificationTypePaymentSuccess
		category = domain.CategoryBilling
		url := "/subscription"
		actionURL = &url

	case events.EventSubscriptionExpiring:
		daysLeft := 7
		if d, ok := event.Payload["daysLeft"].(int); ok {
			daysLeft = d
		}
		title = "Subscription Expiring Soon"
		message = fmt.Sprintf("Your subscription expires in %d days. Renew now to keep access to all features.", daysLeft)
		notifType = domain.NotificationTypeSubscriptionExpiry
		category = domain.CategoryBilling
		priority = domain.PriorityHigh
		url := "/subscription"
		actionURL = &url

	case events.EventSubscriptionRenewed:
		title = "Subscription Renewed"
		message = "Your subscription has been renewed. Enjoy continued access to all features!"
		notifType = domain.NotificationTypeSubscriptionRenewed
		category = domain.CategoryBilling
		url := "/subscription"
		actionURL = &url

	case events.EventSubscriptionUpdated:
		planName := "your plan"
		if name, ok := event.Payload["planName"].(string); ok {
			planName = name
		}
		title = "Subscription Updated"
		message = fmt.Sprintf("Your subscription has been updated to %s.", planName)
		notifType = domain.NotificationTypeSubscriptionUpdated
		category = domain.CategoryBilling
		url := "/subscription"
		actionURL = &url

	case events.EventTrialEnding:
		daysLeft := 3
		if d, ok := event.Payload["daysLeft"].(int); ok {
			daysLeft = d
		}
		title = "Trial Ending Soon"
		message = fmt.Sprintf("Your free trial ends in %d days. Subscribe now to keep learning!", daysLeft)
		notifType = domain.NotificationTypeTrialEnding
		category = domain.CategoryBilling
		priority = domain.PriorityHigh
		url := "/subscription"
		actionURL = &url

	default:
		// Unknown event type, don't create notification
		return nil
	}

	// Convert payload to metadata JSON
	var metadata json.RawMessage
	if event.Payload != nil {
		data, _ := json.Marshal(event.Payload)
		metadata = data
	}

	return &domain.Notification{
		UserID:    event.UserID,
		Title:     title,
		Message:   message,
		Type:      notifType,
		Category:  category,
		Priority:  priority,
		ActionURL: actionURL,
		Metadata:  metadata,
	}
}

// GetUnreadCount returns the cached unread count or fetches from DB
func (s *NotificationService) GetUnreadCount(ctx context.Context, userID int64) (int, error) {
	cacheKey := fmt.Sprintf("notif:unread:%d", userID)

	// Try cache first
	count, err := s.redis.Get(ctx, cacheKey).Int()
	if err == nil {
		return count, nil
	}

	// Cache miss - fetch from DB
	dbCount, err := s.notifRepo.GetUnreadCount(ctx, userID)
	if err != nil {
		return 0, err
	}

	// Cache for 5 minutes
	s.redis.Set(ctx, cacheKey, dbCount, 5*time.Minute)

	return dbCount, nil
}

// InvalidateUnreadCount removes the cached unread count
func (s *NotificationService) InvalidateUnreadCount(ctx context.Context, userID int64) {
	cacheKey := fmt.Sprintf("notif:unread:%d", userID)
	if err := s.redis.Del(ctx, cacheKey).Err(); err != nil {
		log.Printf("[NotificationService] Failed to invalidate cache for user %d: %v", userID, err)
	}
}

// publishToWebSocket publishes the notification to Redis for WebSocket delivery
func (s *NotificationService) publishToWebSocket(ctx context.Context, notification *domain.Notification) {
	if s.redis == nil {
		return
	}

	channel := fmt.Sprintf("notifications:%d", notification.UserID)
	data, err := json.Marshal(notification)
	if err != nil {
		log.Printf("[NotificationService] Failed to marshal notification: %v", err)
		return
	}

	if err := s.redis.Publish(ctx, channel, data).Err(); err != nil {
		log.Printf("[NotificationService] Failed to publish to WebSocket: %v", err)
	}
}

// CreateNotification creates a notification directly (for admin/system use)
func (s *NotificationService) CreateNotification(ctx context.Context, notification *domain.Notification) error {
	if err := s.notifRepo.Create(ctx, notification); err != nil {
		return fmt.Errorf("failed to create notification: %w", err)
	}

	s.InvalidateUnreadCount(ctx, notification.UserID)
	s.publishToWebSocket(ctx, notification)

	return nil
}

// SendToUser is a convenience method to create a notification for a user
func (s *NotificationService) SendToUser(
	ctx context.Context,
	userID int64,
	title, message string,
	notifType domain.NotificationType,
	category domain.NotificationCategory,
	priority domain.Priority,
	actionURL *string,
) error {
	notification := &domain.Notification{
		UserID:    userID,
		Title:     title,
		Message:   message,
		Type:      notifType,
		Category:  category,
		Priority:  priority,
		ActionURL: actionURL,
	}

	return s.CreateNotification(ctx, notification)
}
