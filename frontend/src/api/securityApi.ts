import { baseApi } from "./baseApi";

// Types
export interface SecurityStatus {
  hasPassword: boolean;
  hasSocialAccounts: boolean;
  socialProviders: string[];
  twoFactorEnabled: boolean;
}

export interface TOTPSetupResponse {
  secret: string;
  qrCodeUrl: string;
}

export interface ResetAccountResult {
  success: boolean;
  tablesCleared: string[];
}

// GraphQL queries and mutations
const SECURITY_STATUS_QUERY = `
  query SecurityStatus {
    securityStatus {
      hasPassword
      hasSocialAccounts
      socialProviders
      twoFactorEnabled
    }
  }
`;

const TWO_FACTOR_ENABLED_QUERY = `
  query TwoFactorEnabled {
    twoFactorEnabled
  }
`;

const SET_PASSWORD_MUTATION = `
  mutation SetPassword($input: SetPasswordInput!) {
    setPassword(input: $input)
  }
`;

const GENERATE_TOTP_SECRET_MUTATION = `
  mutation GenerateTOTPSecret {
    generateTOTPSecret {
      secret
      qrCodeUrl
    }
  }
`;

const ENABLE_TWO_FACTOR_MUTATION = `
  mutation EnableTwoFactor($input: EnableTwoFactorInput!) {
    enableTwoFactor(input: $input)
  }
`;

const DISABLE_TWO_FACTOR_MUTATION = `
  mutation DisableTwoFactor($input: DisableTwoFactorInput!) {
    disableTwoFactor(input: $input)
  }
`;

const RESET_ACCOUNT_MUTATION = `
  mutation ResetAccount($input: ResetAccountInput!) {
    resetAccount(input: $input) {
      success
      tablesCleared
    }
  }
`;

const INITIATE_TWO_FACTOR_RECOVERY_MUTATION = `
  mutation InitiateTwoFactorRecovery($email: String!) {
    initiateTwoFactorRecovery(email: $email)
  }
`;

const COMPLETE_TWO_FACTOR_RECOVERY_MUTATION = `
  mutation CompleteTwoFactorRecovery($token: String!) {
    completeTwoFactorRecovery(token: $token)
  }
`;

export const securityApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Get security status (password, social accounts, 2FA)
    getSecurityStatus: builder.query<SecurityStatus, void>({
      query: () => ({
        url: "/graphql",
        method: "POST",
        body: {
          query: SECURITY_STATUS_QUERY,
        },
      }),
      transformResponse: (response: { data: { securityStatus: SecurityStatus } }) =>
        response.data.securityStatus,
      providesTags: ["Security"],
    }),

    // Check if 2FA is enabled
    getTwoFactorEnabled: builder.query<boolean, void>({
      query: () => ({
        url: "/graphql",
        method: "POST",
        body: {
          query: TWO_FACTOR_ENABLED_QUERY,
        },
      }),
      transformResponse: (response: { data: { twoFactorEnabled: boolean } }) =>
        response.data.twoFactorEnabled,
      providesTags: ["Security"],
    }),

    // Set password for social-only users
    setPassword: builder.mutation<boolean, { newPassword: string; confirmPassword: string }>({
      query: (input) => ({
        url: "/graphql",
        method: "POST",
        body: {
          query: SET_PASSWORD_MUTATION,
          variables: { input },
        },
      }),
      transformResponse: (response: { data: { setPassword: boolean } }) =>
        response.data.setPassword,
      invalidatesTags: ["Security"],
    }),

    // Generate TOTP secret for 2FA setup
    generateTOTPSecret: builder.mutation<TOTPSetupResponse, void>({
      query: () => ({
        url: "/graphql",
        method: "POST",
        body: {
          query: GENERATE_TOTP_SECRET_MUTATION,
        },
      }),
      transformResponse: (response: { data: { generateTOTPSecret: TOTPSetupResponse } }) =>
        response.data.generateTOTPSecret,
    }),

    // Enable 2FA with verification code
    enableTwoFactor: builder.mutation<boolean, { code: string }>({
      query: (input) => ({
        url: "/graphql",
        method: "POST",
        body: {
          query: ENABLE_TWO_FACTOR_MUTATION,
          variables: { input },
        },
      }),
      transformResponse: (response: { data: { enableTwoFactor: boolean } }) =>
        response.data.enableTwoFactor,
      invalidatesTags: ["Security"],
    }),

    // Disable 2FA with verification code
    disableTwoFactor: builder.mutation<boolean, { code?: string }>({
      query: (input) => ({
        url: "/graphql",
        method: "POST",
        body: {
          query: DISABLE_TWO_FACTOR_MUTATION,
          variables: { input },
        },
      }),
      transformResponse: (response: { data: { disableTwoFactor: boolean } }) =>
        response.data.disableTwoFactor,
      invalidatesTags: ["Security"],
    }),

    // Reset account progress
    resetAccount: builder.mutation<ResetAccountResult, { confirmationEmail: string }>({
      query: (input) => ({
        url: "/graphql",
        method: "POST",
        body: {
          query: RESET_ACCOUNT_MUTATION,
          variables: { input },
        },
      }),
      transformResponse: (response: { data: { resetAccount: ResetAccountResult } }) =>
        response.data.resetAccount,
    }),

    // Initiate 2FA email recovery
    initiateTwoFactorRecovery: builder.mutation<boolean, { email: string }>({
      query: ({ email }) => ({
        url: "/graphql",
        method: "POST",
        body: {
          query: INITIATE_TWO_FACTOR_RECOVERY_MUTATION,
          variables: { email },
        },
      }),
      transformResponse: (response: { data: { initiateTwoFactorRecovery: boolean } }) =>
        response.data.initiateTwoFactorRecovery,
    }),

    // Complete 2FA email recovery
    completeTwoFactorRecovery: builder.mutation<boolean, { token: string }>({
      query: ({ token }) => ({
        url: "/graphql",
        method: "POST",
        body: {
          query: COMPLETE_TWO_FACTOR_RECOVERY_MUTATION,
          variables: { token },
        },
      }),
      transformResponse: (response: { data: { completeTwoFactorRecovery: boolean } }) =>
        response.data.completeTwoFactorRecovery,
      invalidatesTags: ["Security"],
    }),
  }),
});

export const {
  useGetSecurityStatusQuery,
  useGetTwoFactorEnabledQuery,
  useSetPasswordMutation,
  useGenerateTOTPSecretMutation,
  useEnableTwoFactorMutation,
  useDisableTwoFactorMutation,
  useResetAccountMutation,
  useInitiateTwoFactorRecoveryMutation,
  useCompleteTwoFactorRecoveryMutation,
} = securityApi;
