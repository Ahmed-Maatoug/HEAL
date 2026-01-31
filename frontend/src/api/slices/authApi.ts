import { baseApi } from "../baseApi";
import type {
  LoginCredentials,
  RegisterData,
  User,
} from "@/features/auth/types";

type ApiResponse<T> = {
  success: boolean;
  data?: T;
  message?: string;
};

type AuthPayload = {
  user: User;
  accessToken: string;
};

export type OnboardingData = {
  classLevel?: string;
  primarySpecialtyId?: number;
  preferredLearningStyle?: string;
  academicYear?: number;
  timezone?: string;
};

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<AuthPayload, LoginCredentials>({
      query: (credentials) => ({
        url: "/auth/login",
        method: "POST",
        body: credentials,
      }),
      transformResponse: (response: ApiResponse<AuthPayload>) =>
        response.data as AuthPayload,
      invalidatesTags: ["User", "Auth"],
    }),
    register: builder.mutation<AuthPayload, RegisterData>({
      query: (data) => ({
        url: "/auth/register",
        method: "POST",
        body: data,
      }),
      transformResponse: (response: ApiResponse<AuthPayload>) =>
        response.data as AuthPayload,
      invalidatesTags: ["User", "Auth"],
    }),
    refresh: builder.mutation<{ accessToken: string }, void>({
      query: () => ({
        url: "/auth/refresh",
        method: "POST",
      }),
      transformResponse: (response: ApiResponse<{ accessToken: string }>) =>
        response.data as { accessToken: string },
      invalidatesTags: ["Auth"],
    }),
    logout: builder.mutation<void, void>({
      query: () => ({
        url: "/auth/logout",
        method: "POST",
      }),
      invalidatesTags: ["User", "Auth"],
    }),
    logoutAll: builder.mutation<void, void>({
      query: () => ({
        url: "/auth/logout-all",
        method: "POST",
      }),
      invalidatesTags: ["User", "Auth"],
    }),
    getCurrentUser: builder.query<User, void>({
      query: () => "/auth/me",
      transformResponse: (response: ApiResponse<User>) => response.data as User,
      providesTags: ["User"],
    }),
    completeOnboarding: builder.mutation<User, { userId: number; data: OnboardingData }>({
      query: ({ userId, data }) => ({
        url: `/users/${userId}/onboarding/complete`,
        method: "POST",
        body: data,
      }),
      transformResponse: (response: ApiResponse<User>) => response.data as User,
      invalidatesTags: ["User"],
    }),
  }),
});

export const {
  useLoginMutation,
  useRegisterMutation,
  useRefreshMutation,
  useLogoutMutation,
  useLogoutAllMutation,
  useGetCurrentUserQuery,
  useCompleteOnboardingMutation,
} = authApi;
