"use client";

import { use, useState, useEffect, useMemo, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Box,
  Typography,
  Button,
  Paper,
  Chip,
  IconButton,
  Alert,
  Badge,
  Checkbox,
  Tooltip,
  Divider,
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
  StickyNote2,
  ReportProblem,
  Flag,
  HighlightAlt,
  FormatStrikethrough,
  CheckCircle,
  Cancel,
} from "@mui/icons-material";
import Link from "next/link";
import { HeartbeatLoader } from "@/components/loading/HeartbeatLoader";
import {
  useGetExamsQuery,
  useGetExamByIdQuery,
  useGetQuestionsByExamQuery,
  useGetAnswersByQuestionQuery,
  useSubmitExamWithAnswersMutation,
} from "@/api/assessmentApi";
import type { ExamSubmissionWithAnswers } from "@/api/assessmentApi";
import {
  useGetActiveSessionQuery,
  useCreateSessionMutation,
  useUpdateSessionMutation,
} from "@/api/sessionApi";
import { useAppSelector } from "@/store/hooks";
import {
  ExitConfirmDialog,
  QcmNotePanel,
  ReportDialog,
  BookmarkedQuestionsDrawer,
  ExplanationPanel,
  ProgressGrid,
  IncompleteSubmissionWarning,
} from "@/components/qcm";
import { useNavigationGuard } from "@/hooks/useNavigationGuard";
import { useAnswerStatuses } from "@/hooks/useAnswerStatuses";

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

// Helper to convert slug back to university name
function slugToUniversity(slug: string): string {
  const mapping: Record<string, string> = {
    tunis: "F.M.Tunis",
    monastir: "F.M.Monastir",
    sousse: "F.M.Sousse",
    sfax: "F.M.Sfax",
  };
  return mapping[slug] || `F.M.${slug.charAt(0).toUpperCase() + slug.slice(1)}`;
}

// Helper to parse day number from slug
function parseDayNumber(daySlug: string): number {
  const match = daySlug.match(/jour-(\d+)/);
  return match ? parseInt(match[1]) : 1;
}

// Helper to parse university from exam title
function parseUniversity(title: string): string | null {
  const match = title.match(/F\.M\.(Tunis|Monastir|Sousse|Sfax)/i);
  return match ? `F.M.${match[1]}` : null;
}

// Helper to parse year from exam title
function parseYear(title: string): string | null {
  const match = title.match(/20\d{2}/);
  return match ? match[0] : null;
}

// Helper to parse day from exam title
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

