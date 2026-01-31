import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Article, Highlight, ReadingSession } from "@/features/medical-library/types/article";

/**
 * Medical Library Redux Slice
 * Manages article content, highlights, navigation, and reading preferences
 */

interface MedicalLibraryState {
  // Article
  currentArticle: Article | null;
  isLoading: boolean;
  error: string | null;

  // Highlights & Notes
  highlights: Highlight[];
  showHighlights: boolean;

  // Navigation
  activeSection: string | null;
  sidebarCollapsed: boolean;
  notesPanelOpen: boolean;

  // Reading Progress
  bookmarkedArticles: string[];
  readSections: Record<string, string[]>; // articleId -> sectionIds[]
  readingSessions: ReadingSession[];

  // Preferences
  fontSize: "small" | "medium" | "large";

  // Search
  searchQuery: string;
}

const initialState: MedicalLibraryState = {
  currentArticle: null,
  isLoading: false,
  error: null,

  highlights: [],
  showHighlights: true,

  activeSection: null,
  sidebarCollapsed: false,
  notesPanelOpen: false,

  bookmarkedArticles: [],
  readSections: {},
  readingSessions: [],

  fontSize: "medium",

  searchQuery: "",
};

const medicalLibrarySlice = createSlice({
  name: "medicalLibrary",
  initialState,
  reducers: {
    // Article actions
    setCurrentArticle: (state, action: PayloadAction<Article>) => {
      state.currentArticle = action.payload;
      state.isLoading = false;
      state.error = null;

      // Load highlights from localStorage
      const storedHighlights = localStorage.getItem(
        `medical-library-highlights-${action.payload.id}`
      );
      if (storedHighlights) {
        try {
          state.highlights = JSON.parse(storedHighlights);
        } catch (e) {
          console.error("Failed to parse highlights from localStorage", e);
          state.highlights = [];
        }
      } else {
        state.highlights = [];
      }

      // Load read sections from localStorage
      const storedProgress = localStorage.getItem(
        `medical-library-progress-${action.payload.id}`
      );
      if (storedProgress) {
        try {
          const progress = JSON.parse(storedProgress);
          state.readSections[action.payload.id] = progress.sectionsRead || [];
        } catch (e) {
          console.error("Failed to parse progress from localStorage", e);
        }
      }
    },

    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },

    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
      state.isLoading = false;
    },

    // Highlight actions
    addHighlight: (state, action: PayloadAction<Highlight>) => {
      state.highlights.push(action.payload);

      // Persist to localStorage
      if (state.currentArticle) {
        localStorage.setItem(
          `medical-library-highlights-${state.currentArticle.id}`,
          JSON.stringify(state.highlights)
        );
      }
    },

    updateHighlight: (
      state,
      action: PayloadAction<{ id: string; updates: Partial<Highlight> }>
    ) => {
      const index = state.highlights.findIndex((h) => h.id === action.payload.id);
      if (index !== -1) {
        state.highlights[index] = {
          ...state.highlights[index],
          ...action.payload.updates,
          updatedAt: Date.now(),
        };

        // Persist to localStorage
        if (state.currentArticle) {
          localStorage.setItem(
            `medical-library-highlights-${state.currentArticle.id}`,
            JSON.stringify(state.highlights)
          );
        }
      }
    },

    removeHighlight: (state, action: PayloadAction<string>) => {
      state.highlights = state.highlights.filter((h) => h.id !== action.payload);

      // Persist to localStorage
      if (state.currentArticle) {
        localStorage.setItem(
          `medical-library-highlights-${state.currentArticle.id}`,
          JSON.stringify(state.highlights)
        );
      }
    },

    toggleShowHighlights: (state) => {
      state.showHighlights = !state.showHighlights;
    },

    // Navigation actions
    setActiveSection: (state, action: PayloadAction<string | null>) => {
      state.activeSection = action.payload;

      // Mark section as read
      if (state.currentArticle && action.payload) {
        const articleId = state.currentArticle.id;
        if (!state.readSections[articleId]) {
          state.readSections[articleId] = [];
        }
        if (!state.readSections[articleId].includes(action.payload)) {
          state.readSections[articleId].push(action.payload);

          // Persist to localStorage
          localStorage.setItem(
            `medical-library-progress-${articleId}`,
            JSON.stringify({
              sectionsRead: state.readSections[articleId],
              lastUpdated: Date.now(),
            })
          );
        }
      }
    },

    toggleSidebar: (state) => {
      state.sidebarCollapsed = !state.sidebarCollapsed;
    },

    setSidebarCollapsed: (state, action: PayloadAction<boolean>) => {
      state.sidebarCollapsed = action.payload;
    },

    toggleNotesPanel: (state) => {
      state.notesPanelOpen = !state.notesPanelOpen;
    },

    setNotesPanelOpen: (state, action: PayloadAction<boolean>) => {
      state.notesPanelOpen = action.payload;
    },

    // Bookmark actions
    toggleBookmark: (state, action: PayloadAction<string>) => {
      const index = state.bookmarkedArticles.indexOf(action.payload);
      if (index === -1) {
        state.bookmarkedArticles.push(action.payload);
      } else {
        state.bookmarkedArticles.splice(index, 1);
      }

      // Persist to localStorage
      localStorage.setItem(
        "medical-library-bookmarks",
        JSON.stringify(state.bookmarkedArticles)
      );
    },

    // Reading session actions
    startReadingSession: (state, action: PayloadAction<string>) => {
      state.readingSessions.push({
        articleId: action.payload,
        startTime: Date.now(),
        sectionsRead: [],
      });
    },

    endReadingSession: (state) => {
      const lastSession = state.readingSessions[state.readingSessions.length - 1];
      if (lastSession) {
        lastSession.endTime = Date.now();

        // Persist to localStorage
        localStorage.setItem(
          "medical-library-sessions",
          JSON.stringify(state.readingSessions)
        );
      }
    },

    // Preferences
    setFontSize: (state, action: PayloadAction<"small" | "medium" | "large">) => {
      state.fontSize = action.payload;

      // Persist to localStorage
      localStorage.setItem("medical-library-font-size", action.payload);
    },

    // Search
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },

    // Reset state
    resetMedicalLibrary: () => initialState,
  },
});

export const {
  setCurrentArticle,
  setLoading,
  setError,
  addHighlight,
  updateHighlight,
  removeHighlight,
  toggleShowHighlights,
  setActiveSection,
  toggleSidebar,
  setSidebarCollapsed,
  toggleNotesPanel,
  setNotesPanelOpen,
  toggleBookmark,
  startReadingSession,
  endReadingSession,
  setFontSize,
  setSearchQuery,
  resetMedicalLibrary,
} = medicalLibrarySlice.actions;

export default medicalLibrarySlice.reducer;
