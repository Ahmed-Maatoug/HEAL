package repository

import (
	"context"
	"encoding/json"
	"fmt"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/neurovers/heal/admin-backend/internal/domain"
)

type SubscriptionRepository struct {
	db *pgxpool.Pool
}

func NewSubscriptionRepository(db *pgxpool.Pool) *SubscriptionRepository {
	return &SubscriptionRepository{db: db}
}

// Subscription Plans
func (r *SubscriptionRepository) GetAllPlans(ctx context.Context) ([]domain.SubscriptionPlan, error) {
	query := `
		SELECT id, code, name, description, price_tnd, duration_days, features, is_active, created_at,
			(SELECT COUNT(*) FROM subscriptions WHERE plan_id = sp.id AND status = 'ACTIVE') as subscriber_count
		FROM subscription_plans sp
		ORDER BY price_tnd ASC`

	rows, err := r.db.Query(ctx, query)
	if err != nil {
		return nil, fmt.Errorf("query plans: %w", err)
	}
	defer rows.Close()

	plans := []domain.SubscriptionPlan{}
	for rows.Next() {
		var p domain.SubscriptionPlan
		if err := rows.Scan(&p.ID, &p.Code, &p.Name, &p.Description, &p.PriceTND, &p.DurationDays, &p.Features, &p.IsActive, &p.CreatedAt, &p.SubscriberCount); err != nil {
			return nil, fmt.Errorf("scan plan: %w", err)
		}
		plans = append(plans, p)
	}

	return plans, nil
}

func (r *SubscriptionRepository) GetPlanByID(ctx context.Context, id int64) (*domain.SubscriptionPlan, error) {
	var p domain.SubscriptionPlan
	query := `
		SELECT id, code, name, description, price_tnd, duration_days, features, is_active, created_at,
			(SELECT COUNT(*) FROM subscriptions WHERE plan_id = sp.id AND status = 'ACTIVE') as subscriber_count
		FROM subscription_plans sp
		WHERE id = $1`

	err := r.db.QueryRow(ctx, query, id).Scan(&p.ID, &p.Code, &p.Name, &p.Description, &p.PriceTND, &p.DurationDays, &p.Features, &p.IsActive, &p.CreatedAt, &p.SubscriberCount)
	if err != nil {
		return nil, fmt.Errorf("query plan: %w", err)
	}

	return &p, nil
}

func (r *SubscriptionRepository) CreatePlan(ctx context.Context, input *domain.CreatePlanInput) (*domain.SubscriptionPlan, error) {
	featuresJSON, _ := json.Marshal(input.Features)

	var p domain.SubscriptionPlan
	query := `
		INSERT INTO subscription_plans (code, name, description, price_tnd, duration_days, features, is_active)
		VALUES ($1, $2, $3, $4, $5, $6, $7)
		RETURNING id, code, name, description, price_tnd, duration_days, features, is_active, created_at`

	err := r.db.QueryRow(ctx, query, input.Code, input.Name, input.Description, input.PriceTND, input.DurationDays, featuresJSON, true).
		Scan(&p.ID, &p.Code, &p.Name, &p.Description, &p.PriceTND, &p.DurationDays, &p.Features, &p.IsActive, &p.CreatedAt)
	if err != nil {
		return nil, fmt.Errorf("create plan: %w", err)
	}

	return &p, nil
}

func (r *SubscriptionRepository) UpdatePlan(ctx context.Context, id int64, input *domain.UpdatePlanInput) (*domain.SubscriptionPlan, error) {
	featuresJSON, _ := json.Marshal(input.Features)

	var p domain.SubscriptionPlan
	query := `
		UPDATE subscription_plans
		SET name = $2, description = $3, price_tnd = $4, duration_days = $5, features = $6, is_active = $7
		WHERE id = $1
		RETURNING id, code, name, description, price_tnd, duration_days, features, is_active, created_at`

	err := r.db.QueryRow(ctx, query, id, input.Name, input.Description, input.PriceTND, input.DurationDays, featuresJSON, input.IsActive).
		Scan(&p.ID, &p.Code, &p.Name, &p.Description, &p.PriceTND, &p.DurationDays, &p.Features, &p.IsActive, &p.CreatedAt)
	if err != nil {
		return nil, fmt.Errorf("update plan: %w", err)
	}

	return &p, nil
}

