package handlers

import (
	"net/http"

	"github.com/neurovers/heal/admin-backend/internal/domain"
	"github.com/neurovers/heal/admin-backend/internal/repository"
)

type NotificationHandler struct {
	repo *repository.NotificationRepository
}

func NewNotificationHandler(repo *repository.NotificationRepository) *NotificationHandler {
	return &NotificationHandler{repo: repo}
}

func (h *NotificationHandler) GetAll(w http.ResponseWriter, r *http.Request) {
	params := domain.NewPaginationParams(
		ParseIntQuery(r, "page", 1),
		ParseIntQuery(r, "pageSize", 20),
	)
	category := ParseStringQuery(r, "category", "")

	result, err := h.repo.GetAll(r.Context(), params, category)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteSuccess(w, result)
}

type BroadcastRequest struct {
	Type      string  `json:"type"`
	Category  string  `json:"category"`
	Title     string  `json:"title"`
	Message   string  `json:"message"`
	ActionURL *string `json:"actionUrl"`
}

func (h *NotificationHandler) Broadcast(w http.ResponseWriter, r *http.Request) {
	var req BroadcastRequest
	if err := DecodeJSON(r, &req); err != nil {
		WriteBadRequest(w, "invalid request body")
		return
	}

	if req.Title == "" || req.Message == "" {
		WriteBadRequest(w, "title and message are required")
		return
	}

	notifType := domain.NotificationType(req.Type)
	if notifType == "" {
		notifType = domain.NotificationTypeSystem
	}

	category := domain.NotificationCategory(req.Category)
	if category == "" {
		category = domain.NotificationCategorySystem
	}

	count, err := h.repo.Broadcast(r.Context(), notifType, category, req.Title, req.Message, req.ActionURL)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteSuccess(w, map[string]interface{}{
		"sentCount": count,
		"message":   "notification broadcast successfully",
	})
}

type SendToUsersRequest struct {
	UserIDs   []int64 `json:"userIds"`
	Type      string  `json:"type"`
	Category  string  `json:"category"`
	Title     string  `json:"title"`
	Message   string  `json:"message"`
	ActionURL *string `json:"actionUrl"`
}

func (h *NotificationHandler) SendToUsers(w http.ResponseWriter, r *http.Request) {
	var req SendToUsersRequest
	if err := DecodeJSON(r, &req); err != nil {
		WriteBadRequest(w, "invalid request body")
		return
	}

	if len(req.UserIDs) == 0 {
		WriteBadRequest(w, "at least one userId is required")
		return
	}
	if req.Title == "" || req.Message == "" {
		WriteBadRequest(w, "title and message are required")
		return
	}

	notifType := domain.NotificationType(req.Type)
	if notifType == "" {
		notifType = domain.NotificationTypeInfo
	}

	category := domain.NotificationCategory(req.Category)
	if category == "" {
		category = domain.NotificationCategorySystem
	}

	if err := h.repo.SendToUsers(r.Context(), req.UserIDs, notifType, category, req.Title, req.Message, req.ActionURL); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteSuccess(w, map[string]interface{}{
		"sentCount": len(req.UserIDs),
		"message":   "notifications sent successfully",
	})
}

func (h *NotificationHandler) Delete(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "invalid notification id")
		return
	}

	if err := h.repo.Delete(r.Context(), id); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteMessage(w, "notification deleted successfully")
}
