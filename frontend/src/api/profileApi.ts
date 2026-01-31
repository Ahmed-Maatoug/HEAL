import { baseApi } from "./baseApi";
import type { User } from "@/features/auth/types";

// Types
export interface ConnectedAccount {
  provider: string;
  email?: string | null;
  connectedAt: string;
}

export interface AccountInfo {
  createdAt: string;
  lastLoginAt?: string | null;
  emailVerified: boolean;
  connectedAccounts: ConnectedAccount[];
}

export interface UpdateStudentProfileInput {
  firstName?: string;
  lastName?: string;
  faculty?: string;
  studentStatus?: string;
  promotion?: string;
  specialty?: string;
}

// GraphQL queries and mutations
const ACCOUNT_INFO_QUERY = `
  query AccountInfo {
    accountInfo {
      createdAt
      lastLoginAt
      emailVerified
      connectedAccounts {
        provider
        email
        connectedAt
      }
    }
  }
`;

const ME_QUERY = `
  query Me {
    me {
      id
      email
      firstName
      lastName
      profilePictureUrl
      createdAt
      lastLoginAt
      student {
        id
        faculty
        studentStatus
        promotion
        specialty
      }
    }
  }
`;

const UPDATE_STUDENT_PROFILE_MUTATION = `
  mutation UpdateStudentProfile($input: UpdateStudentProfileInput!) {
    updateStudentProfile(input: $input) {
      id
      email
      firstName
      lastName
      profilePictureUrl
      student {
        id
        faculty
        studentStatus
        promotion
        specialty
      }
    }
  }
`;

// Get the GraphQL URL (without /v1 prefix)
const getGraphqlUrl = () => {
  const apiUrl = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"
  ).replace(/\/$/, "");
  return `${apiUrl}/graphql`;
};

export const profileApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Get current user with student profile
    getMeWithProfile: builder.query<User, void>({
      queryFn: async (_arg, _api, _extraOptions, baseQuery) => {
        const result = await fetch(getGraphqlUrl(), {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("accessToken") || ""}`,
          },
          body: JSON.stringify({ query: ME_QUERY }),
        });
        const data = await result.json();
        if (data.errors) {
          return { error: { status: 400, data: data.errors } };
        }
        return { data: data.data.me };
      },
      providesTags: ["User", "Auth"],
    }),

    // Get account info (created date, last login, connected accounts)
    getAccountInfo: builder.query<AccountInfo, void>({
      queryFn: async (_arg, _api, _extraOptions, baseQuery) => {
        const result = await fetch(getGraphqlUrl(), {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("accessToken") || ""}`,
          },
          body: JSON.stringify({ query: ACCOUNT_INFO_QUERY }),
        });
        const data = await result.json();
        if (data.errors) {
          return { error: { status: 400, data: data.errors } };
        }
        return { data: data.data.accountInfo };
      },
      providesTags: ["User"],
    }),

    // Update student profile (user info + academic info)
    updateStudentProfile: builder.mutation<User, UpdateStudentProfileInput>({
      queryFn: async (input, _api, _extraOptions, baseQuery) => {
        const result = await fetch(getGraphqlUrl(), {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("accessToken") || ""}`,
          },
          body: JSON.stringify({
            query: UPDATE_STUDENT_PROFILE_MUTATION,
            variables: { input },
          }),
        });
        const data = await result.json();
        if (data.errors) {
          return { error: { status: 400, data: data.errors } };
        }
        return { data: data.data.updateStudentProfile };
      },
      invalidatesTags: ["User", "Auth"],
    }),
  }),
});

export const {
  useGetMeWithProfileQuery,
  useGetAccountInfoQuery,
  useUpdateStudentProfileMutation,
} = profileApi;
