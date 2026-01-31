package rest

import (
	"context"
	"crypto/rand"
	"encoding/base64"
	"encoding/json"
	"fmt"
	"net/http"
	"net/url"
	"strings"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/neurovers/heal/backend/internal/config"
	"github.com/neurovers/heal/backend/internal/service"
)

// AuthHandler handles REST API requests for OAuth authentication
type AuthHandler struct {
	authService *service.AuthService
	config      *config.Config
}

// NewAuthHandler creates a new auth handler
func NewAuthHandler(authService *service.AuthService, cfg *config.Config) *AuthHandler {
	return &AuthHandler{
		authService: authService,
		config:      cfg,
	}
}

// Routes returns the auth routes
func (h *AuthHandler) Routes() chi.Router {
	r := chi.NewRouter()

	// Google OAuth
	r.Get("/google", h.GoogleAuth)
	r.Get("/google/callback", h.GoogleCallback)

	// Facebook OAuth
	r.Get("/facebook", h.FacebookAuth)
	r.Get("/facebook/callback", h.FacebookCallback)

	return r
}

// generateState creates a random state string for OAuth CSRF protection
func generateState() (string, error) {
	b := make([]byte, 32)
	if _, err := rand.Read(b); err != nil {
		return "", err
	}
	return base64.URLEncoding.EncodeToString(b), nil
}

// GoogleAuth handles GET /auth/google - redirects to Google OAuth consent screen
func (h *AuthHandler) GoogleAuth(w http.ResponseWriter, r *http.Request) {
	redirectURI := r.URL.Query().Get("redirect_uri")
	if redirectURI == "" {
		redirectURI = h.config.URLs.Frontend + "/auth/callback"
	}

	// Generate state for CSRF protection
	state, err := generateState()
	if err != nil {
		http.Error(w, "Failed to generate state", http.StatusInternalServerError)
		return
	}

	// Store state and redirect_uri in a cookie for validation in callback
	stateData := fmt.Sprintf("%s|%s", state, redirectURI)
	http.SetCookie(w, &http.Cookie{
		Name:     "oauth_state",
		Value:    base64.URLEncoding.EncodeToString([]byte(stateData)),
		Path:     "/",
		MaxAge:   600, // 10 minutes
		HttpOnly: true,
		SameSite: http.SameSiteLaxMode,
		Secure:   h.config.IsProduction(),
	})

	// Build Google OAuth URL
	callbackURL := h.config.URLs.Backend + "/auth/google/callback"
	params := url.Values{
		"client_id":     {h.config.OAuth.GoogleClientID},
		"redirect_uri":  {callbackURL},
		"response_type": {"code"},
		"scope":         {"openid email profile"},
		"state":         {state},
		"access_type":   {"offline"},
		"prompt":        {"consent"},
	}

	authURL := "https://accounts.google.com/o/oauth2/v2/auth?" + params.Encode()
	http.Redirect(w, r, authURL, http.StatusTemporaryRedirect)
}

// GoogleCallback handles GET /auth/google/callback - processes OAuth callback
func (h *AuthHandler) GoogleCallback(w http.ResponseWriter, r *http.Request) {
	// Check for errors from Google
	if errMsg := r.URL.Query().Get("error"); errMsg != "" {
		h.redirectWithError(w, r, "Google login was cancelled or failed: "+errMsg)
		return
	}

	code := r.URL.Query().Get("code")
	state := r.URL.Query().Get("state")

	if code == "" || state == "" {
		h.redirectWithError(w, r, "Invalid callback parameters")
		return
	}

	// Validate state from cookie
	stateCookie, err := r.Cookie("oauth_state")
	if err != nil {
		h.redirectWithError(w, r, "Invalid state - please try again")
		return
	}

	stateDataBytes, err := base64.URLEncoding.DecodeString(stateCookie.Value)
	if err != nil {
		h.redirectWithError(w, r, "Invalid state data")
		return
	}

	stateParts := strings.SplitN(string(stateDataBytes), "|", 2)
	if len(stateParts) != 2 || stateParts[0] != state {
		h.redirectWithError(w, r, "State mismatch - possible CSRF attack")
		return
	}

	redirectURI := stateParts[1]

	// Clear the state cookie
	http.SetCookie(w, &http.Cookie{
		Name:     "oauth_state",
		Value:    "",
		Path:     "/",
		MaxAge:   -1,
		HttpOnly: true,
	})

	// Exchange code for tokens
	callbackURL := h.config.URLs.Backend + "/auth/google/callback"
	tokenResp, err := h.exchangeGoogleCode(r.Context(), code, callbackURL)
	if err != nil {
		h.redirectWithError(w, r, "Failed to exchange code: "+err.Error())
		return
	}

	// Use the ID token to authenticate with our backend
	authPayload, err := h.authService.GoogleLogin(r.Context(), tokenResp.IDToken)
	if err != nil {
		h.redirectWithError(w, r, "Failed to authenticate: "+err.Error())
		return
	}

	// Redirect back to frontend with tokens
	h.redirectWithTokens(w, r, redirectURI, authPayload)
}

