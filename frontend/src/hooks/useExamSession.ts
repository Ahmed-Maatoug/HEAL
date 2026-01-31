"use client";

import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import {
  useGetActiveSessionQuery,
  useCreateSessionMutation,
  useUpdateSessionMutation,
  useResetSessionMutation,
  useCompleteSessionMutation,
} from "@/api/sessionApi";
import type {
  ExamSession,
  ExamType,
  ExamMode,
  SubmissionAnswer,
} from "@/types/session";
import type { GradingResult } from "@/api/assessmentApi";

// Debounce timings
const ANSWER_DEBOUNCE_MS = 300;
const NOTE_DEBOUNCE_MS = 1000;
const TIMER_SYNC_INTERVAL_MS = 30000; // Sync timer every 30 seconds

interface UseExamSessionOptions {
  examType: ExamType;
  examId?: number;
  seriesId?: number;
  studentId: number;
  mode: ExamMode;
  timeLimitMinutes?: number;
  totalQuestions: number;
  /**
   * Skip fetching active session (useful when not yet ready)
   */
  skip?: boolean;
  /**
   * Called when session is loaded/created
   */
  onSessionReady?: (session: ExamSession) => void;
}

interface UseExamSessionReturn {
  // Session state
  session: ExamSession | null;
  isLoading: boolean;
  isInitializing: boolean;
  hasExistingProgress: boolean;
  error: unknown;

  // Session controls
  startSession: () => Promise<ExamSession | null>;
  resumeSession: () => void;
  resetSession: () => Promise<ExamSession | null>;
  completeSession: () => Promise<GradingResult | null>;

  // Progress management (auto-saved)
  saveAnswer: (questionIndex: number, answerIds: number[]) => void;
  toggleBookmark: (questionIndex: number) => void;
  saveNote: (questionId: number, note: string) => void;
  saveCurrentQuestion: (index: number) => void;

  // Local state accessors (derived from session)
  selectedAnswers: Record<number, number[]>;
  bookmarkedQuestions: Set<number>;
  notes: Record<number, string>;
  currentQuestionIndex: number;

  // Timer state
  elapsedSeconds: number;
  remainingSeconds: number;
  isTimeUp: boolean;

  // Sync status
  isSaving: boolean;
  lastSavedAt: string | null;
}

/**
 * Comprehensive exam session management hook.
 * Handles auto-save, timer persistence, and session lifecycle.
 *
 * Usage:
 * ```tsx
 * const {
 *   session,
 *   saveAnswer,
 *   toggleBookmark,
 *   elapsedSeconds,
 *   remainingSeconds,
 *   startSession,
 *   completeSession,
 * } = useExamSession({
 *   examType: 'EXAM',
 *   examId: 123,
 *   studentId: 1,
 *   mode: 'timed',
 *   timeLimitMinutes: 180,
 *   totalQuestions: 100,
 * });
 * ```
 */
