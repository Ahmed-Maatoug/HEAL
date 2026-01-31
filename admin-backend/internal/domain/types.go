package domain

import (
	"encoding/json"
	"time"
)

// User Types
type UserRole string
type UserStatus string

const (
	RoleStudent    UserRole = "STUDENT"
	RoleInstructor UserRole = "INSTRUCTOR"
	RoleAdmin      UserRole = "ADMIN"

	StatusActive   UserStatus = "ACTIVE"
	StatusInactive UserStatus = "INACTIVE"
	StatusSuspended UserStatus = "SUSPENDED"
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
	CreatedAt             time.Time  `db:"created_at" json:"createdAt"`
	UpdatedAt             time.Time  `db:"updated_at" json:"updatedAt"`
}

type Student struct {
	ID                    int64      `db:"id" json:"id"`
	UserID                int64      `db:"user_id" json:"userId"`
	UniversityID          *int64     `db:"university_id" json:"universityId,omitempty"`
	YearOfStudy           *string    `db:"year_of_study" json:"yearOfStudy,omitempty"`
	ClassLevel            *string    `db:"class_level" json:"classLevel,omitempty"`
	LearningStreak        int        `db:"learning_streak" json:"learningStreak"`
	LastStreakDate        *time.Time `db:"last_streak_date" json:"lastStreakDate,omitempty"`
	TotalStudyTimeMinutes int        `db:"total_study_time_minutes" json:"totalStudyTimeMinutes"`
	LastActivityAt        *time.Time `db:"last_activity_at" json:"lastActivityAt,omitempty"`
	CreatedAt             time.Time  `db:"created_at" json:"createdAt"`
	User                  *User      `json:"user,omitempty"`
}

type University struct {
	ID      int64  `db:"id" json:"id"`
	Name    string `db:"name" json:"name"`
	Code    string `db:"code" json:"code"`
	City    string `db:"city" json:"city"`
	Country string `db:"country" json:"country"`
}

// Content Types
type ContentStatus string

const (
	ContentStatusActive   ContentStatus = "ACTIVE"
	ContentStatusDraft    ContentStatus = "DRAFT"
	ContentStatusArchived ContentStatus = "ARCHIVED"
)

type Specialty struct {
	ID             int64         `db:"id" json:"id"`
	Code           string        `db:"code" json:"code"`
	Title          string        `db:"title" json:"title"`
	Description    *string       `db:"description" json:"description,omitempty"`
	Price          float64       `db:"price" json:"price"`
	DurationWeeks  *int          `db:"duration_weeks" json:"durationWeeks,omitempty"`
	Level          *string       `db:"level" json:"level,omitempty"`
	TargetAudience *string       `db:"target_audience" json:"targetAudience,omitempty"`
	Status         ContentStatus `db:"status" json:"status"`
	ThumbnailURL   *string       `db:"thumbnail_url" json:"thumbnailUrl,omitempty"`
	CreatedAt      time.Time     `db:"created_at" json:"createdAt"`
	UpdatedAt      time.Time     `db:"updated_at" json:"updatedAt"`
	ModuleCount    int           `json:"moduleCount,omitempty"`
}

type Module struct {
	ID             int64     `db:"id" json:"id"`
	SpecialtyID    int64     `db:"specialty_id" json:"specialtyId"`
	Title          string    `db:"title" json:"title"`
	Description    *string   `db:"description" json:"description,omitempty"`
	Sequence       int       `db:"sequence" json:"sequence"`
	EstimatedHours *float64  `db:"estimated_hours" json:"estimatedHours,omitempty"`
	CreatedAt      time.Time `db:"created_at" json:"createdAt"`
	ChapterCount   int       `json:"chapterCount,omitempty"`
}

type Chapter struct {
	ID             int64     `db:"id" json:"id"`
	ModuleID       int64     `db:"module_id" json:"moduleId"`
	Title          string    `db:"title" json:"title"`
	Description    *string   `db:"description" json:"description,omitempty"`
	Sequence       int       `db:"sequence" json:"sequence"`
	EstimatedHours *float64  `db:"estimated_hours" json:"estimatedHours,omitempty"`
	CreatedAt      time.Time `db:"created_at" json:"createdAt"`
	LessonCount    int       `json:"lessonCount,omitempty"`
}

type MediaType string

const (
	MediaTypePDF         MediaType = "PDF"
	MediaTypeVideo       MediaType = "VIDEO"
	MediaTypeAudio       MediaType = "AUDIO"
	MediaTypeText        MediaType = "TEXT"
	MediaTypeInteractive MediaType = "INTERACTIVE"
)

