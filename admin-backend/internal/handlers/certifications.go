package handlers

import (
	"net/http"

	"github.com/neurovers/heal/admin-backend/internal/domain"
	"github.com/neurovers/heal/admin-backend/internal/repository"
)

type CertificationHandler struct {
	repo *repository.CertificationRepository
}

func NewCertificationHandler(repo *repository.CertificationRepository) *CertificationHandler {
	return &CertificationHandler{repo: repo}
}

// Day handlers
func (h *CertificationHandler) GetAllDays(w http.ResponseWriter, r *http.Request) {
	days, err := h.repo.GetAllDays(r.Context())
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteSuccess(w, days)
}

func (h *CertificationHandler) GetDayByID(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "invalid day id")
		return
	}

	day, err := h.repo.GetDayByID(r.Context(), id)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	if day == nil {
		WriteNotFound(w, "certification day not found")
		return
	}
	WriteSuccess(w, day)
}

func (h *CertificationHandler) CreateDay(w http.ResponseWriter, r *http.Request) {
	var d domain.CertificationDay
	if err := DecodeJSON(r, &d); err != nil {
		WriteBadRequest(w, "invalid request body")
		return
	}

	if d.Name == "" {
		WriteBadRequest(w, "name is required")
		return
	}

	if err := h.repo.CreateDay(r.Context(), &d); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteCreated(w, d)
}

func (h *CertificationHandler) UpdateDay(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "invalid day id")
		return
	}

	var d domain.CertificationDay
	if err := DecodeJSON(r, &d); err != nil {
		WriteBadRequest(w, "invalid request body")
		return
	}
	d.ID = id

	if err := h.repo.UpdateDay(r.Context(), &d); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteSuccess(w, d)
}

func (h *CertificationHandler) DeleteDay(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "invalid day id")
		return
	}

	if err := h.repo.DeleteDay(r.Context(), id); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteMessage(w, "certification day deleted successfully")
}

// Specialty handlers
func (h *CertificationHandler) GetAllSpecialties(w http.ResponseWriter, r *http.Request) {
	dayID := int64(ParseIntQuery(r, "dayId", 0))

	specialties, err := h.repo.GetAllSpecialties(r.Context(), dayID)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteSuccess(w, specialties)
}

func (h *CertificationHandler) GetSpecialtyByID(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "invalid specialty id")
		return
	}

	specialty, err := h.repo.GetSpecialtyByID(r.Context(), id)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	if specialty == nil {
		WriteNotFound(w, "certification specialty not found")
		return
	}
	WriteSuccess(w, specialty)
}

func (h *CertificationHandler) CreateSpecialty(w http.ResponseWriter, r *http.Request) {
	var s domain.CertificationSpecialty
	if err := DecodeJSON(r, &s); err != nil {
		WriteBadRequest(w, "invalid request body")
		return
	}

	if s.DayID == 0 || s.Name == "" || s.Slug == "" {
		WriteBadRequest(w, "dayId, name, and slug are required")
		return
	}

	if err := h.repo.CreateSpecialty(r.Context(), &s); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteCreated(w, s)
}

func (h *CertificationHandler) UpdateSpecialty(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "invalid specialty id")
		return
	}

	var s domain.CertificationSpecialty
	if err := DecodeJSON(r, &s); err != nil {
		WriteBadRequest(w, "invalid request body")
		return
	}
	s.ID = id

	if err := h.repo.UpdateSpecialty(r.Context(), &s); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteSuccess(w, s)
}

func (h *CertificationHandler) DeleteSpecialty(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "invalid specialty id")
		return
	}

	if err := h.repo.DeleteSpecialty(r.Context(), id); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteMessage(w, "certification specialty deleted successfully")
}

// Series handlers
func (h *CertificationHandler) GetAllSeries(w http.ResponseWriter, r *http.Request) {
	params := domain.NewPaginationParams(
		ParseIntQuery(r, "page", 1),
		ParseIntQuery(r, "pageSize", 20),
	)
	specialtyID := int64(ParseIntQuery(r, "specialtyId", 0))

	result, err := h.repo.GetAllSeries(r.Context(), params, specialtyID)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteSuccess(w, result)
}

func (h *CertificationHandler) GetSeriesByID(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "invalid series id")
		return
	}

	series, err := h.repo.GetSeriesByID(r.Context(), id)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	if series == nil {
		WriteNotFound(w, "certification series not found")
		return
	}
	WriteSuccess(w, series)
}

func (h *CertificationHandler) CreateSeries(w http.ResponseWriter, r *http.Request) {
	var s domain.CertificationSeries
	if err := DecodeJSON(r, &s); err != nil {
		WriteBadRequest(w, "invalid request body")
		return
	}

	if s.CertificationSpecialtyID == 0 || s.ExamID == 0 || s.Name == "" || s.Slug == "" {
		WriteBadRequest(w, "certificationSpecialtyId, examId, name, and slug are required")
		return
	}

	if err := h.repo.CreateSeries(r.Context(), &s); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteCreated(w, s)
}

func (h *CertificationHandler) UpdateSeries(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "invalid series id")
		return
	}

	var s domain.CertificationSeries
	if err := DecodeJSON(r, &s); err != nil {
		WriteBadRequest(w, "invalid request body")
		return
	}
	s.ID = id

	if err := h.repo.UpdateSeries(r.Context(), &s); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteSuccess(w, s)
}

func (h *CertificationHandler) DeleteSeries(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "invalid series id")
		return
	}

	if err := h.repo.DeleteSeries(r.Context(), id); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteMessage(w, "certification series deleted successfully")
}