func (r *SubscriptionRepository) DeletePlan(ctx context.Context, id int64) error {
	_, err := r.db.Exec(ctx, "DELETE FROM subscription_plans WHERE id = $1", id)
	return err
}

// Payments
func (r *SubscriptionRepository) GetAllPayments(ctx context.Context, params domain.PaginationParams) (*domain.PaginatedResult[domain.Payment], error) {
	var totalCount int64
	r.db.QueryRow(ctx, "SELECT COUNT(*) FROM payments").Scan(&totalCount)

	query := `
		SELECT p.id, p.student_id, p.subscription_id, p.gateway, p.gateway_transaction_id,
			p.amount_tnd, p.currency, p.status, p.payment_method, p.metadata, p.created_at, p.completed_at,
			u.email, u.first_name, u.last_name
		FROM payments p
		LEFT JOIN students s ON s.id = p.student_id
		LEFT JOIN users u ON u.id = s.user_id
		ORDER BY p.created_at DESC
		LIMIT $1 OFFSET $2`

	rows, err := r.db.Query(ctx, query, params.PageSize, params.Offset())
	if err != nil {
		return nil, fmt.Errorf("query payments: %w", err)
	}
	defer rows.Close()

	payments := []domain.Payment{}
	for rows.Next() {
		var p domain.Payment
		var email, firstName, lastName *string
		if err := rows.Scan(&p.ID, &p.StudentID, &p.SubscriptionID, &p.Gateway, &p.GatewayTransactionID,
			&p.AmountTND, &p.Currency, &p.Status, &p.PaymentMethod, &p.Metadata, &p.CreatedAt, &p.CompletedAt,
			&email, &firstName, &lastName); err != nil {
			return nil, fmt.Errorf("scan payment: %w", err)
		}
		if email != nil {
			p.UserEmail = *email
		}
		if firstName != nil && lastName != nil {
			p.UserName = *firstName + " " + *lastName
		}
		payments = append(payments, p)
	}

	totalPages := int(totalCount) / params.PageSize
	if int(totalCount)%params.PageSize > 0 {
		totalPages++
	}

	return &domain.PaginatedResult[domain.Payment]{
		Items:      payments,
		TotalCount: totalCount,
		Page:       params.Page,
		PageSize:   params.PageSize,
		TotalPages: totalPages,
	}, nil
}

func (r *SubscriptionRepository) GetPaymentByID(ctx context.Context, id int64) (*domain.Payment, error) {
	var p domain.Payment
	query := `
		SELECT p.id, p.student_id, p.subscription_id, p.gateway, p.gateway_transaction_id,
			p.amount_tnd, p.currency, p.status, p.payment_method, p.metadata, p.created_at, p.completed_at
		FROM payments p
		WHERE p.id = $1`

	err := r.db.QueryRow(ctx, query, id).Scan(&p.ID, &p.StudentID, &p.SubscriptionID, &p.Gateway, &p.GatewayTransactionID,
		&p.AmountTND, &p.Currency, &p.Status, &p.PaymentMethod, &p.Metadata, &p.CreatedAt, &p.CompletedAt)
	if err != nil {
		return nil, fmt.Errorf("query payment: %w", err)
	}

	return &p, nil
}

