package config

import (
	"os"
	"strconv"
	"time"
)

type Config struct {
	App      AppConfig
	Database DatabaseConfig
	Redis    RedisConfig
	JWT      JWTConfig
	Email    EmailConfig
	OAuth    OAuthConfig
	Payment  PaymentConfig
	URLs     URLConfig
	GCP      GCPConfig
	AI       AIConfig
}

type AIConfig struct {
	Gemini GeminiConfig
}

type GeminiConfig struct {
	APIKey  string
	Model   string
	BaseURL string
}

type AppConfig struct {
	Env         string
	Port        string
	Secret      string
	FrontendURL string
}

type DatabaseConfig struct {
	Host     string
	Port     string
	User     string
	Password string
	Name     string
	SSLMode  string
}

type RedisConfig struct {
	URL string
}

type JWTConfig struct {
	AccessSecret  string
	RefreshSecret string
	AccessExpiry  time.Duration
	RefreshExpiry time.Duration
}

type EmailConfig struct {
	SESRegion         string
	AWSAccessKeyID    string
	AWSSecretAccessKey string
	FromEmail         string
	FromName          string
}

type OAuthConfig struct {
	GoogleClientID     string
	GoogleClientSecret string
	FacebookAppID      string
	FacebookAppSecret  string
}

type PaymentConfig struct {
	ClictoPay ClictoPayConfig
	Konnect   KonnectConfig
	Flousi    FlousiConfig
}

type ClictoPayConfig struct {
	APIKey        string
	MerchantID    string
	BaseURL       string
	WebhookSecret string
}

type KonnectConfig struct {
	APIKey   string
	WalletID string
	BaseURL  string
}

type FlousiConfig struct {
	APIKey   string
	AppToken string
	BaseURL  string
}

type URLConfig struct {
	Frontend       string
	Backend        string
	PaymentSuccess string
	PaymentFailure string
}

type GCPConfig struct {
	ProjectID string
	Region    string
}

func Load() *Config {
	return &Config{
		App: AppConfig{
			Env:         getEnv("APP_ENV", "development"),
			Port:        getEnv("APP_PORT", "8080"),
			Secret:      getEnv("APP_SECRET", "change-me-in-production"),
			FrontendURL: getEnv("FRONTEND_URL", "http://localhost:3000"),
		},
		Database: DatabaseConfig{
			Host:     getEnv("DB_HOST", "localhost"),
			Port:     getEnv("DB_PORT", "5432"),
			User:     getEnv("DB_USER", "heal"),
			Password: getEnv("DB_PASSWORD", "heal"),
			Name:     getEnv("DB_NAME", "healapp"),
			SSLMode:  getEnv("DB_SSL_MODE", "disable"),
		},
		Redis: RedisConfig{
			URL: getEnv("REDIS_URL", "redis://localhost:6379"),
		},
		JWT: JWTConfig{
			AccessSecret:  getEnv("JWT_ACCESS_SECRET", "access-secret-change-me"),
			RefreshSecret: getEnv("JWT_REFRESH_SECRET", "refresh-secret-change-me"),
			AccessExpiry:  parseDuration(getEnv("JWT_ACCESS_EXPIRY", "15m")),
			RefreshExpiry: parseDuration(getEnv("JWT_REFRESH_EXPIRY", "168h")), // 7 days
		},
		Email: EmailConfig{
			SESRegion:         getEnv("AWS_SES_REGION", "eu-west-1"),
			AWSAccessKeyID:    getEnv("AWS_ACCESS_KEY_ID", ""),
			AWSSecretAccessKey: getEnv("AWS_SECRET_ACCESS_KEY", ""),
			FromEmail:         getEnv("SES_FROM_EMAIL", "noreply@heal.tn"),
			FromName:          getEnv("SES_FROM_NAME", "Heal Platform"),
		},
		OAuth: OAuthConfig{
			GoogleClientID:     getEnv("GOOGLE_CLIENT_ID", ""),
			GoogleClientSecret: getEnv("GOOGLE_CLIENT_SECRET", ""),
			FacebookAppID:      getEnv("FACEBOOK_APP_ID", ""),
			FacebookAppSecret:  getEnv("FACEBOOK_APP_SECRET", ""),
		},
		Payment: PaymentConfig{
			ClictoPay: ClictoPayConfig{
				APIKey:        getEnv("CLICTOPAY_API_KEY", ""),
				MerchantID:    getEnv("CLICTOPAY_MERCHANT_ID", ""),
				BaseURL:       getEnv("CLICTOPAY_BASE_URL", "https://api.clictopay.com"),
				WebhookSecret: getEnv("CLICTOPAY_WEBHOOK_SECRET", ""),
			},
			Konnect: KonnectConfig{
				APIKey:   getEnv("KONNECT_API_KEY", ""),
				WalletID: getEnv("KONNECT_WALLET_ID", ""),
				BaseURL:  getEnv("KONNECT_BASE_URL", "https://api.konnect.network/api/v2"),
			},
			Flousi: FlousiConfig{
				APIKey:   getEnv("FLOUSI_API_KEY", ""),
				AppToken: getEnv("FLOUSI_APP_TOKEN", ""),
				BaseURL:  getEnv("FLOUSI_BASE_URL", "https://developers.flouci.com/api"),
			},
		},
		URLs: URLConfig{
			Frontend:       getEnv("FRONTEND_URL", "http://localhost:3000"),
			Backend:        getEnv("BACKEND_URL", "http://localhost:8080"),
			PaymentSuccess: getEnv("PAYMENT_SUCCESS_URL", "http://localhost:3000/payment/success"),
			PaymentFailure: getEnv("PAYMENT_FAILURE_URL", "http://localhost:3000/payment/failure"),
		},
		GCP: GCPConfig{
			ProjectID: getEnv("GCP_PROJECT_ID", ""),
			Region:    getEnv("GCP_REGION", "europe-west1"),
		},
		AI: AIConfig{
			Gemini: GeminiConfig{
				APIKey:  getEnv("GEMINI_API_KEY", "PLACEHOLDER"),
				Model:   getEnv("GEMINI_MODEL", "gemini-1.5-flash"),
				BaseURL: getEnv("GEMINI_BASE_URL", "https://generativelanguage.googleapis.com/v1beta"),
			},
		},
	}
}

func (c *Config) DatabaseDSN() string {
	return "host=" + c.Database.Host +
		" port=" + c.Database.Port +
		" user=" + c.Database.User +
		" password=" + c.Database.Password +
		" dbname=" + c.Database.Name +
		" sslmode=" + c.Database.SSLMode
}

func (c *Config) IsDevelopment() bool {
	return c.App.Env == "development"
}

func (c *Config) IsProduction() bool {
	return c.App.Env == "production"
}

func getEnv(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return defaultValue
}

func getEnvInt(key string, defaultValue int) int {
	if value := os.Getenv(key); value != "" {
		if intValue, err := strconv.Atoi(value); err == nil {
			return intValue
		}
	}
	return defaultValue
}

func parseDuration(s string) time.Duration {
	d, err := time.ParseDuration(s)
	if err != nil {
		return 15 * time.Minute
	}
	return d
}
