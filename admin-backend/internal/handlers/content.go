package handlers

import (
	"net/http"

	"github.com/neurovers/heal/admin-backend/internal/domain"
	"github.com/neurovers/heal/admin-backend/internal/repository"
)

type ContentHandler struct {
	repo *repository.ContentRepository
}

func NewContentHandler(repo *repository.ContentRepository) *ContentHandler {
	return &ContentHandler{repo: repo}
}

// Specialty handlers
func (h *ContentHandler) GetAllSpecialties(w http.ResponseWriter, r *http.Request) {
	params := domain.NewPaginationParams(
		ParseIntQuery(r, "page", 1),
		ParseIntQuery(r, "pageSize", 20),
	)
	status := ParseStringQuery(r, "status", "")

	result, err := h.repo.GetAllSpecialties(r.Context(), params, status)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteSuccess(w, result)
}

func (h *ContentHandler) GetSpecialtyByID(w http.ResponseWriter, r *http.Request) {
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
		WriteNotFound(w, "specialty not found")
		return
	}
	WriteSuccess(w, specialty)
}

func (h *ContentHandler) CreateSpecialty(w http.ResponseWriter, r *http.Request) {
	var s domain.Specialty
	if err := DecodeJSON(r, &s); err != nil {
		WriteBadRequest(w, "invalid request body")
		return
	}

	if s.Code == "" || s.Title == "" {
		WriteBadRequest(w, "code and title are required")
		return
	}

	if err := h.repo.CreateSpecialty(r.Context(), &s); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteCreated(w, s)
}

func (h *ContentHandler) UpdateSpecialty(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "invalid specialty id")
		return
	}

	var s domain.Specialty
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

func (h *ContentHandler) DeleteSpecialty(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "invalid specialty id")
		return
	}

	if err := h.repo.DeleteSpecialty(r.Context(), id); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteMessage(w, "specialty archived successfully")
}

// Module handlers
func (h *ContentHandler) GetAllModules(w http.ResponseWriter, r *http.Request) {
	params := domain.NewPaginationParams(
		ParseIntQuery(r, "page", 1),
		ParseIntQuery(r, "pageSize", 20),
	)
	specialtyID := int64(ParseIntQuery(r, "specialtyId", 0))

	result, err := h.repo.GetAllModules(r.Context(), params, specialtyID)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteSuccess(w, result)
}

func (h *ContentHandler) GetModuleByID(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "invalid module id")
		return
	}

	module, err := h.repo.GetModuleByID(r.Context(), id)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	if module == nil {
		WriteNotFound(w, "module not found")
		return
	}
	WriteSuccess(w, module)
}

func (h *ContentHandler) CreateModule(w http.ResponseWriter, r *http.Request) {
	var m domain.Module
	if err := DecodeJSON(r, &m); err != nil {
		WriteBadRequest(w, "invalid request body")
		return
	}

	if m.SpecialtyID == 0 || m.Title == "" {
		WriteBadRequest(w, "specialtyId and title are required")
		return
	}

	if err := h.repo.CreateModule(r.Context(), &m); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteCreated(w, m)
}

func (h *ContentHandler) UpdateModule(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "invalid module id")
		return
	}

	var m domain.Module
	if err := DecodeJSON(r, &m); err != nil {
		WriteBadRequest(w, "invalid request body")
		return
	}
	m.ID = id

	if err := h.repo.UpdateModule(r.Context(), &m); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteSuccess(w, m)
}

func (h *ContentHandler) DeleteModule(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "invalid module id")
		return
	}

	if err := h.repo.DeleteModule(r.Context(), id); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteMessage(w, "module deleted successfully")
}

// Chapter handlers
func (h *ContentHandler) GetAllChapters(w http.ResponseWriter, r *http.Request) {
	params := domain.NewPaginationParams(
		ParseIntQuery(r, "page", 1),
		ParseIntQuery(r, "pageSize", 20),
	)
	moduleID := int64(ParseIntQuery(r, "moduleId", 0))

	result, err := h.repo.GetAllChapters(r.Context(), params, moduleID)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteSuccess(w, result)
}

func (h *ContentHandler) GetChapterByID(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "invalid chapter id")
		return
	}

	chapter, err := h.repo.GetChapterByID(r.Context(), id)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	if chapter == nil {
		WriteNotFound(w, "chapter not found")
		return
	}
	WriteSuccess(w, chapter)
}

func (h *ContentHandler) CreateChapter(w http.ResponseWriter, r *http.Request) {
	var c domain.Chapter
	if err := DecodeJSON(r, &c); err != nil {
		WriteBadRequest(w, "invalid request body")
		return
	}

	if c.ModuleID == 0 || c.Title == "" {
		WriteBadRequest(w, "moduleId and title are required")
		return
	}

	if err := h.repo.CreateChapter(r.Context(), &c); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteCreated(w, c)
}

func (h *ContentHandler) UpdateChapter(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "invalid chapter id")
		return
	}

	var c domain.Chapter
	if err := DecodeJSON(r, &c); err != nil {
		WriteBadRequest(w, "invalid request body")
		return
	}
	c.ID = id

	if err := h.repo.UpdateChapter(r.Context(), &c); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteSuccess(w, c)
}

func (h *ContentHandler) DeleteChapter(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "invalid chapter id")
		return
	}

	if err := h.repo.DeleteChapter(r.Context(), id); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteMessage(w, "chapter deleted successfully")
}

// Lesson handlers
func (h *ContentHandler) GetAllLessons(w http.ResponseWriter, r *http.Request) {
	params := domain.NewPaginationParams(
		ParseIntQuery(r, "page", 1),
		ParseIntQuery(r, "pageSize", 20),
	)
	chapterID := int64(ParseIntQuery(r, "chapterId", 0))

	result, err := h.repo.GetAllLessons(r.Context(), params, chapterID)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteSuccess(w, result)
}

func (h *ContentHandler) GetLessonByID(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "invalid lesson id")
		return
	}

	lesson, err := h.repo.GetLessonByID(r.Context(), id)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	if lesson == nil {
		WriteNotFound(w, "lesson not found")
		return
	}
	WriteSuccess(w, lesson)
}

func (h *ContentHandler) CreateLesson(w http.ResponseWriter, r *http.Request) {
	var l domain.Lesson
	if err := DecodeJSON(r, &l); err != nil {
		WriteBadRequest(w, "invalid request body")
		return
	}

	if l.ChapterID == 0 || l.Title == "" {
		WriteBadRequest(w, "chapterId and title are required")
		return
	}

	if err := h.repo.CreateLesson(r.Context(), &l); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteCreated(w, l)
}

func (h *ContentHandler) UpdateLesson(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "invalid lesson id")
		return
	}

	var l domain.Lesson
	if err := DecodeJSON(r, &l); err != nil {
		WriteBadRequest(w, "invalid request body")
		return
	}
	l.ID = id

	if err := h.repo.UpdateLesson(r.Context(), &l); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteSuccess(w, l)
}

func (h *ContentHandler) DeleteLesson(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "invalid lesson id")
		return
	}

	if err := h.repo.DeleteLesson(r.Context(), id); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteMessage(w, "lesson deleted successfully")
}
