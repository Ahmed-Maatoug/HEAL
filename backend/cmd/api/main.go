package main

import (
	"context"
	"errors"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/99designs/gqlgen/graphql"
	"github.com/99designs/gqlgen/graphql/handler"
	"github.com/99designs/gqlgen/graphql/handler/extension"
	"github.com/99designs/gqlgen/graphql/handler/lru"
	"github.com/99designs/gqlgen/graphql/handler/transport"
	"github.com/99designs/gqlgen/graphql/playground"
	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
	"github.com/go-chi/cors"
	"github.com/gorilla/websocket"
	"github.com/joho/godotenv"
	"github.com/vektah/gqlparser/v2/ast"

	"github.com/neurovers/heal/backend/internal/auth"
	"github.com/neurovers/heal/backend/internal/config"
	"github.com/neurovers/heal/backend/internal/domain"
	"github.com/neurovers/heal/backend/internal/graph"
	"github.com/neurovers/heal/backend/internal/handlers/rest"
	internalMiddleware "github.com/neurovers/heal/backend/internal/middleware"
	"github.com/neurovers/heal/backend/internal/repository"
)

func main() {
	// Load .env file in development
	if err := godotenv.Load(); err != nil {
		log.Println("No .env file found, using environment variables")
	}

	// Load configuration
	cfg := config.Load()

	// Initialize database connection
	db, err := config.NewDatabasePool(cfg)
	if err != nil {
		log.Fatalf("Failed to connect to database: %v", err)
	}
	defer db.Close()
	log.Println("Connected to PostgreSQL database")

	// Initialize Redis connection
	redis, err := config.NewRedisClient(cfg)
	if err != nil {
		log.Fatalf("Failed to connect to Redis: %v", err)
	}
	defer redis.Close()
	log.Println("Connected to Redis")

	// Initialize JWT manager
	jwtManager := auth.NewJWTManager(
		cfg.JWT.AccessSecret,
		cfg.JWT.RefreshSecret,
		cfg.JWT.AccessExpiry,
		cfg.JWT.RefreshExpiry,
	)

	// Create resolver
	resolver := graph.NewResolver(cfg, db, redis, jwtManager)

	// Create GraphQL server with directives
	gqlConfig := graph.Config{
		Resolvers: resolver,
		Directives: graph.DirectiveRoot{
			Auth: func(ctx context.Context, obj any, next graphql.Resolver) (any, error) {
				// Check if user is authenticated (claims are set by HTTP middleware)
				if !internalMiddleware.IsAuthenticated(ctx) {
					return nil, errors.New("unauthorized")
				}
				return next(ctx)
			},
			HasRole: func(ctx context.Context, obj any, next graphql.Resolver, role domain.UserRole) (any, error) {
				claims := internalMiddleware.GetClaimsFromContext(ctx)
				if claims == nil {
					return nil, errors.New("unauthorized")
				}
				// Check if user has the required role
				if string(claims.Role) != string(role) {
					return nil, errors.New("forbidden: insufficient permissions")
				}
				return next(ctx)
			},
		},
	}
	srv := handler.New(graph.NewExecutableSchema(gqlConfig))

	// Configure transports
	srv.AddTransport(transport.Websocket{
		Upgrader: websocket.Upgrader{
			CheckOrigin: func(r *http.Request) bool {
				return true // In production, validate origin
			},
			ReadBufferSize:  1024,
			WriteBufferSize: 1024,
		},
		KeepAlivePingInterval: 10 * time.Second,
	})
	srv.AddTransport(transport.Options{})
	srv.AddTransport(transport.GET{})
	srv.AddTransport(transport.POST{})
	srv.AddTransport(transport.MultipartForm{})

	// Configure caching
	srv.SetQueryCache(lru.New[*ast.QueryDocument](1000))
	srv.Use(extension.Introspection{})
	srv.Use(extension.AutomaticPersistedQuery{
		Cache: lru.New[string](100),
	})

	// Create router
	r := chi.NewRouter()

	// Middleware
	r.Use(middleware.RequestID)
	r.Use(middleware.RealIP)
	r.Use(middleware.Logger)
	r.Use(middleware.Recoverer)
	r.Use(middleware.Timeout(60 * time.Second))

	// CORS configuration
	r.Use(cors.Handler(cors.Options{
		AllowedOrigins:   []string{cfg.URLs.Frontend, "http://localhost:3000", "https://*.heal.tn"},
		AllowedMethods:   []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowedHeaders:   []string{"Accept", "Authorization", "Content-Type", "X-CSRF-Token"},
		ExposedHeaders:   []string{"Link"},
		AllowCredentials: true,
		MaxAge:           300,
	}))

	// Auth middleware for protected routes
	authMiddleware := internalMiddleware.NewAuthMiddleware(jwtManager)

	// Routes
	r.Get("/health", func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusOK)
		w.Write([]byte(`{"status":"ok"}`))
	})

	// GraphQL endpoints
	r.Route("/graphql", func(r chi.Router) {
		r.Use(authMiddleware.Handler)
		r.Handle("/", srv)
	})

	// GraphQL Playground (development only)
	if cfg.IsDevelopment() {
		r.Get("/", playground.Handler("Heal GraphQL Playground", "/graphql"))
		log.Println("GraphQL Playground available at http://localhost:" + cfg.App.Port)
	}

	// Payment webhooks (no auth required)
	r.Post("/webhooks/clictopay", handleClictoPayWebhook)
	r.Post("/webhooks/konnect", handleKonnectWebhook)
	r.Post("/webhooks/flousi", handleFlousiWebhook)

	// Initialize REST API handlers
	examRepo := repository.NewExamRepository(db)
	notifRepo := repository.NewNotificationRepository(db)
	contentRepo := repository.NewContentRepository(db)

	assessmentHandler := rest.NewAssessmentHandler(examRepo, resolver.EventEmitter)
	notificationHandler := rest.NewNotificationHandler(notifRepo)
	contentHandler := rest.NewContentHandler(contentRepo)
	userHandler := rest.NewUserHandler(resolver.UserRepo, resolver.EventEmitter)
	healerHandler := rest.NewHealerHandler(resolver.HealerService, resolver.UserRepo)
	authHandler := rest.NewAuthHandler(resolver.AuthService, cfg)

	// OAuth routes (no auth required - these handle login)
	r.Mount("/auth", authHandler.Routes())

	// REST API v1 routes
	r.Route("/v1", func(r chi.Router) {
		r.Use(authMiddleware.Handler)

		// User endpoints
		r.Mount("/users", userHandler.Routes())

		// Content endpoints (for courses, series, etc.)
		r.Mount("/content", contentHandler.Routes())

		// Assessment endpoints
		r.Mount("/assessments", assessmentHandler.Routes())

		// Notification endpoints
		r.Mount("/notifications", notificationHandler.Routes())

		// Healer AI endpoints (including SSE streaming)
		r.Mount("/healer", healerHandler.Routes())
	})

	log.Println("REST API v1 routes registered at /v1/*")

	// Create HTTP server
	server := &http.Server{
		Addr:         ":" + cfg.App.Port,
		Handler:      r,
		ReadTimeout:  15 * time.Second,
		WriteTimeout: 60 * time.Second,
		IdleTimeout:  120 * time.Second,
	}

	// Graceful shutdown
	go func() {
		log.Printf("Server starting on port %s", cfg.App.Port)
		if err := server.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("Server failed: %v", err)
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

// Webhook handlers (placeholders)
func handleClictoPayWebhook(w http.ResponseWriter, r *http.Request) {
	// TODO: Implement ClictoPay webhook handling
	w.WriteHeader(http.StatusOK)
}

func handleKonnectWebhook(w http.ResponseWriter, r *http.Request) {
	// TODO: Implement Konnect webhook handling
	w.WriteHeader(http.StatusOK)
}

func handleFlousiWebhook(w http.ResponseWriter, r *http.Request) {
	// TODO: Implement Flousi webhook handling
	w.WriteHeader(http.StatusOK)
}
