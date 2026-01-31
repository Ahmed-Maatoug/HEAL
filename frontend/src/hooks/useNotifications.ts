"use client";

import { useCallback, useMemo } from "react";
import { useAppDispatch } from "@/store/hooks";
import {
  useGetNotificationsQuery,
  useMarkAsReadMutation,
  useMarkAllAsReadMutation,
  notificationsApi,
  Notification,
} from "@/api/notificationsApi";
import { useUser } from "@/contexts/UserContext";

export type NotificationCategory =
  | "ONBOARDING"
  | "SECURITY"
  | "ACHIEVEMENT"
  | "BILLING"
  | "SYSTEM";

export interface NotificationData {
  id: number;
  userId: number;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  link?: string;
  category: NotificationCategory;
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
}

interface UseNotificationsOptions {
  limit?: number;
}

interface UseNotificationsReturn {
  notifications: NotificationData[];
  unreadCount: number;
  isLoading: boolean;
  error: unknown;
  markAsRead: (id: number) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  refetch: () => void;
}

/**
 * Unified hook for managing notifications with optimistic updates.
 *
 * Features:
 * - Fetches notifications with RTK Query
 * - Computes unread count from data
 * - Optimistic updates on mark-as-read (instant UI, background API)
 * - Rollback on error via refetch
 *
 * @param options.limit - Number of notifications to fetch (default: 20)
 */
export function useNotifications(
  options: UseNotificationsOptions = {}
): UseNotificationsReturn {
  const { limit = 20 } = options;
  const { userId } = useUser();
  const dispatch = useAppDispatch();

  // Fetch notifications with RTK Query
  const {
    data: notifications = [],
    isLoading,
    error,
    refetch,
  } = useGetNotificationsQuery(userId || 0, {
    skip: !userId,
  });

  // Mutations
  const [markAsReadMutation] = useMarkAsReadMutation();
  const [markAllAsReadMutation] = useMarkAllAsReadMutation();

  // Calculate unread count from data
  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications]
  );

  // Optimistic mark as read - UI updates instantly, API call in background
  const markAsRead = useCallback(
    async (id: number) => {
      if (!userId) return;

      // Optimistic update - update cache immediately
      dispatch(
        notificationsApi.util.updateQueryData(
          "getNotifications",
          userId,
          (draft) => {
            const notification = draft.find((n) => n.id === id);
            if (notification) {
              notification.isRead = true;
            }
          }
        )
      );

      try {
        // Background API call
        await markAsReadMutation(id).unwrap();
      } catch (error) {
        // Revert on error by refetching
        refetch();
        throw error;
      }
    },
    [userId, dispatch, markAsReadMutation, refetch]
  );

  // Optimistic mark all as read
  const markAllAsRead = useCallback(async () => {
    if (!userId) return;

    // Optimistic update - mark all as read in cache immediately
    dispatch(
      notificationsApi.util.updateQueryData(
        "getNotifications",
        userId,
        (draft) => {
          draft.forEach((n) => {
            n.isRead = true;
          });
        }
      )
    );

    try {
      // Background API call
      await markAllAsReadMutation(userId).unwrap();
    } catch (error) {
      // Revert on error by refetching
      refetch();
      throw error;
    }
  }, [userId, dispatch, markAllAsReadMutation, refetch]);

  // Transform to standardized format
  const transformedNotifications: NotificationData[] = useMemo(
    () =>
      notifications.slice(0, limit).map((n: Notification) => ({
        id: n.id,
        userId: n.userId,
        type: n.type,
        title: n.title,
        message: n.message,
        isRead: n.isRead,
        createdAt: n.createdAt,
        link: (n as Notification & { actionUrl?: string }).actionUrl || undefined,
        category: ((n as Notification & { category?: string }).category ||
          "SYSTEM") as NotificationCategory,
        priority: n.priority,
      })),
    [notifications, limit]
  );

  return {
    notifications: transformedNotifications,
    unreadCount,
    isLoading,
    error,
    markAsRead,
    markAllAsRead,
    refetch,
  };
}

export default useNotifications;
