package service

import (
	"context"
	"fmt"
	"time"

	"github.com/google/uuid"
	"github.com/neurovers/heal/backend/internal/config"
	"github.com/neurovers/heal/backend/internal/domain"
	"github.com/neurovers/heal/backend/internal/gateway"
	"github.com/neurovers/heal/backend/internal/repository"
)

type PaymentService struct {
	paymentRepo   *repository.PaymentRepository
	userRepo      *repository.UserRepository
	clictoPayClient *gateway.ClictoPayClient
	config        *config.Config
}

func NewPaymentService(
	paymentRepo *repository.PaymentRepository,
	userRepo *repository.UserRepository,
	cfg *config.Config,
) *PaymentService {
	clictoPayClient := gateway.NewClictoPayClient(gateway.ClictoPayConfig{
		BaseURL:       cfg.Payment.ClictoPay.BaseURL,
		APIKey:        cfg.Payment.ClictoPay.APIKey,
		MerchantID:    cfg.Payment.ClictoPay.MerchantID,
		WebhookSecret: cfg.Payment.ClictoPay.WebhookSecret,
	})

	return &PaymentService{
		paymentRepo:   paymentRepo,
		userRepo:      userRepo,
		clictoPayClient: clictoPayClient,
		config:        cfg,
	}
}

// InitiatePaymentInput contains the input for initiating a payment
type InitiatePaymentInput struct {
	UserID     int64
	PlanID     int64
	Gateway    string // CLICTOPAY, KONNECT, FLOUSI
	CouponCode *string
}

// PaymentInitiation contains the response from payment initiation
type PaymentInitiation struct {
	OrderID    string
	FormURL    string
	MDOrder    string
	ExpiresAt  time.Time
}

// InitiatePayment creates a new payment order and initiates it with the payment gateway
func (s *PaymentService) InitiatePayment(ctx context.Context, input InitiatePaymentInput) (*PaymentInitiation, error) {
	// Get student for the user
	student, err := s.userRepo.GetStudentByUserID(ctx, input.UserID)
	if err != nil {
		return nil, fmt.Errorf("failed to get student: %w", err)
	}
	if student == nil {
		return nil, fmt.Errorf("student not found")
	}

	// Get user for email
	user, err := s.userRepo.GetByID(ctx, input.UserID)
	if err != nil {
		return nil, fmt.Errorf("failed to get user: %w", err)
	}

	// Get subscription plan
	plan, err := s.paymentRepo.GetSubscriptionPlanByID(ctx, input.PlanID)
	if err != nil {
		return nil, fmt.Errorf("failed to get plan: %w", err)
	}
	if plan == nil {
		return nil, fmt.Errorf("subscription plan not found")
	}
	if !plan.IsActive {
		return nil, fmt.Errorf("subscription plan is not active")
	}

	// Calculate amount (apply coupon if provided)
	amount := plan.PriceTND
	var couponID *int64

	if input.CouponCode != nil && *input.CouponCode != "" {
		coupon, err := s.paymentRepo.ValidateCoupon(ctx, *input.CouponCode)
		if err != nil {
			return nil, fmt.Errorf("invalid coupon: %w", err)
		}

		// Apply discount
		if coupon.DiscountType == "PERCENTAGE" {
			discount := amount * (coupon.DiscountValue / 100)
			amount -= discount
		} else { // FIXED
			amount -= coupon.DiscountValue
		}

		if amount < 0 {
			amount = 0
		}

		couponID = &coupon.ID
	}

	// Generate unique order number
	orderNumber := fmt.Sprintf("HEAL-%s", uuid.New().String()[:8])

	// Create payment order record
	order := &domain.PaymentOrder{
		StudentID:          student.ID,
		SubscriptionPlanID: plan.ID,
		Gateway:            input.Gateway,
		OrderNumber:        orderNumber,
		AmountTND:          amount,
		Status:             domain.PaymentOrderStatusPending,
		CouponID:           couponID,
		ExpiresAt:          timePtr(time.Now().Add(30 * time.Minute)),
	}

	if err := s.paymentRepo.CreatePaymentOrder(ctx, order); err != nil {
		return nil, fmt.Errorf("failed to create payment order: %w", err)
	}

	// Initiate payment with ClicToPay
	if input.Gateway != "CLICTOPAY" {
		return nil, fmt.Errorf("unsupported payment gateway: %s", input.Gateway)
	}

	// Build return URLs
	baseURL := s.config.App.FrontendURL
	returnURL := fmt.Sprintf("%s/payment/success?order=%s", baseURL, orderNumber)
	failURL := fmt.Sprintf("%s/payment/failure?order=%s", baseURL, orderNumber)

	// Register order with ClicToPay
	resp, err := s.clictoPayClient.RegisterOrder(ctx, gateway.RegisterOrderRequest{
		OrderNumber: orderNumber,
		Amount:      amount,
		Description: fmt.Sprintf("Heal %s Subscription", plan.Name),
		ReturnURL:   returnURL,
		FailURL:     failURL,
		ClientEmail: user.Email,
		Language:    "fr",
	})
	if err != nil {
		// Update order status to failed
		_ = s.paymentRepo.UpdatePaymentOrderStatus(ctx, order.ID, domain.PaymentOrderStatusFailed)
		return nil, fmt.Errorf("failed to register order with ClicToPay: %w", err)
	}

	// Update order with mdOrder and formURL
	if err := s.paymentRepo.UpdatePaymentOrderMDOrder(ctx, order.ID, resp.OrderID, resp.FormURL); err != nil {
		return nil, fmt.Errorf("failed to update payment order: %w", err)
	}

	return &PaymentInitiation{
		OrderID:   orderNumber,
		FormURL:   resp.FormURL,
		MDOrder:   resp.OrderID,
		ExpiresAt: *order.ExpiresAt,
	}, nil
}

