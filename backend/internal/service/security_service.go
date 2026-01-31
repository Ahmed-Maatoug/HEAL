package service

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"fmt"
	"time"

	"github.com/neurovers/heal/backend/internal/auth"
	"github.com/neurovers/heal/backend/internal/config"
	"github.com/neurovers/heal/backend/internal/domain"
	"github.com/neurovers/heal/backend/internal/events"
	"github.com/neurovers/heal/backend/internal/repository"
)

type SecurityService struct {
	userRepo     *repository.UserRepository
	securityRepo *repository.SecurityRepository
	totpManager  *auth.TOTPManager
	config       *config.Config
	emitter      events.EventEmitter
}

func NewSecurityService(
	userRepo *repository.UserRepository,
	securityRepo *repository.SecurityRepository,
	cfg *config.Config,
	emitter events.EventEmitter,
) *SecurityService {
	return &SecurityService{
		userRepo:     userRepo,
		securityRepo: securityRepo,
		totpManager:  auth.NewTOTPManager(cfg.App.Secret),
		config:       cfg,
		emitter:      emitter,
	}
}

// TOTPSetupResponse contains the data needed to set up TOTP
type TOTPSetupResponse struct {
	Secret    string
	QRCodeURL string
}

// GenerateTOTPSetup creates a new TOTP secret for a user (but doesn't enable it yet)
func (s *SecurityService) GenerateTOTPSetup(ctx context.Context, userID int64) (*TOTPSetupResponse, error) {
	// Get user for email
	user, err := s.userRepo.GetByID(ctx, userID)
	if err != nil {
		return nil, fmt.Errorf("failed to get user: %w", err)
	}
	if user == nil {
		return nil, fmt.Errorf("user not found")
	}

	// Generate TOTP secret
	setup, err := s.totpManager.GenerateSecret(user.Email)
	if err != nil {
		return nil, fmt.Errorf("failed to generate TOTP secret: %w", err)
	}

	// Encrypt the secret
	encryptedSecret, err := s.totpManager.EncryptSecret(setup.Secret)
	if err != nil {
		return nil, fmt.Errorf("failed to encrypt secret: %w", err)
	}

	// Check if user already has 2FA settings
	existing, err := s.securityRepo.GetTwoFactorSettings(ctx, userID)
	if err != nil {
		return nil, fmt.Errorf("failed to check existing 2FA settings: %w", err)
	}

	if existing != nil {
		// Update existing settings (keeps is_enabled as false until verified)
		existing.SecretEncrypted = encryptedSecret
		existing.IsEnabled = false
		if err := s.securityRepo.UpdateTwoFactorSettings(ctx, existing); err != nil {
			return nil, fmt.Errorf("failed to update 2FA settings: %w", err)
		}
	} else {
		// Create new settings
		settings := &domain.TwoFactorSettings{
			UserID:          userID,
			SecretEncrypted: encryptedSecret,
			IsEnabled:       false,
		}
		if err := s.securityRepo.CreateTwoFactorSettings(ctx, settings); err != nil {
			return nil, fmt.Errorf("failed to create 2FA settings: %w", err)
		}
	}

	return &TOTPSetupResponse{
		Secret:    setup.Secret,
		QRCodeURL: setup.QRCodeURL,
	}, nil
}

// EnableTwoFactor verifies the TOTP code and enables 2FA for the user
func (s *SecurityService) EnableTwoFactor(ctx context.Context, userID int64, code string) error {
	// Get 2FA settings
	settings, err := s.securityRepo.GetTwoFactorSettings(ctx, userID)
	if err != nil {
		return fmt.Errorf("failed to get 2FA settings: %w", err)
	}
	if settings == nil {
		return fmt.Errorf("2FA not set up, please generate a secret first")
	}

	if settings.IsEnabled {
		return fmt.Errorf("2FA is already enabled")
	}

	// Decrypt the secret
	secret, err := s.totpManager.DecryptSecret(settings.SecretEncrypted)
	if err != nil {
		return fmt.Errorf("failed to decrypt secret: %w", err)
	}

	// Validate the code
	if !s.totpManager.ValidateCode(secret, code) {
		return fmt.Errorf("invalid verification code")
	}

	// Enable 2FA
	if err := s.securityRepo.EnableTwoFactor(ctx, userID); err != nil {
		return fmt.Errorf("failed to enable 2FA: %w", err)
	}

	// Emit 2FA enabled event for notification
	if s.emitter != nil {
		s.emitter.Emit(ctx, events.NewEvent(events.EventTwoFactorEnabled, userID, nil))
	}

	return nil
}

