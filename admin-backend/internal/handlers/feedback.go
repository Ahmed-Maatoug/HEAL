package handlers

import (
	"net/http"

	"github.com/neurovers/heal/admin-backend/internal/domain"
	"github.com/neurovers/heal/admin-backend/internal/repository"
)

type FeedbackHandler struct {
	repo *repository.FeedbackRepository
}

func NewFeedbackHandler(repo *repository.FeedbackRepository) *FeedbackHandler {
	return &FeedbackHandler{repo: repo}
}

// ============================================
// REVIEWS
// ============================================

func (h *FeedbackHandler) GetAllReviews(w http.ResponseWriter, r *http.Request) {
	params := domain.NewPaginationParams(
		ParseIntQuery(r, "page", 1),
		ParseIntQuery(r, "pageSize", 20),
	)

	var isApproved *bool
	approvedParam := ParseStringQuery(r, "isApproved", "")
	if approvedParam == "true" {
		b := true
		isApproved = &b
	} else if approvedParam == "false" {
		b := false
		isApproved = &b
	}

	result, err := h.repo.GetAllReviews(r.Context(), params, isApproved)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteSuccess(w, result)
}

func (h *FeedbackHandler) GetReviewByID(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "invalid review id")
		return
	}

	review, err := h.repo.GetReviewByID(r.Context(), id)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteSuccess(w, review)
}

type UpdateReviewRequest struct {
	IsApproved bool    `json:"isApproved"`
	IsFeatured bool    `json:"isFeatured"`
	AdminNotes *string `json:"adminNotes,omitempty"`
}

func (h *FeedbackHandler) UpdateReview(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "invalid review id")
		return
	}

	var req UpdateReviewRequest
	if err := DecodeJSON(r, &req); err != nil {
		WriteBadRequest(w, "invalid request body")
		return
	}

	if err := h.repo.UpdateReview(r.Context(), id, req.IsApproved, req.IsFeatured, req.AdminNotes); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteMessage(w, "review updated successfully")
}

func (h *FeedbackHandler) DeleteReview(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "invalid review id")
		return
	}

	if err := h.repo.DeleteReview(r.Context(), id); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteMessage(w, "review deleted successfully")
}

// ============================================
// ERROR REPORTS
// ============================================

func (h *FeedbackHandler) GetAllErrorReports(w http.ResponseWriter, r *http.Request) {
	params := domain.NewPaginationParams(
		ParseIntQuery(r, "page", 1),
		ParseIntQuery(r, "pageSize", 20),
	)
	status := ParseStringQuery(r, "status", "")
	category := ParseStringQuery(r, "category", "")

	result, err := h.repo.GetAllErrorReports(r.Context(), params, status, category)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteSuccess(w, result)
}

func (h *FeedbackHandler) GetErrorReportByID(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "invalid error report id")
		return
	}

	report, err := h.repo.GetErrorReportByID(r.Context(), id)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteSuccess(w, report)
}

type UpdateErrorReportRequest struct {
	Status     string  `json:"status"`
	AdminNotes *string `json:"adminNotes,omitempty"`
}

func (h *FeedbackHandler) UpdateErrorReportStatus(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "invalid error report id")
		return
	}

	var req UpdateErrorReportRequest
	if err := DecodeJSON(r, &req); err != nil {
		WriteBadRequest(w, "invalid request body")
		return
	}

	// TODO: Get actual admin user ID from auth context
	var resolvedBy *int64
	if req.Status == "resolved" || req.Status == "rejected" {
		adminID := int64(1) // Placeholder - should come from auth middleware
		resolvedBy = &adminID
	}

	if err := h.repo.UpdateErrorReportStatus(r.Context(), id, req.Status, req.AdminNotes, resolvedBy); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteMessage(w, "error report updated successfully")
}

func (h *FeedbackHandler) DeleteErrorReport(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "invalid error report id")
		return
	}

	if err := h.repo.DeleteErrorReport(r.Context(), id); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteMessage(w, "error report deleted successfully")
}

// ============================================
// UNIVERSITY CHANGE REQUESTS
// ============================================

func (h *FeedbackHandler) GetAllUniversityChangeRequests(w http.ResponseWriter, r *http.Request) {
	params := domain.NewPaginationParams(
		ParseIntQuery(r, "page", 1),
		ParseIntQuery(r, "pageSize", 20),
	)
	status := ParseStringQuery(r, "status", "")

	result, err := h.repo.GetAllUniversityChangeRequests(r.Context(), params, status)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteSuccess(w, result)
}

func (h *FeedbackHandler) GetUniversityChangeRequestByID(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "invalid request id")
		return
	}

	request, err := h.repo.GetUniversityChangeRequestByID(r.Context(), id)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteSuccess(w, request)
}

type ProcessUniversityChangeRequestRequest struct {
	Status     string  `json:"status"`
	AdminNotes *string `json:"adminNotes,omitempty"`
}

func (h *FeedbackHandler) ProcessUniversityChangeRequest(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "invalid request id")
		return
	}

	var req ProcessUniversityChangeRequestRequest
	if err := DecodeJSON(r, &req); err != nil {
		WriteBadRequest(w, "invalid request body")
		return
	}

	if req.Status != "approved" && req.Status != "rejected" {
		WriteBadRequest(w, "status must be 'approved' or 'rejected'")
		return
	}

	// TODO: Get actual admin user ID from auth context
	processedBy := int64(1) // Placeholder - should come from auth middleware

	if err := h.repo.ProcessUniversityChangeRequest(r.Context(), id, req.Status, req.AdminNotes, processedBy); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteMessage(w, "request processed successfully")
}

func (h *FeedbackHandler) DeleteUniversityChangeRequest(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "invalid request id")
		return
	}

	if err := h.repo.DeleteUniversityChangeRequest(r.Context(), id); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteMessage(w, "request deleted successfully")
}

// ============================================
// STATS
// ============================================

func (h *FeedbackHandler) GetStats(w http.ResponseWriter, r *http.Request) {
	stats, err := h.repo.GetFeedbackStats(r.Context())
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteSuccess(w, stats)
}