// FacebookAuth handles GET /auth/facebook - redirects to Facebook OAuth consent screen
func (h *AuthHandler) FacebookAuth(w http.ResponseWriter, r *http.Request) {
	redirectURI := r.URL.Query().Get("redirect_uri")
	if redirectURI == "" {
		redirectURI = h.config.URLs.Frontend + "/auth/callback"
	}

	// Generate state for CSRF protection
	state, err := generateState()
	if err != nil {
		http.Error(w, "Failed to generate state", http.StatusInternalServerError)
		return
	}

	// Store state and redirect_uri in a cookie
	stateData := fmt.Sprintf("%s|%s", state, redirectURI)
	http.SetCookie(w, &http.Cookie{
		Name:     "oauth_state",
		Value:    base64.URLEncoding.EncodeToString([]byte(stateData)),
		Path:     "/",
		MaxAge:   600,
		HttpOnly: true,
		SameSite: http.SameSiteLaxMode,
		Secure:   h.config.IsProduction(),
	})

	// Build Facebook OAuth URL
	callbackURL := h.config.URLs.Backend + "/auth/facebook/callback"
	params := url.Values{
		"client_id":    {h.config.OAuth.FacebookAppID},
		"redirect_uri": {callbackURL},
		"state":        {state},
		"scope":        {"email,public_profile"},
	}

	authURL := "https://www.facebook.com/v18.0/dialog/oauth?" + params.Encode()
	http.Redirect(w, r, authURL, http.StatusTemporaryRedirect)
}

// FacebookCallback handles GET /auth/facebook/callback - processes OAuth callback
func (h *AuthHandler) FacebookCallback(w http.ResponseWriter, r *http.Request) {
	// Check for errors from Facebook
	if errMsg := r.URL.Query().Get("error"); errMsg != "" {
		h.redirectWithError(w, r, "Facebook login was cancelled or failed: "+errMsg)
		return
	}

	code := r.URL.Query().Get("code")
	state := r.URL.Query().Get("state")

	if code == "" || state == "" {
		h.redirectWithError(w, r, "Invalid callback parameters")
		return
	}

	// Validate state from cookie
	stateCookie, err := r.Cookie("oauth_state")
	if err != nil {
		h.redirectWithError(w, r, "Invalid state - please try again")
		return
	}

	stateDataBytes, err := base64.URLEncoding.DecodeString(stateCookie.Value)
	if err != nil {
		h.redirectWithError(w, r, "Invalid state data")
		return
	}

	stateParts := strings.SplitN(string(stateDataBytes), "|", 2)
	if len(stateParts) != 2 || stateParts[0] != state {
		h.redirectWithError(w, r, "State mismatch - possible CSRF attack")
		return
	}

	redirectURI := stateParts[1]

	// Clear the state cookie
	http.SetCookie(w, &http.Cookie{
		Name:     "oauth_state",
		Value:    "",
		Path:     "/",
		MaxAge:   -1,
		HttpOnly: true,
	})

	// Exchange code for access token
	callbackURL := h.config.URLs.Backend + "/auth/facebook/callback"
	accessToken, err := h.exchangeFacebookCode(r.Context(), code, callbackURL)
	if err != nil {
		h.redirectWithError(w, r, "Failed to exchange code: "+err.Error())
		return
	}

	// Use the access token to authenticate with our backend
	authPayload, err := h.authService.FacebookLogin(r.Context(), accessToken)
	if err != nil {
		h.redirectWithError(w, r, "Failed to authenticate: "+err.Error())
		return
	}

	// Redirect back to frontend with tokens
	h.redirectWithTokens(w, r, redirectURI, authPayload)
}

// GoogleTokenResponse represents the response from Google's token endpoint
type GoogleTokenResponse struct {
	AccessToken  string `json:"access_token"`
	IDToken      string `json:"id_token"`
	RefreshToken string `json:"refresh_token"`
	ExpiresIn    int    `json:"expires_in"`
	TokenType    string `json:"token_type"`
	Scope        string `json:"scope"`
}

