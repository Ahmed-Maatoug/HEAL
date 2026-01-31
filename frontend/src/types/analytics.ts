// Analytics Types for MedMind Application

/**
 * Categories for analytics filtering
 */
export type AnalyticsCategory =
  | "courses_qcm" // Courses
  | "objective_series" // Objective Series
  | "certif_series" // Certification Series
  | "mock_exams"; // Mock Exams

export const ANALYTICS_CATEGORIES: Record<
  AnalyticsCategory,
  { label: string; labelFr: string; icon: string }
> = {
  courses_qcm: { label: "Courses", labelFr: "Courses", icon: "school" },
  objective_series: {
    label: "Objective Series",
    labelFr: "Objective Series",
    icon: "target",
  },
  certif_series: {
    label: "Certification Series",
    labelFr: "Certification Series",
    icon: "certificate",
  },
  mock_exams: { label: "Mock Exams", labelFr: "Mock Exams", icon: "exam" },
};

/**
 * Status types for questions/answers
 */
export type QuestionStatus =
  | "correct"
  | "incorrect"
  | "incomplete"
  | "unanswered";

/**
 * Overview statistics for a category
 */
export interface AnalyticsOverview {
  category: AnalyticsCategory;
  generalAverage: number | null; // Moyenne générale (percentage or score)
  totalQuestions: number;
  answeredQuestions: number;
  correctAnswers: number;
  incorrectAnswers: number;
  incompleteAnswers: number;
  totalTimeSpentMinutes: number;
  lastActivityAt: string | null;
  streak: number;
  bestScore: number | null;
  worstScore: number | null;
  totalFlashcards?: number;
  totalNotebooks?: number;
}

/**
 * Daily progress tracking
 */
export interface DailyProgress {
  day: number; // Day number (Jour 1, Jour 2, etc.)
  date: string; // ISO date string
  average: number | null; // Average score for the day
  questionsAnswered: number;
  questionsCorrect: number;
  timeSpentMinutes: number;
  topicsStudied: string[];
}

/**
 * Topic/Subject analytics (for the detailed table)
 */
export interface TopicAnalytics {
  topicId: number;
  topicName: string;
  parentTopicId?: number; // For nested topics (subtopics)
  parentTopicName?: string;
  colorTag?: string; // Color indicator for the topic

  // Statistics
  average: number | null; // Moyenne (X/20 or percentage)
  averageDisplay: string; // Formatted display (e.g., "4.47/20" or "n/a")

  answered: number; // Répondu (numerator)
  totalQuestions: number; // Répondu (denominator)
  answeredDisplay: string; // e.g., "8/4746"

  passed: number; // Réussi (count)
  passedPercentage: number; // Réussi (%)
  passedDisplay: string; // e.g., "0 (0%)"

  incomplete: number; // Incomplète (count)
  incompletePercentage: number; // Incomplète (%)
  incompleteDisplay: string; // e.g., "1 (13%)"

  wrong: number; // Fausse (count)
  wrongPercentage: number; // Fausse (%)
  wrongDisplay: string; // e.g., "7 (88%)"

  // Nested subtopics (for expandable rows)
  subtopics?: TopicAnalytics[];
  isExpanded?: boolean;
  isDaySeparator?: boolean; // For visual separation rows (e.g., Day 1, Day 2)

  // For certification series
  series?: CertificationDetail[];
}

/**
 * Weekly activity data for bar chart
 */
export interface WeeklyActivity {
  dayOfWeek: string; // Mon, Tue, Wed, etc.
  date: string; // ISO date string
  studyHours: number;
  questionsAnswered: number;
  correctRate: number;
}

/**
 * Performance over time data for line chart
 */
export interface PerformanceTimeline {
  date: string;
  score: number;
  category: AnalyticsCategory;
  examTitle?: string;
}

/**
 * Questions breakdown for pie chart
 */
export interface QuestionsBreakdown {
  correct: number;
  incorrect: number;
  incomplete: number;
  unanswered: number;
}

/**
 * Achievement definition
 */
export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  isUnlocked: boolean;
  unlockedAt?: string;
  progress?: number; // 0-100 for progress-based achievements
  requirement?: number; // Target value for progress achievements
  category?: AnalyticsCategory;
}

/**
 * Performance by difficulty level
 */
export interface DifficultyPerformance {
  difficulty: "EASY" | "MEDIUM" | "HARD";
  totalQuestions: number;
  correctAnswers: number;
  averageTimeSeconds: number;
  successRate: number;
}

/**
 * Radar chart data for topic mastery
 */