type Lesson struct {
	ID              int64           `db:"id" json:"id"`
	ChapterID       int64           `db:"chapter_id" json:"chapterId"`
	Title           string          `db:"title" json:"title"`
	Description     *string         `db:"description" json:"description,omitempty"`
	Sequence        int             `db:"sequence" json:"sequence"`
	MediaType       MediaType       `db:"media_type" json:"mediaType"`
	ResourceURL     *string         `db:"resource_url" json:"resourceUrl,omitempty"`
	DurationMinutes *int            `db:"duration_minutes" json:"durationMinutes,omitempty"`
	IsMandatory     bool            `db:"is_mandatory" json:"isMandatory"`
	ContentJSON     json.RawMessage `db:"content_json" json:"contentJson,omitempty"`
	CreatedAt       time.Time       `db:"created_at" json:"createdAt"`
}

// Exam & QCM Types
type ExamType string
type QuestionType string
type Difficulty string

const (
	ExamTypeQuiz              ExamType = "QUIZ"
	ExamTypeModuleExam        ExamType = "MODULE_EXAM"
	ExamTypeChapterExam       ExamType = "CHAPTER_EXAM"
	ExamTypeObjectiveSeries   ExamType = "OBJECTIVE_SERIES"
	ExamTypeCertificationSeries ExamType = "CERTIFICATION_SERIES"
	ExamTypeMockExam          ExamType = "MOCK_EXAM"
	ExamTypeFinalExam         ExamType = "FINAL_EXAM"
	ExamTypePracticeExam      ExamType = "PRACTICE_EXAM"

	QuestionTypeSingleChoice   QuestionType = "SINGLE_CHOICE"
	QuestionTypeMultipleChoice QuestionType = "MULTIPLE_CHOICE"
	QuestionTypeTrueFalse      QuestionType = "TRUE_FALSE"

	DifficultyEasy   Difficulty = "EASY"
	DifficultyMedium Difficulty = "MEDIUM"
	DifficultyHard   Difficulty = "HARD"
)

type Exam struct {
	ID               int64         `db:"id" json:"id"`
	Title            string        `db:"title" json:"title"`
	Description      *string       `db:"description" json:"description,omitempty"`
	SpecialtyID      *int64        `db:"specialty_id" json:"specialtyId,omitempty"`
	ModuleID         *int64        `db:"module_id" json:"moduleId,omitempty"`
	ExamType         ExamType      `db:"exam_type" json:"examType"`
	TimeLimitMinutes *int          `db:"time_limit_minutes" json:"timeLimitMinutes,omitempty"`
	MaxScore         int           `db:"max_score" json:"maxScore"`
	PassingScore     int           `db:"passing_score" json:"passingScore"`
	Status           ContentStatus `db:"status" json:"status"`
	CreatedAt        time.Time     `db:"created_at" json:"createdAt"`
	UpdatedAt        time.Time     `db:"updated_at" json:"updatedAt"`
	QuestionCount    int           `json:"questionCount,omitempty"`
}

type Question struct {
	ID           int64           `db:"id" json:"id"`
	ExamID       int64           `db:"exam_id" json:"examId"`
	QuestionText string          `db:"question_text" json:"questionText"`
	QuestionType QuestionType    `db:"question_type" json:"questionType"`
	Difficulty   Difficulty      `db:"difficulty" json:"difficulty"`
	Points       int             `db:"points" json:"points"`
	Sequence     int             `db:"sequence" json:"sequence"`
	LessonID     *int64          `db:"lesson_id" json:"lessonId,omitempty"`
	Metadata     json.RawMessage `db:"metadata" json:"metadata,omitempty"`
	CreatedAt    time.Time       `db:"created_at" json:"createdAt"`
	Answers      []Answer        `json:"answers,omitempty"`
}

type Answer struct {
	ID              int64   `db:"id" json:"id"`
	QuestionID      int64   `db:"question_id" json:"questionId"`
	AnswerText      string  `db:"answer_text" json:"answerText"`
	IsCorrect       bool    `db:"is_correct" json:"isCorrect"`
	Sequence        int     `db:"sequence" json:"sequence"`
	Explanation     *string `db:"explanation" json:"explanation,omitempty"`
	SourceLessonID  *int64  `db:"source_lesson_id" json:"sourceLessonId,omitempty"`
	SourceChapterID *int64  `db:"source_chapter_id" json:"sourceChapterId,omitempty"`
}

