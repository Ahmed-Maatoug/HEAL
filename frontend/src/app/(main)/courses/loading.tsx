import { HeartbeatLoader } from "@/components/loading/HeartbeatLoader";
import { Box, Skeleton } from "@mui/material";

/**
 * Courses route loading state.
 * Shows instantly when navigating to /courses, before data fetches.
 */
export default function CoursesLoading() {
  return (
    <Box>
      {/* Header Skeleton */}
      <Box sx={{ mb: 4 }}>
        <Skeleton variant="text" width={200} height={40} sx={{ mb: 1 }} />
        <Skeleton variant="text" width={350} height={24} />
      </Box>

      {/* Search bar skeleton */}
      <Box sx={{ mb: 4, display: "flex", gap: 2, alignItems: "center" }}>
        <Skeleton
          variant="rounded"
          width={400}
          height={56}
          sx={{ borderRadius: 3 }}
        />
        <Skeleton
          variant="rounded"
          width={300}
          height={48}
          sx={{ borderRadius: 3 }}
        />
      </Box>

      {/* Heartbeat Loader */}
      <Box sx={{ py: 6 }}>
        <HeartbeatLoader message="Chargement des spécialités médicales..." />
      </Box>
    </Box>
  );
}