// Coupons
func (r *SubscriptionRepository) GetAllCoupons(ctx context.Context, params domain.PaginationParams) (*domain.PaginatedResult[domain.Coupon], error) {
	var totalCount int64
	r.db.QueryRow(ctx, "SELECT COUNT(*) FROM coupons").Scan(&totalCount)

	query := `
		SELECT id, code, discount_type, discount_value, max_uses, used_count, valid_from, valid_until, is_active, created_at
		FROM coupons
		ORDER BY created_at DESC
		LIMIT $1 OFFSET $2`

	rows, err := r.db.Query(ctx, query, params.PageSize, params.Offset())
	if err != nil {
		return nil, fmt.Errorf("query coupons: %w", err)
	}
	defer rows.Close()

	coupons := []domain.Coupon{}
	for rows.Next() {
		var c domain.Coupon
		if err := rows.Scan(&c.ID, &c.Code, &c.DiscountType, &c.DiscountValue, &c.MaxUses, &c.UsedCount, &c.ValidFrom, &c.ValidUntil, &c.IsActive, &c.CreatedAt); err != nil {
			return nil, fmt.Errorf("scan coupon: %w", err)
		}
		coupons = append(coupons, c)
	}

	totalPages := int(totalCount) / params.PageSize
	if int(totalCount)%params.PageSize > 0 {
		totalPages++
	}

	return &domain.PaginatedResult[domain.Coupon]{
		Items:      coupons,
		TotalCount: totalCount,
		Page:       params.Page,
		PageSize:   params.PageSize,
		TotalPages: totalPages,
	}, nil
}

func (r *SubscriptionRepository) GetCouponByID(ctx context.Context, id int64) (*domain.Coupon, error) {
	var c domain.Coupon
	query := `SELECT id, code, discount_type, discount_value, max_uses, used_count, valid_from, valid_until, is_active, created_at FROM coupons WHERE id = $1`

	err := r.db.QueryRow(ctx, query, id).Scan(&c.ID, &c.Code, &c.DiscountType, &c.DiscountValue, &c.MaxUses, &c.UsedCount, &c.ValidFrom, &c.ValidUntil, &c.IsActive, &c.CreatedAt)
	if err != nil {
		return nil, fmt.Errorf("query coupon: %w", err)
	}

	return &c, nil
}

func (r *SubscriptionRepository) CreateCoupon(ctx context.Context, input *domain.CreateCouponInput) (*domain.Coupon, error) {
	var c domain.Coupon
	query := `
		INSERT INTO coupons (code, discount_type, discount_value, max_uses, valid_from, valid_until, is_active)
		VALUES ($1, $2, $3, $4, $5, $6, $7)
		RETURNING id, code, discount_type, discount_value, max_uses, used_count, valid_from, valid_until, is_active, created_at`

	err := r.db.QueryRow(ctx, query, input.Code, input.DiscountType, input.DiscountValue, input.MaxUses, input.ValidFrom, input.ValidUntil, true).
		Scan(&c.ID, &c.Code, &c.DiscountType, &c.DiscountValue, &c.MaxUses, &c.UsedCount, &c.ValidFrom, &c.ValidUntil, &c.IsActive, &c.CreatedAt)
	if err != nil {
		return nil, fmt.Errorf("create coupon: %w", err)
	}

	return &c, nil
}

func (r *SubscriptionRepository) UpdateCoupon(ctx context.Context, id int64, input *domain.UpdateCouponInput) (*domain.Coupon, error) {
	var c domain.Coupon
	query := `
		UPDATE coupons
		SET code = $2, discount_type = $3, discount_value = $4, max_uses = $5, valid_from = $6, valid_until = $7, is_active = $8
		WHERE id = $1
		RETURNING id, code, discount_type, discount_value, max_uses, used_count, valid_from, valid_until, is_active, created_at`

	err := r.db.QueryRow(ctx, query, id, input.Code, input.DiscountType, input.DiscountValue, input.MaxUses, input.ValidFrom, input.ValidUntil, input.IsActive).
		Scan(&c.ID, &c.Code, &c.DiscountType, &c.DiscountValue, &c.MaxUses, &c.UsedCount, &c.ValidFrom, &c.ValidUntil, &c.IsActive, &c.CreatedAt)
	if err != nil {
		return nil, fmt.Errorf("update coupon: %w", err)
	}

	return &c, nil
}

func (r *SubscriptionRepository) DeleteCoupon(ctx context.Context, id int64) error {
	_, err := r.db.Exec(ctx, "DELETE FROM coupons WHERE id = $1", id)
	return err
}

