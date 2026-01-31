package handlers

import (
	"net/http"

	"github.com/neurovers/heal/admin-backend/internal/domain"
	"github.com/neurovers/heal/admin-backend/internal/repository"
)

type ExamHandler struct {
	repo *repository.ExamRepository
}

func NewExamHandler(repo *repository.ExamRepository) *ExamHandler {
	return &ExamHandler{repo: repo}
}

// Exam handlers
func (h *ExamHandler) GetAllExams(w http.ResponseWriter, r *http.Request) {
	params := domain.NewPaginationParams(
		ParseIntQuery(r, "page", 1),
		ParseIntQuery(r, "pageSize", 20),
	)
	examType := ParseStringQuery(r, "examType", "")
	specialtyID := int64(ParseIntQuery(r, "specialtyId", 0))
	status := ParseStringQuery(r, "status", "")

	result, err := h.repo.GetAllExams(r.Context(), params, examType, specialtyID, status)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteSuccess(w, result)
}

func (h *ExamHandler) GetExamByID(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "invalid exam id")
		return
	}

	exam, err := h.repo.GetExamByID(r.Context(), id)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	if exam == nil {
		WriteNotFound(w, "exam not found")
		return
	}
	WriteSuccess(w, exam)
}

func (h *ExamHandler) CreateExam(w http.ResponseWriter, r *http.Request) {
	var e domain.Exam
	if err := DecodeJSON(r, &e); err != nil {
		WriteBadRequest(w, "invalid request body")
		return
	}

	if e.Title == "" {
		WriteBadRequest(w, "title is required")
		return
	}

	if err := h.repo.CreateExam(r.Context(), &e); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteCreated(w, e)
}

func (h *ExamHandler) UpdateExam(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "invalid exam id")
		return
	}

	var e domain.Exam
	if err := DecodeJSON(r, &e); err != nil {
		WriteBadRequest(w, "invalid request body")
		return
	}
	e.ID = id

	if err := h.repo.UpdateExam(r.Context(), &e); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteSuccess(w, e)
}

func (h *ExamHandler) DeleteExam(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "invalid exam id")
		return
	}

	if err := h.repo.DeleteExam(r.Context(), id); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteMessage(w, "exam archived successfully")
}

// Question handlers
func (h *ExamHandler) GetQuestionsByExamID(w http.ResponseWriter, r *http.Request) {
	examID, err := ParseInt64Param(r, "examId")
	if err != nil {
		WriteBadRequest(w, "invalid exam id")
		return
	}

	questions, err := h.repo.GetQuestionsByExamID(r.Context(), examID)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteSuccess(w, questions)
}

func (h *ExamHandler) GetQuestionByID(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "invalid question id")
		return
	}

	question, err := h.repo.GetQuestionByID(r.Context(), id)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	if question == nil {
		WriteNotFound(w, "question not found")
		return
	}
	WriteSuccess(w, question)
}

func (h *ExamHandler) CreateQuestion(w http.ResponseWriter, r *http.Request) {
	var q domain.Question
	if err := DecodeJSON(r, &q); err != nil {
		WriteBadRequest(w, "invalid request body")
		return
	}

	if q.ExamID == 0 || q.QuestionText == "" {
		WriteBadRequest(w, "examId and questionText are required")
		return
	}

	if err := h.repo.CreateQuestion(r.Context(), &q); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteCreated(w, q)
}

func (h *ExamHandler) UpdateQuestion(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "invalid question id")
		return
	}

	var q domain.Question
	if err := DecodeJSON(r, &q); err != nil {
		WriteBadRequest(w, "invalid request body")
		return
	}
	q.ID = id

	if err := h.repo.UpdateQuestion(r.Context(), &q); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteSuccess(w, q)
}

func (h *ExamHandler) DeleteQuestion(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "invalid question id")
		return
	}

	if err := h.repo.DeleteQuestion(r.Context(), id); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteMessage(w, "question deleted successfully")
}

type ReorderRequest struct {
	Items []struct {
		ID       int64 `json:"id"`
		Sequence int64 `json:"sequence"`
	} `json:"items"`
}

