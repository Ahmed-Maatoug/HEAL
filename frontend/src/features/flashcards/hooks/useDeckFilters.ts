"use client";

import { useState, useMemo, useCallback } from "react";
import type { Deck, DeckFilters, TabValue, StudyOrder } from "../types";

interface UseDeckFiltersProps {
  decks: Deck[];
  userId: number;
  unmasteredThreshold: number;
  initialTab?: TabValue;
}

interface UseDeckFiltersReturn {
  // State
  activeTab: TabValue;
  filters: DeckFilters;
  studyOrder: StudyOrder;

  // Actions
  setActiveTab: (tab: TabValue) => void;
  updateFilters: (updates: Partial<DeckFilters>) => void;
  setStudyOrder: (order: StudyOrder) => void;
  resetFilters: () => void;

  // Filtered data
  filteredDecks: Deck[];

  // Counts
  totalCount: number;
  dueCount: number;
  myCount: number;
}

const defaultFilters: DeckFilters = {
  search: "",
  specialtyId: "",
  showMasteredOnly: false,
  showUnmasteredOnly: false,
  sortBy: "updated",
};

export function useDeckFilters({
  decks,
  userId,
  unmasteredThreshold,
  initialTab = "library",
}: UseDeckFiltersProps): UseDeckFiltersReturn {
  const [activeTab, setActiveTab] = useState<TabValue>(initialTab);
  const [filters, setFilters] = useState<DeckFilters>(defaultFilters);
  const [studyOrder, setStudyOrderState] = useState<StudyOrder>(() => {
    if (typeof window !== "undefined") {
      return (
        (localStorage.getItem("flashcardStudyOrder") as StudyOrder) || "random"
      );
    }
    return "random";
  });

  // Persist study order preference
  const setStudyOrder = useCallback((order: StudyOrder) => {
    setStudyOrderState(order);
    if (typeof window !== "undefined") {
      localStorage.setItem("flashcardStudyOrder", order);
    }
  }, []);

  const updateFilters = useCallback((updates: Partial<DeckFilters>) => {
    setFilters((prev) => ({ ...prev, ...updates }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(defaultFilters);
  }, []);

  // Calculate counts
  const counts = useMemo(() => {
    const now = new Date();
    return {
      // Library: only decks NOT owned by the user (admin/AI provided)
      library: decks.filter((d) => d.ownerStudentId !== userId).length,
      due: decks.filter(
        (d) => d.deckNextReviewAt && new Date(d.deckNextReviewAt) <= now
      ).length,
      mine: decks.filter((d) => d.ownerStudentId === userId).length,
    };
  }, [decks, userId]);

  // Filter decks based on active tab and filters
  const filteredDecks = useMemo(() => {
    let result = [...decks];
    const now = new Date();

    // Tab filtering
    switch (activeTab) {
      case "due":
        result = result.filter(
          (d) => d.deckNextReviewAt && new Date(d.deckNextReviewAt) <= now
        );
        break;
      case "mine":
        result = result.filter((d) => d.ownerStudentId === userId);
        break;
      case "library":
      default:
        // Library: only show decks NOT owned by the user (admin/AI provided)
        result = result.filter((d) => d.ownerStudentId !== userId);
        break;
    }

    // Search filter
    if (filters.search.trim()) {
      const searchLower = filters.search.toLowerCase();
      result = result.filter(
        (d) =>
          d.title.toLowerCase().includes(searchLower) ||
          d.description?.toLowerCase().includes(searchLower) ||
          d.specialtyTitle?.toLowerCase().includes(searchLower) ||
          d.moduleTitle?.toLowerCase().includes(searchLower)
      );
    }

    // Specialty filter
    if (filters.specialtyId !== "") {
      result = result.filter((d) => d.specialtyId === filters.specialtyId);
    }

    // Mastered filter
    if (filters.showMasteredOnly) {
      result = result.filter(
        (d) => d.cardCount > 0 && d.masteredCount === d.cardCount
      );
    }

    // Unmastered filter
    if (filters.showUnmasteredOnly) {
      result = result.filter(
        (d) =>
          (d.deckAgainHardCount ?? 0) >= unmasteredThreshold &&
          unmasteredThreshold > 0
      );
    }

    // Sorting
    switch (filters.sortBy) {
      case "alphabetical":
        result.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case "newest":
        result.sort(
          (a, b) =>
            new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
        );
        break;
      case "updated":
      default:
        result.sort(
          (a, b) =>
            new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
        );
        break;
    }

    return result;
  }, [decks, activeTab, filters, userId, unmasteredThreshold]);

  return {
    activeTab,
    filters,
    studyOrder,
    setActiveTab,
    updateFilters,
    setStudyOrder,
    resetFilters,
    filteredDecks,
    totalCount: counts.library,
    dueCount: counts.due,
    myCount: counts.mine,
  };
}
