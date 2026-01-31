package domain

import (
	"time"
)

type UserRole string

const (
	UserRoleStudent    UserRole = "STUDENT"
	UserRoleInstructor UserRole = "INSTRUCTOR"
	UserRoleAdmin      UserRole = "ADMIN"
)

type UserStatus string

const (
	UserStatusActive    UserStatus = "ACTIVE"
	UserStatusInactive  UserStatus = "INACTIVE"
	UserStatusSuspended UserStatus = "SUSPENDED"
)

type User struct {
	ID                    int64      `db:"id" json:"id"`
	Email                 string     `db:"email" json:"email"`
	PasswordHash          *string    `db:"password_hash" json:"-"`
	FirstName             string     `db:"first_name" json:"firstName"`
	LastName              string     `db:"last_name" json:"lastName"`
	PhoneNumber           *string    `db:"phone_number" json:"phoneNumber,omitempty"`
	ProfilePictureURL     *string    `db:"profile_picture_url" json:"profilePictureUrl,omitempty"`
	Role                  UserRole   `db:"role" json:"role"`
	Status                UserStatus `db:"status" json:"status"`
	EmailVerified         bool       `db:"email_verified" json:"emailVerified"`
	EmailVerifiedAt       *time.Time `db:"email_verified_at" json:"emailVerifiedAt,omitempty"`
	OnboardingCompletedAt *time.Time `db:"onboarding_completed_at" json:"onboardingCompletedAt,omitempty"`
	LastLoginAt           *time.Time `db:"last_login_at" json:"lastLoginAt,omitempty"`
	GoogleID              *string    `db:"google_id" json:"googleId,omitempty"`
	FacebookID            *string    `db:"facebook_id" json:"facebookId,omitempty"`
	CreatedAt             time.Time  `db:"created_at" json:"createdAt"`
	UpdatedAt             time.Time  `db:"updated_at" json:"updatedAt"`
}

// StudentFaculty represents the medical faculty
type StudentFaculty string

const (
	FacultyTunis    StudentFaculty = "FM_TUNIS"
	FacultyMonastir StudentFaculty = "FM_MONASTIR"
	FacultySousse   StudentFaculty = "FM_SOUSSE"
	FacultySfax     StudentFaculty = "FM_SFAX"
)

// StudentStatusType represents the current status of the student
type StudentStatusType string

const (
	StudentStatusOther      StudentStatusType = "OTHER"
	StudentStatusResident   StudentStatusType = "RESIDENT"
	StudentStatusDoctor     StudentStatusType = "DOCTOR"
	StudentStatusExtern     StudentStatusType = "EXTERN"
	StudentStatusGeneralist StudentStatusType = "GENERALIST"
	StudentStatusGapYear    StudentStatusType = "GAP_YEAR"
)

type Student struct {
	ID                    int64      `db:"id" json:"id"`
	UserID                int64      `db:"user_id" json:"userId"`
	UniversityID          *int64     `db:"university_id" json:"universityId,omitempty"`
	YearOfStudy           *string    `db:"year_of_study" json:"yearOfStudy,omitempty"`
	ClassLevel            *string    `db:"class_level" json:"classLevel,omitempty"`
	Faculty               *string    `db:"faculty" json:"faculty,omitempty"`
	StudentStatus         *string    `db:"student_status" json:"studentStatus,omitempty"`
	Promotion             *string    `db:"promotion" json:"promotion,omitempty"`
	Specialty             *string    `db:"specialty" json:"specialty,omitempty"`
	LearningStreak        int        `db:"learning_streak" json:"learningStreak"`
	LastStreakDate        *time.Time `db:"last_streak_date" json:"lastStreakDate,omitempty"`
	TotalStudyTimeMinutes int        `db:"total_study_time_minutes" json:"totalStudyTimeMinutes"`
	LastActivityAt        *time.Time `db:"last_activity_at" json:"lastActivityAt,omitempty"`
	CreatedAt             time.Time  `db:"created_at" json:"createdAt"`
}

// AccountInfo represents account information for the profile page
type AccountInfo struct {
	CreatedAt         time.Time         `json:"createdAt"`
	LastLoginAt       *time.Time        `json:"lastLoginAt,omitempty"`
	EmailVerified     bool              `json:"emailVerified"`
	ConnectedAccounts []*ConnectedAccount `json:"connectedAccounts"`
}

// ConnectedAccount represents a linked social account
type ConnectedAccount struct {
	Provider    string    `json:"provider"`
	Email       *string   `json:"email,omitempty"`
	ConnectedAt time.Time `json:"connectedAt"`
}

type University struct {
	ID        int64     `db:"id" json:"id"`
	Name      string    `db:"name" json:"name"`
	Code      string    `db:"code" json:"code"`
	City      *string   `db:"city" json:"city,omitempty"`
	Country   string    `db:"country" json:"country"`
	CreatedAt time.Time `db:"created_at" json:"createdAt"`
}

type SocialAccount struct {
	ID             int64     `db:"id" json:"id"`
	UserID         int64     `db:"user_id" json:"userId"`
	Provider       string    `db:"provider" json:"provider"`
	ProviderUserID string    `db:"provider_user_id" json:"providerUserId"`
	Email          *string   `db:"email" json:"email,omitempty"`
	AccessToken    *string   `db:"access_token" json:"-"`
	RefreshToken   *string   `db:"refresh_token" json:"-"`
	CreatedAt      time.Time `db:"created_at" json:"createdAt"`
}

type RefreshToken struct {
	ID        int64      `db:"id" json:"id"`
	UserID    int64      `db:"user_id" json:"userId"`
	TokenHash string     `db:"token_hash" json:"-"`
	ExpiresAt time.Time  `db:"expires_at" json:"expiresAt"`
	CreatedAt time.Time  `db:"created_at" json:"createdAt"`
	RevokedAt *time.Time `db:"revoked_at" json:"revokedAt,omitempty"`
}

type PasswordReset struct {
	ID        int64      `db:"id" json:"id"`
	UserID    int64      `db:"user_id" json:"userId"`
	TokenHash string     `db:"token_hash" json:"-"`
	ExpiresAt time.Time  `db:"expires_at" json:"expiresAt"`
	UsedAt    *time.Time `db:"used_at" json:"usedAt,omitempty"`
	CreatedAt time.Time  `db:"created_at" json:"createdAt"`
}
