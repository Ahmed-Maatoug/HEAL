"use client";

import { Box, Skeleton, useTheme } from "@mui/material";
import { motion } from "framer-motion";

interface ProfileSkeletonProps {
  variant?: "full" | "card" | "avatar";
}

const pulseKeyframes = {
  "0%, 100%": { opacity: 0.4 },
  "50%": { opacity: 0.8 },
};

export default function ProfileSkeleton({
  variant = "full",
}: ProfileSkeletonProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const skeletonColor = isDark
    ? "rgba(45, 212, 191, 0.1)"
    : "rgba(15, 157, 122, 0.08)";

  const skeletonHighlight = isDark
    ? "rgba(45, 212, 191, 0.2)"
    : "rgba(15, 157, 122, 0.15)";

  const CardSkeleton = ({ delay = 0 }: { delay?: number }) => (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: delay * 0.1 }}
    >
      <Box
        sx={{
          p: 3,
          borderRadius: 3,
          bgcolor: isDark ? "rgba(10, 46, 34, 0.4)" : "rgba(255, 255, 255, 0.6)",
          backdropFilter: "blur(10px)",
          border: "1px solid",
          borderColor: isDark
            ? "rgba(45, 212, 191, 0.1)"
            : "rgba(15, 157, 122, 0.1)",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 2.5 }}>
          <Skeleton
            variant="rounded"
            width={40}
            height={40}
            sx={{
              bgcolor: skeletonColor,
              "@keyframes pulse": pulseKeyframes,
              animation: "pulse 1.5s ease-in-out infinite",
            }}
          />
          <Skeleton
            variant="text"
            width={120}
            height={28}
            sx={{ bgcolor: skeletonColor }}
          />
        </Box>
        <Box sx={{ display: "grid", gap: 2 }}>
          {[...Array(3)].map((_, i) => (
            <Skeleton
              key={i}
              variant="rounded"
              height={56}
              sx={{
                bgcolor: skeletonColor,
                "@keyframes pulse": pulseKeyframes,
                animation: `pulse 1.5s ease-in-out ${i * 0.15}s infinite`,
              }}
            />
          ))}
        </Box>
      </Box>
    </motion.div>
  );

  const AvatarSkeleton = () => (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", stiffness: 300, damping: 25 }}
    >
      <Box
        sx={{
          position: "relative",
          width: 140,
          height: 140,
          borderRadius: "50%",
          bgcolor: skeletonColor,
          border: "4px solid",
          borderColor: isDark
            ? "rgba(45, 212, 191, 0.3)"
            : "rgba(15, 157, 122, 0.2)",
          overflow: "hidden",
          "&::after": {
            content: '""',
            position: "absolute",
            inset: 0,
            background: `linear-gradient(90deg, transparent, ${skeletonHighlight}, transparent)`,
            animation: "shimmer 2s infinite",
          },
          "@keyframes shimmer": {
            "0%": { transform: "translateX(-100%)" },
            "100%": { transform: "translateX(100%)" },
          },
        }}
      />
    </motion.div>
  );

  if (variant === "avatar") {
    return <AvatarSkeleton />;
  }

  if (variant === "card") {
    return <CardSkeleton />;
  }

  // Full page skeleton
  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
      {/* Personal Information Card */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Box
          sx={{
            p: 3,
            borderRadius: 3,
            bgcolor: isDark
              ? "rgba(10, 46, 34, 0.4)"
              : "rgba(255, 255, 255, 0.6)",
            backdropFilter: "blur(10px)",
            border: "1px solid",
            borderColor: isDark
              ? "rgba(45, 212, 191, 0.1)"
              : "rgba(15, 157, 122, 0.1)",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 3 }}>
            <Skeleton
              variant="rounded"
              width={40}
              height={40}
              sx={{ bgcolor: skeletonColor }}
            />
            <Skeleton
              variant="text"
              width={180}
              height={28}
              sx={{ bgcolor: skeletonColor }}
            />
          </Box>

          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              gap: 4,
              alignItems: { xs: "center", sm: "flex-start" },
            }}
          >
            <AvatarSkeleton />
            <Box sx={{ flex: 1, width: "100%" }}>
              <Box sx={{ display: "grid", gap: 2 }}>
                {[...Array(3)].map((_, i) => (
                  <Skeleton
                    key={i}
                    variant="rounded"
                    height={56}
                    sx={{
                      bgcolor: skeletonColor,
                      "@keyframes pulse": pulseKeyframes,
                      animation: `pulse 1.5s ease-in-out ${i * 0.1}s infinite`,
                    }}
                  />
                ))}
              </Box>
            </Box>
          </Box>
        </Box>
      </motion.div>

      {/* Academic Information Card */}
      <CardSkeleton delay={1} />

      {/* Two-column layout for smaller cards */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
          gap: 3,
        }}
      >
        <CardSkeleton delay={2} />
        <CardSkeleton delay={3} />
      </Box>
    </Box>
  );
}
