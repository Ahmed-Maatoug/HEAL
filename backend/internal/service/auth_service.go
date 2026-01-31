package service

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"strings"
	"time"

	"github.com/neurovers/heal/backend/internal/auth"
	"github.com/neurovers/heal/backend/internal/config"
	"github.com/neurovers/heal/backend/internal/domain"
	"github.com/neurovers/heal/backend/internal/events"
	"github.com/neurovers/heal/backend/internal/repository"
)

type AuthService struct {
	userRepo   *repository.UserRepository
	jwtManager *auth.JWTManager
	config     *config.Config
	emitter    events.EventEmitter
}

func NewAuthService(userRepo *repository.UserRepository, jwtManager *auth.JWTManager, cfg *config.Config, emitter events.EventEmitter) *AuthService {
	return &AuthService{
		userRepo:   userRepo,
		jwtManager: jwtManager,
		config:     cfg,
		emitter:    emitter,
	}
}

type AuthPayload struct {
	AccessToken  string
	RefreshToken string
	User         *domain.User
	ExpiresAt    time.Time
}

type RegisterInput struct {
	Email       string
	Password    string
	FirstName   string
	LastName    string
	PhoneNumber *string
	Faculty     *string
}

type LoginInput struct {
	Email    string
	Password string
}

func (s *AuthService) Register(ctx context.Context, input RegisterInput) (*AuthPayload, error) {
	// Normalize email to lowercase for case-insensitive matching
	normalizedEmail := strings.ToLower(strings.TrimSpace(input.Email))

	// Check if email exists
	exists, err := s.userRepo.EmailExists(ctx, normalizedEmail)
	if err != nil {
		return nil, fmt.Errorf("failed to check email: %w", err)
	}
	if exists {
		return nil, fmt.Errorf("email already registered")
	}

	// Validate password
	if err := auth.ValidatePasswordStrength(input.Password); err != nil {
		return nil, err
	}

	// Hash password
	passwordHash, err := auth.HashPassword(input.Password)
	if err != nil {
		return nil, fmt.Errorf("failed to hash password: %w", err)
	}

	// Create user
	user := &domain.User{
		Email:        normalizedEmail,
		PasswordHash: &passwordHash,
		FirstName:    input.FirstName,
		LastName:     input.LastName,
		PhoneNumber:  input.PhoneNumber,
		Role:         "STUDENT",
		Status:       "ACTIVE",
	}

	if err := s.userRepo.Create(ctx, user); err != nil {
		return nil, fmt.Errorf("failed to create user: %w", err)
	}

	// Create student record
	student := &domain.Student{
		UserID:  user.ID,
		Faculty: input.Faculty,
	}
	if err := s.userRepo.CreateStudent(ctx, student); err != nil {
		return nil, fmt.Errorf("failed to create student: %w", err)
	}

	// Emit user registered event for notification
	if s.emitter != nil {
		s.emitter.Emit(ctx, events.NewEvent(events.EventUserRegistered, user.ID, map[string]interface{}{
			"email":     user.Email,
			"firstName": user.FirstName,
		}))
	}

	// Generate tokens
	return s.generateAuthPayload(ctx, user)
}

func (s *AuthService) Login(ctx context.Context, input LoginInput) (*AuthPayload, error) {
	// Normalize email to lowercase for case-insensitive matching
	normalizedEmail := strings.ToLower(strings.TrimSpace(input.Email))

	// Get user by email
	user, err := s.userRepo.GetByEmail(ctx, normalizedEmail)
	if err != nil {
		return nil, fmt.Errorf("failed to get user: %w", err)
	}
	if user == nil {
		return nil, fmt.Errorf("invalid email or password")
	}

	// Check if user has password (not social-only)
	if user.PasswordHash == nil {
		return nil, fmt.Errorf("please use social login for this account")
	}

	// Verify password
	valid, err := auth.VerifyPassword(input.Password, *user.PasswordHash)
	if err != nil {
		return nil, fmt.Errorf("failed to verify password: %w", err)
	}
	if !valid {
		return nil, fmt.Errorf("invalid email or password")
	}

	// Check user status
	if user.Status != "ACTIVE" {
		return nil, fmt.Errorf("account is not active")
	}

	// Update last login
	if err := s.userRepo.UpdateLastLogin(ctx, user.ID); err != nil {
		// Log error but don't fail
		fmt.Printf("failed to update last login: %v\n", err)
	}

	// Generate tokens
	return s.generateAuthPayload(ctx, user)
}

