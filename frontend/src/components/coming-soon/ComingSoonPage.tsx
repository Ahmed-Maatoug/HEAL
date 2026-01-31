"use client";

import { Box, Typography, Button, alpha } from "@mui/material";
import { motion } from "framer-motion";
import { ArrowBack, NotificationsActive } from "@mui/icons-material";
import Link from "next/link";

interface ComingSoonPageProps {
  /** Feature name to display */
  featureName: "MindMap" | "Playlist" | "Adaptative";
  /** Custom description (optional) */
  description?: string;
  /** Return navigation path */
  returnPath?: string;
  /** Return button label */
  returnLabel?: string;
}

/**
 * MindMap SVG Icon - Neural network / concept mapping visualization
 */
const MindMapIcon = () => (
  <svg
    width="140"
    height="140"
    viewBox="0 0 140 140"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* Central node - brain/idea hub */}
    <circle cx="70" cy="70" r="16" fill="currentColor" opacity="0.95" />
    <circle
      cx="70"
      cy="70"
      r="22"
      stroke="currentColor"
      strokeWidth="2"
      opacity="0.4"
      fill="none"
    />

    {/* Connection lines - radiating branches */}
    <line
      x1="70"
      y1="70"
      x2="25"
      y2="35"
      stroke="currentColor"
      strokeWidth="2.5"
      opacity="0.6"
    />
    <line
      x1="70"
      y1="70"
      x2="115"
      y2="35"
      stroke="currentColor"
      strokeWidth="2.5"
      opacity="0.6"
    />
    <line
      x1="70"
      y1="70"
      x2="25"
      y2="105"
      stroke="currentColor"
      strokeWidth="2.5"
      opacity="0.6"
    />
    <line
      x1="70"
      y1="70"
      x2="115"
      y2="105"
      stroke="currentColor"
      strokeWidth="2.5"
      opacity="0.6"
    />
    <line
      x1="70"
      y1="70"
      x2="70"
      y2="15"
      stroke="currentColor"
      strokeWidth="2.5"
      opacity="0.6"
    />
    <line
      x1="70"
      y1="70"
      x2="70"
      y2="125"
      stroke="currentColor"
      strokeWidth="2.5"
      opacity="0.6"
    />

    {/* Outer nodes - concept bubbles */}
    <circle cx="25" cy="35" r="10" fill="currentColor" opacity="0.8" />
    <circle cx="115" cy="35" r="10" fill="currentColor" opacity="0.8" />
    <circle cx="25" cy="105" r="10" fill="currentColor" opacity="0.8" />
    <circle cx="115" cy="105" r="10" fill="currentColor" opacity="0.8" />
    <circle cx="70" cy="15" r="8" fill="currentColor" opacity="0.6" />
    <circle cx="70" cy="125" r="8" fill="currentColor" opacity="0.6" />

    {/* Secondary connections for depth */}
    <line
      x1="25"
      y1="35"
      x2="10"
      y2="20"
      stroke="currentColor"
      strokeWidth="1.5"
      opacity="0.3"
    />
    <line
      x1="115"
      y1="35"
      x2="130"
      y2="20"
      stroke="currentColor"
      strokeWidth="1.5"
      opacity="0.3"
    />
    <circle cx="10" cy="20" r="5" fill="currentColor" opacity="0.4" />
    <circle cx="130" cy="20" r="5" fill="currentColor" opacity="0.4" />

    {/* Pulse rings for visual interest */}
    <circle
      cx="70"
      cy="70"
      r="35"
      stroke="currentColor"
      strokeWidth="1"
      opacity="0.2"
      fill="none"
    />
    <circle
      cx="70"
      cy="70"
      r="50"
      stroke="currentColor"
      strokeWidth="1"
      opacity="0.1"
      fill="none"
      strokeDasharray="4 4"
    />
  </svg>
);

/**
 * Playlist SVG Icon - Study playlist / media queue visualization
 */
