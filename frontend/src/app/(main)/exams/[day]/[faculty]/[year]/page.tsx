"use client";

import { use, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Alert,
  Chip,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Paper,
} from "@mui/material";
import {
  PlayArrow,
  Timer,
  Quiz,
  CheckCircle,
  Info,
  School,
} from "@mui/icons-material";
import { HeartbeatLoader } from "@/components/loading/HeartbeatLoader";
import { AccentBar } from "@/components/common/AccentBar";
import Link from "next/link";
import { useGetExamsQuery } from "@/api/assessmentApi";
import {
  useGetActiveSessionQuery,
  useResetSessionMutation,
} from "@/api/sessionApi";
import { ExamModeToggle, SessionStatusBox, CompletedSessionBox } from "@/components/qcm";
import type { ExamMode } from "@/components/qcm";
import ColorLegend from "@/components/qcm/ColorLegend";
import { useAppSelector } from "@/store/hooks";
import { useUser } from "@/contexts/UserContext";
import {
  useGetExamProgressByDayQuery,
  type ExamDay,
  type QCMProgressData,
} from "@/api/progressApi";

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

// Parse university from exam title
function parseUniversity(title: string): string | null {
  const match = title.match(/F\.M\.(Tunis|Monastir|Sousse|Sfax)/i);
  return match ? `F.M.${match[1]}` : null;
}

// Parse year from exam title
function parseYear(title: string): string | null {
  const match = title.match(/20\d{2}/);
  return match ? match[0] : null;
}

