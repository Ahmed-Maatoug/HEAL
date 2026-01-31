package main

import (
	"context"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/go-chi/chi/v5"
	chimw "github.com/go-chi/chi/v5/middleware"
	"github.com/go-chi/cors"
	"github.com/joho/godotenv"

	"github.com/neurovers/heal/admin-backend/internal/auth"
	"github.com/neurovers/heal/admin-backend/internal/config"
	"github.com/neurovers/heal/admin-backend/internal/handlers"
	"github.com/neurovers/heal/admin-backend/internal/middleware"
	"github.com/neurovers/heal/admin-backend/internal/repository"
)

func main() {
	// Load .env in development
	_ = godotenv.Load()

	// Load configuration
	cfg := config.Load()

	// Initialize database
	db, err := config.NewDatabasePool(cfg)
	if err != nil {
		log.Fatalf("Failed to connect to database: %v", err)
	}
	defer db.Close()

	// Initialize Redis (optional for caching)
	redis, err := config.NewRedisClient(cfg)
	if err != nil {
		log.Printf("Warning: Failed to connect to Redis: %v", err)
	}
	if redis != nil {
		defer redis.Close()
	}

	// Initialize JWT manager (uses same secrets as main backend)
	jwtManager := auth.NewJWTManager(
		cfg.JWT.AccessSecret,
		cfg.JWT.RefreshSecret,
		cfg.JWT.AccessExpiry,
		cfg.JWT.RefreshExpiry,
	)

	// Initialize repositories
	userRepo := repository.NewUserRepository(db)
	contentRepo := repository.NewContentRepository(db)
	examRepo := repository.NewExamRepository(db)
	certificationRepo := repository.NewCertificationRepository(db)
	flashcardRepo := repository.NewFlashcardRepository(db)
	notificationRepo := repository.NewNotificationRepository(db)
	dashboardRepo := repository.NewDashboardRepository(db)
	analyticsRepo := repository.NewAnalyticsRepository(db)
	subscriptionRepo := repository.NewSubscriptionRepository(db)
	gamificationRepo := repository.NewGamificationRepository(db)
	studyPlannerRepo := repository.NewStudyPlannerRepository(db)
	mindMapRepo := repository.NewMindMapRepository(db)
	notesRepo := repository.NewNotesRepository(db)
	healerRepo := repository.NewHealerRepository(db)
	feedbackRepo := repository.NewFeedbackRepository(db)

	// Initialize handlers
	authHandler := handlers.NewAuthHandler(userRepo, jwtManager)
	userHandler := handlers.NewUserHandler(userRepo)
	contentHandler := handlers.NewContentHandler(contentRepo)
	examHandler := handlers.NewExamHandler(examRepo)
	certificationHandler := handlers.NewCertificationHandler(certificationRepo)
	flashcardHandler := handlers.NewFlashcardHandler(flashcardRepo)
	notificationHandler := handlers.NewNotificationHandler(notificationRepo)
	dashboardHandler := handlers.NewDashboardHandler(dashboardRepo)
	analyticsHandler := handlers.NewAnalyticsHandler(analyticsRepo)
	subscriptionHandler := handlers.NewSubscriptionHandler(subscriptionRepo)
	gamificationHandler := handlers.NewGamificationHandler(gamificationRepo)
	studyPlannerHandler := handlers.NewStudyPlannerHandler(studyPlannerRepo)
	mindMapHandler := handlers.NewMindMapHandler(mindMapRepo)
	notesHandler := handlers.NewNotesHandler(notesRepo)
	healerHandler := handlers.NewHealerHandler(healerRepo)
	feedbackHandler := handlers.NewFeedbackHandler(feedbackRepo)
	settingsHandler := handlers.NewSettingsHandler()

	// Initialize auth middleware
	authMiddleware := middleware.NewAdminAuthMiddleware(jwtManager)

	// Create router
	r := chi.NewRouter()

	// Global middleware
	r.Use(chimw.RequestID)
	r.Use(chimw.RealIP)
	r.Use(chimw.Logger)
	r.Use(chimw.Recoverer)
	r.Use(chimw.Timeout(60 * time.Second))

	// CORS configuration
	r.Use(cors.Handler(cors.Options{
		AllowedOrigins:   []string{cfg.App.AdminFrontendURL, "http://localhost:3001"},
		AllowedMethods:   []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowedHeaders:   []string{"Accept", "Authorization", "Content-Type", "X-Request-ID"},
		ExposedHeaders:   []string{"Link"},
		AllowCredentials: true,
		MaxAge:           300,
	}))

	// Health check (no auth)
	r.Get("/health", func(w http.ResponseWriter, r *http.Request) {
		handlers.WriteJSON(w, http.StatusOK, map[string]string{"status": "ok"})
	})

	// Auth routes (no auth required)
	r.Post("/auth/login", authHandler.Login)

	// Admin API routes (all require admin auth)
	r.Route("/admin/v1", func(r chi.Router) {
		r.Use(authMiddleware.RequireAdmin)

		// Dashboard
		r.Get("/dashboard/stats", dashboardHandler.GetStats)
		r.Get("/dashboard/recent-activity", dashboardHandler.GetRecentActivity)

		// User Management
		r.Route("/users", func(r chi.Router) {
			r.Get("/", userHandler.GetAll)
			r.Post("/", userHandler.Create)
			r.Get("/{id}", userHandler.GetByID)
			r.Put("/{id}", userHandler.Update)
			r.Delete("/{id}", userHandler.Delete)
			r.Put("/{id}/status", userHandler.UpdateStatus)
			r.Put("/{id}/role", userHandler.UpdateRole)
		})

		// Students
		r.Route("/students", func(r chi.Router) {
			r.Get("/", userHandler.GetAllStudents)
			r.Get("/{id}", userHandler.GetStudentByID)
		})

		// Universities (Faculties)
		r.Route("/universities", func(r chi.Router) {
			r.Get("/", userHandler.GetAllUniversities)
			r.Post("/", userHandler.CreateUniversity)
			r.Put("/{id}", userHandler.UpdateUniversity)
			r.Delete("/{id}", userHandler.DeleteUniversity)
		})

		// Content - Specialties
		r.Route("/specialties", func(r chi.Router) {
			r.Get("/", contentHandler.GetAllSpecialties)
			r.Post("/", contentHandler.CreateSpecialty)
			r.Get("/{id}", contentHandler.GetSpecialtyByID)
			r.Put("/{id}", contentHandler.UpdateSpecialty)
			r.Delete("/{id}", contentHandler.DeleteSpecialty)
		})

		// Content - Modules
		r.Route("/modules", func(r chi.Router) {
			r.Get("/", contentHandler.GetAllModules)
			r.Post("/", contentHandler.CreateModule)
			r.Get("/{id}", contentHandler.GetModuleByID)
			r.Put("/{id}", contentHandler.UpdateModule)
			r.Delete("/{id}", contentHandler.DeleteModule)
		})

		// Content - Chapters
		r.Route("/chapters", func(r chi.Router) {
			r.Get("/", contentHandler.GetAllChapters)
			r.Post("/", contentHandler.CreateChapter)
			r.Get("/{id}", contentHandler.GetChapterByID)
			r.Put("/{id}", contentHandler.UpdateChapter)
			r.Delete("/{id}", contentHandler.DeleteChapter)
		})

		// Content - Lessons
		r.Route("/lessons", func(r chi.Router) {
			r.Get("/", contentHandler.GetAllLessons)
			r.Post("/", contentHandler.CreateLesson)
			r.Get("/{id}", contentHandler.GetLessonByID)
			r.Put("/{id}", contentHandler.UpdateLesson)
			r.Delete("/{id}", contentHandler.DeleteLesson)
		})

		// Exams
		r.Route("/exams", func(r chi.Router) {
			r.Get("/", examHandler.GetAllExams)
			r.Post("/", examHandler.CreateExam)
			r.Get("/{id}", examHandler.GetExamByID)
			r.Put("/{id}", examHandler.UpdateExam)
			r.Delete("/{id}", examHandler.DeleteExam)
			r.Get("/{examId}/questions", examHandler.GetQuestionsByExamID)
			r.Put("/{examId}/questions/reorder", examHandler.ReorderQuestions)
		})

		// Questions
		r.Route("/questions", func(r chi.Router) {
			r.Post("/", examHandler.CreateQuestion)
			r.Post("/bulk", examHandler.BulkCreateQuestions)
			r.Get("/{id}", examHandler.GetQuestionByID)
			r.Put("/{id}", examHandler.UpdateQuestion)
			r.Delete("/{id}", examHandler.DeleteQuestion)
			r.Get("/{questionId}/answers", examHandler.GetAnswersByQuestionID)
			r.Put("/{questionId}/answers/reorder", examHandler.ReorderAnswers)
		})

		// Answers - GRANULAR CRUD
		r.Route("/answers", func(r chi.Router) {
			r.Post("/", examHandler.CreateAnswer)
			r.Get("/{id}", examHandler.GetAnswerByID)
			r.Put("/{id}", examHandler.UpdateAnswer)
			r.Delete("/{id}", examHandler.DeleteAnswer)
			r.Put("/{id}/source", examHandler.UpdateAnswerSourceReference)
		})

		// Certification Days
		r.Route("/certification-days", func(r chi.Router) {
			r.Get("/", certificationHandler.GetAllDays)
			r.Post("/", certificationHandler.CreateDay)
			r.Get("/{id}", certificationHandler.GetDayByID)
			r.Put("/{id}", certificationHandler.UpdateDay)
			r.Delete("/{id}", certificationHandler.DeleteDay)
		})

		// Certification Specialties
		r.Route("/certification-specialties", func(r chi.Router) {
			r.Get("/", certificationHandler.GetAllSpecialties)
			r.Post("/", certificationHandler.CreateSpecialty)
			r.Get("/{id}", certificationHandler.GetSpecialtyByID)
			r.Put("/{id}", certificationHandler.UpdateSpecialty)
			r.Delete("/{id}", certificationHandler.DeleteSpecialty)
		})

		// Certification Series
		r.Route("/certification-series", func(r chi.Router) {
			r.Get("/", certificationHandler.GetAllSeries)
			r.Post("/", certificationHandler.CreateSeries)
			r.Get("/{id}", certificationHandler.GetSeriesByID)
			r.Put("/{id}", certificationHandler.UpdateSeries)
			r.Delete("/{id}", certificationHandler.DeleteSeries)
		})

		// Flashcard Decks
		r.Route("/flashcard-decks", func(r chi.Router) {
			r.Get("/", flashcardHandler.GetAllDecks)
			r.Post("/", flashcardHandler.CreateDeck)
			r.Get("/{id}", flashcardHandler.GetDeckByID)
			r.Put("/{id}", flashcardHandler.UpdateDeck)
			r.Delete("/{id}", flashcardHandler.DeleteDeck)
		})

		// Flashcards
		r.Route("/flashcards", func(r chi.Router) {
			r.Get("/", flashcardHandler.GetAllCards)
			r.Post("/", flashcardHandler.CreateCard)
			r.Post("/bulk", flashcardHandler.BulkCreateCards)
			r.Get("/{id}", flashcardHandler.GetCardByID)
			r.Put("/{id}", flashcardHandler.UpdateCard)
			r.Delete("/{id}", flashcardHandler.DeleteCard)
		})

		// Notifications
		r.Route("/notifications", func(r chi.Router) {
			r.Get("/", notificationHandler.GetAll)
			r.Post("/broadcast", notificationHandler.Broadcast)
			r.Post("/send", notificationHandler.SendToUsers)
			r.Delete("/{id}", notificationHandler.Delete)
		})

		// Analytics
		r.Route("/analytics", func(r chi.Router) {
			r.Get("/overview", analyticsHandler.GetOverview)
			r.Get("/engagement", analyticsHandler.GetEngagementStats)
			r.Get("/engagement/trend", analyticsHandler.GetActiveUsersTrend)
			r.Get("/learning", analyticsHandler.GetLearningStats)
			r.Get("/learning/scores-trend", analyticsHandler.GetExamScoresTrend)
			r.Get("/learning/by-specialty", analyticsHandler.GetProgressBySpecialty)
			r.Get("/revenue", analyticsHandler.GetRevenueStats)
			r.Get("/revenue/trend", analyticsHandler.GetRevenueTrend)
			r.Get("/revenue/by-plan", analyticsHandler.GetSubscriptionsByPlan)
		})

		// Subscription Plans
		r.Route("/subscription-plans", func(r chi.Router) {
			r.Get("/", subscriptionHandler.GetAllPlans)
			r.Post("/", subscriptionHandler.CreatePlan)
			r.Get("/{id}", subscriptionHandler.GetPlanByID)
			r.Put("/{id}", subscriptionHandler.UpdatePlan)
			r.Delete("/{id}", subscriptionHandler.DeletePlan)
		})

		// Subscriptions
		r.Get("/subscriptions", subscriptionHandler.GetAllSubscriptions)

		// Payments
		r.Route("/payments", func(r chi.Router) {
			r.Get("/", subscriptionHandler.GetAllPayments)
			r.Get("/{id}", subscriptionHandler.GetPaymentByID)
		})

		// Coupons
		r.Route("/coupons", func(r chi.Router) {
			r.Get("/", subscriptionHandler.GetAllCoupons)
			r.Post("/", subscriptionHandler.CreateCoupon)
			r.Get("/{id}", subscriptionHandler.GetCouponByID)
			r.Put("/{id}", subscriptionHandler.UpdateCoupon)
			r.Delete("/{id}", subscriptionHandler.DeleteCoupon)
			r.Get("/{id}/usage", subscriptionHandler.GetCouponUsage)
		})

		// Gamification
		r.Route("/gamification", func(r chi.Router) {
			r.Get("/stats", gamificationHandler.GetStats)
			r.Get("/stars", gamificationHandler.GetStarTransactions)
			r.Get("/stars/trend", gamificationHandler.GetStarTrend)
			r.Get("/stars/by-source", gamificationHandler.GetStarsBySource)
			r.Get("/badges", gamificationHandler.GetAllBadges)
			r.Get("/leaderboard", gamificationHandler.GetLeaderboard)
		})

		// Settings
		r.Route("/settings", func(r chi.Router) {
			r.Get("/system", settingsHandler.GetSystemSettings)
			r.Put("/system", settingsHandler.UpdateSystemSettings)
			r.Get("/email", settingsHandler.GetEmailSettings)
			r.Put("/email", settingsHandler.UpdateEmailSettings)
			r.Get("/payment", settingsHandler.GetPaymentSettings)
			r.Put("/payment", settingsHandler.UpdatePaymentSettings)
		})

		// Study Planner - Read Only (monitoring user plans)
		r.Route("/study-planner", func(r chi.Router) {
			r.Get("/plans", studyPlannerHandler.GetAllPlans)
			r.Get("/plans/{id}", studyPlannerHandler.GetPlanByID)
			r.Get("/plans/{id}/tasks", studyPlannerHandler.GetPlanTasks)
		})

		// Mind Maps - Read Only (monitoring user mind maps)
		r.Route("/mind-maps", func(r chi.Router) {
			r.Get("/", mindMapHandler.GetAllMindMaps)
			r.Get("/{id}", mindMapHandler.GetMindMapByID)
		})

		// Notes - Read Only (monitoring user notes)
		r.Route("/notes", func(r chi.Router) {
			r.Get("/", notesHandler.GetAllNotes)
			r.Get("/{id}", notesHandler.GetNoteByID)
		})

		// Healer AI - Token Usage Monitoring
		r.Route("/healer", func(r chi.Router) {
			r.Get("/stats", healerHandler.GetStats)
			r.Get("/user-stats", healerHandler.GetUserTokenStats)
			r.Get("/sessions/{id}", healerHandler.GetSessionByID)
			r.Get("/sessions/{id}/messages", healerHandler.GetSessionMessages)
		})

		// Feedback - Reviews, Error Reports, University Change Requests
		r.Get("/feedback/stats", feedbackHandler.GetStats)

		r.Route("/reviews", func(r chi.Router) {
			r.Get("/", feedbackHandler.GetAllReviews)
			r.Get("/{id}", feedbackHandler.GetReviewByID)
			r.Put("/{id}", feedbackHandler.UpdateReview)
			r.Delete("/{id}", feedbackHandler.DeleteReview)
		})

		r.Route("/error-reports", func(r chi.Router) {
			r.Get("/", feedbackHandler.GetAllErrorReports)
			r.Get("/{id}", feedbackHandler.GetErrorReportByID)
			r.Put("/{id}/status", feedbackHandler.UpdateErrorReportStatus)
			r.Delete("/{id}", feedbackHandler.DeleteErrorReport)
		})

		r.Route("/university-change-requests", func(r chi.Router) {
			r.Get("/", feedbackHandler.GetAllUniversityChangeRequests)
			r.Get("/{id}", feedbackHandler.GetUniversityChangeRequestByID)
			r.Put("/{id}/process", feedbackHandler.ProcessUniversityChangeRequest)
			r.Delete("/{id}", feedbackHandler.DeleteUniversityChangeRequest)
		})
	})

	// Start server
	server := &http.Server{
		Addr:         ":" + cfg.App.Port,
		Handler:      r,
		ReadTimeout:  15 * time.Second,
		WriteTimeout: 60 * time.Second,
		IdleTimeout:  120 * time.Second,
	}

	// Graceful shutdown
	go func() {
		log.Printf("Admin API server starting on port %s", cfg.App.Port)
		if err := server.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("Server error: %v", err)
		}
	}()

	// Wait for interrupt signal
	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit

	log.Println("Shutting down server...")

	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()

	if err := server.Shutdown(ctx); err != nil {
		log.Fatalf("Server forced to shutdown: %v", err)
	}

	log.Println("Server exited properly")
}
