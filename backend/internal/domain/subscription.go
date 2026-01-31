package domain

import (
	"encoding/json"
	"time"
)

type SubscriptionStatus string

const (
	SubscriptionStatusActive    SubscriptionStatus = "ACTIVE"
	SubscriptionStatusExpired   SubscriptionStatus = "EXPIRED"
	SubscriptionStatusCancelled SubscriptionStatus = "CANCELLED"
	SubscriptionStatusPending   SubscriptionStatus = "PENDING"
)

type PaymentStatus string

const (
	PaymentStatusPending   PaymentStatus = "PENDING"
	PaymentStatusCompleted PaymentStatus = "COMPLETED"
	PaymentStatusFailed    PaymentStatus = "FAILED"
	PaymentStatusRefunded  PaymentStatus = "REFUNDED"
)

type PaymentGateway string

const (
	PaymentGatewayClictoPay PaymentGateway = "CLICTOPAY"
	PaymentGatewayKonnect   PaymentGateway = "KONNECT"
	PaymentGatewayFlousi    PaymentGateway = "FLOUSI"
)

type DiscountType string

const (
	DiscountTypePercentage DiscountType = "PERCENTAGE"
	DiscountTypeFixed      DiscountType = "FIXED"
)

type SubscriptionPlan struct {
	ID           int64           `db:"id" json:"id"`
	Code         string          `db:"code" json:"code"`
	Name         string          `db:"name" json:"name"`
	Description  *string         `db:"description" json:"description,omitempty"`
	PriceTND     float64         `db:"price_tnd" json:"priceTnd"`
	DurationDays int             `db:"duration_days" json:"durationDays"`
	Features     json.RawMessage `db:"features" json:"features,omitempty"`
	IsActive     bool            `db:"is_active" json:"isActive"`
	CreatedAt    time.Time       `db:"created_at" json:"createdAt"`
}

type Subscription struct {
	ID        int64              `db:"id" json:"id"`
	StudentID int64              `db:"student_id" json:"studentId"`
	PlanID    int64              `db:"plan_id" json:"planId"`
	Status    SubscriptionStatus `db:"status" json:"status"`
	StartedAt *time.Time         `db:"started_at" json:"startedAt,omitempty"`
	ExpiresAt *time.Time         `db:"expires_at" json:"expiresAt,omitempty"`
	AutoRenew bool               `db:"auto_renew" json:"autoRenew"`
	CreatedAt time.Time          `db:"created_at" json:"createdAt"`
}

type Payment struct {
	ID                   int64           `db:"id" json:"id"`
	StudentID            int64           `db:"student_id" json:"studentId"`
	SubscriptionID       *int64          `db:"subscription_id" json:"subscriptionId,omitempty"`
	Gateway              PaymentGateway  `db:"gateway" json:"gateway"`
	GatewayTransactionID *string         `db:"gateway_transaction_id" json:"gatewayTransactionId,omitempty"`
	AmountTND            float64         `db:"amount_tnd" json:"amountTnd"`
	Currency             string          `db:"currency" json:"currency"`
	Status               PaymentStatus   `db:"status" json:"status"`
	PaymentMethod        *string         `db:"payment_method" json:"paymentMethod,omitempty"`
	Metadata             json.RawMessage `db:"metadata" json:"metadata,omitempty"`
	CreatedAt            time.Time       `db:"created_at" json:"createdAt"`
	CompletedAt          *time.Time      `db:"completed_at" json:"completedAt,omitempty"`
}

type Coupon struct {
	ID            int64        `db:"id" json:"id"`
	Code          string       `db:"code" json:"code"`
	DiscountType  DiscountType `db:"discount_type" json:"discountType"`
	DiscountValue float64      `db:"discount_value" json:"discountValue"`
	MaxUses       *int         `db:"max_uses" json:"maxUses,omitempty"`
	UsedCount     int          `db:"used_count" json:"usedCount"`
	ValidFrom     *time.Time   `db:"valid_from" json:"validFrom,omitempty"`
	ValidUntil    *time.Time   `db:"valid_until" json:"validUntil,omitempty"`
	IsActive      bool         `db:"is_active" json:"isActive"`
	CreatedAt     time.Time    `db:"created_at" json:"createdAt"`
}

type CouponUsage struct {
	ID        int64     `db:"id" json:"id"`
	CouponID  int64     `db:"coupon_id" json:"couponId"`
	StudentID int64     `db:"student_id" json:"studentId"`
	PaymentID *int64    `db:"payment_id" json:"paymentId,omitempty"`
	UsedAt    time.Time `db:"used_at" json:"usedAt"`
}