func (s *AuthService) RefreshToken(ctx context.Context, refreshToken string) (*AuthPayload, error) {
	// Hash the token to find it in DB
	tokenHash := hashToken(refreshToken)

	// Get refresh token from DB
	token, err := s.userRepo.GetRefreshToken(ctx, tokenHash)
	if err != nil {
		return nil, fmt.Errorf("failed to get refresh token: %w", err)
	}
	if token == nil {
		return nil, fmt.Errorf("invalid or expired refresh token")
	}

	// Get user
	user, err := s.userRepo.GetByID(ctx, token.UserID)
	if err != nil {
		return nil, fmt.Errorf("failed to get user: %w", err)
	}
	if user == nil || user.Status != "ACTIVE" {
		return nil, fmt.Errorf("user not found or inactive")
	}

	// Revoke old token
	if err := s.userRepo.RevokeRefreshToken(ctx, tokenHash); err != nil {
		return nil, fmt.Errorf("failed to revoke old token: %w", err)
	}

	// Generate new tokens
	return s.generateAuthPayload(ctx, user)
}

func (s *AuthService) Logout(ctx context.Context, userID int64, refreshToken *string) error {
	if refreshToken != nil {
		tokenHash := hashToken(*refreshToken)
		return s.userRepo.RevokeRefreshToken(ctx, tokenHash)
	}
	// Revoke all tokens if no specific token provided
	return s.userRepo.RevokeAllUserTokens(ctx, userID)
}

func (s *AuthService) ChangePassword(ctx context.Context, userID int64, currentPassword, newPassword string) error {
	// Get user
	user, err := s.userRepo.GetByID(ctx, userID)
	if err != nil {
		return fmt.Errorf("failed to get user: %w", err)
	}
	if user == nil {
		return fmt.Errorf("user not found")
	}
	if user.PasswordHash == nil {
		return fmt.Errorf("cannot change password for social login account")
	}

	// Verify current password
	valid, err := auth.VerifyPassword(currentPassword, *user.PasswordHash)
	if err != nil {
		return fmt.Errorf("failed to verify password: %w", err)
	}
	if !valid {
		return fmt.Errorf("current password is incorrect")
	}

	// Validate new password
	if err := auth.ValidatePasswordStrength(newPassword); err != nil {
		return err
	}

	// Hash new password
	passwordHash, err := auth.HashPassword(newPassword)
	if err != nil {
		return fmt.Errorf("failed to hash password: %w", err)
	}

	// Update password
	if err := s.userRepo.UpdatePassword(ctx, userID, passwordHash); err != nil {
		return fmt.Errorf("failed to update password: %w", err)
	}

	// Emit password changed event for notification
	if s.emitter != nil {
		s.emitter.Emit(ctx, events.NewEvent(events.EventPasswordChanged, userID, nil))
	}

	// Revoke all refresh tokens
	return s.userRepo.RevokeAllUserTokens(ctx, userID)
}

// SetPassword allows a social-only user to create a password for their account
func (s *AuthService) SetPassword(ctx context.Context, userID int64, newPassword string) error {
	// Get user
	user, err := s.userRepo.GetByID(ctx, userID)
	if err != nil {
		return fmt.Errorf("failed to get user: %w", err)
	}
	if user == nil {
		return fmt.Errorf("user not found")
	}

	// Check if user already has a password
	if user.PasswordHash != nil && *user.PasswordHash != "" {
		return fmt.Errorf("password already set, use change password instead")
	}

	// Validate password strength
	if err := auth.ValidatePasswordStrength(newPassword); err != nil {
		return err
	}

	// Hash password
	passwordHash, err := auth.HashPassword(newPassword)
	if err != nil {
		return fmt.Errorf("failed to hash password: %w", err)
	}

	// Update password
	if err := s.userRepo.UpdatePassword(ctx, userID, passwordHash); err != nil {
		return fmt.Errorf("failed to update password: %w", err)
	}

	return nil
}

