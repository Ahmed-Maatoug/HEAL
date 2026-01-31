import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { addDays, format, startOfDay, startOfWeek } from "date-fns";
import type {
  Task,
  StudyPlan,
  PlanType,
  CalendarView,
  WeeklySchedule,
  PacingSettings,
  TaskType,
  TaskStatus,
  TaskFormData,
  DayOfWeek,
} from "../types";
import {
  DEFAULT_WEEKLY_SCHEDULE,
  generateMockTasks,
  generateMockStudyPlan,
} from "../data/mockData";

// ============================================
// Wizard State
// ============================================

interface WizardState {
  isOpen: boolean;
  currentStep: number;
  planType: PlanType | null;
  startDate: Date | null;
  endDate: Date | null;
  includeQuestions: boolean;
  includeFlashcards: boolean;
  pacingSettings: PacingSettings;
  weeklySchedule: WeeklySchedule;
}

// ============================================
// Dashboard State
// ============================================

interface DashboardState {
  currentDate: Date;
  view: CalendarView;
  selectedTaskId: string | null;
  showTaskModal: boolean;
  taskModalMode: "create" | "edit";
  taskFormData: TaskFormData | null;
  showTaskDetailModal: boolean;
  showOverdueNotification: boolean;
  searchQuery: string;
  statusFilter: TaskStatus | "all";
  typeFilter: TaskType | "all";
  notification: {
    open: boolean;
    message: string;
    severity: "success" | "error" | "warning" | "info";
  };
}

// ============================================
// Combined Store State
// ============================================

interface StudyPlannerState {
  // Plan data
  studyPlan: StudyPlan | null;
  tasks: Task[];
  hasExistingPlan: boolean;

  // Wizard state
  wizard: WizardState;

  // Dashboard state
  dashboard: DashboardState;

  // Sidebar
  sidebarCollapsed: boolean;
  activeSidebarItem: string;

  // Actions - Wizard
  openWizard: () => void;
  closeWizard: () => void;
  setWizardStep: (step: number) => void;
  nextWizardStep: () => void;
  prevWizardStep: () => void;
  setPlanType: (type: PlanType) => void;
  setDates: (startDate: Date, endDate: Date) => void;
  setIncludeQuestions: (include: boolean) => void;
  setIncludeFlashcards: (include: boolean) => void;
  setPacingSettings: (settings: Partial<PacingSettings>) => void;
  setWeeklySchedule: (schedule: WeeklySchedule) => void;
  updateDaySchedule: (
    day: DayOfWeek,
    updates: Partial<WeeklySchedule[DayOfWeek]>
  ) => void;
  generatePlan: () => void;
  resetWizard: () => void;

  // Actions - Dashboard
  setCurrentDate: (date: Date) => void;
  setView: (view: CalendarView) => void;
  navigateDate: (direction: "prev" | "next") => void;
  goToToday: () => void;
  setSearchQuery: (query: string) => void;
  setStatusFilter: (status: TaskStatus | "all") => void;
  setTypeFilter: (type: TaskType | "all") => void;
  clearFilters: () => void;

  // Actions - Tasks
  selectTask: (taskId: string | null) => void;
  openTaskModal: (mode: "create" | "edit", data?: TaskFormData) => void;
  closeTaskModal: () => void;
  openTaskDetailModal: (taskId: string) => void;
  closeTaskDetailModal: () => void;
  setTaskFormData: (data: Partial<TaskFormData>) => void;
  createTask: (data: TaskFormData) => void;
  updateTask: (taskId: string, updates: Partial<Task>) => void;
  deleteTask: (taskId: string) => void;
  updateTaskStatus: (taskId: string, status: TaskStatus) => void;
  rescheduleTask: (taskId: string, newDate: string) => void;
  reorderTasks: (date: string, taskIds: string[]) => void;
  moveTaskToDate: (taskId: string, newDate: string, newOrder: number) => void;
  addSplitTask: (task: Task) => void;
  commitDragChanges: (updatedTasks: Task[], originalTasks: Task[]) => void;
  normalizeTasksToHours: () => void;
  markAllOverdueComplete: () => void;
  rescheduleOverdue: () => void;
  checkOverdueTasks: () => void;

  // Actions - Sidebar
  toggleSidebar: () => void;
  setActiveSidebarItem: (item: string) => void;

  // Actions - Notifications
  dismissOverdueNotification: () => void;
  showNotification: (
    message: string,
    severity: "success" | "error" | "warning" | "info"
  ) => void;
  dismissNotification: () => void;

  // Actions - Data
  loadMockData: () => void;
  clearPlan: () => void;
}

