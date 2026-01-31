# API Directory

This directory contains RTK Query API configuration and endpoint definitions.

## Structure

```
api/
├── baseApi.ts        # Base RTK Query API slice with configuration
└── slices/           # Feature-based API slices
    ├── authApi.ts
    └── [feature]Api.ts
```

## RTK Query Setup

The base API is configured with:

- **Base URL** from environment variables
- **Authentication headers** via `prepareHeaders`
- **Error handling** for 401 responses
- **Tag-based cache invalidation**

## Creating an API Slice

1. Create a new file in `api/slices/`:

```typescript
// api/slices/usersApi.ts
import { baseApi } from "../baseApi";
import type { User } from "@/features/users/types";

export const usersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getUsers: builder.query<User[], void>({
      query: () => "/users",
      providesTags: ["Users"],
    }),
    getUserById: builder.query<User, string>({
      query: (id) => `/users/${id}`,
      providesTags: (result, error, id) => [{ type: "Users", id }],
    }),
    createUser: builder.mutation<User, Partial<User>>({
      query: (body) => ({
        url: "/users",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Users"],
    }),
    updateUser: builder.mutation<User, { id: string; data: Partial<User> }>({
      query: ({ id, data }) => ({
        url: `/users/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: "Users", id }],
    }),
    deleteUser: builder.mutation<void, string>({
      query: (id) => ({
        url: `/users/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error, id) => [{ type: "Users", id }],
    }),
  }),
});

export const {
  useGetUsersQuery,
  useGetUserByIdQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useDeleteUserMutation,
} = usersApi;
```

2. Add the tag type to `baseApi.ts`:

```typescript
export const baseApi = createApi({
  // ...
  tagTypes: ["Auth", "User", "Users"], // Add new tag types here
  // ...
});
```

## Using API Hooks in Components

```typescript
"use client";
import { useGetUsersQuery, useCreateUserMutation } from "@/api/slices/usersApi";

export function UsersList() {
  const { data: users, isLoading, error } = useGetUsersQuery();
  const [createUser, { isLoading: isCreating }] = useCreateUserMutation();

  const handleCreate = async () => {
    try {
      await createUser({ name: "New User", email: "user@example.com" }).unwrap();
    } catch (error) {
      console.error("Failed to create user:", error);
    }
  };

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error loading users</div>;

  return (
    <div>
      {users?.map((user) => (
        <div key={user.id}>{user.name}</div>
      ))}
      <button onClick={handleCreate} disabled={isCreating}>
        Create User
      </button>
    </div>
  );
}
```

## Cache Tags

RTK Query uses tags for cache invalidation:

- **Provides tags**: What data this query provides
- **Invalidates tags**: What data should be refetched after mutation

Example:

```typescript
providesTags: ["Users"]; // This query provides Users data
invalidatesTags: ["Users"]; // This mutation invalidates Users cache
```

## Best Practices

- **One API slice per feature**: Keep related endpoints together
- **Use tags for cache management**: Properly tag queries and mutations
- **Handle errors**: Always handle loading and error states
- **Optimistic updates**: Use for better UX when appropriate
- **Type safety**: Define request/response types in feature `types/` directory

## Environment Configuration

The base URL is configured via `NEXT_PUBLIC_API_URL` environment variable:

```env
NEXT_PUBLIC_API_URL=http://localhost:3000/api
```
