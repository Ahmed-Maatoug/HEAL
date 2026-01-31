import { HeartbeatLoader } from "@/components/loading/HeartbeatLoader";
import { Box } from "@mui/material";

/**
 * Global loading state for the (main) route group.
 * This file triggers INSTANTLY when navigation begins,
 * before any data fetching blocks the route transition.
 *
 * Next.js 16 Suspense boundary - provides non-blocking navigation.
 */
export default function MainLoading() {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "60vh",
        width: "100%",
      }}
    >
      <HeartbeatLoader message="Chargement..." fullscreen={false} />
    </Box>
  );
}
