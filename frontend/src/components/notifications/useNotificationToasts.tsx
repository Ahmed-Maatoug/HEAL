"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { Alert, AlertTitle, Box, IconButton } from "@mui/material";
import { Close, Notifications as NotificationsIcon } from "@mui/icons-material";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import type { Notification } from "@/api/notificationsApi";

interface NotificationToast {
  id: number;
  notification: Notification;
  isExiting?: boolean;
}

const TOAST_DURATION = 5000; // 5 seconds before fly animation
const MAX_TOASTS = 3;

export function useNotificationToasts() {
  const [toasts, setToasts] = useState<NotificationToast[]>([]);
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);

  // Get bell icon position for animation target
  const getBellPosition = useCallback(() => {
    const bell = document.querySelector("[data-notification-bell]");
    if (bell) {
      const rect = bell.getBoundingClientRect();
      return {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      };
    }
    // Fallback position (top right)
    return { x: window.innerWidth - 60, y: 40 };
  }, []);

  const removeToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const startExitAnimation = useCallback((id: number) => {
    setToasts((prev) =>
      prev.map((t) => (t.id === id ? { ...t, isExiting: true } : t))
    );
  }, []);

  const handleAnimationComplete = useCallback(
    (id: number) => {
      removeToast(id);
      // Dispatch event to pulse the bell icon
      window.dispatchEvent(new CustomEvent("notification-bell-pulse"));
    },
    [removeToast]
  );

  const handleClick = useCallback(
    (id: number) => {
      removeToast(id);
      router.push("/notifications");
    },
    [removeToast, router]
  );

  // Listen for new notifications
  useEffect(() => {
    const handleNewNotification = (event: CustomEvent<Notification>) => {
      const notification = event.detail;

      setToasts((prev) => {
        // Prevent duplicates
        if (prev.some((t) => t.id === notification.id)) {
          return prev;
        }
        // Limit to MAX_TOASTS
        const newToasts = [
          { id: notification.id, notification },
          ...prev.slice(0, MAX_TOASTS - 1),
        ];
        return newToasts;
      });

      // Play notification sound
      try {
        const audio = new Audio("/sounds/notification.mp3");
        audio.volume = 0.3;
        audio.play().catch(() => {});
      } catch {
        // Audio not available
      }
    };

    window.addEventListener(
      "new-notification",
      handleNewNotification as EventListener
    );

    return () => {
      window.removeEventListener(
        "new-notification",
        handleNewNotification as EventListener
      );
    };
  }, []);

  // Auto-dismiss oldest toast after duration
  useEffect(() => {
    if (toasts.length === 0) return;

    const oldestNonExiting = [...toasts].reverse().find((t) => !t.isExiting);
    if (!oldestNonExiting) return;

    const timer = setTimeout(() => {
      startExitAnimation(oldestNonExiting.id);
    }, TOAST_DURATION);

    return () => clearTimeout(timer);
  }, [toasts, startExitAnimation]);

  const ToastContainer = () => {
    const bellPos = getBellPosition();
    const containerPos = containerRef.current?.getBoundingClientRect();

    return (
      <Box
        ref={containerRef}
        sx={{
          position: "fixed",
          top: 80,
          right: 16,
          zIndex: 9999,
          display: "flex",
          flexDirection: "column",
          gap: 1,
          maxWidth: 380,
        }}
      >
        <AnimatePresence mode="popLayout">
          {toasts.map(({ id, notification, isExiting }, index) => {
            // Calculate animation target (relative to toast position)
            const toastY = index * 80; // Approximate spacing
            const deltaX = containerPos
              ? bellPos.x - (containerPos.right - 150)
              : -200;
            const deltaY = containerPos
              ? bellPos.y - (containerPos.top + toastY + 40)
              : -60;

            return (
              <motion.div
                key={id}
                initial={{ opacity: 0, x: 100, scale: 0.8 }}
                animate={
                  isExiting
                    ? {
                        opacity: 0,
                        scale: 0.2,
                        x: deltaX,
                        y: deltaY,
                      }
                    : { opacity: 1, x: 0, scale: 1 }
                }
                exit={{ opacity: 0, scale: 0.5, x: 50 }}
                transition={{
                  type: "spring",
                  stiffness: isExiting ? 200 : 300,
                  damping: isExiting ? 25 : 30,
                  duration: isExiting ? 0.5 : 0.3,
                }}
                onAnimationComplete={() => {
                  if (isExiting) {
                    handleAnimationComplete(id);
                  }
                }}
              >
                <Alert
                  severity={getSeverity(notification.type)}
                  icon={<NotificationsIcon />}
                  action={
                    <IconButton
                      size="small"
                      color="inherit"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeToast(id);
                      }}
                    >
                      <Close fontSize="small" />
                    </IconButton>
                  }
                  onClick={() => handleClick(id)}
                  sx={{
                    cursor: "pointer",
                    minWidth: 300,
                    boxShadow: 3,
                    "&:hover": {
                      boxShadow: 6,
                    },
                  }}
                >
                  <AlertTitle sx={{ fontWeight: 600 }}>
                    {notification.title}
                  </AlertTitle>
                  {notification.message.length > 80
                    ? `${notification.message.substring(0, 80)}...`
                    : notification.message}
                </Alert>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </Box>
    );
  };

  return { ToastContainer };
}

function getSeverity(
  type: Notification["type"]
): "success" | "info" | "warning" | "error" {
  switch (type) {
    case "PAYMENT_SUCCESS":
    case "COURSE_COMPLETED":
    case "WELCOME":
      return "success";
    case "SUBSCRIPTION_EXPIRY":
    case "WARNING":
      return "warning";
    case "ERROR":
      return "error";
    default:
      return "info";
  }
}