export default function ExamQCMPage({
  params,
}: {
  params: Promise<{ day: string; faculty: string; year: string }>;
}) {
  const { day: daySlug, faculty: facultySlug, year } = use(params);
  const facultyName = slugToUniversity(facultySlug);
  const dayNumber = parseDayNumber(daySlug);
  const router = useRouter();
  const searchParams = useSearchParams();

  // Get exam mode from URL (standard or timed)
  const examMode = searchParams.get("mode") || "standard";
  const isTimedMode = examMode === "timed";

  // Check if this is a fresh start (after "Commencer à zéro")
  const isFreshStart = searchParams.get("fresh") === "true";

  // Get exam ID from URL params or find dynamically
  const examIdFromUrl = searchParams.get("examId");

  // Get studentId from auth context
  const user = useAppSelector(
    (state: { auth: { user: { studentId?: string } | null } }) =>
      state.auth.user
  );
  const studentId = user?.studentId ? parseInt(user.studentId) : 1;

  // Fetch all exams to find the matching one
  const { data: exams, isLoading: loadingExams } = useGetExamsQuery();

  // Find matching exam dynamically
  const examId = useMemo(() => {
    if (examIdFromUrl) {
      return parseInt(examIdFromUrl);
    }
    if (exams) {
      const matchingExam = exams.find((exam) => {
        const examYear = parseYear(exam.title);
        const examUniversity = parseUniversity(exam.title);
        const examDay = parseDayFromTitle(exam.title);
        return (
          examYear === year &&
          examUniversity?.toLowerCase() === facultyName.toLowerCase() &&
          examDay === dayNumber
        );
      });
      if (matchingExam) return matchingExam.id;
      if (exams.length > 0) return exams[0].id;
    }
    return 0;
  }, [examIdFromUrl, exams, year, facultyName, dayNumber]);

  // Core state
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<
    Record<number, number[]>
  >({});
  const [bookmarked, setBookmarked] = useState<Set<number>>(new Set());
  const [flagged, setFlagged] = useState<Set<number>>(new Set());
  const [elapsedTime, setElapsedTime] = useState(0);
  const [remainingTime, setRemainingTime] = useState(0);

  // Feature states
  const [highlightMode, setHighlightMode] = useState(false);
  const [strikethroughMode, setStrikethroughMode] = useState(false);
  const [strikethroughOptions, setStrikethroughOptions] = useState<Set<string>>(
    new Set()
  );

  // Explanation panel state
  const [showExplanation, setShowExplanation] = useState(false);
  const [explanationContent, setExplanationContent] = useState("");

  // Reveal state for showing correct/incorrect answers
  const [isRevealing, setIsRevealing] = useState(false);
  const [revealedCorrectAnswers, setRevealedCorrectAnswers] = useState<number[]>([]);
  const [revealedQuestions, setRevealedQuestions] = useState<Set<number>>(new Set());

  // Skip state - questions where user clicked Next without answering
  const [skippedQuestions, setSkippedQuestions] = useState<Set<number>>(new Set());

  // Incomplete submission warning state
  const [showIncompleteWarning, setShowIncompleteWarning] = useState(false);
  const [unansweredIndices, setUnansweredIndices] = useState<number[]>([]);

  // UI states
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [showNotePanel, setShowNotePanel] = useState(false);
  const [showReportDialog, setShowReportDialog] = useState(false);
  const [showBookmarksDrawer, setShowBookmarksDrawer] = useState(false);
  const [hasNote, setHasNote] = useState(false);

  // Submit mutation
  const [submitExam, { isLoading: isSubmitting }] =
    useSubmitExamWithAnswersMutation();

  // Session management
  const { data: activeSession } = useGetActiveSessionQuery(
    {
      examType: "EXAM",
      examId,
      studentId,
    },
    { skip: examId === 0 || !studentId }
  );

  const [createSession] = useCreateSessionMutation();
  const [updateSession] = useUpdateSessionMutation();

  // Navigation guard - prevents accidental exits
  const {
    showConfirmDialog: showNavGuard,
    setShowConfirmDialog: setShowNavGuard,
    confirmExit,
    cancelExit,
  } = useNavigationGuard({
    enabled: true,
    message: "Êtes-vous sûr de vouloir quitter ?",
  });

  // Load bookmarks from localStorage
  useEffect(() => {
    const storageKey = `${BOOKMARK_STORAGE_KEY_PREFIX}${examId}`;
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setBookmarked(new Set(parsed));
      } catch {
        // Ignore parse errors
      }
    }
  }, [examId]);

  // Save bookmarks to localStorage
  const saveBookmarks = useCallback(
    (newBookmarks: Set<number>) => {
      const storageKey = `${BOOKMARK_STORAGE_KEY_PREFIX}${examId}`;
      localStorage.setItem(
        storageKey,
        JSON.stringify(Array.from(newBookmarks))
      );
    },
    [examId]
  );

  // Fetch exam data
  const {
    data: exam,
    isLoading: loadingExam,
    error: examError,
  } = useGetExamByIdQuery(examId, { skip: examId === 0 });

  const { data: questions, isLoading: loadingQuestions } =
    useGetQuestionsByExamQuery(examId, { skip: !exam || examId === 0 });

  const questionIds = useMemo(
    () => questions?.map((q) => q.id) || [],
    [questions]
  );

  const { data: answers, isLoading: loadingAnswers } =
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

  // Create or resume session on mount (must be after questions/exam are declared)
  useEffect(() => {
    if (examId === 0 || !studentId || !questions?.length) return;

    const initSession = async () => {
      // Skip loading session data if this is a fresh start (after "Commencer à zéro")
      if (activeSession && !isFreshStart) {
        // Resume from existing session
        if (activeSession.answers && Object.keys(activeSession.answers).length > 0) {
          setSelectedAnswers(activeSession.answers);
        }
        if (activeSession.bookmarks && activeSession.bookmarks.length > 0) {
          setBookmarked(new Set(activeSession.bookmarks));
        }
        if (activeSession.currentQuestionIndex > 0) {
          setCurrentQuestion(activeSession.currentQuestionIndex);
        }
        if (activeSession.elapsedSeconds > 0) {
          if (isTimedMode && exam?.timeLimitMinutes) {
            const totalSeconds = exam.timeLimitMinutes * 60;
            setRemainingTime(Math.max(0, totalSeconds - activeSession.elapsedSeconds));
          } else {
            setElapsedTime(activeSession.elapsedSeconds);
          }
        }
      } else if (!activeSession) {
        // Create new session
        try {
          await createSession({
            examType: "EXAM",
            examId,
            studentId,
            mode: isTimedMode ? "timed" : "standard",
            totalQuestions: questions.length,
            timeLimitMinutes: exam?.timeLimitMinutes,
          });
        } catch (err) {
          console.error("Failed to create session:", err);
        }
      }
      // If isFreshStart is true and activeSession exists, we skip loading but don't create new
    };

    initSession();
  }, [examId, studentId, activeSession, questions?.length, isTimedMode, exam?.timeLimitMinutes, createSession, isFreshStart]);

  // Auto-save answers to backend (debounced)
  const saveAnswersToSession = useCallback(
    async (answersToSave: Record<number, number[]>) => {
      if (!activeSession?.sessionId) return;
      try {
        await updateSession({
          sessionId: activeSession.sessionId,
          answers: answersToSave,
          elapsedSeconds: isTimedMode
            ? (exam?.timeLimitMinutes || 0) * 60 - remainingTime
            : elapsedTime,
        });
      } catch (err) {
        console.error("Failed to save answers:", err);
      }
    },
    [activeSession?.sessionId, updateSession, isTimedMode, exam?.timeLimitMinutes, remainingTime, elapsedTime]
  );

  // Auto-save on answer change (debounced)
  useEffect(() => {
    if (Object.keys(selectedAnswers).length === 0) return;

    const timeoutId = setTimeout(() => {
      saveAnswersToSession(selectedAnswers);
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [selectedAnswers, saveAnswersToSession]);

  // Initialize timer based on mode
  useEffect(() => {
    if (exam && isTimedMode && exam.timeLimitMinutes) {
      setRemainingTime(exam.timeLimitMinutes * 60);
    }
  }, [exam, isTimedMode]);

  // Timer effect
  useEffect(() => {
    const timer = setInterval(() => {
      if (isTimedMode) {
        setRemainingTime((prev) => {
          if (prev <= 0) return 0;
          return prev - 1;
        });
      } else {
        setElapsedTime((prev) => prev + 1);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [isTimedMode]);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (hours > 0) {
      return `${hours}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    }
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Get current question safely
  const currentQ = questions?.[currentQuestion];

  // Memoize currentAnswers
  const currentAnswers = useMemo(
    () => answers?.filter((a) => a.questionId === currentQ?.id) || [],
    [answers, currentQ?.id]
  );

  // Check if current question is answered
  const isCurrentAnswered =
    selectedAnswers[currentQuestion] !== undefined &&
    selectedAnswers[currentQuestion].length > 0;

  // Memoize answeredSet
  const answeredSet = useMemo(
    () => new Set(Object.keys(selectedAnswers).map(Number)),
    [selectedAnswers]
  );

  // Check if current question has a note saved (re-check when panel closes)
  useEffect(() => {
    if (currentQ?.id) {
      setHasNote(checkQuestionHasNote(currentQ.id));
    } else {
      setHasNote(false);
    }
  }, [currentQ?.id, showNotePanel]);

  // Callback to refresh note indicator when note panel closes
  const handleNotePanelClose = useCallback(() => {
    setShowNotePanel(false);
    // Note state will be updated by the useEffect above
  }, []);

  const isLoading =
    loadingExam ||
    loadingQuestions ||
    loadingAnswers ||
    (!examIdFromUrl && loadingExams);

  if (isLoading) {
    return (
      <Box sx={{ py: 8 }}>
        <HeartbeatLoader message="Loading exam..." />
      </Box>
    );
  }

  if (examError || !exam) {
    return (
      <Alert severity="error" sx={{ mt: 4 }}>
        Failed to load exam. Please try again later.
      </Alert>
    );
  }

  if (!questions || questions.length === 0) {
    return (
      <Alert severity="info" sx={{ mt: 4 }}>
        No questions found for this exam.
      </Alert>
    );
  }

  const isLastQuestion = currentQuestion === questions.length - 1;
  const canSubmit = answeredSet.size === questions.length;

  const handleSelectAnswer = (answerId: number) => {
    // Block selection during reveal
    if (isRevealing) return;

    // Always use multi-select behavior (toggle on/off)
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

    // Clear skip state if user answers a previously skipped question
    if (skippedQuestions.has(currentQuestion)) {
      setSkippedQuestions((prev) => {
        const newSet = new Set(prev);
        newSet.delete(currentQuestion);
        return newSet;
      });
    }
  };

  const toggleStrikethrough = (answerId: number) => {
    const key = `${currentQ?.id}-${answerId}`;
    setStrikethroughOptions((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(key)) {
        newSet.delete(key);
      } else {
        newSet.add(key);
      }
      return newSet;
    });
  };

  const handlePrevious = () => {
    if (currentQuestion > 0 && !isRevealing) {
      setCurrentQuestion((prev) => prev - 1);
      setShowExplanation(false);
    }
  };

  const handleNext = () => {
    if (isRevealing) return; // Prevent multiple clicks during reveal

    const isAnswered = selectedAnswers[currentQuestion]?.length > 0;

    if (!isAnswered) {
      // SKIPPED: Don't reveal correct answers
      setSkippedQuestions((prev) => new Set(prev).add(currentQuestion));
      setRevealedCorrectAnswers([]); // Empty - hide correct answers
      setIsRevealing(true);
      setExplanationContent(""); // Panel will show skip message

      // Show explanation panel immediately for skipped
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
      // Only advance if not on last question (finish is handled via ExplanationPanel)
      if (currentQuestion < questions.length - 1) {
        setCurrentQuestion((prev) => prev + 1);
      }
    }, 200);
  };

  const goToQuestion = (index: number) => {
    if (isRevealing) return;
    setCurrentQuestion(index);
    setShowExplanation(false);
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

  const handleToggleFlag = () => {
    setFlagged((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(currentQuestion)) {
        newSet.delete(currentQuestion);
      } else {
        newSet.add(currentQuestion);
      }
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
    // Save final state before exit
    if (activeSession?.sessionId) {
      try {
        await updateSession({
          sessionId: activeSession.sessionId,
          answers: selectedAnswers,
          bookmarks: Array.from(bookmarked),
          currentQuestionIndex: currentQuestion,
          elapsedSeconds: isTimedMode
            ? (exam?.timeLimitMinutes || 0) * 60 - remainingTime
            : elapsedTime,
        });
      } catch (err) {
        console.error("Failed to save session on exit:", err);
      }
    }
    setShowExitConfirm(false);
    router.push(`/exams/${daySlug}/${facultySlug}/${year}`);
  };

  // Handle navigation guard exit (browser back, etc.)
  const handleNavGuardConfirm = async () => {
    // Save final state before exit
    if (activeSession?.sessionId) {
      try {
        await updateSession({
          sessionId: activeSession.sessionId,
          answers: selectedAnswers,
          bookmarks: Array.from(bookmarked),
          currentQuestionIndex: currentQuestion,
          elapsedSeconds: isTimedMode
            ? (exam?.timeLimitMinutes || 0) * 60 - remainingTime
            : elapsedTime,
        });
      } catch (err) {
        console.error("Failed to save session on exit:", err);
      }
    }
    confirmExit();
  };

  const handleSubmitExam = async () => {
    if (!exam || !questions) return;

    // Check for unanswered questions
    const unanswered = questions
      .map((_, idx) => idx)
      .filter(
        (idx) => !selectedAnswers[idx] || selectedAnswers[idx].length === 0
      );

    if (unanswered.length > 0) {
      setUnansweredIndices(unanswered);
      setShowIncompleteWarning(true);
      return; // Block submission
    }

    const submissionData: ExamSubmissionWithAnswers = {
      examId: exam.id,
      studentId,
      attemptNumber: 1,
      answers: questions.map((q, idx) => ({
        questionId: q.id,
        selectedAnswerIds: selectedAnswers[idx] || [],
        timeSpentSeconds: 0,
      })),
    };

    try {
      const result = await submitExam(submissionData).unwrap();
      router.push(
        `/exams/${daySlug}/${facultySlug}/${year}/results/${result.submissionId}`
      );
    } catch (error) {
      console.error("Failed to submit exam:", error);
    }
  };

  // Handle navigation to first unanswered question
  const handleGoToUnanswered = () => {
    setShowIncompleteWarning(false);
    if (unansweredIndices.length > 0) {
      setCurrentQuestion(unansweredIndices[0]);
    }
  };

  // Timer color based on remaining time
  const getTimerColor = () => {
    if (!isTimedMode) return "default";
    const totalTime = (exam.timeLimitMinutes || 180) * 60;
    const percentRemaining = (remainingTime / totalTime) * 100;
    if (percentRemaining <= 10) return "error";
    if (percentRemaining <= 25) return "warning";
    return "default";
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
          <Typography variant="h6" fontWeight={700} color="primary.main">
            {facultyName} {year} - Jour {dayNumber}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {exam.title}
          </Typography>
        </Box>

        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Chip
            label={`${currentQuestion + 1}/${questions.length}`}
            color="primary"
            sx={{ fontWeight: 700 }}
          />
          <Chip
            icon={<Timer />}
            label={formatTime(isTimedMode ? remainingTime : elapsedTime)}
            variant="outlined"
            color={getTimerColor()}
            sx={{
              animation:
                isTimedMode && remainingTime <= 60 ? "pulse 1s infinite" : "none",
              "@keyframes pulse": {
                "0%, 100%": { opacity: 1 },
                "50%": { opacity: 0.5 },
              },
            }}
          />

          {/* Bookmarks Button with Badge */}
          <Tooltip title="Questions signalées">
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
          overflow: "hidden",
          minHeight: 0,
          pb: 10,
        }}
      >
        {/* Question Panel */}
        <Box
          sx={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
          }}
        >
          {/* Tools Bar */}
          <Box
            sx={{
              p: 1.5,
              display: "flex",
              alignItems: "center",
              gap: 1,
              borderBottom: 1,
              borderColor: "divider",
              flexShrink: 0,
            }}
          >
            <Tooltip title="Marquer pour révision">
              <IconButton
                onClick={handleToggleFlag}
                color={flagged.has(currentQuestion) ? "error" : "default"}
              >
                <Flag />
              </IconButton>
            </Tooltip>
            <Tooltip title="Ajouter aux signets">
              <IconButton onClick={handleToggleBookmark}>
                {bookmarked.has(currentQuestion) ? (
                  <Bookmark color="warning" />
                ) : (
                  <BookmarkBorder />
                )}
              </IconButton>
            </Tooltip>
            <Divider orientation="vertical" flexItem />
            <Tooltip title="Mode surlignage">
              <IconButton
                onClick={() => setHighlightMode(!highlightMode)}
                color={highlightMode ? "warning" : "default"}
              >
                <HighlightAlt />
              </IconButton>
            </Tooltip>
            <Tooltip title="Mode barré">
              <IconButton
                onClick={() => setStrikethroughMode(!strikethroughMode)}
                color={strikethroughMode ? "error" : "default"}
              >
                <FormatStrikethrough />
              </IconButton>
            </Tooltip>
            <Divider orientation="vertical" flexItem />
            <Tooltip title={hasNote ? "Voir la note" : "Ajouter une note"}>
              <IconButton onClick={() => setShowNotePanel(true)}>
                <StickyNote2 color={hasNote ? "warning" : "inherit"} />
              </IconButton>
            </Tooltip>
            <Tooltip title="Signaler une erreur">
              <IconButton onClick={() => setShowReportDialog(true)}>
                <ReportProblem />
              </IconButton>
            </Tooltip>

            <Box sx={{ flex: 1 }} />

            <Chip
              label={currentQ?.difficulty}
              size="small"
              variant="outlined"
              color={
                currentQ?.difficulty === "EASY"
                  ? "success"
                  : currentQ?.difficulty === "HARD"
                    ? "error"
                    : "warning"
              }
            />
          </Box>

          {/* Question Content */}
          <Box sx={{ flex: 1, overflow: "auto", p: 3 }}>
            <Typography
              variant="body1"
              sx={{
                mb: 4,
                whiteSpace: "pre-wrap",
                lineHeight: 1.8,
                fontSize: "1.05rem",
              }}
            >
              {currentQ?.questionText}
            </Typography>

            {/* Answer Options */}
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
              {currentAnswers.map((answer, idx) => {
                const isStruck = strikethroughOptions.has(
                  `${currentQ?.id}-${answer.id}`
                );
                const isSelected =
                  selectedAnswers[currentQuestion]?.includes(answer.id) || false;
                const isCorrect = revealedCorrectAnswers.includes(answer.id);

                // Determine border color based on reveal state
                const getBorderColor = () => {
                  if (!isRevealing) {
                    return isSelected ? "primary.main" : "divider";
                  }
                  // During reveal
                  if (isCorrect) return "success.main"; // Green for correct answers
                  if (isSelected && !isCorrect) return "error.main"; // Red for wrong selection
                  return "divider";
                };

                // Determine background color based on reveal state
                const getBgColor = () => {
                  if (!isRevealing) {
                    return isSelected ? "rgba(45, 212, 168, 0.08)" : "transparent";
                  }
                  // During reveal
                  if (isCorrect && isSelected) return "rgba(76, 175, 80, 0.15)"; // Green bg for correct selection
                  if (!isCorrect && isSelected) return "rgba(244, 67, 54, 0.15)"; // Red bg for wrong selection
                  if (isCorrect) return "rgba(76, 175, 80, 0.08)"; // Light green for missed correct
                  return "transparent";
                };

                // Get letter color
                const getLetterColor = () => {
                  if (!isRevealing) {
                    return isSelected ? "primary.main" : "text.secondary";
                  }
                  if (isCorrect) return "success.main";
                  if (isSelected && !isCorrect) return "error.main";
                  return "text.secondary";
                };

                return (
                  <Paper
                    key={answer.id}
                    onClick={() =>
                      isRevealing
                        ? undefined
                        : strikethroughMode
                          ? toggleStrikethrough(answer.id)
                          : handleSelectAnswer(answer.id)
                    }
                    sx={{
                      p: 2,
                      border: 2,
                      borderColor: getBorderColor(),
                      bgcolor: getBgColor(),
                      cursor: isRevealing ? "default" : "pointer",
                      transition: "all 0.3s ease",
                      "&:hover": isRevealing ? {} : { borderColor: "primary.main" },
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: 2,
                      }}
                    >
                      <Checkbox
                        checked={isSelected}
                        disabled={isRevealing}
                        sx={{
                          p: 0,
                          mt: -0.5,
                          color: isRevealing
                            ? isCorrect
                              ? "success.main"
                              : isSelected
                                ? "error.main"
                                : "action.disabled"
                            : undefined,
                          "&.Mui-checked": {
                            color: isRevealing
                              ? isCorrect
                                ? "success.main"
                                : "error.main"
                              : "primary.main",
                          },
                        }}
                        onClick={(e) => e.stopPropagation()}
                        onChange={() => handleSelectAnswer(answer.id)}
                      />
                      <Typography
                        variant="body1"
                        fontWeight={700}
                        color={getLetterColor()}
                      >
                        {String.fromCharCode(65 + idx)}.
                      </Typography>
                      <Typography
                        variant="body1"
                        sx={{
                          flex: 1,
                          textDecoration: isStruck ? "line-through" : "none",
                          color: isStruck ? "text.disabled" : "text.primary",
                        }}
                      >
                        {answer.answerText}
                      </Typography>
                      {/* Reveal indicator icons */}
                      {isRevealing && (
                        <>
                          {isCorrect && (
                            <CheckCircle
                              sx={{
                                color: "success.main",
                                fontSize: 22,
                              }}
                            />
                          )}
                          {!isCorrect && isSelected && (
                            <Cancel
                              sx={{
                                color: "error.main",
                                fontSize: 22,
                              }}
                            />
                          )}
                        </>
                      )}
                    </Box>
                  </Paper>
                );
              })}
            </Box>
          </Box>
        </Box>

        {/* Progress Navigator */}
        <Box
          sx={{
            width: 300,
            flexShrink: 0,
            p: 2,
            borderLeft: 1,
            borderColor: "divider",
            overflow: "auto",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
            <GridView sx={{ color: "text.secondary" }} />
            <Typography variant="subtitle1" fontWeight={600}>
              Progrès
            </Typography>
          </Box>

          <ProgressGrid
            total={questions.length}
            current={currentQuestion}
            answered={answeredSet}
            bookmarked={bookmarked}
            flagged={flagged}
            revealedQuestions={revealedQuestions}
            questionStatuses={questionStatuses}
            skippedQuestions={skippedQuestions}
            onSelect={goToQuestion}
          />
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
          boxShadow: "0 -2px 10px rgba(0,0,0,0.1)",
        }}
      >
        <Button
          variant="outlined"
          startIcon={<ChevronLeft />}
          onClick={handlePrevious}
          disabled={currentQuestion === 0 || isRevealing}
          sx={{
            minWidth: 140,
            borderRadius: 2,
            textTransform: "none",
            fontWeight: 600,
          }}
        >
          Précédent
        </Button>

        <Box sx={{ flex: 1, display: "flex", justifyContent: "center", px: 3 }}>
          <Chip
            label={`${answeredSet.size}/${questions.length} répondues`}
            color="primary"
            variant="outlined"
            sx={{ fontWeight: 600 }}
          />
        </Box>

        <Button
          variant="contained"
          endIcon={!isLastQuestion ? <ChevronRight /> : undefined}
          onClick={handleNext}
          disabled={isRevealing || isSubmitting}
          sx={{
            minWidth: 140,
            borderRadius: 2,
            textTransform: "none",
            fontWeight: 600,
          }}
        >
          {isLastQuestion ? "Valider" : "Suivant"}
        </Button>
      </Paper>

      {/* Explanation Panel */}
      <ExplanationPanel
        open={showExplanation}
        onClose={handleCloseExplanation}
        explanationContent={explanationContent}
        questionNumber={currentQuestion + 1}
        isLastQuestion={isLastQuestion}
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
        onNavigate={goToQuestion}
        onRemoveBookmark={handleRemoveBookmark}
      />

      {/* Incomplete Submission Warning */}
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
