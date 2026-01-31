package main

import (
	"context"
	"fmt"
	"log"
	"os"

	"github.com/jackc/pgx/v5"
	"golang.org/x/crypto/bcrypt"
)

func main() {
	// Default admin credentials
	email := os.Getenv("ADMIN_EMAIL")
	if email == "" {
		email = "admin@heal.com"
	}

	password := os.Getenv("ADMIN_PASSWORD")
	if password == "" {
		password = "admin123"
	}

	// Generate bcrypt hash
	hash, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		log.Fatalf("Failed to generate password hash: %v", err)
	}

	// Connect to database
	dbURL := os.Getenv("DATABASE_URL")
	if dbURL == "" {
		dbURL = "postgres://heal:heal@postgres:5432/healapp?sslmode=disable"
	}

	conn, err := pgx.Connect(context.Background(), dbURL)
	if err != nil {
		log.Fatalf("Failed to connect to database: %v", err)
	}
	defer conn.Close(context.Background())

	// Delete existing admin if exists
	conn.Exec(context.Background(), "DELETE FROM users WHERE email = $1", email)

	// Create new admin
	_, err = conn.Exec(context.Background(),
		`INSERT INTO users (email, password_hash, first_name, last_name, role, status, email_verified) 
		 VALUES ($1, $2, 'Admin', 'User', 'ADMIN', 'ACTIVE', true)`,
		email, string(hash))
	if err != nil {
		log.Fatalf("Failed to create admin user: %v", err)
	}

	fmt.Printf("\n✓ Admin user created successfully!\n")
	fmt.Printf("  Email:    %s\n", email)
	fmt.Printf("  Password: %s\n", password)
	fmt.Printf("\n⚠️  IMPORTANT: Change this password after first login!\n\n")
}
