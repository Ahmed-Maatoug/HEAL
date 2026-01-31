# HEAL 🏥

<div align="center">

**AI-Powered Medical Learning Platform for Healthcare Students**

[![Go](https://img.shields.io/badge/Go-1.24-00ADD8?style=flat&logo=go&logoColor=white)](https://golang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat&logo=next.js)](https://nextjs.org/)
[![GraphQL](https://img.shields.io/badge/GraphQL-E10098?style=flat&logo=graphql&logoColor=white)](https://graphql.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Redis](https://img.shields.io/badge/Redis-DC382D?style=flat&logo=redis&logoColor=white)](https://redis.io/)
[![Docker](https://img.shields.io/badge/Docker-2496ED?style=flat&logo=docker&logoColor=white)](https://www.docker.com/)

</div>

---

## 📋 Overview

**HEAL** is a comprehensive learning management system designed specifically for medical and healthcare students. Built with a modern microservices architecture, it provides an interactive and gamified learning experience with AI-powered study tools.

### 🎯 Key Features

- **📚 Course Management** - Structured medical curriculum with progress tracking
- **📝 Interactive Exams** - QCM (Multiple Choice Questions) with instant feedback
- **🧠 Smart Flashcards** - Spaced repetition for efficient memorization
- **🗺️ Mind Maps** - Visual knowledge organization and concept mapping
- **📅 Study Planner** - AI-assisted study schedule optimization
- **🎮 Gamification** - Points, badges, and leaderboards for motivation
- **📖 Notes & Highlights** - Personal annotation system
- **🔔 Smart Notifications** - Study reminders and progress alerts
- **💳 Subscription System** - Tiered access with payment integration
- **🔐 Secure Authentication** - JWT + 2FA with OTP support

---

## 🛠️ Tech Stack

### Backend (Go)
```
Go 1.24              → High-performance backend
gqlgen               → GraphQL code generation
Chi Router           → HTTP routing
PostgreSQL (pgx)     → Primary database
Redis                → Caching & sessions
JWT + 2FA            → Authentication
WebSockets           → Real-time updates
Docker               → Containerization
```

### Frontend (Next.js)
```
Next.js 16           → React framework with SSR
TypeScript 5         → Type-safe development
Tailwind CSS         → Utility-first styling
Apollo Client        → GraphQL state management
Redux Toolkit        → Global state management
Radix UI             → Accessible components
Framer Motion        → Animations
Sentry               → Error monitoring
PWA Support          → Mobile-ready
```

### Infrastructure
```
Docker Compose       → Multi-container orchestration
Nginx                → Reverse proxy & static serving
GraphQL              → API layer
Makefile             → Build automation
Hot Reload           → Development efficiency
```

---

## 📁 Project Structure

```
HEAL/
├── backend/                    # Go GraphQL API
│   ├── cmd/                   # Application entry points
│   ├── internal/
│   │   ├── auth/             # Authentication logic
│   │   ├── config/           # Configuration management
│   │   ├── domain/           # Business entities
│   │   │   ├── user.go
│   │   │   ├── course_progress.go
│   │   │   ├── exam.go
│   │   │   ├── flashcard.go
│   │   │   ├── mindmap.go
│   │   │   ├── gamification.go
│   │   │   └── subscription.go
│   │   ├── graph/            # GraphQL resolvers
│   │   ├── handlers/         # HTTP handlers
│   │   ├── middleware/       # Auth, logging, etc.
│   │   ├── repository/       # Data access layer
│   │   └── service/          # Business logic
│   ├── migrations/           # SQL migrations
│   ├── scripts/              # Utility scripts
│   ├── Dockerfile
│   ├── go.mod
│   └── Makefile
│
├── frontend/                   # Next.js PWA
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   ├── pages/            # Route pages
│   │   ├── hooks/            # Custom React hooks
│   │   ├── store/            # Redux store
│   │   └── utils/            # Helper functions
│   ├── public/               # Static assets
│   ├── Dockerfile
│   └── package.json
│
├── admin-backend/              # Admin API (Go)
├── admin-frontend/             # Admin Dashboard (Next.js)
├── website/                    # Marketing site (Static HTML)
│
└── docker-compose.yml          # Full stack orchestration
```

---

## 🚀 Quick Start

### Prerequisites
- Docker & Docker Compose
- Go 1.24+ (for local development)
- Node.js 20+ (for local development)

### Run with Docker

```bash
# Clone the repository
git clone https://github.com/Ahmed-Maatoug/HEAL.git
cd HEAL

# Start all services
docker-compose up -d

# Access the application
# Frontend: http://localhost:3000
# Backend API: http://localhost:8080
# GraphQL Playground: http://localhost:8080/graphql
```

### Local Development

```bash
# Backend
cd backend
cp .env.example .env
go mod download
make run

# Frontend
cd frontend
npm install
npm run dev
```

---

## 📊 Database Schema

The application uses PostgreSQL with the following core entities:

- **Users** - Student accounts with authentication
- **Courses** - Medical curriculum content
- **CourseProgress** - Learning progress tracking
- **Exams** - Assessment questions and results
- **Flashcards** - Study cards with spaced repetition
- **MindMaps** - Visual knowledge graphs
- **Notes & Highlights** - User annotations
- **Subscriptions** - Access tier management
- **Gamification** - Points, badges, achievements

---

## 🔐 Security Features

- **JWT Authentication** with refresh tokens
- **Two-Factor Authentication** (TOTP-based)
- **Password hashing** with bcrypt
- **Rate limiting** and request throttling
- **CORS protection**
- **SQL injection prevention** via parameterized queries
- **Input validation** on all endpoints

---

## 📈 API Examples

### GraphQL Queries

```graphql
# Get user's course progress
query GetProgress {
  courseProgress(userId: "123") {
    courseId
    completedLessons
    totalLessons
    percentComplete
  }
}

# Get flashcards for review
query GetFlashcards($courseId: ID!) {
  flashcards(courseId: $courseId, dueForReview: true) {
    id
    front
    back
    nextReview
  }
}
```

---

## 🎯 Roadmap

- [x] Core authentication system
- [x] Course management
- [x] Exam system with QCM
- [x] Flashcard system
- [x] Mind map builder
- [x] Study planner
- [x] Gamification engine
- [x] Subscription management
- [ ] AI-powered content recommendations
- [ ] Mobile app (React Native)
- [ ] Video lessons integration
- [ ] Collaborative study groups

---

## 👨‍💻 Author

**Ahmed Maatoug**
- GitHub: [@Ahmed-Maatoug](https://github.com/Ahmed-Maatoug)
- Location: Tunisia
- Open to remote opportunities

---

## 📄 License

This project is proprietary software. All rights reserved.

---

<div align="center">

**Built with ❤️ for Healthcare Education**

</div>
