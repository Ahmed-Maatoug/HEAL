"use client";

import dynamic from "next/dynamic";
import { Box } from "@mui/material";
import { HeartbeatLoader } from "@/components/loading/HeartbeatLoader";

/**
 * Adaptative Page - Lazy-loaded Coming Soon placeholder
 *
 * Performance optimized:
 * - next/dynamic with ssr: false for zero initial bundle impact
 * - HeartbeatLoader for consistent loading experience
 */
const ComingSoonPage = dynamic(
  () => import("@/components/coming-soon/ComingSoonPage"),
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
        }}
      >
        <HeartbeatLoader message="Loading..." fullscreen={false} />
      </Box>
    ),
  }
);

export default function AdaptativePage() {
  return <ComingSoonPage featureName="Adaptative" />;
}
