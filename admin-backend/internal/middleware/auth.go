package middleware

import (
	"context"
	"encoding/json"
	"net/http"
	"strings"

	"github.com/neurovers/heal/admin-backend/internal/auth"
)

type contextKey string

const (
	ClaimsKey contextKey = "admin_claims"
)

type AdminAuthMiddleware struct {
	jwtManager *auth.JWTManager
}

func NewAdminAuthMiddleware(jwtManager *auth.JWTManager) *AdminAuthMiddleware {
	return &AdminAuthMiddleware{jwtManager: jwtManager}
}

// RequireAdmin validates JWT token and ensures user has ADMIN role
func (m *AdminAuthMiddleware) RequireAdmin(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		tokenString := extractToken(r)
		if tokenString == "" {
			writeJSONError(w, http.StatusUnauthorized, "missing authorization token")
			return
		}

		claims, err := m.jwtManager.ValidateAdminToken(tokenString)
		if err != nil {
			switch err {
			case auth.ErrExpiredToken:
				writeJSONError(w, http.StatusUnauthorized, "token has expired")
			case auth.ErrNotAdmin:
				writeJSONError(w, http.StatusForbidden, "admin access required")
			default:
				writeJSONError(w, http.StatusUnauthorized, "invalid token")
			}
			return
		}

		ctx := context.WithValue(r.Context(), ClaimsKey, claims)
		next.ServeHTTP(w, r.WithContext(ctx))
	})
}

// GetClaimsFromContext retrieves admin claims from request context
func GetClaimsFromContext(ctx context.Context) (*auth.Claims, bool) {
	claims, ok := ctx.Value(ClaimsKey).(*auth.Claims)
	return claims, ok
}

// GetUserIDFromContext retrieves user ID from request context
func GetUserIDFromContext(ctx context.Context) (int64, bool) {
	claims, ok := GetClaimsFromContext(ctx)
	if !ok {
		return 0, false
	}
	return claims.UserID, true
}

func extractToken(r *http.Request) string {
	authHeader := r.Header.Get("Authorization")
	if authHeader == "" {
		return ""
	}

	parts := strings.Split(authHeader, " ")
	if len(parts) != 2 || strings.ToLower(parts[0]) != "bearer" {
		return ""
	}

	return parts[1]
}

func writeJSONError(w http.ResponseWriter, status int, message string) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(map[string]string{"error": message})
}