// DisableTwoFactor verifies the TOTP code and disables 2FA for the user
func (s *SecurityService) DisableTwoFactor(ctx context.Context, userID int64, code string) error {
	// Get 2FA settings
	settings, err := s.securityRepo.GetTwoFactorSettings(ctx, userID)
	if err != nil {
		return fmt.Errorf("failed to get 2FA settings: %w", err)
	}
	if settings == nil || !settings.IsEnabled {
		return fmt.Errorf("2FA is not enabled")
	}

	// Decrypt the secret
	secret, err := s.totpManager.DecryptSecret(settings.SecretEncrypted)
	if err != nil {
		return fmt.Errorf("failed to decrypt secret: %w", err)
	}

	// Validate the code
	if !s.totpManager.ValidateCode(secret, code) {
		return fmt.Errorf("invalid verification code")
	}

	// Disable 2FA
	if err := s.securityRepo.DisableTwoFactor(ctx, userID); err != nil {
		return fmt.Errorf("failed to disable 2FA: %w", err)
	}

	// Emit 2FA disabled event for notification
	if s.emitter != nil {
		s.emitter.Emit(ctx, events.NewEvent(events.EventTwoFactorDisabled, userID, nil))
	}

	return nil
}

// VerifyTOTPCode checks if a TOTP code is valid for the user
func (s *SecurityService) VerifyTOTPCode(ctx context.Context, userID int64, code string) (bool, error) {
	// Get 2FA settings
	settings, err := s.securityRepo.GetTwoFactorSettings(ctx, userID)
	if err != nil {
		return false, fmt.Errorf("failed to get 2FA settings: %w", err)
	}
	if settings == nil || !settings.IsEnabled {
		return false, fmt.Errorf("2FA is not enabled")
	}

	// Decrypt the secret
	secret, err := s.totpManager.DecryptSecret(settings.SecretEncrypted)
	if err != nil {
		return false, fmt.Errorf("failed to decrypt secret: %w", err)
	}

	// Validate the code
	valid := s.totpManager.ValidateCode(secret, code)

	if valid {
		// Update last used timestamp
		_ = s.securityRepo.UpdateTwoFactorLastUsed(ctx, userID)
	}

	return valid, nil
}

// IsTwoFactorEnabled checks if 2FA is enabled for a user
func (s *SecurityService) IsTwoFactorEnabled(ctx context.Context, userID int64) (bool, error) {
	return s.securityRepo.IsTwoFactorEnabled(ctx, userID)
}

// InitiateEmailRecovery creates a recovery token and sends it via email
func (s *SecurityService) InitiateEmailRecovery(ctx context.Context, email string) error {
	// Get user by email
	user, err := s.userRepo.GetByEmail(ctx, email)
	if err != nil {
		return fmt.Errorf("failed to get user: %w", err)
	}
	// Don't reveal if email exists
	if user == nil {
		return nil
	}

	// Check if 2FA is enabled
	enabled, err := s.securityRepo.IsTwoFactorEnabled(ctx, user.ID)
	if err != nil {
		return fmt.Errorf("failed to check 2FA status: %w", err)
	}
	if !enabled {
		return nil // No 2FA, nothing to recover
	}

	// Generate recovery token
	token, err := generateSecureToken()
	if err != nil {
		return fmt.Errorf("failed to generate token: %w", err)
	}
	tokenHash := hashToken(token)

	// Create recovery record (valid for 1 hour)
	if err := s.securityRepo.CreateRecoveryToken(ctx, user.ID, tokenHash, time.Hour); err != nil {
		return fmt.Errorf("failed to create recovery token: %w", err)
	}

	// TODO: Send email with recovery link
	// The recovery link should contain the raw token (not hashed)
	// e.g., https://heal.tn/2fa-recovery?token=<token>

	return nil
}

// CompleteEmailRecovery verifies the token and disables 2FA
func (s *SecurityService) CompleteEmailRecovery(ctx context.Context, token string) error {
	// Hash token to find in DB
	tokenHash := hashToken(token)

	// Get recovery record
	recovery, err := s.securityRepo.GetValidTwoFactorRecovery(ctx, tokenHash)
	if err != nil {
		return fmt.Errorf("failed to get recovery token: %w", err)
	}
	if recovery == nil {
		return fmt.Errorf("invalid or expired recovery token")
	}

	// Disable 2FA for the user
	if err := s.securityRepo.DisableTwoFactor(ctx, recovery.UserID); err != nil {
		return fmt.Errorf("failed to disable 2FA: %w", err)
	}

	// Mark recovery token as used
	if err := s.securityRepo.MarkTwoFactorRecoveryUsed(ctx, recovery.ID); err != nil {
		return fmt.Errorf("failed to mark recovery as used: %w", err)
	}

	// Revoke all refresh tokens for security
	if err := s.userRepo.RevokeAllUserTokens(ctx, recovery.UserID); err != nil {
		return fmt.Errorf("failed to revoke tokens: %w", err)
	}

	return nil
}

// Helper functions
func generateSecureToken() (string, error) {
	bytes := make([]byte, 32)
	if _, err := rand.Read(bytes); err != nil {
		return "", err
	}
	return base64.URLEncoding.EncodeToString(bytes), nil
}

func hashToken(token string) string {
	hash := sha256.Sum256([]byte(token))
	return base64.URLEncoding.EncodeToString(hash[:])
}