// Certification Types
type CertificationDay struct {
	ID          int64   `db:"id" json:"id"`
	Name        string  `db:"name" json:"name"`
	NameFr      string  `db:"name_fr" json:"nameFr"`
	Description *string `db:"description" json:"description,omitempty"`
	Sequence    int     `db:"sequence" json:"sequence"`
}

type CertificationSpecialty struct {
	ID          int64   `db:"id" json:"id"`
	DayID       int64   `db:"day_id" json:"dayId"`
	Name        string  `db:"name" json:"name"`
	Slug        string  `db:"slug" json:"slug"`
	Description *string `db:"description" json:"description,omitempty"`
	IconURL     *string `db:"icon_url" json:"iconUrl,omitempty"`
	Sequence    int     `db:"sequence" json:"sequence"`
	IsActive    bool    `db:"is_active" json:"isActive"`
}

type CertificationSeries struct {
	ID                       int64      `db:"id" json:"id"`
	CertificationSpecialtyID int64      `db:"certification_specialty_id" json:"certificationSpecialtyId"`
	ExamID                   int64      `db:"exam_id" json:"examId"`
	Name                     string     `db:"name" json:"name"`
	Slug                     string     `db:"slug" json:"slug"`
	Description              *string    `db:"description" json:"description,omitempty"`
	EstimatedTimeMinutes     *int       `db:"estimated_time_minutes" json:"estimatedTimeMinutes,omitempty"`
	Difficulty               Difficulty `db:"difficulty" json:"difficulty"`
	Sequence                 int        `db:"sequence" json:"sequence"`
	IsActive                 bool       `db:"is_active" json:"isActive"`
}

// Flashcard Types
type FlashcardDeck struct {
	ID          int64     `db:"id" json:"id"`
	StudentID   *int64    `db:"student_id" json:"studentId,omitempty"`
	Name        string    `db:"name" json:"name"`
	Description *string   `db:"description" json:"description,omitempty"`
	IsPublic    bool      `db:"is_public" json:"isPublic"`
	CreatedAt   time.Time `db:"created_at" json:"createdAt"`
	UpdatedAt   time.Time `db:"updated_at" json:"updatedAt"`
	CardCount   int       `json:"cardCount,omitempty"`
}

type Flashcard struct {
	ID            int64     `db:"id" json:"id"`
	DeckID        int64     `db:"deck_id" json:"deckId"`
	Front         string    `db:"front" json:"front"`
	Back          string    `db:"back" json:"back"`
	QuestionID    *int64    `db:"question_id" json:"questionId,omitempty"`
	LessonID      *int64    `db:"lesson_id" json:"lessonId,omitempty"`
	Tags          []string  `db:"tags" json:"tags,omitempty"`
	CreatedAt     time.Time `db:"created_at" json:"createdAt"`
	UpdatedAt     time.Time `db:"updated_at" json:"updatedAt"`
}

// Notification Types
type NotificationType string
type NotificationCategory string

const (
	NotificationTypeInfo    NotificationType = "INFO"
	NotificationTypeWarning NotificationType = "WARNING"
	NotificationTypeError   NotificationType = "ERROR"
	NotificationTypeSystem  NotificationType = "SYSTEM_ANNOUNCEMENT"

	NotificationCategoryOnboarding  NotificationCategory = "ONBOARDING"
	NotificationCategorySecurity    NotificationCategory = "SECURITY"
	NotificationCategoryAchievement NotificationCategory = "ACHIEVEMENT"
	NotificationCategoryBilling     NotificationCategory = "BILLING"
	NotificationCategorySystem      NotificationCategory = "SYSTEM"
)

type Notification struct {
	ID        int64                `db:"id" json:"id"`
	UserID    int64                `db:"user_id" json:"userId"`
	Title     string               `db:"title" json:"title"`
	Message   string               `db:"message" json:"message"`
	Type      NotificationType     `db:"type" json:"type"`
	IsRead    bool                 `db:"is_read" json:"isRead"`
	Priority  string               `db:"priority" json:"priority"`
	ActionURL *string              `db:"action_url" json:"actionUrl,omitempty"`
	Metadata  *string              `db:"metadata" json:"metadata,omitempty"`
	SentAt    time.Time            `db:"sent_at" json:"sentAt"`
	Category  NotificationCategory `db:"category" json:"category,omitempty"`
}

