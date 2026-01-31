"use client";

import {
  useGetExamsByModuleQuery,
  useGetQuestionsByExamQuery,
  useGetAnswersByQuestionQuery,
} from "@/api/assessmentApi";
import {
  useGetSpecialtiesQuery,
  useGetModulesBySpecialtyQuery,
} from "@/api/contentApi";
import {
  useGetActiveSessionQuery,
  useCreateSessionMutation,
  useUpdateSessionMutation,
  useResetSessionMutation,
  useCompleteSessionMutation,
} from "@/api/sessionApi";
import { HeartbeatLoader } from "@/components/loading/HeartbeatLoader";
import {
  Box,
  Typography,
  Button,
  Paper,
  Chip,
  IconButton,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  Badge,
  Tooltip,
  CircularProgress,
} from "@mui/material";
import {
  Timer,
  Bookmark,
  BookmarkBorder,
  Close,
  GridView,
  ChevronLeft,
  ChevronRight,
  Quiz,
  TrendingUp,
  StickyNote2,
  ReportProblem,
  CheckCircle,
} from "@mui/icons-material";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState, useEffect, useMemo, useCallback } from "react";
import {
  ExitConfirmDialog,
  QcmNotePanel,
  ReportDialog,
  BookmarkedQuestionsDrawer,
  ExamModeToggle,
  ExamTimer,
  TimeUpDialog,
  useExamTimer,
  SessionStatusBox,
  CompletedSessionBox,
  ExplanationPanel,
  AnswerOption,
  ProgressGrid,
  IncompleteSubmissionWarning,
} from "@/components/qcm";
import type { ExamMode } from "@/components/qcm";
import ColorLegend from "@/components/qcm/ColorLegend";
import { useNavigationGuard } from "@/hooks/useNavigationGuard";
import { useAnswerStatuses } from "@/hooks/useAnswerStatuses";
import { useAppSelector } from "@/store/hooks";
import { useUser } from "@/contexts/UserContext";
import { useGetObjectiveProgressQuery } from "@/api/progressApi";

// LocalStorage keys
const BOOKMARK_STORAGE_KEY_PREFIX = "qcm-bookmarks-";
const NOTE_STORAGE_KEY_PREFIX = "qcm-notes-";

// Helper to check if a question has a note saved
function checkQuestionHasNote(questionId: number): boolean {
  if (typeof window === "undefined") return false;
  if (!questionId) return false;
  try {
    const storageKey = `${NOTE_STORAGE_KEY_PREFIX}${questionId}`;
    const savedNote = localStorage.getItem(storageKey);
    if (!savedNote) return false;
    const parsed = JSON.parse(savedNote);
    return parsed.content && parsed.content.trim().length > 0;
  } catch {
    return false;
  }
}