// GetSecurityStatus returns the security status for a user (password, social accounts)
func (s *AuthService) GetSecurityStatus(ctx context.Context, userID int64) (*SecurityStatus, error) {
	// Get user to check social account links
	user, err := s.userRepo.GetByID(ctx, userID)
	if err != nil {
		return nil, fmt.Errorf("failed to get user: %w", err)
	}
	if user == nil {
		return nil, fmt.Errorf("user not found")
	}

	// Check if user has password set
	hasPassword := user.PasswordHash != nil && *user.PasswordHash != ""

	// Build list of linked social providers from google_id/facebook_id columns
	providers := make([]string, 0, 2)
	if user.GoogleID != nil && *user.GoogleID != "" {
		providers = append(providers, "google")
	}
	if user.FacebookID != nil && *user.FacebookID != "" {
		providers = append(providers, "facebook")
	}

	return &SecurityStatus{
		HasPassword:       hasPassword,
		HasSocialAccounts: len(providers) > 0,
		SocialProviders:   providers,
	}, nil
}

// ResetAccountProgress clears all learning progress while preserving the account
func (s *AuthService) ResetAccountProgress(ctx context.Context, userID int64, confirmationEmail string) ([]string, error) {
	// Get user
	user, err := s.userRepo.GetByID(ctx, userID)
	if err != nil {
		return nil, fmt.Errorf("failed to get user: %w", err)
	}
	if user == nil {
		return nil, fmt.Errorf("user not found")
	}

	// Verify email matches
	if user.Email != confirmationEmail {
		return nil, fmt.Errorf("confirmation email does not match")
	}

	// Get student record
	student, err := s.userRepo.GetStudentByUserID(ctx, userID)
	if err != nil {
		return nil, fmt.Errorf("failed to get student: %w", err)
	}
	if student == nil {
		return []string{}, nil // No student record, nothing to reset
	}

	// Reset progress
	tablesCleared, err := s.userRepo.ResetAccountProgress(ctx, student.ID)
	if err != nil {
		return nil, fmt.Errorf("failed to reset progress: %w", err)
	}

	return tablesCleared, nil
}

// SecurityStatus represents the security status of a user account
type SecurityStatus struct {
	HasPassword       bool
	HasSocialAccounts bool
	SocialProviders   []string
}

func (s *AuthService) ForgotPassword(ctx context.Context, email string) error {
	// Normalize email to lowercase for case-insensitive matching
	normalizedEmail := strings.ToLower(strings.TrimSpace(email))

	// Get user by email
	user, err := s.userRepo.GetByEmail(ctx, normalizedEmail)
	if err != nil {
		return fmt.Errorf("failed to get user: %w", err)
	}
	// Don't reveal if email exists
	if user == nil {
		return nil
	}

	// Generate reset token
	token, err := generateSecureToken()
	if err != nil {
		return fmt.Errorf("failed to generate token: %w", err)
	}
	tokenHash := hashToken(token)

	// Create password reset record
	reset := &domain.PasswordReset{
		UserID:    user.ID,
		TokenHash: tokenHash,
		ExpiresAt: time.Now().Add(time.Hour), // 1 hour expiry
	}
	if err := s.userRepo.CreatePasswordReset(ctx, reset); err != nil {
		return fmt.Errorf("failed to create password reset: %w", err)
	}

	// TODO: Send email with reset link
	// The reset link should contain the raw token (not hashed)
	// e.g., https://heal.tn/reset-password?token=<token>

	return nil
}

