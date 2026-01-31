# Heal EdTech Platform - Backend Makefile

.PHONY: help dev build run test lint clean docker-up docker-down migrate-up migrate-down migrate-create generate seed

# Default target
help:
	@echo "Heal EdTech Platform - Backend Commands"
	@echo ""
	@echo "Development:"
	@echo "  make dev           - Run the server in development mode with hot reload"
	@echo "  make build         - Build the production binary"
	@echo "  make run           - Run the production binary"
	@echo "  make test          - Run all tests"
	@echo "  make lint          - Run linters"
	@echo "  make generate      - Generate GraphQL code with gqlgen"
	@echo ""
	@echo "Docker:"
	@echo "  make docker-up     - Start all services (postgres, redis, api)"
	@echo "  make docker-down   - Stop all services"
	@echo "  make docker-build  - Build Docker image"
	@echo ""
	@echo "Database:"
	@echo "  make migrate-up    - Run all migrations"
	@echo "  make migrate-down  - Rollback last migration"
	@echo "  make migrate-create NAME=<name> - Create new migration"
	@echo ""
	@echo "Seeding:"
	@echo "  make seed-all      - Run all seeders"
	@echo "  make seed-courses  - Seed course content from PDFs"
	@echo "  make seed-series   - Seed series content"
	@echo "  make seed-exams    - Seed exam content"
	@echo ""
	@echo "Utilities:"
	@echo "  make clean         - Remove build artifacts"
	@echo "  make deps          - Download dependencies"

# ===========================================
# DEVELOPMENT
# ===========================================

# Run with hot reload (requires air: go install github.com/cosmtrek/air@latest)
dev:
	@echo "Starting development server..."
	@if command -v air > /dev/null; then \
		air; \
	else \
		echo "Installing air for hot reload..."; \
		go install github.com/cosmtrek/air@latest; \
		air; \
	fi

# Build production binary
build:
	@echo "Building production binary..."
	CGO_ENABLED=0 GOOS=linux go build -ldflags="-w -s" -o ./bin/api ./cmd/api

# Run production binary
run: build
	@echo "Running production binary..."
	./bin/api

# Run tests
test:
	@echo "Running tests..."
	go test -v -race -cover ./...

# Run linters (requires golangci-lint)
lint:
	@echo "Running linters..."
	@if command -v golangci-lint > /dev/null; then \
		golangci-lint run ./...; \
	else \
		echo "Installing golangci-lint..."; \
		go install github.com/golangci/golangci-lint/cmd/golangci-lint@latest; \
		golangci-lint run ./...; \
	fi

# Generate GraphQL code
generate:
	@echo "Generating GraphQL code..."
	go run github.com/99designs/gqlgen generate

# Download dependencies
deps:
	@echo "Downloading dependencies..."
	go mod download
	go mod tidy

# ===========================================
# DOCKER
# ===========================================

# Start all services
docker-up:
	@echo "Starting Docker services..."
	docker-compose up -d

# Stop all services
docker-down:
	@echo "Stopping Docker services..."
	docker-compose down

# Build Docker image
docker-build:
	@echo "Building Docker image..."
	docker build -t heal-api:latest .

# View logs
docker-logs:
	docker-compose logs -f api

# ===========================================
# DATABASE MIGRATIONS
# ===========================================

# Database connection string
DB_DSN ?= postgres://heal:heal@localhost:5432/healapp?sslmode=disable

# Run migrations up
migrate-up:
	@echo "Running migrations..."
	@if command -v migrate > /dev/null; then \
		migrate -path ./migrations -database "$(DB_DSN)" up; \
	else \
		echo "Installing golang-migrate..."; \
		go install -tags 'postgres' github.com/golang-migrate/migrate/v4/cmd/migrate@latest; \
		migrate -path ./migrations -database "$(DB_DSN)" up; \
	fi

# Rollback last migration
migrate-down:
	@echo "Rolling back last migration..."
	migrate -path ./migrations -database "$(DB_DSN)" down 1

# Rollback all migrations
migrate-reset:
	@echo "Rolling back all migrations..."
	migrate -path ./migrations -database "$(DB_DSN)" down

# Create new migration
migrate-create:
	@if [ -z "$(NAME)" ]; then \
		echo "Usage: make migrate-create NAME=<migration_name>"; \
		exit 1; \
	fi
	@echo "Creating migration: $(NAME)"
	migrate create -ext sql -dir ./migrations -seq $(NAME)

# Check migration status
migrate-status:
	migrate -path ./migrations -database "$(DB_DSN)" version

# ===========================================
# SEEDING
# ===========================================

# Seed all data
seed-all: seed
	@echo "All data seeded successfully!"

# Run main seeder
seed:
	@echo "Seeding database..."
	go run ./scripts/seeder/main.go

# Seed courses from PDF
seed-courses:
	@echo "Seeding course content..."
	go run ./scripts/seed_courses.go

# Seed series
seed-series:
	@echo "Seeding series content..."
	go run ./scripts/seed_series.go

# Seed exams
seed-exams:
	@echo "Seeding exam content..."
	go run ./scripts/seed_exams.go

# ===========================================
# UTILITIES
# ===========================================

# Clean build artifacts
clean:
	@echo "Cleaning build artifacts..."
	rm -rf ./bin
	rm -rf ./tmp
	go clean -cache

# Format code
fmt:
	@echo "Formatting code..."
	go fmt ./...
	gofmt -s -w .

# Check for vulnerabilities
vuln:
	@echo "Checking for vulnerabilities..."
	go install golang.org/x/vuln/cmd/govulncheck@latest
	govulncheck ./...
