package gateway

import (
	"bufio"
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"strings"
	"time"

	"github.com/neurovers/heal/backend/internal/config"
)

// GeminiClient handles communication with Google Gemini API
type GeminiClient struct {
	apiKey     string
	baseURL    string
	model      string
	httpClient *http.Client
	mockMode   bool
}

// NewGeminiClient creates a new Gemini API client
func NewGeminiClient(cfg config.GeminiConfig) *GeminiClient {
	// Enable mock mode if API key is placeholder or empty
	mockMode := cfg.APIKey == "" ||
		cfg.APIKey == "PLACEHOLDER" ||
		strings.HasPrefix(cfg.APIKey, "PLACEHOLDER")

	baseURL := cfg.BaseURL
	if baseURL == "" {
		baseURL = "https://generativelanguage.googleapis.com/v1beta"
	}

	model := cfg.Model
	if model == "" {
		model = "gemini-1.5-flash"
	}

	return &GeminiClient{
		apiKey:   cfg.APIKey,
		baseURL:  baseURL,
		model:    model,
		mockMode: mockMode,
		httpClient: &http.Client{
			Timeout: 120 * time.Second, // Longer timeout for streaming
		},
	}
}

// IsMockMode returns whether the client is in mock mode
func (c *GeminiClient) IsMockMode() bool {
	return c.mockMode
}

// ChatMessage represents a single message in the conversation
type ChatMessage struct {
	Role    string `json:"role"` // "user" or "model"
	Content string `json:"content"`
}

// ChatRequest represents a chat completion request
type ChatRequest struct {
	Messages     []ChatMessage `json:"messages"`
	SystemPrompt string        `json:"system_prompt,omitempty"`
	MaxTokens    int           `json:"max_tokens,omitempty"`
	Temperature  float64       `json:"temperature,omitempty"`
}

// ChatResponse represents the response from Gemini
type ChatResponse struct {
	Response    string   `json:"response"`
	TokensUsed  int      `json:"tokens_used"`
	Suggestions []string `json:"suggestions,omitempty"`
}

// Internal Gemini API structures
type geminiAPIRequest struct {
	Contents          []geminiContent          `json:"contents"`
	SystemInstruction *geminiSystemInstruction `json:"systemInstruction,omitempty"`
	GenerationConfig  *geminiGenerationConfig  `json:"generationConfig,omitempty"`
}

type geminiContent struct {
	Role  string       `json:"role"`
	Parts []geminiPart `json:"parts"`
}

type geminiPart struct {
	Text string `json:"text"`
}

type geminiSystemInstruction struct {
	Parts []geminiPart `json:"parts"`
}

type geminiGenerationConfig struct {
	MaxOutputTokens int     `json:"maxOutputTokens,omitempty"`
	Temperature     float64 `json:"temperature,omitempty"`
}

type geminiAPIResponse struct {
	Candidates []struct {
		Content struct {
			Parts []struct {
				Text string `json:"text"`
			} `json:"parts"`
		} `json:"content"`
	} `json:"candidates"`
	UsageMetadata struct {
		PromptTokenCount     int `json:"promptTokenCount"`
		CandidatesTokenCount int `json:"candidatesTokenCount"`
		TotalTokenCount      int `json:"totalTokenCount"`
	} `json:"usageMetadata"`
}

// Chat sends a chat completion request to Gemini (non-streaming)
func (c *GeminiClient) Chat(ctx context.Context, req ChatRequest) (*ChatResponse, error) {
	if c.mockMode {
		return c.mockResponse(req)
	}

	apiReq := c.buildAPIRequest(req)

	endpoint := fmt.Sprintf("%s/models/%s:generateContent?key=%s", c.baseURL, c.model, c.apiKey)

	body, err := json.Marshal(apiReq)
	if err != nil {
		return nil, fmt.Errorf("failed to marshal request: %w", err)
	}

	httpReq, err := http.NewRequestWithContext(ctx, "POST", endpoint, bytes.NewReader(body))
	if err != nil {
		return nil, fmt.Errorf("failed to create request: %w", err)
	}
	httpReq.Header.Set("Content-Type", "application/json")

	resp, err := c.httpClient.Do(httpReq)
	if err != nil {
		return nil, fmt.Errorf("failed to send request: %w", err)
	}
	defer resp.Body.Close()

	respBody, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, fmt.Errorf("failed to read response: %w", err)
	}

	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("Gemini API error (status %d): %s", resp.StatusCode, string(respBody))
	}

	var geminiResp geminiAPIResponse
	if err := json.Unmarshal(respBody, &geminiResp); err != nil {
		return nil, fmt.Errorf("failed to parse response: %w", err)
	}

	if len(geminiResp.Candidates) == 0 || len(geminiResp.Candidates[0].Content.Parts) == 0 {
		return nil, fmt.Errorf("empty response from Gemini")
	}

	return &ChatResponse{
		Response:   geminiResp.Candidates[0].Content.Parts[0].Text,
		TokensUsed: geminiResp.UsageMetadata.TotalTokenCount,
	}, nil
}

