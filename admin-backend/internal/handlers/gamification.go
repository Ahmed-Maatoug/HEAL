package handlers

import (
	"net/http"

	"github.com/neurovers/heal/admin-backend/internal/domain"
	"github.com/neurovers/heal/admin-backend/internal/repository"
)

type GamificationHandler struct {
	repo *repository.GamificationRepository
}

func NewGamificationHandler(repo *repository.GamificationRepository) *GamificationHandler {
	return &GamificationHandler{repo: repo}
}

// GET /admin/v1/gamification/stats
func (h *GamificationHandler) GetStats(w http.ResponseWriter, r *http.Request) {
	stats, err := h.repo.GetStats(r.Context())
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteSuccess(w, stats)
}

// GET /admin/v1/gamification/stars
func (h *GamificationHandler) GetStarTransactions(w http.ResponseWriter, r *http.Request) {
	page := ParseIntQuery(r, "page", 1)
	pageSize := ParseIntQuery(r, "pageSize", 20)
	params := domain.NewPaginationParams(page, pageSize)

	result, err := h.repo.GetStarTransactions(r.Context(), params)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}

	WriteSuccess(w, result)
}

// GET /admin/v1/gamification/stars/trend
func (h *GamificationHandler) GetStarTrend(w http.ResponseWriter, r *http.Request) {
	days := ParseIntQuery(r, "days", 30)

	trend, err := h.repo.GetStarTrend(r.Context(), days)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}

	WriteSuccess(w, trend)
}

// GET /admin/v1/gamification/stars/by-source
func (h *GamificationHandler) GetStarsBySource(w http.ResponseWriter, r *http.Request) {
	result, err := h.repo.GetStarsBySource(r.Context())
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}

	WriteSuccess(w, result)
}

// GET /admin/v1/gamification/badges
func (h *GamificationHandler) GetAllBadges(w http.ResponseWriter, r *http.Request) {
	page := ParseIntQuery(r, "page", 1)
	pageSize := ParseIntQuery(r, "pageSize", 20)
	params := domain.NewPaginationParams(page, pageSize)

	result, err := h.repo.GetAllBadges(r.Context(), params)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}

	WriteSuccess(w, result)
}

// GET /admin/v1/gamification/leaderboard
func (h *GamificationHandler) GetLeaderboard(w http.ResponseWriter, r *http.Request) {
	periodType := ParseStringQuery(r, "period", "weekly")
	limit := ParseIntQuery(r, "limit", 50)

	entries, err := h.repo.GetLeaderboard(r.Context(), periodType, limit)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}

	WriteSuccess(w, entries)
}
