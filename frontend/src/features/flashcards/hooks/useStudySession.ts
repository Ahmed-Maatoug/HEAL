"use client";

import { useState, useCallback, useMemo, useEffect, useRef } from "react";
import type {
  FlashCard,
  StudySessionStats,
  ReviewQuality,
  StudyOrder,
} from "../types";

interface UseStudySessionProps {
  cards: FlashCard[];
  studyOrder: StudyOrder;
  onSubmitReview: (cardId: number, quality: ReviewQuality) => Promise<void>;
  onCompleteSession?: (minQuality: ReviewQuality) => Promise<void>;
}

interface UseStudySessionReturn {
  // Session state
  isActive: boolean;
  sessionCards: FlashCard[];
  currentIndex: number;
  currentCard: FlashCard | null;
  isFlipped: boolean;
  isComplete: boolean;
  stats: StudySessionStats;

  // Actions
  startSession: () => void;
  endSession: () => void;
  flipCard: () => void;
  rateCard: (quality: ReviewQuality) => Promise<void>;
  goToNext: () => void;
  goToPrevious: () => void;
  resetSession: () => void;

  // Computed
  progress: number;
  canGoNext: boolean;
  canGoPrevious: boolean;
  sessionDuration: number;
}

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function useStudySession({
  cards,
  studyOrder,
  onSubmitReview,
  onCompleteSession,
}: UseStudySessionProps): UseStudySessionReturn {
  const [isActive, setIsActive] = useState(false);
  const [sessionCards, setSessionCards] = useState<FlashCard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [stats, setStats] = useState<StudySessionStats>(() => ({
    totalCards: 0,
    reviewedCards: 0,
    againCount: 0,
    hardCount: 0,
    goodCount: 0,
    easyCount: 0,
    startTime: Date.now(),
  }));
  const [reviewedCardIds, setReviewedCardIds] = useState<Set<number>>(
    new Set()
  );

  const currentCard = useMemo(
    () => sessionCards[currentIndex] || null,
    [sessionCards, currentIndex]
  );

  const progress = useMemo(
    () =>
      sessionCards.length > 0
        ? ((currentIndex + 1) / sessionCards.length) * 100
        : 0,
    [currentIndex, sessionCards.length]
  );

  const canGoNext = currentIndex < sessionCards.length - 1;
  const canGoPrevious = currentIndex > 0;
  // sessionDuration is returned as 0 - component should compute from stats.startTime
  const sessionDuration = 0;

  // Track previous study order to detect changes
  const prevStudyOrderRef = useRef(studyOrder);

  // Reorder remaining cards when study order changes mid-session
  useEffect(() => {
    if (!isActive || sessionCards.length === 0) return;
    if (prevStudyOrderRef.current === studyOrder) return;

    prevStudyOrderRef.current = studyOrder;

    // Keep already viewed cards in place, reorder only remaining cards
    const viewedCards = sessionCards.slice(0, currentIndex + 1);
    const remainingCards = sessionCards.slice(currentIndex + 1);

    if (remainingCards.length === 0) return;

    const reorderedRemaining =
      studyOrder === "random"
        ? shuffleArray(remainingCards)
        : [...remainingCards].sort((a, b) => a.sequence - b.sequence);

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSessionCards([...viewedCards, ...reorderedRemaining]);
  }, [studyOrder, isActive, sessionCards, currentIndex]);

  const startSession = useCallback(() => {
    if (cards.length === 0) return;

    const orderedCards =
      studyOrder === "random" ? shuffleArray(cards) : [...cards];

    setSessionCards(orderedCards);
    setCurrentIndex(0);
    setIsFlipped(false);
    setIsComplete(false);
    setReviewedCardIds(new Set());
    setStats({
      totalCards: orderedCards.length,
      reviewedCards: 0,
      againCount: 0,
      hardCount: 0,
      goodCount: 0,
      easyCount: 0,
      startTime: Date.now(),
    });
    setIsActive(true);
  }, [cards, studyOrder]);

  const endSession = useCallback(async () => {
    if (onCompleteSession && stats.reviewedCards > 0) {
      // Calculate minimum quality from this session
      // Backend uses: AGAIN=1, HARD=2, GOT_IT=3
      let minQuality: ReviewQuality = 3;
      if (stats.againCount > 0) minQuality = 1;
      else if (stats.hardCount > 0) minQuality = 2;
      else if (stats.goodCount > 0) minQuality = 3;

      await onCompleteSession(minQuality);
    }
    setIsActive(false);
    setIsComplete(false);
  }, [onCompleteSession, stats]);

  const resetSession = useCallback(() => {
    setIsActive(false);
    setSessionCards([]);
    setCurrentIndex(0);
    setIsFlipped(false);
    setIsComplete(false);
    setReviewedCardIds(new Set());
    setStats({
      totalCards: 0,
      reviewedCards: 0,
      againCount: 0,
      hardCount: 0,
      goodCount: 0,
      easyCount: 0,
      startTime: Date.now(),
    });
  }, []);

  const flipCard = useCallback(() => {
    setIsFlipped((prev) => !prev);
  }, []);

  const rateCard = useCallback(
    async (quality: ReviewQuality) => {
      if (!currentCard) return;

      // Submit the review
      await onSubmitReview(currentCard.id, quality);

      // Update stats if this card hasn't been reviewed yet in this session
      // Backend uses: AGAIN=1, HARD=2, GOT_IT=3
      if (!reviewedCardIds.has(currentCard.id)) {
        setReviewedCardIds((prev) => new Set(prev).add(currentCard.id));
        setStats((prev) => ({
          ...prev,
          reviewedCards: prev.reviewedCards + 1,
          againCount: prev.againCount + (quality === 1 ? 1 : 0),
          hardCount: prev.hardCount + (quality === 2 ? 1 : 0),
          goodCount: prev.goodCount + (quality === 3 ? 1 : 0),
          easyCount: 0, // Not used anymore since we have 3 levels
        }));
      }

      // Move to next card or complete
      if (currentIndex < sessionCards.length - 1) {
        setCurrentIndex((prev) => prev + 1);
        setIsFlipped(false);
      } else {
        setIsComplete(true);
      }
    },
    [
      currentCard,
      currentIndex,
      sessionCards.length,
      onSubmitReview,
      reviewedCardIds,
    ]
  );

  const goToNext = useCallback(() => {
    if (canGoNext) {
      setCurrentIndex((prev) => prev + 1);
      setIsFlipped(false);
    }
  }, [canGoNext]);

  const goToPrevious = useCallback(() => {
    if (canGoPrevious) {
      setCurrentIndex((prev) => prev - 1);
      setIsFlipped(false);
    }
  }, [canGoPrevious]);

  return {
    isActive,
    sessionCards,
    currentIndex,
    currentCard,
    isFlipped,
    isComplete,
    stats,
    startSession,
    endSession,
    flipCard,
    rateCard,
    goToNext,
    goToPrevious,
    resetSession,
    progress,
    canGoNext,
    canGoPrevious,
    sessionDuration,
  };
}
