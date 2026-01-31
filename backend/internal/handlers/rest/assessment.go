package rest

import (
	"encoding/json"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/neurovers/heal/backend/internal/domain"
	"github.com/neurovers/heal/backend/internal/events"
	"github.com/neurovers/heal/backend/internal/repository"
)

// AssessmentHandler handles REST API requests for assessments
type AssessmentHandler struct {
	examRepo     *repository.ExamRepository
	eventEmitter events.EventEmitter
}

// NewAssessmentHandler creates a new assessment handler
func NewAssessmentHandler(examRepo *repository.ExamRepository, eventEmitter events.EventEmitter) *AssessmentHandler {
	return &AssessmentHandler{
		examRepo:     examRepo,
		eventEmitter: eventEmitter,
	}
}

// ExamResponse is the REST API response format for exams
type ExamResponse struct {
	ID               int64   `json:"id"`
	Title            string  `json:"title"`
	Description      *string `json:"description,omitempty"`
	SpecialtyID      *int64  `json:"specialtyId,omitempty"`
	ModuleID         *int64  `json:"moduleId,omitempty"`
	Duration         int     `json:"duration"`
	QuestionCount    int     `json:"questionCount"`
	PassingScore     int     `json:"passingScore"`
	IsPublished      bool    `json:"isPublished"`
	Status           string  `json:"status"`
	TimeLimitMinutes *int    `json:"timeLimitMinutes,omitempty"`
	CreatedAt        string  `json:"createdAt"`
}

// QuestionResponse is the REST API response format for questions
type QuestionResponse struct {
	ID           int64             `json:"id"`
	ExamID       int64             `json:"examId"`
	QuestionText string            `json:"questionText"`
	QuestionType string            `json:"questionType"`
	Difficulty   string            `json:"difficulty"`
	Points       int               `json:"points"`
	Sequence     int               `json:"sequence"`
	LessonID     *int64            `json:"lessonId,omitempty"`
	Options      []AnswerResponse  `json:"options,omitempty"`
}

// AnswerResponse is the REST API response format for answers
type AnswerResponse struct {
	ID          int64   `json:"id"`
	QuestionID  int64   `json:"questionId"`
	AnswerText  string  `json:"answerText"`
	IsCorrect   bool    `json:"isCorrect"`
	Sequence    int     `json:"sequence"`
	Explanation *string `json:"explanation,omitempty"`
}

// GradingResultResponse is the REST API response format for grading results
type GradingResultResponse struct {
	SubmissionID    int64                    `json:"submissionId"`
	ExamID          int64                    `json:"examId"`
	StudentID       int64                    `json:"studentId"`
	Score           float64                  `json:"score"`
	MaxScore        float64                  `json:"maxScore"`
	Passed          bool                     `json:"passed"`
	CorrectAnswers  int                      `json:"correctAnswers"`
	TotalQuestions  int                      `json:"totalQuestions"`
	QuestionResults []QuestionResultResponse `json:"questionResults"`
}

// QuestionResultResponse is the REST API response for question results
type QuestionResultResponse struct {
	QuestionID        int64   `json:"questionId"`
	QuestionText      string  `json:"questionText"`
	SelectedAnswerIDs []int64 `json:"selectedAnswerIds"`
	CorrectAnswerIDs  []int64 `json:"correctAnswerIds"`
	IsCorrect         bool    `json:"isCorrect"`
	Points            int     `json:"points"`
	EarnedPoints      float64 `json:"earnedPoints"`
	TimeSpentSeconds  *int    `json:"timeSpentSeconds,omitempty"`
	Explanation       *string `json:"explanation,omitempty"`
	LessonID          *int64  `json:"lessonId,omitempty"`
	Difficulty        string  `json:"difficulty"`
}

