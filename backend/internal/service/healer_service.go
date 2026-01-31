package service

import (
	"context"
	"fmt"
	"strings"

	"github.com/neurovers/heal/backend/internal/domain"
	"github.com/neurovers/heal/backend/internal/gateway"
	"github.com/neurovers/heal/backend/internal/repository"
)

// HealerService handles AI chat functionality
type HealerService struct {
	gemini     *gateway.GeminiClient
	healerRepo *repository.HealerRepository
}

// NewHealerService creates a new HealerService
func NewHealerService(gemini *gateway.GeminiClient, healerRepo *repository.HealerRepository) *HealerService {
	return &HealerService{
		gemini:     gemini,
		healerRepo: healerRepo,
	}
}

// Chat sends a message and gets a response (non-streaming)
func (s *HealerService) Chat(ctx context.Context, studentID int64, input domain.HealerChatInput) (*domain.HealerChatResponse, error) {
	// Get or create session
	session, err := s.healerRepo.GetOrCreateSession(ctx, studentID)
	if err != nil {
		return nil, fmt.Errorf("failed to get session: %w", err)
	}

	// Save user message
	_, err = s.healerRepo.AddMessage(ctx, session.ID, "user", input.Message, input.Context, 0)
	if err != nil {
		return nil, fmt.Errorf("failed to save user message: %w", err)
	}

	// Get recent messages for context
	recentMessages, err := s.healerRepo.GetRecentMessages(ctx, session.ID, 10)
	if err != nil {
		return nil, fmt.Errorf("failed to get recent messages: %w", err)
	}

	// Build Gemini request
	systemPrompt := s.buildSystemPrompt(input.Context)
	messages := s.convertToGeminiMessages(recentMessages)

	// Call Gemini
	resp, err := s.gemini.Chat(ctx, gateway.ChatRequest{
		Messages:     messages,
		SystemPrompt: systemPrompt,
		MaxTokens:    2048,
		Temperature:  0.7,
	})
	if err != nil {
		return nil, fmt.Errorf("failed to get AI response: %w", err)
	}

	// Save assistant message
	assistantMsg, err := s.healerRepo.AddMessage(ctx, session.ID, "assistant", resp.Response, nil, resp.TokensUsed)
	if err != nil {
		return nil, fmt.Errorf("failed to save assistant message: %w", err)
	}

	// Update session title if first message
	if session.Title == nil && len(recentMessages) <= 2 {
		title := s.generateSessionTitle(input.Message)
		_ = s.healerRepo.UpdateSessionTitle(ctx, session.ID, title)
	}

	return &domain.HealerChatResponse{
		Response:    resp.Response,
		SessionID:   session.ID,
		MessageID:   assistantMsg.ID,
		TokensUsed:  resp.TokensUsed,
		Suggestions: resp.Suggestions,
	}, nil
}

// ChatStream sends a message and streams the response
func (s *HealerService) ChatStream(ctx context.Context, studentID int64, input domain.HealerChatInput) (string, <-chan string, <-chan error, error) {
	// Get or create session
	session, err := s.healerRepo.GetOrCreateSession(ctx, studentID)
	if err != nil {
		return "", nil, nil, fmt.Errorf("failed to get session: %w", err)
	}

	// Save user message
	_, err = s.healerRepo.AddMessage(ctx, session.ID, "user", input.Message, input.Context, 0)
	if err != nil {
		return "", nil, nil, fmt.Errorf("failed to save user message: %w", err)
	}

	// Get recent messages for context
	recentMessages, err := s.healerRepo.GetRecentMessages(ctx, session.ID, 10)
	if err != nil {
		return "", nil, nil, fmt.Errorf("failed to get recent messages: %w", err)
	}

	// Build Gemini request
	systemPrompt := s.buildSystemPrompt(input.Context)
	messages := s.convertToGeminiMessages(recentMessages)

	// Start streaming
	textChan, errChan := s.gemini.ChatStream(ctx, gateway.ChatRequest{
		Messages:     messages,
		SystemPrompt: systemPrompt,
		MaxTokens:    2048,
		Temperature:  0.7,
	})

	// Wrap channels to save message on completion
	wrappedTextChan := make(chan string, 100)
	wrappedErrChan := make(chan error, 1)

	go func() {
		defer close(wrappedTextChan)
		defer close(wrappedErrChan)

		var fullResponse strings.Builder

		for {
			select {
			case text, ok := <-textChan:
				if !ok {
					// Stream complete, save the message
					if fullResponse.Len() > 0 {
						_, saveErr := s.healerRepo.AddMessage(ctx, session.ID, "assistant", fullResponse.String(), nil, 0)
						if saveErr != nil {
							wrappedErrChan <- saveErr
						}

						// Update session title if first message
						if session.Title == nil {
							title := s.generateSessionTitle(input.Message)
							_ = s.healerRepo.UpdateSessionTitle(ctx, session.ID, title)
						}
					}
					return
				}
				fullResponse.WriteString(text)
				wrappedTextChan <- text

			case err, ok := <-errChan:
				if ok && err != nil {
					wrappedErrChan <- err
				}
				return

			case <-ctx.Done():
				wrappedErrChan <- ctx.Err()
				return
			}
		}
	}()

	return session.ID, wrappedTextChan, wrappedErrChan, nil
}

