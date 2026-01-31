"use client";

import React from "react";
import { motion } from "framer-motion";
import { Box, useTheme } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import { useHealer } from "@/contexts/HealerContext";

// Spring config for smooth 60fps animations
const SPRING_CONFIG = {
  type: "spring" as const,
  stiffness: 300,
  damping: 30,
  mass: 0.8,
};

export default function HealerFAB() {
  const theme = useTheme();
  const { isOpen, toggleChat, isFirstTimeOpen } = useHealer();

  return (
    <Box
      sx={{
        position: "fixed",
        bottom: 24,
        right: 24,
        zIndex: 9998,
      }}
    >
      <motion.button
        onClick={toggleChat}
        initial={{ scale: 0, opacity: 0 }}
        animate={{
          scale: 1,
          opacity: 1,
          rotate: isOpen ? 45 : 0,
        }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        transition={SPRING_CONFIG}
        style={{
          width: 64,
          height: 64,
          borderRadius: "50%",
          border: "none",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #2dd4a8 0%, #0f9d7a 100%)",
          boxShadow: "0 12px 40px rgba(45, 212, 168, 0.5)",
          position: "relative",
          overflow: "visible",
        }}
        aria-label={isOpen ? "Close Healer chat" : "Open Healer chat"}
      >
        {/* Pulse rings animation - more prominent for first-time users */}
        <motion.span
          style={{
            position: "absolute",
            width: "100%",
            height: "100%",
            borderRadius: "50%",
            background: "transparent",
            border: "2px solid rgba(45, 212, 168, 0.6)",
          }}
          animate={{
            scale: [1, 1.5, 1.8],
            opacity: [0.6, 0.3, 0],
          }}
          transition={{
            duration: isFirstTimeOpen ? 1.5 : 2,
            repeat: Infinity,
            ease: "easeOut",
          }}
        />
        <motion.span
          style={{
            position: "absolute",
            width: "100%",
            height: "100%",
            borderRadius: "50%",
            background: "transparent",
            border: "2px solid rgba(45, 212, 168, 0.4)",
          }}
          animate={{
            scale: [1, 1.3, 1.6],
            opacity: [0.4, 0.2, 0],
          }}
          transition={{
            duration: isFirstTimeOpen ? 1.5 : 2,
            repeat: Infinity,
            ease: "easeOut",
            delay: 0.3,
          }}
        />
        {isFirstTimeOpen && (
          <motion.span
            style={{
              position: "absolute",
              width: "100%",
              height: "100%",
              borderRadius: "50%",
              background: "transparent",
              border: "2px solid rgba(45, 212, 168, 0.3)",
            }}
            animate={{
              scale: [1, 1.2, 1.4],
              opacity: [0.3, 0.15, 0],
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: "easeOut",
              delay: 0.6,
            }}
          />
        )}

        {/* Glow pulse effect */}
        <motion.span
          style={{
            position: "absolute",
            width: "100%",
            height: "100%",
            borderRadius: "50%",
            background: "linear-gradient(135deg, #2dd4a8 0%, #0f9d7a 100%)",
            filter: "blur(12px)",
            zIndex: -1,
          }}
          animate={{
            scale: [1, 1.15, 1],
            opacity: [0.5, 0.8, 0.5],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        {/* Plus icon */}
        <AddIcon
          sx={{
            fontSize: 32,
            color: "#fff",
            zIndex: 1,
            transition: "transform 0.3s ease",
          }}
        />
      </motion.button>
    </Box>
  );
}
