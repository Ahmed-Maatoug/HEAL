package rest

import (
	"encoding/json"
	"net/http"
	"strconv"

	"github.com/go-chi/chi/v5"
	"github.com/neurovers/heal/backend/internal/domain"
	"github.com/neurovers/heal/backend/internal/repository"
)

// ContentHandler handles REST API requests for content (specialties, modules, chapters, lessons)
type ContentHandler struct {
	contentRepo *repository.ContentRepository
}

// NewContentHandler creates a new content handler
func NewContentHandler(contentRepo *repository.ContentRepository) *ContentHandler {
	return &ContentHandler{contentRepo: contentRepo}
}

// Response types for REST API - Full responses (for single item endpoints)
type SpecialtyResponse struct {
	ID             int64   `json:"id"`
	Code           string  `json:"code"`
	Name           string  `json:"name"` // Maps to title for frontend compatibility
	Title          string  `json:"title"`
	Description    *string `json:"description,omitempty"`
	Price          float64 `json:"price"`
	DurationWeeks  int     `json:"durationWeeks"`
	Level          *string `json:"level,omitempty"`
	TargetAudience *string `json:"targetAudience,omitempty"`
	Status         string  `json:"status"`
	ThumbnailURL   *string `json:"thumbnailUrl,omitempty"`
	ResourceCount  int     `json:"resourceCount"`
	CreatedAt      string  `json:"createdAt"`
}

type ModuleResponse struct {
	ID             int64   `json:"id"`
	SpecialtyID    int64   `json:"specialtyId"`
	Title          string  `json:"title"`
	Description    *string `json:"description,omitempty"`
	Sequence       int     `json:"sequence"`
	EstimatedHours float64 `json:"estimatedHours"`
	ResourceCount  int     `json:"resourceCount"`
}

type ChapterResponse struct {
	ID             int64   `json:"id"`
	ModuleID       int64   `json:"moduleId"`
	Title          string  `json:"title"`
	Description    *string `json:"description,omitempty"`
	Sequence       int     `json:"sequence"`
	EstimatedHours float64 `json:"estimatedHours"`
	ResourceCount  int     `json:"resourceCount"`
}

type LessonResponse struct {
	ID              int64           `json:"id"`
	ChapterID       int64           `json:"chapterId"`
	Title           string          `json:"title"`
	Description     *string         `json:"description,omitempty"`
	Sequence        int             `json:"sequence"`
	MediaType       string          `json:"mediaType"`
	ResourceURL     *string         `json:"resourceUrl,omitempty"`
	DurationMinutes int             `json:"durationMinutes"`
	IsMandatory     bool            `json:"isMandatory"`
	Content         json.RawMessage `json:"content,omitempty"`
}

// List response types - Optimized for list views (exclude heavy fields)
type SpecialtyListResponse struct {
	ID            int64   `json:"id"`
	Code          string  `json:"code"`
	Name          string  `json:"name"` // Maps to title for frontend compatibility
	Title         string  `json:"title"`
	Price         float64 `json:"price"`
	DurationWeeks int     `json:"durationWeeks"`
	Level         *string `json:"level,omitempty"`
	Status        string  `json:"status"`
	ThumbnailURL  *string `json:"thumbnailUrl,omitempty"`
	ResourceCount int     `json:"resourceCount"`
	CreatedAt     string  `json:"createdAt"`
}

type ModuleListResponse struct {
	ID          int64  `json:"id"`
	SpecialtyID int64  `json:"specialtyId"`
	Title       string `json:"title"`
	Sequence    int    `json:"sequence"`
}

type ChapterListResponse struct {
	ID       int64  `json:"id"`
	ModuleID int64  `json:"moduleId"`
	Title    string `json:"title"`
	Sequence int    `json:"sequence"`
}

type LessonListResponse struct {
	ID              int64  `json:"id"`
	ChapterID       int64  `json:"chapterId"`
	Title           string `json:"title"`
	Sequence        int    `json:"sequence"`
	MediaType       string `json:"mediaType"`
	DurationMinutes int    `json:"durationMinutes"`
}

// Routes returns the content routes
func (h *ContentHandler) Routes() chi.Router {
	r := chi.NewRouter()

	// Specialties
	r.Get("/specialties", h.GetSpecialties)
	r.Get("/specialties/{id}", h.GetSpecialtyByID)
	r.Get("/specialties/code/{code}", h.GetSpecialtyByCode)

	// Modules
	r.Get("/modules/specialty/{specialtyId}", h.GetModulesBySpecialty)
	r.Get("/modules/{id}", h.GetModuleByID)

	// Chapters
	r.Get("/chapters/module/{moduleId}", h.GetChaptersByModule)
	r.Get("/chapters/{id}", h.GetChapterByID)

	// Lessons
	r.Get("/lessons/chapter/{chapterId}", h.GetLessonsByChapter)
	r.Get("/lessons/{id}", h.GetLessonByID)

	return r
}

