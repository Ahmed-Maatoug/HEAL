"use client";

import React, { useRef, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Box,
  Typography,
  TextField,
  IconButton,
  useTheme,
  alpha,
  Divider,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import SendIcon from "@mui/icons-material/Send";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import { useHealer } from "@/contexts/HealerContext";
import HealerMessage from "./HealerMessage";
import HealerQuickActions from "./HealerQuickActions";

// Spring config for smooth 60fps animations
const SPRING_CONFIG = {
  type: "spring" as const,
  stiffness: 300,
  damping: 30,
  mass: 0.8,
};

const CHAT_WIDTH = 400;
const CHAT_HEIGHT = 600;

export default function HealerChatInterface() {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const {
    isOpen,
    closeChat,
    messages,
    isLoading,
    isStreaming,
    error,
    sendMessage,
    clearChat,
    isFirstTimeOpen,
    quickActions,
    selectQuickAction,
    pageContext,
  } = useHealer();

  const [inputValue, setInputValue] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  // Focus input when chat opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [isOpen]);

  const handleSend = async () => {
    if (!inputValue.trim() || isLoading || isStreaming) return;
    const message = inputValue.trim();
    setInputValue("");
    await sendMessage(message);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Glassmorphism background styles
  const glassBackground = isDark
    ? alpha("#0d3d2d", 0.92)
    : alpha("#ffffff", 0.95);

  const glassBorder = isDark
    ? alpha("#2dd4a8", 0.2)
    : alpha("#2dd4a8", 0.3);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={SPRING_CONFIG}
          style={{
            position: "fixed",
            bottom: 96,
            right: 24,
            width: CHAT_WIDTH,
            height: CHAT_HEIGHT,
            zIndex: 9999,
          }}
        >
          <Box
            sx={{
              width: "100%",
              height: "100%",
              borderRadius: 6,
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
              background: glassBackground,
              backdropFilter: "blur(24px)",
              WebkitBackdropFilter: "blur(24px)",
              border: `1px solid ${glassBorder}`,
              boxShadow: isDark
                ? "0 25px 50px -12px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(45, 212, 168, 0.1)"
                : "0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(45, 212, 168, 0.1)",
            }}
          >
            {/* Header */}
            <Box
              sx={{
                px: 2.5,
                py: 2,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                background: isDark
                  ? alpha("#2dd4a8", 0.08)
                  : alpha("#2dd4a8", 0.1),
                borderBottom: `1px solid ${glassBorder}`,
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                <Box
                  sx={{
                    width: 36,
                    height: 36,
                    borderRadius: "50%",
                    background: "linear-gradient(135deg, #2dd4a8 0%, #0f9d7a 100%)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <AutoAwesomeIcon sx={{ color: "#fff", fontSize: 20 }} />
                </Box>
                <Box>
                  <Typography
                    variant="subtitle1"
                    sx={{
                      fontWeight: 600,
                      color: isDark ? "#fff" : theme.palette.text.primary,
                      lineHeight: 1.2,
                    }}
                  >
                    Healer
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{
                      color: isDark
                        ? alpha("#fff", 0.6)
                        : theme.palette.text.secondary,
                    }}
                  >
                    Your Medical Co-Pilot
                  </Typography>
                </Box>
              </Box>
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                {messages.length > 0 && (
                  <IconButton
                    size="small"
                    onClick={clearChat}
                    sx={{
                      color: isDark
                        ? alpha("#fff", 0.6)
                        : theme.palette.text.secondary,
                      "&:hover": {
                        color: theme.palette.error.main,
                        background: alpha(theme.palette.error.main, 0.1),
                      },
                    }}
                    title="Clear chat"
                  >
                    <DeleteOutlineIcon fontSize="small" />
                  </IconButton>
                )}
                <IconButton
                  size="small"
                  onClick={closeChat}
                  sx={{
                    color: isDark
                      ? alpha("#fff", 0.6)
                      : theme.palette.text.secondary,
                    "&:hover": {
                      color: isDark ? "#fff" : theme.palette.text.primary,
                      background: isDark
                        ? alpha("#fff", 0.1)
                        : alpha("#000", 0.05),
                    },
                  }}
                >
                  <CloseIcon fontSize="small" />
                </IconButton>
              </Box>
            </Box>

            {/* Messages area */}
            <Box
              sx={{
                flex: 1,
                overflowY: "auto",
                px: 2,
                py: 2,
                display: "flex",
                flexDirection: "column",
                gap: 2,
                "&::-webkit-scrollbar": {
                  width: 6,
                },
                "&::-webkit-scrollbar-track": {
                  background: "transparent",
                },
                "&::-webkit-scrollbar-thumb": {
                  background: isDark
                    ? alpha("#fff", 0.2)
                    : alpha("#000", 0.2),
                  borderRadius: 3,
                },
              }}
            >
              {/* Welcome message for first-time users */}
              {messages.length === 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, ...SPRING_CONFIG }}
                >
                  <Box
                    sx={{
                      textAlign: "center",
                      py: 3,
                    }}
                  >
                    <Box
                      sx={{
                        width: 64,
                        height: 64,
                        borderRadius: "50%",
                        background: "linear-gradient(135deg, #2dd4a8 0%, #0f9d7a 100%)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        mx: "auto",
                        mb: 2,
                        boxShadow: "0 8px 32px rgba(45, 212, 168, 0.3)",
                      }}
                    >
                      <AutoAwesomeIcon sx={{ color: "#fff", fontSize: 32 }} />
                    </Box>
                    <Typography
                      variant="h6"
                      sx={{
                        fontWeight: 600,
                        color: isDark ? "#fff" : theme.palette.text.primary,
                        mb: 1,
                      }}
                    >
                      {isFirstTimeOpen
                        ? "Welcome! I'm Healer"
                        : "How can I help?"}
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{
                        color: isDark
                          ? alpha("#fff", 0.7)
                          : theme.palette.text.secondary,
                        maxWidth: 280,
                        mx: "auto",
                        lineHeight: 1.6,
                      }}
                    >
                      {isFirstTimeOpen
                        ? "Your 24/7 Medical Co-Pilot. I can help with QCM analysis, course navigation, study strategies, and more."
                        : `I can see you're on the ${pageContext.pageTitle}. Ask me anything!`}
                    </Typography>
                  </Box>

                  {/* Quick Actions */}
                  <Divider sx={{ my: 2, borderColor: glassBorder }} />
                  <Typography
                    variant="caption"
                    sx={{
                      color: isDark
                        ? alpha("#fff", 0.5)
                        : theme.palette.text.secondary,
                      display: "block",
                      textAlign: "center",
                      mb: 1.5,
                    }}
                  >
                    Quick Actions
                  </Typography>
                  <HealerQuickActions
                    actions={quickActions}
                    onSelect={selectQuickAction}
                  />
                </motion.div>
              )}

              {/* Messages */}
              {messages.map((message, index) => (
                <HealerMessage
                  key={message.id}
                  message={message}
                  isLast={index === messages.length - 1}
                />
              ))}

              {/* Error message */}
              {error && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                >
                  <Box
                    sx={{
                      p: 2,
                      borderRadius: 2,
                      background: alpha(theme.palette.error.main, 0.1),
                      border: `1px solid ${alpha(theme.palette.error.main, 0.3)}`,
                    }}
                  >
                    <Typography
                      variant="body2"
                      sx={{ color: theme.palette.error.main }}
                    >
                      {error}
                    </Typography>
                  </Box>
                </motion.div>
              )}

              <div ref={messagesEndRef} />
            </Box>

            {/* Input area */}
            <Box
              sx={{
                px: 2,
                py: 2,
                borderTop: `1px solid ${glassBorder}`,
                background: isDark
                  ? alpha("#000", 0.2)
                  : alpha("#f5f5f5", 0.5),
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  alignItems: "flex-end",
                  gap: 1,
                  background: isDark
                    ? alpha("#fff", 0.05)
                    : alpha("#fff", 0.8),
                  borderRadius: 3,
                  p: 1,
                  border: `1px solid ${
                    isDark ? alpha("#fff", 0.1) : alpha("#000", 0.1)
                  }`,
                }}
              >
                <TextField
                  inputRef={inputRef}
                  fullWidth
                  multiline
                  maxRows={4}
                  placeholder="Ask Healer anything..."
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={handleKeyDown}
                  disabled={isLoading || isStreaming}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      border: "none",
                      "& fieldset": { border: "none" },
                    },
                    "& .MuiInputBase-input": {
                      color: isDark ? "#fff" : theme.palette.text.primary,
                      fontSize: 14,
                      py: 0.5,
                      "&::placeholder": {
                        color: isDark
                          ? alpha("#fff", 0.5)
                          : theme.palette.text.secondary,
                        opacity: 1,
                      },
                    },
                  }}
                />
                <IconButton
                  onClick={handleSend}
                  disabled={!inputValue.trim() || isLoading || isStreaming}
                  sx={{
                    width: 40,
                    height: 40,
                    background: inputValue.trim()
                      ? "linear-gradient(135deg, #2dd4a8 0%, #0f9d7a 100%)"
                      : isDark
                      ? alpha("#fff", 0.1)
                      : alpha("#000", 0.1),
                    color: inputValue.trim()
                      ? "#fff"
                      : isDark
                      ? alpha("#fff", 0.5)
                      : alpha("#000", 0.3),
                    "&:hover": {
                      background: inputValue.trim()
                        ? "linear-gradient(135deg, #3de4b8 0%, #1fad8a 100%)"
                        : isDark
                        ? alpha("#fff", 0.15)
                        : alpha("#000", 0.15),
                    },
                    "&.Mui-disabled": {
                      background: isDark
                        ? alpha("#fff", 0.05)
                        : alpha("#000", 0.05),
                      color: isDark
                        ? alpha("#fff", 0.3)
                        : alpha("#000", 0.2),
                    },
                  }}
                >
                  <SendIcon fontSize="small" />
                </IconButton>
              </Box>
            </Box>
          </Box>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
