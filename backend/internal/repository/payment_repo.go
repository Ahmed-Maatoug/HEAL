package repository

import (
	"context"
	"encoding/json"
	"fmt"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/neurovers/heal/backend/internal/domain"
)

type PaymentRepository struct {
	db *pgxpool.Pool
}

func NewPaymentRepository(db *pgxpool.Pool) *PaymentRepository {
	return &PaymentRepository{db: db}
}

// SubscriptionPlan represents a subscription plan
type SubscriptionPlan struct {
	ID           int64           `db:"id"`
	Code         string          `db:"code"`
	Name         string          `db:"name"`
	Description  *string         `db:"description"`
	PriceTND     float64         `db:"price_tnd"`
	DurationDays int             `db:"duration_days"`
	Features     json.RawMessage `db:"features"`
	IsActive     bool            `db:"is_active"`
	CreatedAt    time.Time       `db:"created_at"`
}

// Subscription represents a user's subscription
type Subscription struct {
	ID        int64     `db:"id"`
	StudentID int64     `db:"student_id"`
	PlanID    int64     `db:"plan_id"`
	Status    string    `db:"status"` // ACTIVE, EXPIRED, CANCELLED, PENDING
	StartedAt *time.Time `db:"started_at"`
	ExpiresAt *time.Time `db:"expires_at"`
	AutoRenew bool      `db:"auto_renew"`
	CreatedAt time.Time `db:"created_at"`
}

// Payment represents a payment transaction
type Payment struct {
	ID                   int64      `db:"id"`
	StudentID            int64      `db:"student_id"`
	SubscriptionID       *int64     `db:"subscription_id"`
	Gateway              string     `db:"gateway"`
	GatewayTransactionID *string    `db:"gateway_transaction_id"`
	AmountTND            float64    `db:"amount_tnd"`
	Currency             string     `db:"currency"`
	Status               string     `db:"status"` // PENDING, COMPLETED, FAILED, REFUNDED
	PaymentMethod        *string    `db:"payment_method"`
	Metadata             []byte     `db:"metadata"`
	CreatedAt            time.Time  `db:"created_at"`
	CompletedAt          *time.Time `db:"completed_at"`
}

// Coupon represents a discount coupon
type Coupon struct {
	ID            int64      `db:"id"`
	Code          string     `db:"code"`
	DiscountType  string     `db:"discount_type"` // PERCENTAGE, FIXED
	DiscountValue float64    `db:"discount_value"`
	MaxUses       *int       `db:"max_uses"`
	UsedCount     int        `db:"used_count"`
	ValidFrom     *time.Time `db:"valid_from"`
	ValidUntil    *time.Time `db:"valid_until"`
	IsActive      bool       `db:"is_active"`
	CreatedAt     time.Time  `db:"created_at"`
}

// Payment Order operations

func (r *PaymentRepository) CreatePaymentOrder(ctx context.Context, order *domain.PaymentOrder) error {
	query := `
		INSERT INTO payment_orders (student_id, subscription_plan_id, gateway, md_order, order_number, amount_tnd, status, form_url, metadata, coupon_id, expires_at)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
		RETURNING id, created_at
	`
	return r.db.QueryRow(ctx, query,
		order.StudentID, order.SubscriptionPlanID, order.Gateway, order.MDOrder,
		order.OrderNumber, order.AmountTND, order.Status, order.FormURL,
		order.Metadata, order.CouponID, order.ExpiresAt,
	).Scan(&order.ID, &order.CreatedAt)
}

