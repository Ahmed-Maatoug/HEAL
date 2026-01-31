"use client";

import {
  Box,
  Card,
  CardContent,
  Grid2 as Grid,
  Typography,
  LinearProgress,
} from "@mui/material";
import { CalendarToday, Quiz } from "@mui/icons-material";
import Link from "next/link";
import { useGetExamsQuery } from "@/api/assessmentApi";
import { HeartbeatLoader } from "@/components/loading/HeartbeatLoader";
import { AccentBar } from "@/components/common";

// Parse day from exam title
function parseDayFromTitle(title: string): number {
  const lowerTitle = title.toLowerCase();
  if (
    lowerTitle.includes("jour 2") ||
    lowerTitle.includes("day 2") ||
    lowerTitle.includes("j2")
  ) {
    return 2;
  }
  return 1;
}

// Day card component
function DayCard({
  day,
  totalQuestions,
  completedQuestions,
}: {
  day: number;
  totalQuestions: number;
  completedQuestions: number;
}) {
  const progressPercent =
    totalQuestions > 0 ? (completedQuestions / totalQuestions) * 100 : 0;

  return (
    <Card
      component={Link}
      href={`/exams/jour-${day}`}
      sx={{
        textDecoration: "none",
        height: "100%",
        border: 2,
        borderColor: "primary.main",
        borderRadius: 3,
        transition: "all 0.2s ease",
        cursor: "pointer",
        "&:hover": {
          transform: "translateY(-4px)",
          boxShadow: 4,
          borderColor: "#14b8a6",
        },
      }}
    >
      <CardContent sx={{ p: 4, textAlign: "center" }}>
        <Box
          sx={{
            width: 80,
            height: 80,
            borderRadius: "50%",
            bgcolor: "primary.main",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            mx: "auto",
            mb: 3,
          }}
        >
          <CalendarToday sx={{ fontSize: 40, color: "white" }} />
        </Box>

        <Typography
          variant="h4"
          fontWeight={700}
          color="text.primary"
          sx={{ mb: 1 }}
        >
          Jour {day}
        </Typography>

        <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
          {day === 1
            ? "Première journée d'examen"
            : "Deuxième journée d'examen"}
        </Typography>

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 1,
            mb: 2,
          }}
        >
          <Quiz sx={{ fontSize: 20, color: "text.secondary" }} />
          <Typography variant="body1" color="text.secondary">
            {completedQuestions} / {totalQuestions} questions
          </Typography>
        </Box>

        <LinearProgress
          variant="determinate"
          value={progressPercent}
          sx={{
            height: 8,
            borderRadius: 4,
            bgcolor: "action.hover",
            "& .MuiLinearProgress-bar": {
              borderRadius: 4,
              background: "linear-gradient(90deg, #f59e0b 0%, #fbbf24 100%)",
            },
          }}
        />
      </CardContent>
    </Card>
  );
}

export default function ExamsPage() {
  const { data: exams, isLoading } = useGetExamsQuery();

  // Count questions by day
  const dayStats = exams?.reduce(
    (acc, exam) => {
      const day = parseDayFromTitle(exam.title);
      if (!acc[day]) {
        acc[day] = { totalQuestions: 0, completedQuestions: 0 };
      }
      acc[day].totalQuestions += exam.questionCount || 0;
      return acc;
    },
    {} as Record<number, { totalQuestions: number; completedQuestions: number }>
  );

  if (isLoading) {
    return (
      <Box sx={{ py: 8 }}>
        <HeartbeatLoader message="Loading exams..." />
      </Box>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography
          variant="h4"
          fontWeight={700}
          sx={{
            fontSize: { xs: "1.5rem", sm: "1.75rem", md: "2rem", lg: "2.125rem" },
          }}
        >
          Exams
        </Typography>
        <AccentBar mt={1} mb={1.5} />
        <Typography variant="body1" color="text.secondary">
          Select the exam day
        </Typography>
      </Box>

      {/* Day Cards */}
      <Grid container spacing={4}>
        <Grid size={{ xs: 12, md: 6 }}>
          <DayCard
            day={1}
            totalQuestions={dayStats?.[1]?.totalQuestions || 0}
            completedQuestions={dayStats?.[1]?.completedQuestions || 0}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <DayCard
            day={2}
            totalQuestions={dayStats?.[2]?.totalQuestions || 0}
            completedQuestions={dayStats?.[2]?.completedQuestions || 0}
          />
        </Grid>
      </Grid>
    </Box>
  );
}
