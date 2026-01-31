import {
  format,
  addDays,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameDay,
  differenceInDays,
  parseISO,
  isToday,
  isPast,
  isFuture,
} from "date-fns";
import type {
  Task,
  TaskStatus,
  TaskType,
  CalendarView,
  WeeklySchedule,
  DayOfWeek,
} from "../types";

// ============================================
// Date Utilities
// ============================================

export const formatDate = (
  date: Date | string,
  formatStr: string = "MMM d, yyyy"
): string => {
  const d = typeof date === "string" ? parseISO(date) : date;
  return format(d, formatStr);
};

export const formatTime = (minutes: number): string => {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;

  if (hours === 0) {
    return `${mins} min${mins !== 1 ? "s" : ""}`;
  }

  if (mins === 0) {
    return `${hours} hr${hours !== 1 ? "s" : ""}`;
  }

  return `${hours} hr${hours !== 1 ? "s" : ""}, ${mins} min${mins !== 1 ? "s" : ""}`;
};

export const getDateRange = (
  view: CalendarView,
  currentDate: Date
): { start: Date; end: Date } => {
  switch (view) {
    case "day":
      return { start: currentDate, end: currentDate };
    case "week":
      return {
        start: startOfWeek(currentDate, { weekStartsOn: 0 }),
        end: endOfWeek(currentDate, { weekStartsOn: 0 }),
      };
    case "month":
      return {
        start: startOfMonth(currentDate),
        end: endOfMonth(currentDate),
      };
  }
};

export const getDaysInRange = (start: Date, end: Date): Date[] => {
  return eachDayOfInterval({ start, end });
};

export const getDayOfWeek = (date: Date): DayOfWeek => {
  const days: DayOfWeek[] = [
    "sunday",
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
  ];
  return days[date.getDay()];
};

// ============================================
// Task Utilities
// ============================================

export const getTasksForDate = (tasks: Task[], date: Date | string): Task[] => {
  const dateStr = typeof date === "string" ? date : format(date, "yyyy-MM-dd");
  return tasks
    .filter((task) => task.date === dateStr)
    .sort((a, b) => a.order - b.order);
};

export const getTaskStatus = (task: Task): TaskStatus => {
  if (task.status === "completed" || task.status === "skipped") {
    return task.status;
  }

  const taskDate = parseISO(task.date);
  if (isPast(taskDate) && !isToday(taskDate)) {
    return "overdue";
  }

  return task.status;
};

export const getTaskTypeLabel = (type: TaskType): string => {
  const labels: Record<TaskType, string> = {
    questions: "Practice Questions",
    flashcards: "Flashcards",
    video: "Video",
    "focus-time": "Focus Time",
    custom: "Custom",
  };
  return labels[type];
};

export const getTaskCountLabel = (task: Task): string => {
  switch (task.type) {
    case "questions":
      return `${task.metadata.questionCount} Qs`;
    case "flashcards":
      return `${task.metadata.cardCount} Cards`;
    case "video":
      return `${task.metadata.durationMinutes} min`;
    default:
      return "";
  }
};

export const calculateTaskProgress = (task: Task): number => {
  if (task.status === "completed") return 100;
  if (task.status === "scheduled" || task.status === "overdue") return 0;

  switch (task.type) {
    case "questions":
      if (task.metadata.completedCount !== undefined) {
        return Math.round(
          (task.metadata.completedCount / task.metadata.questionCount) * 100
        );
      }
      break;
    case "flashcards":
      if (task.metadata.reviewedCount !== undefined) {
        return Math.round(
          (task.metadata.reviewedCount / task.metadata.cardCount) * 100
        );
      }
      break;
    case "video":
      if (task.metadata.watchedMinutes !== undefined) {
        return Math.round(
          (task.metadata.watchedMinutes / task.metadata.durationMinutes) * 100
        );
      }
      break;
  }

  return 0;
};

// ============================================
// Statistics Utilities
// ============================================

export const calculateTotalStudyHours = (
  weeklySchedule: WeeklySchedule,
  startDate: Date,
  endDate: Date
): number => {
  const days = getDaysInRange(startDate, endDate);
  let totalHours = 0;

  for (const day of days) {
    const dayOfWeek = getDayOfWeek(day);
    const schedule = weeklySchedule[dayOfWeek];
    if (schedule.isAvailable) {
      totalHours += schedule.hoursAvailable;
    }
  }

  return totalHours;
};