// Dashboard Stats
type DashboardStats struct {
	TotalUsers       int64 `json:"totalUsers"`
	TotalStudents    int64 `json:"totalStudents"`
	TotalAdmins      int64 `json:"totalAdmins"`
	TotalSpecialties int64 `json:"totalSpecialties"`
	TotalModules     int64 `json:"totalModules"`
	TotalLessons     int64 `json:"totalLessons"`
	TotalExams       int64 `json:"totalExams"`
	TotalQuestions   int64 `json:"totalQuestions"`
	ActiveUsers7Days int64 `json:"activeUsers7Days"`
}

// Pagination
type PaginationParams struct {
	Page     int `json:"page"`
	PageSize int `json:"pageSize"`
}

type PaginatedResult[T any] struct {
	Items      []T   `json:"items"`
	TotalCount int64 `json:"totalCount"`
	Page       int   `json:"page"`
	PageSize   int   `json:"pageSize"`
	TotalPages int   `json:"totalPages"`
}

func NewPaginationParams(page, pageSize int) PaginationParams {
	if page < 1 {
		page = 1
	}
	if pageSize < 1 {
		pageSize = 20
	}
	if pageSize > 100 {
		pageSize = 100
	}
	return PaginationParams{Page: page, PageSize: pageSize}
}

func (p PaginationParams) Offset() int {
	return (p.Page - 1) * p.PageSize
}

// Subscription Types
type SubscriptionStatus string
type PaymentStatus string
type PaymentGateway string
type DiscountType string

const (
	SubscriptionStatusActive    SubscriptionStatus = "ACTIVE"
	SubscriptionStatusExpired   SubscriptionStatus = "EXPIRED"
	SubscriptionStatusCancelled SubscriptionStatus = "CANCELLED"
	SubscriptionStatusPending   SubscriptionStatus = "PENDING"

	PaymentStatusPending   PaymentStatus = "PENDING"
	PaymentStatusCompleted PaymentStatus = "COMPLETED"
	PaymentStatusFailed    PaymentStatus = "FAILED"
	PaymentStatusRefunded  PaymentStatus = "REFUNDED"

	PaymentGatewayClictopay PaymentGateway = "CLICTOPAY"
	PaymentGatewayKonnect   PaymentGateway = "KONNECT"
	PaymentGatewayFlousi    PaymentGateway = "FLOUSI"

	DiscountTypePercentage DiscountType = "PERCENTAGE"
	DiscountTypeFixed      DiscountType = "FIXED"
)

type SubscriptionPlan struct {
	ID              int64           `db:"id" json:"id"`
	Code            string          `db:"code" json:"code"`
	Name            string          `db:"name" json:"name"`
	Description     *string         `db:"description" json:"description,omitempty"`
	PriceTND        float64         `db:"price_tnd" json:"priceTnd"`
	DurationDays    int             `db:"duration_days" json:"durationDays"`
	Features        json.RawMessage `db:"features" json:"features"`
	IsActive        bool            `db:"is_active" json:"isActive"`
	CreatedAt       time.Time       `db:"created_at" json:"createdAt"`
	SubscriberCount int64           `json:"subscriberCount,omitempty"`
}

type CreatePlanInput struct {
	Code         string   `json:"code"`
	Name         string   `json:"name"`
	Description  *string  `json:"description,omitempty"`
	PriceTND     float64  `json:"priceTnd"`
	DurationDays int      `json:"durationDays"`
	Features     []string `json:"features"`
}

type UpdatePlanInput struct {
	Name         string   `json:"name"`
	Description  *string  `json:"description,omitempty"`
	PriceTND     float64  `json:"priceTnd"`
	DurationDays int      `json:"durationDays"`
	Features     []string `json:"features"`
	IsActive     bool     `json:"isActive"`
}

type Subscription struct {
	ID        int64              `db:"id" json:"id"`
	StudentID int64              `db:"student_id" json:"studentId"`
	PlanID    int64              `db:"plan_id" json:"planId"`
	Status    SubscriptionStatus `db:"status" json:"status"`
	StartedAt *time.Time         `db:"started_at" json:"startedAt,omitempty"`
	ExpiresAt *time.Time         `db:"expires_at" json:"expiresAt,omitempty"`
	AutoRenew bool               `db:"auto_renew" json:"autoRenew"`
	CreatedAt time.Time          `db:"created_at" json:"createdAt"`
	PlanName  string             `json:"planName,omitempty"`
	UserEmail string             `json:"userEmail,omitempty"`
	UserName  string             `json:"userName,omitempty"`
}

