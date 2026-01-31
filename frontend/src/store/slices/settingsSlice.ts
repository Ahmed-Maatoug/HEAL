import { createSlice, PayloadAction } from "@reduxjs/toolkit";

type ColorTheme = "light" | "dark" | "sepia";
type FontSize = "small" | "medium" | "large";

interface SettingsState {
  fontSize: FontSize;
  colorTheme: ColorTheme;
  showDefinitions: boolean;
  showMediaGallery: boolean;
  addToFlashcardEnabled: boolean;
  addToNotebookEnabled: boolean;
  // Read Aloud settings
  readingSpeed: number;
  readingVoice: string | null;
  // Typography settings
  fontFamily: string;
  lineHeight: number;
  letterSpacing: number;
}

const SETTINGS_STORAGE_KEY = "course-viewer-settings";

const loadSettingsFromStorage = (): Partial<SettingsState> => {
  if (typeof window === "undefined") return {};
  try {
    const stored = localStorage.getItem(SETTINGS_STORAGE_KEY);
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
};

const saveSettingsToStorage = (state: SettingsState) => {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Silently fail
  }
};

const initialState: SettingsState = {
  fontSize: "medium",
  colorTheme: "light",
  showDefinitions: false,
  showMediaGallery: true,
  addToFlashcardEnabled: true,
  addToNotebookEnabled: true,
  readingSpeed: 1.0,
  readingVoice: null,
  fontFamily: "Inter, sans-serif",
  lineHeight: 1.6,
  letterSpacing: 0,
};

const settingsSlice = createSlice({
  name: "settings",
  initialState,
  reducers: {
    initializeSettings: (state) => {
      const stored = loadSettingsFromStorage();
      if (stored.fontSize) state.fontSize = stored.fontSize;
      if (stored.colorTheme) state.colorTheme = stored.colorTheme;
      if (stored.showDefinitions !== undefined) state.showDefinitions = stored.showDefinitions;
      if (stored.showMediaGallery !== undefined) state.showMediaGallery = stored.showMediaGallery;
      if (stored.addToFlashcardEnabled !== undefined) state.addToFlashcardEnabled = stored.addToFlashcardEnabled;
      if (stored.addToNotebookEnabled !== undefined) state.addToNotebookEnabled = stored.addToNotebookEnabled;
      if (stored.readingSpeed !== undefined) state.readingSpeed = stored.readingSpeed;
      if (stored.readingVoice !== undefined) state.readingVoice = stored.readingVoice;
      if (stored.fontFamily !== undefined) state.fontFamily = stored.fontFamily;
      if (stored.lineHeight !== undefined) state.lineHeight = stored.lineHeight;
      if (stored.letterSpacing !== undefined) state.letterSpacing = stored.letterSpacing;
    },
    setFontSize: (state, action: PayloadAction<FontSize>) => {
      state.fontSize = action.payload;
      saveSettingsToStorage(state);
    },
    increaseFontSize: (state) => {
      if (state.fontSize === "small") state.fontSize = "medium";
      else if (state.fontSize === "medium") state.fontSize = "large";
      saveSettingsToStorage(state);
    },
    decreaseFontSize: (state) => {
      if (state.fontSize === "large") state.fontSize = "medium";
      else if (state.fontSize === "medium") state.fontSize = "small";
      saveSettingsToStorage(state);
    },
    setColorTheme: (state, action: PayloadAction<ColorTheme>) => {
      state.colorTheme = action.payload;
      saveSettingsToStorage(state);
    },
    toggleShowDefinitions: (state) => {
      state.showDefinitions = !state.showDefinitions;
      saveSettingsToStorage(state);
    },
    toggleShowMediaGallery: (state) => {
      state.showMediaGallery = !state.showMediaGallery;
      saveSettingsToStorage(state);
    },
    toggleAddToFlashcard: (state) => {
      state.addToFlashcardEnabled = !state.addToFlashcardEnabled;
      saveSettingsToStorage(state);
    },
    toggleAddToNotebook: (state) => {
      state.addToNotebookEnabled = !state.addToNotebookEnabled;
      saveSettingsToStorage(state);
    },
    setReadingSpeed: (state, action: PayloadAction<number>) => {
      state.readingSpeed = action.payload;
      saveSettingsToStorage(state);
    },
    setReadingVoice: (state, action: PayloadAction<string | null>) => {
      state.readingVoice = action.payload;
      saveSettingsToStorage(state);
    },
    setFontFamily: (state, action: PayloadAction<string>) => {
      state.fontFamily = action.payload;
      saveSettingsToStorage(state);
    },
    setLineHeight: (state, action: PayloadAction<number>) => {
      state.lineHeight = action.payload;
      saveSettingsToStorage(state);
    },
    setLetterSpacing: (state, action: PayloadAction<number>) => {
      state.letterSpacing = action.payload;
      saveSettingsToStorage(state);
    },
  },
});

export const {
  initializeSettings,
  setFontSize,
  increaseFontSize,
  decreaseFontSize,
  setColorTheme,
  toggleShowDefinitions,
  toggleShowMediaGallery,
  toggleAddToFlashcard,
  toggleAddToNotebook,
  setReadingSpeed,
  setReadingVoice,
  setFontFamily,
  setLineHeight,
  setLetterSpacing,
} = settingsSlice.actions;

export default settingsSlice.reducer;
