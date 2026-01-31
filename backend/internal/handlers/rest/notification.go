package rest

import (
	"net/http"
	"strconv"

	"github.com/go-chi/chi/v5"
	"github.com/neurovers/heal/backend/internal/domain"
	"github.com/neurovers/heal/backend/internal/repository"
)

// NotificationHandler handles REST API requests for notifications
type NotificationHandler struct {
	notifRepo *repository.NotificationRepository
}

// NewNotificationHandler creates a new notification handler
func NewNotificationHandler(notifRepo *repository.NotificationRepository) *NotificationHandler {
	return &NotificationHandler{notifRepo: notifRepo}
}

// NotificationResponse is the REST API response format for notifications
type NotificationResponse struct {
	ID              int64   `json:"id"`
	UserID          int64   `json:"user_id"`
	Title           string  `json:"title"`
	Message         string  `json:"message"`
	Type            string  `json:"type"`
	Category        string  `json:"category"`
	IsRead          bool    `json:"is_read"`
	Priority        string  `json:"priority"`
	DeliveryChannel string  `json:"delivery_channel"`
	ActionURL       *string `json:"action_url,omitempty"`
	Metadata        any     `json:"metadata,omitempty"`
	SentAt          string  `json:"sent_at"`
}

// Routes returns the notification routes
func (h *NotificationHandler) Routes() chi.Router {
	r := chi.NewRouter()

	r.Get("/user/{userId}", h.GetByUser)
	r.Get("/user/{userId}/unread", h.GetUnread)
	r.Put("/{id}/read", h.MarkAsRead)
	r.Put("/user/{userId}/read-all", h.MarkAllAsRead)

	return r
}

// GetByUser handles GET /v1/notifications/user/{userId}
func (h *NotificationHandler) GetByUser(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	userIDStr := chi.URLParam(r, "userId")
	userID, err := strconv.ParseInt(userIDStr, 10, 64)
	if err != nil {
		BadRequest(w, "Invalid user ID")
		return
	}

	// Parse pagination params
	limit := 100
	offset := 0
	if l := r.URL.Query().Get("limit"); l != "" {
		if parsed, err := strconv.Atoi(l); err == nil && parsed > 0 {
			limit = parsed
		}
	}
	if o := r.URL.Query().Get("offset"); o != "" {
		if parsed, err := strconv.Atoi(o); err == nil && parsed >= 0 {
			offset = parsed
		}
	}

	notifications, total, err := h.notifRepo.GetByUserID(ctx, userID, limit, offset)
	if err != nil {
		InternalError(w, "Failed to fetch notifications")
		return
	}

	responses := make([]NotificationResponse, len(notifications))
	for i, n := range notifications {
		responses[i] = h.toNotificationResponse(n)
	}

	Paginated(w, responses, total, (offset/limit)+1, limit)
}

// GetUnread handles GET /v1/notifications/user/{userId}/unread
func (h *NotificationHandler) GetUnread(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	userIDStr := chi.URLParam(r, "userId")
	userID, err := strconv.ParseInt(userIDStr, 10, 64)
	if err != nil {
		BadRequest(w, "Invalid user ID")
		return
	}

	notifications, err := h.notifRepo.GetUnreadByUserID(ctx, userID)
	if err != nil {
		InternalError(w, "Failed to fetch unread notifications")
		return
	}

	responses := make([]NotificationResponse, len(notifications))
	for i, n := range notifications {
		responses[i] = h.toNotificationResponse(n)
	}

	Success(w, responses)
}

// MarkAsRead handles PUT /v1/notifications/{id}/read
func (h *NotificationHandler) MarkAsRead(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	idStr := chi.URLParam(r, "id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		BadRequest(w, "Invalid notification ID")
		return
	}

	notification, err := h.notifRepo.MarkAsRead(ctx, id)
	if err != nil {
		InternalError(w, "Failed to mark notification as read")
		return
	}
	if notification == nil {
		NotFound(w, "Notification not found")
		return
	}

	Success(w, h.toNotificationResponse(notification))
}

// MarkAllAsRead handles PUT /v1/notifications/user/{userId}/read-all
func (h *NotificationHandler) MarkAllAsRead(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	userIDStr := chi.URLParam(r, "userId")
	userID, err := strconv.ParseInt(userIDStr, 10, 64)
	if err != nil {
		BadRequest(w, "Invalid user ID")
		return
	}

	count, err := h.notifRepo.MarkAllAsRead(ctx, userID)
	if err != nil {
		InternalError(w, "Failed to mark all notifications as read")
		return
	}

	Success(w, map[string]int{"count": count})
}

// Helper functions

func (h *NotificationHandler) toNotificationResponse(n *domain.Notification) NotificationResponse {
	var metadata any
	if n.Metadata != nil {
		metadata = n.Metadata
	}

	return NotificationResponse{
		ID:              n.ID,
		UserID:          n.UserID,
		Title:           n.Title,
		Message:         n.Message,
		Type:            string(n.Type),
		Category:        string(n.Category),
		IsRead:          n.IsRead,
		Priority:        string(n.Priority),
		DeliveryChannel: "IN_APP", // Default delivery channel
		ActionURL:       n.ActionURL,
		Metadata:        metadata,
		SentAt:          n.SentAt.Format("2006-01-02T15:04:05Z07:00"),
	}
}
