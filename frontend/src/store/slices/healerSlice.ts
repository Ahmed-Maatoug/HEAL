import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface HealerPreferences {
  autoExpand: boolean;
  soundEnabled: boolean;
}

export interface HealerState {
  // First-time user experience
  hasSeenIntroduction: boolean;
  shouldTriggerFirstOpen: boolean;

  // Session tracking
  currentSessionId: string | null;

  // User preferences
  preferences: HealerPreferences;
}

const initialState: HealerState = {
  hasSeenIntroduction: false,
  shouldTriggerFirstOpen: false,
  currentSessionId: null,
  preferences: {
    autoExpand: true,
    soundEnabled: true,
  },
};

const healerSlice = createSlice({
  name: "healer",
  initialState,
  reducers: {
    markIntroductionSeen: (state) => {
      state.hasSeenIntroduction = true;
    },
    triggerFirstOpen: (state) => {
      state.shouldTriggerFirstOpen = true;
    },
    clearFirstOpenTrigger: (state) => {
      state.shouldTriggerFirstOpen = false;
    },
    setCurrentSessionId: (state, action: PayloadAction<string | null>) => {
      state.currentSessionId = action.payload;
    },
    updatePreferences: (state, action: PayloadAction<Partial<HealerPreferences>>) => {
      state.preferences = { ...state.preferences, ...action.payload };
    },
    resetHealerState: () => initialState,
  },
});

export const {
  markIntroductionSeen,
  triggerFirstOpen,
  clearFirstOpenTrigger,
  setCurrentSessionId,
  updatePreferences,
  resetHealerState,
} = healerSlice.actions;

export default healerSlice.reducer;