// Coupon Usage Stats
type CouponUsage struct {
	ID        int64     `json:"id"`
	CouponID  int64     `json:"couponId"`
	StudentID int64     `json:"studentId"`
	PaymentID int64     `json:"paymentId"`
	UsedAt    time.Time `json:"usedAt"`
	UserEmail string    `json:"userEmail,omitempty"`
	UserName  string    `json:"userName,omitempty"`
}

func (r *SubscriptionRepository) GetCouponUsage(ctx context.Context, couponID int64) ([]CouponUsage, error) {
	query := `
		SELECT cu.id, cu.coupon_id, cu.student_id, cu.payment_id, cu.used_at,
			u.email, CONCAT(u.first_name, ' ', u.last_name) as user_name
		FROM coupon_usages cu
		LEFT JOIN students s ON s.id = cu.student_id
		LEFT JOIN users u ON u.id = s.user_id
		WHERE cu.coupon_id = $1
		ORDER BY cu.used_at DESC`

	rows, err := r.db.Query(ctx, query, couponID)
	if err != nil {
		return nil, fmt.Errorf("query coupon usage: %w", err)
	}
	defer rows.Close()

	usages := []CouponUsage{}
	for rows.Next() {
		var u CouponUsage
		var email, name *string
		if err := rows.Scan(&u.ID, &u.CouponID, &u.StudentID, &u.PaymentID, &u.UsedAt, &email, &name); err != nil {
			return nil, fmt.Errorf("scan usage: %w", err)
		}
		if email != nil {
			u.UserEmail = *email
		}
		if name != nil {
			u.UserName = *name
		}
		usages = append(usages, u)
	}

	return usages, nil
}

// Subscriptions list
func (r *SubscriptionRepository) GetAllSubscriptions(ctx context.Context, params domain.PaginationParams, status string) (*domain.PaginatedResult[domain.Subscription], error) {
	var totalCount int64
	countQuery := "SELECT COUNT(*) FROM subscriptions"
	if status != "" {
		countQuery += " WHERE status = $1"
		r.db.QueryRow(ctx, countQuery, status).Scan(&totalCount)
	} else {
		r.db.QueryRow(ctx, countQuery).Scan(&totalCount)
	}

	query := `
		SELECT s.id, s.student_id, s.plan_id, s.status, s.started_at, s.expires_at, s.auto_renew, s.created_at,
			sp.name as plan_name, sp.price_tnd,
			u.email, u.first_name, u.last_name
		FROM subscriptions s
		LEFT JOIN subscription_plans sp ON sp.id = s.plan_id
		LEFT JOIN students st ON st.id = s.student_id
		LEFT JOIN users u ON u.id = st.user_id
		WHERE ($3 = '' OR s.status = $3)
		ORDER BY s.created_at DESC
		LIMIT $1 OFFSET $2`

	rows, err := r.db.Query(ctx, query, params.PageSize, params.Offset(), status)
	if err != nil {
		return nil, fmt.Errorf("query subscriptions: %w", err)
	}
	defer rows.Close()

	subscriptions := []domain.Subscription{}
	for rows.Next() {
		var s domain.Subscription
		var planName *string
		var planPrice *float64
		var email, firstName, lastName *string
		if err := rows.Scan(&s.ID, &s.StudentID, &s.PlanID, &s.Status, &s.StartedAt, &s.ExpiresAt, &s.AutoRenew, &s.CreatedAt,
			&planName, &planPrice, &email, &firstName, &lastName); err != nil {
			return nil, fmt.Errorf("scan subscription: %w", err)
		}
		if planName != nil {
			s.PlanName = *planName
		}
		if email != nil {
			s.UserEmail = *email
		}
		if firstName != nil && lastName != nil {
			s.UserName = *firstName + " " + *lastName
		}
		subscriptions = append(subscriptions, s)
	}

	totalPages := int(totalCount) / params.PageSize
	if int(totalCount)%params.PageSize > 0 {
		totalPages++
	}

	return &domain.PaginatedResult[domain.Subscription]{
		Items:      subscriptions,
		TotalCount: totalCount,
		Page:       params.Page,
		PageSize:   params.PageSize,
		TotalPages: totalPages,
	}, nil
}