// Routes returns the assessment routes
func (h *AssessmentHandler) Routes() chi.Router {
	r := chi.NewRouter()

	// Exams
	r.Get("/exams", h.GetExams)
	r.Get("/exams/question-counts-by-specialty", h.GetQuestionCountsBySpecialty)
	r.Get("/exams/{id}", h.GetExamByID)
	r.Post("/exams", h.CreateExam)
	r.Get("/exams/module/{moduleId}", h.GetExamsByModule)
	r.Get("/exams/specialty/{specialtyId}", h.GetExamsBySpecialty)
	r.Post("/exams/{id}/submit", h.SubmitExam)

	// Questions
	r.Get("/questions/exam/{examId}", h.GetQuestionsByExam)

	// Answers (QCM)
	r.Get("/qcm/answers", h.GetAnswers)

	// Submissions
	r.Post("/submissions/submit", h.SubmitWithGrading)
	r.Get("/submissions/{id}", h.GetSubmission)

	// Results
	r.Get("/results", h.GetResults)
	r.Get("/results/exam/{examId}/student/{studentId}", h.GetExamResultsForStudent)

	return r
}

// GetExams handles GET /v1/assessments/exams
func (h *AssessmentHandler) GetExams(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	exams, err := h.examRepo.GetAllExams(ctx, nil, nil, nil, nil)
	if err != nil {
		InternalError(w, "Failed to fetch exams")
		return
	}

	// Get question counts for each exam
	responses := make([]ExamResponse, 0, len(exams))
	for _, exam := range exams {
		count, _ := h.examRepo.GetQuestionCount(ctx, exam.ID)
		responses = append(responses, h.toExamResponse(exam, count))
	}

	Paginated(w, responses, len(responses), 1, 1000)
}

// GetExamByID handles GET /v1/assessments/exams/{id}
func (h *AssessmentHandler) GetExamByID(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	idStr := chi.URLParam(r, "id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		BadRequest(w, "Invalid exam ID")
		return
	}

	exam, err := h.examRepo.GetExamByID(ctx, id)
	if err != nil {
		InternalError(w, "Failed to fetch exam")
		return
	}
	if exam == nil {
		NotFound(w, "Exam not found")
		return
	}

	// Get questions for this exam
	questions, err := h.examRepo.GetQuestionsByExam(ctx, id)
	if err != nil {
		InternalError(w, "Failed to fetch questions")
		return
	}

	// Get answers for all questions
	questionIDs := make([]int64, len(questions))
	for i, q := range questions {
		questionIDs[i] = q.ID
	}

	answersMap, err := h.examRepo.GetAnswersByQuestions(ctx, questionIDs)
	if err != nil {
		InternalError(w, "Failed to fetch answers")
		return
	}

	// Build response with questions
	questionResponses := make([]QuestionResponse, len(questions))
	for i, q := range questions {
		answers := answersMap[q.ID]
		answerResponses := make([]AnswerResponse, len(answers))
		for j, a := range answers {
			answerResponses[j] = AnswerResponse{
				ID:          a.ID,
				QuestionID:  a.QuestionID,
				AnswerText:  a.AnswerText,
				IsCorrect:   a.IsCorrect,
				Sequence:    a.Sequence,
				Explanation: a.Explanation,
			}
		}
		questionResponses[i] = QuestionResponse{
			ID:           q.ID,
			ExamID:       q.ExamID,
			QuestionText: q.QuestionText,
			QuestionType: string(q.QuestionType),
			Difficulty:   string(q.Difficulty),
			Points:       q.Points,
			Sequence:     q.Sequence,
			LessonID:     q.LessonID,
			Options:      answerResponses,
		}
	}

	response := struct {
		ExamResponse
		Questions []QuestionResponse `json:"questions"`
	}{
		ExamResponse: h.toExamResponse(exam, len(questions)),
		Questions:    questionResponses,
	}

	Success(w, response)
}

