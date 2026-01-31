package handlers

import (
	"net/http"

	"github.com/neurovers/heal/admin-backend/internal/domain"
	"github.com/neurovers/heal/admin-backend/internal/repository"
)

type SubscriptionHandler struct {
	repo *repository.SubscriptionRepository
}

func NewSubscriptionHandler(repo *repository.SubscriptionRepository) *SubscriptionHandler {
	return &SubscriptionHandler{repo: repo}
}

// Subscription Plans

// GET /admin/v1/subscription-plans
func (h *SubscriptionHandler) GetAllPlans(w http.ResponseWriter, r *http.Request) {
	plans, err := h.repo.GetAllPlans(r.Context())
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteSuccess(w, plans)
}

// GET /admin/v1/subscription-plans/{id}
func (h *SubscriptionHandler) GetPlanByID(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "Invalid plan ID")
		return
	}

	plan, err := h.repo.GetPlanByID(r.Context(), id)
	if err != nil {
		WriteNotFound(w, "Plan not found")
		return
	}

	WriteSuccess(w, plan)
}

// POST /admin/v1/subscription-plans
func (h *SubscriptionHandler) CreatePlan(w http.ResponseWriter, r *http.Request) {
	var input domain.CreatePlanInput
	if err := DecodeJSON(r, &input); err != nil {
		WriteBadRequest(w, "Invalid request body")
		return
	}

	plan, err := h.repo.CreatePlan(r.Context(), &input)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}

	WriteCreated(w, plan)
}

// PUT /admin/v1/subscription-plans/{id}
func (h *SubscriptionHandler) UpdatePlan(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "Invalid plan ID")
		return
	}

	var input domain.UpdatePlanInput
	if err := DecodeJSON(r, &input); err != nil {
		WriteBadRequest(w, "Invalid request body")
		return
	}

	plan, err := h.repo.UpdatePlan(r.Context(), id, &input)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}

	WriteSuccess(w, plan)
}

// DELETE /admin/v1/subscription-plans/{id}
func (h *SubscriptionHandler) DeletePlan(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "Invalid plan ID")
		return
	}

	if err := h.repo.DeletePlan(r.Context(), id); err != nil {
		WriteInternalError(w, err.Error())
		return
	}

	WriteMessage(w, "Plan deleted successfully")
}

// Payments

// GET /admin/v1/payments
func (h *SubscriptionHandler) GetAllPayments(w http.ResponseWriter, r *http.Request) {
	page := ParseIntQuery(r, "page", 1)
	pageSize := ParseIntQuery(r, "pageSize", 20)
	params := domain.NewPaginationParams(page, pageSize)

	result, err := h.repo.GetAllPayments(r.Context(), params)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}

	WriteSuccess(w, result)
}

// GET /admin/v1/payments/{id}
func (h *SubscriptionHandler) GetPaymentByID(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "Invalid payment ID")
		return
	}

	payment, err := h.repo.GetPaymentByID(r.Context(), id)
	if err != nil {
		WriteNotFound(w, "Payment not found")
		return
	}

	WriteSuccess(w, payment)
}

// Coupons

// GET /admin/v1/coupons
func (h *SubscriptionHandler) GetAllCoupons(w http.ResponseWriter, r *http.Request) {
	page := ParseIntQuery(r, "page", 1)
	pageSize := ParseIntQuery(r, "pageSize", 20)
	params := domain.NewPaginationParams(page, pageSize)

	result, err := h.repo.GetAllCoupons(r.Context(), params)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}

	WriteSuccess(w, result)
}

// GET /admin/v1/coupons/{id}
func (h *SubscriptionHandler) GetCouponByID(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "Invalid coupon ID")
		return
	}

	coupon, err := h.repo.GetCouponByID(r.Context(), id)
	if err != nil {
		WriteNotFound(w, "Coupon not found")
		return
	}

	WriteSuccess(w, coupon)
}

// POST /admin/v1/coupons
func (h *SubscriptionHandler) CreateCoupon(w http.ResponseWriter, r *http.Request) {
	var input domain.CreateCouponInput
	if err := DecodeJSON(r, &input); err != nil {
		WriteBadRequest(w, "Invalid request body")
		return
	}

	coupon, err := h.repo.CreateCoupon(r.Context(), &input)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}

	WriteCreated(w, coupon)
}

// PUT /admin/v1/coupons/{id}
func (h *SubscriptionHandler) UpdateCoupon(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "Invalid coupon ID")
		return
	}

	var input domain.UpdateCouponInput
	if err := DecodeJSON(r, &input); err != nil {
		WriteBadRequest(w, "Invalid request body")
		return
	}

	coupon, err := h.repo.UpdateCoupon(r.Context(), id, &input)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}

	WriteSuccess(w, coupon)
}

// DELETE /admin/v1/coupons/{id}
func (h *SubscriptionHandler) DeleteCoupon(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "Invalid coupon ID")
		return
	}

	if err := h.repo.DeleteCoupon(r.Context(), id); err != nil {
		WriteInternalError(w, err.Error())
		return
	}

	WriteMessage(w, "Coupon deleted successfully")
}

// GET /admin/v1/coupons/{id}/usage
func (h *SubscriptionHandler) GetCouponUsage(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "Invalid coupon ID")
		return
	}

	usage, err := h.repo.GetCouponUsage(r.Context(), id)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}

	WriteSuccess(w, usage)
}

// Subscriptions List

// GET /admin/v1/subscriptions
func (h *SubscriptionHandler) GetAllSubscriptions(w http.ResponseWriter, r *http.Request) {
	page := ParseIntQuery(r, "page", 1)
	pageSize := ParseIntQuery(r, "pageSize", 20)
	status := ParseStringQuery(r, "status", "")
	params := domain.NewPaginationParams(page, pageSize)

	result, err := h.repo.GetAllSubscriptions(r.Context(), params, status)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}

	WriteSuccess(w, result)
}
