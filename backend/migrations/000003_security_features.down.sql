-- Heal EdTech Platform - Security Features Migration Rollback
-- Version: 000003

DROP INDEX IF EXISTS idx_payment_orders_status;
DROP INDEX IF EXISTS idx_payment_orders_number;
DROP INDEX IF EXISTS idx_payment_orders_md;
DROP INDEX IF EXISTS idx_payment_orders_student;
DROP INDEX IF EXISTS idx_2fa_recovery_expires;
DROP INDEX IF EXISTS idx_2fa_recovery_user;
DROP INDEX IF EXISTS idx_2fa_settings_user;

DROP TABLE IF EXISTS payment_orders;
DROP TABLE IF EXISTS two_factor_recovery;
DROP TABLE IF EXISTS two_factor_settings;
