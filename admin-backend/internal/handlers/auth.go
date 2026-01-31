package handlers

import (
	"context"
	"log"
	"net/http"

	"golang.org/x/crypto/bcrypt"

	"github.com/neurovers/heal/admin-backend/internal/auth"
	"github.com/neurovers/heal/admin-backend/internal/domain"
)

type AuthHandler struct {
	userRepo   UserRepositoryInterface
	jwtManager *auth.JWTManager
}

type UserRepositoryInterface interface {
	GetByEmail(ctx context.Context, email string) (*domain.User, error)
	UpdateLastLogin(ctx context.Context, id int64) error
}

func NewAuthHandler(userRepo UserRepositoryInterface, jwtManager *auth.JWTManager) *AuthHandler {
	return &AuthHandler{
		userRepo:   userRepo,
		jwtManager: jwtManager,
	}
}

type LoginRequest struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

type LoginResponse struct {
	AccessToken string       `json:"accessToken"`
	User        UserResponse `json:"user"`
}

type UserResponse struct {
	ID        int64  `json:"id"`
	Email     string `json:"email"`
	FirstName string `json:"firstName"`
	LastName  string `json:"lastName"`
	Role      string `json:"role"`
}

func (h *AuthHandler) Login(w http.ResponseWriter, r *http.Request) {
	log.Println("=== LOGIN ATTEMPT START ===")
	
	var req LoginRequest
	if err := DecodeJSON(r, &req); err != nil {
		log.Printf("ERROR: Failed to decode JSON: %v", err)
		WriteBadRequest(w, "Invalid request body")
		return
	}
	log.Printf("Request received - Email: %s, Password length: %d", req.Email, len(req.Password))

	if req.Email == "" || req.Password == "" {
		log.Println("ERROR: Email or password is empty")
		WriteBadRequest(w, "Email and password are required")
		return
	}

	// Get user by email
	log.Printf("Looking up user by email: %s", req.Email)
	user, err := h.userRepo.GetByEmail(r.Context(), req.Email)
	if err != nil {
		log.Printf("ERROR: Database error getting user: %v", err)
		WriteInternalError(w, "Failed to authenticate")
		return
	}
	if user == nil {
		log.Printf("ERROR: User not found for email: %s", req.Email)
		WriteUnauthorized(w, "Invalid email or password")
		return
	}
	log.Printf("User found - ID: %d, Role: %s, Status: %s", user.ID, user.Role, user.Status)

	// Check if user is admin
	if user.Role != domain.RoleAdmin {
		log.Printf("ERROR: User is not admin. Role: %s", user.Role)
		WriteForbidden(w, "Admin access required")
		return
	}
	log.Println("✓ User is admin")

	// Check if user is active
	if user.Status != domain.StatusActive {
		log.Printf("ERROR: User is not active. Status: %s", user.Status)
		WriteForbidden(w, "Account is not active")
		return
	}
	log.Println("✓ User is active")

	// Verify password
	if user.PasswordHash == nil {
		log.Println("ERROR: User has no password hash")
		WriteUnauthorized(w, "Invalid email or password")
		return
	}
	log.Printf("Password hash exists - Length: %d, Preview: %s...", len(*user.PasswordHash), (*user.PasswordHash)[:20])
	
	log.Printf("Comparing password (length %d) with hash (length %d)", len(req.Password), len(*user.PasswordHash))
	if err := bcrypt.CompareHashAndPassword([]byte(*user.PasswordHash), []byte(req.Password)); err != nil {
		log.Printf("ERROR: Password comparison failed: %v", err)
		WriteUnauthorized(w, "Invalid email or password")
		return
	}
	log.Println("✓ Password verified successfully")

	// Generate token pair
	log.Println("Generating JWT token...")
	tokenPair, err := h.jwtManager.GenerateTokenPair(user.ID, user.Email, string(user.Role))
	if err != nil {
		log.Printf("ERROR: Failed to generate token: %v", err)
		WriteInternalError(w, "Failed to generate token")
		return
	}
	log.Println("✓ Token generated successfully")

	// Update last login
	_ = h.userRepo.UpdateLastLogin(r.Context(), user.ID)

	// Return response
	log.Println("=== LOGIN SUCCESS ===")
	WriteSuccess(w, LoginResponse{
		AccessToken: tokenPair.AccessToken,
		User: UserResponse{
			ID:        user.ID,
			Email:     user.Email,
			FirstName: user.FirstName,
			LastName:  user.LastName,
			Role:      string(user.Role),
		},
	})
}