// Helper to create URL-friendly slug
function toSlug(str: string): string {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

// Convert slug back to faculty name
function slugToFaculty(slug: string): string {
  const mapping: Record<string, string> = {
    fmt: "F.M.Tunis",
    fms: "F.M.Sousse",
    fmm: "F.M.Monastir",
    fmsfax: "F.M.Sfax",
  };
  return mapping[slug] || slug;
}

export default function SeriesPage() {
  const params = useParams();
  const router = useRouter();
  const certifSlug = params.certifSlug as string;
  const objectiveSlug = params.objectiveSlug as string;
  const facultySlug = params.faculty as string;
  const year = params.year as string;

  const facultyName = slugToFaculty(facultySlug);

  // Get student ID from context
  const { userId: studentId } = useUser();

  // Mode: "preparation" or "qcm"
  const [mode, setMode] = useState<"preparation" | "qcm">("preparation");
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<
    Record<number, number[]>
  >({});
  const [bookmarked, setBookmarked] = useState<Set<number>>(new Set());

  // Exam mode state (standard = stopwatch, timed = countdown)
  const [examMode, setExamMode] = useState<ExamMode>("standard");
  const [showTimeUpDialog, setShowTimeUpDialog] = useState(false);
  const [timerPaused, setTimerPaused] = useState(true);

  // Time limit from series config (would come from API)
  const timeLimitMinutes = 45; // Default 45 minutes for this series
  const allowTimedMode = true; // Series allows timed mode

  // UI states
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [showNotePanel, setShowNotePanel] = useState(false);
  const [showReportDialog, setShowReportDialog] = useState(false);
  const [showBookmarksDrawer, setShowBookmarksDrawer] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasNote, setHasNote] = useState(false);

  // Callback to refresh note indicator when note panel closes
  const handleNotePanelClose = useCallback(() => {
    setShowNotePanel(false);
    // Will be updated by the useEffect below
  }, []);

  // Reveal state for showing correct/incorrect answers
  const [isRevealing, setIsRevealing] = useState(false);
  const [revealedCorrectAnswers, setRevealedCorrectAnswers] = useState<number[]>([]);
  const [revealedQuestions, setRevealedQuestions] = useState<Set<number>>(new Set());
  const [showExplanation, setShowExplanation] = useState(false);
  const [explanationContent, setExplanationContent] = useState("");

  // Skipped questions state (questions where user clicked Next without answering)
  const [skippedQuestions, setSkippedQuestions] = useState<Set<number>>(new Set());

  // Incomplete submission warning state
  const [showIncompleteWarning, setShowIncompleteWarning] = useState(false);
  const [unansweredIndices, setUnansweredIndices] = useState<number[]>([]);

  // Navigation guard - only active in QCM mode
  const {
    showConfirmDialog: showNavGuard,
    confirmExit,
    cancelExit,
  } = useNavigationGuard({
    enabled: mode === "qcm",
    message: "Are you sure you want to leave?",
  });

  const { data: specialties, isLoading: loadingSpecialties } =
    useGetSpecialtiesQuery();

  const specialty = specialties?.find(
    (s) => toSlug(s.title) === certifSlug && s.code.endsWith("_ECN")
  );

  const { data: modules, isLoading: loadingModules } =
    useGetModulesBySpecialtyQuery(specialty?.id || 0, { skip: !specialty });

  const objectiveModule = modules?.find(
    (m) => toSlug(m.title) === objectiveSlug
  );

  // Get exams for this module
  const { data: moduleExams, isLoading: loadingExams } =
    useGetExamsByModuleQuery(objectiveModule?.id || 0, {
      skip: !objectiveModule,
    });

  // Find the exam for this objectiveModule/faculty/year
  const exam = useMemo(() => {
    if (!moduleExams || !objectiveModule) return null;
    return moduleExams.find((e) => {
      if (e.moduleId !== objectiveModule.id) return false;
      const hasFaculty = e.title.includes(facultyName);
      const hasYear = e.title.includes(year);
      return hasFaculty && hasYear;
    });
  }, [moduleExams, objectiveModule, facultyName, year]);

  const {
    data: questions = [],
    isFetching: isFetchingQuestions,
  } = useGetQuestionsByExamQuery(exam?.id || 0, {
    skip: !exam,
  });

  const questionIds = useMemo(
    () => questions?.map((q) => q.id) || [],
    [questions]
  );

  const { data: answers, isFetching: isFetchingAnswers } =
    useGetAnswersByQuestionQuery(questionIds, {
      skip: questionIds.length === 0,
    });

  // Calculate answer statuses for revealed questions (memoized)
  const questionStatuses = useAnswerStatuses(
    selectedAnswers,
    answers,
    questions,
    revealedQuestions
  );

  // Session management
  const { data: activeSession, isLoading: isLoadingSession } = useGetActiveSessionQuery(
    {
      examType: "OBJECTIVE_SERIES",
      examId: exam?.id,
      studentId: studentId!,
    },
    {
      skip: !exam?.id || !studentId,
    }
  );

  const [createSession] = useCreateSessionMutation();
  const [updateSession] = useUpdateSessionMutation();
  const [resetSession, { isLoading: isResetting }] = useResetSessionMutation();
  const [completeSession] = useCompleteSessionMutation();

  // Fetch progress data for this objective
  const { data: progressData } = useGetObjectiveProgressQuery(
    { moduleId: String(objectiveModule?.id || 0), faculty: facultyName, year },
    { skip: !objectiveModule?.id || !studentId }
  );

  // Check if session is completed
  const isSessionCompleted = activeSession?.status === "COMPLETED";

  // Set exam mode from active session if it exists
  useEffect(() => {
    if (activeSession?.mode) {
      setExamMode(activeSession.mode);
    }
  }, [activeSession?.mode]);

  // Check if current question has a note saved (re-check when panel closes)
  useEffect(() => {
    const currentQuestionId = questions?.[currentQuestion]?.id;
    if (currentQuestionId) {
      setHasNote(checkQuestionHasNote(currentQuestionId));
    } else {
      setHasNote(false);
    }
  }, [questions, currentQuestion, showNotePanel]);

  // Handler to restart exam (reset session)
  const handleRestartExam = async () => {
    if (!activeSession?.sessionId) return;

    try {
      await resetSession(activeSession.sessionId).unwrap();
      // Reset local state
      setSelectedAnswers({});
      const emptyBookmarks = new Set<number>();
      setBookmarked(emptyBookmarks);
      saveBookmarks(emptyBookmarks);
      setCurrentQuestion(0);
      // Reset timer and go directly to QCM mode
      resetTimer();
      setMode("qcm");
    } catch (err) {
      console.error("Failed to reset session:", err);
    }
  };

  // Load bookmarks from localStorage - intentional sync from external storage
  useEffect(() => {
    if (exam?.id) {
      const storageKey = `${BOOKMARK_STORAGE_KEY_PREFIX}${exam.id}`;
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);

          setBookmarked(new Set(parsed));
        } catch {
          // Ignore parse errors
        }
      }
    }
  }, [exam?.id]);

  // Save bookmarks to localStorage
  const saveBookmarks = useCallback(
    (newBookmarks: Set<number>) => {
      if (exam?.id) {
        const storageKey = `${BOOKMARK_STORAGE_KEY_PREFIX}${exam.id}`;
        localStorage.setItem(
          storageKey,
          JSON.stringify(Array.from(newBookmarks))
        );
      }
    },
    [exam]
  );

  // Use the exam timer hook for unified timer management
  // For standard mode: restore elapsed time from session
  // For timed mode: always start fresh (user requirement)
  const initialTime = activeSession && examMode === "standard"
    ? activeSession.elapsedSeconds
    : 0;

  const {
    elapsedSeconds,
    formattedTime,
    isTimeUp,
    reset: resetTimer,
  } = useExamTimer({
    mode: examMode,
    timeLimitMinutes: examMode === "timed" ? timeLimitMinutes : null,
    initialElapsedSeconds: initialTime,
    onTimeUp: () => {
      setShowTimeUpDialog(true);
    },
    paused: timerPaused,
  });

  // Handler to start exam
  const handleStartExam = async () => {
    if (questions.length === 0) return;

    // Resume from session if exists
    if (activeSession) {
      if (activeSession.answers && Object.keys(activeSession.answers).length > 0) {
        setSelectedAnswers(activeSession.answers);
      }
      if (activeSession.bookmarks && activeSession.bookmarks.length > 0) {
        setBookmarked(new Set(activeSession.bookmarks));
      }
      if (activeSession.currentQuestionIndex > 0) {
        setCurrentQuestion(activeSession.currentQuestionIndex);
      }
    } else {
      // Create new session
      try {
        await createSession({
          examType: "OBJECTIVE_SERIES",
          examId: exam?.id,
          studentId: studentId!,
          mode: examMode,
          totalQuestions: questions.length,
          timeLimitMinutes,
        });
      } catch (err) {
        console.error("Failed to create session:", err);
      }
    }

    // Don't reset timer - it's already initialized with the correct value
    // from initialElapsedSeconds in useExamTimer
    setMode("qcm");
  };

  // Auto-save answers to backend (debounced)
  const saveAnswersToSession = useCallback(
    async (answersToSave: Record<number, number[]>) => {
      if (!activeSession?.sessionId) return;
      try {
        await updateSession({
          sessionId: activeSession.sessionId,
          answers: answersToSave,
          bookmarks: Array.from(bookmarked),
          currentQuestionIndex: currentQuestion,
          elapsedSeconds,
        });
      } catch (err) {
        console.error("Failed to save answers:", err);
      }
    },
    [activeSession?.sessionId, updateSession, bookmarked, currentQuestion, elapsedSeconds]
  );

  // Auto-save on answer change (debounced)
  useEffect(() => {
    if (mode !== "qcm" || Object.keys(selectedAnswers).length === 0) return;

    const timeoutId = setTimeout(() => {
      saveAnswersToSession(selectedAnswers);
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [mode, selectedAnswers, saveAnswersToSession]);

  // Start/pause timer based on mode
  useEffect(() => {
    setTimerPaused(mode !== "qcm");
  }, [mode]);

  // Convert answers from Record<questionIndex, answerIds[]> to SubmissionAnswer[]
  const convertAnswersForSubmission = useCallback(() => {
    return Object.entries(selectedAnswers).map(([questionIndex, answerIds]) => {
      const question = questions[parseInt(questionIndex)];
      return {
        questionId: question?.id || 0,
        selectedAnswerIds: answerIds,
      };
    });
  }, [selectedAnswers, questions]);

  // Handle time up - auto submit
  const handleTimeUpSubmit = useCallback(async () => {
    setShowTimeUpDialog(false);
    if (!activeSession?.sessionId) return;

    setIsSubmitting(true);
    try {
      await completeSession({
        sessionId: activeSession.sessionId,
        answers: convertAnswersForSubmission(),
      }).unwrap();
      // Go back to preparation to show completion UI
      setMode("preparation");
      resetTimer();
    } catch (err) {
      console.error("Failed to submit exam:", err);
    } finally {
      setIsSubmitting(false);
    }
  }, [activeSession?.sessionId, convertAnswersForSubmission, completeSession, resetTimer]);

  // Handle manual submit - now checks for unanswered questions
  const handleSubmitExam = useCallback(async () => {
    if (!activeSession?.sessionId || !questions) return;

    // Check for unanswered questions
    const unanswered = questions
      .map((_, idx) => idx)
      .filter(idx => !selectedAnswers[idx] || selectedAnswers[idx].length === 0);

    if (unanswered.length > 0) {
      setUnansweredIndices(unanswered);
      setShowIncompleteWarning(true);
      return; // Block submission
    }

    setIsSubmitting(true);
    try {
      const result = await completeSession({
        sessionId: activeSession.sessionId,
        answers: convertAnswersForSubmission(),
      }).unwrap();
      // Redirect to results page with submission ID
      router.push(
        `/series/objective/${certifSlug}/${objectiveSlug}/${facultySlug}/${year}/results/${result.submissionId}`
      );
    } catch (err) {
      console.error("Failed to submit exam:", err);
      setIsSubmitting(false);
    }
  }, [activeSession?.sessionId, questions, selectedAnswers, convertAnswersForSubmission, completeSession, router, certifSlug, objectiveSlug, facultySlug, year]);

  // Handler to navigate to first unanswered question
  const handleGoToUnanswered = useCallback(() => {
    setShowIncompleteWarning(false);
    if (unansweredIndices.length > 0) {
      setCurrentQuestion(unansweredIndices[0]);
    }
  }, [unansweredIndices]);

  if (loadingSpecialties || loadingExams || loadingModules) {
    return (
      <Box sx={{ py: 8 }}>
        <HeartbeatLoader message="Loading..." />
      </Box>
    );
  }

  if (!specialty || !objectiveModule) {
    return (
      <Alert severity="error" sx={{ mt: 4 }}>
        Series not found
      </Alert>
    );
  }

  if (!exam) {
    return (
      <Alert severity="info" sx={{ mt: 4 }}>
        No series found for {facultyName} {year}
      </Alert>
    );
  }

  const totalQuestions = questions?.length || 0;

  // Mock past attempts
  const pastAttempts = [
    { progress: 3, average: 4.47, duration: "1min 21sec", date: "28/12/25" },
  ];

  // PREPARATION MODE
  if (mode === "preparation") {
    return (
      <Box sx={{ display: "flex", gap: 4, minHeight: "70vh" }}>
        {/* Left Panel */}
        <Box sx={{ flex: 1, maxWidth: 700 }}>
          {/* Breadcrumb */}
          <Box sx={{ mb: 4 }}>
            <Typography
              component={Link}
              href="/series/objective"
              variant="h4"
              fontWeight={700}
              sx={(theme) => ({
                display: "inline-block",
                borderBottom: 3,
                borderImage:
                  theme.palette.mode === "dark"
                    ? "linear-gradient(90deg, #2dd4a8, #1a9d7a) 1"
                    : "linear-gradient(90deg, #0f9d7a, #0d8a6b) 1",
                pb: 0.5,
                textDecoration: "none",
                color: "inherit",
                "&:hover": { opacity: 0.8 },
              })}
            >
              Objective Series
            </Typography>
            <Typography
              component="span"
              variant="h4"
              fontWeight={400}
              color="text.secondary"
              sx={{ ml: 1 }}
            >
              /{" "}
              <Link
                href={`/series/objective/${certifSlug}`}
                style={{ color: "inherit", textDecoration: "none" }}
              >
                <Box component="span" sx={{ "&:hover": { opacity: 0.7 }, transition: "opacity 0.2s" }}>
                  {specialty.title}
                </Box>
              </Link>{" "}
              /{" "}
              <Link
                href={`/series/objective/${certifSlug}/${objectiveSlug}`}
                style={{ color: "inherit", textDecoration: "none" }}
              >
                <Box component="span" sx={{ "&:hover": { opacity: 0.7 }, transition: "opacity 0.2s" }}>
                  {objectiveModule.title}
                </Box>
              </Link>
            </Typography>
          </Box>

          {/* Series Title */}
          <Typography
            variant="h4"
            fontWeight={700}
            color="error.main"
            sx={{ mb: 3 }}
          >
            {facultyName} {year}
          </Typography>

          {/* Stats Row */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 4, mb: 4 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Quiz sx={{ color: "text.secondary" }} />
              <Typography variant="body1" fontWeight={600}>
                {totalQuestions} QCM
              </Typography>
            </Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <TrendingUp sx={{ color: "text.secondary" }} />
              <Typography variant="body1">
                Progress: <strong>0/{totalQuestions}</strong>
              </Typography>
            </Box>
          </Box>

          {/* Completed Session Box */}
          {isSessionCompleted && progressData && (
            <CompletedSessionBox
              progress={progressData}
              backHref={`/series/objective/${certifSlug}/${objectiveSlug}`}
              backLabel="Retour à l'objectif"
              onRestart={handleRestartExam}
              isResetting={isResetting}
              title={`${facultyName} ${year}`}
            />
          )}

          {/* Active Session Status Box (for in-progress sessions) */}
          {activeSession && !isSessionCompleted && (
            <SessionStatusBox
              session={activeSession}
              totalQuestions={totalQuestions}
              onContinue={handleStartExam}
              onRestart={handleRestartExam}
              isResetting={isResetting}
            />
          )}

          {/* Color Legend */}
          <Box sx={{ mb: 3 }}>
            <ColorLegend variant="standard" />
          </Box>

          {/* Exam Mode Selection Box - Only show if no active session */}
          {!activeSession && (
            <Paper
              variant="outlined"
              sx={{
                p: 3,
                mb: 4,
                borderRadius: 2,
                borderColor: "primary.main",
                borderWidth: 2,
              }}
            >
              <ExamModeToggle
                mode={examMode}
                onModeChange={setExamMode}
                timeLimitMinutes={timeLimitMinutes}
                allowTimedMode={allowTimedMode}
              />
            </Paper>
          )}

          {/* Action Buttons - Only show if no active session */}
          {!activeSession && (
          <Box sx={{ display: "flex", gap: 2, mb: 5 }}>
            <Button
              component={Link}
              href={`/series/objective/${certifSlug}/${objectiveSlug}`}
              variant="outlined"
              sx={(theme) => ({
                borderColor: theme.palette.mode === "dark" ? "#2dd4a8" : "#0f9d7a",
                color: theme.palette.mode === "dark" ? "#2dd4a8" : "#0f9d7a",
                "&:hover": {
                  borderColor: theme.palette.mode === "dark" ? "#1a9d7a" : "#0d8a6b",
                  bgcolor: theme.palette.mode === "dark" ? "rgba(45, 212, 168, 0.04)" : "rgba(15, 157, 122, 0.04)",
                },
              })}
            >
              Back
            </Button>
            <Button
              onClick={handleStartExam}
              disabled={
                isFetchingQuestions || isFetchingAnswers || questions.length === 0
              }
              variant="contained"
              size="large"
              startIcon={
                isFetchingQuestions ? (
                  <CircularProgress size={20} color="inherit" />
                ) : undefined
              }
              sx={{
                bgcolor: "primary.main",
                "&:hover": { bgcolor: "primary.dark" },
                px: 4,
              }}
            >
              {isFetchingQuestions
                ? "Loading..."
                : examMode === "timed"
                  ? `Start (${timeLimitMinutes} min)`
                  : "Start"}
            </Button>
          </Box>
          )}

          {/* Past Attempts */}
          <Box>
            <Typography
              variant="subtitle1"
              fontWeight={700}
              color="primary.main"
              sx={{ mb: 2 }}
            >
              Recent attempts:
            </Typography>

            <TableContainer
              component={Paper}
              variant="outlined"
              sx={{ borderRadius: 2 }}
            >
              <Table size="small">
                <TableBody>
                  {pastAttempts.length > 0 ? (
                    pastAttempts.map((attempt, idx) => (
                      <TableRow key={idx}>
                        <TableCell>
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 1,
                            }}
                          >
                            <TrendingUp
                              sx={{ fontSize: 18, color: "text.secondary" }}
                            />
                            <Typography variant="body2">
                              Progress: <strong>{attempt.progress}</strong>
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">
                            Average: <strong>{attempt.average}</strong>
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">
                            Duration: <strong>{attempt.duration}</strong>
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">
                            Date: <strong>{attempt.date}</strong>
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={4}>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{ textAlign: "center", py: 2 }}
                        >
                          No previous attempts
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        </Box>

        {/* Right Panel - Motivational */}
        <Box
          sx={{
            flex: 1,
            display: { xs: "none", md: "flex" },
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            p: 4,
          }}
        >
          <Box sx={{ width: "100%", maxWidth: 400, textAlign: "center" }}>
            <Typography variant="h3" fontWeight={300} sx={{ mb: 2 }}>
              Don&apos;t stress, do your{" "}
              <Box
                component="span"
                sx={{ color: "primary.main", fontWeight: 700 }}
              >
                best
              </Box>
            </Typography>
            <Box
              sx={{
                width: "100%",
                height: 300,
                bgcolor: "action.hover",
                borderRadius: 4,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                mt: 4,
              }}
            >
              <Typography variant="body2" color="text.secondary">
                Illustration
              </Typography>
            </Box>
          </Box>
        </Box>

      </Box>
    );
  }

  // QCM MODE
  if (!questions || questions.length === 0) {
    return (
      <Alert severity="error" sx={{ mt: 4 }}>
        No questions found for this series.
      </Alert>
    );
  }

  const currentQ = questions[currentQuestion];
  const currentAnswers =
    answers?.filter((a) => a.questionId === currentQ?.id) || [];
  const answeredSet = new Set(Object.keys(selectedAnswers).map(Number));
  const isMultiSelect = true; // Always multi-choice for objective series

  const handleSelectAnswer = (answerId: number) => {
    // Block selection during reveal
    if (isRevealing) return;

    // Always allow multi-select: toggle the answer
    setSelectedAnswers((prev) => {
      const current = prev[currentQuestion] || [];
      const isSelected = current.includes(answerId);
      const newAnswers = isSelected
        ? current.filter((id) => id !== answerId)
        : [...current, answerId];
      return {
        ...prev,
        [currentQuestion]: newAnswers,
      };
    });

    // Clear skip state if user is now answering a previously skipped question
    if (skippedQuestions.has(currentQuestion)) {
      setSkippedQuestions(prev => {
        const newSet = new Set(prev);
        newSet.delete(currentQuestion);
        return newSet;
      });
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion((prev) => prev - 1);
    }
  };

  const handleNext = () => {
    if (isRevealing) return; // Prevent multiple clicks during reveal

    const isAnswered = selectedAnswers[currentQuestion]?.length > 0;

    if (!isAnswered) {
      // SKIPPED: Don't reveal correct answers, show skip message in panel
      setSkippedQuestions(prev => new Set(prev).add(currentQuestion));
      setRevealedCorrectAnswers([]); // Empty - don't show correct
      setIsRevealing(true);
      setExplanationContent(""); // Empty - panel will show "non repondue" message

      // Show explanation panel faster for skipped questions
      setTimeout(() => {
        setShowExplanation(true);
      }, 500);
    } else {
      // ANSWERED: Normal reveal flow
      setRevealedQuestions((prev) => new Set(prev).add(currentQuestion));

      // Find correct answers for current question
      const correctIds = currentAnswers.filter((a: { isCorrect: boolean; id: number }) => a.isCorrect).map((a: { id: number }) => a.id);
      const correctAnswer = currentAnswers.find((a: { isCorrect: boolean }) => a.isCorrect);
      const explanation = correctAnswer?.explanation || "Aucune explication disponible pour cette question.";

      // Start reveal
      setRevealedCorrectAnswers(correctIds);
      setIsRevealing(true);
      setExplanationContent(explanation);

      // Show explanation after 1.5s
      setTimeout(() => {
        setShowExplanation(true);
      }, 1500);
    }
  };

  const handleCloseExplanation = () => {
    setShowExplanation(false);
    setTimeout(() => {
      setIsRevealing(false);
      setRevealedCorrectAnswers([]);

      // Move to next question (not last question - finish is handled by ExplanationPanel)
      if (currentQuestion < questions.length - 1) {
        setCurrentQuestion((prev) => prev + 1);
      }
      // On last question, don't auto-advance - user will click "Terminer" in the panel
    }, 200);
  };

  const handleToggleBookmark = () => {
    setBookmarked((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(currentQuestion)) {
        newSet.delete(currentQuestion);
      } else {
        newSet.add(currentQuestion);
      }
      saveBookmarks(newSet);
      return newSet;
    });
  };

  const handleRemoveBookmark = (questionIndex: number) => {
    setBookmarked((prev) => {
      const newSet = new Set(prev);
      newSet.delete(questionIndex);
      saveBookmarks(newSet);
      return newSet;
    });
  };

  const handleCloseRequest = () => {
    setShowExitConfirm(true);
  };

  const handleConfirmClose = async () => {
    // Save session before exiting
    if (activeSession?.sessionId) {
      try {
        await updateSession({
          sessionId: activeSession.sessionId,
          answers: selectedAnswers,
          bookmarks: Array.from(bookmarked),
          currentQuestionIndex: currentQuestion,
          elapsedSeconds,
        });
      } catch (err) {
        console.error("Failed to save session on exit:", err);
      }
    }
    setShowExitConfirm(false);
    setMode("preparation");
    resetTimer();
  };

  // Handle navigation guard exit
  const handleNavGuardConfirm = async () => {
    // Save session before exiting
    if (activeSession?.sessionId) {
      try {
        await updateSession({
          sessionId: activeSession.sessionId,
          answers: selectedAnswers,
          bookmarks: Array.from(bookmarked),
          currentQuestionIndex: currentQuestion,
          elapsedSeconds,
        });
      } catch (err) {
        console.error("Failed to save session on exit:", err);
      }
    }
    confirmExit();
  };

  return (
    <Box
      sx={{
        height: "calc(100vh - 64px)",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      {/* Header */}
      <Paper
        elevation={0}
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          p: 2,
          borderBottom: 1,
          borderColor: "divider",
          flexShrink: 0,
          bgcolor: "background.paper",
          borderRadius: 0,
        }}
      >
        <Box>
          <Typography variant="h6" fontWeight={700} color="error.main">
            {facultyName} {year}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {objectiveModule.title}
          </Typography>
        </Box>

        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Chip
            label={`${currentQuestion + 1}/${questions.length}`}
            color="primary"
            sx={{ fontWeight: 700 }}
          />
          <ExamTimer
            mode={examMode}
            timeLimitMinutes={examMode === "timed" ? timeLimitMinutes : null}
            paused={timerPaused}
            showProgress={examMode === "timed"}
          />

          {/* Bookmarks Button with Badge */}
          <Tooltip title="Flagged questions">
            <IconButton onClick={() => setShowBookmarksDrawer(true)}>
              <Badge
                badgeContent={bookmarked.size}
                color="warning"
                sx={{
                  "& .MuiBadge-badge": {
                    bgcolor: "#f59e0b",
                    color: "white",
                  },
                }}
              >
                <Bookmark color={bookmarked.size > 0 ? "warning" : "inherit"} />
              </Badge>
            </IconButton>
          </Tooltip>

          {/* Bookmark Current Question */}
          <Tooltip title="Add to bookmarks">
            <IconButton onClick={handleToggleBookmark}>
              {bookmarked.has(currentQuestion) ? (
                <Bookmark color="warning" />
              ) : (
                <BookmarkBorder />
              )}
            </IconButton>
          </Tooltip>

          {/* Notes Button */}
          <Tooltip title={hasNote ? "View note" : "Add note"}>
            <IconButton onClick={() => setShowNotePanel(true)}>
              <StickyNote2 color={hasNote ? "warning" : "inherit"} />
            </IconButton>
          </Tooltip>

          {/* Report Button */}
          <Tooltip title="Report an error">
            <IconButton onClick={() => setShowReportDialog(true)}>
              <ReportProblem />
            </IconButton>
          </Tooltip>

          <IconButton onClick={handleCloseRequest}>
            <Close />
          </IconButton>
        </Box>
      </Paper>

      {/* Main Content */}
      <Box
        sx={{
          flex: 1,
          display: "flex",
          p: 3,
          pb: 10,
          gap: 4,
          overflow: "auto",
          minHeight: 0,
        }}
      >
        {/* Question Panel */}
        <Box sx={{ flex: 1, overflow: "auto" }}>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}>
              {/* Multi-choice is default - no indicator needed */}
            </Box>
            <Typography
              variant="body1"
              sx={{
                fontSize: "1.1rem",
                lineHeight: 1.8,
                whiteSpace: "pre-wrap",
              }}
            >
              {currentQ?.questionText}
            </Typography>
          </Paper>

          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {currentAnswers.map((answer, idx) => (
              <AnswerOption
                key={answer.id}
                letter={String.fromCharCode(65 + idx)}
                text={answer.answerText}
                isSelected={
                  selectedAnswers[currentQuestion]?.includes(answer.id) || false
                }
                isMultiSelect={isMultiSelect}
                onSelect={() => handleSelectAnswer(answer.id)}
                isRevealed={isRevealing}
                isCorrect={revealedCorrectAnswers.includes(answer.id)}
                showCorrectHighlight={true}
              />
            ))}
          </Box>
        </Box>

        {/* Progress Navigator */}
        <Box sx={{ width: 300, flexShrink: 0 }}>
          <Paper sx={{ p: 2 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
              <GridView sx={{ color: "text.secondary" }} />
              <Typography variant="subtitle1" fontWeight={600}>
                Progress
              </Typography>
            </Box>

            <ProgressGrid
              total={questions.length}
              current={currentQuestion}
              answered={answeredSet}
              bookmarked={bookmarked}
              revealedQuestions={revealedQuestions}
              questionStatuses={questionStatuses}
              skippedQuestions={skippedQuestions}
              onSelect={setCurrentQuestion}
            />
          </Paper>
        </Box>
      </Box>

      {/* Footer Navigation - Fixed at bottom */}
      <Paper
        elevation={0}
        sx={{
          position: "fixed",
          bottom: 0,
          left: { xs: 0, md: "var(--app-sidebar-width, 72px)" },
          right: 0,
          zIndex: 1200,
          p: 2,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderTop: 1,
          borderColor: "divider",
          bgcolor: "background.paper",
          borderRadius: 0,
        }}
      >
        <Button
          variant="outlined"
          startIcon={<ChevronLeft />}
          onClick={handlePrevious}
          disabled={currentQuestion === 0}
          sx={{
            minWidth: 140,
            borderRadius: 2,
            textTransform: "none",
            fontWeight: 600,
          }}
        >
          Previous
        </Button>

        <Box sx={{ flex: 1, display: "flex", justifyContent: "center", px: 3 }}>
          <Chip
            label={`${answeredSet.size}/${questions.length} answered`}
            color="primary"
            variant="outlined"
            sx={{ fontWeight: 600 }}
          />
        </Box>

        <Button
          variant="contained"
          color="primary"
          endIcon={<ChevronRight />}
          onClick={handleNext}
          disabled={isRevealing || isSubmitting}
          sx={{
            minWidth: 140,
            borderRadius: 2,
            textTransform: "none",
            fontWeight: 600,
          }}
        >
          {currentQuestion === questions.length - 1 ? "Valider" : "Suivant"}
        </Button>
      </Paper>

      {/* Explanation Panel */}
      <ExplanationPanel
        open={showExplanation}
        onClose={handleCloseExplanation}
        explanationContent={explanationContent}
        questionNumber={currentQuestion + 1}
        isLastQuestion={currentQuestion === questions.length - 1}
        onFinish={handleSubmitExam}
        isSkipped={skippedQuestions.has(currentQuestion)}
        isSubmitting={isSubmitting}
      />

      {/* Dialogs and Panels */}
      <ExitConfirmDialog
        open={showExitConfirm}
        onClose={() => setShowExitConfirm(false)}
        onConfirm={handleConfirmClose}
      />

      {/* Navigation Guard Dialog (for browser back, etc.) */}
      <ExitConfirmDialog
        open={showNavGuard}
        onClose={cancelExit}
        onConfirm={handleNavGuardConfirm}
      />

      <QcmNotePanel
        open={showNotePanel}
        onClose={handleNotePanelClose}
        questionId={currentQ?.id || 0}
        questionNumber={currentQuestion + 1}
      />

      <ReportDialog
        open={showReportDialog}
        onClose={() => setShowReportDialog(false)}
        questionId={currentQ?.id || 0}
        questionNumber={currentQuestion + 1}
      />

      <BookmarkedQuestionsDrawer
        open={showBookmarksDrawer}
        onClose={() => setShowBookmarksDrawer(false)}
        bookmarkedQuestions={bookmarked}
        totalQuestions={questions.length}
        currentQuestion={currentQuestion}
        onNavigate={setCurrentQuestion}
        onRemoveBookmark={handleRemoveBookmark}
      />

      {/* Time Up Dialog - Only shows in timed mode when time expires */}
      <TimeUpDialog
        open={showTimeUpDialog}
        onSubmit={handleTimeUpSubmit}
        answeredCount={answeredSet.size}
        totalCount={questions.length}
      />

      {/* Incomplete Submission Warning - Shows when user tries to finish with unanswered questions */}
      <IncompleteSubmissionWarning
        open={showIncompleteWarning}
        onClose={() => setShowIncompleteWarning(false)}
        onGoToUnanswered={handleGoToUnanswered}
        unansweredCount={unansweredIndices.length}
        unansweredIndices={unansweredIndices}
      />
    </Box>
  );
}
