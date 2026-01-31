"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";

interface FocusModeContextType {
  isFullFocusMode: boolean;
  setIsFullFocusMode: (value: boolean) => void;
}

const FocusModeContext = createContext<FocusModeContextType | undefined>(undefined);

export function FocusModeProvider({ children }: { children: ReactNode }) {
  const [isFullFocusMode, setIsFullFocusMode] = useState(false);

  // Handle ESC key to exit full focus mode
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isFullFocusMode) {
        setIsFullFocusMode(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isFullFocusMode]);

  return (
    <FocusModeContext.Provider value={{ isFullFocusMode, setIsFullFocusMode }}>
      {children}
    </FocusModeContext.Provider>
  );
}

export function useFocusMode() {
  const context = useContext(FocusModeContext);
  if (context === undefined) {
    throw new Error("useFocusMode must be used within a FocusModeProvider");
  }
  return context;
}
