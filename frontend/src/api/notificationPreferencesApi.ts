import { baseApi } from "./baseApi";

// Types
export interface NotificationPreferences {
  userId: string;
  // Master channel switches
  emailEnabled: boolean;
  pushEnabled: boolean;
  inAppEnabled: boolean;
  // Security
  securityEmail: boolean;
  securityPush: boolean;
  securityInApp: boolean;
  // Achievements
  achievementsEmail: boolean;
  achievementsPush: boolean;
  achievementsInApp: boolean;
  // Progress
  progressEmail: boolean;
  progressPush: boolean;
  progressInApp: boolean;
  // Reminders
  remindersEmail: boolean;
  remindersPush: boolean;
  remindersInApp: boolean;
  // Content
  contentEmail: boolean;
  contentPush: boolean;
  contentInApp: boolean;
  // Billing
  billingEmail: boolean;
  billingPush: boolean;
  billingInApp: boolean;
  // Social
  socialEmail: boolean;
  socialPush: boolean;
  socialInApp: boolean;
  // Marketing
  marketingEmail: boolean;
  marketingPush: boolean;
  marketingInApp: boolean;
  // Quiet hours
  quietHoursEnabled: boolean;
  quietHoursStart: string;
  quietHoursEnd: string;
  // Digest
  dailyDigestEnabled: boolean;
  weeklyDigestEnabled: boolean;
  digestDay: number;
  digestTime: string;
  // Timestamps
  updatedAt: string;
}

export interface NotificationPreferencesInput {
  // Master channel switches
  emailEnabled?: boolean;
  pushEnabled?: boolean;
  inAppEnabled?: boolean;
  // Security
  securityEmail?: boolean;
  securityPush?: boolean;
  securityInApp?: boolean;
  // Achievements
  achievementsEmail?: boolean;
  achievementsPush?: boolean;
  achievementsInApp?: boolean;
  // Progress
  progressEmail?: boolean;
  progressPush?: boolean;
  progressInApp?: boolean;
  // Reminders
  remindersEmail?: boolean;
  remindersPush?: boolean;
  remindersInApp?: boolean;
  // Content
  contentEmail?: boolean;
  contentPush?: boolean;
  contentInApp?: boolean;
  // Billing
  billingEmail?: boolean;
  billingPush?: boolean;
  billingInApp?: boolean;
  // Social
  socialEmail?: boolean;
  socialPush?: boolean;
  socialInApp?: boolean;
  // Marketing
  marketingEmail?: boolean;
  marketingPush?: boolean;
  marketingInApp?: boolean;
  // Quiet hours
  quietHoursEnabled?: boolean;
  quietHoursStart?: string;
  quietHoursEnd?: string;
  // Digest
  dailyDigestEnabled?: boolean;
  weeklyDigestEnabled?: boolean;
  digestDay?: number;
  digestTime?: string;
}

// GraphQL queries and mutations
const NOTIFICATION_PREFERENCES_QUERY = `
  query NotificationPreferences {
    notificationPreferences {
      userId
      emailEnabled
      pushEnabled
      inAppEnabled
      securityEmail
      securityPush
      securityInApp
      achievementsEmail
      achievementsPush
      achievementsInApp
      progressEmail
      progressPush
      progressInApp
      remindersEmail
      remindersPush
      remindersInApp
      contentEmail
      contentPush
      contentInApp
      billingEmail
      billingPush
      billingInApp
      socialEmail
      socialPush
      socialInApp
      marketingEmail
      marketingPush
      marketingInApp
      quietHoursEnabled
      quietHoursStart
      quietHoursEnd
      dailyDigestEnabled
      weeklyDigestEnabled
      digestDay
      digestTime
      updatedAt
    }
  }
`;

const UPDATE_NOTIFICATION_PREFERENCES_MUTATION = `
  mutation UpdateNotificationPreferences($input: NotificationPreferencesInput!) {
    updateNotificationPreferences(input: $input) {
      userId
      emailEnabled
      pushEnabled
      inAppEnabled
      securityEmail
      securityPush
      securityInApp
      achievementsEmail
      achievementsPush
      achievementsInApp
      progressEmail
      progressPush
      progressInApp
      remindersEmail
      remindersPush
      remindersInApp
      contentEmail
      contentPush
      contentInApp
      billingEmail
      billingPush
      billingInApp
      socialEmail
      socialPush
      socialInApp
      marketingEmail
      marketingPush
      marketingInApp
      quietHoursEnabled
      quietHoursStart
      quietHoursEnd
      dailyDigestEnabled
      weeklyDigestEnabled
      digestDay
      digestTime
      updatedAt
    }
  }
`;

const RESET_NOTIFICATION_PREFERENCES_MUTATION = `
  mutation ResetNotificationPreferences {
    resetNotificationPreferences {
      userId
      emailEnabled
      pushEnabled
      inAppEnabled
      securityEmail
      securityPush
      securityInApp
      achievementsEmail
      achievementsPush
      achievementsInApp
      progressEmail
      progressPush
      progressInApp
      remindersEmail
      remindersPush
      remindersInApp
      contentEmail
      contentPush
      contentInApp
      billingEmail
      billingPush
      billingInApp
      socialEmail
      socialPush
      socialInApp
      marketingEmail
      marketingPush
      marketingInApp
      quietHoursEnabled
      quietHoursStart
      quietHoursEnd
      dailyDigestEnabled
      weeklyDigestEnabled
      digestDay
      digestTime
      updatedAt
    }
  }
`;

export const notificationPreferencesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Get notification preferences
    getNotificationPreferences: builder.query<NotificationPreferences, void>({
      query: () => ({
        url: "/graphql",
        method: "POST",
        body: {
          query: NOTIFICATION_PREFERENCES_QUERY,
        },
      }),
      transformResponse: (response: {
        data: { notificationPreferences: NotificationPreferences };
      }) => response.data.notificationPreferences,
      providesTags: ["Notification"],
    }),

    // Update notification preferences
    updateNotificationPreferences: builder.mutation<
      NotificationPreferences,
      NotificationPreferencesInput
    >({
      query: (input) => ({
        url: "/graphql",
        method: "POST",
        body: {
          query: UPDATE_NOTIFICATION_PREFERENCES_MUTATION,
          variables: { input },
        },
      }),
      transformResponse: (response: {
        data: { updateNotificationPreferences: NotificationPreferences };
      }) => response.data.updateNotificationPreferences,
      invalidatesTags: ["Notification"],
    }),

    // Reset notification preferences to defaults
    resetNotificationPreferences: builder.mutation<NotificationPreferences, void>({
      query: () => ({
        url: "/graphql",
        method: "POST",
        body: {
          query: RESET_NOTIFICATION_PREFERENCES_MUTATION,
        },
      }),
      transformResponse: (response: {
        data: { resetNotificationPreferences: NotificationPreferences };
      }) => response.data.resetNotificationPreferences,
      invalidatesTags: ["Notification"],
    }),
  }),
});

export const {
  useGetNotificationPreferencesQuery,
  useUpdateNotificationPreferencesMutation,
  useResetNotificationPreferencesMutation,
} = notificationPreferencesApi;
