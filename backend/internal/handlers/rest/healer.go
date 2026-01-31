package rest

import (
	"encoding/json"
	"fmt"
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/neurovers/heal/backend/internal/domain"
	"github.com/neurovers/heal/backend/internal/middleware"
	"github.com/neurovers/heal/backend/internal/repository"
	"github.com/neurovers/heal/backend/internal/service"
)

// HealerHandler handles REST API requests for Healer AI
type HealerHandler struct {
	healerService *service.HealerService
	userRepo      *repository.UserRepository
}

// NewHealerHandler creates a new Healer handler
func NewHealerHandler(healerService *service.HealerService, userRepo *repository.UserRepository) *HealerHandler {
	return &HealerHandler{
		healerService: healerService,
		userRepo:      userRepo,
	}
}

// ChatRequest is the request body for chat
type ChatRequest struct {
	Message string               `json:"message"`
	Context *domain.HealerContext `json:"context,omitempty"`
}

// ChatResponse is the response body for non-streaming chat
type ChatStreamStartResponse struct {
	SessionID string `json:"sessionId"`
}

// Routes returns the Healer routes
func (h *HealerHandler) Routes() chi.Router {
	r := chi.NewRouter()

	r.Post("/chat", h.Chat)
	r.Post("/chat/stream", h.ChatStream)
	r.Get("/sessions", h.GetSessions)
	r.Get("/sessions/active", h.GetActiveSession)
	r.Get("/sessions/{sessionId}/messages", h.GetSessionMessages)
	r.Delete("/sessions/{sessionId}", h.ClearSession)
	r.Get("/quick-actions", h.GetQuickActions)

	return r
}

// Chat handles non-streaming chat requests
// POST /v1/healer/chat
func (h *HealerHandler) Chat(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	// Get user from context
	claims := middleware.GetClaimsFromContext(ctx)
	if claims == nil {
		Unauthorized(w, "Authentication required")
		return
	}

	// Get student ID
	student, err := h.userRepo.GetStudentByUserID(ctx, claims.UserID)
	if err != nil || student == nil {
		Unauthorized(w, "Student not found")
		return
	}

	// Parse request
	var req ChatRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		BadRequest(w, "Invalid request body")
		return
	}

	if req.Message == "" {
		BadRequest(w, "Message is required")
		return
	}

	// Call service
	resp, err := h.healerService.Chat(ctx, student.ID, domain.HealerChatInput{
		Message: req.Message,
		Context: req.Context,
	})
	if err != nil {
		InternalError(w, fmt.Sprintf("Chat failed: %v", err))
		return
	}

	Success(w, resp)
}

// ChatStream handles streaming chat requests using Server-Sent Events
// POST /v1/healer/chat/stream
func (h *HealerHandler) ChatStream(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	// Get user from context
	claims := middleware.GetClaimsFromContext(ctx)
	if claims == nil {
		Unauthorized(w, "Authentication required")
		return
	}

	// Get student ID
	student, err := h.userRepo.GetStudentByUserID(ctx, claims.UserID)
	if err != nil || student == nil {
		Unauthorized(w, "Student not found")
		return
	}

	// Parse request
	var req ChatRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		BadRequest(w, "Invalid request body")
		return
	}

	if req.Message == "" {
		BadRequest(w, "Message is required")
		return
	}

	// Set SSE headers
	w.Header().Set("Content-Type", "text/event-stream")
	w.Header().Set("Cache-Control", "no-cache")
	w.Header().Set("Connection", "keep-alive")
	w.Header().Set("X-Accel-Buffering", "no") // Disable nginx buffering

	flusher, ok := w.(http.Flusher)
	if !ok {
		http.Error(w, "Streaming not supported", http.StatusInternalServerError)
		return
	}

	// Start streaming
	sessionID, textChan, errChan, err := h.healerService.ChatStream(ctx, student.ID, domain.HealerChatInput{
		Message: req.Message,
		Context: req.Context,
	})
	if err != nil {
		// Send error as SSE event
		fmt.Fprintf(w, "event: error\ndata: %s\n\n", err.Error())
		flusher.Flush()
		return
	}

	// Send session ID first
	fmt.Fprintf(w, "event: session\ndata: %s\n\n", sessionID)
	flusher.Flush()

	// Stream text chunks
	for {
		select {
		case text, ok := <-textChan:
			if !ok {
				// Stream complete
				fmt.Fprintf(w, "event: done\ndata: complete\n\n")
				flusher.Flush()
				return
			}
			// Escape newlines for SSE
			escapedText := escapeSSEData(text)
			fmt.Fprintf(w, "data: %s\n\n", escapedText)
			flusher.Flush()

		case err, ok := <-errChan:
			if ok && err != nil {
				fmt.Fprintf(w, "event: error\ndata: %s\n\n", err.Error())
				flusher.Flush()
			}
			return

		case <-ctx.Done():
			return
		}
	}
}

