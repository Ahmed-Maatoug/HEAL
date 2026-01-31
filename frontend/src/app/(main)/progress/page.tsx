"use client";

import { Box, Typography, Card, CardContent } from "@mui/material";
import { TrendingUp } from "@mui/icons-material";

export default function ProgressPage() {
  return (
    <Box>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        My Progress
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Track your learning progress across all courses
      </Typography>

      <Card>
        <CardContent sx={{ textAlign: "center", py: 6 }}>
          <TrendingUp sx={{ fontSize: 64, color: "primary.main", mb: 2 }} />
          <Typography variant="h6" gutterBottom>
            Progress tracking coming soon
          </Typography>
          <Typography variant="body2" color="text.secondary">
            View your analytics page for detailed performance insights
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
}