type Payment struct {
	ID                   int64           `db:"id" json:"id"`
	StudentID            int64           `db:"student_id" json:"studentId"`
	SubscriptionID       *int64          `db:"subscription_id" json:"subscriptionId,omitempty"`
	Gateway              PaymentGateway  `db:"gateway" json:"gateway"`
	GatewayTransactionID *string         `db:"gateway_transaction_id" json:"gatewayTransactionId,omitempty"`
	AmountTND            float64         `db:"amount_tnd" json:"amountTnd"`
	Currency             string          `db:"currency" json:"currency"`
	Status               PaymentStatus   `db:"status" json:"status"`
	PaymentMethod        *string         `db:"payment_method" json:"paymentMethod,omitempty"`
	Metadata             json.RawMessage `db:"metadata" json:"metadata,omitempty"`
	CreatedAt            time.Time       `db:"created_at" json:"createdAt"`
	CompletedAt          *time.Time      `db:"completed_at" json:"completedAt,omitempty"`
	UserEmail            string          `json:"userEmail,omitempty"`
	UserName             string          `json:"userName,omitempty"`
}

type Coupon struct {
	ID            int64        `db:"id" json:"id"`
	Code          string       `db:"code" json:"code"`
	DiscountType  DiscountType `db:"discount_type" json:"discountType"`
	DiscountValue float64      `db:"discount_value" json:"discountValue"`
	MaxUses       *int         `db:"max_uses" json:"maxUses,omitempty"`
	UsedCount     int          `db:"used_count" json:"usedCount"`
	ValidFrom     *time.Time   `db:"valid_from" json:"validFrom,omitempty"`
	ValidUntil    *time.Time   `db:"valid_until" json:"validUntil,omitempty"`
	IsActive      bool         `db:"is_active" json:"isActive"`
	CreatedAt     time.Time    `db:"created_at" json:"createdAt"`
}

type CreateCouponInput struct {
	Code          string     `json:"code"`
	DiscountType  string     `json:"discountType"`
	DiscountValue float64    `json:"discountValue"`
	MaxUses       *int       `json:"maxUses,omitempty"`
	ValidFrom     *time.Time `json:"validFrom,omitempty"`
	ValidUntil    *time.Time `json:"validUntil,omitempty"`
}

type UpdateCouponInput struct {
	Code          string     `json:"code"`
	DiscountType  string     `json:"discountType"`
	DiscountValue float64    `json:"discountValue"`
	MaxUses       *int       `json:"maxUses,omitempty"`
	ValidFrom     *time.Time `json:"validFrom,omitempty"`
	ValidUntil    *time.Time `json:"validUntil,omitempty"`
	IsActive      bool       `json:"isActive"`
}

// Gamification Types
type StarSourceType string
type BadgeType string
type LeaderboardPeriod string

const (
	StarSourceQCMCorrect     StarSourceType = "QCM_CORRECT"
	StarSourceCourseComplete StarSourceType = "COURSE_COMPLETE"
	StarSourceSeriesComplete StarSourceType = "SERIES_COMPLETE"
	StarSourceExamPercentile StarSourceType = "EXAM_PERCENTILE"
	StarSourceStreakBonus    StarSourceType = "STREAK_BONUS"
	StarSourceBadgeBonus     StarSourceType = "BADGE_BONUS"

	BadgeTypeDailyGrinder    BadgeType = "DAILY_GRINDER"
	BadgeTypeWeekWarrior     BadgeType = "WEEK_WARRIOR"
	BadgeTypeTitanOfMedicine BadgeType = "TITAN_OF_MEDICINE"

	LeaderboardPeriodDaily   LeaderboardPeriod = "daily"
	LeaderboardPeriodWeekly  LeaderboardPeriod = "weekly"
	LeaderboardPeriodMonthly LeaderboardPeriod = "monthly"
	LeaderboardPeriodAllTime LeaderboardPeriod = "all_time"
)

type StarTransaction struct {
	ID         int64           `db:"id" json:"id"`
	UserID     int64           `db:"user_id" json:"userId"`
	Amount     int             `db:"amount" json:"amount"`
	SourceType StarSourceType  `db:"source_type" json:"sourceType"`
	SourceID   *int64          `db:"source_id" json:"sourceId,omitempty"`
	Metadata   json.RawMessage `db:"metadata" json:"metadata,omitempty"`
	CreatedAt  time.Time       `db:"created_at" json:"createdAt"`
	UserEmail  string          `json:"userEmail,omitempty"`
	UserName   string          `json:"userName,omitempty"`
}

