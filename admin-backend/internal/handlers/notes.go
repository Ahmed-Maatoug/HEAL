package handlers

import (
	"net/http"
	"strconv"

	"github.com/go-chi/chi/v5"
	"github.com/neurovers/heal/admin-backend/internal/repository"
)

type NotesHandler struct {
	repo *repository.NotesRepository
}

func NewNotesHandler(repo *repository.NotesRepository) *NotesHandler {
	return &NotesHandler{repo: repo}
}

// GET /admin/v1/notes
func (h *NotesHandler) GetAllNotes(w http.ResponseWriter, r *http.Request) {
	filter := repository.NoteFilter{
		Page:     ParseIntQuery(r, "page", 1),
		PageSize: ParseIntQuery(r, "pageSize", 10),
	}

	if studentID := r.URL.Query().Get("studentId"); studentID != "" {
		if id, err := strconv.ParseInt(studentID, 10, 64); err == nil {
			filter.StudentID = &id
		}
	}

	notes, err := h.repo.GetAllNotes(r.Context(), filter)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}

	WriteSuccess(w, notes)
}

// GET /admin/v1/notes/{id}
func (h *NotesHandler) GetNoteByID(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(chi.URLParam(r, "id"), 10, 64)
	if err != nil {
		WriteBadRequest(w, "Invalid note ID")
		return
	}

	note, err := h.repo.GetNoteByID(r.Context(), id)
	if err != nil {
		WriteNotFound(w, "Note not found")
		return
	}

	WriteSuccess(w, note)
}
