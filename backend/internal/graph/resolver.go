package graph

import (
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/neurovers/heal/backend/internal/auth"
	"github.com/neurovers/heal/backend/internal/config"
	"github.com/neurovers/heal/backend/internal/events"
	"github.com/neurovers/heal/backend/internal/gateway"
	"github.com/neurovers/heal/backend/internal/repository"
	"github.com/neurovers/heal/backend/internal/service"
	"github.com/redis/go-redis/v9"
)

// This file will not be regenerated automatically.
//
// It serves as dependency injection for your app, add any dependencies you require here.

type Resolver struct {
	Config     *config.Config
	DB         *pgxpool.Pool
	Redis      *redis.Client
	JWTManager *auth.JWTManager

	// Event system
	EventEmitter events.EventEmitter

	// Repositories
	UserRepo           *repository.UserRepository
	ContentRepo        *repository.ContentRepository
	ExamRepo           *repository.ExamRepository
	FlashcardRepo      *repository.FlashcardRepository
	NoteRepo           *repository.NoteRepository
	StudyPlannerRepo   *repository.StudyPlannerRepository
	HighlightRepo      *repository.HighlightRepository
	SecurityRepo       *repository.SecurityRepository
	PaymentRepo        *repository.PaymentRepository
	NotificationRepo   *repository.NotificationRepository
	ProgressRepo       *repository.ProgressRepository
	SessionRepo        *repository.SessionRepository
	CourseProgressRepo *repository.CourseProgressRepository
	HealerRepo         *repository.HealerRepository
	GamificationRepo   *repository.GamificationRepository
	MindMapRepo        *repository.MindMapRepository

	// Services
	AuthService         *service.AuthService
	SecurityService     *service.SecurityService
	PaymentService      *service.PaymentService
	NotificationService *service.NotificationService
	HealerService       *service.HealerService
	GamificationService *service.GamificationService
}

func NewResolver(cfg *config.Config, db *pgxpool.Pool, redisClient *redis.Client, jwtManager *auth.JWTManager) *Resolver {
	// Initialize event emitter (central pub/sub for domain events)
	eventEmitter := events.NewInMemoryEmitter()

	// Initialize repositories
	userRepo := repository.NewUserRepository(db)
	contentRepo := repository.NewContentRepository(db)
	examRepo := repository.NewExamRepository(db)
	flashcardRepo := repository.NewFlashcardRepository(db)
	noteRepo := repository.NewNoteRepository(db)
	studyPlannerRepo := repository.NewStudyPlannerRepository(db)
	highlightRepo := repository.NewHighlightRepository(db)
	securityRepo := repository.NewSecurityRepository(db)
	paymentRepo := repository.NewPaymentRepository(db)
	notificationRepo := repository.NewNotificationRepository(db)
	progressRepo := repository.NewProgressRepository(db)
	sessionRepo := repository.NewSessionRepository(db)
	courseProgressRepo := repository.NewCourseProgressRepository(db, eventEmitter)
	healerRepo := repository.NewHealerRepository(db)
	gamificationRepo := repository.NewGamificationRepository(db)
	mindMapRepo := repository.NewMindMapRepository(db)

	// Initialize Gemini client for Healer AI
	geminiClient := gateway.NewGeminiClient(cfg.AI.Gemini)

	// Initialize services (with event emitter for notifications)
	authService := service.NewAuthService(userRepo, jwtManager, cfg, eventEmitter)
	securityService := service.NewSecurityService(userRepo, securityRepo, cfg, eventEmitter)
	paymentService := service.NewPaymentService(paymentRepo, userRepo, cfg)
	healerService := service.NewHealerService(geminiClient, healerRepo)

	// Initialize notification service (subscribes to events automatically)
	notificationService := service.NewNotificationService(notificationRepo, redisClient, eventEmitter)

	// Initialize gamification service (subscribes to achievement events)
	gamificationService := service.NewGamificationService(gamificationRepo, redisClient, eventEmitter)

	return &Resolver{
		Config:              cfg,
		DB:                  db,
		Redis:               redisClient,
		JWTManager:          jwtManager,
		EventEmitter:        eventEmitter,
		UserRepo:            userRepo,
		ContentRepo:         contentRepo,
		ExamRepo:            examRepo,
		FlashcardRepo:       flashcardRepo,
		NoteRepo:            noteRepo,
		StudyPlannerRepo:    studyPlannerRepo,
		HighlightRepo:       highlightRepo,
		SecurityRepo:        securityRepo,
		PaymentRepo:         paymentRepo,
		NotificationRepo:    notificationRepo,
		ProgressRepo:        progressRepo,
		SessionRepo:         sessionRepo,
		CourseProgressRepo:  courseProgressRepo,
		HealerRepo:          healerRepo,
		AuthService:         authService,
		SecurityService:     securityService,
		PaymentService:      paymentService,
		NotificationService:  notificationService,
		HealerService:        healerService,
		GamificationRepo:     gamificationRepo,
		GamificationService:  gamificationService,
		MindMapRepo:          mindMapRepo,
	}
}
