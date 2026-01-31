import { HeartbeatLoader } from "@/components/loading/HeartbeatLoader";
import { Box, Skeleton } from "@mui/material";

/**
 * Objective series loading state.
 * Shows instantly when navigating to /series/objective.
 */
export default function ObjectiveSeriesLoading() {
  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Skeleton variant="text" width={200} height={40} sx={{ mb: 1 }} />
        <Skeleton variant="text" width={380} height={24} />
      </Box>

      {/* Filters skeleton */}
      <Box sx={{ mb: 4, display: "flex", gap: 2 }}>
        <Skeleton
          variant="rounded"
          width={200}
          height={48}
          sx={{ borderRadius: 2 }}
        />
        <Skeleton
          variant="rounded"
          width={200}
          height={48}
          sx={{ borderRadius: 2 }}
        />
      </Box>

      {/* Heartbeat Loader */}
      <Box sx={{ py: 6 }}>
        <HeartbeatLoader message="Chargement des objectifs..." />
      </Box>
    </Box>
  );
}
