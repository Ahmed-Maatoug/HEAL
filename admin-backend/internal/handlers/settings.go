package handlers

import (
	"encoding/json"
	"net/http"

	"github.com/neurovers/heal/admin-backend/internal/domain"
)

type SettingsHandler struct{}

func NewSettingsHandler() *SettingsHandler {
	return &SettingsHandler{}
}

func (h *SettingsHandler) GetSystemSettings(w http.ResponseWriter, r *http.Request) {
	settings := domain.SystemSettings{
		SiteName:           "HEAL Admin",
		SiteNameFr:         "HEAL Admin",
		PrimaryColor:       "#2196f3",
		SecondaryColor:     "#f50057",
		MaintenanceMode:    false,
		DefaultLanguage:    "en",
		SupportEmail:       "support@heal.com",
		LogoURL:            "",
		FaviconURL:         "",
		MaintenanceMessage: "",
		SupportPhone:       "",
	}
	WriteSuccess(w, settings)
}

func (h *SettingsHandler) UpdateSystemSettings(w http.ResponseWriter, r *http.Request) {
	var settings domain.SystemSettings
	if err := json.NewDecoder(r.Body).Decode(&settings); err != nil {
		WriteBadRequest(w, "Invalid request body")
		return
	}
	// In a real app, we would save to DB here
	WriteSuccess(w, settings)
}

func (h *SettingsHandler) GetEmailSettings(w http.ResponseWriter, r *http.Request) {
	settings := domain.EmailSettings{
		SMTPHost:                 "smtp.mailtrap.io",
		SMTPPort:                 587,
		SMTPUser:                 "user",
		SMTPPassword:             "password",
		FromEmail:                "noreply@heal.com",
		FromName:                 "HEAL Platform",
		EnableEmailVerification: true,
	}
	WriteSuccess(w, settings)
}

func (h *SettingsHandler) UpdateEmailSettings(w http.ResponseWriter, r *http.Request) {
	var settings domain.EmailSettings
	if err := json.NewDecoder(r.Body).Decode(&settings); err != nil {
		WriteBadRequest(w, "Invalid request body")
		return
	}
	WriteSuccess(w, settings)
}

func (h *SettingsHandler) GetPaymentSettings(w http.ResponseWriter, r *http.Request) {
	settings := domain.PaymentSettings{
		StripeEnabled:     false,
		StripePublicKey:   "pk_test_...",
		StripeSecretKey:   "sk_test_...",
		ChargilyEnabled:   false,
		ChargilyApiKey:    "",
		ChargilyApiSecret: "",
		DefaultCurrency:   "TND",
	}
	WriteSuccess(w, settings)
}

func (h *SettingsHandler) UpdatePaymentSettings(w http.ResponseWriter, r *http.Request) {
	var settings domain.PaymentSettings
	if err := json.NewDecoder(r.Body).Decode(&settings); err != nil {
		WriteBadRequest(w, "Invalid request body")
		return
	}
	WriteSuccess(w, settings)
}