// CreateExam handles POST /v1/assessments/exams
func (h *AssessmentHandler) CreateExam(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	var req struct {
		Title         string  `json:"title"`
		Mode          string  `json:"mode"`
		QuestionCount int     `json:"questionCount"`
		SpecialtyID   *int64  `json:"specialtyId"`
		TimeLimit     *bool   `json:"timeLimit"`
	}

	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		BadRequest(w, "Invalid request body")
		return
	}

	// Determine time limit based on mode
	var timeLimitMinutes *int
	if req.Mode == "timed" && req.TimeLimit != nil && *req.TimeLimit {
		defaultTime := 60
		timeLimitMinutes = &defaultTime
	}

	exam := &domain.Exam{
		Title:            req.Title,
		SpecialtyID:      req.SpecialtyID,
		ExamType:         domain.ExamTypePracticeExam,
		TimeLimitMinutes: timeLimitMinutes,
		MaxScore:         req.QuestionCount * 5, // 5 points per question
		PassingScore:     (req.QuestionCount * 5) * 60 / 100, // 60%
		Status:           domain.ContentStatusActive,
	}

	if err := h.examRepo.CreateExam(ctx, exam); err != nil {
		InternalError(w, "Failed to create exam")
		return
	}

	count, _ := h.examRepo.GetQuestionCount(ctx, exam.ID)
	Created(w, h.toExamResponse(exam, count))
}

// GetExamsByModule handles GET /v1/assessments/exams/module/{moduleId}
func (h *AssessmentHandler) GetExamsByModule(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	moduleIDStr := chi.URLParam(r, "moduleId")
	moduleID, err := strconv.ParseInt(moduleIDStr, 10, 64)
	if err != nil {
		BadRequest(w, "Invalid module ID")
		return
	}

	exams, err := h.examRepo.GetExamsByModule(ctx, moduleID)
	if err != nil {
		InternalError(w, "Failed to fetch exams")
		return
	}

	responses := make([]ExamResponse, len(exams))
	for i, exam := range exams {
		count, _ := h.examRepo.GetQuestionCount(ctx, exam.ID)
		responses[i] = h.toExamResponse(exam, count)
	}

	Success(w, responses)
}

// GetExamsBySpecialty handles GET /v1/assessments/exams/specialty/{specialtyId}
func (h *AssessmentHandler) GetExamsBySpecialty(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	specialtyIDStr := chi.URLParam(r, "specialtyId")
	specialtyID, err := strconv.ParseInt(specialtyIDStr, 10, 64)
	if err != nil {
		BadRequest(w, "Invalid specialty ID")
		return
	}

	exams, err := h.examRepo.GetExamsBySpecialty(ctx, specialtyID)
	if err != nil {
		InternalError(w, "Failed to fetch exams")
		return
	}

	responses := make([]ExamResponse, len(exams))
	for i, exam := range exams {
		count, _ := h.examRepo.GetQuestionCount(ctx, exam.ID)
		responses[i] = h.toExamResponse(exam, count)
	}

	Success(w, responses)
}

// GetQuestionsByExam handles GET /v1/assessments/questions/exam/{examId}
func (h *AssessmentHandler) GetQuestionsByExam(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	examIDStr := chi.URLParam(r, "examId")
	examID, err := strconv.ParseInt(examIDStr, 10, 64)
	if err != nil {
		BadRequest(w, "Invalid exam ID")
		return
	}

	questions, err := h.examRepo.GetQuestionsByExam(ctx, examID)
	if err != nil {
		InternalError(w, "Failed to fetch questions")
		return
	}

	responses := make([]QuestionResponse, len(questions))
	for i, q := range questions {
		responses[i] = QuestionResponse{
			ID:           q.ID,
			ExamID:       q.ExamID,
			QuestionText: q.QuestionText,
			QuestionType: string(q.QuestionType),
			Difficulty:   string(q.Difficulty),
			Points:       q.Points,
			Sequence:     q.Sequence,
			LessonID:     q.LessonID,
		}
	}

	Paginated(w, responses, len(responses), 1, 1000)
}

