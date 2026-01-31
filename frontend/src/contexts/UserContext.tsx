"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { useAppSelector } from "@/store/hooks";
import { useRealtimeNotifications } from "@/hooks/useRealtimeNotifications";

/**
 * UserContext - Provides user data and focus mode state
 * Uses Redux auth state instead of Supabase
 */

interface UserContextType {
  userId: number | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isFullFocusMode: boolean;
  setIsFullFocusMode: (value: boolean) => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const { user, isBootstrapping } = useAppSelector((state) => state.auth);
  const [isFullFocusMode, setIsFullFocusMode] = useState(false);

  // Parse user ID from string to number if available
  const userId = user?.studentId ? parseInt(user.studentId) : (user?.id ? parseInt(user.id) : null);
  const isAuthenticated = userId !== null;
  const isLoading = isBootstrapping;

  // Initialize realtime notifications (singleton - only creates ONE subscription)
  useRealtimeNotifications(userId);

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
    <UserContext.Provider value={{ userId, isAuthenticated, isLoading, isFullFocusMode, setIsFullFocusMode }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
}

// Export useFocusMode as alias for backward compatibility
export function useFocusMode() {
  const context = useUser();
  return {
    isFullFocusMode: context.isFullFocusMode,
    setIsFullFocusMode: context.setIsFullFocusMode,
  };
}

// Export function to clear user cache on logout (no-op now since we use Redux)
export function clearUserCache() {
  // No-op - Redux handles state clearing on logout
}
