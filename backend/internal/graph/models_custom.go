package graph

// Security Types - Manual additions until gqlgen regeneration

// SecurityStatus contains the user's security configuration status
type SecurityStatus struct {
	HasPassword       bool     `json:"hasPassword"`
	HasSocialAccounts bool     `json:"hasSocialAccounts"`
	SocialProviders   []string `json:"socialProviders"`
	TwoFactorEnabled  bool     `json:"twoFactorEnabled"`
}

// TOTPSetupResponse contains the data needed to set up TOTP
type TOTPSetupResponse struct {
	Secret    string `json:"secret"`
	QrCodeURL string `json:"qrCodeUrl"`
}

// ResetAccountResult contains the result of an account reset operation
type ResetAccountResult struct {
	Success       bool     `json:"success"`
	TablesCleared []string `json:"tablesCleared"`
}

// SetPasswordInput is the input for setting a new password
type SetPasswordInput struct {
	NewPassword     string `json:"newPassword"`
	ConfirmPassword string `json:"confirmPassword"`
}

// EnableTwoFactorInput is the input for enabling 2FA
type EnableTwoFactorInput struct {
	Code string `json:"code"`
}

// DisableTwoFactorInput is the input for disabling 2FA
type DisableTwoFactorInput struct {
	Code *string `json:"code,omitempty"`
}

// ResetAccountInput is the input for resetting account progress
type ResetAccountInput struct {
	ConfirmationEmail string `json:"confirmationEmail"`
}