func (s *AuthService) ResetPassword(ctx context.Context, token, newPassword string) error {
	// Hash token to find in DB
	tokenHash := hashToken(token)

	// Get reset record
	reset, err := s.userRepo.GetPasswordReset(ctx, tokenHash)
	if err != nil {
		return fmt.Errorf("failed to get reset token: %w", err)
	}
	if reset == nil {
		return fmt.Errorf("invalid or expired reset token")
	}

	// Validate new password
	if err := auth.ValidatePasswordStrength(newPassword); err != nil {
		return err
	}

	// Hash new password
	passwordHash, err := auth.HashPassword(newPassword)
	if err != nil {
		return fmt.Errorf("failed to hash password: %w", err)
	}

	// Update password
	if err := s.userRepo.UpdatePassword(ctx, reset.UserID, passwordHash); err != nil {
		return fmt.Errorf("failed to update password: %w", err)
	}

	// Mark reset as used
	if err := s.userRepo.MarkPasswordResetUsed(ctx, reset.ID); err != nil {
		return fmt.Errorf("failed to mark reset as used: %w", err)
	}

	// Revoke all refresh tokens
	return s.userRepo.RevokeAllUserTokens(ctx, reset.UserID)
}

func (s *AuthService) VerifyEmail(ctx context.Context, token string) error {
	// TODO: Implement email verification with token
	// This would require a separate verification_tokens table
	return nil
}

// Social login helpers

// GoogleTokenInfo represents the response from Google's tokeninfo endpoint
type GoogleTokenInfo struct {
	Sub           string `json:"sub"`           // User's Google ID
	Email         string `json:"email"`
	EmailVerified string `json:"email_verified"`
	Name          string `json:"name"`
	GivenName     string `json:"given_name"`
	FamilyName    string `json:"family_name"`
	Picture       string `json:"picture"`
	Aud           string `json:"aud"` // Client ID
}

// FacebookUserInfo represents the response from Facebook's Graph API
type FacebookUserInfo struct {
	ID        string `json:"id"`
	Email     string `json:"email"`
	FirstName string `json:"first_name"`
	LastName  string `json:"last_name"`
	Picture   struct {
		Data struct {
			URL string `json:"url"`
		} `json:"data"`
	} `json:"picture"`
}

func (s *AuthService) GoogleLogin(ctx context.Context, idToken string) (*AuthPayload, error) {
	// Verify the Google ID token
	tokenInfo, err := s.verifyGoogleIDToken(ctx, idToken)
	if err != nil {
		return nil, fmt.Errorf("invalid Google token: %w", err)
	}

	// Validate the audience (client ID)
	if tokenInfo.Aud != s.config.OAuth.GoogleClientID {
		return nil, fmt.Errorf("invalid Google token audience")
	}

	// Normalize email to lowercase for case-insensitive matching
	normalizedEmail := strings.ToLower(strings.TrimSpace(tokenInfo.Email))

	var user *domain.User

	// Step 1: Check if user exists by Google ID
	user, err = s.userRepo.GetByGoogleID(ctx, tokenInfo.Sub)
	if err != nil {
		return nil, fmt.Errorf("failed to check Google ID: %w", err)
	}

	if user != nil {
		// User found by Google ID - verify they're active
		if user.Status != "ACTIVE" {
			return nil, fmt.Errorf("user account is not active")
		}
	} else {
		// Step 2: Check if user exists with this email
		user, err = s.userRepo.GetByEmail(ctx, normalizedEmail)
		if err != nil {
			return nil, fmt.Errorf("failed to check email: %w", err)
		}

		if user != nil {
			// Link Google account to existing user
			if err := s.userRepo.LinkGoogleAccount(ctx, user.ID, tokenInfo.Sub); err != nil {
				return nil, fmt.Errorf("failed to link Google account: %w", err)
			}
			// Update the user object with the new Google ID
			user.GoogleID = &tokenInfo.Sub

			// Emit social account linked event
			if s.emitter != nil {
				s.emitter.Emit(ctx, events.NewEvent(events.EventSocialAccountLinked, user.ID, map[string]interface{}{
					"provider": "Google",
				}))
			}
		} else {
			// Step 3: Create new user with Google ID
			firstName := tokenInfo.GivenName
			if firstName == "" {
				firstName = tokenInfo.Name
			}
			lastName := tokenInfo.FamilyName
			if lastName == "" && firstName == tokenInfo.Name {
				lastName = "" // Use empty if only full name provided
			}

			user = &domain.User{
				Email:             normalizedEmail, // Use normalized lowercase email
				FirstName:         firstName,
				LastName:          lastName,
				ProfilePictureURL: &tokenInfo.Picture,
				Role:              "STUDENT",
				Status:            "ACTIVE",
				EmailVerified:     tokenInfo.EmailVerified == "true",
				GoogleID:          &tokenInfo.Sub,
			}
			if user.EmailVerified {
				now := time.Now()
				user.EmailVerifiedAt = &now
			}

			if err := s.userRepo.Create(ctx, user); err != nil {
				return nil, fmt.Errorf("failed to create user: %w", err)
			}

			// Create student record
			student := &domain.Student{UserID: user.ID}
			if err := s.userRepo.CreateStudent(ctx, student); err != nil {
				return nil, fmt.Errorf("failed to create student: %w", err)
			}

			// Emit user registered event for new user via social login
			if s.emitter != nil {
				s.emitter.Emit(ctx, events.NewEvent(events.EventUserRegistered, user.ID, map[string]interface{}{
					"email":     user.Email,
					"firstName": user.FirstName,
					"provider":  "Google",
				}))
			}
		}
	}

	// Update last login
	if err := s.userRepo.UpdateLastLogin(ctx, user.ID); err != nil {
		fmt.Printf("failed to update last login: %v\n", err)
	}

	// Generate tokens
	return s.generateAuthPayload(ctx, user)
}