// ============================================
// Initial States
// ============================================

const initialWizardState: WizardState = {
  isOpen: false,
  currentStep: 1,
  planType: null,
  startDate: null,
  endDate: null,
  includeQuestions: true,
  includeFlashcards: true,
  pacingSettings: {
    minutesPerQuestion: 2,
    secondsPerFlashcard: 30,
  },
  weeklySchedule: { ...DEFAULT_WEEKLY_SCHEDULE },
};

const initialDashboardState: DashboardState = {
  currentDate: new Date(),
  view: "week",
  selectedTaskId: null,
  showTaskModal: false,
  taskModalMode: "create",
  taskFormData: null,
  showTaskDetailModal: false,
  showOverdueNotification: true,
  searchQuery: "",
  statusFilter: "all",
  typeFilter: "all",
  notification: {
    open: false,
    message: "",
    severity: "info",
  },
};

// ============================================
// Store Implementation
// ============================================

export const useStudyPlannerStore = create<StudyPlannerState>()(
  persist(
    (set, get) => ({
      // Initial state
      studyPlan: generateMockStudyPlan(),
      tasks: generateMockTasks(),
      hasExistingPlan: true,
      wizard: initialWizardState,
      dashboard: initialDashboardState,
      sidebarCollapsed: false,
      activeSidebarItem: "study-planner",

      // Wizard Actions
      openWizard: () =>
        set((state) => ({
          wizard: { ...state.wizard, isOpen: true, currentStep: 1 },
        })),

      closeWizard: () =>
        set((state) => ({
          wizard: { ...state.wizard, isOpen: false },
        })),

      setWizardStep: (step) =>
        set((state) => ({
          wizard: { ...state.wizard, currentStep: step },
        })),

      nextWizardStep: () =>
        set((state) => ({
          wizard: {
            ...state.wizard,
            currentStep: Math.min(state.wizard.currentStep + 1, 4),
          },
        })),

      prevWizardStep: () =>
        set((state) => ({
          wizard: {
            ...state.wizard,
            currentStep: Math.max(state.wizard.currentStep - 1, 1),
          },
        })),

      setPlanType: (type) =>
        set((state) => ({
          wizard: { ...state.wizard, planType: type },
        })),

      setDates: (startDate, endDate) =>
        set((state) => ({
          wizard: { ...state.wizard, startDate, endDate },
        })),

      setIncludeQuestions: (include) =>
        set((state) => ({
          wizard: { ...state.wizard, includeQuestions: include },
        })),

      setIncludeFlashcards: (include) =>
        set((state) => ({
          wizard: { ...state.wizard, includeFlashcards: include },
        })),

      setPacingSettings: (settings) =>
        set((state) => ({
          wizard: {
            ...state.wizard,
            pacingSettings: { ...state.wizard.pacingSettings, ...settings },
          },
        })),

      setWeeklySchedule: (schedule) =>
        set((state) => ({
          wizard: { ...state.wizard, weeklySchedule: schedule },
        })),

      updateDaySchedule: (day, updates) =>
        set((state) => ({
          wizard: {
            ...state.wizard,
            weeklySchedule: {
              ...state.wizard.weeklySchedule,
              [day]: { ...state.wizard.weeklySchedule[day], ...updates },
            },
          },
        })),

      generatePlan: () => {
        const { wizard } = get();
        if (!wizard.planType || !wizard.startDate || !wizard.endDate) return;

        const plan: StudyPlan = {
          id: `plan-${Date.now()}`,
          userId: "user-1",
          planType: wizard.planType,
          name:
            wizard.planType === "select-study"
              ? "Select Study Plan"
              : "Max Flex Plan",
          startDate: format(wizard.startDate, "yyyy-MM-dd"),
          endDate: format(wizard.endDate, "yyyy-MM-dd"),
          weeklySchedule: wizard.weeklySchedule,
          pacingSettings: wizard.pacingSettings,
          includeQuestions: wizard.includeQuestions,
          includeFlashcards: wizard.includeFlashcards,
          totalEstimatedHours: 366,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          isActive: true,
        };

        const tasks = generateMockTasks();

        set({
          studyPlan: plan,
          tasks,
          hasExistingPlan: true,
          wizard: { ...initialWizardState },
        });
      },

      resetWizard: () =>
        set({
          wizard: initialWizardState,
        }),

      // Dashboard Actions
      setCurrentDate: (date) =>
        set((state) => ({
          dashboard: {
            ...state.dashboard,
            // For week view, normalize to Monday; for other views keep the date as-is
            currentDate: state.dashboard.view === "week"
              ? startOfWeek(date, { weekStartsOn: 1 })
              : date
          },
        })),

      setView: (view) =>
        set((state) => ({
          dashboard: { ...state.dashboard, view },
        })),

      navigateDate: (direction) =>
        set((state) => {
          const { view, currentDate } = state.dashboard;
          const days = view === "day" ? 1 : view === "week" ? 7 : 30;
          let newDate =
            direction === "next"
              ? addDays(currentDate, days)
              : addDays(currentDate, -days);

          // For week view, ensure we always land on Monday
          if (view === "week") {
            newDate = startOfWeek(newDate, { weekStartsOn: 1 });
          }

          return {
            dashboard: { ...state.dashboard, currentDate: newDate },
          };
        }),

      goToToday: () =>
        set((state) => ({
          dashboard: {
            ...state.dashboard,
            currentDate: startOfWeek(new Date(), { weekStartsOn: 1 })
          },
        })),

      setSearchQuery: (query) =>
        set((state) => ({
          dashboard: { ...state.dashboard, searchQuery: query },
        })),

      setStatusFilter: (status) =>
        set((state) => ({
          dashboard: { ...state.dashboard, statusFilter: status },
        })),

      setTypeFilter: (type) =>
        set((state) => ({
          dashboard: { ...state.dashboard, typeFilter: type },
        })),

      clearFilters: () =>
        set((state) => ({
          dashboard: {
            ...state.dashboard,
            searchQuery: "",
            statusFilter: "all",
            typeFilter: "all",
          },
        })),

      // Task Actions
      selectTask: (taskId) =>
        set((state) => ({
          dashboard: { ...state.dashboard, selectedTaskId: taskId },
        })),

      openTaskModal: (mode, data) =>
        set((state) => ({
          dashboard: {
            ...state.dashboard,
            showTaskModal: true,
            taskModalMode: mode,
            taskFormData: data || {
              type: "questions" as TaskType,
              date: format(state.dashboard.currentDate, "yyyy-MM-dd"),
              mode: "tutor",
              questionCount: 0,
              subjects: [],
              systems: [],
            },
          },
        })),

      closeTaskModal: () =>
        set((state) => ({
          dashboard: {
            ...state.dashboard,
            showTaskModal: false,
            taskFormData: null,
          },
        })),

      openTaskDetailModal: (taskId) =>
        set((state) => ({
          dashboard: {
            ...state.dashboard,
            showTaskDetailModal: true,
            selectedTaskId: taskId,
          },
        })),

      closeTaskDetailModal: () =>
        set((state) => ({
          dashboard: {
            ...state.dashboard,
            showTaskDetailModal: false,
            selectedTaskId: null,
          },
        })),

      setTaskFormData: (data) =>
        set((state) => ({
          dashboard: {
            ...state.dashboard,
            taskFormData: state.dashboard.taskFormData
              ? { ...state.dashboard.taskFormData, ...data }
              : null,
          },
        })),

      createTask: (data) => {
        const newTask: Task = {
          id: `task-${Date.now()}`,
          date: data.date,
          time: data.time || "09:00", // Default to 9 AM if not provided
          type: data.type,
          status: "scheduled",
          title:
            data.title ||
            (data.type === "questions"
              ? "Practice Questions"
              : data.type === "flashcards"
                ? "Flashcard Review"
                : data.type === "focus-time"
                  ? data.topic || "Focus Time"
                  : "Custom Task"),
          estimatedMinutes: data.estimatedMinutes || 60,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          order: get().tasks.filter((t) => t.date === data.date).length + 1,
          metadata:
            data.type === "questions"
              ? {
                  mode: data.mode || "tutor",
                  questionCount: data.questionCount || 40,
                  subjects: data.subjects || [],
                  systems: data.systems || [],
                }
              : data.type === "flashcards"
                ? {
                    cardCount: data.cardCount || 50,
                    subjects: data.subjects || [],
                  }
                : data.type === "focus-time"
                  ? {
                      topic: data.topic || "",
                    }
                  : {
                      description: data.description || "",
                    },
        } as Task;

        set((state) => ({
          tasks: [...state.tasks, newTask],
          dashboard: {
            ...state.dashboard,
            showTaskModal: false,
            taskFormData: null,
          },
        }));
      },

      updateTask: (taskId, updates) =>
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === taskId
              ? ({
                  ...task,
                  ...updates,
                  updatedAt: new Date().toISOString(),
                } as Task)
              : task
          ),
        })),

      deleteTask: (taskId) =>
        set((state) => ({
          tasks: state.tasks.filter((task) => task.id !== taskId),
          dashboard: {
            ...state.dashboard,
            selectedTaskId:
              state.dashboard.selectedTaskId === taskId
                ? null
                : state.dashboard.selectedTaskId,
          },
        })),

      updateTaskStatus: (taskId, status) =>
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === taskId
              ? { ...task, status, updatedAt: new Date().toISOString() }
              : task
          ),
        })),

      rescheduleTask: (taskId, newDate) =>
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === taskId
              ? {
                  ...task,
                  date: newDate,
                  status: "scheduled",
                  updatedAt: new Date().toISOString(),
                }
              : task
          ),
        })),

      markAllOverdueComplete: () =>
        set((state) => {
          const today = format(new Date(), "yyyy-MM-dd");
          return {
            tasks: state.tasks.map((task) => {
              if (
                task.status !== "completed" &&
                task.status !== "skipped" &&
                task.date < today
              ) {
                return {
                  ...task,
                  status: "completed" as TaskStatus,
                  updatedAt: new Date().toISOString(),
                };
              }
              return task;
            }),
            dashboard: {
              ...state.dashboard,
              showOverdueNotification: false,
            },
          };
        }),

      rescheduleOverdue: () =>
        set((state) => {
          const today = format(new Date(), "yyyy-MM-dd");
          let dayOffset = 0;

          const updatedTasks = state.tasks.map((task) => {
            if (
              task.status !== "completed" &&
              task.status !== "skipped" &&
              task.date < today
            ) {
              dayOffset++;
              return {
                ...task,
                date: format(addDays(new Date(), dayOffset), "yyyy-MM-dd"),
                status: "scheduled" as TaskStatus,
                updatedAt: new Date().toISOString(),
              } as Task;
            }
            return task;
          });

          return {
            tasks: updatedTasks,
            dashboard: {
              ...state.dashboard,
              showOverdueNotification: false,
            },
          };
        }),

      checkOverdueTasks: () =>
        set((state) => {
          const today = format(startOfDay(new Date()), "yyyy-MM-dd");

          return {
            tasks: state.tasks.map((task) => {
              // Only mark as overdue if task is scheduled or in-progress and date is in the past
              if (
                (task.status === "scheduled" ||
                  task.status === "in-progress") &&
                task.date < today
              ) {
                return {
                  ...task,
                  status: "overdue" as TaskStatus,
                  updatedAt: new Date().toISOString(),
                };
              }
              return task;
            }),
          };
        }),

      reorderTasks: (date, taskIds) =>
        set((state) => {
          const updatedTasks = state.tasks.map((task) => {
            if (task.date === date) {
              const newOrder = taskIds.indexOf(task.id);
              if (newOrder !== -1) {
                return {
                  ...task,
                  order: newOrder,
                  updatedAt: new Date().toISOString(),
                };
              }
            }
            return task;
          });
          return { tasks: updatedTasks };
        }),

      moveTaskToDate: (taskId, newDate, newOrder) =>
        set((state) => {
          // First update the moved task
          let updatedTasks = state.tasks.map((task) =>
            task.id === taskId
              ? {
                  ...task,
                  date: newDate,
                  order: newOrder,
                  updatedAt: new Date().toISOString(),
                }
              : task
          );

          // Re-order tasks in the target date
          const targetDateTasks = updatedTasks
            .filter((t) => t.date === newDate && t.id !== taskId)
            .sort((a, b) => a.order - b.order);

          // Insert moved task at correct position
          targetDateTasks.splice(
            newOrder,
            0,
            updatedTasks.find((t) => t.id === taskId)!
          );

          // Update orders for all tasks in target date
          updatedTasks = updatedTasks.map((task) => {
            if (task.date === newDate) {
              const idx = targetDateTasks.findIndex((t) => t.id === task.id);
              if (idx !== -1) {
                return { ...task, order: idx };
              }
            }
            return task;
          });

          return { tasks: updatedTasks };
        }),

      // Add a split task directly (for drag-and-drop splitting)
      addSplitTask: (task) =>
        set((state) => ({
          tasks: [...state.tasks, task],
        })),

      // Commit all drag changes at once (updates existing + adds new split tasks)
      commitDragChanges: (updatedTasks, originalTasks) =>
        set((state) => {
          const originalIds = new Set(originalTasks.map((t) => t.id));
          const updatedIds = new Set(updatedTasks.map((t) => t.id));

          // Find new tasks (split tasks)
          const newTasks = updatedTasks.filter((t) => !originalIds.has(t.id));

          // Find changed tasks (compare with originals)
          const changedTasks = updatedTasks.filter((t) => {
            if (!originalIds.has(t.id)) return false;
            const original = originalTasks.find((o) => o.id === t.id);
            if (!original) return false;
            return (
              t.date !== original.date ||
              t.time !== original.time ||
              t.estimatedMinutes !== original.estimatedMinutes
            );
          });

          // Apply changes to current tasks
          let finalTasks = state.tasks.map((task) => {
            const changed = changedTasks.find((c) => c.id === task.id);
            if (changed) {
              return {
                ...task,
                date: changed.date,
                time: changed.time,
                estimatedMinutes: changed.estimatedMinutes,
                updatedAt: new Date().toISOString(),
              };
            }
            return task;
          });

          // Add new split tasks
          finalTasks = [...finalTasks, ...newTasks];

          return { tasks: finalTasks };
        }),

      // Normalize all tasks to start at exact hour boundaries
      normalizeTasksToHours: () =>
        set((state) => {
          const normalizedTasks = state.tasks.map((task) => {
            const timeInMinutes =
              parseInt(task.time.split(":")[0]) * 60 +
              parseInt(task.time.split(":")[1] || "0");
            const roundedMinutes = Math.round(timeInMinutes / 60) * 60;
            const hours = Math.floor(roundedMinutes / 60);
            const normalizedTime = `${String(Math.min(hours, 23)).padStart(2, "0")}:00`;

            if (task.time !== normalizedTime) {
              return {
                ...task,
                time: normalizedTime,
                updatedAt: new Date().toISOString(),
              };
            }
            return task;
          });

          return { tasks: normalizedTasks };
        }),

      // Sidebar Actions
      toggleSidebar: () =>
        set((state) => ({
          sidebarCollapsed: !state.sidebarCollapsed,
        })),

      setActiveSidebarItem: (item) =>
        set({
          activeSidebarItem: item,
        }),

      // Notification Actions
      dismissOverdueNotification: () =>
        set((state) => ({
          dashboard: {
            ...state.dashboard,
            showOverdueNotification: false,
          },
        })),

      showNotification: (message, severity) =>
        set((state) => ({
          dashboard: {
            ...state.dashboard,
            notification: {
              open: true,
              message,
              severity,
            },
          },
        })),

      dismissNotification: () =>
        set((state) => ({
          dashboard: {
            ...state.dashboard,
            notification: {
              ...state.dashboard.notification,
              open: false,
            },
          },
        })),

      // Data Actions
      loadMockData: () => {
        const plan = generateMockStudyPlan();
        const tasks = generateMockTasks();

        set({
          studyPlan: plan,
          tasks,
          hasExistingPlan: true,
        });
      },

      clearPlan: () =>
        set({
          studyPlan: null,
          tasks: [],
          hasExistingPlan: false,
          wizard: initialWizardState,
        }),
    }),
    {
      name: "study-planner-storage",
      version: 2,
      storage: createJSONStorage(() => localStorage),
      migrate: (persistedState: unknown) => {
        const state = persistedState as Record<string, unknown>;
        const tasks = state?.tasks;
        if (Array.isArray(tasks)) {
          state.tasks = tasks.filter(
            (t: unknown) =>
              t && typeof t === "object" && "type" in t && "date" in t && "title" in t
          );
        }
        return state;
      },
      partialize: (state) => ({
        studyPlan: state.studyPlan,
        tasks: state.tasks,
        hasExistingPlan: state.hasExistingPlan,
        sidebarCollapsed: state.sidebarCollapsed,
      }),
    }
  )
);