// GetSpecialties handles GET /v1/content/specialties
// Uses optimized ForList query - excludes description
func (h *ContentHandler) GetSpecialties(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	specialties, err := h.contentRepo.GetAllSpecialtiesForList(ctx)
	if err != nil {
		InternalError(w, "Failed to fetch specialties")
		return
	}

	responses := make([]SpecialtyListResponse, len(specialties))
	for i, s := range specialties {
		responses[i] = h.toSpecialtyListResponse(s)
	}

	Success(w, responses)
}

// GetSpecialtyByID handles GET /v1/content/specialties/{id}
func (h *ContentHandler) GetSpecialtyByID(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	idStr := chi.URLParam(r, "id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		BadRequest(w, "Invalid specialty ID")
		return
	}

	specialty, err := h.contentRepo.GetSpecialtyByID(ctx, id)
	if err != nil {
		InternalError(w, "Failed to fetch specialty")
		return
	}
	if specialty == nil {
		NotFound(w, "Specialty not found")
		return
	}

	Success(w, h.toSpecialtyResponse(specialty))
}

// GetSpecialtyByCode handles GET /v1/content/specialties/code/{code}
func (h *ContentHandler) GetSpecialtyByCode(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	code := chi.URLParam(r, "code")

	specialty, err := h.contentRepo.GetSpecialtyByCode(ctx, code)
	if err != nil {
		InternalError(w, "Failed to fetch specialty")
		return
	}
	if specialty == nil {
		NotFound(w, "Specialty not found")
		return
	}

	Success(w, h.toSpecialtyResponse(specialty))
}

// GetModulesBySpecialty handles GET /v1/content/modules/specialty/{specialtyId}
// Uses optimized ForList query - excludes description and estimated_hours
func (h *ContentHandler) GetModulesBySpecialty(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	specialtyIDStr := chi.URLParam(r, "specialtyId")
	specialtyID, err := strconv.ParseInt(specialtyIDStr, 10, 64)
	if err != nil {
		BadRequest(w, "Invalid specialty ID")
		return
	}

	modules, err := h.contentRepo.GetModulesBySpecialtyForList(ctx, specialtyID)
	if err != nil {
		InternalError(w, "Failed to fetch modules")
		return
	}

	responses := make([]ModuleListResponse, len(modules))
	for i, m := range modules {
		responses[i] = h.toModuleListResponse(m)
	}

	Success(w, responses)
}

// GetModuleByID handles GET /v1/content/modules/{id}
func (h *ContentHandler) GetModuleByID(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	idStr := chi.URLParam(r, "id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		BadRequest(w, "Invalid module ID")
		return
	}

	module, err := h.contentRepo.GetModuleByID(ctx, id)
	if err != nil {
		InternalError(w, "Failed to fetch module")
		return
	}
	if module == nil {
		NotFound(w, "Module not found")
		return
	}

	Success(w, h.toModuleResponse(module))
}

// GetChaptersByModule handles GET /v1/content/chapters/module/{moduleId}
// Uses optimized ForList query - excludes description and estimated_hours
func (h *ContentHandler) GetChaptersByModule(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	moduleIDStr := chi.URLParam(r, "moduleId")
	moduleID, err := strconv.ParseInt(moduleIDStr, 10, 64)
	if err != nil {
		BadRequest(w, "Invalid module ID")
		return
	}

	chapters, err := h.contentRepo.GetChaptersByModuleForList(ctx, moduleID)
	if err != nil {
		InternalError(w, "Failed to fetch chapters")
		return
	}

	responses := make([]ChapterListResponse, len(chapters))
	for i, c := range chapters {
		responses[i] = h.toChapterListResponse(c)
	}

	Success(w, responses)
}

// GetChapterByID handles GET /v1/content/chapters/{id}
func (h *ContentHandler) GetChapterByID(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	idStr := chi.URLParam(r, "id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		BadRequest(w, "Invalid chapter ID")
		return
	}

	chapter, err := h.contentRepo.GetChapterByID(ctx, id)
	if err != nil {
		InternalError(w, "Failed to fetch chapter")
		return
	}
	if chapter == nil {
		NotFound(w, "Chapter not found")
		return
	}

	Success(w, h.toChapterResponse(chapter))
}

// GetLessonsByChapter handles GET /v1/content/lessons/chapter/{chapterId}
// Uses optimized ForList query - CRITICAL: excludes content_json (can be megabytes!)
func (h *ContentHandler) GetLessonsByChapter(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	chapterIDStr := chi.URLParam(r, "chapterId")
	chapterID, err := strconv.ParseInt(chapterIDStr, 10, 64)
	if err != nil {
		BadRequest(w, "Invalid chapter ID")
		return
	}

	lessons, err := h.contentRepo.GetLessonsByChapterForList(ctx, chapterID)
	if err != nil {
		InternalError(w, "Failed to fetch lessons")
		return
	}

	responses := make([]LessonListResponse, len(lessons))
	for i, l := range lessons {
		responses[i] = h.toLessonListResponse(l)
	}

	Success(w, responses)
}

