# Features Directory

This directory contains feature modules following a **domain-driven architecture**. Each feature is self-contained with its own components, hooks, services, types, and API slices.

## Structure

```
features/
├── auth/                    # Authentication feature
│   ├── components/         # Feature-specific components
│   ├── hooks/              # Feature-specific hooks
│   ├── services/           # Business logic services
│   ├── types/              # TypeScript types for this feature
│   └── index.ts            # Barrel export
└── [feature-name]/          # Other features follow the same pattern
```

## Creating a New Feature

1. Create a new directory with your feature name (e.g., `users`, `dashboard`, `settings`)
2. Create the following subdirectories:
   - `components/` - Feature-specific React components
   - `hooks/` - Custom hooks for this feature
   - `services/` - Business logic and data transformations
   - `types/` - TypeScript interfaces and types
3. Create an `index.ts` file for barrel exports:

```typescript
// features/[feature-name]/index.ts
export * from "./types";
export * from "./hooks";
export * from "./components";
```

4. Create API slice in `src/api/slices/[feature]Api.ts` if needed
5. Create Redux slice in `src/store/slices/[feature]Slice.ts` if needed

## Best Practices

- **Keep features isolated**: A feature should not directly import from another feature
- **Use shared directory**: For code shared across features, use `src/shared/`
- **Barrel exports**: Always export through `index.ts` for clean imports
- **Type safety**: Define all types in the `types/` directory
- **API calls**: Use RTK Query API slices in `src/api/slices/`

## Example Feature Structure

```typescript
// features/users/types/index.ts
export interface User {
  id: string;
  name: string;
  email: string;
}

// features/users/hooks/useUsers.ts
import { useGetUsersQuery } from "@/api/slices/usersApi";

export function useUsers() {
  const { data, isLoading, error } = useGetUsersQuery();
  return { users: data, isLoading, error };
}

// features/users/components/UserList.tsx
("use client");
import { useUsers } from "../hooks/useUsers";

export function UserList() {
  const { users, isLoading } = useUsers();
  // ... component implementation
}
```
