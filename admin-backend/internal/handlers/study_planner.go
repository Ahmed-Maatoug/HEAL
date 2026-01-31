package handlers

import (
	"net/http"
	"strconv"

	"github.com/go-chi/chi/v5"
	"github.com/neurovers/heal/admin-backend/internal/repository"
)

type StudyPlannerHandler struct {
	repo *repository.StudyPlannerRepository
}

func NewStudyPlannerHandler(repo *repository.StudyPlannerRepository) *StudyPlannerHandler {
	return &StudyPlannerHandler{repo: repo}
}

// GET /admin/v1/study-planner/plans
func (h *StudyPlannerHandler) GetAllPlans(w http.ResponseWriter, r *http.Request) {
	filter := repository.StudyPlanFilter{
		Page:     ParseIntQuery(r, "page", 1),
		PageSize: ParseIntQuery(r, "pageSize", 10),
	}

	if studentID := r.URL.Query().Get("studentId"); studentID != "" {
		if id, err := strconv.ParseInt(studentID, 10, 64); err == nil {
			filter.StudentID = &id
		}
	}



	plans, err := h.repo.GetAllPlans(r.Context(), filter)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}

	WriteSuccess(w, plans)
}

// GET /admin/v1/study-planner/plans/{id}
func (h *StudyPlannerHandler) GetPlanByID(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(chi.URLParam(r, "id"), 10, 64)
	if err != nil {
		WriteBadRequest(w, "Invalid plan ID")
		return
	}

	plan, err := h.repo.GetPlanByID(r.Context(), id)
	if err != nil {
		WriteNotFound(w, "Study plan not found")
		return
	}

	WriteSuccess(w, plan)
}

// GET /admin/v1/study-planner/plans/{id}/tasks
func (h *StudyPlannerHandler) GetPlanTasks(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(chi.URLParam(r, "id"), 10, 64)
	if err != nil {
		WriteBadRequest(w, "Invalid plan ID")
		return
	}

	tasks, err := h.repo.GetPlanTasks(r.Context(), id)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}

	WriteSuccess(w, tasks)
}
