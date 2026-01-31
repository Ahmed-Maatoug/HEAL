"use client";

import React from "react";
import { motion } from "framer-motion";
import { Box, Typography, useTheme, alpha } from "@mui/material";
import PersonIcon from "@mui/icons-material/Person";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import ReactMarkdown from "react-markdown";
import { Message } from "@/contexts/HealerContext";

interface HealerMessageProps {
  message: Message;
  isLast?: boolean;
}

// Typing indicator component
function TypingIndicator() {
  return (
    <Box sx={{ display: "flex", gap: 0.5, alignItems: "center", py: 0.5 }}>
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          style={{
            width: 6,
            height: 6,
            borderRadius: "50%",
            backgroundColor: "#2dd4a8",
          }}
          animate={{
            y: [0, -4, 0],
            opacity: [0.4, 1, 0.4],
          }}
          transition={{
            duration: 0.6,
            repeat: Infinity,
            delay: i * 0.15,
            ease: "easeInOut",
          }}
        />
      ))}
    </Box>
  );
}

export default function HealerMessage({ message, isLast }: HealerMessageProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const isUser = message.role === "user";
  const isStreaming = message.isStreaming && isLast;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        type: "spring",
        stiffness: 400,
        damping: 30,
      }}
      style={{
        display: "flex",
        justifyContent: isUser ? "flex-end" : "flex-start",
        gap: 8,
      }}
    >
      {/* Avatar for assistant */}
      {!isUser && (
        <Box
          sx={{
            width: 28,
            height: 28,
            borderRadius: "50%",
            background: "linear-gradient(135deg, #2dd4a8 0%, #0f9d7a 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            mt: 0.5,
          }}
        >
          <AutoAwesomeIcon sx={{ color: "#fff", fontSize: 14 }} />
        </Box>
      )}

      {/* Message bubble */}
      <Box
        sx={{
          maxWidth: "85%",
          p: 1.5,
          borderRadius: isUser ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
          background: isUser
            ? "linear-gradient(135deg, #2dd4a8 0%, #0f9d7a 100%)"
            : isDark
            ? alpha("#fff", 0.08)
            : alpha("#000", 0.05),
          color: isUser
            ? "#fff"
            : isDark
            ? "#fff"
            : theme.palette.text.primary,
          boxShadow: isUser
            ? "0 4px 12px rgba(45, 212, 168, 0.3)"
            : isDark
            ? "0 2px 8px rgba(0, 0, 0, 0.2)"
            : "0 2px 8px rgba(0, 0, 0, 0.05)",
        }}
      >
        {/* Show typing indicator when streaming with no content yet */}
        {isStreaming && !message.content ? (
          <TypingIndicator />
        ) : (
          <Box
            sx={{
              "& p": {
                m: 0,
                fontSize: 14,
                lineHeight: 1.6,
              },
              "& p + p": {
                mt: 1,
              },
              "& strong": {
                fontWeight: 600,
              },
              "& code": {
                background: isUser
                  ? alpha("#000", 0.2)
                  : isDark
                  ? alpha("#fff", 0.1)
                  : alpha("#000", 0.08),
                padding: "2px 6px",
                borderRadius: 4,
                fontSize: 13,
                fontFamily: "monospace",
              },
              "& pre": {
                background: isUser
                  ? alpha("#000", 0.2)
                  : isDark
                  ? alpha("#000", 0.3)
                  : alpha("#000", 0.05),
                padding: 12,
                borderRadius: 8,
                overflow: "auto",
                my: 1,
                "& code": {
                  background: "transparent",
                  padding: 0,
                },
              },
              "& ul, & ol": {
                pl: 2.5,
                my: 1,
              },
              "& li": {
                fontSize: 14,
                lineHeight: 1.6,
                mb: 0.5,
              },
              "& h1, & h2, & h3, & h4": {
                fontWeight: 600,
                mt: 1.5,
                mb: 0.5,
              },
              "& h1": { fontSize: 18 },
              "& h2": { fontSize: 16 },
              "& h3": { fontSize: 15 },
              "& h4": { fontSize: 14 },
              "& blockquote": {
                borderLeft: `3px solid ${
                  isUser ? alpha("#fff", 0.5) : "#2dd4a8"
                }`,
                pl: 1.5,
                ml: 0,
                my: 1,
                fontStyle: "italic",
                opacity: 0.9,
              },
              "& a": {
                color: isUser ? "#fff" : "#2dd4a8",
                textDecoration: "underline",
              },
              "& hr": {
                border: "none",
                borderTop: `1px solid ${
                  isUser ? alpha("#fff", 0.3) : alpha("#000", 0.1)
                }`,
                my: 1.5,
              },
            }}
          >
            <ReactMarkdown>{message.content}</ReactMarkdown>
          </Box>
        )}

        {/* Streaming cursor */}
        {isStreaming && message.content && (
          <motion.span
            style={{
              display: "inline-block",
              width: 2,
              height: 14,
              backgroundColor: isUser ? "#fff" : "#2dd4a8",
              marginLeft: 2,
              verticalAlign: "text-bottom",
            }}
            animate={{ opacity: [1, 0, 1] }}
            transition={{ duration: 0.8, repeat: Infinity }}
          />
        )}
      </Box>

      {/* Avatar for user */}
      {isUser && (
        <Box
          sx={{
            width: 28,
            height: 28,
            borderRadius: "50%",
            background: isDark
              ? alpha("#fff", 0.15)
              : alpha("#000", 0.1),
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            mt: 0.5,
          }}
        >
          <PersonIcon
            sx={{
              color: isDark ? alpha("#fff", 0.7) : alpha("#000", 0.5),
              fontSize: 16,
            }}
          />
        </Box>
      )}
    </motion.div>
  );
}
