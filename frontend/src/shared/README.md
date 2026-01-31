# Shared Directory

This directory contains code that is shared across multiple features. It includes reusable components, utilities, hooks, and constants.

## Structure

```
shared/
├── components/        # Reusable UI components
│   ├── ui/          # shadcn/ui components
│   └── ...          # Custom shared components
├── hooks/           # Shared React hooks
├── utils/           # Utility functions
├── lib/              # Third-party library integrations
├── constants/        # Application constants
├── types/            # Global TypeScript types
└── providers/        # React context providers
```

## Guidelines

### Components (`shared/components/`)

- **UI Components**: shadcn/ui components are in `ui/` subdirectory
- **Custom Components**: Reusable components used across features
- **Examples**: `LoadingSpinner`, `ErrorBoundary`, `ProtectedRoute`, `ThemeToggle`

### Hooks (`shared/hooks/`)

- Hooks that are used by multiple features
- Examples: `useDebounce`, `useLocalStorage`, `useMediaQuery`

### Utils (`shared/utils/`)

- Pure utility functions with no side effects
- Organized by domain: `date.ts`, `validation.ts`, `transform.ts`, `env.ts`
- All utilities are exported through `index.ts`

### Lib (`shared/lib/`)

- Third-party library configurations and wrappers
- Examples: `utils.ts` (cn function for className merging)

### Constants (`shared/constants/`)

- Application-wide constants
- Examples: API endpoints, default values, configuration

### Types (`shared/types/`)

- Global TypeScript types used across the application
- Examples: `env.d.ts` for environment variables

### Providers (`shared/providers/`)

- React context providers
- Examples: `ThemeProvider`, `StoreProvider`

## Usage Example

```typescript
// Import from shared
import { Button } from "@/shared/components/ui/button";
import { formatDate } from "@/shared/utils";
import { validateEmail } from "@/shared/utils/validation";
import { useAuth } from "@/features/auth/hooks/useAuth";
```

## Adding New Shared Code

1. **Components**: Add to `shared/components/` and export through `index.ts`
2. **Hooks**: Add to `shared/hooks/` with descriptive names
3. **Utils**: Add to appropriate file in `shared/utils/` or create new file
4. **Types**: Add to `shared/types/` if used globally
