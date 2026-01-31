"use client";

import {
  Box,
  Paper,
  Typography,
  Button,
  CircularProgress,
  Chip,
} from "@mui/material";
import {
  CheckCircle,
  Refresh,
  ArrowBack,
  Assessment,
  EmojiEvents,
  TrendingUp,
} from "@mui/icons-material";
import Link from "next/link";
import type { QCMProgressData } from "@/api/progressApi";

interface CompletedSessionBoxProps {
  /**
   * Progress data from the backend
   */
  progress: QCMProgressData;
  /**
   * URL to navigate back to the listing page
   */
  backHref: string;
  /**
   * Label for the back button
   */
  backLabel?: string;
  /**
   * Called when user clicks "Réessayer"
   */
  onRestart: () => void;
  /**
   * Optional callback to view detailed results
   */
  onViewResults?: () => void;
  /**
   * Whether the restart action is in progress
   */
  isResetting?: boolean;
  /**
   * Optional custom title
   */
  title?: string;
}

/**
 * Displays completion status after a QCM is finished.
 * Shows score, best score, attempt count with options to retry or go back.
 *
 * Uses success-colored styling (green) to indicate completion.
 */
export function CompletedSessionBox({
  progress,
  backHref,
  backLabel = "Retour à la liste",
  onRestart,
  onViewResults,
  isResetting = false,
  title = "Session terminée",
}: CompletedSessionBoxProps) {
  const latestScore = progress.latestScore ?? 0;
  const bestScore = progress.bestScore;
  const isPassed = latestScore >= 50;
  const isNewBest = bestScore !== undefined && latestScore >= bestScore;

  // Format date
  const formatDate = (dateString?: string): string => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <Paper
      variant="outlined"
      sx={{
        p: 3,
        mb: 3,
        borderRadius: 2,
        borderWidth: 2,
        borderColor: isPassed ? "success.main" : "warning.main",
        bgcolor: (theme) =>
          theme.palette.mode === "dark"
            ? isPassed
              ? "rgba(34, 197, 94, 0.1)"
              : "rgba(245, 158, 11, 0.1)"
            : isPassed
              ? "rgba(34, 197, 94, 0.05)"
              : "rgba(245, 158, 11, 0.05)",
        transition: "all 0.2s ease-in-out",
        "&:hover": {
          borderColor: isPassed ? "success.dark" : "warning.dark",
          boxShadow: (theme) =>
            theme.palette.mode === "dark"
              ? isPassed
                ? "0 4px 20px rgba(34, 197, 94, 0.15)"
                : "0 4px 20px rgba(245, 158, 11, 0.15)"
              : isPassed
                ? "0 4px 20px rgba(34, 197, 94, 0.1)"
                : "0 4px 20px rgba(245, 158, 11, 0.1)",
        },
      }}
    >
      {/* Header */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 3 }}>
        <Box
          sx={{
            width: 48,
            height: 48,
            borderRadius: "50%",
            bgcolor: isPassed
              ? "rgba(34, 197, 94, 0.2)"
              : "rgba(245, 158, 11, 0.2)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <CheckCircle
            sx={{
              color: isPassed ? "success.main" : "warning.main",
              fontSize: 28,
            }}
          />
        </Box>
        <Box sx={{ flex: 1 }}>
          <Typography variant="h6" fontWeight={600}>
            {title}
          </Typography>
          {progress.lastAttemptAt && (
            <Typography variant="caption" color="text.secondary">
              {formatDate(progress.lastAttemptAt)}
            </Typography>
          )}
        </Box>
        {isNewBest && (
          <Chip
            icon={<EmojiEvents sx={{ fontSize: 16 }} />}
            label="Nouveau record!"
            size="small"
            color="success"
            sx={{ fontWeight: 600 }}
          />
        )}
      </Box>

      {/* Score Display */}
      <Box
        sx={{
          display: "flex",
          gap: 4,
          mb: 3,
          flexWrap: "wrap",
          justifyContent: "center",
        }}
      >
        {/* Latest Score - Large */}
        <Box sx={{ textAlign: "center" }}>
          <Typography variant="caption" color="text.secondary" display="block">
            Dernier score
          </Typography>
          <Typography
            variant="h3"
            fontWeight={700}
            sx={{
              color: isPassed ? "success.main" : "warning.main",
              lineHeight: 1.2,
            }}
          >
            {latestScore.toFixed(0)}%
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {progress.correctAnswers}/{progress.totalQuestions} correct
          </Typography>
        </Box>

        {/* Best Score */}
        {bestScore !== undefined && bestScore !== latestScore && (
          <Box sx={{ textAlign: "center" }}>
            <Typography
              variant="caption"
              color="text.secondary"
              display="block"
            >
              Meilleur score
            </Typography>
            <Typography
              variant="h4"
              fontWeight={600}
              sx={{ color: "text.primary", lineHeight: 1.2 }}
            >
              {bestScore.toFixed(0)}%
            </Typography>
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, justifyContent: "center" }}>
              <EmojiEvents sx={{ fontSize: 14, color: "warning.main" }} />
              <Typography variant="caption" color="text.secondary">
                Record personnel
              </Typography>
            </Box>
          </Box>
        )}

        {/* Attempt Count */}
        <Box sx={{ textAlign: "center" }}>
          <Typography variant="caption" color="text.secondary" display="block">
            Tentatives
          </Typography>
          <Typography
            variant="h4"
            fontWeight={600}
            sx={{ color: "text.primary", lineHeight: 1.2 }}
          >
            {progress.attemptCount}
          </Typography>
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, justifyContent: "center" }}>
            <TrendingUp sx={{ fontSize: 14, color: "info.main" }} />
            <Typography variant="caption" color="text.secondary">
              {progress.attemptCount === 1 ? "Première fois" : "Essais"}
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Completion Percentage Bar */}
      <Box sx={{ mb: 3 }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
          <Typography variant="caption" color="text.secondary">
            Taux de réussite
          </Typography>
          <Typography variant="caption" fontWeight={600}>
            {progress.completionPercentage.toFixed(0)}%
          </Typography>
        </Box>
        <Box
          sx={{
            height: 8,
            borderRadius: 1,
            bgcolor: (theme) =>
              theme.palette.mode === "dark"
                ? "rgba(255, 255, 255, 0.1)"
                : "rgba(0, 0, 0, 0.08)",
            overflow: "hidden",
          }}
        >
          <Box
            sx={{
              height: "100%",
              width: `${Math.min(progress.completionPercentage, 100)}%`,
              borderRadius: 1,
              bgcolor: isPassed ? "success.main" : "warning.main",
              transition: "width 0.3s ease-in-out",
            }}
          />
        </Box>
      </Box>

      {/* Action Buttons */}
      <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
        <Button
          component={Link}
          href={backHref}
          variant="outlined"
          startIcon={<ArrowBack />}
          sx={{
            flex: 1,
            minWidth: 140,
            borderWidth: 2,
            "&:hover": {
              borderWidth: 2,
            },
          }}
        >
          {backLabel}
        </Button>
        <Button
          variant="contained"
          onClick={onRestart}
          disabled={isResetting}
          startIcon={
            isResetting ? (
              <CircularProgress size={16} color="inherit" />
            ) : (
              <Refresh />
            )
          }
          sx={{
            flex: 1,
            minWidth: 140,
            bgcolor: "primary.main",
            "&:hover": {
              bgcolor: "primary.dark",
            },
          }}
        >
          Réessayer
        </Button>
        {onViewResults && (
          <Button
            variant="outlined"
            onClick={onViewResults}
            startIcon={<Assessment />}
            color="info"
            sx={{
              flex: 1,
              minWidth: 140,
              borderWidth: 2,
              "&:hover": {
                borderWidth: 2,
              },
            }}
          >
            Voir les résultats
          </Button>
        )}
      </Box>
    </Paper>
  );
}

export default CompletedSessionBox;