// GetSessionHistory gets the chat history for a session
func (s *HealerService) GetSessionHistory(ctx context.Context, studentID int64, sessionID string) ([]*domain.HealerMessage, error) {
	// Verify session belongs to student
	session, err := s.healerRepo.GetSessionByID(ctx, sessionID)
	if err != nil {
		return nil, err
	}
	if session == nil || session.StudentID != studentID {
		return nil, fmt.Errorf("session not found")
	}

	return s.healerRepo.GetMessagesBySessionID(ctx, sessionID)
}

// GetSessions gets all sessions for a student
func (s *HealerService) GetSessions(ctx context.Context, studentID int64, limit, offset int) ([]*domain.HealerSession, error) {
	return s.healerRepo.GetSessionsByStudentID(ctx, studentID, limit, offset)
}

// GetActiveSession gets the most recent active session
func (s *HealerService) GetActiveSession(ctx context.Context, studentID int64) (*domain.HealerSession, []*domain.HealerMessage, error) {
	session, err := s.healerRepo.GetRecentActiveSession(ctx, studentID)
	if err != nil {
		return nil, nil, err
	}
	if session == nil {
		return nil, nil, nil
	}

	messages, err := s.healerRepo.GetMessagesBySessionID(ctx, session.ID)
	if err != nil {
		return nil, nil, err
	}

	return session, messages, nil
}

// ClearSession archives a session
func (s *HealerService) ClearSession(ctx context.Context, studentID int64, sessionID string) error {
	// Verify session belongs to student
	session, err := s.healerRepo.GetSessionByID(ctx, sessionID)
	if err != nil {
		return err
	}
	if session == nil || session.StudentID != studentID {
		return fmt.Errorf("session not found")
	}

	return s.healerRepo.ArchiveSession(ctx, sessionID)
}

// GetQuickActions returns context-aware quick actions
func (s *HealerService) GetQuickActions(pageContext *domain.HealerContext) []domain.QuickAction {
	if pageContext == nil {
		return s.getDefaultQuickActions()
	}

	switch pageContext.PageType {
	case "course":
		return []domain.QuickAction{
			{ID: "summarize", Label: "Summarize this chapter", Icon: "AutoAwesome"},
			{ID: "quiz-me", Label: "Quiz me on this topic", Icon: "Quiz"},
			{ID: "explain", Label: "Explain key concepts", Icon: "Lightbulb"},
			{ID: "clinical-cases", Label: "Related clinical cases", Icon: "MedicalServices"},
		}
	case "qcm", "series":
		return []domain.QuickAction{
			{ID: "explain-answer", Label: "Explain correct answer", Icon: "CheckCircle"},
			{ID: "why-wrong", Label: "Why other options are wrong", Icon: "Cancel"},
			{ID: "related-concepts", Label: "Related concepts", Icon: "Link"},
			{ID: "mnemonics", Label: "Memory tricks", Icon: "Psychology"},
		}
	case "qbank":
		return []domain.QuickAction{
			{ID: "weak-areas", Label: "Analyze my weak areas", Icon: "TrendingDown"},
			{ID: "study-plan", Label: "Suggest study plan", Icon: "EventNote"},
			{ID: "similar-questions", Label: "Similar questions", Icon: "ContentCopy"},
			{ID: "explain-concept", Label: "Explain this concept", Icon: "Lightbulb"},
		}
	case "analytics":
		return []domain.QuickAction{
			{ID: "interpret-progress", Label: "Interpret my progress", Icon: "Analytics"},
			{ID: "improvement-tips", Label: "Improvement tips", Icon: "TrendingUp"},
			{ID: "weak-areas", Label: "Analyze weak areas", Icon: "TrendingDown"},
			{ID: "study-plan", Label: "Create study plan", Icon: "EventNote"},
		}
	case "flashcards":
		return []domain.QuickAction{
			{ID: "explain-card", Label: "Explain this card", Icon: "Info"},
			{ID: "related-cards", Label: "Related concepts", Icon: "Link"},
			{ID: "mnemonics", Label: "Memory tricks", Icon: "Psychology"},
			{ID: "quiz-me", Label: "Quiz me", Icon: "Quiz"},
		}
	default:
		return s.getDefaultQuickActions()
	}
}

