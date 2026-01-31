# MedApp Frontend

A modern, scalable Next.js 15 frontend application built with TypeScript, Tailwind CSS, shadcn/ui, Redux Toolkit with RTK Query, and enterprise-grade features.

## Features

- ⚡ **Next.js 15** with App Router
- 🎨 **Tailwind CSS** with dark mode support
- 🧩 **shadcn/ui** component library
- 🔄 **Redux Toolkit** with RTK Query for state management and API calls
- 🔐 **Custom Authentication** with protected routes
- 📱 **PWA** support with offline capabilities
- 🐛 **Sentry** error tracking
- 🎯 **TypeScript** with strict mode
- 🏗️ **Module Architecture** for scalability
- 🪝 **Husky** git hooks with lint-staged
- ✨ **ESLint & Prettier** for code quality

## Documentation

- **[ARCHITECTURE.md](./ARCHITECTURE.md)** - Comprehensive architecture overview
- **[CONTRIBUTING.md](./CONTRIBUTING.md)** - Contribution guidelines
- **[src/features/README.md](./src/features/README.md)** - Feature module guide
- **[src/shared/README.md](./src/shared/README.md)** - Shared code guide
- **[src/store/README.md](./src/store/README.md)** - State management guide
- **[src/api/README.md](./src/api/README.md)** - API layer guide

## Project Structure

```
medapp-frontend/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── (auth)/            # Auth route group
│   │   ├── (dashboard)/       # Dashboard route group
│   │   ├── layout.tsx         # Root layout with providers
│   │   └── globals.css        # Global styles
│   ├── features/              # Feature modules (domain-driven)
│   │   ├── auth/
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   ├── services/
│   │   │   └── types/
│   │   └── [other-features]/
│   ├── shared/                # Shared across features
│   │   ├── components/        # Reusable UI components
│   │   ├── hooks/             # Shared React hooks
│   │   ├── utils/             # Utility functions
│   │   ├── lib/               # Third-party integrations
│   │   ├── constants/         # App constants
│   │   └── types/              # Global TypeScript types
│   ├── store/                 # Redux store configuration
│   │   ├── slices/            # Redux slices
│   │   ├── middleware/
│   │   └── store.ts
│   ├── api/                   # RTK Query API layer
│   │   ├── baseApi.ts         # Base RTK Query API slice
│   │   └── slices/            # Feature-based API slices
│   └── styles/                # Additional styles
├── public/                    # Static assets
├── .husky/                    # Git hooks
└── components.json            # shadcn/ui config
```

## Getting Started

### Prerequisites

- Node.js 20.x or higher
- pnpm (install with `npm install -g pnpm` or `corepack enable`)

### Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd medapp-frontend
```

2. Install dependencies:

```bash
pnpm install
```

3. Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_API_URL=http://localhost:3000/api
NEXT_PUBLIC_SENTRY_DSN=your-sentry-dsn
SENTRY_ORG=your-sentry-org
SENTRY_PROJECT=your-sentry-project
NODE_ENV=development
```

4. Run the development server:

```bash
pnpm dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

- `pnpm dev` - Start development server
- `pnpm build` - Build for production
- `pnpm start` - Start production server
- `pnpm lint` - Run ESLint
- `pnpm lint:fix` - Fix ESLint errors
- `pnpm format` - Format code with Prettier
- `pnpm format:check` - Check code formatting
- `pnpm type-check` - Run TypeScript type checking

## Tech Stack

### Core

- **Next.js 15** - React framework with App Router
- **React 19** - UI library
- **TypeScript** - Type safety

### Styling

- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui** - High-quality component library
- **next-themes** - Dark mode support

### State Management

- **Redux Toolkit** - State management
- **RTK Query** - Data fetching and caching

### Development Tools

- **ESLint** - Code linting
- **Prettier** - Code formatting
- **Husky** - Git hooks
- **lint-staged** - Run linters on staged files

### Monitoring

- **Sentry** - Error tracking and monitoring

### PWA

- **next-pwa** - Progressive Web App support

## Architecture

### Module Architecture

The project follows a feature-based module architecture where each feature is self-contained with its own:

- Components
- Hooks
- Services
- Types
- API slices (RTK Query)

### State Management

- **Redux Toolkit** for global state
- **RTK Query** for server state and API calls
- Local component state for UI-specific state

### API Layer

RTK Query is used for all API calls with:

- Automatic caching
- Request deduplication
- Optimistic updates
- Cache invalidation

## Environment Variables

Create a `.env.local` file with the following variables:

- `NEXT_PUBLIC_API_URL` - Backend API URL
- `NEXT_PUBLIC_SENTRY_DSN` - Sentry DSN (optional)
- `SENTRY_ORG` - Sentry organization (optional)
- `SENTRY_PROJECT` - Sentry project (optional)
- `NODE_ENV` - Environment (development/production)

## Git Hooks

Husky is configured to run:

- **pre-commit**: Lint and format staged files using lint-staged

## Contributing

1. Create a feature branch
2. Make your changes
3. Ensure all tests pass and code is linted
4. Commit your changes (hooks will run automatically)
5. Push to your branch
6. Create a pull request

## License

[Your License Here]
