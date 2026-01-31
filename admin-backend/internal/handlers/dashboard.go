package handlers

import (
	"net/http"

	"github.com/neurovers/heal/admin-backend/internal/repository"
)

type DashboardHandler struct {
	repo *repository.DashboardRepository
}

func NewDashboardHandler(repo *repository.DashboardRepository) *DashboardHandler {
	return &DashboardHandler{repo: repo}
}

func (h *DashboardHandler) GetStats(w http.ResponseWriter, r *http.Request) {
	stats, err := h.repo.GetStats(r.Context())
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteSuccess(w, stats)
}

func (h *DashboardHandler) GetRecentActivity(w http.ResponseWriter, r *http.Request) {
	limit := ParseIntQuery(r, "limit", 10)
	activities, err := h.repo.GetRecentActivity(r.Context(), limit)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteSuccess(w, activities)
}
