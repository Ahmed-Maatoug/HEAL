import { HeartbeatLoader } from "@/components/loading/HeartbeatLoader";
import { Box } from "@mui/material";

/**
 * Adaptative Loading State
 * Shows HeartbeatLoader during page load
 */
export default function AdaptativeLoading() {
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
