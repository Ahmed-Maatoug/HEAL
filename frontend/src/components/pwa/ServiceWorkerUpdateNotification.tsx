"use client";

import { useEffect, useState } from "react";
import { Snackbar, Button, Alert, AlertTitle, Box } from "@mui/material";
import { RefreshCw } from "lucide-react";

interface ServiceWorkerUpdateNotificationProps {
  onUpdate?: () => void;
}

export default function ServiceWorkerUpdateNotification({
  onUpdate,
}: ServiceWorkerUpdateNotificationProps) {
  const [showUpdatePrompt, setShowUpdatePrompt] = useState(false);
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    // Only run in production and if service workers are supported
    if (
      process.env.NODE_ENV !== "production" ||
      typeof window === "undefined" ||
      !("serviceWorker" in navigator)
    ) {
      return;
    }

    // Workbox Window is already registered by next-pwa
    // We'll use the native Service Worker API to detect updates
    const detectUpdate = async () => {
      try {
        const registration = await navigator.serviceWorker.getRegistration();

        if (!registration) return;

        // Check if there's a waiting service worker
        if (registration.waiting) {
          setWaitingWorker(registration.waiting);
          setShowUpdatePrompt(true);
        }

        // Listen for new service worker installing
        registration.addEventListener("updatefound", () => {
          const newWorker = registration.installing;

          if (newWorker) {
            newWorker.addEventListener("statechange", () => {
              // When the new worker becomes "installed" and there's an active worker,
              // it means it's waiting to activate
              if (
                newWorker.state === "installed" &&
                navigator.serviceWorker.controller
              ) {
                setWaitingWorker(newWorker);
                setShowUpdatePrompt(true);
              }
            });
          }
        });

        // Listen for controlling service worker change
        navigator.serviceWorker.addEventListener("controllerchange", () => {
          // Service worker has been updated and activated
          // Reload is necessary to use the new service worker
          if (!isUpdating) {
            window.location.reload();
          }
        });
      } catch (error) {
        console.error("Error detecting service worker update:", error);
      }
    };

    detectUpdate();

    // Check for updates periodically (every 10 minutes)
    const interval = setInterval(async () => {
      try {
        const registration = await navigator.serviceWorker.getRegistration();
        if (registration) {
          registration.update();
        }
      } catch (error) {
        console.error("Error checking for updates:", error);
      }
    }, 10 * 60 * 1000); // 10 minutes

    return () => {
      clearInterval(interval);
    };
  }, [isUpdating]);

  const handleUpdate = () => {
    if (!waitingWorker) return;

    setIsUpdating(true);

    // Send SKIP_WAITING message to the waiting service worker
    waitingWorker.postMessage({ type: "SKIP_WAITING" });

    // The page will reload automatically when controllerchange event fires
    // But add a fallback timeout just in case
    setTimeout(() => {
      window.location.reload();
    }, 500);

    // Call optional callback
    if (onUpdate) {
      onUpdate();
    }
  };

  const handleDismiss = () => {
    setShowUpdatePrompt(false);
  };

  // Don't render anything if we shouldn't show the prompt
  if (!showUpdatePrompt) {
    return null;
  }

  return (
    <Snackbar
      open={showUpdatePrompt}
      anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      sx={{
        bottom: { xs: 16, sm: 24 },
        right: { xs: 16, sm: 24 },
        maxWidth: { xs: "calc(100% - 32px)", sm: 400 },
      }}
    >
      <Alert
        severity="info"
        variant="filled"
        onClose={handleDismiss}
        action={
          <Button
            color="inherit"
            size="small"
            onClick={handleUpdate}
            disabled={isUpdating}
            startIcon={<RefreshCw size={16} />}
            sx={{
              fontWeight: "bold",
              "&:hover": {
                bgcolor: "rgba(255, 255, 255, 0.2)",
              },
            }}
          >
            {isUpdating ? "Updating..." : "Update"}
          </Button>
        }
        sx={{
          width: "100%",
          alignItems: "center",
          "& .MuiAlert-message": {
            flex: 1,
          },
          "& .MuiAlert-action": {
            alignItems: "center",
            pt: 0,
          },
        }}
      >
        <AlertTitle sx={{ fontWeight: "bold", mb: 0.5 }}>
          Update Available
        </AlertTitle>
        <Box component="span" sx={{ fontSize: "0.875rem" }}>
          A new version of HEAL is ready. Update now for the latest features and improvements.
        </Box>
      </Alert>
    </Snackbar>
  );
}
