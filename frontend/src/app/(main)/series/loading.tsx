import { HeartbeatLoader } from "@/components/loading/HeartbeatLoader";
import { Box, Skeleton } from "@mui/material";

/**
 * Series route loading state.
 * Shows instantly when navigating to /series/*, before data fetches.
 */
export default function SeriesLoading() {
  return (
    <Box>
      {/* Header Skeleton */}
      <Box sx={{ mb: 4 }}>
        <Skeleton variant="text" width={180} height={40} sx={{ mb: 1 }} />
        <Skeleton variant="text" width={320} height={24} />
      </Box>

      {/* Info alert skeleton */}
      <Skeleton
        variant="rounded"
        width="100%"
        height={56}
        sx={{ mb: 4, borderRadius: 1 }}
      />

      {/* Heartbeat Loader */}
      <Box sx={{ py: 6 }}>
        <HeartbeatLoader message="Chargement des séries d'examens..." />
      </Box>
    </Box>
  );
}
