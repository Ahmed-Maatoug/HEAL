"use client";

import { useMemo } from "react";
import { Box } from "@mui/material";
import { motion, AnimatePresence } from "framer-motion";

interface FestivalBurstProps {
  isActive: boolean;
  originX?: number; // Position in viewport (0-100%)
  originY?: number;
}

interface Particle {
  id: number;
  x: number;
  y: number;
  rotation: number;
  scale: number;
  color: string;
  delay: number;
  duration: number;
  type: "star" | "sparkle" | "confetti";
}

// Gold/amber color palette for stars
const COLORS = [
  "#fbbf24", // Amber-400
  "#f59e0b", // Amber-500
  "#fcd34d", // Amber-300
  "#fef3c7", // Amber-100
  "#10b981", // Emerald-500
  "#34d399", // Emerald-400
];

export default function FestivalBurst({
  isActive,
  originX = 85,
  originY = 5,
}: FestivalBurstProps) {
  // Generate particles for the micro-celebration
  const particles = useMemo<Particle[]>(() => {
    if (!isActive) return [];

    const result: Particle[] = [];
    const particleCount = 18; // Small burst, not overwhelming

    for (let i = 0; i < particleCount; i++) {
      const angle = (i / particleCount) * 360 + Math.random() * 30;
      const distance = 30 + Math.random() * 50;
      const radians = (angle * Math.PI) / 180;

      result.push({
        id: i,
        x: Math.cos(radians) * distance,
        y: Math.sin(radians) * distance,
        rotation: Math.random() * 360,
        scale: 0.5 + Math.random() * 0.5,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        delay: Math.random() * 0.15,
        duration: 0.8 + Math.random() * 0.4,
        type: i % 3 === 0 ? "star" : i % 3 === 1 ? "sparkle" : "confetti",
      });
    }

    return result;
  }, [isActive]);

  return (
    <AnimatePresence>
      {isActive && (
        <Box
          sx={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            pointerEvents: "none",
            zIndex: 9999,
            overflow: "hidden",
          }}
        >
          {/* Central origin point */}
          <Box
            sx={{
              position: "absolute",
              top: `${originY}%`,
              left: `${originX}%`,
              transform: "translate(-50%, -50%)",
            }}
          >
            {/* Particles */}
            {particles.map((particle) => (
              <Box
                key={particle.id}
                component={motion.div}
                initial={{
                  x: 0,
                  y: 0,
                  scale: 0,
                  opacity: 1,
                  rotate: 0,
                }}
                animate={{
                  x: particle.x,
                  y: particle.y,
                  scale: particle.scale,
                  opacity: 0,
                  rotate: particle.rotation,
                }}
                transition={{
                  duration: particle.duration,
                  delay: particle.delay,
                  ease: "easeOut",
                }}
                sx={{
                  position: "absolute",
                  width: particle.type === "confetti" ? 8 : 10,
                  height: particle.type === "confetti" ? 5 : 10,
                  backgroundColor:
                    particle.type === "confetti"
                      ? particle.color
                      : "transparent",
                  borderRadius: particle.type === "confetti" ? 1 : 0,
                }}
              >
                {particle.type === "star" && (
                  <StarShape color={particle.color} size={12} />
                )}
                {particle.type === "sparkle" && (
                  <SparkleShape color={particle.color} size={8} />
                )}
              </Box>
            ))}

            {/* Central flash */}
            <Box
              component={motion.div}
              initial={{ scale: 0, opacity: 1 }}
              animate={{ scale: 3, opacity: 0 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              sx={{
                position: "absolute",
                width: 20,
                height: 20,
                borderRadius: "50%",
                background:
                  "radial-gradient(circle, rgba(251,191,36,0.8) 0%, rgba(251,191,36,0) 70%)",
                transform: "translate(-50%, -50%)",
              }}
            />

            {/* Ring burst */}
            <Box
              component={motion.div}
              initial={{ scale: 0, opacity: 0.8 }}
              animate={{ scale: 4, opacity: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              sx={{
                position: "absolute",
                width: 20,
                height: 20,
                borderRadius: "50%",
                border: "2px solid rgba(251,191,36,0.6)",
                transform: "translate(-50%, -50%)",
              }}
            />
          </Box>
        </Box>
      )}
    </AnimatePresence>
  );
}

// Star shape SVG
function StarShape({ color, size }: { color: string; size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
    </svg>
  );
}

// Sparkle shape SVG
function SparkleShape({ color, size }: { color: string; size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
      <path d="M12 0L14 10L24 12L14 14L12 24L10 14L0 12L10 10L12 0Z" />
    </svg>
  );
}
