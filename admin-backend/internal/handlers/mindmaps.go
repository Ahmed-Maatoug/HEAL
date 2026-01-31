package handlers

import (
	"net/http"
	"strconv"

	"github.com/go-chi/chi/v5"
	"github.com/neurovers/heal/admin-backend/internal/repository"
)

type MindMapHandler struct {
	repo *repository.MindMapRepository
}

func NewMindMapHandler(repo *repository.MindMapRepository) *MindMapHandler {
	return &MindMapHandler{repo: repo}
}

// GET /admin/v1/mind-maps
func (h *MindMapHandler) GetAllMindMaps(w http.ResponseWriter, r *http.Request) {
	filter := repository.MindMapFilter{
		Page:     ParseIntQuery(r, "page", 1),
		PageSize: ParseIntQuery(r, "pageSize", 10),
	}

	if studentID := r.URL.Query().Get("studentId"); studentID != "" {
		if id, err := strconv.ParseInt(studentID, 10, 64); err == nil {
			filter.OwnerID = &id
			ownerType := "USER"
			filter.OwnerType = &ownerType
		}
	}

	maps, err := h.repo.GetAllMindMaps(r.Context(), filter)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}

	WriteSuccess(w, maps)
}

// GET /admin/v1/mind-maps/{id}
func (h *MindMapHandler) GetMindMapByID(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(chi.URLParam(r, "id"), 10, 64)
	if err != nil {
		WriteBadRequest(w, "Invalid mind map ID")
		return
	}

	mindMap, err := h.repo.GetMindMapByID(r.Context(), id)
	if err != nil {
		WriteNotFound(w, "Mind map not found")
		return
	}

	WriteSuccess(w, mindMap)
}
