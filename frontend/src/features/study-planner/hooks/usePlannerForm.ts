"use client";

import { useReducer, useMemo, useCallback } from "react";
import type {
  PlannerFormState,
  PlannerFormAction,
  EstimationMode,
  QuestionType,
  ObjectiveSeriesSelection,
  CertificationSeriesSelection,
  MockExamSelection,
  QBankFilters,
  getInitialFormState,
} from "../types/planner-form";
import type { Task, QuestionMode } from "../types";
import {
  getCertificationsByDays,
  getCoursesByCertifications,
  getSubObjectivesByCourses,
  calculateSmartEstimation,
  MOCK_EXAMS,
} from "../data/extendedMockData";

// ============================================
// Initial State Factory
// ============================================

const createInitialState = (
  date: string,
  initialTask?: Task
): PlannerFormState => ({
  // Common
  taskName: initialTask?.title || "",
  date: date,
  time: "09:00",
  activeTab: 0,

  // Courses Section
  estimationMode: "smart",
  manualDuration: 60,
  selectedDays: [],
  selectedCertifications: [],
  selectedObjectives: [],
  selectedSubObjectives: [],
  questionMode: "tutor",

  // Questions Section
  questionType: "objective-series",
  objectiveSeriesSelection: {
    days: [],
    certifications: [],
    objectives: [],
    universities: [],
    years: [],
  },
  certificationSeriesSelection: {
    days: [],
    certifications: [],
    difficulty: [],
  },
  mockExamSelection: {
    examType: null,
    examIds: [],
  },
  qbankFilters: {
    modes: ["unused"],
    examSession: ["jour1", "jour2"],
    specialties: [],
    subjects: [],
    years: [2019, 2020, 2021, 2022, 2023, 2024, 2025],
    questionCount: 20, // Default to 20 questions for reasonable estimation
  },

  // Flashcards
  cardCount: 50,
  flashcardCourses: [],

  // Focus Time
  topic: "",
  focusDuration: 15,
});

// ============================================
// Helper: Toggle item in array
// ============================================

function toggleInArray<T>(array: T[], item: T): T[] {
  return array.includes(item)
    ? array.filter((i) => i !== item)
    : [...array, item];
}

// ============================================
// Reducer
// ============================================

