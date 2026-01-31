"use client";

import { ReactNode } from "react";
import { Box, Typography, useTheme } from "@mui/material";
import { motion, type Variants } from "framer-motion";

interface GlassCardProps {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  icon?: ReactNode;
  delay?: number;
  glowColor?: string;
  className?: string;
}

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: (delay: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      type: "spring",
      stiffness: 300,
      damping: 25,
      delay: delay * 0.1,
    },
  }),
};

export default function GlassCard({
  children,
  title,
  subtitle,
  icon,
  delay = 0,
  glowColor,
  className,
}: GlassCardProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const defaultGlowColor = isDark
    ? "rgba(45, 212, 191, 0.15)"
    : "rgba(15, 157, 122, 0.1)";
  const activeGlow = glowColor || defaultGlowColor;

  return (
    <motion.div
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      custom={delay}
      whileHover={{
        scale: 1.002,
        transition: { type: "spring" as const, stiffness: 400, damping: 30 },
      }}
      className={className}
    >
      <Box
        sx={{
          p: 3,
          borderRadius: 3,
          bgcolor: isDark ? "rgba(10, 46, 34, 0.6)" : "rgba(255, 255, 255, 0.8)",
          backdropFilter: "blur(20px) saturate(180%)",
          WebkitBackdropFilter: "blur(20px) saturate(180%)",
          border: "1px solid",
          borderColor: isDark
            ? "rgba(45, 212, 191, 0.2)"
            : "rgba(15, 157, 122, 0.15)",
          boxShadow: isDark
            ? `0 8px 32px rgba(0, 0, 0, 0.3), inset 0 0 0 1px rgba(45, 212, 191, 0.05)`
            : `0 8px 32px rgba(0, 0, 0, 0.08), inset 0 0 0 1px rgba(255, 255, 255, 0.5)`,
          transition: "all 0.3s ease",
          "&:hover": {
            borderColor: isDark
              ? "rgba(45, 212, 191, 0.4)"
              : "rgba(15, 157, 122, 0.3)",
            boxShadow: isDark
              ? `0 12px 48px rgba(0, 0, 0, 0.4), 0 0 24px ${activeGlow}`
              : `0 12px 48px rgba(0, 0, 0, 0.12), 0 0 24px ${activeGlow}`,
          },
        }}
      >
        {(title || icon) && (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              mb: subtitle ? 0.5 : 2.5,
            }}
          >
            {icon && (
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 40,
                  height: 40,
                  borderRadius: 2,
                  bgcolor: isDark
                    ? "rgba(45, 212, 191, 0.15)"
                    : "rgba(15, 157, 122, 0.1)",
                  color: "primary.main",
                }}
              >
                {icon}
              </Box>
            )}
            {title && (
              <Typography
                variant="h6"
                fontWeight={600}
                sx={{
                  background: isDark
                    ? "linear-gradient(135deg, #2DD4BF, #34D399)"
                    : "linear-gradient(135deg, #0F9D7A, #059669)",
                  backgroundClip: "text",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                {title}
              </Typography>
            )}
          </Box>
        )}
        {subtitle && (
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mb: 2.5, ml: icon ? 6.5 : 0 }}
          >
            {subtitle}
          </Typography>
        )}
        {children}
      </Box>
    </motion.div>
  );
}