type LeaderboardEntry struct {
	ID         int64             `db:"id" json:"id"`
	PeriodType LeaderboardPeriod `db:"period_type" json:"periodType"`
	PeriodKey  string            `db:"period_key" json:"periodKey"`
	UserID     int64             `db:"user_id" json:"userId"`
	TotalStars int64             `db:"total_stars" json:"totalStars"`
	Rank       int               `db:"rank" json:"rank"`
	UpdatedAt  time.Time         `db:"updated_at" json:"updatedAt"`
	UserEmail  string            `json:"userEmail,omitempty"`
	UserName   string            `json:"userName,omitempty"`
}

type UserBadge struct {
	ID           int64     `db:"id" json:"id"`
	UserID       int64     `db:"user_id" json:"userId"`
	BadgeType    BadgeType `db:"badge_type" json:"badgeType"`
	PeriodStart  time.Time `db:"period_start" json:"periodStart"`
	RankPosition int       `db:"rank_position" json:"rankPosition"`
	StarsEarned  int64     `db:"stars_earned" json:"starsEarned"`
	AwardedAt    time.Time `db:"awarded_at" json:"awardedAt"`
	UserEmail    string    `json:"userEmail,omitempty"`
	UserName     string    `json:"userName,omitempty"`
}

// Study Planner Types
type TaskType string

const (
	TaskTypeTutorial         TaskType = "TUTORIAL"
	TaskTypeReviewFlashcards TaskType = "REVIEW_FLASHCARDS"
	TaskTypePracticeQuestions TaskType = "PRACTICE_QUESTIONS"
	TaskTypeMockExam         TaskType = "MOCK_EXAM"
	TaskTypeRevision         TaskType = "REVISION"
)

type StudyPlan struct {
	ID        int64      `db:"id" json:"id"`
	StudentID *int64     `db:"student_id" json:"studentId,omitempty"`
	Name      string     `db:"name" json:"name"`
	ExamDate  *time.Time `db:"exam_date" json:"examDate,omitempty"`
	CreatedAt time.Time  `db:"created_at" json:"createdAt"`
	UpdatedAt time.Time  `db:"updated_at" json:"updatedAt"`
	TaskCount int        `json:"taskCount,omitempty"`
	UserEmail string     `json:"userEmail,omitempty"`
	UserName  string     `json:"userName,omitempty"`
}

type StudyTask struct {
	ID               int64      `db:"id" json:"id"`
	PlanID           int64      `db:"plan_id" json:"planId"`
	Title            string     `db:"title" json:"title"`
	TaskType         TaskType   `db:"task_type" json:"taskType"`
	LinkedModuleID   *int64     `db:"linked_module_id" json:"linkedModuleId,omitempty"`
	LinkedDeckID     *int64     `db:"linked_deck_id" json:"linkedDeckId,omitempty"`
	LinkedExamID     *int64     `db:"linked_exam_id" json:"linkedExamId,omitempty"`
	DueDate          *time.Time `db:"due_date" json:"dueDate,omitempty"`
	TimeEstimate     *int       `db:"time_estimate_minutes" json:"timeEstimateMinutes,omitempty"`
	Completed        bool       `db:"completed" json:"completed"`
	CompletedAt      *time.Time `db:"completed_at" json:"completedAt,omitempty"`
	CreatedAt        time.Time  `db:"created_at" json:"createdAt"`
}

// Mind Map Types
type OwnerType string

const (
	OwnerTypeAdmin OwnerType = "ADMIN"
	OwnerTypeUser  OwnerType = "USER"
)

type MindMap struct {
	ID                int64           `db:"id" json:"id"`
	DayNumber         int             `db:"day_number" json:"dayNumber"`
	CertificationSlug string          `db:"certification_slug" json:"certificationSlug"`
	ObjectiveSlug     string          `db:"objective_slug" json:"objectiveSlug"`
	Title             string          `db:"title" json:"title"`
	TitleFR           *string         `db:"title_fr" json:"titleFr,omitempty"`
	Description       *string         `db:"description" json:"description,omitempty"`
	TemplateData      json.RawMessage `db:"template_data" json:"templateData"`
	OwnerType         OwnerType       `db:"owner_type" json:"ownerType"`
	OwnerID           *int64          `db:"owner_id" json:"ownerId,omitempty"`
	IsActive          bool            `db:"is_active" json:"isActive"`
	CreatedAt         time.Time       `db:"created_at" json:"createdAt"`
	UpdatedAt         time.Time       `db:"updated_at" json:"updatedAt"`
}

