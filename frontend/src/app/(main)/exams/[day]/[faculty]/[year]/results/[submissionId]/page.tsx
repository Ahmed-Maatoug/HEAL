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

// Parse day number from slug
function parseDayNumber(daySlug: string): number {
  const match = daySlug.match(/jour-(\d+)/);
  return match ? parseInt(match[1]) : 1;
}

// Convert faculty slug to name
function slugToFacultyName(slug: string): string {
  const mapping: Record<string, string> = {
    tunis: "F.M.Tunis",
    monastir: "F.M.Monastir",
    sousse: "F.M.Sousse",
    sfax: "F.M.Sfax",
  };
  return mapping[slug] || `F.M.${slug.charAt(0).toUpperCase() + slug.slice(1)}`;
}

export default function ExamResultsPage({
  params,
}: {
  params: Promise<{
    day: string;
    faculty: string;
    year: string;
    submissionId: string;
  }>;
}) {
  const { day: daySlug, faculty: facultySlug, year, submissionId } = use(params);
  const dayNumber = parseDayNumber(daySlug);
  const facultyName = slugToFacultyName(facultySlug);
  const submissionIdNum = parseInt(submissionId);

  const {
    data: result,
    isLoading,
    error,
  } = useGetGradedSubmissionQuery(submissionIdNum);

  if (isLoading) {
    return (
      <Box sx={{ py: 8 }}>
        <HeartbeatLoader message="Loading results..." />
      </Box>
    );
  }

  if (error || !result) {
    return (
      <Alert severity="error">
        Failed to load results. Please try again later.
      </Alert>
    );
  }

  const scorePercent = (result.score / result.maxScore) * 100;
  const passed = result.passed;

  return (
    <Box sx={{ maxWidth: 900, mx: "auto" }}>
      {/* Breadcrumb */}
      <Breadcrumbs separator={<NavigateNext fontSize="small" />} sx={{ mb: 3 }}>
        <Link
          href="/exams"
          style={{ color: "inherit", textDecoration: "none" }}
        >
          Examens
        </Link>
        <Link
          href={`/exams/${daySlug}`}
          style={{ color: "inherit", textDecoration: "none" }}
        >
          Jour {dayNumber}
        </Link>
        <Link
          href={`/exams/${daySlug}/${facultySlug}`}
          style={{ color: "inherit", textDecoration: "none" }}
        >
          {facultyName}
        </Link>
        <Link
          href={`/exams/${daySlug}/${facultySlug}/${year}`}
          style={{ color: "inherit", textDecoration: "none" }}
        >
          {year}
        </Link>
        <Typography color="text.primary" fontWeight={600}>
          Résultats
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
            {passed ? "Félicitations ! Vous avez réussi !" : "Examen non réussi"}
          </Typography>
          <Typography variant="body1" sx={{ mt: 1, opacity: 0.9 }}>
            {result.correctAnswers} / {result.totalQuestions} réponses correctes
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
              href={`/exams/${daySlug}/${facultySlug}/${year}`}
              variant="outlined"
              startIcon={<Replay />}
            >
              Réessayer
            </Button>
            <Button
              component={Link}
              href="/exams"
              variant="contained"
              startIcon={<Home />}
            >
              Retour aux examens
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* Question Review */}
      <Typography variant="h5" fontWeight={700} sx={{ mb: 2 }}>
        Révision des questions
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
                Votre réponse:{" "}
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