// GetAnswers handles GET /v1/assessments/qcm/answers
func (h *AssessmentHandler) GetAnswers(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	questionIDsStr := r.URL.Query().Get("questionIds")
	if questionIDsStr == "" {
		Success(w, []interface{}{})
		return
	}

	// Parse question IDs
	idStrs := strings.Split(questionIDsStr, ",")
	questionIDs := make([]int64, 0, len(idStrs))
	for _, idStr := range idStrs {
		id, err := strconv.ParseInt(strings.TrimSpace(idStr), 10, 64)
		if err == nil {
			questionIDs = append(questionIDs, id)
		}
	}

	if len(questionIDs) == 0 {
		Success(w, []interface{}{})
		return
	}

	// Get answers grouped by question
	answersMap, err := h.examRepo.GetAnswersByQuestions(ctx, questionIDs)
	if err != nil {
		InternalError(w, "Failed to fetch answers")
		return
	}

	// Get questions for the response
	questions, err := h.examRepo.GetQuestionsByIDs(ctx, questionIDs)
	if err != nil {
		InternalError(w, "Failed to fetch questions")
		return
	}

	// Build response in the format frontend expects
	type QuestionWithAnswers struct {
		Question struct {
			ID int64 `json:"id"`
		} `json:"question"`
		Answers []AnswerResponse `json:"answers"`
	}

	results := make([]QuestionWithAnswers, 0, len(questions))
	for _, q := range questions {
		if q == nil {
			continue
		}
		answers := answersMap[q.ID]
		answerResponses := make([]AnswerResponse, len(answers))
		for i, a := range answers {
			answerResponses[i] = AnswerResponse{
				ID:          a.ID,
				QuestionID:  a.QuestionID,
				AnswerText:  a.AnswerText,
				IsCorrect:   a.IsCorrect,
				Sequence:    a.Sequence,
				Explanation: a.Explanation,
			}
		}
		results = append(results, QuestionWithAnswers{
			Question: struct{ ID int64 `json:"id"` }{ID: q.ID},
			Answers:  answerResponses,
		})
	}

	Success(w, results)
}

// GetQuestionCountsBySpecialty handles GET /v1/assessments/exams/question-counts-by-specialty
func (h *AssessmentHandler) GetQuestionCountsBySpecialty(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	counts, err := h.examRepo.GetQuestionCountsBySpecialty(ctx)
	if err != nil {
		InternalError(w, "Failed to fetch question counts")
		return
	}

	// Convert map to array format
	type CountResponse struct {
		SpecialtyID    int64 `json:"specialtyId"`
		TotalQuestions int   `json:"totalQuestions"`
	}

	results := make([]CountResponse, 0, len(counts))
	for specialtyID, count := range counts {
		results = append(results, CountResponse{
			SpecialtyID:    specialtyID,
			TotalQuestions: count,
		})
	}

	Success(w, results)
}

// SubmitExam handles POST /v1/assessments/exams/{id}/submit
func (h *AssessmentHandler) SubmitExam(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	examIDStr := chi.URLParam(r, "id")
	examID, err := strconv.ParseInt(examIDStr, 10, 64)
	if err != nil {
		BadRequest(w, "Invalid exam ID")
		return
	}

	var req struct {
		Answers []struct {
			QuestionID int64 `json:"questionId"`
			AnswerID   int64 `json:"answerId"`
		} `json:"answers"`
	}

	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		BadRequest(w, "Invalid request body")
		return
	}

	// Get exam
	exam, err := h.examRepo.GetExamByID(ctx, examID)
	if err != nil || exam == nil {
		NotFound(w, "Exam not found")
		return
	}

	// Calculate score
	var correctCount int
	var totalPoints float64
	var earnedPoints float64

	questions, _ := h.examRepo.GetQuestionsByExam(ctx, examID)
	for _, answer := range req.Answers {
		for _, q := range questions {
			if q.ID == answer.QuestionID {
				totalPoints += float64(q.Points)
				correctIDs, _ := h.examRepo.GetCorrectAnswerIDs(ctx, q.ID)
				for _, correctID := range correctIDs {
					if correctID == answer.AnswerID {
						correctCount++
						earnedPoints += float64(q.Points)
						break
					}
				}
				break
			}
		}
	}

	passed := earnedPoints >= float64(exam.PassingScore)

	result := struct {
		ID              int64   `json:"id"`
		ExamID          int64   `json:"examId"`
		Score           float64 `json:"score"`
		TotalPoints     float64 `json:"totalPoints"`
		CorrectAnswers  int     `json:"correctAnswers"`
		TotalQuestions  int     `json:"totalQuestions"`
		Passed          bool    `json:"passed"`
		CompletedAt     string  `json:"completedAt"`
	}{
		ID:             0, // Would be set after creating submission
		ExamID:         examID,
		Score:          earnedPoints,
		TotalPoints:    totalPoints,
		CorrectAnswers: correctCount,
		TotalQuestions: len(questions),
		Passed:         passed,
		CompletedAt:    time.Now().Format(time.RFC3339),
	}

	Success(w, result)
}