func (s *AuthService) FacebookLogin(ctx context.Context, accessToken string) (*AuthPayload, error) {
	// Verify the Facebook access token and get user info
	fbUser, err := s.verifyFacebookToken(ctx, accessToken)
	if err != nil {
		return nil, fmt.Errorf("invalid Facebook token: %w", err)
	}

	// Normalize email to lowercase for case-insensitive matching
	normalizedEmail := strings.ToLower(strings.TrimSpace(fbUser.Email))

	var user *domain.User

	// Step 1: Check if user exists by Facebook ID
	user, err = s.userRepo.GetByFacebookID(ctx, fbUser.ID)
	if err != nil {
		return nil, fmt.Errorf("failed to check Facebook ID: %w", err)
	}

	if user != nil {
		// User found by Facebook ID - verify they're active
		if user.Status != "ACTIVE" {
			return nil, fmt.Errorf("user account is not active")
		}
	} else {
		// Step 2: Check if user exists with this email (if Facebook provides email)
		if normalizedEmail != "" {
			user, err = s.userRepo.GetByEmail(ctx, normalizedEmail)
			if err != nil {
				return nil, fmt.Errorf("failed to check email: %w", err)
			}
		}

		if user != nil {
			// Link Facebook account to existing user
			if err := s.userRepo.LinkFacebookAccount(ctx, user.ID, fbUser.ID); err != nil {
				return nil, fmt.Errorf("failed to link Facebook account: %w", err)
			}
			// Update the user object with the new Facebook ID
			user.FacebookID = &fbUser.ID

			// Emit social account linked event
			if s.emitter != nil {
				s.emitter.Emit(ctx, events.NewEvent(events.EventSocialAccountLinked, user.ID, map[string]interface{}{
					"provider": "Facebook",
				}))
			}
		} else {
			// Step 3: Create new user with Facebook ID
			if normalizedEmail == "" {
				return nil, fmt.Errorf("email required for registration - please ensure email permission is granted")
			}

			pictureURL := fbUser.Picture.Data.URL
			user = &domain.User{
				Email:             normalizedEmail, // Use normalized lowercase email
				FirstName:         fbUser.FirstName,
				LastName:          fbUser.LastName,
				ProfilePictureURL: &pictureURL,
				Role:              "STUDENT",
				Status:            "ACTIVE",
				EmailVerified:     true, // Facebook emails are verified
				FacebookID:        &fbUser.ID,
			}
			now := time.Now()
			user.EmailVerifiedAt = &now

			if err := s.userRepo.Create(ctx, user); err != nil {
				return nil, fmt.Errorf("failed to create user: %w", err)
			}

			// Create student record
			student := &domain.Student{UserID: user.ID}
			if err := s.userRepo.CreateStudent(ctx, student); err != nil {
				return nil, fmt.Errorf("failed to create student: %w", err)
			}

			// Emit user registered event for new user via social login
			if s.emitter != nil {
				s.emitter.Emit(ctx, events.NewEvent(events.EventUserRegistered, user.ID, map[string]interface{}{
					"email":     user.Email,
					"firstName": user.FirstName,
					"provider":  "Facebook",
				}))
			}
		}
	}

	// Update last login
	if err := s.userRepo.UpdateLastLogin(ctx, user.ID); err != nil {
		fmt.Printf("failed to update last login: %v\n", err)
	}

	// Generate tokens
	return s.generateAuthPayload(ctx, user)
}