func (h *ExamHandler) ReorderQuestions(w http.ResponseWriter, r *http.Request) {
	var req ReorderRequest
	if err := DecodeJSON(r, &req); err != nil {
		WriteBadRequest(w, "invalid request body")
		return
	}

	examID, err := ParseInt64Param(r, "examId")
	if err != nil {
		WriteBadRequest(w, "invalid exam id")
		return
	}

	reorders := make([]struct{ ID, Sequence int64 }, len(req.Items))
	for i, item := range req.Items {
		reorders[i] = struct{ ID, Sequence int64 }{ID: item.ID, Sequence: item.Sequence}
	}

	if err := h.repo.ReorderQuestions(r.Context(), examID, reorders); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteMessage(w, "questions reordered successfully")
}

// Answer handlers - GRANULAR CRUD
func (h *ExamHandler) GetAnswersByQuestionID(w http.ResponseWriter, r *http.Request) {
	questionID, err := ParseInt64Param(r, "questionId")
	if err != nil {
		WriteBadRequest(w, "invalid question id")
		return
	}

	answers, err := h.repo.GetAnswersByQuestionID(r.Context(), questionID)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteSuccess(w, answers)
}

func (h *ExamHandler) GetAnswerByID(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "invalid answer id")
		return
	}

	answer, err := h.repo.GetAnswerByID(r.Context(), id)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	if answer == nil {
		WriteNotFound(w, "answer not found")
		return
	}
	WriteSuccess(w, answer)
}

func (h *ExamHandler) CreateAnswer(w http.ResponseWriter, r *http.Request) {
	var a domain.Answer
	if err := DecodeJSON(r, &a); err != nil {
		WriteBadRequest(w, "invalid request body")
		return
	}

	if a.QuestionID == 0 || a.AnswerText == "" {
		WriteBadRequest(w, "questionId and answerText are required")
		return
	}

	if err := h.repo.CreateAnswer(r.Context(), &a); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteCreated(w, a)
}

func (h *ExamHandler) UpdateAnswer(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "invalid answer id")
		return
	}

	var a domain.Answer
	if err := DecodeJSON(r, &a); err != nil {
		WriteBadRequest(w, "invalid request body")
		return
	}
	a.ID = id

	if err := h.repo.UpdateAnswer(r.Context(), &a); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteSuccess(w, a)
}

func (h *ExamHandler) DeleteAnswer(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "invalid answer id")
		return
	}

	if err := h.repo.DeleteAnswer(r.Context(), id); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteMessage(w, "answer deleted successfully")
}

type UpdateSourceReferenceRequest struct {
	SourceLessonID  *int64 `json:"sourceLessonId"`
	SourceChapterID *int64 `json:"sourceChapterId"`
}

func (h *ExamHandler) UpdateAnswerSourceReference(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "invalid answer id")
		return
	}

	var req UpdateSourceReferenceRequest
	if err := DecodeJSON(r, &req); err != nil {
		WriteBadRequest(w, "invalid request body")
		return
	}

	if err := h.repo.UpdateAnswerSourceReference(r.Context(), id, req.SourceLessonID, req.SourceChapterID); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteMessage(w, "source reference updated successfully")
}

func (h *ExamHandler) ReorderAnswers(w http.ResponseWriter, r *http.Request) {
	var req ReorderRequest
	if err := DecodeJSON(r, &req); err != nil {
		WriteBadRequest(w, "invalid request body")
		return
	}

	questionID, err := ParseInt64Param(r, "questionId")
	if err != nil {
		WriteBadRequest(w, "invalid question id")
		return
	}

	reorders := make([]struct{ ID, Sequence int64 }, len(req.Items))
	for i, item := range req.Items {
		reorders[i] = struct{ ID, Sequence int64 }{ID: item.ID, Sequence: item.Sequence}
	}

	if err := h.repo.ReorderAnswers(r.Context(), questionID, reorders); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteMessage(w, "answers reordered successfully")
}

// Bulk import
func (h *ExamHandler) BulkCreateQuestions(w http.ResponseWriter, r *http.Request) {
	var questions []domain.Question
	if err := DecodeJSON(r, &questions); err != nil {
		WriteBadRequest(w, "invalid request body")
		return
	}

	if len(questions) == 0 {
		WriteBadRequest(w, "at least one question is required")
		return
	}

	if err := h.repo.BulkCreateQuestions(r.Context(), questions); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteCreated(w, questions)
}