// ChatStream sends a streaming chat completion request to Gemini
// Returns a channel that receives text chunks as they arrive
func (c *GeminiClient) ChatStream(ctx context.Context, req ChatRequest) (<-chan string, <-chan error) {
	textChan := make(chan string, 100)
	errChan := make(chan error, 1)

	go func() {
		defer close(textChan)
		defer close(errChan)

		if c.mockMode {
			c.mockStreamResponse(ctx, req, textChan)
			return
		}

		apiReq := c.buildAPIRequest(req)

		endpoint := fmt.Sprintf("%s/models/%s:streamGenerateContent?key=%s&alt=sse", c.baseURL, c.model, c.apiKey)

		body, err := json.Marshal(apiReq)
		if err != nil {
			errChan <- fmt.Errorf("failed to marshal request: %w", err)
			return
		}

		httpReq, err := http.NewRequestWithContext(ctx, "POST", endpoint, bytes.NewReader(body))
		if err != nil {
			errChan <- fmt.Errorf("failed to create request: %w", err)
			return
		}
		httpReq.Header.Set("Content-Type", "application/json")
		httpReq.Header.Set("Accept", "text/event-stream")

		resp, err := c.httpClient.Do(httpReq)
		if err != nil {
			errChan <- fmt.Errorf("failed to send request: %w", err)
			return
		}
		defer resp.Body.Close()

		if resp.StatusCode != http.StatusOK {
			respBody, _ := io.ReadAll(resp.Body)
			errChan <- fmt.Errorf("Gemini API error (status %d): %s", resp.StatusCode, string(respBody))
			return
		}

		// Parse SSE stream
		scanner := bufio.NewScanner(resp.Body)
		for scanner.Scan() {
			select {
			case <-ctx.Done():
				errChan <- ctx.Err()
				return
			default:
			}

			line := scanner.Text()
			if !strings.HasPrefix(line, "data: ") {
				continue
			}

			data := strings.TrimPrefix(line, "data: ")
			if data == "[DONE]" {
				break
			}

			var chunk struct {
				Candidates []struct {
					Content struct {
						Parts []struct {
							Text string `json:"text"`
						} `json:"parts"`
					} `json:"content"`
				} `json:"candidates"`
			}

			if err := json.Unmarshal([]byte(data), &chunk); err != nil {
				continue // Skip malformed chunks
			}

			if len(chunk.Candidates) > 0 && len(chunk.Candidates[0].Content.Parts) > 0 {
				text := chunk.Candidates[0].Content.Parts[0].Text
				if text != "" {
					textChan <- text
				}
			}
		}

		if err := scanner.Err(); err != nil {
			errChan <- fmt.Errorf("stream read error: %w", err)
		}
	}()

	return textChan, errChan
}

func (c *GeminiClient) buildAPIRequest(req ChatRequest) geminiAPIRequest {
	apiReq := geminiAPIRequest{
		Contents: make([]geminiContent, 0, len(req.Messages)),
	}

	// Convert messages
	for _, msg := range req.Messages {
		role := msg.Role
		if role == "assistant" {
			role = "model"
		}
		apiReq.Contents = append(apiReq.Contents, geminiContent{
			Role:  role,
			Parts: []geminiPart{{Text: msg.Content}},
		})
	}

	// Add system instruction if provided
	if req.SystemPrompt != "" {
		apiReq.SystemInstruction = &geminiSystemInstruction{
			Parts: []geminiPart{{Text: req.SystemPrompt}},
		}
	}

	// Generation config
	maxTokens := req.MaxTokens
	if maxTokens == 0 {
		maxTokens = 2048
	}
	temp := req.Temperature
	if temp == 0 {
		temp = 0.7
	}

	apiReq.GenerationConfig = &geminiGenerationConfig{
		MaxOutputTokens: maxTokens,
		Temperature:     temp,
	}

	return apiReq
}

// mockResponse generates a mock response for development
func (c *GeminiClient) mockResponse(req ChatRequest) (*ChatResponse, error) {
	lastMessage := ""
	if len(req.Messages) > 0 {
		lastMessage = req.Messages[len(req.Messages)-1].Content
	}

	response := fmt.Sprintf(`**Healer AI** - Mock Mode

I received your message: *"%s"*

This is a mock response demonstrating the chat functionality. In production with a valid API key, you would receive intelligent, context-aware responses about:

- **Medical Concepts**: Detailed explanations of pathophysiology, pharmacology, and clinical presentations
- **QCM Analysis**: Why certain answers are correct and others are wrong
- **Study Strategies**: Personalized recommendations based on your progress
- **Platform Navigation**: Help finding courses, series, and resources

*Note: Set GEMINI_API_KEY in your environment to enable real AI responses.*`, lastMessage)

	return &ChatResponse{
		Response:   response,
		TokensUsed: 150,
		Suggestions: []string{
			"Tell me more about this topic",
			"Create a quiz for me",
			"Explain in simpler terms",
		},
	}, nil
}

// mockStreamResponse generates a mock streaming response for development
func (c *GeminiClient) mockStreamResponse(ctx context.Context, req ChatRequest, textChan chan<- string) {
	lastMessage := ""
	if len(req.Messages) > 0 {
		lastMessage = req.Messages[len(req.Messages)-1].Content
	}

	// Simulate streaming by sending words with delays
	response := fmt.Sprintf(`**Healer AI** - Mock Mode

I received your message: *"%s"*

This is a mock streaming response. Each word is sent individually to demonstrate the real-time streaming experience.

In production, Gemini would provide intelligent answers about:
- Medical concepts and pathophysiology
- QCM analysis and explanations
- Study strategies tailored to your progress
- Platform navigation assistance

Set GEMINI_API_KEY to enable real AI responses.`, lastMessage)

	words := strings.Fields(response)
	for i, word := range words {
		select {
		case <-ctx.Done():
			return
		default:
			if i > 0 {
				textChan <- " "
			}
			textChan <- word
			time.Sleep(30 * time.Millisecond) // Simulate streaming delay
		}
	}
}