const PlaylistIcon = () => (
  <svg
    width="140"
    height="140"
    viewBox="0 0 140 140"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* Playlist lines */}
    <rect
      x="20"
      y="35"
      width="55"
      height="10"
      rx="5"
      fill="currentColor"
      opacity="0.9"
    />
    <rect
      x="20"
      y="55"
      width="45"
      height="10"
      rx="5"
      fill="currentColor"
      opacity="0.7"
    />
    <rect
      x="20"
      y="75"
      width="50"
      height="10"
      rx="5"
      fill="currentColor"
      opacity="0.5"
    />
    <rect
      x="20"
      y="95"
      width="40"
      height="10"
      rx="5"
      fill="currentColor"
      opacity="0.35"
    />

    {/* Play button circle */}
    <circle cx="100" cy="70" r="30" fill="currentColor" opacity="0.15" />
    <circle
      cx="100"
      cy="70"
      r="30"
      stroke="currentColor"
      strokeWidth="2"
      opacity="0.4"
      fill="none"
    />

    {/* Play triangle */}
    <path
      d="M92 55L118 70L92 85V55Z"
      fill="currentColor"
      opacity="0.9"
    />

    {/* Medical cross accent - HEAL branding */}
    <rect
      x="95"
      y="110"
      width="20"
      height="5"
      rx="2.5"
      fill="currentColor"
      opacity="0.4"
    />
    <rect
      x="102.5"
      y="102.5"
      width="5"
      height="20"
      rx="2.5"
      fill="currentColor"
      opacity="0.4"
    />

    {/* Sound wave decoration */}
    <rect
      x="15"
      y="115"
      width="3"
      height="12"
      rx="1.5"
      fill="currentColor"
      opacity="0.3"
    />
    <rect
      x="22"
      y="112"
      width="3"
      height="18"
      rx="1.5"
      fill="currentColor"
      opacity="0.4"
    />
    <rect
      x="29"
      y="108"
      width="3"
      height="26"
      rx="1.5"
      fill="currentColor"
      opacity="0.5"
    />
    <rect
      x="36"
      y="112"
      width="3"
      height="18"
      rx="1.5"
      fill="currentColor"
      opacity="0.4"
    />
    <rect
      x="43"
      y="115"
      width="3"
      height="12"
      rx="1.5"
      fill="currentColor"
      opacity="0.3"
    />
  </svg>
);

/**
 * ComingSoonPage - Reusable placeholder page for upcoming features
 *
 * Features:
 * - Glassmorphism card design
 * - Custom SVG icons per feature type
 * - Framer Motion entrance animations
 * - Floating icon animation
 * - Gradient text shimmer
 * - Orbiting decorative dots
 * - Dark/Light theme adaptive
 */