export default function ExamPreparationPage({
  params,
}: {
  params: Promise<{ day: string; faculty: string; year: string }>;
}) {
  const { day: daySlug, faculty: facultySlug, year } = use(params);
  const dayNumber = parseDayNumber(daySlug);
  const facultyName = slugToFacultyName(facultySlug);
  const router = useRouter();

  // Get student ID from context
  const { userId: studentId } = useUser();

  // Exam mode state (standard = stopwatch, timed = countdown)
  const [examMode, setExamMode] = useState<ExamMode>("standard");

  const { data: exams, isLoading, error } = useGetExamsQuery();

  // Find the exam for this day, faculty, and year
  const exam = exams?.find((e) => {
    const examDay = parseDayFromTitle(e.title);
    const examUniversity = parseUniversity(e.title);
    const examYear = parseYear(e.title);
    return (
      examDay === dayNumber &&
      examUniversity?.toLowerCase() === facultyName.toLowerCase() &&
      examYear === year
    );
  });

  // Query for active session
  const {
    data: activeSession,
    isLoading: isLoadingSession,
  } = useGetActiveSessionQuery(
    {
      examType: "EXAM",
      examId: exam?.id,
      studentId: studentId!,
    },
    {
      skip: !exam?.id || !studentId,
    }
  );

  // Convert day to ExamDay enum
  const examDay: ExamDay = dayNumber === 2 ? "JOUR_2" : "JOUR_1";

  // Fetch progress data for this specific exam
  const { data: progressData } = useGetExamProgressByDayQuery(
    { day: examDay, faculty: facultyName, year },
    { skip: !studentId }
  );

  // Check if session is completed
  const isSessionCompleted = activeSession?.status === "COMPLETED";

  // Reset session mutation
  const [resetSession, { isLoading: isResetting }] = useResetSessionMutation();

  // Set exam mode from active session if it exists
  useEffect(() => {
    if (activeSession?.mode) {
      setExamMode(activeSession.mode);
    }
  }, [activeSession?.mode]);

  // Handler to navigate to QCM
  const handleStartExam = () => {
    if (!exam) return;

    // Navigate to QCM page with mode
    router.push(
      `/exams/${daySlug}/${facultySlug}/${year}/qcm?mode=${examMode}`
    );
  };

  // Handler to restart exam (reset session)
  const handleRestartExam = async () => {
    if (!activeSession?.sessionId) return;

    try {
      await resetSession(activeSession.sessionId).unwrap();
      // Navigate to QCM with fresh=true to skip loading old session data
      router.push(
        `/exams/${daySlug}/${facultySlug}/${year}/qcm?mode=${examMode}&fresh=true`
      );
    } catch (err) {
      console.error("Failed to reset session:", err);
    }
  };

  if (isLoading || isLoadingSession) {
    return (
      <Box sx={{ py: 8 }}>
        <HeartbeatLoader message="Préparation de l'examen..." />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error">
        Failed to load exam. Please try again later.
      </Alert>
    );
  }

  if (!exam) {
    return (
      <Box>
        {/* Page Title with Navigation */}
        <Box sx={{ mb: 3 }}>
          <Box sx={{ display: "flex", alignItems: "baseline", gap: 1 }}>
            <Box>
              <Typography
                component={Link}
                href="/exams"
                variant="h4"
                fontWeight={700}
                sx={{
                  textDecoration: "none",
                  color: "inherit",
                  "&:hover": { opacity: 0.8 },
                }}
              >
                Examens
              </Typography>
              <AccentBar mt={1} mb={0} maxWidth={200} />
            </Box>
            <Typography variant="h4" fontWeight={400} color="text.secondary">
              /{" "}
              <Link
                href={`/exams/${daySlug}`}
                style={{ color: "inherit", textDecoration: "none" }}
              >
                <Box component="span" sx={{ "&:hover": { opacity: 0.7 }, transition: "opacity 0.2s" }}>
                  Jour {dayNumber}
                </Box>
              </Link>
              {" / "}
              <Box component="span">{facultyName}</Box>
              {" / "}
              <Box component="span" sx={{ fontWeight: 600, color: "text.primary" }}>{year}</Box>
            </Typography>
          </Box>
        </Box>
        <Alert severity="info">
          No exam available for {facultyName} {year} - Day {dayNumber}.
        </Alert>
      </Box>
    );
  }

  const questionCount = exam.questionCount || 0;
  const duration = exam.timeLimitMinutes || 180;

  return (
    <Box>
      {/* Page Title with Navigation */}
      <Box sx={{ mb: 2 }}>
        <Box sx={{ display: "flex", alignItems: "baseline", gap: 1 }}>
          <Box>
            <Typography
              component={Link}
              href="/exams"
              variant="h4"
              fontWeight={700}
              sx={{
                textDecoration: "none",
                color: "inherit",
                "&:hover": { opacity: 0.8 },
              }}
            >
              Examens
            </Typography>
            <AccentBar mt={1} mb={0} maxWidth={200} />
          </Box>
          <Typography variant="h4" fontWeight={400} color="text.secondary">
            /{" "}
            <Link
              href={`/exams/${daySlug}`}
              style={{ color: "inherit", textDecoration: "none" }}
            >
              <Box component="span" sx={{ "&:hover": { opacity: 0.7 }, transition: "opacity 0.2s" }}>
                Jour {dayNumber}
              </Box>
            </Link>
            {" / "}
            <Box component="span">{facultyName}</Box>
            {" / "}
            <Box component="span" sx={{ fontWeight: 600, color: "text.primary" }}>{year}</Box>
          </Typography>
        </Box>
      </Box>

      {/* Centered Card */}
      <Box sx={{ maxWidth: 800, mx: "auto" }}>
        <Card
          sx={{
            border: 2,
            borderColor: "#14b8a6",
            borderRadius: 3,
            overflow: "hidden",
          }}
        >
          {/* Header */}
          <Box
            sx={{
              bgcolor: "primary.main",
              color: "white",
              p: 2.5,
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 1 }}>
              <School sx={{ fontSize: 32 }} />
              <Box>
                <Chip
                  label={`${facultyName} ${year} - Jour ${dayNumber}`}
                  size="small"
                  sx={{
                    bgcolor: "rgba(255,255,255,0.2)",
                    color: "white",
                    mb: 0.5,
                  }}
                />
                <Typography variant="h5" fontWeight={700}>
                  {exam.title}
                </Typography>
              </Box>
            </Box>
            {exam.description && (
              <Typography variant="body2" sx={{ opacity: 0.9, mt: 1 }}>
                {exam.description}
              </Typography>
            )}
          </Box>

          <CardContent sx={{ p: 3 }}>
            {/* Stats */}
            <Box
              sx={{
                display: "flex",
                gap: 4,
                mb: 3,
                flexWrap: "wrap",
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Quiz color="primary" />
                <Box>
                  <Typography variant="h6" fontWeight={700}>
                    {questionCount}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Questions
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Timer color="primary" />
                <Box>
                  <Typography variant="h6" fontWeight={700}>
                    {Math.floor(duration / 60)}h {duration % 60}min
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Durée
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <CheckCircle color="success" />
                <Box>
                  <Typography variant="h6" fontWeight={700}>
                    {exam.passingScore || 60}%
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Score minimum
                  </Typography>
                </Box>
              </Box>
            </Box>

            {/* Instructions */}
            <Typography
              variant="subtitle1"
              fontWeight={600}
              sx={{ mb: 1.5, display: "flex", alignItems: "center", gap: 1 }}
            >
              <Info color="primary" />
              Instructions
            </Typography>

            <List dense disablePadding sx={{ mb: 3 }}>
              <ListItem sx={{ py: 0.5, px: 0 }}>
                <ListItemIcon sx={{ minWidth: 32 }}>
                  <CheckCircle fontSize="small" color="success" />
                </ListItemIcon>
                <ListItemText primary="Lisez attentivement chaque question avant de répondre" />
              </ListItem>
              <ListItem sx={{ py: 0.5, px: 0 }}>
                <ListItemIcon sx={{ minWidth: 32 }}>
                  <CheckCircle fontSize="small" color="success" />
                </ListItemIcon>
                <ListItemText primary="Une fois une réponse sélectionnée, vous ne pourrez pas la modifier" />
              </ListItem>
              <ListItem sx={{ py: 0.5, px: 0 }}>
                <ListItemIcon sx={{ minWidth: 32 }}>
                  <CheckCircle fontSize="small" color="success" />
                </ListItemIcon>
                <ListItemText primary="Utilisez les outils de marquage pour signaler les questions à revoir" />
              </ListItem>
              <ListItem sx={{ py: 0.5, px: 0 }}>
                <ListItemIcon sx={{ minWidth: 32 }}>
                  <CheckCircle fontSize="small" color="success" />
                </ListItemIcon>
                <ListItemText primary="L'explication s'affichera après chaque réponse" />
              </ListItem>
            </List>

            {/* Color Legend */}
            <Box sx={{ mb: 3 }}>
              <ColorLegend variant="exam" />
            </Box>

            {/* Completed Session Box */}
            {isSessionCompleted && progressData && (
              <CompletedSessionBox
                progress={progressData}
                backHref={`/exams/${daySlug}`}
                backLabel="Retour aux examens"
                onRestart={handleRestartExam}
                isResetting={isResetting}
                title={`${facultyName} ${year} - Jour ${dayNumber}`}
              />
            )}

            {/* Active Session Status Box (for in-progress sessions) */}
            {activeSession && !isSessionCompleted && (
              <SessionStatusBox
                session={activeSession}
                totalQuestions={questionCount}
                onContinue={handleStartExam}
                onRestart={handleRestartExam}
                isResetting={isResetting}
              />
            )}

            {/* Exam Mode Selection - Only show if no active session */}
            {!activeSession && (
              <Paper
                variant="outlined"
                sx={{
                  p: 2.5,
                  mb: 3,
                  borderRadius: 2,
                  borderColor: "primary.main",
                  borderWidth: 2,
                }}
              >
                <ExamModeToggle
                  mode={examMode}
                  onModeChange={setExamMode}
                  timeLimitMinutes={duration}
                  allowTimedMode={Boolean(exam.timeLimitMinutes)}
                />
              </Paper>
            )}

            {/* Start Button - Only show if no active session */}
            {!activeSession && (
              <Box sx={{ textAlign: "center" }}>
                <Button
                  onClick={handleStartExam}
                  variant="contained"
                  size="large"
                  startIcon={<PlayArrow />}
                  sx={{
                    px: 6,
                    py: 1.5,
                    fontSize: "1.1rem",
                    borderRadius: 2,
                    textTransform: "none",
                  }}
                >
                  {examMode === "timed"
                    ? `Commencer (${Math.floor(duration / 60)}h ${duration % 60}min)`
                    : "Commencer l'examen"}
                </Button>
              </Box>
            )}
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
}
