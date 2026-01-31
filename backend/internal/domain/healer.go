package domain

import (
	"encoding/json"
	"time"
)

// HealerSession represents a chat session with the Healer AI
type HealerSession struct {
	ID         string    `json:"id"`
	StudentID  int64     `json:"studentId"`
	Title      *string   `json:"title,omitempty"`
	CreatedAt  time.Time `json:"createdAt"`
	UpdatedAt  time.Time `json:"updatedAt"`
	IsArchived bool      `json:"isArchived"`
}

// HealerMessage represents a single message in a Healer chat session
type HealerMessage struct {
	ID          string           `json:"id"`
	SessionID   string           `json:"sessionId"`
	Role        string           `json:"role"` // "user" or "assistant"
	Content     string           `json:"content"`
	PageContext *HealerContext   `json:"pageContext,omitempty"`
	TokensUsed  int              `json:"tokensUsed"`
	CreatedAt   time.Time        `json:"createdAt"`
}

// HealerContext represents the page context when a message was sent
type HealerContext struct {
	PageType      string  `json:"pageType"`
	PageTitle     string  `json:"pageTitle"`
	CourseID      *int64  `json:"courseId,omitempty"`
	CourseName    *string `json:"courseName,omitempty"`
	SpecialtyID   *int64  `json:"specialtyId,omitempty"`
	SpecialtyName *string `json:"specialtyName,omitempty"`
	QCMID         *int64  `json:"qcmId,omitempty"`
	QCMTitle      *string `json:"qcmTitle,omitempty"`
	LessonID      *int64  `json:"lessonId,omitempty"`
	LessonTitle   *string `json:"lessonTitle,omitempty"`
	ChapterName   *string `json:"chapterName,omitempty"`
	QuestionText  *string `json:"questionText,omitempty"`
	QuestionID    *int64  `json:"questionId,omitempty"`
}

// ToJSON converts HealerContext to JSON bytes for database storage
func (c *HealerContext) ToJSON() ([]byte, error) {
	return json.Marshal(c)
}

// HealerContextFromJSON parses JSON bytes into HealerContext
func HealerContextFromJSON(data []byte) (*HealerContext, error) {
	if data == nil {
		return nil, nil
	}
	var ctx HealerContext
	if err := json.Unmarshal(data, &ctx); err != nil {
		return nil, err
	}
	return &ctx, nil
}

// HealerChatInput represents input for a chat request
type HealerChatInput struct {
	Message string         `json:"message"`
	Context *HealerContext `json:"context"`
}

// HealerChatResponse represents the response from Healer AI
type HealerChatResponse struct {
	Response    string   `json:"response"`
	SessionID   string   `json:"sessionId"`
	MessageID   string   `json:"messageId"`
	TokensUsed  int      `json:"tokensUsed"`
	Suggestions []string `json:"suggestions,omitempty"`
}

// QuickAction represents a context-aware quick action chip
type QuickAction struct {
	ID    string `json:"id"`
	Label string `json:"label"`
	Icon  string `json:"icon"`
}