// verifyGoogleIDToken verifies a Google ID token and returns user info
func (s *AuthService) verifyGoogleIDToken(ctx context.Context, idToken string) (*GoogleTokenInfo, error) {
	// Use Google's tokeninfo endpoint for verification
	url := "https://oauth2.googleapis.com/tokeninfo?id_token=" + idToken

	req, err := http.NewRequestWithContext(ctx, "GET", url, nil)
	if err != nil {
		return nil, err
	}

	client := &http.Client{Timeout: 10 * time.Second}
	resp, err := client.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("token verification failed with status: %d", resp.StatusCode)
	}

	var tokenInfo GoogleTokenInfo
	if err := json.NewDecoder(resp.Body).Decode(&tokenInfo); err != nil {
		return nil, err
	}

	return &tokenInfo, nil
}

// verifyFacebookToken verifies a Facebook access token and returns user info
func (s *AuthService) verifyFacebookToken(ctx context.Context, accessToken string) (*FacebookUserInfo, error) {
	// Get user info from Facebook Graph API
	url := fmt.Sprintf(
		"https://graph.facebook.com/me?fields=id,email,first_name,last_name,picture&access_token=%s",
		accessToken,
	)

	req, err := http.NewRequestWithContext(ctx, "GET", url, nil)
	if err != nil {
		return nil, err
	}

	client := &http.Client{Timeout: 10 * time.Second}
	resp, err := client.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("token verification failed with status: %d", resp.StatusCode)
	}

	var userInfo FacebookUserInfo
	if err := json.NewDecoder(resp.Body).Decode(&userInfo); err != nil {
		return nil, err
	}

	return &userInfo, nil
}

// Helper functions
func (s *AuthService) generateAuthPayload(ctx context.Context, user *domain.User) (*AuthPayload, error) {
	// Generate JWT tokens
	tokenPair, err := s.jwtManager.GenerateTokenPair(user.ID, user.Email, string(user.Role))
	if err != nil {
		return nil, fmt.Errorf("failed to generate tokens: %w", err)
	}

	// Store refresh token hash in DB
	refreshTokenHash := hashToken(tokenPair.RefreshToken)
	refreshToken := &domain.RefreshToken{
		UserID:    user.ID,
		TokenHash: refreshTokenHash,
		ExpiresAt: time.Now().Add(s.config.JWT.RefreshExpiry),
	}
	if err := s.userRepo.CreateRefreshToken(ctx, refreshToken); err != nil {
		return nil, fmt.Errorf("failed to store refresh token: %w", err)
	}

	return &AuthPayload{
		AccessToken:  tokenPair.AccessToken,
		RefreshToken: tokenPair.RefreshToken,
		User:         user,
		ExpiresAt:    tokenPair.ExpiresAt,
	}, nil
}

func (s *AuthService) GetUserByID(ctx context.Context, userID int64) (*domain.User, error) {
	return s.userRepo.GetByID(ctx, userID)
}

func (s *AuthService) GetStudentByUserID(ctx context.Context, userID int64) (*domain.Student, error) {
	return s.userRepo.GetStudentByUserID(ctx, userID)
}