// SubmitWithGrading handles POST /v1/assessments/submissions/submit
func (h *AssessmentHandler) SubmitWithGrading(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	var req struct {
		ExamID        int64 `json:"examId"`
		StudentID     int64 `json:"studentId"`
		AttemptNumber *int  `json:"attemptNumber"`
		Answers       []struct {
			QuestionID        int64   `json:"questionId"`
			SelectedAnswerIDs []int64 `json:"selectedAnswerIds"`
			TimeSpentSeconds  *int    `json:"timeSpentSeconds"`
		} `json:"answers"`
	}

	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		BadRequest(w, "Invalid request body")
		return
	}

	// Get exam
	exam, err := h.examRepo.GetExamByID(ctx, req.ExamID)
	if err != nil || exam == nil {
		NotFound(w, "Exam not found")
		return
	}

	// Get all questions for this exam
	questions, err := h.examRepo.GetQuestionsByExam(ctx, req.ExamID)
	if err != nil {
		InternalError(w, "Failed to fetch questions")
		return
	}

	// Build question map for quick lookup
	questionMap := make(map[int64]*domain.Question)
	for _, q := range questions {
		questionMap[q.ID] = q
	}

	// Calculate scores and build results
	var totalScore, maxScore float64
	var correctCount int
	questionResults := make([]QuestionResultResponse, 0, len(req.Answers))

	for _, answer := range req.Answers {
		q := questionMap[answer.QuestionID]
		if q == nil {
			continue
		}

		maxScore += float64(q.Points)

		// Get correct answers
		correctIDs, _ := h.examRepo.GetCorrectAnswerIDs(ctx, q.ID)

		// Check if answer is correct
		isCorrect := h.checkAnswerCorrect(answer.SelectedAnswerIDs, correctIDs, q.QuestionType)

		earnedPoints := 0.0
		if isCorrect {
			correctCount++
			earnedPoints = float64(q.Points)
			totalScore += earnedPoints
		}

		// Get explanation from first correct answer
		var explanation *string
		answers, _ := h.examRepo.GetAnswersByQuestion(ctx, q.ID)
		for _, a := range answers {
			if a.IsCorrect && a.Explanation != nil {
				explanation = a.Explanation
				break
			}
		}

		questionResults = append(questionResults, QuestionResultResponse{
			QuestionID:        q.ID,
			QuestionText:      q.QuestionText,
			SelectedAnswerIDs: answer.SelectedAnswerIDs,
			CorrectAnswerIDs:  correctIDs,
			IsCorrect:         isCorrect,
			Points:            q.Points,
			EarnedPoints:      earnedPoints,
			TimeSpentSeconds:  answer.TimeSpentSeconds,
			Explanation:       explanation,
			LessonID:          q.LessonID,
			Difficulty:        string(q.Difficulty),
		})
	}

	// Create submission
	now := time.Now()
	submission := &domain.ExamSubmission{
		ExamID:      req.ExamID,
		StudentID:   req.StudentID,
		Score:       &totalScore,
		MaxScore:    &maxScore,
		CompletedAt: &now,
	}

	passed := totalScore >= float64(exam.PassingScore)
	submission.Passed = &passed

	if err := h.examRepo.CreateSubmission(ctx, submission); err != nil {
		InternalError(w, "Failed to create submission")
		return
	}

	// Create submission answers
	for _, answer := range req.Answers {
		q := questionMap[answer.QuestionID]
		if q == nil {
			continue
		}

		correctIDs, _ := h.examRepo.GetCorrectAnswerIDs(ctx, q.ID)
		isCorrect := h.checkAnswerCorrect(answer.SelectedAnswerIDs, correctIDs, q.QuestionType)
		earnedPoints := 0.0
		if isCorrect {
			earnedPoints = float64(q.Points)
		}

		sa := &domain.SubmissionAnswer{
			SubmissionID:      submission.ID,
			QuestionID:        answer.QuestionID,
			SelectedAnswerIDs: answer.SelectedAnswerIDs,
			IsCorrect:         &isCorrect,
			PointsEarned:      &earnedPoints,
			TimeSpentSeconds:  answer.TimeSpentSeconds,
		}

		h.examRepo.CreateSubmissionAnswer(ctx, sa)
	}

	result := GradingResultResponse{
		SubmissionID:    submission.ID,
		ExamID:          req.ExamID,
		StudentID:       req.StudentID,
		Score:           totalScore,
		MaxScore:        maxScore,
		Passed:          passed,
		CorrectAnswers:  correctCount,
		TotalQuestions:  len(questions),
		QuestionResults: questionResults,
	}

	// Emit celebration event when exam is passed
	if passed && h.eventEmitter != nil {
		h.eventEmitter.Emit(ctx, events.NewEvent(
			events.EventExamCompleted,
			req.StudentID,
			map[string]interface{}{
				"examId":          req.ExamID,
				"examTitle":       exam.Title,
				"score":           totalScore,
				"maxScore":        maxScore,
				"passed":          true,
				"shouldCelebrate": true,
			},
		))
	}

	Success(w, result)
}