export function ComingSoonPage({
  featureName,
  description,
  returnPath = "/notebook",
  returnLabel = "Back to Notebook",
}: ComingSoonPageProps) {
  const defaultDescriptions: Record<typeof featureName, string> = {
    MindMap:
      "We are crafting the ultimate MindMap experience. Visualize medical concepts, connect ideas, and master complex topics with interactive mind mapping.",
    Playlist:
      "We are crafting the ultimate Playlist experience. Curate your study sessions, organize lessons, and create personalized learning paths.",
    Adaptative:
      "We are building an adaptive learning experience. Get personalized questions, track your progress, and optimize your study path based on your performance.",
  };

  const finalDescription = description || defaultDescriptions[featureName];
  const FeatureIconComponent =
    featureName === "MindMap"
      ? MindMapIcon
      : featureName === "Adaptative"
        ? MindMapIcon // Reuse MindMap icon for Adaptative for now
        : PlaylistIcon;

  return (
    <Box
      sx={{
        minHeight: "calc(100vh - 180px)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        overflow: "hidden",
        px: 3,
        py: 6,
      }}
    >
      {/* Background decorative gradients */}
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          opacity: 0.6,
          background: (theme) =>
            theme.palette.mode === "dark"
              ? `radial-gradient(circle at 25% 25%, ${alpha("#2dd4a8", 0.1)} 0%, transparent 50%),
                 radial-gradient(circle at 75% 75%, ${alpha("#3b82f6", 0.08)} 0%, transparent 50%),
                 radial-gradient(circle at 50% 50%, ${alpha("#ef4444", 0.05)} 0%, transparent 60%)`
              : `radial-gradient(circle at 25% 25%, ${alpha("#0f9d7a", 0.08)} 0%, transparent 50%),
                 radial-gradient(circle at 75% 75%, ${alpha("#3b82f6", 0.06)} 0%, transparent 50%),
                 radial-gradient(circle at 50% 50%, ${alpha("#ef4444", 0.04)} 0%, transparent 60%)`,
          pointerEvents: "none",
        }}
      />

      {/* Orbiting decorative dots */}
      {[0, 1, 2, 3].map((i) => (
        <Box
          key={i}
          sx={{
            position: "absolute",
            width: 6 + i * 2,
            height: 6 + i * 2,
            borderRadius: "50%",
            bgcolor: "primary.main",
            opacity: 0.25 - i * 0.05,
            animation: `healOrbit ${10 + i * 3}s linear infinite`,
            animationDelay: `${i * -2.5}s`,
            top: "50%",
            left: "50%",
            transformOrigin: "center",
            pointerEvents: "none",
          }}
        />
      ))}

      {/* Main content */}
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] }}
      >
        {/* Glassmorphism card */}
        <Box
          sx={{
            maxWidth: 520,
            textAlign: "center",
            p: { xs: 4, sm: 5 },
            borderRadius: 4,
            bgcolor: (theme) =>
              theme.palette.mode === "dark"
                ? "rgba(255, 255, 255, 0.06)"
                : "rgba(255, 255, 255, 0.85)",
            backdropFilter: "blur(24px)",
            WebkitBackdropFilter: "blur(24px)",
            border: "1px solid",
            borderColor: (theme) =>
              theme.palette.mode === "dark"
                ? "rgba(255, 255, 255, 0.12)"
                : "rgba(15, 157, 122, 0.2)",
            boxShadow: (theme) =>
              theme.palette.mode === "dark"
                ? "0 8px 32px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.05)"
                : "0 8px 32px rgba(0, 0, 0, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.8)",
            animation: "healComingSoonGlow 4s ease-in-out infinite",
          }}
        >
          {/* Animated Icon with floating effect */}
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{
              duration: 3.5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <Box
              sx={{
                color: "primary.main",
                mb: 3,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <FeatureIconComponent />
            </Box>
          </motion.div>

          {/* Coming Soon Badge */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.5, type: "spring", stiffness: 200 }}
          >
            <Box
              sx={{
                display: "inline-flex",
                px: 2.5,
                py: 0.75,
                mb: 3,
                borderRadius: "9999px",
                bgcolor: (theme) => alpha(theme.palette.warning.main, 0.15),
                border: "1px solid",
                borderColor: (theme) => alpha(theme.palette.warning.main, 0.35),
              }}
            >
              <Typography
                variant="caption"
                sx={{
                  fontWeight: 700,
                  color: "warning.main",
                  textTransform: "uppercase",
                  letterSpacing: "0.12em",
                  fontSize: "0.7rem",
                }}
              >
                Coming Soon
              </Typography>
            </Box>
          </motion.div>

          {/* Title with gradient shimmer */}
          <Typography
            variant="h4"
            sx={{
              fontWeight: 800,
              mb: 2,
              background: (theme) =>
                theme.palette.mode === "dark"
                  ? "linear-gradient(135deg, #2dd4a8 0%, #86efac 40%, #2dd4a8 80%, #86efac 100%)"
                  : "linear-gradient(135deg, #0f9d7a 0%, #047857 40%, #0f9d7a 80%, #047857 100%)",
              backgroundSize: "300% 300%",
              animation: "healGradientShimmer 5s ease infinite",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            {featureName}s
          </Typography>

          {/* Description */}
          <Typography
            variant="body1"
            sx={{
              color: "text.secondary",
              mb: 4,
              lineHeight: 1.8,
              px: { xs: 0, sm: 2 },
            }}
          >
            {finalDescription}
          </Typography>

          {/* Action buttons */}
          <Box
            sx={{
              display: "flex",
              gap: 2,
              justifyContent: "center",
              flexWrap: "wrap",
            }}
          >
            <Button
              component={Link}
              href={returnPath}
              variant="outlined"
              startIcon={<ArrowBack />}
              sx={{
                borderRadius: 2.5,
                textTransform: "none",
                fontWeight: 600,
                px: 3,
                py: 1,
                borderWidth: 1.5,
                "&:hover": {
                  borderWidth: 1.5,
                },
              }}
            >
              {returnLabel}
            </Button>

            <Button
              variant="contained"
              startIcon={<NotificationsActive />}
              disabled
              sx={{
                borderRadius: 2.5,
                textTransform: "none",
                fontWeight: 600,
                px: 3,
                py: 1,
                opacity: 0.6,
                "&.Mui-disabled": {
                  bgcolor: (theme) => alpha(theme.palette.primary.main, 0.3),
                  color: (theme) =>
                    theme.palette.mode === "dark"
                      ? "rgba(255, 255, 255, 0.5)"
                      : "rgba(0, 0, 0, 0.4)",
                },
              }}
            >
              Notify Me
            </Button>
          </Box>

          {/* ETA hint */}
          <Typography
            variant="caption"
            sx={{
              display: "block",
              mt: 4,
              color: "text.disabled",
              fontStyle: "italic",
            }}
          >
            Stay tuned for updates
          </Typography>
        </Box>
      </motion.div>
    </Box>
  );
}

export default ComingSoonPage;