func (s *HealerService) getDefaultQuickActions() []domain.QuickAction {
	return []domain.QuickAction{
		{ID: "help-navigate", Label: "Help me navigate", Icon: "Explore"},
		{ID: "find-courses", Label: "Find courses", Icon: "School"},
		{ID: "study-tips", Label: "Study tips", Icon: "Lightbulb"},
		{ID: "ask-question", Label: "Ask a question", Icon: "QuestionAnswer"},
	}
}

func (s *HealerService) buildSystemPrompt(pageContext *domain.HealerContext) string {
	basePrompt := `You are Healer, an intelligent AI assistant for the HEAL medical education platform.
You help medical students prepare for the Residanat Concours in Tunisia.

Your capabilities include:
- Explaining medical concepts clearly and accurately in French or English
- Analyzing QCM (multiple choice) questions and explaining why answers are correct or wrong
- Providing study strategies, mnemonics, and memory techniques
- Identifying weak areas and suggesting improvements
- Creating practice questions and quizzes
- Navigating the platform and finding resources

Communication style:
- Be warm, encouraging, and professional
- Use medical terminology appropriately but explain complex concepts when needed
- Format responses with markdown (headers, bullet points, bold) for readability
- Keep responses focused and actionable
- Support both French and English based on user's language

Important guidelines:
- Always provide accurate medical information
- If unsure, acknowledge uncertainty and suggest verification
- Encourage active learning and critical thinking
- Be mindful of exam stress and provide emotional support when appropriate`

	if pageContext == nil {
		return basePrompt
	}

	// Add context-specific instructions
	contextPrompt := ""

	switch pageContext.PageType {
	case "course":
		contextPrompt = fmt.Sprintf(`

CURRENT CONTEXT - Course Viewer:
The student is studying a medical course.
- Course: %s
- Specialty: %s
- Chapter: %s
- Lesson: %s

Tailor your responses to this specific content. Help them understand deeply, provide clinical correlations, and suggest related topics to explore.`,
			deref(pageContext.CourseName, "Unknown"),
			deref(pageContext.SpecialtyName, "Unknown"),
			deref(pageContext.ChapterName, "Unknown"),
			deref(pageContext.LessonTitle, "Unknown"))

	case "qcm", "series":
		contextPrompt = fmt.Sprintf(`

CURRENT CONTEXT - QCM/Series:
The student is working on multiple choice questions.
- QCM/Series: %s
- Specialty: %s
- Current Question: %s

Help them understand the correct answer and reasoning. Explain why incorrect options are wrong.
Provide mnemonics or memory tricks when helpful.`,
			deref(pageContext.QCMTitle, "Unknown"),
			deref(pageContext.SpecialtyName, "Unknown"),
			deref(pageContext.QuestionText, "Question not specified"))

	case "qbank":
		contextPrompt = `

CURRENT CONTEXT - Question Bank:
The student is in the Question Bank practicing medical questions.
Help them identify patterns, understand weak areas, and suggest focused study strategies.
Analyze their question performance if they share details.`

	case "analytics":
		contextPrompt = `

CURRENT CONTEXT - Analytics Dashboard:
The student is reviewing their performance analytics.
Help them interpret their progress data, identify trends, and create actionable improvement plans.
Be encouraging while providing honest assessment.`

	case "flashcards":
		contextPrompt = `

CURRENT CONTEXT - Flashcards:
The student is studying with flashcards.
Help them understand card content, provide memory techniques, and explain related concepts.
Encourage spaced repetition and active recall strategies.`

	case "dashboard":
		contextPrompt = `

CURRENT CONTEXT - Dashboard:
The student is on their main dashboard.
Help them navigate the platform, find resources, plan their study sessions, and stay motivated.
Provide personalized recommendations based on their goals.`
	}

	return basePrompt + contextPrompt
}

func (s *HealerService) convertToGeminiMessages(messages []*domain.HealerMessage) []gateway.ChatMessage {
	result := make([]gateway.ChatMessage, len(messages))
	for i, msg := range messages {
		result[i] = gateway.ChatMessage{
			Role:    msg.Role,
			Content: msg.Content,
		}
	}
	return result
}

func (s *HealerService) generateSessionTitle(firstMessage string) string {
	// Simple title generation from first message
	title := firstMessage
	if len(title) > 50 {
		title = title[:47] + "..."
	}
	return title
}

func deref(s *string, defaultVal string) string {
	if s != nil {
		return *s
	}
	return defaultVal
}
