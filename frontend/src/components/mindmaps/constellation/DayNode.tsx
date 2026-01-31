"use client";

import { Box, Typography } from "@mui/material";
import { motion } from "framer-motion";
import type { ConstellationDay } from "@/api/mindMapApi";

// Node size constant - must match ConstellationCanvas
const DAY_NODE_SIZE = 180;

interface DayNodeProps {
  day: ConstellationDay;
  position: { x: number; y: number };
  isSelected: boolean;
  isVisible: boolean;
  onClick: () => void;
  delay?: number;
}

export default function DayNode({
  day,
  position,
  isSelected,
  isVisible,
  onClick,
  delay = 0,
}: DayNodeProps) {
  if (!isVisible) return null;

  // Pre-calculate centered position (don't use CSS transform which gets overwritten by Framer)
  const centeredLeft = position.x - DAY_NODE_SIZE / 2;
  const centeredTop = position.y - DAY_NODE_SIZE / 2;

  return (
    <Box
      component={motion.div}
      initial={{ scale: 0, opacity: 0 }}
      animate={{
        scale: isSelected ? 0.45 : 1, // Shrink significantly when selected
        opacity: 1,
        x: isSelected ? (day.id === 1 ? -120 : 120) : 0,
        y: isSelected ? -220 : 0,
      }}
      exit={{ scale: 0, opacity: 0 }}
      transition={{
        duration: 0.6,
        delay,
        type: "spring",
        stiffness: 180,
        damping: 22,
      }}
      onClick={onClick}
      sx={{
        position: "absolute",
        left: centeredLeft,
        top: centeredTop,
        // Don't use transform here - Framer Motion will overwrite it
        cursor: "pointer",
        zIndex: isSelected ? 10 : 5,
      }}
    >
      {/* Outer glow ring */}
      <Box
        component={motion.div}
        animate={{
          scale: [1, 1.15, 1],
          opacity: [0.3, 0.6, 0.3],
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        sx={{
          position: "absolute",
          inset: -30,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(45, 212, 168, 0.25) 0%, transparent 70%)",
        }}
      />

      {/* Main node - BIGGER size (180px) */}
      <Box
        component={motion.div}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.95 }}
        sx={{
          width: 180,
          height: 180,
          borderRadius: "50%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background:
            "linear-gradient(135deg, rgba(45, 212, 168, 0.25) 0%, rgba(45, 212, 168, 0.08) 100%)",
          border: "3px solid rgba(45, 212, 168, 0.6)",
          backdropFilter: "blur(12px)",
          boxShadow: isSelected
            ? "0 0 50px rgba(45, 212, 168, 0.6), inset 0 0 40px rgba(45, 212, 168, 0.15)"
            : "0 0 40px rgba(45, 212, 168, 0.4), inset 0 0 30px rgba(45, 212, 168, 0.1)",
          transition: "box-shadow 0.3s ease",
          "&:hover": {
            boxShadow:
              "0 0 60px rgba(45, 212, 168, 0.6), inset 0 0 40px rgba(45, 212, 168, 0.15)",
            borderColor: "rgba(45, 212, 168, 0.9)",
          },
        }}
      >
        {/* Pulse animation */}
        <Box
          component={motion.div}
          animate={{
            scale: [1, 1.4, 1],
            opacity: [0.5, 0, 0.5],
          }}
          transition={{
            duration: 2.5,
            repeat: Infinity,
            ease: "easeOut",
          }}
          sx={{
            position: "absolute",
            inset: 0,
            borderRadius: "50%",
            border: "2px solid rgba(45, 212, 168, 0.5)",
          }}
        />

        <Typography
          sx={{
            fontSize: "2.5rem",
            fontWeight: 700,
            color: "#2dd4a8",
            textShadow: "0 0 25px rgba(45, 212, 168, 0.6)",
          }}
        >
          {day.label}
        </Typography>

        <Typography
          sx={{
            fontSize: "0.9rem",
            color: "rgba(255, 255, 255, 0.7)",
            mt: 0.5,
          }}
        >
          {day.certifications.length} certifications
        </Typography>
      </Box>
    </Box>
  );
}
