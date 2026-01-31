package rest

import (
	"encoding/json"
	"net/http"
	"strconv"

	"github.com/go-chi/chi/v5"
	"github.com/neurovers/heal/backend/internal/domain"
	"github.com/neurovers/heal/backend/internal/events"
	"github.com/neurovers/heal/backend/internal/middleware"
	"github.com/neurovers/heal/backend/internal/repository"
)

// UserHandler handles REST API requests for users
type UserHandler struct {
	userRepo *repository.UserRepository
	emitter  events.EventEmitter
}

// NewUserHandler creates a new user handler
func NewUserHandler(userRepo *repository.UserRepository, emitter events.EventEmitter) *UserHandler {
	return &UserHandler{
		userRepo: userRepo,
		emitter:  emitter,
	}
}

// UserResponse is the REST API response format for users
type UserResponse struct {
	ID                int64   `json:"id"`
	Email             string  `json:"email"`
	FirstName         string  `json:"firstName"`
	LastName          string  `json:"lastName"`
	PhoneNumber       *string `json:"phoneNumber,omitempty"`
	ProfilePictureURL *string `json:"profilePictureUrl,omitempty"`
	Role              string  `json:"role"`
	Status            string  `json:"status"`
	EmailVerified     bool    `json:"emailVerified"`
	CreatedAt         string  `json:"createdAt"`
	UpdatedAt         string  `json:"updatedAt"`
}

// UpdateUserRequest is the request body for updating a user
type UpdateUserRequest struct {
	FirstName         *string `json:"firstName,omitempty"`
	LastName          *string `json:"lastName,omitempty"`
	PhoneNumber       *string `json:"phoneNumber,omitempty"`
	ProfilePictureURL *string `json:"profilePictureUrl,omitempty"`
}

// Routes returns the user routes
func (h *UserHandler) Routes() chi.Router {
	r := chi.NewRouter()

	r.Get("/{id}", h.GetUser)
	r.Put("/{id}", h.UpdateUser)

	return r
}

// GetUser handles GET /v1/users/{id}
func (h *UserHandler) GetUser(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	idStr := chi.URLParam(r, "id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		BadRequest(w, "Invalid user ID")
		return
	}

	// Authorization check: users can only access their own data
	claims := middleware.GetClaimsFromContext(ctx)
	if claims == nil || claims.UserID != id {
		Forbidden(w, "Access denied")
		return
	}

	user, err := h.userRepo.GetByID(ctx, id)
	if err != nil {
		InternalError(w, "Failed to fetch user")
		return
	}
	if user == nil {
		NotFound(w, "User not found")
		return
	}

	Success(w, h.toUserResponse(user))
}

// UpdateUser handles PUT /v1/users/{id}
func (h *UserHandler) UpdateUser(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	idStr := chi.URLParam(r, "id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		BadRequest(w, "Invalid user ID")
		return
	}

	// Authorization check: users can only update their own data
	claims := middleware.GetClaimsFromContext(ctx)
	if claims == nil || claims.UserID != id {
		Forbidden(w, "Access denied")
		return
	}

	// Parse request body
	var req UpdateUserRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		BadRequest(w, "Invalid request body")
		return
	}

	// Fetch existing user
	user, err := h.userRepo.GetByID(ctx, id)
	if err != nil {
		InternalError(w, "Failed to fetch user")
		return
	}
	if user == nil {
		NotFound(w, "User not found")
		return
	}

	// Apply updates
	if req.FirstName != nil {
		user.FirstName = *req.FirstName
	}
	if req.LastName != nil {
		user.LastName = *req.LastName
	}
	if req.PhoneNumber != nil {
		user.PhoneNumber = req.PhoneNumber
	}
	if req.ProfilePictureURL != nil {
		user.ProfilePictureURL = req.ProfilePictureURL
	}

	// Save updates
	if err := h.userRepo.Update(ctx, user); err != nil {
		InternalError(w, "Failed to update user")
		return
	}

	// Emit profile updated event for notification
	if h.emitter != nil {
		h.emitter.Emit(ctx, events.NewEvent(events.EventProfileUpdated, id, map[string]interface{}{
			"firstName": user.FirstName,
			"lastName":  user.LastName,
		}))
	}

	Success(w, h.toUserResponse(user))
}

// Helper functions

func (h *UserHandler) toUserResponse(u *domain.User) UserResponse {
	return UserResponse{
		ID:                u.ID,
		Email:             u.Email,
		FirstName:         u.FirstName,
		LastName:          u.LastName,
		PhoneNumber:       u.PhoneNumber,
		ProfilePictureURL: u.ProfilePictureURL,
		Role:              string(u.Role),
		Status:            string(u.Status),
		EmailVerified:     u.EmailVerified,
		CreatedAt:         u.CreatedAt.Format("2006-01-02T15:04:05Z07:00"),
		UpdatedAt:         u.UpdatedAt.Format("2006-01-02T15:04:05Z07:00"),
	}
}
