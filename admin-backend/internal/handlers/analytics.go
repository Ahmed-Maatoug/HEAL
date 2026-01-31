package handlers

import (
	"net/http"

	"github.com/neurovers/heal/admin-backend/internal/repository"
)

type AnalyticsHandler struct {
	repo *repository.AnalyticsRepository
}

func NewAnalyticsHandler(repo *repository.AnalyticsRepository) *AnalyticsHandler {
	return &AnalyticsHandler{repo: repo}
}

// GET /admin/v1/analytics/overview
func (h *AnalyticsHandler) GetOverview(w http.ResponseWriter, r *http.Request) {
	overview, err := h.repo.GetOverview(r.Context())
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteSuccess(w, overview)
}

// GET /admin/v1/analytics/engagement
func (h *AnalyticsHandler) GetEngagementStats(w http.ResponseWriter, r *http.Request) {
	stats, err := h.repo.GetEngagementStats(r.Context())
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteSuccess(w, stats)
}

// GET /admin/v1/analytics/engagement/trend
func (h *AnalyticsHandler) GetActiveUsersTrend(w http.ResponseWriter, r *http.Request) {
	days := ParseIntQuery(r, "days", 30)
	trend, err := h.repo.GetActiveUsersTrend(r.Context(), days)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteSuccess(w, trend)
}

// GET /admin/v1/analytics/learning
func (h *AnalyticsHandler) GetLearningStats(w http.ResponseWriter, r *http.Request) {
	stats, err := h.repo.GetLearningStats(r.Context())
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteSuccess(w, stats)
}

// GET /admin/v1/analytics/learning/exam-scores
func (h *AnalyticsHandler) GetExamScoresTrend(w http.ResponseWriter, r *http.Request) {
	days := ParseIntQuery(r, "days", 30)
	trend, err := h.repo.GetExamScoresTrend(r.Context(), days)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteSuccess(w, trend)
}

// GET /admin/v1/analytics/learning/by-specialty
func (h *AnalyticsHandler) GetProgressBySpecialty(w http.ResponseWriter, r *http.Request) {
	progress, err := h.repo.GetProgressBySpecialty(r.Context())
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteSuccess(w, progress)
}

// GET /admin/v1/analytics/revenue
func (h *AnalyticsHandler) GetRevenueStats(w http.ResponseWriter, r *http.Request) {
	stats, err := h.repo.GetRevenueStats(r.Context())
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteSuccess(w, stats)
}

// GET /admin/v1/analytics/revenue/trend
func (h *AnalyticsHandler) GetRevenueTrend(w http.ResponseWriter, r *http.Request) {
	days := ParseIntQuery(r, "days", 30)
	trend, err := h.repo.GetRevenueTrend(r.Context(), days)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteSuccess(w, trend)
}

// GET /admin/v1/analytics/revenue/by-plan
func (h *AnalyticsHandler) GetSubscriptionsByPlan(w http.ResponseWriter, r *http.Request) {
	stats, err := h.repo.GetSubscriptionsByPlan(r.Context())
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteSuccess(w, stats)
}