// GetSubmission handles GET /v1/assessments/submissions/{id}
func (h *AssessmentHandler) GetSubmission(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	idStr := chi.URLParam(r, "id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		BadRequest(w, "Invalid submission ID")
		return
	}

	submission, err := h.examRepo.GetSubmissionByID(ctx, id)
	if err != nil {
		InternalError(w, "Failed to fetch submission")
		return
	}
	if submission == nil {
		NotFound(w, "Submission not found")
		return
	}

	// Get submission answers
	answers, err := h.examRepo.GetSubmissionAnswers(ctx, id)
	if err != nil {
		InternalError(w, "Failed to fetch submission answers")
		return
	}

	// Get questions for results
	questions, _ := h.examRepo.GetQuestionsByExam(ctx, submission.ExamID)
	questionMap := make(map[int64]*domain.Question)
	for _, q := range questions {
		questionMap[q.ID] = q
	}

	// Build question results
	questionResults := make([]QuestionResultResponse, 0, len(answers))
	for _, sa := range answers {
		q := questionMap[sa.QuestionID]
		if q == nil {
			continue
		}

		correctIDs, _ := h.examRepo.GetCorrectAnswerIDs(ctx, sa.QuestionID)

		isCorrect := false
		if sa.IsCorrect != nil {
			isCorrect = *sa.IsCorrect
		}

		earnedPoints := 0.0
		if sa.PointsEarned != nil {
			earnedPoints = *sa.PointsEarned
		}

		questionResults = append(questionResults, QuestionResultResponse{
			QuestionID:        sa.QuestionID,
			QuestionText:      q.QuestionText,
			SelectedAnswerIDs: sa.SelectedAnswerIDs,
			CorrectAnswerIDs:  correctIDs,
			IsCorrect:         isCorrect,
			Points:            q.Points,
			EarnedPoints:      earnedPoints,
			TimeSpentSeconds:  sa.TimeSpentSeconds,
			LessonID:          q.LessonID,
			Difficulty:        string(q.Difficulty),
		})
	}

	score := 0.0
	maxScore := 0.0
	passed := false

	if submission.Score != nil {
		score = *submission.Score
	}
	if submission.MaxScore != nil {
		maxScore = *submission.MaxScore
	}
	if submission.Passed != nil {
		passed = *submission.Passed
	}

	result := GradingResultResponse{
		SubmissionID:    submission.ID,
		ExamID:          submission.ExamID,
		StudentID:       submission.StudentID,
		Score:           score,
		MaxScore:        maxScore,
		Passed:          passed,
		CorrectAnswers:  len(questionResults),
		TotalQuestions:  len(questions),
		QuestionResults: questionResults,
	}

	Success(w, result)
}