export const calculateQuestionsPerDay = (
  totalQuestions: number,
  minutesPerQuestion: number,
  weeklySchedule: WeeklySchedule,
  startDate: Date,
  endDate: Date
): number => {
  const totalHours = calculateTotalStudyHours(
    weeklySchedule,
    startDate,
    endDate
  );
  const totalMinutes = totalHours * 60;
  const totalTimeNeeded = totalQuestions * minutesPerQuestion;
  const questionPercentage = 0.7; // 70% of time for questions

  const availableMinutesForQuestions = totalMinutes * questionPercentage;
  const questionsPerTotal = Math.floor(
    availableMinutesForQuestions / minutesPerQuestion
  );

  const days = differenceInDays(endDate, startDate) + 1;
  const workingDays = Math.floor(days * 0.85); // Assuming 85% are working days

  return Math.ceil(questionsPerTotal / workingDays);
};

export const getOverdueTasks = (tasks: Task[]): Task[] => {
  return tasks.filter((task) => {
    if (task.status === "completed" || task.status === "skipped") return false;
    const taskDate = parseISO(task.date);
    return isPast(taskDate) && !isToday(taskDate);
  });
};

export const getTodaysTasks = (tasks: Task[]): Task[] => {
  return tasks.filter((task) => isToday(parseISO(task.date)));
};

export const getUpcomingTasks = (tasks: Task[], days: number = 7): Task[] => {
  const futureDate = addDays(new Date(), days);
  return tasks.filter((task) => {
    const taskDate = parseISO(task.date);
    return isFuture(taskDate) && taskDate <= futureDate;
  });
};

// ============================================
// Plan Generation Utilities
// ============================================

export const distributeTasks = (
  totalQuestions: number,
  totalFlashcards: number,
  minutesPerQuestion: number,
  secondsPerFlashcard: number,
  weeklySchedule: WeeklySchedule,
  startDate: Date,
  endDate: Date
): {
  questionsPerDay: Record<string, number>;
  flashcardsPerDay: Record<string, number>;
} => {
  const questionsPerDay: Record<string, number> = {};
  const flashcardsPerDay: Record<string, number> = {};

  const days = getDaysInRange(startDate, endDate);
  let remainingQuestions = totalQuestions;
  let remainingFlashcards = totalFlashcards;

  // First pass: calculate daily capacity
  const dailyCapacity: Record<string, number> = {};
  for (const day of days) {
    const dateStr = format(day, "yyyy-MM-dd");
    const dayOfWeek = getDayOfWeek(day);
    const schedule = weeklySchedule[dayOfWeek];

    if (schedule.isAvailable && !schedule.isOffDay) {
      dailyCapacity[dateStr] = schedule.hoursAvailable * 60; // in minutes
    }
  }

  // Distribute questions (70% of capacity)
  for (const [dateStr, capacity] of Object.entries(dailyCapacity)) {
    const questionMinutes = capacity * 0.7;
    const questions = Math.min(
      Math.floor(questionMinutes / minutesPerQuestion),
      remainingQuestions
    );
    questionsPerDay[dateStr] = questions;
    remainingQuestions -= questions;
  }

  // Distribute flashcards (30% of capacity)
  for (const [dateStr, capacity] of Object.entries(dailyCapacity)) {
    const flashcardMinutes = capacity * 0.3;
    const flashcards = Math.min(
      Math.floor((flashcardMinutes * 60) / secondsPerFlashcard),
      remainingFlashcards
    );
    flashcardsPerDay[dateStr] = flashcards;
    remainingFlashcards -= flashcards;
  }

  return { questionsPerDay, flashcardsPerDay };
};

// ============================================
// Validation Utilities
// ============================================

export const validateDateRange = (
  startDate: Date | null,
  endDate: Date | null
): string | null => {
  if (!startDate) return "Start date is required";
  if (!endDate) return "End date is required";
  if (endDate <= startDate) return "End date must be after start date";
  if (differenceInDays(endDate, startDate) < 7)
    return "Plan must be at least 7 days";
  if (differenceInDays(endDate, startDate) > 365)
    return "Plan cannot exceed 365 days";
  return null;
};

export const validateWeeklySchedule = (
  schedule: WeeklySchedule
): string | null => {
  const availableDays = Object.values(schedule).filter(
    (day) => day.isAvailable
  );
  if (availableDays.length === 0) return "At least one day must be available";

  const totalHours = availableDays.reduce(
    (sum, day) => sum + day.hoursAvailable,
    0
  );
  if (totalHours < 5) return "Total weekly hours must be at least 5";

  return null;
};

// ============================================
// Collision Detection Utilities
// ============================================

export * from "./collisionUtils";