func (r *PaymentRepository) GetPaymentOrderByID(ctx context.Context, id int64) (*domain.PaymentOrder, error) {
	order := &domain.PaymentOrder{}
	query := `
		SELECT id, student_id, subscription_plan_id, gateway, md_order, order_number,
		       amount_tnd, status, form_url, metadata, coupon_id, expires_at, created_at, completed_at
		FROM payment_orders WHERE id = $1
	`
	err := r.db.QueryRow(ctx, query, id).Scan(
		&order.ID, &order.StudentID, &order.SubscriptionPlanID, &order.Gateway,
		&order.MDOrder, &order.OrderNumber, &order.AmountTND, &order.Status,
		&order.FormURL, &order.Metadata, &order.CouponID, &order.ExpiresAt,
		&order.CreatedAt, &order.CompletedAt,
	)
	if err == pgx.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, fmt.Errorf("failed to get payment order: %w", err)
	}
	return order, nil
}

func (r *PaymentRepository) GetPaymentOrderByMDOrder(ctx context.Context, mdOrder string) (*domain.PaymentOrder, error) {
	order := &domain.PaymentOrder{}
	query := `
		SELECT id, student_id, subscription_plan_id, gateway, md_order, order_number,
		       amount_tnd, status, form_url, metadata, coupon_id, expires_at, created_at, completed_at
		FROM payment_orders WHERE md_order = $1
	`
	err := r.db.QueryRow(ctx, query, mdOrder).Scan(
		&order.ID, &order.StudentID, &order.SubscriptionPlanID, &order.Gateway,
		&order.MDOrder, &order.OrderNumber, &order.AmountTND, &order.Status,
		&order.FormURL, &order.Metadata, &order.CouponID, &order.ExpiresAt,
		&order.CreatedAt, &order.CompletedAt,
	)
	if err == pgx.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, fmt.Errorf("failed to get payment order by mdOrder: %w", err)
	}
	return order, nil
}

func (r *PaymentRepository) GetPaymentOrderByOrderNumber(ctx context.Context, orderNumber string) (*domain.PaymentOrder, error) {
	order := &domain.PaymentOrder{}
	query := `
		SELECT id, student_id, subscription_plan_id, gateway, md_order, order_number,
		       amount_tnd, status, form_url, metadata, coupon_id, expires_at, created_at, completed_at
		FROM payment_orders WHERE order_number = $1
	`
	err := r.db.QueryRow(ctx, query, orderNumber).Scan(
		&order.ID, &order.StudentID, &order.SubscriptionPlanID, &order.Gateway,
		&order.MDOrder, &order.OrderNumber, &order.AmountTND, &order.Status,
		&order.FormURL, &order.Metadata, &order.CouponID, &order.ExpiresAt,
		&order.CreatedAt, &order.CompletedAt,
	)
	if err == pgx.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, fmt.Errorf("failed to get payment order by order number: %w", err)
	}
	return order, nil
}

func (r *PaymentRepository) UpdatePaymentOrderStatus(ctx context.Context, id int64, status domain.PaymentOrderStatus) error {
	query := `UPDATE payment_orders SET status = $2 WHERE id = $1`
	_, err := r.db.Exec(ctx, query, id, status)
	return err
}

func (r *PaymentRepository) UpdatePaymentOrderMDOrder(ctx context.Context, id int64, mdOrder, formURL string) error {
	query := `UPDATE payment_orders SET md_order = $2, form_url = $3 WHERE id = $1`
	_, err := r.db.Exec(ctx, query, id, mdOrder, formURL)
	return err
}

func (r *PaymentRepository) CompletePaymentOrder(ctx context.Context, id int64) error {
	query := `UPDATE payment_orders SET status = 'COMPLETED', completed_at = NOW() WHERE id = $1`
	_, err := r.db.Exec(ctx, query, id)
	return err
}

func (r *PaymentRepository) FailPaymentOrder(ctx context.Context, id int64) error {
	query := `UPDATE payment_orders SET status = 'FAILED' WHERE id = $1`
	_, err := r.db.Exec(ctx, query, id)
	return err
}

// Subscription Plan operations

