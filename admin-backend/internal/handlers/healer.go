package handlers

import (
	"net/http"
	"strconv"

	"github.com/go-chi/chi/v5"
	"github.com/neurovers/heal/admin-backend/internal/repository"
)

type HealerHandler struct {
	repo *repository.HealerRepository
}

func NewHealerHandler(repo *repository.HealerRepository) *HealerHandler {
	return &HealerHandler{repo: repo}
}

// GET /admin/v1/healer/stats
func (h *HealerHandler) GetStats(w http.ResponseWriter, r *http.Request) {
	stats, err := h.repo.GetStats(r.Context())
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}

	WriteSuccess(w, stats)
}

// GET /admin/v1/healer/user-stats
func (h *HealerHandler) GetUserTokenStats(w http.ResponseWriter, r *http.Request) {
	filter := repository.HealerUserFilter{
		Page:     ParseIntQuery(r, "page", 1),
		PageSize: ParseIntQuery(r, "pageSize", 10),
	}

	stats, err := h.repo.GetUserTokenStats(r.Context(), filter)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}

	WriteSuccess(w, stats)
}

// GET /admin/v1/healer/sessions/{id}
func (h *HealerHandler) GetSessionByID(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(chi.URLParam(r, "id"), 10, 64)
	if err != nil {
		WriteBadRequest(w, "Invalid session ID")
		return
	}

	session, err := h.repo.GetSessionByID(r.Context(), id)
	if err != nil {
		WriteNotFound(w, "Session not found")
		return
	}

	WriteSuccess(w, session)
}

// GET /admin/v1/healer/sessions/{id}/messages
func (h *HealerHandler) GetSessionMessages(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(chi.URLParam(r, "id"), 10, 64)
	if err != nil {
		WriteBadRequest(w, "Invalid session ID")
		return
	}

	messages, err := h.repo.GetSessionMessages(r.Context(), id)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}

	WriteSuccess(w, messages)
}
