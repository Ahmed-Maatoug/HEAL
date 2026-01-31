// ============================================
// Study Planner TypeScript Types
// ============================================

export type DayOfWeek =
  | "sunday"
  | "monday"
  | "tuesday"
  | "wednesday"
  | "thursday"
  | "friday"
  | "saturday";

export type PlanType = "select-study" | "max-flex";

export type TaskType =
  | "questions"
  | "flashcards"
  | "video"
  | "focus-time"
  | "custom";

export type TaskStatus =
  | "scheduled"
  | "in-progress"
  | "completed"
  | "overdue"
  | "skipped";

export type QuestionMode = "timed" | "tutor" | "untimed";

export type CalendarView = "day" | "week" | "month";

// ============================================
// Medical Content Categories
// ============================================

export interface MedicalSubject {
  id: string;
  name: string;
  questionCount: number;
  flashcardCount: number;
  color: string;
}

export interface MedicalSystem {
  id: string;
  name: string;
  questionCount: number;
  flashcardCount: number;
}

// ============================================
// Certification & Course System
// ============================================

export interface Course {
  id: string;
  name: string;
  objectivesCount: number;
  questionCount?: number;
  flashcardCount?: number;
}

export interface Certification {
  id: string;
  name: string;
  courses: Course[];
  color: string;
}

export interface Exam {
  id: string;
  name: string;
  certifications: Certification[];
}

// ============================================
// Weekly Schedule
// ============================================

export interface DaySchedule {
  day: DayOfWeek;
  isAvailable: boolean;
  hoursAvailable: number;
  isCatchUpDay: boolean;
  isOffDay: boolean;
}

export type WeeklySchedule = Record<DayOfWeek, DaySchedule>;

// ============================================
// Pacing Settings
// ============================================

export interface PacingSettings {
  minutesPerQuestion: number; // 1-5 minutes
  secondsPerFlashcard: number; // 10-120 seconds
}

// ============================================
// Task Types
// ============================================

export interface BaseTask {
  id: string;
  date: string; // ISO date string (yyyy-MM-dd)
  time: string; // Time string (HH:mm)
  type: TaskType;
  status: TaskStatus;
  title: string;
  estimatedMinutes: number;
  actualMinutes?: number;
  createdAt: string;
  updatedAt: string;
  order: number;
  splitFromId?: string; // ID of original task if this is a split part
  isSplitPart?: boolean; // True if this task was created from a split
}

export interface QuestionTask extends BaseTask {
  type: "questions";
  metadata: {
    mode: QuestionMode;
    questionCount: number;
    subjects: string[];
    systems: string[];
    questionBankId?: string;
    completedCount?: number;
    correctCount?: number;
  };
}

export interface FlashcardTask extends BaseTask {
  type: "flashcards";
  metadata: {
    cardCount: number;
    subjects: string[];
    deckId?: string;
    reviewedCount?: number;
    masteredCount?: number;
  };
}

export interface VideoTask extends BaseTask {
  type: "video";
  metadata: {
    videoId: string;
    videoTitle: string;
    durationMinutes: number;
    watchedMinutes?: number;
  };
}

export interface FocusTimeTask extends BaseTask {
  type: "focus-time";
  metadata: {
    topic: string;
    notes?: string;
  };
}

export interface CustomTask extends BaseTask {
  type: "custom";
  metadata: {
    description: string;
    notes?: string;
  };
}

export type Task =
  | QuestionTask
  | FlashcardTask
  | VideoTask
  | FocusTimeTask
  | CustomTask;

// ============================================
// Study Plan
// ============================================

export interface StudyPlan {
  id: string;
  userId: string;
  planType: PlanType;
  name: string;
  startDate: string;
  endDate: string;
  weeklySchedule: WeeklySchedule;
  pacingSettings: PacingSettings;
  includeQuestions: boolean;
  includeFlashcards: boolean;
  totalEstimatedHours: number;
  createdAt: string;
  updatedAt: string;
  isActive: boolean;
}

// ============================================
// Wizard State
// ============================================

export interface WizardStep {
  id: number;
  title: string;
  description: string;
  isCompleted: boolean;
  isActive: boolean;
}

export interface WizardState {
  currentStep: number;
  totalSteps: number;
  steps: WizardStep[];
  planType: PlanType | null;
  startDate: Date | null;
  endDate: Date | null;
  includeQuestions: boolean;
  includeFlashcards: boolean;
  pacingSettings: PacingSettings;
  weeklySchedule: WeeklySchedule;
  isComplete: boolean;
}

// ============================================
// Dashboard State
// ============================================

export interface DashboardFilters {
  view: CalendarView;
  taskTypes: TaskType[];
  showCompleted: boolean;
  showOverdue: boolean;
}

export interface OverdueNotification {
  taskIds: string[];
  totalCount: number;
  oldestDate: string;
}

// ============================================
// Statistics
// ============================================

export interface DailyProgress {
  date: string;
  plannedMinutes: number;
  completedMinutes: number;
  questionsPlanned: number;
  questionsCompleted: number;
  flashcardsPlanned: number;
  flashcardsCompleted: number;
}

export interface StudyStatistics {
  totalQuestionsCompleted: number;
  totalFlashcardsReviewed: number;
  totalHoursStudied: number;
  averageAccuracy: number;
  currentStreak: number;
  longestStreak: number;
  completionRate: number;
  dailyProgress: DailyProgress[];
}

// ============================================
// Task Form State
// ============================================

export interface TaskFormData {
  type: TaskType;
  date: string;
  time?: string; // e.g. "09:00 AM"
  title?: string;
  mode?: QuestionMode;
  questionCount?: number;
  cardCount?: number;
  subjects?: string[];
  systems?: string[];
  certifications?: string[]; // Selected certification IDs
  courses?: string[]; // Selected course IDs
  objectivesCount?: number; // Auto-calculated from selected courses
  topic?: string;
  description?: string;
  estimatedMinutes?: number;
  showDatePickerOnOpen?: boolean; // Open date picker immediately when modal opens (for reschedule)
}

// ============================================
// API Response Types
// ============================================

export interface GeneratePlanResponse {
  plan: StudyPlan;
  tasks: Task[];
  estimatedHours: number;
}

export interface ReschedulePlanResponse {
  updatedTasks: Task[];
  newDueDate?: string;
}
