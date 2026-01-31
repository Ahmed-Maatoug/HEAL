import { baseApi } from "./baseApi";
import type { User } from "@/features/auth/types";

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: number;
    email: string;
    firstName: string;
    lastName: string;
    role: string;
  };
}

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<AuthResponse, LoginRequest>({
      query: (credentials) => ({
        url: "/auth/login",
        method: "POST",
        body: credentials,
      }),
      transformResponse: (response: { success: boolean; data: AuthResponse }) =>
        response.data,
      invalidatesTags: ["Auth"],
    }),

    register: builder.mutation<AuthResponse, RegisterRequest>({
      query: (data) => ({
        url: "/auth/register",
        method: "POST",
        body: data,
      }),
      transformResponse: (response: { success: boolean; data: AuthResponse }) =>
        response.data,
      invalidatesTags: ["Auth"],
    }),

    logout: builder.mutation<void, void>({
      query: () => ({
        url: "/auth/logout",
        method: "POST",
      }),
      invalidatesTags: ["Auth", "User"],
    }),

    refreshToken: builder.mutation<
      { accessToken: string },
      { refreshToken: string }
    >({
      query: (data) => ({
        url: "/auth/refresh",
        method: "POST",
        body: data,
      }),
      transformResponse: (response: {
        success: boolean;
        data: { accessToken: string };
      }) => response.data,
    }),

    getCurrentUser: builder.query<User, void>({
      query: () => "/auth/me",
      transformResponse: (response: { success: boolean; data: User }) =>
        response.data,
      providesTags: ["Auth", "User"],
    }),

    changePassword: builder.mutation<
      boolean,
      { currentPassword: string; newPassword: string }
    >({
      query: (input) => ({
        url: "/graphql",
        method: "POST",
        body: {
          query: `
            mutation ChangePassword($input: ChangePasswordInput!) {
              changePassword(input: $input)
            }
          `,
          variables: { input },
        },
      }),
      transformResponse: (response: { data: { changePassword: boolean } }) =>
        response.data.changePassword,
      invalidatesTags: ["Security"],
    }),

    logoutAll: builder.mutation<void, void>({
      query: () => ({
        url: "/auth/logout-all",
        method: "POST",
      }),
      transformResponse: () => {
        return;
      },
      invalidatesTags: ["Auth", "User"],
    }),

    completeOnboarding: builder.mutation<
      User,
      { userId: number; data: Record<string, unknown> }
    >({
      query: ({ userId, data }) => ({
        url: `/users/${userId}/onboarding/complete`,
        method: "POST",
        body: data,
      }),
      transformResponse: (response: { success: boolean; data: User }) =>
        response.data,
      invalidatesTags: ["User"],
    }),
  }),
});

export const {
  useLoginMutation,
  useRegisterMutation,
  useLogoutMutation,
  useLogoutAllMutation,
  useRefreshTokenMutation,
  useGetCurrentUserQuery,
  useChangePasswordMutation,
  useCompleteOnboardingMutation,
} = authApi;
