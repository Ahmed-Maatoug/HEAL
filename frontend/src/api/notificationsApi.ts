import { baseApi } from "./baseApi";
import { getStore } from "@/store/StoreProvider";

// NotificationType - all supported notification types
export type NotificationType =
  // Onboarding
  | "WELCOME"
  | "ONBOARDING_COMPLETE"
  // Security
  | "ACCOUNT_LINKED"
  | "PASSWORD_UPDATED"
  | "PROFILE_UPDATED"
  | "TWO_FACTOR_ENABLED"
  | "TWO_FACTOR_DISABLED"
  | "LOGIN_NEW_DEVICE"
  // Achievement
  | "COURSE_COMPLETED"
  | "SERIES_COMPLETED"
  | "OBJECTIVE_COMPLETED"
  | "LESSON_COMPLETED"
  | "EXAM_COMPLETED"
  | "STREAK_MILESTONE"
  | "FLASHCARD_MASTERY"
  // Billing
  | "PAYMENT_SUCCESS"
  | "SUBSCRIPTION_EXPIRY"
  | "SUBSCRIPTION_UPDATED"
  | "SUBSCRIPTION_RENEWED"
  | "TRIAL_ENDING"
  // System
  | "EXAM_REMINDER"
  | "GRADE_UPDATE"
  | "SYSTEM_ANNOUNCEMENT"
  | "INFO"
  | "WARNING"
  | "ERROR";

// NotificationCategory - groups notification types for filtering
export type NotificationCategory =
  | "ONBOARDING"
  | "SECURITY"
  | "ACHIEVEMENT"
  | "BILLING"
  | "SYSTEM";

export interface Notification {
  id: number;
  userId: number;
  title: string;
  message: string;
  type: NotificationType;
  category: NotificationCategory;
  isRead: boolean;
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  actionUrl?: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
  sentAt?: string;
}

// Database response format (snake_case)
interface DbNotification {
  id: number;
  user_id: number;
  title: string;
  message: string;
  type: NotificationType;
  category?: NotificationCategory;
  is_read: boolean;
  priority: Notification["priority"];
  action_url?: string;
  metadata?: Record<string, unknown>;
  sent_at: string;
}

// Transform snake_case backend response to camelCase frontend format
function transformNotification(n: DbNotification): Notification {
  return {
    id: n.id,
    userId: n.user_id,
    title: n.title,
    message: n.message,
    type: n.type,
    category: n.category || "SYSTEM",
    isRead: n.is_read,
    priority: n.priority,
    actionUrl: n.action_url,
    metadata: n.metadata,
    createdAt: n.sent_at,
  };
}

export const notificationsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getNotifications: builder.query<Notification[], number>({
      query: (userId) => `/notifications/user/${userId}`,
      transformResponse: (response: {
        data?: { data?: DbNotification[] };
        success?: boolean;
      }) => {
        // Handle paginated response structure
        const data = response.data?.data || [];
        return data.map(transformNotification);
      },
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({
                type: "Notification" as const,
                id,
              })),
              { type: "Notification", id: "LIST" },
            ]
          : [{ type: "Notification", id: "LIST" }],
    }),
    getUnreadNotifications: builder.query<Notification[], number>({
      query: (userId) => `/notifications/user/${userId}/unread`,
      transformResponse: (response: { data?: DbNotification[] }) =>
        (response.data || []).map(transformNotification),
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({
                type: "Notification" as const,
                id,
              })),
              { type: "Notification", id: "UNREAD_LIST" },
            ]
          : [{ type: "Notification", id: "UNREAD_LIST" }],
    }),
    markAsRead: builder.mutation<Notification, number>({
      query: (id) => ({
        url: `/notifications/${id}/read`,
        method: "PUT",
      }),
      transformResponse: (response: { success: boolean; data: DbNotification }) =>
        transformNotification(response.data),
      invalidatesTags: (result, error, id) => [
        { type: "Notification", id },
        { type: "Notification", id: "UNREAD_LIST" },
        { type: "Notification", id: "LIST" },
      ],
    }),
    markAllAsRead: builder.mutation<{ count: number }, number>({
      query: (userId) => ({
        url: `/notifications/user/${userId}/read-all`,
        method: "PUT",
      }),
      transformResponse: (response: {
        success: boolean;
        data: { count: number };
      }) => response.data,
      invalidatesTags: [
        { type: "Notification", id: "LIST" },
        { type: "Notification", id: "UNREAD_LIST" },
      ],
    }),
  }),
});

export const {
  useGetNotificationsQuery,
  useGetUnreadNotificationsQuery,
  useMarkAsReadMutation,
  useMarkAllAsReadMutation,
} = notificationsApi;

/**
 * Setup cache sync listener for realtime notifications.
 * Called once at app initialization.
 *
 * Listens to CustomEvents dispatched by realtimeManager and
 * updates RTK Query cache accordingly.
 */
export function setupNotificationsCacheSync() {
  if (typeof window === "undefined") return;

  console.log("[NotificationsApi] Setting up cache sync listener");

  window.addEventListener(
    "notification-cache-update",
    ((event: CustomEvent) => {
      const { type, notification } = event.detail;

      console.log(
        `[NotificationsApi] Cache update: ${type} for notification ${notification.id}`
      );

      // Get store instance
      const store = getStore();

      if (type === "INSERT") {
        // Update cache for the user's notifications list
        store.dispatch(
          notificationsApi.util.updateQueryData(
            "getNotifications",
            notification.userId,
            (draft) => {
              // Avoid duplicates
              if (!draft.find((n) => n.id === notification.id)) {
                draft.unshift(notification);
              }
            }
          )
        );

        // Also update unread notifications if applicable
        if (!notification.isRead) {
          store.dispatch(
            notificationsApi.util.updateQueryData(
              "getUnreadNotifications",
              notification.userId,
              (draft) => {
                if (!draft.find((n) => n.id === notification.id)) {
                  draft.unshift(notification);
                }
              }
            )
          );
        }
      } else if (type === "UPDATE") {
        // Update cache for the user's notifications list
        store.dispatch(
          notificationsApi.util.updateQueryData(
            "getNotifications",
            notification.userId,
            (draft) => {
              const index = draft.findIndex((n) => n.id === notification.id);
              if (index !== -1) {
                draft[index] = notification;
              }
            }
          )
        );

        // Update unread notifications list
        store.dispatch(
          notificationsApi.util.updateQueryData(
            "getUnreadNotifications",
            notification.userId,
            (draft) => {
              const index = draft.findIndex((n) => n.id === notification.id);
              if (index !== -1) {
                if (notification.isRead) {
                  // Remove from unread if marked as read
                  draft.splice(index, 1);
                } else {
                  // Update in place
                  draft[index] = notification;
                }
              }
            }
          )
        );
      }
    }) as EventListener
  );
}
