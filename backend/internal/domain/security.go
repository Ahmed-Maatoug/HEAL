package domain

import (
	"time"
)

// TwoFactorSettings stores 2FA configuration for a user
type TwoFactorSettings struct {
	ID              int64      `db:"id" json:"id"`
	UserID          int64      `db:"user_id" json:"userId"`
	SecretEncrypted string     `db:"secret_encrypted" json:"-"`
	IsEnabled       bool       `db:"is_enabled" json:"isEnabled"`
	LastUsedAt      *time.Time `db:"last_used_at" json:"lastUsedAt,omitempty"`
	EnabledAt       *time.Time `db:"enabled_at" json:"enabledAt,omitempty"`
	CreatedAt       time.Time  `db:"created_at" json:"createdAt"`
	UpdatedAt       time.Time  `db:"updated_at" json:"updatedAt"`
}

// TwoFactorRecovery stores recovery tokens for 2FA email-based recovery
type TwoFactorRecovery struct {
	ID        int64      `db:"id" json:"id"`
	UserID    int64      `db:"user_id" json:"userId"`
	TokenHash string     `db:"token_hash" json:"-"`
	ExpiresAt time.Time  `db:"expires_at" json:"expiresAt"`
	UsedAt    *time.Time `db:"used_at" json:"usedAt,omitempty"`
	CreatedAt time.Time  `db:"created_at" json:"createdAt"`
}

// PaymentOrderStatus represents the status of a payment order
type PaymentOrderStatus string

const (
	PaymentOrderStatusPending    PaymentOrderStatus = "PENDING"
	PaymentOrderStatusProcessing PaymentOrderStatus = "PROCESSING"
	PaymentOrderStatusCompleted  PaymentOrderStatus = "COMPLETED"
	PaymentOrderStatusFailed     PaymentOrderStatus = "FAILED"
	PaymentOrderStatusExpired    PaymentOrderStatus = "EXPIRED"
)

// PaymentOrder tracks payment orders for ClicToPay integration
type PaymentOrder struct {
	ID                 int64              `db:"id" json:"id"`
	StudentID          int64              `db:"student_id" json:"studentId"`
	SubscriptionPlanID int64              `db:"subscription_plan_id" json:"subscriptionPlanId"`
	Gateway            string             `db:"gateway" json:"gateway"`
	MDOrder            *string            `db:"md_order" json:"mdOrder,omitempty"`
	OrderNumber        string             `db:"order_number" json:"orderNumber"`
	AmountTND          float64            `db:"amount_tnd" json:"amountTnd"`
	Status             PaymentOrderStatus `db:"status" json:"status"`
	FormURL            *string            `db:"form_url" json:"formUrl,omitempty"`
	Metadata           []byte             `db:"metadata" json:"metadata,omitempty"`
	CouponID           *int64             `db:"coupon_id" json:"couponId,omitempty"`
	ExpiresAt          *time.Time         `db:"expires_at" json:"expiresAt,omitempty"`
	CreatedAt          time.Time          `db:"created_at" json:"createdAt"`
	CompletedAt        *time.Time         `db:"completed_at" json:"completedAt,omitempty"`
}