export interface TopicMasteryRadar {
  topic: string;
  mastery: number; // 0-100
  avgTimePerQuestion: number;
  consistencyScore: number; // How consistent the performance is
}

/**
 * Complete analytics response for a student
 */
export interface StudentAnalytics {
  studentId: number;
  specialtyId: number;
  category: AnalyticsCategory;

  // Overview
  overview: AnalyticsOverview;

  // Daily progress (for day cards)
  dailyProgress: DailyProgress[];

  // Topics breakdown (for detailed table)
  topics: TopicAnalytics[];

  // Charts data
  weeklyActivity: WeeklyActivity[];
  performanceTimeline: PerformanceTimeline[];
  questionsBreakdown: QuestionsBreakdown;
  difficultyPerformance: DifficultyPerformance[];
  topicMastery: TopicMasteryRadar[];

  // Achievements
  achievements: Achievement[];

  // Metadata
  lastUpdated: string;
  periodStart: string;
  periodEnd: string;
}

/**
 * Filter options for analytics
 */
export interface AnalyticsFilters {
  category: AnalyticsCategory;
  specialtyId?: number;
  moduleId?: number;
  dateFrom?: string;
  dateTo?: string;
  topicId?: number;
}

/**
 * API request params
 */
export interface GetAnalyticsParams {
  studentId: number;
  category: AnalyticsCategory;
  specialtyId?: number;
  dateFrom?: string;
  dateTo?: string;
}

/**
 * Exam type mapping to analytics category
 */
export const EXAM_TYPE_TO_CATEGORY: Record<string, AnalyticsCategory> = {
  QUIZ: "courses_qcm",
  MODULE_EXAM: "courses_qcm",
  CHAPTER_EXAM: "courses_qcm",
  OBJECTIVE_SERIES: "objective_series",
  CERTIFICATION_SERIES: "certif_series",
  MOCK_EXAM: "mock_exams",
  FINAL_EXAM: "mock_exams",
  PRACTICE_EXAM: "mock_exams",
};

/**
 * Color palette for topics (matches screenshot)
 */
export const TOPIC_COLORS = [
  "#ef4444", // Red (Cardiologie-CCV)
  "#f59e0b", // Orange (Ischémie Aiguë)
  "#8b5cf6", // Purple (Syndromes Coronariens)
  "#3b82f6", // Blue (Endocardites)
  "#10b981", // Green (Douleurs Thoraciques)
  "#ec4899", // Pink (Maladies Veineuses)
  "#06b6d4", // Cyan (Hypertension)
  "#84cc16", // Lime
];

/**
 * Performance level thresholds
 */
export const PERFORMANCE_LEVELS = {
  EXCELLENT: { min: 80, color: "#22c55e", label: "Excellent" },
  GOOD: { min: 60, color: "#84cc16", label: "Good" },
  AVERAGE: { min: 40, color: "#f59e0b", label: "Average" },
  NEEDS_WORK: { min: 0, color: "#ef4444", label: "Needs Work" },
};

export const getPerformanceLevel = (score: number) => {
  if (score >= PERFORMANCE_LEVELS.EXCELLENT.min)
    return PERFORMANCE_LEVELS.EXCELLENT;
  if (score >= PERFORMANCE_LEVELS.GOOD.min) return PERFORMANCE_LEVELS.GOOD;
  if (score >= PERFORMANCE_LEVELS.AVERAGE.min)
    return PERFORMANCE_LEVELS.AVERAGE;
  return PERFORMANCE_LEVELS.NEEDS_WORK;
};

export interface CertificationDetail {
  serieId: number;
  serieName: string;
  average: number | null;
  averageDisplay: string;
  answered: number;
  totalQuestions: number;
  answeredDisplay: string;
  passed: number;
  passedPercentage: number;
  passedDisplay: string;
  incomplete: number;
  incompletePercentage: number;
  incompleteDisplay: string;
  wrong: number;
  wrongPercentage: number;
  wrongDisplay: string;
}

export interface CertificationSeries {
  topicId: number;
  topicName: string;
  colorTag: string;

  // Overall metrics matching TopicAnalytics for table columns
  average?: number | null;
  averageDisplay: string;
  answered?: number;
  totalQuestions?: number;
  answeredDisplay: string;
  passed?: number;
  passedPercentage?: number;
  passedDisplay: string;
  incomplete?: number;
  incompletePercentage?: number;
  incompleteDisplay: string;
  wrong?: number;
  wrongPercentage?: number;
  wrongDisplay: string;

  isDaySeparator?: boolean;
  series: CertificationDetail[];
}