// GetSessions returns all sessions for the user
// GET /v1/healer/sessions
func (h *HealerHandler) GetSessions(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	claims := middleware.GetClaimsFromContext(ctx)
	if claims == nil {
		Unauthorized(w, "Authentication required")
		return
	}

	student, err := h.userRepo.GetStudentByUserID(ctx, claims.UserID)
	if err != nil || student == nil {
		Unauthorized(w, "Student not found")
		return
	}

	sessions, err := h.healerService.GetSessions(ctx, student.ID, 20, 0)
	if err != nil {
		InternalError(w, "Failed to get sessions")
		return
	}

	Success(w, sessions)
}

// GetActiveSession returns the most recent active session with messages
// GET /v1/healer/sessions/active
func (h *HealerHandler) GetActiveSession(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	claims := middleware.GetClaimsFromContext(ctx)
	if claims == nil {
		Unauthorized(w, "Authentication required")
		return
	}

	student, err := h.userRepo.GetStudentByUserID(ctx, claims.UserID)
	if err != nil || student == nil {
		Unauthorized(w, "Student not found")
		return
	}

	session, messages, err := h.healerService.GetActiveSession(ctx, student.ID)
	if err != nil {
		InternalError(w, "Failed to get active session")
		return
	}

	Success(w, map[string]interface{}{
		"session":  session,
		"messages": messages,
	})
}

// GetSessionMessages returns messages for a specific session
// GET /v1/healer/sessions/{sessionId}/messages
func (h *HealerHandler) GetSessionMessages(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	claims := middleware.GetClaimsFromContext(ctx)
	if claims == nil {
		Unauthorized(w, "Authentication required")
		return
	}

	student, err := h.userRepo.GetStudentByUserID(ctx, claims.UserID)
	if err != nil || student == nil {
		Unauthorized(w, "Student not found")
		return
	}

	sessionID := chi.URLParam(r, "sessionId")
	if sessionID == "" {
		BadRequest(w, "Session ID is required")
		return
	}

	messages, err := h.healerService.GetSessionHistory(ctx, student.ID, sessionID)
	if err != nil {
		NotFound(w, "Session not found")
		return
	}

	Success(w, messages)
}

// ClearSession archives a session
// DELETE /v1/healer/sessions/{sessionId}
func (h *HealerHandler) ClearSession(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	claims := middleware.GetClaimsFromContext(ctx)
	if claims == nil {
		Unauthorized(w, "Authentication required")
		return
	}

	student, err := h.userRepo.GetStudentByUserID(ctx, claims.UserID)
	if err != nil || student == nil {
		Unauthorized(w, "Student not found")
		return
	}

	sessionID := chi.URLParam(r, "sessionId")
	if sessionID == "" {
		BadRequest(w, "Session ID is required")
		return
	}

	if err := h.healerService.ClearSession(ctx, student.ID, sessionID); err != nil {
		NotFound(w, "Session not found")
		return
	}

	Success(w, map[string]string{"status": "archived"})
}

// GetQuickActions returns context-aware quick actions
// GET /v1/healer/quick-actions?pageType=course&...
func (h *HealerHandler) GetQuickActions(w http.ResponseWriter, r *http.Request) {
	// Parse query params into context
	pageType := r.URL.Query().Get("pageType")

	var context *domain.HealerContext
	if pageType != "" {
		context = &domain.HealerContext{
			PageType: pageType,
		}
	}

	actions := h.healerService.GetQuickActions(context)
	Success(w, actions)
}

// escapeSSEData escapes newlines for SSE data field
func escapeSSEData(s string) string {
	// SSE data field cannot contain newlines
	// We encode them and the client will decode
	result := ""
	for _, c := range s {
		if c == '\n' {
			result += "\\n"
		} else if c == '\r' {
			result += "\\r"
		} else {
			result += string(c)
		}
	}
	return result
}
