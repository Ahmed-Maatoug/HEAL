"use client";

import { use } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Divider,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Chip,
  Alert,
  Breadcrumbs,
  LinearProgress,
} from "@mui/material";
import {
  ExpandMore,
  CheckCircle,
  Cancel,
  Home,
  Replay,
  NavigateNext,
} from "@mui/icons-material";
import Link from "next/link";
import { useGetGradedSubmissionQuery } from "@/api/assessmentApi";
import { HeartbeatLoader } from "@/components/loading/HeartbeatLoader";
import { AchievementCelebration, useCelebration } from "@/components/gamification";

// Convert slug to display name
function slugToDisplayName(slug: string): string {
  return slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export default function CertificationSeriesResultsPage({
  params,
}: {
  params: Promise<{
    specialtySlug: string;
    seriesSlug: string;
    submissionId: string;
  }>;
}) {
  const { specialtySlug, seriesSlug, submissionId } = use(params);
  const specialtyName = slugToDisplayName(specialtySlug);
  const seriesName = slugToDisplayName(seriesSlug);
  const submissionIdNum = parseInt(submissionId);

  const {
    data: result,
    isLoading,
    error,
  } = useGetGradedSubmissionQuery(submissionIdNum);

  // Celebration hook - tracks if celebration has been shown for this submission
  const { shouldShow: shouldShowCelebration, markAsShown: markCelebrationShown } = useCelebration(
    `series-certification-${submissionId}`,
    "SERIES_COMPLETED"
  );

  if (isLoading) {
    return (
      <Box sx={{ py: 8 }}>
        <HeartbeatLoader message="Chargement des resultats..." />
      </Box>
    );
  }

  if (error || !result) {
    return (
      <Alert severity="error">
        Impossible de charger les resultats. Veuillez reessayer.
      </Alert>
    );
  }

  const scorePercent = (result.score / result.maxScore) * 100;
  const passed = result.passed;

  // Show celebration only if passed and not shown before
  const showCelebration = shouldShowCelebration && passed;

  return (
    <Box sx={{ maxWidth: 900, mx: "auto" }}>
      {/* Achievement Celebration */}
      {showCelebration && (
        <AchievementCelebration
          type="SERIES_COMPLETED"
          metadata={{ seriesName }}
          onComplete={markCelebrationShown}
        />
      )}
      {/* Breadcrumb */}
      <Breadcrumbs separator={<NavigateNext fontSize="small" />} sx={{ mb: 3 }}>
        <Link
          href="/series"
          style={{ color: "inherit", textDecoration: "none" }}
        >
          Series
        </Link>
        <Link
          href={`/series/certification/${specialtySlug}`}
          style={{ color: "inherit", textDecoration: "none" }}
        >
          {specialtyName}
        </Link>
        <Link
          href={`/series/certification/${specialtySlug}/${seriesSlug}`}
          style={{ color: "inherit", textDecoration: "none" }}
        >
          {seriesName}
        </Link>
        <Typography color="text.primary" fontWeight={600}>
          Resultats
        </Typography>
      </Breadcrumbs>

      {/* Score Card */}
      <Card
        sx={{
          mb: 4,
          border: 2,
          borderColor: passed ? "success.main" : "error.main",
          borderRadius: 3,
          overflow: "hidden",
        }}
      >
        <Box
          sx={{
            bgcolor: passed ? "success.main" : "error.main",
            color: "white",
            p: 4,
            textAlign: "center",
          }}
        >
          <Typography variant="h2" fontWeight={700} sx={{ mb: 1 }}>
            {scorePercent.toFixed(1)}%
          </Typography>
          <Typography variant="h5">
            {passed ? "Felicitations ! Vous avez reussi !" : "Serie non reussie"}
          </Typography>
          <Typography variant="body1" sx={{ mt: 1, opacity: 0.9 }}>
            {result.correctAnswers} / {result.totalQuestions} reponses correctes
          </Typography>
        </Box>

        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: "flex", gap: 3, flexWrap: "wrap", mb: 3 }}>
            <Box>
              <Typography variant="caption" color="text.secondary">
                Score
              </Typography>
              <Typography variant="h6" fontWeight={700}>
                {result.score} / {result.maxScore} pts
              </Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary">
                Correctes
              </Typography>
              <Typography variant="h6" fontWeight={700} color="success.main">
                {result.correctAnswers}
              </Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary">
                Incorrectes
              </Typography>
              <Typography variant="h6" fontWeight={700} color="error.main">
                {result.totalQuestions - result.correctAnswers}
              </Typography>
            </Box>
          </Box>

          <LinearProgress
            variant="determinate"
            value={scorePercent}
            color={passed ? "success" : "error"}
            sx={{ height: 10, borderRadius: 5, mb: 3 }}
          />

          <Box sx={{ display: "flex", gap: 2, justifyContent: "center" }}>
            <Button
              component={Link}
              href={`/series/certification/${specialtySlug}/${seriesSlug}`}
              variant="outlined"
              startIcon={<Replay />}
            >
              Reessayer
            </Button>
            <Button
              component={Link}
              href={`/series/certification/${specialtySlug}`}
              variant="contained"
              startIcon={<Home />}
            >
              Retour a la specialite
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* Question Review */}
      <Typography variant="h5" fontWeight={700} sx={{ mb: 2 }}>
        Revision des questions
      </Typography>

      {result.questionResults.map((qr, idx) => (
        <Accordion key={qr.questionId} sx={{ mb: 1 }}>
          <AccordionSummary expandIcon={<ExpandMore />}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 2,
                width: "100%",
              }}
            >
              {qr.isCorrect ? (
                <CheckCircle color="success" />
              ) : (
                <Cancel color="error" />
              )}
              <Typography fontWeight={600}>Question {idx + 1}</Typography>
              <Chip
                label={qr.difficulty}
                size="small"
                color={
                  qr.difficulty === "EASY"
                    ? "success"
                    : qr.difficulty === "HARD"
                      ? "error"
                      : "warning"
                }
                sx={{ ml: "auto", mr: 2 }}
              />
            </Box>
          </AccordionSummary>
          <AccordionDetails>
            <Typography
              variant="body1"
              sx={{ mb: 2, whiteSpace: "pre-wrap" }}
            >
              {qr.questionText}
            </Typography>

            <Divider sx={{ my: 2 }} />

            <Box sx={{ mb: 2 }}>
              <Typography variant="caption" color="text.secondary">
                Votre reponse:{" "}
                {qr.isCorrect ? (
                  <Chip label="Correcte" size="small" color="success" />
                ) : (
                  <Chip label="Incorrecte" size="small" color="error" />
                )}
              </Typography>
            </Box>

            {qr.explanation && (
              <Box
                sx={{
                  p: 2,
                  bgcolor: "primary.light",
                  borderRadius: 2,
                  borderLeft: 4,
                  borderColor: "primary.main",
                }}
              >
                <Typography variant="subtitle2" color="primary.main" gutterBottom>
                  Explication
                </Typography>
                <Typography variant="body2">{qr.explanation}</Typography>
              </Box>
            )}
          </AccordionDetails>
        </Accordion>
      ))}
    </Box>
  );
}
