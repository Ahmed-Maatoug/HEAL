"use client";

import dynamic from "next/dynamic";
import { Box } from "@mui/material";
import { HeartbeatLoader } from "@/components/loading/HeartbeatLoader";

/**
 * MindMaps Page - Knowledge Constellation Navigation
 *
 * Performance optimized:
 * - next/dynamic with ssr: false for zero initial bundle impact
 * - HeartbeatLoader for consistent loading experience
 *
 * Displays an interactive visual navigation through:
 * Day 1/2 → Certifications → Objectives → Mind Map Editor
 */
const ConstellationCanvas = dynamic(
  () =>
    import("@/components/mindmaps/constellation/ConstellationCanvas").then(
      (mod) => mod.default
    ),
  {
    ssr: false,
    loading: () => (
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "60vh",
          width: "100%",
          backgroundColor: "rgba(3, 7, 18, 1)",
        }}
      >
        <HeartbeatLoader message="Initializing constellation..." fullscreen={false} />
      </Box>
    ),
  }
);

export default function MindMapsPage() {
  return (
    <Box
      sx={{
        width: "100%",
        height: "calc(100vh - 64px)", // Account for header
        overflow: "hidden", // Prevent scrolling
      }}
    >
      <ConstellationCanvas />
    </Box>
  );
}
