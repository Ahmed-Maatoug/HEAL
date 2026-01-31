"use client";

import { useState, useEffect, useCallback } from "react";
import { Box, Typography, IconButton, useTheme, Portal } from "@mui/material";
import { Check, Close } from "@mui/icons-material";
import { motion, AnimatePresence } from "framer-motion";

interface SuccessToastProps {
  message: string;
  open: boolean;
  onClose: () => void;
  duration?: number;
}

export function SuccessToast({
  message,
  open,
  onClose,
  duration = 3000,
}: SuccessToastProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  useEffect(() => {
    if (open && duration > 0) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [open, duration, onClose]);

  return (
    <Portal>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -60, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{
              type: "spring",
              stiffness: 400,
              damping: 25,
            }}
            style={{
              position: "fixed",
              top: 24,
              left: "50%",
              transform: "translateX(-50%)",
              zIndex: 9999,
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1.5,
                px: 2.5,
                py: 1.5,
                borderRadius: 3,
                bgcolor: isDark
                  ? "rgba(10, 46, 34, 0.95)"
                  : "rgba(255, 255, 255, 0.98)",
                backdropFilter: "blur(20px) saturate(180%)",
                WebkitBackdropFilter: "blur(20px) saturate(180%)",
                border: "1px solid",
                borderColor: isDark
                  ? "rgba(45, 212, 191, 0.4)"
                  : "rgba(15, 157, 122, 0.3)",
                boxShadow: isDark
                  ? "0 12px 40px rgba(0, 0, 0, 0.5), 0 0 40px rgba(45, 212, 191, 0.2)"
                  : "0 12px 40px rgba(0, 0, 0, 0.15), 0 0 40px rgba(15, 157, 122, 0.1)",
                overflow: "hidden",
              }}
            >
              {/* Success icon with ripple */}
              <Box
                sx={{
                  position: "relative",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{
                    type: "spring",
                    stiffness: 500,
                    damping: 20,
                    delay: 0.1,
                  }}
                >
                  <Box
                    sx={{
                      width: 32,
                      height: 32,
                      borderRadius: "50%",
                      background: isDark
                        ? "linear-gradient(135deg, #2DD4BF, #34D399)"
                        : "linear-gradient(135deg, #0F9D7A, #059669)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <motion.div
                      initial={{ opacity: 0, scale: 0 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.2 }}
                    >
                      <Check sx={{ color: "white", fontSize: 20 }} />
                    </motion.div>
                  </Box>
                </motion.div>

                {/* Ripple effect */}
                <motion.div
                  initial={{ scale: 0.8, opacity: 0.8 }}
                  animate={{ scale: 2, opacity: 0 }}
                  transition={{
                    duration: 0.6,
                    delay: 0.1,
                  }}
                  style={{
                    position: "absolute",
                    width: 32,
                    height: 32,
                    borderRadius: "50%",
                    border: `2px solid ${isDark ? "#2DD4BF" : "#0F9D7A"}`,
                  }}
                />
              </Box>

              <Typography
                variant="body1"
                fontWeight={500}
                sx={{
                  color: isDark ? "white" : "text.primary",
                }}
              >
                {message}
              </Typography>

              <IconButton
                size="small"
                onClick={onClose}
                sx={{
                  ml: 0.5,
                  color: "text.secondary",
                  "&:hover": {
                    color: "text.primary",
                    bgcolor: isDark
                      ? "rgba(255, 255, 255, 0.1)"
                      : "rgba(0, 0, 0, 0.05)",
                  },
                }}
              >
                <Close fontSize="small" />
              </IconButton>

              {/* Progress bar */}
              <Box
                sx={{
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  right: 0,
                  height: 3,
                  bgcolor: isDark
                    ? "rgba(45, 212, 191, 0.2)"
                    : "rgba(15, 157, 122, 0.15)",
                  overflow: "hidden",
                }}
              >
                <motion.div
                  initial={{ width: "100%" }}
                  animate={{ width: "0%" }}
                  transition={{ duration: duration / 1000, ease: "linear" }}
                  style={{
                    height: "100%",
                    background: isDark
                      ? "linear-gradient(90deg, #2DD4BF, #34D399)"
                      : "linear-gradient(90deg, #0F9D7A, #059669)",
                  }}
                />
              </Box>
            </Box>
          </motion.div>
        )}
      </AnimatePresence>
    </Portal>
  );
}

// Hook for managing toast state
export function useSuccessToast() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");

  const showToast = useCallback((msg: string) => {
    setMessage(msg);
    setIsOpen(true);
  }, []);

  const hideToast = useCallback(() => {
    setIsOpen(false);
  }, []);

  const ToastComponent = useCallback(
    () => (
      <SuccessToast message={message} open={isOpen} onClose={hideToast} />
    ),
    [message, isOpen, hideToast]
  );

  return {
    showToast,
    hideToast,
    ToastComponent,
  };
}
