"use client";

import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid2";
import Typography from "@mui/material/Typography";
import { Style, CheckCircle, Schedule } from "@mui/icons-material";
import { HealGlassCard } from "../common";

interface StatsCardsProps {
  totalDecks: number;
  totalCards: number;
  masteredCards: number;
  dueCards: number;
}

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: number;
  color: string;
}

function StatCard({ icon, label, value, color }: StatCardProps) {
  return (
    <HealGlassCard variant="subtle" sx={{ p: 2.5 }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
        <Box
          sx={{
            width: 48,
            height: 48,
            borderRadius: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            bgcolor: `${color}20`,
            color: color,
          }}
        >
          {icon}
        </Box>
        <Box>
          <Typography
            variant="h5"
            sx={{
              fontWeight: 700,
              color: (theme) => theme.palette.heal.textPrimary,
              lineHeight: 1.2,
            }}
          >
            {value.toLocaleString()}
          </Typography>
          <Typography
            variant="body2"
            sx={{ color: (theme) => theme.palette.heal.textTertiary }}
          >
            {label}
          </Typography>
        </Box>
      </Box>
    </HealGlassCard>
  );
}

export default function StatsCards({
  totalDecks,
  totalCards,
  masteredCards,
  dueCards,
}: StatsCardsProps) {
  // const masteryRate =
  //   totalCards > 0 ? Math.round((masteredCards / totalCards) * 100) : 0;

  return (
    <Grid container spacing={2} sx={{ mb: 3 }}>
      <Grid size={{ xs: 6, sm: 3 }}>
        <StatCard
          icon={<Style />}
          label="Total Decks"
          value={totalDecks}
          color="#3b82f6"
        />
      </Grid>
      <Grid size={{ xs: 6, sm: 3 }}>
        <StatCard
          icon={<Style />}
          label="Total Cards"
          value={totalCards}
          color="#8b5cf6"
        />
      </Grid>
      <Grid size={{ xs: 6, sm: 3 }}>
        <StatCard
          icon={<CheckCircle />}
          label="Mastered"
          value={masteredCards}
          color="#22c55e"
        />
      </Grid>
      <Grid size={{ xs: 6, sm: 3 }}>
        <StatCard
          icon={<Schedule />}
          label="Due Today"
          value={dueCards}
          color="#f59e0b"
        />
      </Grid>
    </Grid>
  );
}