// Notes Types
type Note struct {
	ID             int64     `db:"id" json:"id"`
	OwnerStudentID int64     `db:"owner_student_id" json:"ownerStudentId"`
	Title          string    `db:"title" json:"title"`
	Content        *string   `db:"content" json:"content,omitempty"`
	Color          string    `db:"color" json:"color"`
	Tags           []string  `db:"tags" json:"tags"`
	IsPinned       bool      `db:"is_pinned" json:"isPinned"`
	IsFavorite     bool      `db:"is_favorite" json:"isFavorite"`
	SpecialtyID    *int64    `db:"specialty_id" json:"specialtyId,omitempty"`
	ModuleID       *int64    `db:"module_id" json:"moduleId,omitempty"`
	ChapterID      *int64    `db:"chapter_id" json:"chapterId,omitempty"`
	LessonID       *int64    `db:"lesson_id" json:"lessonId,omitempty"`
	CreatedAt      time.Time `db:"created_at" json:"createdAt"`
	UpdatedAt      time.Time `db:"updated_at" json:"updatedAt"`
	UserEmail      string    `json:"userEmail,omitempty"`
	UserName       string    `json:"userName,omitempty"`
}

// Healer AI Types
type HealerSession struct {
	ID           string    `db:"id" json:"id"`
	StudentID    int64     `db:"student_id" json:"studentId"`
	Title        *string   `db:"title" json:"title,omitempty"`
	CreatedAt    time.Time `db:"created_at" json:"createdAt"`
	UpdatedAt    time.Time `db:"updated_at" json:"updatedAt"`
	IsArchived   bool      `db:"is_archived" json:"isArchived"`
	MessageCount int       `json:"messageCount,omitempty"`
	UserEmail    string    `json:"userEmail,omitempty"`
	UserName     string    `json:"userName,omitempty"`
}

type HealerMessage struct {
	ID          string          `db:"id" json:"id"`
	SessionID   string          `db:"session_id" json:"sessionId"`
	Role        string          `db:"role" json:"role"`
	Content     string          `db:"content" json:"content"`
	PageContext json.RawMessage `db:"page_context" json:"pageContext,omitempty"`
	TokensUsed  int             `db:"tokens_used" json:"tokensUsed"`
	CreatedAt   time.Time       `db:"created_at" json:"createdAt"`
}

// Feedback Types - Reviews, Error Reports, University Change Requests
type ReviewStatus string
type ErrorReportStatus string
type ErrorReportCategory string
type UniversityChangeRequestStatus string

const (
	ErrorReportCategoryExplanation ErrorReportCategory = "explanation"
	ErrorReportCategoryStatement   ErrorReportCategory = "statement"
	ErrorReportCategoryDuplicate   ErrorReportCategory = "duplicate"
	ErrorReportCategoryAnswers     ErrorReportCategory = "answers"
	ErrorReportCategoryOther       ErrorReportCategory = "other"

	ErrorReportStatusPending   ErrorReportStatus = "pending"
	ErrorReportStatusReviewing ErrorReportStatus = "reviewing"
	ErrorReportStatusResolved  ErrorReportStatus = "resolved"
	ErrorReportStatusRejected  ErrorReportStatus = "rejected"

	UniversityChangeRequestStatusPending  UniversityChangeRequestStatus = "pending"
	UniversityChangeRequestStatusApproved UniversityChangeRequestStatus = "approved"
	UniversityChangeRequestStatusRejected UniversityChangeRequestStatus = "rejected"
)

type Review struct {
	ID                  int64      `db:"id" json:"id"`
	UserID              *int64     `db:"user_id" json:"userId,omitempty"`
	ReviewerName        string     `db:"reviewer_name" json:"reviewerName"`
	ReviewerRole        *string    `db:"reviewer_role" json:"reviewerRole,omitempty"`
	ReviewerInstitution *string    `db:"reviewer_institution" json:"reviewerInstitution,omitempty"`
	Content             string     `db:"content" json:"content"`
	Rating              int        `db:"rating" json:"rating"`
	IsApproved          bool       `db:"is_approved" json:"isApproved"`
	IsFeatured          bool       `db:"is_featured" json:"isFeatured"`
	AdminNotes          *string    `db:"admin_notes" json:"adminNotes,omitempty"`
	CreatedAt           time.Time  `db:"created_at" json:"createdAt"`
	UpdatedAt           time.Time  `db:"updated_at" json:"updatedAt"`
	UserEmail           string     `json:"userEmail,omitempty"`
}

