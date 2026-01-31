// ============================================
// Study Planner Form Types
// ============================================

import type { Task, QuestionMode } from "./index";

// ============================================
// Sub-Objective (New Level in Hierarchy)
// ============================================

export interface SubObjective {
  id: string;
  name: string;
  estimatedMinutes: number;
}

// ============================================
// Extended Course with Sub-Objectives
// ============================================

export interface ExtendedCourse {
  id: string;
  name: string;
  objectivesCount: number;
  subObjectives: SubObjective[];
}

export interface ExtendedCertification {
  id: string;
  name: string;
  color: string;
  courses: ExtendedCourse[];
}

export interface ExtendedExam {
  id: string;
  name: string;
  certifications: ExtendedCertification[];
}

// ============================================
// University/Year Mappings
// ============================================

export interface University {
  id: string;
  name: string;
  shortName: string;
}

// ============================================
// Question Types for Assessment Mode
// ============================================

export type QuestionType =
  | "objective-series"
  | "certification-series"
  | "mock-exams"
  | "qbank";

// ============================================
// Selection States for Cascade Selectors
// ============================================

export interface ObjectiveSeriesSelection {
  days: string[];
  certifications: string[];
  objectives: string[];
  universities: string[];
  years: number[];
}

export interface CertificationSeriesSelection {
  days: string[];
  certifications: string[];
  difficulty: ("easy" | "medium" | "hard")[];
}

export interface MockExamSelection {
  examType: "practice" | "simulation" | null;
  examIds: string[];
}

// ============================================
// QBank Filter State
// ============================================

export type QBankMode = "unused" | "incorrect" | "incomplete" | "marked";

export interface QBankFilters {
  modes: QBankMode[];
  examSession: ("jour1" | "jour2")[];
  specialties: string[];
  subjects: string[];
  years: number[];
  questionCount: number;
}

// ============================================
// Estimation Mode
// ============================================

export type EstimationMode = "smart" | "manual";

// ============================================
// Form State Shape
// ============================================

export interface PlannerFormState {
  // Common Fields
  taskName: string;
  date: string;
  time: string;
  activeTab: number; // 0=Courses, 1=Questions, 2=Flashcards, 3=Focus

  // Courses Section (Phase 1)
  estimationMode: EstimationMode;
  manualDuration: number;
  selectedDays: string[];
  selectedCertifications: string[];
  selectedObjectives: string[];
  selectedSubObjectives: string[];
  questionMode: QuestionMode;

  // Questions Section (Phase 2-5)
  questionType: QuestionType;
  objectiveSeriesSelection: ObjectiveSeriesSelection;
  certificationSeriesSelection: CertificationSeriesSelection;
  mockExamSelection: MockExamSelection;
  qbankFilters: QBankFilters;

  // Flashcards Section
  cardCount: number;
  flashcardCourses: string[];

  // Focus Time Section
  topic: string;
  focusDuration: number;
}

// ============================================
// Reducer Actions
// ============================================

export type PlannerFormAction =
  // Common Actions
  | { type: "SET_TASK_NAME"; payload: string }
  | { type: "SET_DATE"; payload: string }
  | { type: "SET_TIME"; payload: string }
  | { type: "SET_TAB"; payload: number }

  // Courses Section Actions
  | { type: "SET_ESTIMATION_MODE"; payload: EstimationMode }
  | { type: "SET_MANUAL_DURATION"; payload: number }
  | { type: "SET_QUESTION_MODE"; payload: QuestionMode }
  | { type: "TOGGLE_DAY"; payload: string }
  | { type: "TOGGLE_CERTIFICATION"; payload: string }
  | { type: "TOGGLE_OBJECTIVE"; payload: string }
  | { type: "TOGGLE_SUB_OBJECTIVE"; payload: string }
  | { type: "SELECT_ALL_IN_CERTIFICATION"; payload: string }
  | { type: "DESELECT_ALL_IN_CERTIFICATION"; payload: string }
  | { type: "SELECT_ALL_IN_OBJECTIVE"; payload: string }
  | { type: "DESELECT_ALL_IN_OBJECTIVE"; payload: string }

  // Questions Section Actions
  | { type: "SET_QUESTION_TYPE"; payload: QuestionType }
  | {
      type: "UPDATE_OBJECTIVE_SERIES";
      payload: Partial<ObjectiveSeriesSelection>;
    }
  | {
      type: "UPDATE_CERTIFICATION_SERIES";
      payload: Partial<CertificationSeriesSelection>;
    }
  | { type: "UPDATE_MOCK_EXAM"; payload: Partial<MockExamSelection> }
  | { type: "UPDATE_QBANK_FILTERS"; payload: Partial<QBankFilters> }

  // Flashcards Section Actions
  | { type: "SET_CARD_COUNT"; payload: number }
  | { type: "TOGGLE_FLASHCARD_COURSE"; payload: string }

  // Focus Time Actions
  | { type: "SET_TOPIC"; payload: string }
  | { type: "SET_FOCUS_DURATION"; payload: number }

  // Form Control
  | { type: "RESET_FORM" }
  | { type: "LOAD_TASK"; payload: Task };

// ============================================
// Initial State Factory
// ============================================

export const getInitialFormState = (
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
    questionCount: 50,
  },

  // Flashcards
  cardCount: 0,
  flashcardCourses: [],

  // Focus Time
  topic: "",
  focusDuration: 60,
});

// ============================================
// Cascade Selector Props
// ============================================

export interface CascadeSelectorOption {
  id: string;
  name: string;
  count?: number;
  color?: string;
}

export interface CascadeSelectorProps {
  level: number;
  label: string;
  options: CascadeSelectorOption[];
  selected: string[];
  onToggle: (id: string) => void;
  onSelectAll?: () => void;
  onDeselectAll?: () => void;
  disabled?: boolean;
  loading?: boolean;
  showCounts?: boolean;
}
