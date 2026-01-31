package events

import (
	"context"
	"time"
)

// EventType represents the type of domain event
type EventType string

const (
	// Onboarding events
	EventUserRegistered     EventType = "user.registered"
	EventOnboardingComplete EventType = "user.onboarding.complete"

	// Security events
	EventPasswordChanged     EventType = "user.password.changed"
	EventProfileUpdated      EventType = "user.profile.updated"
	EventTwoFactorEnabled    EventType = "user.2fa.enabled"
	EventTwoFactorDisabled   EventType = "user.2fa.disabled"
	EventSocialAccountLinked EventType = "user.social.linked"
	EventLoginNewDevice      EventType = "user.login.new_device"

	// Achievement events
	EventCourseCompleted    EventType = "progress.course.completed"
	EventSeriesCompleted    EventType = "progress.series.completed"
	EventObjectiveCompleted EventType = "progress.objective.completed"
	EventLessonCompleted    EventType = "progress.lesson.completed"
	EventExamCompleted      EventType = "progress.exam.completed"
	EventStreakMilestone    EventType = "progress.streak.milestone"
	EventFlashcardMastery   EventType = "progress.flashcard.mastery"

	// Billing events
	EventPaymentSuccess       EventType = "billing.payment.success"
	EventSubscriptionExpiring EventType = "billing.subscription.expiring"
	EventSubscriptionRenewed  EventType = "billing.subscription.renewed"
	EventSubscriptionUpdated  EventType = "billing.subscription.updated"
	EventTrialEnding          EventType = "billing.trial.ending"

	// Gamification events
	EventStarsAwarded EventType = "gamification.stars.awarded"
	EventBadgeAwarded EventType = "gamification.badge.awarded"
	EventRankChanged  EventType = "gamification.rank.changed"
)

// Event represents a domain event that triggers notifications
type Event struct {
	Type      EventType
	UserID    int64
	Timestamp time.Time
	Payload   map[string]interface{}
}

// NewEvent creates a new event with the current timestamp
func NewEvent(eventType EventType, userID int64, payload map[string]interface{}) Event {
	return Event{
		Type:      eventType,
		UserID:    userID,
		Timestamp: time.Now(),
		Payload:   payload,
	}
}

// EventHandler processes events
type EventHandler interface {
	HandleEvent(ctx context.Context, event Event) error
}

// EventEmitter publishes events to subscribers
type EventEmitter interface {
	// Emit publishes an event to all registered handlers
	Emit(ctx context.Context, event Event) error

	// Subscribe registers a handler for a specific event type
	Subscribe(eventType EventType, handler EventHandler)

	// SubscribeAll registers a handler for all event types
	SubscribeAll(handler EventHandler)
}

// HandlerFunc is an adapter to allow using ordinary functions as EventHandler
type HandlerFunc func(ctx context.Context, event Event) error

// HandleEvent implements EventHandler
func (f HandlerFunc) HandleEvent(ctx context.Context, event Event) error {
	return f(ctx, event)
}
