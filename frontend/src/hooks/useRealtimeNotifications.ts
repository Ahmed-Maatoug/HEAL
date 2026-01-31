import { useEffect, useRef, useState } from "react";
import { getAccessToken } from "@/lib/apollo";

/**
 * Hook to initialize realtime notifications subscription.
 *
 * Connects to the GraphQL WebSocket endpoint and subscribes to notifications.
 * When a notification is received, dispatches events for:
 * - Toast display ("new-notification")
 * - RTK Query cache update ("notification-cache-update")
 */

interface NotificationStatus {
  isConnected: boolean;
  error: string | null;
}

export function useRealtimeNotifications(userId: number | null): NotificationStatus {
  const [status, setStatus] = useState<NotificationStatus>({
    isConnected: false,
    error: null,
  });
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Don't connect if no userId
    if (!userId) {
      return;
    }

    const connect = () => {
      const token = getAccessToken();
      if (!token) {
        setStatus({ isConnected: false, error: "No auth token" });
        return;
      }

      const wsUrl = process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:8080/graphql";

      try {
        const ws = new WebSocket(wsUrl, ["graphql-ws"]);
        wsRef.current = ws;

        ws.onopen = () => {
          // Send connection init with auth
          ws.send(JSON.stringify({
            type: "connection_init",
            payload: {
              authorization: `Bearer ${token}`,
            },
          }));

          // Subscribe to notifications
          ws.send(JSON.stringify({
            id: "notifications",
            type: "subscribe",
            payload: {
              query: `subscription NotificationReceived {
                notificationReceived {
                  id
                  title
                  message
                  type
                  isRead
                  priority
                  actionUrl
                  sentAt
                }
              }`,
            },
          }));

          setStatus({ isConnected: true, error: null });
          console.log(`[useRealtimeNotifications] Connected for user ${userId}`);
        };

        ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            if (data.type === "data" && data.id === "notifications") {
              const notification = data.payload?.data?.notificationReceived;
              if (notification) {
                console.log("[useRealtimeNotifications] Received notification:", notification);

                // Dispatch event to show toast notification
                window.dispatchEvent(
                  new CustomEvent("new-notification", { detail: notification })
                );

                // Dispatch event to update RTK Query cache
                window.dispatchEvent(
                  new CustomEvent("notification-cache-update", {
                    detail: { type: "INSERT", notification },
                  })
                );
              }
            }
          } catch {
            // Ignore parse errors
          }
        };

        ws.onerror = () => {
          setStatus({ isConnected: false, error: "WebSocket error" });
        };

        ws.onclose = () => {
          setStatus({ isConnected: false, error: null });
          wsRef.current = null;

          // Attempt reconnect after 5 seconds
          reconnectTimeoutRef.current = setTimeout(() => {
            connect();
          }, 5000);
        };
      } catch (err) {
        setStatus({ isConnected: false, error: String(err) });
      }
    };

    connect();

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [userId]);

  return status;
}