function plannerFormReducer(
  state: PlannerFormState,
  action: PlannerFormAction
): PlannerFormState {
  switch (action.type) {
    // Common Actions
    case "SET_TASK_NAME":
      return { ...state, taskName: action.payload };

    case "SET_DATE":
      return { ...state, date: action.payload };

    case "SET_TIME":
      return { ...state, time: action.payload };

    case "SET_TAB":
      return { ...state, activeTab: action.payload };

    // Courses Section Actions
    case "SET_ESTIMATION_MODE":
      return { ...state, estimationMode: action.payload };

    case "SET_MANUAL_DURATION":
      return { ...state, manualDuration: action.payload };

    case "SET_QUESTION_MODE":
      return { ...state, questionMode: action.payload };

    case "TOGGLE_DAY": {
      const newDays = toggleInArray(state.selectedDays, action.payload);
      // Preserve all downstream selections - allow combining Day 1 + Day 2
      return {
        ...state,
        selectedDays: newDays,
      };
    }

    case "TOGGLE_CERTIFICATION": {
      const newCertifications = toggleInArray(
        state.selectedCertifications,
        action.payload
      );
      // Preserve all downstream selections - allow combining certifications
      return {
        ...state,
        selectedCertifications: newCertifications,
      };
    }

    case "TOGGLE_OBJECTIVE": {
      const newObjectives = toggleInArray(
        state.selectedObjectives,
        action.payload
      );
      // Preserve all sub-objective selections - allow combining objectives
      return {
        ...state,
        selectedObjectives: newObjectives,
      };
    }

    case "TOGGLE_SUB_OBJECTIVE":
      return {
        ...state,
        selectedSubObjectives: toggleInArray(
          state.selectedSubObjectives,
          action.payload
        ),
      };

    case "SELECT_ALL_IN_CERTIFICATION": {
      const certId = action.payload;
      const courses = getCoursesByCertifications([certId]);
      const courseIds = courses.map((c) => c.course.id);
      const allSubObjectiveIds = courses.flatMap((c) =>
        c.course.subObjectives.map((s) => s.id)
      );

      return {
        ...state,
        selectedObjectives: [
          ...new Set([...state.selectedObjectives, ...courseIds]),
        ],
        selectedSubObjectives: [
          ...new Set([...state.selectedSubObjectives, ...allSubObjectiveIds]),
        ],
      };
    }

    case "DESELECT_ALL_IN_CERTIFICATION": {
      const certId = action.payload;
      const courses = getCoursesByCertifications([certId]);
      const courseIds = courses.map((c) => c.course.id);
      const allSubObjectiveIds = courses.flatMap((c) =>
        c.course.subObjectives.map((s) => s.id)
      );

      return {
        ...state,
        selectedObjectives: state.selectedObjectives.filter(
          (id) => !courseIds.includes(id)
        ),
        selectedSubObjectives: state.selectedSubObjectives.filter(
          (id) => !allSubObjectiveIds.includes(id)
        ),
      };
    }

    case "SELECT_ALL_IN_OBJECTIVE": {
      const courseId = action.payload;
      const subObjectives = getSubObjectivesByCourses([courseId]);
      const subIds = subObjectives.map((s) => s.subObjective.id);

      return {
        ...state,
        selectedSubObjectives: [
          ...new Set([...state.selectedSubObjectives, ...subIds]),
        ],
      };
    }

    case "DESELECT_ALL_IN_OBJECTIVE": {
      const courseId = action.payload;
      const subObjectives = getSubObjectivesByCourses([courseId]);
      const subIds = subObjectives.map((s) => s.subObjective.id);

      return {
        ...state,
        selectedSubObjectives: state.selectedSubObjectives.filter(
          (id) => !subIds.includes(id)
        ),
      };
    }

    // Questions Section Actions
    case "SET_QUESTION_TYPE":
      return { ...state, questionType: action.payload };

    case "UPDATE_OBJECTIVE_SERIES":
      return {
        ...state,
        objectiveSeriesSelection: {
          ...state.objectiveSeriesSelection,
          ...action.payload,
        },
      };

    case "UPDATE_CERTIFICATION_SERIES":
      return {
        ...state,
        certificationSeriesSelection: {
          ...state.certificationSeriesSelection,
          ...action.payload,
        },
      };

    case "UPDATE_MOCK_EXAM":
      return {
        ...state,
        mockExamSelection: {
          ...state.mockExamSelection,
          ...action.payload,
        },
      };

    case "UPDATE_QBANK_FILTERS":
      return {
        ...state,
        qbankFilters: {
          ...state.qbankFilters,
          ...action.payload,
        },
      };

    // Flashcards Section
    case "SET_CARD_COUNT":
      return { ...state, cardCount: action.payload };

    case "TOGGLE_FLASHCARD_COURSE":
      return {
        ...state,
        flashcardCourses: toggleInArray(state.flashcardCourses, action.payload),
      };

    // Focus Time
    case "SET_TOPIC":
      return { ...state, topic: action.payload };

    case "SET_FOCUS_DURATION":
      return { ...state, focusDuration: action.payload };

    // Form Control
    case "RESET_FORM":
      return createInitialState(state.date);

    case "LOAD_TASK":
      // TODO: Implement task loading logic
      return state;

    default:
      return state;
  }
}

// ============================================
// Hook
// ============================================

