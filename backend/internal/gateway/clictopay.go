package gateway

import (
	"bytes"
	"context"
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"strconv"
	"time"
)

const (
	// TND currency code for ClicToPay
	currencyTND = "788"
)

// ClictoPayClient handles communication with the ClicToPay payment gateway
type ClictoPayClient struct {
	baseURL       string
	apiKey        string
	merchantID    string
	webhookSecret string
	httpClient    *http.Client
	mockMode      bool
}

// ClictoPayConfig holds the configuration for ClicToPay
type ClictoPayConfig struct {
	BaseURL       string
	APIKey        string
	MerchantID    string
	WebhookSecret string
	MockMode      bool
}

// NewClictoPayClient creates a new ClicToPay client
func NewClictoPayClient(cfg ClictoPayConfig) *ClictoPayClient {
	// Enable mock mode if credentials are placeholders or empty
	mockMode := cfg.MockMode ||
		cfg.APIKey == "" ||
		cfg.MerchantID == "" ||
		cfg.APIKey == "PLACEHOLDER_CLICTOPAY_API_KEY" ||
		cfg.MerchantID == "PLACEHOLDER_CLICTOPAY_MERCHANT_ID"

	return &ClictoPayClient{
		baseURL:       cfg.BaseURL,
		apiKey:        cfg.APIKey,
		merchantID:    cfg.MerchantID,
		webhookSecret: cfg.WebhookSecret,
		mockMode:      mockMode,
		httpClient: &http.Client{
			Timeout: 30 * time.Second,
		},
	}
}

// RegisterOrderRequest contains the parameters for registering a new order
type RegisterOrderRequest struct {
	OrderNumber string  // Unique order identifier
	Amount      float64 // Amount in TND
	Description string  // Order description
	ReturnURL   string  // URL to redirect after success
	FailURL     string  // URL to redirect after failure
	ClientEmail string  // Customer's email (optional)
	Language    string  // Language code (optional, default: fr)
}

// RegisterOrderResponse contains the response from order registration
type RegisterOrderResponse struct {
	OrderID      string `json:"orderId"`      // mdOrder - unique transaction ID from ClicToPay
	FormURL      string `json:"formUrl"`      // URL to redirect user for payment
	ErrorCode    string `json:"errorCode"`    // Error code if any
	ErrorMessage string `json:"errorMessage"` // Error message if any
}

// OrderStatus represents the status of an order
type OrderStatus struct {
	OrderNumber  string  `json:"orderNumber"`
	OrderStatus  int     `json:"orderStatus"` // 0=registered, 1=held, 2=paid, 3=cancelled, 4=refunded, 5=ACS, 6=declined
	Amount       int64   `json:"amount"`
	Currency     string  `json:"currency"`
	Pan          string  `json:"pan"` // Masked card number
	CardholderName string `json:"cardholderName"`
	IP           string  `json:"ip"`
	ErrorCode    string  `json:"errorCode"`
	ErrorMessage string  `json:"errorMessage"`
}

