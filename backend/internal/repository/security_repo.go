package repository

import (
	"context"
	"fmt"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/neurovers/heal/backend/internal/domain"
)

type SecurityRepository struct {
	db *pgxpool.Pool
}

func NewSecurityRepository(db *pgxpool.Pool) *SecurityRepository {
	return &SecurityRepository{db: db}
}

// Two-Factor Settings operations

func (r *SecurityRepository) CreateTwoFactorSettings(ctx context.Context, settings *domain.TwoFactorSettings) error {
	query := `
		INSERT INTO two_factor_settings (user_id, secret_encrypted, is_enabled)
		VALUES ($1, $2, $3)
		RETURNING id, created_at, updated_at
	`
	return r.db.QueryRow(ctx, query,
		settings.UserID, settings.SecretEncrypted, settings.IsEnabled,
	).Scan(&settings.ID, &settings.CreatedAt, &settings.UpdatedAt)
}

func (r *SecurityRepository) GetTwoFactorSettings(ctx context.Context, userID int64) (*domain.TwoFactorSettings, error) {
	settings := &domain.TwoFactorSettings{}
	query := `
		SELECT id, user_id, secret_encrypted, is_enabled, last_used_at, enabled_at, created_at, updated_at
		FROM two_factor_settings
		WHERE user_id = $1
	`
	err := r.db.QueryRow(ctx, query, userID).Scan(
		&settings.ID, &settings.UserID, &settings.SecretEncrypted, &settings.IsEnabled,
		&settings.LastUsedAt, &settings.EnabledAt, &settings.CreatedAt, &settings.UpdatedAt,
	)
	if err == pgx.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, fmt.Errorf("failed to get 2FA settings: %w", err)
	}
	return settings, nil
}

func (r *SecurityRepository) UpdateTwoFactorSettings(ctx context.Context, settings *domain.TwoFactorSettings) error {
	query := `
		UPDATE two_factor_settings SET
			secret_encrypted = $2,
			is_enabled = $3,
			updated_at = NOW()
		WHERE user_id = $1
		RETURNING updated_at
	`
	return r.db.QueryRow(ctx, query,
		settings.UserID, settings.SecretEncrypted, settings.IsEnabled,
	).Scan(&settings.UpdatedAt)
}

func (r *SecurityRepository) EnableTwoFactor(ctx context.Context, userID int64) error {
	query := `
		UPDATE two_factor_settings SET
			is_enabled = TRUE,
			enabled_at = NOW(),
			updated_at = NOW()
		WHERE user_id = $1
	`
	_, err := r.db.Exec(ctx, query, userID)
	return err
}

func (r *SecurityRepository) DisableTwoFactor(ctx context.Context, userID int64) error {
	query := `
		UPDATE two_factor_settings SET
			is_enabled = FALSE,
			enabled_at = NULL,
			updated_at = NOW()
		WHERE user_id = $1
	`
	_, err := r.db.Exec(ctx, query, userID)
	return err
}

func (r *SecurityRepository) DeleteTwoFactorSettings(ctx context.Context, userID int64) error {
	query := `DELETE FROM two_factor_settings WHERE user_id = $1`
	_, err := r.db.Exec(ctx, query, userID)
	return err
}

func (r *SecurityRepository) UpdateTwoFactorLastUsed(ctx context.Context, userID int64) error {
	query := `UPDATE two_factor_settings SET last_used_at = NOW(), updated_at = NOW() WHERE user_id = $1`
	_, err := r.db.Exec(ctx, query, userID)
	return err
}

// Two-Factor Recovery operations

func (r *SecurityRepository) CreateTwoFactorRecovery(ctx context.Context, recovery *domain.TwoFactorRecovery) error {
	query := `
		INSERT INTO two_factor_recovery (user_id, token_hash, expires_at)
		VALUES ($1, $2, $3)
		RETURNING id, created_at
	`
	return r.db.QueryRow(ctx, query,
		recovery.UserID, recovery.TokenHash, recovery.ExpiresAt,
	).Scan(&recovery.ID, &recovery.CreatedAt)
}

func (r *SecurityRepository) GetValidTwoFactorRecovery(ctx context.Context, tokenHash string) (*domain.TwoFactorRecovery, error) {
	recovery := &domain.TwoFactorRecovery{}
	query := `
		SELECT id, user_id, token_hash, expires_at, used_at, created_at
		FROM two_factor_recovery
		WHERE token_hash = $1 AND used_at IS NULL AND expires_at > NOW()
	`
	err := r.db.QueryRow(ctx, query, tokenHash).Scan(
		&recovery.ID, &recovery.UserID, &recovery.TokenHash,
		&recovery.ExpiresAt, &recovery.UsedAt, &recovery.CreatedAt,
	)
	if err == pgx.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, fmt.Errorf("failed to get recovery token: %w", err)
	}
	return recovery, nil
}

func (r *SecurityRepository) MarkTwoFactorRecoveryUsed(ctx context.Context, id int64) error {
	query := `UPDATE two_factor_recovery SET used_at = NOW() WHERE id = $1`
	_, err := r.db.Exec(ctx, query, id)
	return err
}

func (r *SecurityRepository) CleanupExpiredRecoveryTokens(ctx context.Context) (int64, error) {
	query := `DELETE FROM two_factor_recovery WHERE expires_at < NOW() OR used_at IS NOT NULL`
	result, err := r.db.Exec(ctx, query)
	if err != nil {
		return 0, err
	}
	return result.RowsAffected(), nil
}

// IsTwoFactorEnabled checks if 2FA is enabled for a user
func (r *SecurityRepository) IsTwoFactorEnabled(ctx context.Context, userID int64) (bool, error) {
	var isEnabled bool
	query := `SELECT is_enabled FROM two_factor_settings WHERE user_id = $1`
	err := r.db.QueryRow(ctx, query, userID).Scan(&isEnabled)
	if err == pgx.ErrNoRows {
		return false, nil
	}
	if err != nil {
		return false, fmt.Errorf("failed to check 2FA status: %w", err)
	}
	return isEnabled, nil
}

// CreateRecoveryToken creates a new recovery token for email-based 2FA recovery
func (r *SecurityRepository) CreateRecoveryToken(ctx context.Context, userID int64, tokenHash string, expiresIn time.Duration) error {
	recovery := &domain.TwoFactorRecovery{
		UserID:    userID,
		TokenHash: tokenHash,
		ExpiresAt: time.Now().Add(expiresIn),
	}
	return r.CreateTwoFactorRecovery(ctx, recovery)
}
