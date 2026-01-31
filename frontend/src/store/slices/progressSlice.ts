import { createSlice, PayloadAction } from "@reduxjs/toolkit";

// Course-specific progress: { [courseId]: string[] }
interface CourseProgressMap {
  [courseId: string]: string[];
}

interface ProgressState {
  // Legacy flat array for backward compatibility
  readSections: string[];
  // New course-specific progress
  courseProgress: CourseProgressMap;
  // Current active course for context
  currentCourseId: string | null;
  lastVisitedSection: string | null;
  lastVisitedTime: string | null;
}

const PROGRESS_STORAGE_KEY = "course-viewer-progress";

const loadProgressFromStorage = (): ProgressState => {
  if (typeof window === "undefined") {
    return {
      readSections: [],
      courseProgress: {},
      currentCourseId: null,
      lastVisitedSection: null,
      lastVisitedTime: null,
    };
  }
  try {
    const stored = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return {
        readSections: parsed.readSections || [],
        courseProgress: parsed.courseProgress || {},
        currentCourseId: parsed.currentCourseId || null,
        lastVisitedSection: parsed.lastVisitedSection || null,
        lastVisitedTime: parsed.lastVisitedTime || null,
      };
    }
  } catch {
    // Silently fail
  }
  return {
    readSections: [],
    courseProgress: {},
    currentCourseId: null,
    lastVisitedSection: null,
    lastVisitedTime: null,
  };
};

const saveProgressToStorage = (state: ProgressState) => {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Silently fail if localStorage is unavailable
  }
};

const initialState: ProgressState = {
  readSections: [],
  courseProgress: {},
  currentCourseId: null,
  lastVisitedSection: null,
  lastVisitedTime: null,
};

const progressSlice = createSlice({
  name: "progress",
  initialState,
  reducers: {
    initializeProgress: (state) => {
      const stored = loadProgressFromStorage();
      state.readSections = stored.readSections;
      state.courseProgress = stored.courseProgress;
      state.currentCourseId = stored.currentCourseId;
      state.lastVisitedSection = stored.lastVisitedSection;
      state.lastVisitedTime = stored.lastVisitedTime;
    },
    setProgressCourseId: (state, action: PayloadAction<string>) => {
      state.currentCourseId = action.payload;
      saveProgressToStorage(state);
    },
    markSectionAsRead: (state, action: PayloadAction<string | { sectionId: string; courseId: string }>) => {
      const payload = action.payload;
      let sectionId: string;
      let courseId: string | null;

      if (typeof payload === "string") {
        sectionId = payload;
        courseId = state.currentCourseId;
      } else {
        sectionId = payload.sectionId;
        courseId = payload.courseId;
      }

      // Update legacy readSections for backward compatibility
      if (!state.readSections.includes(sectionId)) {
        state.readSections.push(sectionId);
      }

      // Update course-specific progress
      if (courseId) {
        if (!state.courseProgress[courseId]) {
          state.courseProgress[courseId] = [];
        }
        if (!state.courseProgress[courseId].includes(sectionId)) {
          state.courseProgress[courseId].push(sectionId);
        }
      }

      state.lastVisitedSection = sectionId;
      state.lastVisitedTime = new Date().toISOString();
      saveProgressToStorage(state);
    },
    markSectionAsUnread: (state, action: PayloadAction<string | { sectionId: string; courseId: string }>) => {
      const payload = action.payload;
      let sectionId: string;
      let courseId: string | null;

      if (typeof payload === "string") {
        sectionId = payload;
        courseId = state.currentCourseId;
      } else {
        sectionId = payload.sectionId;
        courseId = payload.courseId;
      }

      // Update legacy readSections
      const index = state.readSections.indexOf(sectionId);
      if (index !== -1) {
        state.readSections.splice(index, 1);
      }

      // Update course-specific progress
      if (courseId && state.courseProgress[courseId]) {
        const courseIndex = state.courseProgress[courseId].indexOf(sectionId);
        if (courseIndex !== -1) {
          state.courseProgress[courseId].splice(courseIndex, 1);
        }
      }

      saveProgressToStorage(state);
    },
    markCourseAllSectionsAsRead: (
      state,
      action: PayloadAction<{ courseId: string; sectionIds: string[] }>
    ) => {
      const { courseId, sectionIds } = action.payload;

      // Initialize course progress if not exists
      if (!state.courseProgress[courseId]) {
        state.courseProgress[courseId] = [];
      }

      // Add all sections to course progress
      for (const sectionId of sectionIds) {
        if (!state.courseProgress[courseId].includes(sectionId)) {
          state.courseProgress[courseId].push(sectionId);
        }
        // Also update legacy readSections
        if (!state.readSections.includes(sectionId)) {
          state.readSections.push(sectionId);
        }
      }

      state.lastVisitedTime = new Date().toISOString();
      saveProgressToStorage(state);
    },
    markCourseAllSectionsAsUnread: (
      state,
      action: PayloadAction<{ courseId: string; sectionIds: string[] }>
    ) => {
      const { courseId, sectionIds } = action.payload;

      // Remove from course progress
      if (state.courseProgress[courseId]) {
        state.courseProgress[courseId] = state.courseProgress[courseId].filter(
          (id) => !sectionIds.includes(id)
        );
      }

      // Also remove from legacy readSections
      state.readSections = state.readSections.filter(
        (id) => !sectionIds.includes(id)
      );

      saveProgressToStorage(state);
    },
    resetProgress: (state) => {
      state.readSections = [];
      state.courseProgress = {};
      state.currentCourseId = null;
      state.lastVisitedSection = null;
      state.lastVisitedTime = null;
      saveProgressToStorage(state);
    },
    resetCourseProgress: (state, action: PayloadAction<string>) => {
      const courseId = action.payload;
      if (state.courseProgress[courseId]) {
        // Remove course sections from legacy array
        const courseSections = state.courseProgress[courseId];
        state.readSections = state.readSections.filter(
          (id) => !courseSections.includes(id)
        );
        // Clear course progress
        delete state.courseProgress[courseId];
        saveProgressToStorage(state);
      }
    },
  },
});

export const {
  initializeProgress,
  setProgressCourseId,
  markSectionAsRead,
  markSectionAsUnread,
  markCourseAllSectionsAsRead,
  markCourseAllSectionsAsUnread,
  resetProgress,
  resetCourseProgress,
} = progressSlice.actions;

// Selector to get course-specific read sections
export const selectCourseProgress = (state: { progress: ProgressState }, courseId: string): string[] => {
  return state.progress.courseProgress[courseId] || [];
};

// Selector to check if a course is complete
export const selectIsCourseComplete = (
  state: { progress: ProgressState },
  courseId: string,
  totalSectionIds: string[]
): boolean => {
  const courseProgress = state.progress.courseProgress[courseId] || [];
  return totalSectionIds.length > 0 && totalSectionIds.every((id) => courseProgress.includes(id));
};

export default progressSlice.reducer;
