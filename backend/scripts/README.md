# Create Admin User Script

This script creates an admin user in the HEAL database with a properly bcrypt-hashed password.

## Usage

### Using Docker (Recommended)

```bash
# With default credentials (admin@heal.com / admin123)
docker run --rm --network heal_heal-network \
  -v ${PWD}/backend/scripts/create_admin.go:/app/main.go \
  -w /app golang:1.24-alpine \
  sh -c "go mod init temp && go get github.com/jackc/pgx/v5 golang.org/x/crypto/bcrypt && go run main.go"

# With custom credentials
docker run --rm --network heal_heal-network \
  -e ADMIN_EMAIL=your@email.com \
  -e ADMIN_PASSWORD=YourSecurePassword \
  -v ${PWD}/backend/scripts/create_admin.go:/app/main.go \
  -w /app golang:1.24-alpine \
  sh -c "go mod init temp && go get github.com/jackc/pgx/v5 golang.org/x/crypto/bcrypt && go run main.go"
```

### Using Go directly

```bash
cd backend/scripts
go run create_admin.go
```

## Environment Variables

- `ADMIN_EMAIL` - Admin email address (default: `admin@heal.com`)
- `ADMIN_PASSWORD` - Admin password (default: `admin123`)
- `DATABASE_URL` - PostgreSQL connection string (default: `postgres://heal:heal@postgres:5432/healapp?sslmode=disable`)

## Default Credentials

- **Email**: `admin@heal.com`
- **Password**: `admin123`

⚠️ **IMPORTANT**: Change the default password immediately after first login!
