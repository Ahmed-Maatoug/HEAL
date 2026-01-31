import { baseApi } from "./baseApi";
import type { User } from "@/features/auth/types";

export interface UpdateUserRequest {
  id: number;
  data: {
    firstName?: string;
    lastName?: string;
    phoneNumber?: string;
    profilePictureUrl?: string;
  };
}

export interface UploadAvatarResponse {
  success: boolean;
  message: string;
  data: {
    fileUrl: string;
  };
}

export interface ResetAccountRequest {
  confirmationEmail: string;
}

export interface ResetAccountResponse {
  success: boolean;
  message: string;
  data: {
    tablesCleared: string[];
  };
}

export const usersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getUser: builder.query<User, number>({
      query: (id) => `/users/${id}`,
      transformResponse: (response: { success: boolean; data: User }) =>
        response.data,
      providesTags: (result, error, id) => [{ type: "User", id }],
    }),
    updateUser: builder.mutation<User, UpdateUserRequest>({
      query: ({ id, data }) => ({
        url: `/users/${id}`,
        method: "PUT",
        body: data,
      }),
      transformResponse: (response: { success: boolean; data: User }) =>
        response.data,
      invalidatesTags: (result, error, { id }) => [
        { type: "User", id },
        { type: "Notification", id: "LIST" },
        "Auth",
      ],
    }),
    uploadAvatar: builder.mutation<
      UploadAvatarResponse,
      { userId: number; file: File }
    >({
      query: ({ userId, file }) => {
        const formData = new FormData();
        formData.append("file", file);
        return {
          url: `/storage/upload/avatar/${userId}`,
          method: "POST",
          body: formData,
        };
      },
      invalidatesTags: (result, error, { userId }) => [
        { type: "User", id: userId },
        "Auth",
      ],
    }),
    deleteAvatar: builder.mutation<void, number>({
      query: (userId) => ({
        url: `/storage/avatar/${userId}`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error, userId) => [
        { type: "User", id: userId },
        "Auth",
      ],
    }),
    resetAccount: builder.mutation<ResetAccountResponse, ResetAccountRequest>({
      query: (data) => ({
        url: `/users/reset-account`,
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["User", "Progress", "Analytics"],
    }),
  }),
});

export const {
  useGetUserQuery,
  useUpdateUserMutation,
  useUploadAvatarMutation,
  useDeleteAvatarMutation,
  useResetAccountMutation,
} = usersApi;