func (r *PaymentRepository) GetSubscriptionPlanByID(ctx context.Context, id int64) (*SubscriptionPlan, error) {
	plan := &SubscriptionPlan{}
	query := `
		SELECT id, code, name, description, price_tnd, duration_days, features, is_active, created_at
		FROM subscription_plans WHERE id = $1
	`
	err := r.db.QueryRow(ctx, query, id).Scan(
		&plan.ID, &plan.Code, &plan.Name, &plan.Description,
		&plan.PriceTND, &plan.DurationDays, &plan.Features, &plan.IsActive, &plan.CreatedAt,
	)
	if err == pgx.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, fmt.Errorf("failed to get subscription plan: %w", err)
	}
	return plan, nil
}

func (r *PaymentRepository) GetAllSubscriptionPlans(ctx context.Context) ([]*SubscriptionPlan, error) {
	query := `
		SELECT id, code, name, description, price_tnd, duration_days, features, is_active, created_at
		FROM subscription_plans WHERE is_active = true
		ORDER BY price_tnd ASC
	`
	rows, err := r.db.Query(ctx, query)
	if err != nil {
		return nil, fmt.Errorf("failed to get subscription plans: %w", err)
	}
	defer rows.Close()

	var plans []*SubscriptionPlan
	for rows.Next() {
		plan := &SubscriptionPlan{}
		if err := rows.Scan(
			&plan.ID, &plan.Code, &plan.Name, &plan.Description,
			&plan.PriceTND, &plan.DurationDays, &plan.Features, &plan.IsActive, &plan.CreatedAt,
		); err != nil {
			return nil, fmt.Errorf("failed to scan subscription plan: %w", err)
		}
		plans = append(plans, plan)
	}
	return plans, nil
}

// Subscription operations

func (r *PaymentRepository) CreateSubscription(ctx context.Context, sub *Subscription) error {
	query := `
		INSERT INTO subscriptions (student_id, plan_id, status, started_at, expires_at, auto_renew)
		VALUES ($1, $2, $3, $4, $5, $6)
		RETURNING id, created_at
	`
	return r.db.QueryRow(ctx, query,
		sub.StudentID, sub.PlanID, sub.Status, sub.StartedAt, sub.ExpiresAt, sub.AutoRenew,
	).Scan(&sub.ID, &sub.CreatedAt)
}

func (r *PaymentRepository) GetActiveSubscription(ctx context.Context, studentID int64) (*Subscription, error) {
	sub := &Subscription{}
	query := `
		SELECT id, student_id, plan_id, status, started_at, expires_at, auto_renew, created_at
		FROM subscriptions
		WHERE student_id = $1 AND status = 'ACTIVE' AND expires_at > NOW()
		ORDER BY expires_at DESC
		LIMIT 1
	`
	err := r.db.QueryRow(ctx, query, studentID).Scan(
		&sub.ID, &sub.StudentID, &sub.PlanID, &sub.Status,
		&sub.StartedAt, &sub.ExpiresAt, &sub.AutoRenew, &sub.CreatedAt,
	)
	if err == pgx.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, fmt.Errorf("failed to get active subscription: %w", err)
	}
	return sub, nil
}

func (r *PaymentRepository) UpdateSubscriptionStatus(ctx context.Context, id int64, status string) error {
	query := `UPDATE subscriptions SET status = $2 WHERE id = $1`
	_, err := r.db.Exec(ctx, query, id, status)
	return err
}

func (r *PaymentRepository) ToggleAutoRenew(ctx context.Context, id int64, enabled bool) error {
	query := `UPDATE subscriptions SET auto_renew = $2 WHERE id = $1`
	_, err := r.db.Exec(ctx, query, id, enabled)
	return err
}

// Payment operations

func (r *PaymentRepository) CreatePayment(ctx context.Context, payment *Payment) error {
	query := `
		INSERT INTO payments (student_id, subscription_id, gateway, gateway_transaction_id, amount_tnd, currency, status, payment_method, metadata)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
		RETURNING id, created_at
	`
	return r.db.QueryRow(ctx, query,
		payment.StudentID, payment.SubscriptionID, payment.Gateway, payment.GatewayTransactionID,
		payment.AmountTND, payment.Currency, payment.Status, payment.PaymentMethod, payment.Metadata,
	).Scan(&payment.ID, &payment.CreatedAt)
}