// HandleClictoPayCallback processes the callback from ClicToPay after payment
func (s *PaymentService) HandleClictoPayCallback(ctx context.Context, mdOrder string) error {
	// Find the payment order
	order, err := s.paymentRepo.GetPaymentOrderByMDOrder(ctx, mdOrder)
	if err != nil {
		return fmt.Errorf("failed to get payment order: %w", err)
	}
	if order == nil {
		return fmt.Errorf("payment order not found for mdOrder: %s", mdOrder)
	}

	// Check if already processed
	if order.Status == domain.PaymentOrderStatusCompleted {
		return nil // Already processed
	}

	// Get order status from ClicToPay
	status, err := s.clictoPayClient.GetOrderStatus(ctx, mdOrder)
	if err != nil {
		return fmt.Errorf("failed to get order status from ClicToPay: %w", err)
	}

	// Check if payment was successful
	if gateway.IsOrderPaid(status) {
		// Activate subscription
		if err := s.ActivateSubscription(ctx, order.StudentID, order.SubscriptionPlanID, order.ID, mdOrder); err != nil {
			return fmt.Errorf("failed to activate subscription: %w", err)
		}

		// Mark order as completed
		if err := s.paymentRepo.CompletePaymentOrder(ctx, order.ID); err != nil {
			return fmt.Errorf("failed to complete payment order: %w", err)
		}

		// Increment coupon usage if used
		if order.CouponID != nil {
			_ = s.paymentRepo.IncrementCouponUsage(ctx, *order.CouponID)
		}
	} else if gateway.IsOrderFailed(status) {
		// Mark order as failed
		if err := s.paymentRepo.FailPaymentOrder(ctx, order.ID); err != nil {
			return fmt.Errorf("failed to mark payment order as failed: %w", err)
		}
	}

	return nil
}

// ActivateSubscription creates or updates a subscription for a student
func (s *PaymentService) ActivateSubscription(ctx context.Context, studentID, planID, orderID int64, transactionID string) error {
	// Get the plan to determine duration
	plan, err := s.paymentRepo.GetSubscriptionPlanByID(ctx, planID)
	if err != nil {
		return fmt.Errorf("failed to get plan: %w", err)
	}
	if plan == nil {
		return fmt.Errorf("plan not found")
	}

	// Get order for amount
	order, err := s.paymentRepo.GetPaymentOrderByID(ctx, orderID)
	if err != nil {
		return fmt.Errorf("failed to get order: %w", err)
	}

	now := time.Now()
	expiresAt := now.AddDate(0, 0, plan.DurationDays)

	// Check for existing active subscription
	existing, err := s.paymentRepo.GetActiveSubscription(ctx, studentID)
	if err != nil {
		return fmt.Errorf("failed to check existing subscription: %w", err)
	}

	var subscriptionID int64
	if existing != nil {
		// Extend existing subscription
		// TODO: Implement ExtendSubscription in PaymentRepository
		_ = existing.ExpiresAt.AddDate(0, 0, plan.DurationDays) // newExpiry for future use
		subscriptionID = existing.ID
	} else {
		// Create new subscription
		sub := &repository.Subscription{
			StudentID: studentID,
			PlanID:    planID,
			Status:    "ACTIVE",
			StartedAt: &now,
			ExpiresAt: &expiresAt,
			AutoRenew: false,
		}
		if err := s.paymentRepo.CreateSubscription(ctx, sub); err != nil {
			return fmt.Errorf("failed to create subscription: %w", err)
		}
		subscriptionID = sub.ID
	}

	// Create payment record
	payment := &repository.Payment{
		StudentID:            studentID,
		SubscriptionID:       &subscriptionID,
		Gateway:              "CLICTOPAY",
		GatewayTransactionID: &transactionID,
		AmountTND:            order.AmountTND,
		Currency:             "TND",
		Status:               "COMPLETED",
	}
	if err := s.paymentRepo.CreatePayment(ctx, payment); err != nil {
		return fmt.Errorf("failed to create payment record: %w", err)
	}

	// Record coupon usage if applicable
	if order.CouponID != nil {
		_ = s.paymentRepo.RecordCouponUsage(ctx, *order.CouponID, studentID, payment.ID)
	}

	return nil
}

