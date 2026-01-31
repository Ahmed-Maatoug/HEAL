/**
 * Flashcard Types
 */

export interface Deck {
  id: number;
  title: string;
  description: string;
  difficulty: string;
  cardCount: number;
  masteredCount: number;
  dueCount: number;
  updatedAt: string;
  specialtyId?: number;
  moduleId?: number;
  specialtyTitle: string;
  moduleTitle: string;
  deckNextReviewAt?: string | null;
  lastSessionMinQuality?: number | null;
  deckAgainHardCount?: number;
  ownerStudentId?: number;
  isPublic?: boolean;
}

export interface FlashCard {
  id: number;
  deckId: number;
  frontContent: string;
  backContent: string;
  hint?: string;
  sequence: number;
  createdAt: string;
  updatedAt: string;
  easeFactor?: number;
  interval?: number;
  repetitions?: number;
  nextReviewAt?: string | null;
  reviewCount?: number;
  correctCount?: number;
  isMastered?: boolean;
}

export interface FlashcardSettings {
  userId: number;
  againIntervalMinutes: number;
  hardIntervalMinutes: number;
  gotItIntervalMinutes: number;
  enableAdaptiveIntervals: boolean;
  masteryThreshold: number;
  unmasteredThreshold: number;
}

export interface StudySessionStats {
  totalCards: number;
  reviewedCards: number;
  againCount: number;
  hardCount: number;
  goodCount: number;
  easyCount: number;
  startTime: number;
}

export interface DeckFilters {
  search: string;
  specialtyId: number | "";
  showMasteredOnly: boolean;
  showUnmasteredOnly: boolean;
  sortBy: "updated" | "newest" | "alphabetical";
}

export type TabValue = "library" | "due" | "mine";

export type StudyOrder = "random" | "sequential";

// Backend uses 1-3: AGAIN=1, HARD=2, GOT_IT=3
export type ReviewQuality = 1 | 2 | 3;

export const DIFFICULTY_LEVELS = [
  { value: "EASY", label: "Easy", color: "#22c55e" },
  { value: "MEDIUM", label: "Medium", color: "#f59e0b" },
  { value: "HARD", label: "Hard", color: "#ef4444" },
] as const;

export const CLASS_LEVELS = [
  { value: "FIRST_YEAR", label: "First Year" },
  { value: "SECOND_YEAR", label: "Second Year" },
  { value: "THIRD_YEAR", label: "Third Year" },
  { value: "FOURTH_YEAR", label: "Fourth Year" },
  { value: "FIFTH_YEAR", label: "Fifth Year" },
  { value: "SIXTH_YEAR", label: "Sixth Year" },
] as const;
