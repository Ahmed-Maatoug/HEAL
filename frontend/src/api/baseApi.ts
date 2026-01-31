import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type {
  BaseQueryFn,
  FetchArgs,
  FetchBaseQueryError,
} from "@reduxjs/toolkit/query";
import { getAccessToken, getRefreshToken, setTokens, clearTokens } from "@/lib/apollo";

/**
 * Base API configuration for RTK Query
 *
 * Uses our custom JWT tokens stored in localStorage.
 * Apollo Client is the primary GraphQL client, but RTK Query is kept
 * for REST endpoints and cache management compatibility.
 */

const getBaseUrl = () => {
  const apiUrl = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"
  ).replace(/\/$/, "");
  return apiUrl.endsWith("/v1") ? apiUrl : `${apiUrl}/v1`;
};

const baseQuery = fetchBaseQuery({
  baseUrl: getBaseUrl(),
  credentials: "include",
  prepareHeaders: async (headers, { getState }) => {
    // Get token from Redux store (primary - fastest)
    const state = getState() as { auth?: { accessToken?: string | null } };
    let token = state.auth?.accessToken;

    // Fallback: Use token from localStorage
    if (!token && typeof window !== "undefined") {
      token = getAccessToken();
    }

    if (token) {
      headers.set("authorization", `Bearer ${token}`);
    }
    return headers;
  },
});

const baseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  let result = await baseQuery(args, api, extraOptions);

  // Handle 401 errors - token expired or invalid
  if (result.error && result.error.status === 401) {
    // Try to refresh the token
    if (typeof window !== "undefined") {
      try {
        const refreshToken = getRefreshToken();

        if (refreshToken) {
          // Call the refresh token endpoint
          const refreshResult = await fetch(
            `${process.env.NEXT_PUBLIC_GRAPHQL_URL || "http://localhost:8080/graphql"}`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                query: `
                  mutation RefreshToken($refreshToken: String!) {
                    refreshToken(refreshToken: $refreshToken) {
                      accessToken
                      refreshToken
                    }
                  }
                `,
                variables: { refreshToken },
              }),
            }
          );

          const refreshData = await refreshResult.json();

          if (refreshData.data?.refreshToken) {
            const { accessToken, refreshToken: newRefreshToken } =
              refreshData.data.refreshToken;

            // Update tokens
            setTokens(accessToken, newRefreshToken);

            // Retry the original request with the new token
            result = await baseQuery(args, api, extraOptions);
          } else {
            // Refresh failed, clear tokens and redirect to login
            clearTokens();
            window.location.href = "/login";
          }
        } else {
          // No refresh token, redirect to login
          clearTokens();
          window.location.href = "/login";
        }
      } catch {
        // Error refreshing, redirect to login
        clearTokens();
        window.location.href = "/login";
      }
    }
  }

  return result;
};

// Clear token cache on logout
export function clearTokenCache() {
  clearTokens();
}

export const baseApi = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithReauth,
  tagTypes: [
    "Auth",
    "User",
    "Security",
    "Specialty",
    "Module",
    "Chapter",
    "Lesson",
    "Exam",
    "Question",
    "Progress",
    "Flashcard",
    "FlashcardSettings",
    "Note",
    "Subscription",
    "Payment",
    "Analytics",
    "Notification",
    "CertificationSeries",
    "QBank",
    "Dashboard",
    "ExamSession",
    "Leaderboard",
    "UserRank",
    "UserBadges",
    "StarHistory",
    "MindMap",
    "Constellation",
    "MindMapFavorites",
    "MyMindMaps",
  ],
  // Global RTK Query config for better caching
  keepUnusedDataFor: 300, // Keep cached data for 5 minutes
  refetchOnMountOrArgChange: 120, // Only refetch if data is older than 2 minutes
  refetchOnFocus: false, // Don't refetch when window regains focus
  refetchOnReconnect: false, // Don't refetch on reconnect
  endpoints: () => ({}),
});