// GetSubscriptionPlans returns all active subscription plans
func (s *PaymentService) GetSubscriptionPlans(ctx context.Context) ([]*repository.SubscriptionPlan, error) {
	return s.paymentRepo.GetAllSubscriptionPlans(ctx)
}

// GetUserSubscription returns the active subscription for a user
func (s *PaymentService) GetUserSubscription(ctx context.Context, userID int64) (*repository.Subscription, error) {
	student, err := s.userRepo.GetStudentByUserID(ctx, userID)
	if err != nil {
		return nil, fmt.Errorf("failed to get student: %w", err)
	}
	if student == nil {
		return nil, nil
	}

	return s.paymentRepo.GetActiveSubscription(ctx, student.ID)
}

// CancelSubscription cancels the user's active subscription
func (s *PaymentService) CancelSubscription(ctx context.Context, userID int64) error {
	student, err := s.userRepo.GetStudentByUserID(ctx, userID)
	if err != nil {
		return fmt.Errorf("failed to get student: %w", err)
	}
	if student == nil {
		return fmt.Errorf("student not found")
	}

	sub, err := s.paymentRepo.GetActiveSubscription(ctx, student.ID)
	if err != nil {
		return fmt.Errorf("failed to get subscription: %w", err)
	}
	if sub == nil {
		return fmt.Errorf("no active subscription found")
	}

	return s.paymentRepo.UpdateSubscriptionStatus(ctx, sub.ID, "CANCELLED")
}

// ToggleAutoRenew toggles the auto-renew setting for a subscription
func (s *PaymentService) ToggleAutoRenew(ctx context.Context, userID int64, enabled bool) error {
	student, err := s.userRepo.GetStudentByUserID(ctx, userID)
	if err != nil {
		return fmt.Errorf("failed to get student: %w", err)
	}
	if student == nil {
		return fmt.Errorf("student not found")
	}

	sub, err := s.paymentRepo.GetActiveSubscription(ctx, student.ID)
	if err != nil {
		return fmt.Errorf("failed to get subscription: %w", err)
	}
	if sub == nil {
		return fmt.Errorf("no active subscription found")
	}

	return s.paymentRepo.ToggleAutoRenew(ctx, sub.ID, enabled)
}

// ValidateCoupon validates a coupon code and returns the coupon details
func (s *PaymentService) ValidateCoupon(ctx context.Context, code string) (*repository.Coupon, error) {
	return s.paymentRepo.ValidateCoupon(ctx, code)
}

// GetUserPayments returns all payments for a user
func (s *PaymentService) GetUserPayments(ctx context.Context, userID int64) ([]*repository.Payment, error) {
	student, err := s.userRepo.GetStudentByUserID(ctx, userID)
	if err != nil {
		return nil, fmt.Errorf("failed to get student: %w", err)
	}
	if student == nil {
		return nil, nil
	}

	return s.paymentRepo.GetPaymentsByStudentID(ctx, student.ID)
}

// VerifyClictoPayWebhook verifies the webhook signature from ClicToPay
func (s *PaymentService) VerifyClictoPayWebhook(signature string, payload []byte) bool {
	return s.clictoPayClient.VerifyWebhookSignature(signature, payload)
}

func timePtr(t time.Time) *time.Time {
	return &t
}