// exchangeGoogleCode exchanges an authorization code for tokens
func (h *AuthHandler) exchangeGoogleCode(ctx context.Context, code, redirectURI string) (*GoogleTokenResponse, error) {
	data := url.Values{
		"code":          {code},
		"client_id":     {h.config.OAuth.GoogleClientID},
		"client_secret": {h.config.OAuth.GoogleClientSecret},
		"redirect_uri":  {redirectURI},
		"grant_type":    {"authorization_code"},
	}

	req, err := http.NewRequestWithContext(ctx, "POST", "https://oauth2.googleapis.com/token", strings.NewReader(data.Encode()))
	if err != nil {
		return nil, err
	}
	req.Header.Set("Content-Type", "application/x-www-form-urlencoded")

	client := &http.Client{Timeout: 10 * time.Second}
	resp, err := client.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("token exchange failed with status: %d", resp.StatusCode)
	}

	var tokenResp GoogleTokenResponse
	if err := json.NewDecoder(resp.Body).Decode(&tokenResp); err != nil {
		return nil, err
	}

	return &tokenResp, nil
}

// FacebookTokenResponse represents the response from Facebook's token endpoint
type FacebookTokenResponse struct {
	AccessToken string `json:"access_token"`
	TokenType   string `json:"token_type"`
	ExpiresIn   int    `json:"expires_in"`
}

// exchangeFacebookCode exchanges an authorization code for an access token
func (h *AuthHandler) exchangeFacebookCode(ctx context.Context, code, redirectURI string) (string, error) {
	params := url.Values{
		"code":          {code},
		"client_id":     {h.config.OAuth.FacebookAppID},
		"client_secret": {h.config.OAuth.FacebookAppSecret},
		"redirect_uri":  {redirectURI},
	}

	tokenURL := "https://graph.facebook.com/v18.0/oauth/access_token?" + params.Encode()

	req, err := http.NewRequestWithContext(ctx, "GET", tokenURL, nil)
	if err != nil {
		return "", err
	}

	client := &http.Client{Timeout: 10 * time.Second}
	resp, err := client.Do(req)
	if err != nil {
		return "", err
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return "", fmt.Errorf("token exchange failed with status: %d", resp.StatusCode)
	}

	var tokenResp FacebookTokenResponse
	if err := json.NewDecoder(resp.Body).Decode(&tokenResp); err != nil {
		return "", err
	}

	return tokenResp.AccessToken, nil
}

// redirectWithTokens redirects to the frontend with auth tokens
func (h *AuthHandler) redirectWithTokens(w http.ResponseWriter, r *http.Request, redirectURI string, payload *service.AuthPayload) {
	// Parse the redirect URI to add tokens as query params
	u, err := url.Parse(redirectURI)
	if err != nil {
		// Fallback to default
		u, _ = url.Parse(h.config.URLs.Frontend + "/auth/callback")
	}

	q := u.Query()
	q.Set("access_token", payload.AccessToken)
	q.Set("refresh_token", payload.RefreshToken)
	q.Set("expires_at", payload.ExpiresAt.Format(time.RFC3339))
	u.RawQuery = q.Encode()

	http.Redirect(w, r, u.String(), http.StatusTemporaryRedirect)
}

// redirectWithError redirects to the frontend with an error message
func (h *AuthHandler) redirectWithError(w http.ResponseWriter, r *http.Request, errorMsg string) {
	// Try to get the redirect URI from the state cookie
	redirectURI := h.config.URLs.Frontend + "/auth/callback"

	if stateCookie, err := r.Cookie("oauth_state"); err == nil {
		if stateDataBytes, err := base64.URLEncoding.DecodeString(stateCookie.Value); err == nil {
			if parts := strings.SplitN(string(stateDataBytes), "|", 2); len(parts) == 2 {
				redirectURI = parts[1]
			}
		}
	}

	// Clear the state cookie
	http.SetCookie(w, &http.Cookie{
		Name:     "oauth_state",
		Value:    "",
		Path:     "/",
		MaxAge:   -1,
		HttpOnly: true,
	})

	u, err := url.Parse(redirectURI)
	if err != nil {
		u, _ = url.Parse(h.config.URLs.Frontend + "/auth/callback")
	}

	q := u.Query()
	q.Set("error", errorMsg)
	u.RawQuery = q.Encode()

	http.Redirect(w, r, u.String(), http.StatusTemporaryRedirect)
}
