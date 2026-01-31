// Barrel export for Redux slices
// Note: Some actions have the same name across slices, so we use explicit naming
// to avoid conflicts. Import directly from slice files for specific actions when needed.

export * from "./authSlice";
export * from "./uiSlice";
export * from "./navigationSlice";
export * from "./progressSlice";
export * from "./highlightSlice";
export * from "./settingsSlice";

// Content slice - article caching
export {
  setCurrentArticle as setContentArticle,
  clearCurrentArticle,
  setLoading as setContentLoading,
  setError as setContentError,
  cacheArticle,
  loadArticleFromCache,
  updateSection,
  updateContentBlock,
  selectCurrentArticle,
  selectIsLoading,
  selectContentError,
  selectCachedArticle,
} from "./contentSlice";

// Export bookmark slice with explicit naming to avoid conflict with medicalLibrary's toggleBookmark
export {
  initializeBookmarks,
  addBookmark,
  removeBookmark,
  clearAllBookmarks,
  toggleBookmark as toggleCourseBookmark,
} from "./bookmarkSlice";

// Export medicalLibrary actions with explicit naming
export {
  setCurrentArticle as setMedicalArticle,
  setLoading as setMedicalLoading,
  setError as setMedicalError,
  addHighlight,
  updateHighlight,
  removeHighlight,
  toggleShowHighlights,
  setActiveSection,
  toggleSidebar as toggleMedicalSidebar,
  setSidebarCollapsed,
  toggleNotesPanel,
  setNotesPanelOpen,
  toggleBookmark as toggleMedicalBookmark,
  startReadingSession,
  endReadingSession,
  setFontSize,
  setSearchQuery,
  resetMedicalLibrary,
} from "./medicalLibrarySlice";