export function usePlannerForm(date: string, initialTask?: Task) {
  const [state, dispatch] = useReducer(
    plannerFormReducer,
    createInitialState(date, initialTask)
  );

  // ============================================
  // Computed Values
  // ============================================

  const estimatedTime = useMemo(() => {
    // 0=Courses, 1=Questions, 2=Flashcards, 3=Focus
    switch (state.activeTab) {
      case 0: // Courses
        if (state.estimationMode === "manual") return state.manualDuration || 60;
        const smartEstimate = calculateSmartEstimation(state.selectedSubObjectives);
        return smartEstimate || 60; // Default to 60 minutes if nothing selected
      case 1: // Questions - calculate based on question type
        // 2 minutes per question for all types
        const MINUTES_PER_QUESTION = 2;
        const DEFAULT_QUESTION_COUNT = 20; // Fallback when nothing selected

        switch (state.questionType) {
          case "objective-series": {
            // Estimate: 20 questions per objective per year selected
            const objectivesCount = state.objectiveSeriesSelection.objectives.length;
            const yearsCount = state.objectiveSeriesSelection.years.length;
            const estimatedQuestions = objectivesCount * yearsCount * 20;
            // Use default if nothing selected
            return (estimatedQuestions || DEFAULT_QUESTION_COUNT) * MINUTES_PER_QUESTION;
          }
          case "certification-series": {
            // Estimate: 30 questions per certification per difficulty level
            const certsCount = state.certificationSeriesSelection.certifications.length;
            const difficultyCount = state.certificationSeriesSelection.difficulty.length;
            const estimatedQuestions = certsCount * difficultyCount * 30;
            // Use default if nothing selected
            return (estimatedQuestions || DEFAULT_QUESTION_COUNT) * MINUTES_PER_QUESTION;
          }
          case "mock-exams": {
            // Sum actual question counts from selected exams
            const allExams = [...MOCK_EXAMS.practice, ...MOCK_EXAMS.simulation];
            const selectedExams = allExams.filter(e =>
              state.mockExamSelection.examIds.includes(e.id)
            );
            const totalQuestions = selectedExams.reduce((sum, e) => sum + e.questionCount, 0);
            // Use default if nothing selected
            return (totalQuestions || DEFAULT_QUESTION_COUNT) * MINUTES_PER_QUESTION;
          }
          case "qbank":
          default:
            // Use the explicit question count from QBank filters (already has default of 20)
            return (state.qbankFilters?.questionCount || DEFAULT_QUESTION_COUNT) * MINUTES_PER_QUESTION;
        }
      case 2: // Flashcards
        // Assume 30 seconds (0.5 min) per flashcard
        const flashcardEstimate = Math.ceil((state.cardCount || 0) * 0.5);
        return flashcardEstimate || 25; // Default to 25 minutes (50 cards) if none selected
      case 3: // Focus Time
        return state.focusDuration || 15;
      default:
        return 0;
    }
  }, [
    state.activeTab,
    state.estimationMode,
    state.manualDuration,
    state.selectedSubObjectives,
    state.questionType,
    state.objectiveSeriesSelection.objectives.length,
    state.objectiveSeriesSelection.years.length,
    state.certificationSeriesSelection.certifications.length,
    state.certificationSeriesSelection.difficulty.length,
    state.mockExamSelection.examIds,
    state.qbankFilters?.questionCount,
    state.cardCount,
    state.focusDuration,
  ]);

  const availableCertifications = useMemo(() => {
    return getCertificationsByDays(state.selectedDays);
  }, [state.selectedDays]);

  const availableObjectives = useMemo(() => {
    return getCoursesByCertifications(state.selectedCertifications);
  }, [state.selectedCertifications]);

  const availableSubObjectives = useMemo(() => {
    return getSubObjectivesByCourses(state.selectedObjectives);
  }, [state.selectedObjectives]);

  const selectedCount = useMemo(() => {
    return {
      days: state.selectedDays.length,
      certifications: state.selectedCertifications.length,
      objectives: state.selectedObjectives.length,
      subObjectives: state.selectedSubObjectives.length,
    };
  }, [
    state.selectedDays,
    state.selectedCertifications,
    state.selectedObjectives,
    state.selectedSubObjectives,
  ]);

  // ============================================
  // Actions
  // ============================================

  const setTaskName = useCallback((name: string) => {
    dispatch({ type: "SET_TASK_NAME", payload: name });
  }, []);

  const setDate = useCallback((date: string) => {
    dispatch({ type: "SET_DATE", payload: date });
  }, []);

  const setTime = useCallback((time: string) => {
    dispatch({ type: "SET_TIME", payload: time });
  }, []);

  const setTab = useCallback((tab: number) => {
    dispatch({ type: "SET_TAB", payload: tab });
  }, []);

  const setEstimationMode = useCallback((mode: EstimationMode) => {
    dispatch({ type: "SET_ESTIMATION_MODE", payload: mode });
  }, []);

  const setManualDuration = useCallback((duration: number) => {
    dispatch({ type: "SET_MANUAL_DURATION", payload: duration });
  }, []);

  const setQuestionMode = useCallback((mode: QuestionMode) => {
    dispatch({ type: "SET_QUESTION_MODE", payload: mode });
  }, []);

  const toggleDay = useCallback((dayId: string) => {
    dispatch({ type: "TOGGLE_DAY", payload: dayId });
  }, []);

  const toggleCertification = useCallback((certId: string) => {
    dispatch({ type: "TOGGLE_CERTIFICATION", payload: certId });
  }, []);

  const toggleObjective = useCallback((objectiveId: string) => {
    dispatch({ type: "TOGGLE_OBJECTIVE", payload: objectiveId });
  }, []);

  const toggleSubObjective = useCallback((subId: string) => {
    dispatch({ type: "TOGGLE_SUB_OBJECTIVE", payload: subId });
  }, []);

  const selectAllInCertification = useCallback((certId: string) => {
    dispatch({ type: "SELECT_ALL_IN_CERTIFICATION", payload: certId });
  }, []);

  const deselectAllInCertification = useCallback((certId: string) => {
    dispatch({ type: "DESELECT_ALL_IN_CERTIFICATION", payload: certId });
  }, []);

  const selectAllInObjective = useCallback((objectiveId: string) => {
    dispatch({ type: "SELECT_ALL_IN_OBJECTIVE", payload: objectiveId });
  }, []);

  const deselectAllInObjective = useCallback((objectiveId: string) => {
    dispatch({ type: "DESELECT_ALL_IN_OBJECTIVE", payload: objectiveId });
  }, []);

  const setQuestionType = useCallback((type: QuestionType) => {
    dispatch({ type: "SET_QUESTION_TYPE", payload: type });
  }, []);

  const updateObjectiveSeries = useCallback(
    (updates: Partial<ObjectiveSeriesSelection>) => {
      dispatch({ type: "UPDATE_OBJECTIVE_SERIES", payload: updates });
    },
    []
  );

  const updateCertificationSeries = useCallback(
    (updates: Partial<CertificationSeriesSelection>) => {
      dispatch({ type: "UPDATE_CERTIFICATION_SERIES", payload: updates });
    },
    []
  );

  const updateMockExam = useCallback((updates: Partial<MockExamSelection>) => {
    dispatch({ type: "UPDATE_MOCK_EXAM", payload: updates });
  }, []);

  const updateQBankFilters = useCallback((updates: Partial<QBankFilters>) => {
    dispatch({ type: "UPDATE_QBANK_FILTERS", payload: updates });
  }, []);

  const setCardCount = useCallback((count: number) => {
    dispatch({ type: "SET_CARD_COUNT", payload: count });
  }, []);

  const toggleFlashcardCourse = useCallback((courseId: string) => {
    dispatch({ type: "TOGGLE_FLASHCARD_COURSE", payload: courseId });
  }, []);

  const setTopic = useCallback((topic: string) => {
    dispatch({ type: "SET_TOPIC", payload: topic });
  }, []);

  const setFocusDuration = useCallback((duration: number) => {
    dispatch({ type: "SET_FOCUS_DURATION", payload: duration });
  }, []);

  const resetForm = useCallback(() => {
    dispatch({ type: "RESET_FORM" });
  }, []);

  // ============================================
  // Return
  // ============================================

  return {
    state,
    dispatch,

    // Computed
    estimatedTime,
    availableCertifications,
    availableObjectives,
    availableSubObjectives,
    selectedCount,

    // Actions
    setTaskName,
    setDate,
    setTime,
    setTab,
    setEstimationMode,
    setManualDuration,
    setQuestionMode,
    toggleDay,
    toggleCertification,
    toggleObjective,
    toggleSubObjective,
    selectAllInCertification,
    deselectAllInCertification,
    selectAllInObjective,
    deselectAllInObjective,
    setQuestionType,
    updateObjectiveSeries,
    updateCertificationSeries,
    updateMockExam,
    updateQBankFilters,
    setCardCount,
    toggleFlashcardCourse,
    setTopic,
    setFocusDuration,
    resetForm,
  };
}

export type UsePlannerFormReturn = ReturnType<typeof usePlannerForm>;
