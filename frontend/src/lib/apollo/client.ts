import type { Store } from "@reduxjs/toolkit";

// Storage keys for tokens
const ACCESS_TOKEN_KEY = "heal_access_token";
const REFRESH_TOKEN_KEY = "heal_refresh_token";

// Redux store reference for token access
let reduxStore: Store | null = null;

export const setReduxStore = (store: Store) => {
  reduxStore = store;
};

// Token management functions
export const getAccessToken = (): string | null => {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(ACCESS_TOKEN_KEY);
};

export const getRefreshToken = (): string | null => {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(REFRESH_TOKEN_KEY);
};

export const setTokens = (accessToken: string, refreshToken: string): void => {
  if (typeof window === "undefined") return;
  localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
};

export const clearTokens = (): void => {
  if (typeof window === "undefined") return;
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
};

// GraphQL fetch helper for use in components
export async function graphqlFetch<T>(
  query: string,
  variables?: Record<string, unknown>,
  token?: string | null
): Promise<T> {
  // Priority: 1. Passed token, 2. Redux store, 3. localStorage
  let authToken = token || null;

  if (!authToken && reduxStore) {
    const state = reduxStore.getState() as { auth?: { accessToken?: string | null } };
    authToken = state.auth?.accessToken || null;
  }

  if (!authToken) {
    authToken = getAccessToken();
  }

  const response = await fetch(
    process.env.NEXT_PUBLIC_GRAPHQL_URL || "http://localhost:8080/graphql",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      },
      body: JSON.stringify({ query, variables }),
    }
  );

  const result = await response.json();

  if (result.errors) {
    // Handle authentication errors
    if (result.errors.some((e: { extensions?: { code?: string }; message?: string }) =>
      e.extensions?.code === "UNAUTHENTICATED" || e.message === "unauthorized"
    )) {
      clearTokens();
      if (typeof window !== "undefined") {
        window.location.href = "/login";
      }
    }
    throw new Error(result.errors[0]?.message || "GraphQL error");
  }

  return result.data;
}
