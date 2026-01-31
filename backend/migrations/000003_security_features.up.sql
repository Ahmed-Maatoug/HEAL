-- Heal EdTech Platform - Security Features Migration
-- Version: 000003
-- Description: Two-Factor Authentication and Payment Order Tracking

-- ============================================
-- TWO-FACTOR AUTHENTICATION
-- ============================================

CREATE TABLE two_factor_settings (
    id SERIAL PRIMARY KEY,
    user_id INTEGER UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    secret_encrypted TEXT NOT NULL,
    is_enabled BOOLEAN DEFAULT FALSE,
    last_used_at TIMESTAMPTZ,
    enabled_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE two_factor_recovery (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    token_hash VARCHAR(255) NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    used_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- PAYMENT ORDER TRACKING
-- ============================================

CREATE TABLE payment_orders (
    id SERIAL PRIMARY KEY,
    student_id INTEGER REFERENCES students(id) ON DELETE CASCADE,
    subscription_plan_id INTEGER REFERENCES subscription_plans(id),
    gateway VARCHAR(20) NOT NULL CHECK (gateway IN ('CLICTOPAY', 'KONNECT', 'FLOUSI')),
    md_order VARCHAR(255),
    order_number VARCHAR(100) UNIQUE NOT NULL,
    amount_tnd DECIMAL(10,2) NOT NULL,
    status VARCHAR(20) DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'EXPIRED')),
    form_url TEXT,
    metadata JSONB,
    coupon_id INTEGER REFERENCES coupons(id),
    expires_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    completed_at TIMESTAMPTZ
);

-- ============================================
-- INDEXES
-- ============================================

CREATE INDEX idx_2fa_settings_user ON two_factor_settings(user_id);
CREATE INDEX idx_2fa_recovery_user ON two_factor_recovery(user_id);
CREATE INDEX idx_2fa_recovery_expires ON two_factor_recovery(expires_at);
CREATE INDEX idx_payment_orders_student ON payment_orders(student_id);
CREATE INDEX idx_payment_orders_md ON payment_orders(md_order);
CREATE INDEX idx_payment_orders_number ON payment_orders(order_number);
CREATE INDEX idx_payment_orders_status ON payment_orders(status) WHERE status = 'PENDING';