// ============================================
// Selectors
// ============================================

export const useWizard = () => useStudyPlannerStore((state) => state.wizard);
export const useDashboard = () =>
  useStudyPlannerStore((state) => state.dashboard);
export const useTasks = () => useStudyPlannerStore((state) => state.tasks);
export const useStudyPlan = () =>
  useStudyPlannerStore((state) => state.studyPlan);

export const useOverdueTasks = (): Task[] => {
  const tasks = useStudyPlannerStore((state) => state.tasks);
  const today = format(new Date(), "yyyy-MM-dd");
  return tasks.filter(
    (task) =>
      task.status === "overdue" ||
      (task.status !== "completed" &&
        task.status !== "skipped" &&
        task.date < today)
  );
};

export const useTodaysTasks = (): Task[] => {
  const tasks = useStudyPlannerStore((state) => state.tasks);
  const today = format(new Date(), "yyyy-MM-dd");
  return tasks.filter((task) => task.date === today);
};

export const useTasksForDate = (date: Date | string): Task[] => {
  const tasks = useStudyPlannerStore((state) => state.tasks);
  const dateStr =
    typeof date === "string" ? date : format(date, "yyyy-MM-dd");
  return tasks
    .filter((task) => task.date === dateStr)
    .sort((a, b) => a.order - b.order);
};