func (r *PaymentRepository) CompletePayment(ctx context.Context, id int64) error {
	query := `UPDATE payments SET status = 'COMPLETED', completed_at = NOW() WHERE id = $1`
	_, err := r.db.Exec(ctx, query, id)
	return err
}

func (r *PaymentRepository) GetPaymentsByStudentID(ctx context.Context, studentID int64) ([]*Payment, error) {
	query := `
		SELECT id, student_id, subscription_id, gateway, gateway_transaction_id,
		       amount_tnd, currency, status, payment_method, metadata, created_at, completed_at
		FROM payments WHERE student_id = $1
		ORDER BY created_at DESC
	`
	rows, err := r.db.Query(ctx, query, studentID)
	if err != nil {
		return nil, fmt.Errorf("failed to get payments: %w", err)
	}
	defer rows.Close()

	var payments []*Payment
	for rows.Next() {
		p := &Payment{}
		if err := rows.Scan(
			&p.ID, &p.StudentID, &p.SubscriptionID, &p.Gateway, &p.GatewayTransactionID,
			&p.AmountTND, &p.Currency, &p.Status, &p.PaymentMethod, &p.Metadata,
			&p.CreatedAt, &p.CompletedAt,
		); err != nil {
			return nil, fmt.Errorf("failed to scan payment: %w", err)
		}
		payments = append(payments, p)
	}
	return payments, nil
}

// Coupon operations

func (r *PaymentRepository) GetCouponByCode(ctx context.Context, code string) (*Coupon, error) {
	coupon := &Coupon{}
	query := `
		SELECT id, code, discount_type, discount_value, max_uses, used_count, valid_from, valid_until, is_active, created_at
		FROM coupons WHERE code = $1
	`
	err := r.db.QueryRow(ctx, query, code).Scan(
		&coupon.ID, &coupon.Code, &coupon.DiscountType, &coupon.DiscountValue,
		&coupon.MaxUses, &coupon.UsedCount, &coupon.ValidFrom, &coupon.ValidUntil,
		&coupon.IsActive, &coupon.CreatedAt,
	)
	if err == pgx.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, fmt.Errorf("failed to get coupon: %w", err)
	}
	return coupon, nil
}

func (r *PaymentRepository) ValidateCoupon(ctx context.Context, code string) (*Coupon, error) {
	coupon, err := r.GetCouponByCode(ctx, code)
	if err != nil {
		return nil, err
	}
	if coupon == nil {
		return nil, fmt.Errorf("coupon not found")
	}

	if !coupon.IsActive {
		return nil, fmt.Errorf("coupon is no longer active")
	}

	now := time.Now()
	if coupon.ValidFrom != nil && now.Before(*coupon.ValidFrom) {
		return nil, fmt.Errorf("coupon is not yet valid")
	}
	if coupon.ValidUntil != nil && now.After(*coupon.ValidUntil) {
		return nil, fmt.Errorf("coupon has expired")
	}
	if coupon.MaxUses != nil && coupon.UsedCount >= *coupon.MaxUses {
		return nil, fmt.Errorf("coupon usage limit reached")
	}

	return coupon, nil
}

func (r *PaymentRepository) IncrementCouponUsage(ctx context.Context, id int64) error {
	query := `UPDATE coupons SET used_count = used_count + 1 WHERE id = $1`
	_, err := r.db.Exec(ctx, query, id)
	return err
}

func (r *PaymentRepository) RecordCouponUsage(ctx context.Context, couponID, studentID, paymentID int64) error {
	query := `INSERT INTO coupon_usages (coupon_id, student_id, payment_id) VALUES ($1, $2, $3)`
	_, err := r.db.Exec(ctx, query, couponID, studentID, paymentID)
	return err
}
