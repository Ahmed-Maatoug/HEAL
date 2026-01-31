package handlers

import (
	"net/http"

	"github.com/neurovers/heal/admin-backend/internal/domain"
	"github.com/neurovers/heal/admin-backend/internal/repository"
)

type UserHandler struct {
	repo *repository.UserRepository
}

func NewUserHandler(repo *repository.UserRepository) *UserHandler {
	return &UserHandler{repo: repo}
}

func (h *UserHandler) GetAll(w http.ResponseWriter, r *http.Request) {
	params := domain.NewPaginationParams(
		ParseIntQuery(r, "page", 1),
		ParseIntQuery(r, "pageSize", 20),
	)
	role := ParseStringQuery(r, "role", "")
	status := ParseStringQuery(r, "status", "")
	search := ParseStringQuery(r, "search", "")

	result, err := h.repo.GetAll(r.Context(), params, role, status, search)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteSuccess(w, result)
}

func (h *UserHandler) GetByID(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "invalid user id")
		return
	}

	user, err := h.repo.GetByID(r.Context(), id)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	if user == nil {
		WriteNotFound(w, "user not found")
		return
	}
	WriteSuccess(w, user)
}

type CreateUserRequest struct {
	Email     string `json:"email"`
	Password  string `json:"password"`
	FirstName string `json:"firstName"`
	LastName  string `json:"lastName"`
	Role      string `json:"role"`
}

func (h *UserHandler) Create(w http.ResponseWriter, r *http.Request) {
	var req CreateUserRequest
	if err := DecodeJSON(r, &req); err != nil {
		WriteBadRequest(w, "invalid request body")
		return
	}

	if req.Email == "" || req.FirstName == "" || req.LastName == "" {
		WriteBadRequest(w, "email, firstName, and lastName are required")
		return
	}

	user := &domain.User{
		Email:         req.Email,
		PasswordHash:  &req.Password, // Should be hashed in production
		FirstName:     req.FirstName,
		LastName:      req.LastName,
		Role:          domain.UserRole(req.Role),
		Status:        domain.StatusActive,
		EmailVerified: false,
	}

	if err := h.repo.Create(r.Context(), user); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteCreated(w, user)
}

type UpdateUserRequest struct {
	FirstName         string  `json:"firstName"`
	LastName          string  `json:"lastName"`
	PhoneNumber       *string `json:"phoneNumber"`
	ProfilePictureURL *string `json:"profilePictureUrl"`
	Role              string  `json:"role"`
	Status            string  `json:"status"`
}

func (h *UserHandler) Update(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "invalid user id")
		return
	}

	var req UpdateUserRequest
	if err := DecodeJSON(r, &req); err != nil {
		WriteBadRequest(w, "invalid request body")
		return
	}

	user, err := h.repo.GetByID(r.Context(), id)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	if user == nil {
		WriteNotFound(w, "user not found")
		return
	}

	user.FirstName = req.FirstName
	user.LastName = req.LastName
	user.PhoneNumber = req.PhoneNumber
	user.ProfilePictureURL = req.ProfilePictureURL
	user.Role = domain.UserRole(req.Role)
	user.Status = domain.UserStatus(req.Status)

	if err := h.repo.Update(r.Context(), user); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteSuccess(w, user)
}

func (h *UserHandler) Delete(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "invalid user id")
		return
	}

	if err := h.repo.Delete(r.Context(), id); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteMessage(w, "user deactivated successfully")
}

type UpdateStatusRequest struct {
	Status string `json:"status"`
}

func (h *UserHandler) UpdateStatus(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "invalid user id")
		return
	}

	var req UpdateStatusRequest
	if err := DecodeJSON(r, &req); err != nil {
		WriteBadRequest(w, "invalid request body")
		return
	}

	if err := h.repo.UpdateStatus(r.Context(), id, domain.UserStatus(req.Status)); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteMessage(w, "status updated successfully")
}

type UpdateRoleRequest struct {
	Role string `json:"role"`
}

func (h *UserHandler) UpdateRole(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "invalid user id")
		return
	}

	var req UpdateRoleRequest
	if err := DecodeJSON(r, &req); err != nil {
		WriteBadRequest(w, "invalid request body")
		return
	}

	if err := h.repo.UpdateRole(r.Context(), id, domain.UserRole(req.Role)); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteMessage(w, "role updated successfully")
}

// Student handlers
func (h *UserHandler) GetAllStudents(w http.ResponseWriter, r *http.Request) {
	params := domain.NewPaginationParams(
		ParseIntQuery(r, "page", 1),
		ParseIntQuery(r, "pageSize", 20),
	)
	universityID := int64(ParseIntQuery(r, "universityId", 0))
	search := ParseStringQuery(r, "search", "")

	result, err := h.repo.GetAllStudents(r.Context(), params, universityID, search)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteSuccess(w, result)
}

func (h *UserHandler) GetStudentByID(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "invalid student id")
		return
	}

	student, err := h.repo.GetStudentByID(r.Context(), id)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	if student == nil {
		WriteNotFound(w, "student not found")
		return
	}
	WriteSuccess(w, student)
}

// University handlers
func (h *UserHandler) GetAllUniversities(w http.ResponseWriter, r *http.Request) {
	universities, err := h.repo.GetAllUniversities(r.Context())
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteSuccess(w, universities)
}

func (h *UserHandler) CreateUniversity(w http.ResponseWriter, r *http.Request) {
	var u domain.University
	if err := DecodeJSON(r, &u); err != nil {
		WriteBadRequest(w, "invalid request body")
		return
	}

	if err := h.repo.CreateUniversity(r.Context(), &u); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteCreated(w, u)
}

func (h *UserHandler) UpdateUniversity(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "invalid university id")
		return
	}

	var u domain.University
	if err := DecodeJSON(r, &u); err != nil {
		WriteBadRequest(w, "invalid request body")
		return
	}
	u.ID = id

	if err := h.repo.UpdateUniversity(r.Context(), &u); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteSuccess(w, u)
}

func (h *UserHandler) DeleteUniversity(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "invalid university id")
		return
	}

	if err := h.repo.DeleteUniversity(r.Context(), id); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteMessage(w, "university deleted successfully")
}