// GetResults handles GET /v1/assessments/results
func (h *AssessmentHandler) GetResults(w http.ResponseWriter, r *http.Request) {
	// TODO: Get student ID from auth context
	// For now, return empty array
	Paginated(w, []interface{}{}, 0, 1, 100)
}

// GetExamResultsForStudent handles GET /v1/assessments/results/exam/{examId}/student/{studentId}
func (h *AssessmentHandler) GetExamResultsForStudent(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	examIDStr := chi.URLParam(r, "examId")
	studentIDStr := chi.URLParam(r, "studentId")

	examID, err := strconv.ParseInt(examIDStr, 10, 64)
	if err != nil {
		BadRequest(w, "Invalid exam ID")
		return
	}

	studentID, err := strconv.ParseInt(studentIDStr, 10, 64)
	if err != nil {
		BadRequest(w, "Invalid student ID")
		return
	}

	submissions, err := h.examRepo.GetSubmissionsByExam(ctx, examID, studentID)
	if err != nil {
		InternalError(w, "Failed to fetch submissions")
		return
	}

	results := make([]GradingResultResponse, 0, len(submissions))
	for _, sub := range submissions {
		score := 0.0
		maxScore := 0.0
		passed := false

		if sub.Score != nil {
			score = *sub.Score
		}
		if sub.MaxScore != nil {
			maxScore = *sub.MaxScore
		}
		if sub.Passed != nil {
			passed = *sub.Passed
		}

		results = append(results, GradingResultResponse{
			SubmissionID: sub.ID,
			ExamID:       sub.ExamID,
			StudentID:    sub.StudentID,
			Score:        score,
			MaxScore:     maxScore,
			Passed:       passed,
		})
	}

	Success(w, results)
}

// Helper functions

func (h *AssessmentHandler) toExamResponse(exam *domain.Exam, questionCount int) ExamResponse {
	duration := 0
	if exam.TimeLimitMinutes != nil {
		duration = *exam.TimeLimitMinutes
	}

	return ExamResponse{
		ID:               exam.ID,
		Title:            exam.Title,
		Description:      exam.Description,
		SpecialtyID:      exam.SpecialtyID,
		ModuleID:         exam.ModuleID,
		Duration:         duration,
		QuestionCount:    questionCount,
		PassingScore:     exam.PassingScore,
		IsPublished:      exam.Status == domain.ContentStatusActive,
		Status:           string(exam.Status),
		TimeLimitMinutes: exam.TimeLimitMinutes,
		CreatedAt:        exam.CreatedAt.Format(time.RFC3339),
	}
}

func (h *AssessmentHandler) checkAnswerCorrect(selected, correct []int64, questionType domain.QuestionType) bool {
	if len(selected) == 0 {
		return false
	}

	switch questionType {
	case domain.QuestionTypeSingleChoice, domain.QuestionTypeTrueFalse:
		// For single choice, only need one correct answer
		for _, s := range selected {
			for _, c := range correct {
				if s == c {
					return true
				}
			}
		}
		return false

	case domain.QuestionTypeMultipleChoice:
		// For multiple choice, all correct answers must be selected and no incorrect ones
		if len(selected) != len(correct) {
			return false
		}
		selectedMap := make(map[int64]bool)
		for _, s := range selected {
			selectedMap[s] = true
		}
		for _, c := range correct {
			if !selectedMap[c] {
				return false
			}
		}
		return true

	default:
		return false
	}
}