// GetLessonByID handles GET /v1/content/lessons/{id}
func (h *ContentHandler) GetLessonByID(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	idStr := chi.URLParam(r, "id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		BadRequest(w, "Invalid lesson ID")
		return
	}

	lesson, err := h.contentRepo.GetLessonByID(ctx, id)
	if err != nil {
		InternalError(w, "Failed to fetch lesson")
		return
	}
	if lesson == nil {
		NotFound(w, "Lesson not found")
		return
	}

	Success(w, h.toLessonResponse(lesson))
}

// Helper functions to convert domain types to response types

func (h *ContentHandler) toSpecialtyResponse(s *domain.Specialty) SpecialtyResponse {
	return SpecialtyResponse{
		ID:             s.ID,
		Code:           s.Code,
		Name:           s.Title, // Map title to name for frontend compatibility
		Title:          s.Title,
		Description:    s.Description,
		Price:          s.Price,
		DurationWeeks:  s.DurationWeeks,
		Level:          s.Level,
		TargetAudience: s.TargetAudience,
		Status:         string(s.Status),
		ThumbnailURL:   s.ThumbnailURL,
		ResourceCount:  0, // TODO: Calculate from modules/chapters/lessons
		CreatedAt:      s.CreatedAt.Format("2006-01-02T15:04:05Z07:00"),
	}
}

func (h *ContentHandler) toModuleResponse(m *domain.Module) ModuleResponse {
	return ModuleResponse{
		ID:             m.ID,
		SpecialtyID:    m.SpecialtyID,
		Title:          m.Title,
		Description:    m.Description,
		Sequence:       m.Sequence,
		EstimatedHours: m.EstimatedHours,
		ResourceCount:  0, // TODO: Calculate from chapters/lessons
	}
}

func (h *ContentHandler) toChapterResponse(c *domain.Chapter) ChapterResponse {
	return ChapterResponse{
		ID:             c.ID,
		ModuleID:       c.ModuleID,
		Title:          c.Title,
		Description:    c.Description,
		Sequence:       c.Sequence,
		EstimatedHours: c.EstimatedHours,
		ResourceCount:  0, // TODO: Calculate from lessons
	}
}

func (h *ContentHandler) toLessonResponse(l *domain.Lesson) LessonResponse {
	return LessonResponse{
		ID:              l.ID,
		ChapterID:       l.ChapterID,
		Title:           l.Title,
		Description:     l.Description,
		Sequence:        l.Sequence,
		MediaType:       string(l.MediaType),
		ResourceURL:     l.ResourceURL,
		DurationMinutes: l.DurationMinutes,
		IsMandatory:     l.IsMandatory,
		Content:         l.ContentJSON,
	}
}

// List response helper functions - for optimized list endpoints

func (h *ContentHandler) toSpecialtyListResponse(s *domain.SpecialtyListItem) SpecialtyListResponse {
	return SpecialtyListResponse{
		ID:            s.ID,
		Code:          s.Code,
		Name:          s.Title, // Map title to name for frontend compatibility
		Title:         s.Title,
		Price:         s.Price,
		DurationWeeks: s.DurationWeeks,
		Level:         s.Level,
		Status:        string(s.Status),
		ThumbnailURL:  s.ThumbnailURL,
		ResourceCount: 0, // TODO: Calculate from modules/chapters/lessons
		CreatedAt:     s.CreatedAt.Format("2006-01-02T15:04:05Z07:00"),
	}
}

func (h *ContentHandler) toModuleListResponse(m *domain.ModuleListItem) ModuleListResponse {
	return ModuleListResponse{
		ID:          m.ID,
		SpecialtyID: m.SpecialtyID,
		Title:       m.Title,
		Sequence:    m.Sequence,
	}
}

func (h *ContentHandler) toChapterListResponse(c *domain.ChapterListItem) ChapterListResponse {
	return ChapterListResponse{
		ID:       c.ID,
		ModuleID: c.ModuleID,
		Title:    c.Title,
		Sequence: c.Sequence,
	}
}

func (h *ContentHandler) toLessonListResponse(l *domain.LessonListItem) LessonListResponse {
	return LessonListResponse{
		ID:              l.ID,
		ChapterID:       l.ChapterID,
		Title:           l.Title,
		Sequence:        l.Sequence,
		MediaType:       string(l.MediaType),
		DurationMinutes: l.DurationMinutes,
	}
}
