import { HeartbeatLoader } from "@/components/loading/HeartbeatLoader";
import { Box, Skeleton } from "@mui/material";

/**
 * Certification series loading state.
 * Shows instantly when navigating to /series/certification.
 */
export default function CertificationSeriesLoading() {
  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Skeleton variant="text" width={200} height={40} sx={{ mb: 1 }} />
        <Skeleton variant="text" width={400} height={24} />
      </Box>

      {/* Info alert */}
      <Skeleton
        variant="rounded"
        width="100%"
        height={56}
        sx={{ mb: 4, borderRadius: 1 }}
      />

      {/* Accordion skeletons */}
      {[1, 2].map((i) => (
        <Skeleton
          key={i}
          variant="rounded"
          width="100%"
          height={72}
          sx={{ mb: 2, borderRadius: 2 }}
        />
      ))}

      {/* Heartbeat Loader */}
      <Box sx={{ py: 4 }}>
        <HeartbeatLoader message="Chargement des certifications..." />
      </Box>
    </Box>
  );
}
