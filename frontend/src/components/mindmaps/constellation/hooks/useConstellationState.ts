"use client";

import { useState, useCallback } from "react";
import type { ConstellationDay, ConstellationCertification } from "@/api/mindMapApi";

// Navigation state types
export type ConstellationLevel = "DAYS" | "CERTIFICATIONS" | "OBJECTIVES";

export interface ConstellationState {
  level: ConstellationLevel;
  selectedDayId: number | null;
  selectedCertSlug: string | null;
  selectedDay: ConstellationDay | null;
  selectedCert: ConstellationCertification | null;
}

export interface UseConstellationStateResult {
  state: ConstellationState;
  selectDay: (day: ConstellationDay) => void;
  selectCertification: (cert: ConstellationCertification) => void;
  goBack: () => void;
  reset: () => void;
  canGoBack: boolean;
}

const INITIAL_STATE: ConstellationState = {
  level: "DAYS",
  selectedDayId: null,
  selectedCertSlug: null,
  selectedDay: null,
  selectedCert: null,
};

export function useConstellationState(): UseConstellationStateResult {
  const [state, setState] = useState<ConstellationState>(INITIAL_STATE);

  const selectDay = useCallback((day: ConstellationDay) => {
    setState({
      level: "CERTIFICATIONS",
      selectedDayId: day.id,
      selectedCertSlug: null,
      selectedDay: day,
      selectedCert: null,
    });
  }, []);

  const selectCertification = useCallback(
    (cert: ConstellationCertification) => {
      setState((prev) => {
        // Toggle: if clicking the already-selected certification, collapse back to certifications view
        if (prev.selectedCertSlug === cert.slug && prev.level === "OBJECTIVES") {
          return {
            ...prev,
            level: "CERTIFICATIONS",
            selectedCertSlug: null,
            selectedCert: null,
          };
        }
        // Otherwise, expand to show objectives
        return {
          ...prev,
          level: "OBJECTIVES",
          selectedCertSlug: cert.slug,
          selectedCert: cert,
        };
      });
    },
    []
  );

  const goBack = useCallback(() => {
    setState((prev) => {
      switch (prev.level) {
        case "OBJECTIVES":
          return {
            ...prev,
            level: "CERTIFICATIONS",
            selectedCertSlug: null,
            selectedCert: null,
          };
        case "CERTIFICATIONS":
          return INITIAL_STATE;
        default:
          return prev;
      }
    });
  }, []);

  const reset = useCallback(() => {
    setState(INITIAL_STATE);
  }, []);

  const canGoBack = state.level !== "DAYS";

  return {
    state,
    selectDay,
    selectCertification,
    goBack,
    reset,
    canGoBack,
  };
}