type ErrorReport struct {
	ID           int64               `db:"id" json:"id"`
	UserID       *int64              `db:"user_id" json:"userId,omitempty"`
	QuestionID   *int64              `db:"question_id" json:"questionId,omitempty"`
	ExamID       *int64              `db:"exam_id" json:"examId,omitempty"`
	Category     ErrorReportCategory `db:"category" json:"category"`
	Description  *string             `db:"description" json:"description,omitempty"`
	Status       ErrorReportStatus   `db:"status" json:"status"`
	AdminNotes   *string             `db:"admin_notes" json:"adminNotes,omitempty"`
	ResolvedBy   *int64              `db:"resolved_by" json:"resolvedBy,omitempty"`
	ResolvedAt   *time.Time          `db:"resolved_at" json:"resolvedAt,omitempty"`
	CreatedAt    time.Time           `db:"created_at" json:"createdAt"`
	UpdatedAt    time.Time           `db:"updated_at" json:"updatedAt"`
	UserEmail    string              `json:"userEmail,omitempty"`
	UserName     string              `json:"userName,omitempty"`
	QuestionText string              `json:"questionText,omitempty"`
	ExamTitle    string              `json:"examTitle,omitempty"`
}

type UniversityChangeRequest struct {
	ID                    int64                         `db:"id" json:"id"`
	UserID                int64                         `db:"user_id" json:"userId"`
	StudentID             int64                         `db:"student_id" json:"studentId"`
	CurrentUniversityID   *int64                        `db:"current_university_id" json:"currentUniversityId,omitempty"`
	RequestedUniversityID *int64                        `db:"requested_university_id" json:"requestedUniversityId,omitempty"`
	Reason                *string                       `db:"reason" json:"reason,omitempty"`
	Status                UniversityChangeRequestStatus `db:"status" json:"status"`
	AdminNotes            *string                       `db:"admin_notes" json:"adminNotes,omitempty"`
	ProcessedBy           *int64                        `db:"processed_by" json:"processedBy,omitempty"`
	ProcessedAt           *time.Time                    `db:"processed_at" json:"processedAt,omitempty"`
	CreatedAt             time.Time                     `db:"created_at" json:"createdAt"`
	UpdatedAt             time.Time                     `db:"updated_at" json:"updatedAt"`
	UserEmail             string                        `json:"userEmail,omitempty"`
	UserName              string                        `json:"userName,omitempty"`
	CurrentUniversityName string                        `json:"currentUniversityName,omitempty"`
	RequestedUniversityName string                      `json:"requestedUniversityName,omitempty"`
}

// Settings
type SystemSettings struct {
	SiteName           string `json:"siteName"`
	SiteNameFr         string `json:"siteNameFr"`
	LogoURL            string `json:"logoUrl"`
	FaviconURL         string `json:"faviconUrl"`
	PrimaryColor       string `json:"primaryColor"`
	SecondaryColor     string `json:"secondaryColor"`
	MaintenanceMode    bool   `json:"maintenanceMode"`
	MaintenanceMessage string `json:"maintenanceMessage"`
	DefaultLanguage    string `json:"defaultLanguage"`
	SupportEmail       string `json:"supportEmail"`
	SupportPhone       string `json:"supportPhone"`
}

type EmailSettings struct {
	SMTPHost                 string `json:"smtpHost"`
	SMTPPort                 int    `json:"smtpPort"`
	SMTPUser                 string `json:"smtpUser"`
	SMTPPassword             string `json:"smtpPassword"`
	FromEmail                string `json:"fromEmail"`
	FromName                 string `json:"fromName"`
	EnableEmailVerification bool   `json:"enableEmailVerification"`
}

type PaymentSettings struct {
	StripeEnabled     bool   `json:"stripeEnabled"`
	StripePublicKey   string `json:"stripePublicKey"`
	StripeSecretKey   string `json:"stripeSecretKey"`
	ChargilyEnabled   bool   `json:"chargilyEnabled"`
	ChargilyApiKey    string `json:"chargilyApiKey"`
	ChargilyApiSecret string `json:"chargilyApiSecret"`
	DefaultCurrency   string `json:"defaultCurrency"`
}