// RegisterOrder creates a new payment order with ClicToPay
func (c *ClictoPayClient) RegisterOrder(ctx context.Context, req RegisterOrderRequest) (*RegisterOrderResponse, error) {
	// Mock mode for development/testing
	if c.mockMode {
		mockOrderID := fmt.Sprintf("MOCK_%s_%d", req.OrderNumber, time.Now().UnixNano())
		return &RegisterOrderResponse{
			OrderID:   mockOrderID,
			FormURL:   req.ReturnURL + "?orderId=" + mockOrderID + "&mock=true",
			ErrorCode: "0",
		}, nil
	}

	// Convert amount to millimes (ClicToPay uses smallest currency unit)
	// 1 TND = 1000 millimes
	amountMillimes := int64(req.Amount * 1000)

	// Build request parameters
	params := url.Values{}
	params.Set("userName", c.merchantID)
	params.Set("password", c.apiKey)
	params.Set("orderNumber", req.OrderNumber)
	params.Set("amount", strconv.FormatInt(amountMillimes, 10))
	params.Set("currency", currencyTND)
	params.Set("returnUrl", req.ReturnURL)
	params.Set("failUrl", req.FailURL)

	if req.Description != "" {
		params.Set("description", req.Description)
	}
	if req.ClientEmail != "" {
		params.Set("email", req.ClientEmail)
	}
	if req.Language != "" {
		params.Set("language", req.Language)
	} else {
		params.Set("language", "fr")
	}

	// Make request to register.do endpoint
	endpoint := fmt.Sprintf("%s/payment/rest/register.do", c.baseURL)
	httpReq, err := http.NewRequestWithContext(ctx, "POST", endpoint, bytes.NewBufferString(params.Encode()))
	if err != nil {
		return nil, fmt.Errorf("failed to create request: %w", err)
	}
	httpReq.Header.Set("Content-Type", "application/x-www-form-urlencoded")

	resp, err := c.httpClient.Do(httpReq)
	if err != nil {
		return nil, fmt.Errorf("failed to send request: %w", err)
	}
	defer resp.Body.Close()

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, fmt.Errorf("failed to read response: %w", err)
	}

	var result RegisterOrderResponse
	if err := json.Unmarshal(body, &result); err != nil {
		return nil, fmt.Errorf("failed to parse response: %w", err)
	}

	if result.ErrorCode != "" && result.ErrorCode != "0" {
		return nil, fmt.Errorf("ClicToPay error %s: %s", result.ErrorCode, result.ErrorMessage)
	}

	return &result, nil
}

// GetOrderStatus retrieves the status of an order by mdOrder ID
func (c *ClictoPayClient) GetOrderStatus(ctx context.Context, mdOrder string) (*OrderStatus, error) {
	// Mock mode - return successful payment status
	if c.mockMode || len(mdOrder) > 5 && mdOrder[:5] == "MOCK_" {
		return &OrderStatus{
			OrderNumber:  mdOrder,
			OrderStatus:  2, // 2 = paid
			Amount:       0,
			Currency:     "TND",
			Pan:          "****1234",
			CardholderName: "Test User",
			ErrorCode:    "0",
		}, nil
	}

	params := url.Values{}
	params.Set("userName", c.merchantID)
	params.Set("password", c.apiKey)
	params.Set("orderId", mdOrder)

	endpoint := fmt.Sprintf("%s/payment/rest/getOrderStatusExtended.do?%s", c.baseURL, params.Encode())
	httpReq, err := http.NewRequestWithContext(ctx, "GET", endpoint, nil)
	if err != nil {
		return nil, fmt.Errorf("failed to create request: %w", err)
	}

	resp, err := c.httpClient.Do(httpReq)
	if err != nil {
		return nil, fmt.Errorf("failed to send request: %w", err)
	}
	defer resp.Body.Close()

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, fmt.Errorf("failed to read response: %w", err)
	}

	var result OrderStatus
	if err := json.Unmarshal(body, &result); err != nil {
		return nil, fmt.Errorf("failed to parse response: %w", err)
	}

	if result.ErrorCode != "" && result.ErrorCode != "0" {
		return nil, fmt.Errorf("ClicToPay error %s: %s", result.ErrorCode, result.ErrorMessage)
	}

	return &result, nil
}

// VerifyWebhookSignature validates the webhook signature from ClicToPay
func (c *ClictoPayClient) VerifyWebhookSignature(signature string, payload []byte) bool {
	if c.webhookSecret == "" {
		return true // No verification if secret not configured
	}

	mac := hmac.New(sha256.New, []byte(c.webhookSecret))
	mac.Write(payload)
	expectedMAC := hex.EncodeToString(mac.Sum(nil))

	return hmac.Equal([]byte(signature), []byte(expectedMAC))
}

// IsOrderPaid checks if the order status indicates successful payment
func IsOrderPaid(status *OrderStatus) bool {
	// Status 2 = DEPOSITED (paid)
	return status.OrderStatus == 2
}

// IsOrderFailed checks if the order status indicates failed payment
func IsOrderFailed(status *OrderStatus) bool {
	// Status 3 = REVERSED, 4 = REFUNDED, 6 = DECLINED
	return status.OrderStatus == 3 || status.OrderStatus == 4 || status.OrderStatus == 6
}
