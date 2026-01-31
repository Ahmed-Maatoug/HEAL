# Store Directory

This directory contains Redux Toolkit store configuration, slices, and middleware.

## Structure

```
store/
├── slices/           # Redux slices (feature state)
├── middleware/       # Custom Redux middleware
├── hooks.ts          # Typed Redux hooks
├── store.ts          # Store configuration
└── StoreProvider.tsx  # React provider component
```

## Redux Toolkit Setup

The store is configured with:

- **RTK Query** for API calls (configured in `src/api/baseApi.ts`)
- **Redux DevTools** in development mode
- **Typed hooks** for type-safe Redux usage

## Creating a Redux Slice

1. Create a new file in `store/slices/`:

```typescript
// store/slices/exampleSlice.ts
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface ExampleState {
  value: number;
}

const initialState: ExampleState = {
  value: 0,
};

const exampleSlice = createSlice({
  name: "example",
  initialState,
  reducers: {
    increment: (state) => {
      state.value += 1;
    },
    setValue: (state, action: PayloadAction<number>) => {
      state.value = action.payload;
    },
  },
});

export const { increment, setValue } = exampleSlice.actions;
export default exampleSlice.reducer;
```

2. Add the reducer to `store.ts`:

```typescript
import exampleSlice from "./slices/exampleSlice";

export const makeStore = () => {
  return configureStore({
    reducer: {
      [baseApi.reducerPath]: baseApi.reducer,
      auth: authSlice,
      example: exampleSlice, // Add here
    },
    // ...
  });
};
```

## Using Redux in Components

```typescript
"use client";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { increment } from "@/store/slices/exampleSlice";

export function Counter() {
  const count = useAppSelector((state) => state.example.value);
  const dispatch = useAppDispatch();

  return (
    <button onClick={() => dispatch(increment())}>
      Count: {count}
    </button>
  );
}
```

## RTK Query vs Redux Slices

- **RTK Query**: Use for server state (API calls, caching, synchronization)
- **Redux Slices**: Use for client state (UI state, local data)

## Best Practices

- Keep slices focused on a single domain
- Use RTK Query for all API interactions
- Only use Redux slices for truly global state
- Prefer local component state when possible
- Use typed hooks (`useAppDispatch`, `useAppSelector`)