export function useExamSession({
  examType,
  examId,
  seriesId,
  studentId,
  mode,
  timeLimitMinutes,
  totalQuestions,
  skip = false,
  onSessionReady,
}: UseExamSessionOptions): UseExamSessionReturn {
  // RTK Query hooks
  const {
    data: activeSession,
    isLoading: isLoadingSession,
    error: sessionError,
  } = useGetActiveSessionQuery(
    { examType, examId, seriesId, studentId },
    { skip: skip || !studentId }
  );

  const [createSession, { isLoading: isCreating }] = useCreateSessionMutation();
  const [updateSession, { isLoading: isUpdating }] = useUpdateSessionMutation();
  const [resetSessionMutation, { isLoading: isResetting }] =
    useResetSessionMutation();
  const [completeSessionMutation, { isLoading: isCompleting }] =
    useCompleteSessionMutation();

  // Local state for optimistic updates
  const [localSession, setLocalSession] = useState<ExamSession | null>(null);
  const [localTimer, setLocalTimer] = useState(0);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);

  // Refs for debouncing
  const answerDebounceRef = useRef<NodeJS.Timeout | null>(null);
  const noteDebounceRef = useRef<NodeJS.Timeout | null>(null);
  const timerSyncRef = useRef<NodeJS.Timeout | null>(null);
  const pendingUpdatesRef = useRef<Partial<ExamSession>>({});

  // Use active session from API or local session
  const session = localSession || activeSession || null;

  // Initialize local session when active session is loaded
  useEffect(() => {
    if (activeSession && !localSession) {
      setLocalSession(activeSession);
      setLocalTimer(activeSession.elapsedSeconds);
      onSessionReady?.(activeSession);
    }
  }, [activeSession, localSession, onSessionReady]);

  // Timer effect - counts up every second
  useEffect(() => {
    if (!session || skip) return;

    const interval = setInterval(() => {
      setLocalTimer((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [session, skip]);

  // Periodic timer sync to backend
  useEffect(() => {
    if (!session?.sessionId || skip) return;

    timerSyncRef.current = setInterval(() => {
      updateSession({
        sessionId: session.sessionId,
        elapsedSeconds: localTimer,
      }).then(() => {
        setLastSavedAt(new Date().toISOString());
      });
    }, TIMER_SYNC_INTERVAL_MS);

    return () => {
      if (timerSyncRef.current) {
        clearInterval(timerSyncRef.current);
      }
    };
  }, [session?.sessionId, localTimer, updateSession, skip]);

  // Flush pending updates
  const flushPendingUpdates = useCallback(async () => {
    if (!session?.sessionId || Object.keys(pendingUpdatesRef.current).length === 0) {
      return;
    }

    const updates = { ...pendingUpdatesRef.current };
    pendingUpdatesRef.current = {};

    try {
      await updateSession({
        sessionId: session.sessionId,
        ...updates,
        elapsedSeconds: localTimer,
      }).unwrap();
      setLastSavedAt(new Date().toISOString());
    } catch (error) {
      // Re-queue failed updates
      pendingUpdatesRef.current = { ...updates, ...pendingUpdatesRef.current };
      console.error("Failed to save session updates:", error);
    }
  }, [session?.sessionId, localTimer, updateSession]);

  // Save answer with debounce
  const saveAnswer = useCallback(
    (questionIndex: number, answerIds: number[]) => {
      // Update local state immediately (optimistic)
      setLocalSession((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          answers: { ...prev.answers, [questionIndex]: answerIds },
        };
      });

      // Queue the update
      pendingUpdatesRef.current.answers = {
        ...(pendingUpdatesRef.current.answers || {}),
        [questionIndex]: answerIds,
      };

      // Debounce the API call
      if (answerDebounceRef.current) {
        clearTimeout(answerDebounceRef.current);
      }
      answerDebounceRef.current = setTimeout(() => {
        flushPendingUpdates();
      }, ANSWER_DEBOUNCE_MS);
    },
    [flushPendingUpdates]
  );

  // Toggle bookmark
  const toggleBookmark = useCallback(
    (questionIndex: number) => {
      setLocalSession((prev) => {
        if (!prev) return prev;

        const newBookmarks = prev.bookmarks.includes(questionIndex)
          ? prev.bookmarks.filter((b) => b !== questionIndex)
          : [...prev.bookmarks, questionIndex];

        // Queue the update
        pendingUpdatesRef.current.bookmarks = newBookmarks;

        // Immediate save for bookmarks
        if (session?.sessionId) {
          updateSession({
            sessionId: session.sessionId,
            bookmarks: newBookmarks,
          });
        }

        return { ...prev, bookmarks: newBookmarks };
      });
    },
    [session?.sessionId, updateSession]
  );

  // Save note with debounce
  const saveNote = useCallback(
    (questionId: number, note: string) => {
      setLocalSession((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          notes: { ...prev.notes, [questionId]: note },
        };
      });

      pendingUpdatesRef.current.notes = {
        ...(pendingUpdatesRef.current.notes || {}),
        [questionId]: note,
      };

      if (noteDebounceRef.current) {
        clearTimeout(noteDebounceRef.current);
      }
      noteDebounceRef.current = setTimeout(() => {
        flushPendingUpdates();
      }, NOTE_DEBOUNCE_MS);
    },
    [flushPendingUpdates]
  );

  // Save current question index
  const saveCurrentQuestion = useCallback(
    (index: number) => {
      setLocalSession((prev) => {
        if (!prev) return prev;
        return { ...prev, currentQuestionIndex: index };
      });

      if (session?.sessionId) {
        updateSession({
          sessionId: session.sessionId,
          currentQuestionIndex: index,
        });
      }
    },
    [session?.sessionId, updateSession]
  );

  // Start a new session
  const startSession = useCallback(async (): Promise<ExamSession | null> => {
    try {
      const newSession = await createSession({
        examType,
        examId,
        seriesId,
        studentId,
        mode,
        totalQuestions,
        timeLimitMinutes,
      }).unwrap();

      setLocalSession(newSession);
      setLocalTimer(0);
      onSessionReady?.(newSession);
      return newSession;
    } catch (error) {
      console.error("Failed to create session:", error);
      return null;
    }
  }, [
    createSession,
    examType,
    examId,
    seriesId,
    studentId,
    mode,
    totalQuestions,
    timeLimitMinutes,
    onSessionReady,
  ]);

  // Resume existing session (just uses the loaded session)
  const resumeSession = useCallback(() => {
    if (activeSession) {
      setLocalSession(activeSession);
      setLocalTimer(activeSession.elapsedSeconds);
    }
  }, [activeSession]);

  // Reset session (recommencer à zéro)
  const resetSession = useCallback(async (): Promise<ExamSession | null> => {
    if (!session?.sessionId) return null;

    try {
      const newSession = await resetSessionMutation(session.sessionId).unwrap();
      setLocalSession(newSession);
      setLocalTimer(0);
      return newSession;
    } catch (error) {
      console.error("Failed to reset session:", error);
      return null;
    }
  }, [session?.sessionId, resetSessionMutation]);

  // Complete session (submit exam)
  const completeSession = useCallback(async (): Promise<GradingResult | null> => {
    if (!session?.sessionId) return null;

    // Flush any pending updates first
    await flushPendingUpdates();

    // Build submission answers from session
    const answers: SubmissionAnswer[] = Object.entries(session.answers).map(
      ([indexStr, answerIds]) => ({
        questionId: parseInt(indexStr), // We'll map this properly in the actual implementation
        selectedAnswerIds: answerIds,
        timeSpentSeconds: 0, // Could track per-question time if needed
      })
    );

    try {
      const result = await completeSessionMutation({
        sessionId: session.sessionId,
        answers,
      }).unwrap();
      return result;
    } catch (error) {
      console.error("Failed to complete session:", error);
      return null;
    }
  }, [session, flushPendingUpdates, completeSessionMutation]);

  // Derived state
  const selectedAnswers = useMemo(
    () => session?.answers || {},
    [session?.answers]
  );

  const bookmarkedQuestions = useMemo(
    () => new Set(session?.bookmarks || []),
    [session?.bookmarks]
  );

  const notes = useMemo(() => session?.notes || {}, [session?.notes]);

  const currentQuestionIndex = session?.currentQuestionIndex || 0;

  const hasExistingProgress = useMemo(() => {
    if (!activeSession) return false;
    return Object.keys(activeSession.answers).length > 0;
  }, [activeSession]);

  // Timer calculations
  const elapsedSeconds = localTimer;
  const timeLimitSeconds = (timeLimitMinutes || 0) * 60;
  const remainingSeconds =
    mode === "timed" ? Math.max(0, timeLimitSeconds - elapsedSeconds) : 0;
  const isTimeUp = mode === "timed" && remainingSeconds <= 0;

  // Cleanup debounce timers on unmount
  useEffect(() => {
    return () => {
      if (answerDebounceRef.current) clearTimeout(answerDebounceRef.current);
      if (noteDebounceRef.current) clearTimeout(noteDebounceRef.current);
      if (timerSyncRef.current) clearInterval(timerSyncRef.current);
    };
  }, []);

  return {
    // Session state
    session,
    isLoading: isLoadingSession,
    isInitializing: isCreating,
    hasExistingProgress,
    error: sessionError,

    // Session controls
    startSession,
    resumeSession,
    resetSession,
    completeSession,

    // Progress management
    saveAnswer,
    toggleBookmark,
    saveNote,
    saveCurrentQuestion,

    // Local state accessors
    selectedAnswers,
    bookmarkedQuestions,
    notes,
    currentQuestionIndex,

    // Timer state
    elapsedSeconds,
    remainingSeconds,
    isTimeUp,

    // Sync status
    isSaving: isUpdating || isCreating || isResetting || isCompleting,
    lastSavedAt,
  };
}

export default useExamSession;
