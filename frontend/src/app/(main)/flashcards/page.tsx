"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import { Lightbulb } from "@mui/icons-material";
import { PageTitle } from "@/components/common";
import {
  useGetDecksQuery,
  useSubmitReviewMutation,
  useCreateDeckMutation,
  useUpdateDeckMutation,
  useDeleteDeckMutation,
  useGetCardsByDeckQuery,
  useGetFlashcardSettingsQuery,
  useGetReadyDecksQuery,
  useCopyDeckMutation,
  useCompleteStudySessionMutation,
} from "@/features/flashcards/api/flashcardsApi";
import {
  useGetSpecialtiesQuery,
  useGetModulesBySpecialtyQuery,
} from "@/api/contentApi";
import { useAppSelector } from "@/store/hooks";

// HEAL Components
import {
  DeckGrid,
  FilterBar,
  StatsCards,
  FlipCard,
  StudyControls,
  StudyHeader,
  SessionSummary,
  DeckDialog,
  ConfirmDialog,
} from "@/features/flashcards/components";
import type { DeckFormData } from "@/features/flashcards/components/dialogs/DeckDialog";

// Hooks
import {
  useStudySession,
  useKeyboardShortcuts,
  useDeckFilters,
} from "@/features/flashcards/hooks";

// Types
import type { Deck } from "@/features/flashcards/types";

// Helper functions
function formatMinutesToReadable(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  if (minutes < 1440) return `${Math.round(minutes / 60)}h`;
  return `${Math.round(minutes / 1440)}d`;
}

function formatSessionDuration(startTime: number): string {
  const durationMs = Date.now() - startTime;
  const seconds = Math.floor(durationMs / 1000);
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ${seconds % 60}s`;
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

export default function FlashcardsPage() {
  const searchParams = useSearchParams();

  // User

  const user = useAppSelector((state) => state.auth.user);
  const userId = typeof user?.studentId === "number" ? user.studentId : 1;

  // Snackbar state
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "info" as "success" | "error" | "info" | "warning",
  });

  // Dialog state
  const [isCreateDeckOpen, setIsCreateDeckOpen] = useState(false);
  const [editingDeck, setEditingDeck] = useState<Deck | null>(null);
  const [deleteDeckId, setDeleteDeckId] = useState<number | null>(null);
  const [selectedSpecialtyForForm, setSelectedSpecialtyForForm] = useState<
    number | ""
  >("");

  // Study mode state
  const [studyDeckId, setStudyDeckId] = useState<number | undefined>();
  const [isEnlargedView, setIsEnlargedView] = useState(false);

  // Toggle enlarged card view (focus mode)
  const toggleEnlargedView = useCallback(() => {
    setIsEnlargedView((prev) => !prev);
  }, []);

  // API queries
  const { data: decksData, isLoading: isLoadingDecks } = useGetDecksQuery({
    page: 1,
    limit: 100,
    userId,
  });
  const { data: readyDecksData } = useGetReadyDecksQuery(undefined);
  const { data: specialtiesData } = useGetSpecialtiesQuery();
  const { data: modulesData } = useGetModulesBySpecialtyQuery(
    selectedSpecialtyForForm as number,
    { skip: !selectedSpecialtyForForm }
  );
  const { data: settingsData } = useGetFlashcardSettingsQuery(userId, {
    skip: !userId,
  });
  const { data: cardsData } = useGetCardsByDeckQuery(studyDeckId!, {
    skip: !studyDeckId,
  });

  // API mutations
  const [createDeck, { isLoading: isCreating }] = useCreateDeckMutation();
  const [updateDeck, { isLoading: isUpdating }] = useUpdateDeckMutation();
  const [deleteDeck, { isLoading: isDeleting }] = useDeleteDeckMutation();
  const [copyDeck, { isLoading: isCopying }] = useCopyDeckMutation();
  const [submitReview] = useSubmitReviewMutation();
  const [completeStudySession] = useCompleteStudySessionMutation();

  // Bookmark state (Add to Redo)
  const [bookmarkedCards, setBookmarkedCards] = useState<Set<number>>(
    new Set()
  );

  // Data - now automatically typed by RTK Query hooks
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const decks = decksData || [];
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const readyDecks = readyDecksData || [];
  const specialties = specialtiesData || [];
  const modules = modulesData || [];

  // Filter cards to ensure they belong to the current study deck
  // This prevents stale data from appearing when switching decks quickly
  const cards = useMemo(() => {
    if (!studyDeckId || !cardsData) return [];
    return cardsData.filter((card) => card.deckId === studyDeckId);
  }, [cardsData, studyDeckId]);

  const settings = settingsData || {
    againIntervalMinutes: 30,
    hardIntervalMinutes: 1440,
    gotItIntervalMinutes: 5760,
    unmasteredThreshold: 3,
  };

  // Combine decks for filtering
  const allDecks = useMemo(() => {
    const deckMap = new Map<number, Deck>();
    decks.forEach((d) => deckMap.set(d.id, d));
    readyDecks.forEach((d) => {
      if (!deckMap.has(d.id)) deckMap.set(d.id, d);
    });
    return Array.from(deckMap.values());
  }, [decks, readyDecks]);

  // Filter hook
  const {
    activeTab,
    filters,
    studyOrder,
    setActiveTab,
    updateFilters,
    setStudyOrder,
    filteredDecks,
    totalCount,
    dueCount,
    myCount,
  } = useDeckFilters({
    decks: allDecks,
    userId,
    unmasteredThreshold: settings.unmasteredThreshold,
    initialTab: "library",
  });

  // Selected deck for study
  const selectedDeck = useMemo(
    () => allDecks.find((d) => d.id === studyDeckId),
    [allDecks, studyDeckId]
  );

  // Study session hook
  const {
    isActive: isStudying,
    currentCard,
    isFlipped,
    isComplete,
    stats,
    currentIndex,
    sessionCards,
    startSession,
    endSession,
    flipCard,
    rateCard,
    goToNext,
    goToPrevious,
    canGoNext,
    canGoPrevious,
    resetSession,
  } = useStudySession({
    cards,
    studyOrder,
    onSubmitReview: async (cardId, quality) => {
      await submitReview({ userId, cardId, quality }).unwrap();

      // Show feedback - Backend uses: AGAIN=1, HARD=2, GOT_IT=3
      const qualityConfig: Record<
        number,
        {
          label: string;
          interval: number;
          severity: "error" | "warning" | "success";
        }
      > = {
        1: {
          label: "Again",
          interval: settings.againIntervalMinutes,
          severity: "error",
        },
        2: {
          label: "Hard",
          interval: settings.hardIntervalMinutes,
          severity: "warning",
        },
        3: {
          label: "Got It",
          interval: settings.gotItIntervalMinutes,
          severity: "success",
        },
      };

      const config = qualityConfig[quality];
      if (config) {
        setSnackbar({
          open: true,
          message: `${config.label} - Next review in ${formatMinutesToReadable(config.interval)}`,
          severity: config.severity,
        });
      }
    },
    onCompleteSession: async (minQuality) => {
      if (studyDeckId) {
        await completeStudySession({
          deckId: studyDeckId,
          userId,
          minQuality,
        }).unwrap();
      }
    },
  });

  const toggleBookmark = useCallback(() => {
    if (!currentCard) return;
    setBookmarkedCards((prev) => {
      const next = new Set(prev);
      if (next.has(currentCard.id)) {
        next.delete(currentCard.id);
        setSnackbar({
          open: true,
          message: "Removed from Redo list",
          severity: "info",
        });
      } else {
        next.add(currentCard.id);
        setSnackbar({
          open: true,
          message: "Added to Redo list",
          severity: "success",
        });
      }
      return next;
    });
  }, [currentCard]);

  // Keyboard shortcuts
  useKeyboardShortcuts({
    isActive: isStudying,
    isFlipped,
    onFlip: flipCard,
    onRate: (quality) => rateCard(quality),
    onNext: goToNext,
    onPrevious: goToPrevious,
    onEscape: () => {
      resetSession();
      setStudyDeckId(undefined);
      setIsEnlargedView(false);
    },
    canGoNext,
    canGoPrevious,
  });

  // Start study from URL param
  useEffect(() => {
    const studyParam = searchParams.get("study");
    if (studyParam && !isStudying) {
      setStudyDeckId(Number(studyParam));
    }
  }, [searchParams, isStudying]);

  // Start session when cards are loaded
  useEffect(() => {
    if (studyDeckId && cards.length > 0 && !isStudying && !isComplete) {
      startSession();
    }
  }, [studyDeckId, cards.length, isStudying, isComplete, startSession]);

  // Handlers
  const handleStudy = useCallback(
    (deckId: number) => {
      resetSession();
      setStudyDeckId(deckId);
    },
    [resetSession]
  );

  const handleExitStudy = useCallback(() => {
    resetSession();
    endSession();
    setStudyDeckId(undefined);
    setIsEnlargedView(false);
  }, [endSession, resetSession]);

  const handleCreateDeck = async (data: DeckFormData) => {
    try {
      await createDeck({
        ownerStudentId: userId,
        title: data.title,
        description: data.description,
        specialtyId: data.specialtyId ? Number(data.specialtyId) : undefined,
        moduleId: data.moduleId ? Number(data.moduleId) : undefined,
        difficulty: data.difficulty,
      }).unwrap();

      setIsCreateDeckOpen(false);
      setSnackbar({
        open: true,
        message: "Deck created successfully!",
        severity: "success",
      });
    } catch {
      setSnackbar({
        open: true,
        message: "Failed to create deck",
        severity: "error",
      });
    }
  };

  const handleUpdateDeck = async (data: DeckFormData) => {
    if (!editingDeck) return;

    try {
      await updateDeck({
        id: editingDeck.id,
        title: data.title,
        description: data.description,
        specialtyId: data.specialtyId ? Number(data.specialtyId) : undefined,
        moduleId: data.moduleId ? Number(data.moduleId) : undefined,
        difficulty: data.difficulty,
      }).unwrap();

      setEditingDeck(null);
      setSnackbar({
        open: true,
        message: "Deck updated successfully!",
        severity: "success",
      });
    } catch {
      setSnackbar({
        open: true,
        message: "Failed to update deck",
        severity: "error",
      });
    }
  };

  const handleDeleteDeck = async () => {
    if (!deleteDeckId) return;

    try {
      await deleteDeck(deleteDeckId).unwrap();
      setDeleteDeckId(null);
      setSnackbar({
        open: true,
        message: "Deck deleted successfully!",
        severity: "success",
      });
    } catch {
      setSnackbar({
        open: true,
        message: "Failed to delete deck",
        severity: "error",
      });
    }
  };

  const handleCopyDeck = async (deckId: number) => {
    try {
      await copyDeck({ deckId, newOwnerId: userId }).unwrap();
      setSnackbar({
        open: true,
        message: "Deck copied to your collection!",
        severity: "success",
      });
    } catch {
      setSnackbar({
        open: true,
        message: "Failed to copy deck",
        severity: "error",
      });
    }
  };

  // Stats calculation
  const statsData = useMemo(() => {
    const totalCards = allDecks.reduce((sum, d) => sum + (d.cardCount || 0), 0);
    const masteredCards = allDecks.reduce(
      (sum, d) => sum + (d.masteredCount || 0),
      0
    );
    const dueCards = allDecks.reduce((sum, d) => sum + (d.dueCount || 0), 0);
    return {
      totalDecks: allDecks.length,
      totalCards,
      masteredCards,
      dueCards,
    };
  }, [allDecks]);

  // Study Mode View
  if (isStudying && currentCard && !isComplete) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          background: (theme) => theme.palette.heal.bgGradient,
          p: isEnlargedView ? { xs: 1, sm: 2 } : { xs: 2, sm: 3, md: 4 },
          transition: "padding 0.3s ease",
        }}
      >
        {/* Hide header in enlarged view for more card space */}
        {!isEnlargedView && (
          <StudyHeader
            deckTitle={selectedDeck?.title || "Study Session"}
            currentIndex={currentIndex}
            totalCards={sessionCards.length}
            sessionDuration={formatSessionDuration(stats.startTime)}
            isFullscreen={isEnlargedView}
            studyOrder={studyOrder}
            hint={currentCard?.hint}
            isBookmarked={bookmarkedCards.has(currentCard.id)}
            onClose={handleExitStudy}
            onPrevious={goToPrevious}
            onNext={goToNext}
            onToggleFullscreen={toggleEnlargedView}
            onToggleOrder={() =>
              setStudyOrder(studyOrder === "random" ? "sequential" : "random")
            }
            onToggleBookmark={toggleBookmark}
            canGoPrevious={canGoPrevious}
            canGoNext={canGoNext}
          />
        )}

        {/* Enlarged view: minimal header with hint and close button */}
        {isEnlargedView && (
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              mb: 2,
              px: 2,
            }}
          >
            <Typography
              variant="body2"
              sx={{ color: (theme) => theme.palette.heal.textMuted }}
            >
              {currentIndex + 1} / {sessionCards.length}
            </Typography>
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
              {currentCard?.hint && (
                <Tooltip
                  title={
                    <Box sx={{ p: 0.5 }}>
                      <Typography
                        variant="caption"
                        sx={{ fontWeight: 600, color: "#f59e0b" }}
                      >
                        Hint
                      </Typography>
                      <Typography variant="body2" sx={{ mt: 0.5 }}>
                        {currentCard.hint}
                      </Typography>
                    </Box>
                  }
                  arrow
                  placement="bottom"
                  slotProps={{
                    tooltip: {
                      sx: {
                        bgcolor: (theme) =>
                          theme.palette.mode === "dark"
                            ? "rgba(13, 61, 45, 0.98)"
                            : "rgba(255, 255, 255, 0.98)",
                        color: (theme) => theme.palette.heal.textPrimary,
                        border: "1px solid",
                        borderColor: "#f59e0b",
                        backdropFilter: "blur(10px)",
                        maxWidth: 300,
                        p: 1.5,
                      },
                    },
                    arrow: {
                      sx: {
                        color: "#f59e0b",
                      },
                    },
                  }}
                >
                  <IconButton
                    size="small"
                    sx={{
                      color: "#f59e0b",
                      "&:hover": {
                        bgcolor: "rgba(245, 158, 11, 0.15)",
                      },
                    }}
                  >
                    <Lightbulb fontSize="small" />
                  </IconButton>
                </Tooltip>
              )}
              <Typography
                onClick={toggleEnlargedView}
                sx={{
                  color: (theme) => theme.palette.heal.primary,
                  cursor: "pointer",
                  fontSize: "0.875rem",
                  "&:hover": { textDecoration: "underline" },
                }}
              >
                Exit Focus Mode
              </Typography>
            </Box>
          </Box>
        )}

        <Box
          sx={{
            maxWidth: isEnlargedView ? 1100 : { xs: "100%", sm: 800 },
            mx: "auto",
            px: { xs: 1, sm: 0 },
            transition: "max-width 0.3s ease",
          }}
        >
          <FlipCard
            card={currentCard}
            isFlipped={isFlipped}
            onFlip={flipCard}
            showHint
            enlarged={isEnlargedView}
          />

          <StudyControls
            isFlipped={isFlipped}
            onFlip={flipCard}
            onRate={rateCard}
            intervalInfo={{
              again: formatMinutesToReadable(settings.againIntervalMinutes),
              hard: formatMinutesToReadable(settings.hardIntervalMinutes),
              gotIt: formatMinutesToReadable(settings.gotItIntervalMinutes),
            }}
          />
        </Box>

        <Snackbar
          open={snackbar.open}
          autoHideDuration={2000}
          onClose={() => setSnackbar((p) => ({ ...p, open: false }))}
          anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        >
          <Alert severity={snackbar.severity} variant="filled">
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Box>
    );
  }

  // Session Complete View
  if (isComplete) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          background: (theme) => theme.palette.heal.bgGradient,
          p: { xs: 2, sm: 3, md: 4 },
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <SessionSummary
          deckTitle={selectedDeck?.title || "Study Session"}
          stats={stats}
          onContinue={() => {
            startSession();
          }}
          onFinish={handleExitStudy}
        />
      </Box>
    );
  }

  // Main Deck Library View
  return (
    <Box
      sx={{
        minHeight: "100vh",
        background: (theme) => theme.palette.heal.bgGradient,
        p: { xs: 2, sm: 3, md: 4 },
      }}
    >
      {/* Header */}
      <PageTitle
        title="Flashcards"
        description="Master your medical knowledge with spaced repetition"
      />

      {/* Stats */}
      <StatsCards
        totalDecks={statsData.totalDecks}
        totalCards={statsData.totalCards}
        masteredCards={statsData.masteredCards}
        dueCards={statsData.dueCards}
      />

      {/* Filter Bar */}
      <FilterBar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        filters={filters}
        onFiltersChange={updateFilters}
        studyOrder={studyOrder}
        onStudyOrderChange={setStudyOrder}
        specialties={specialties}
        totalCount={totalCount}
        dueCount={dueCount}
        myCount={myCount}
        onCreateDeck={() => setIsCreateDeckOpen(true)}
      />

      {/* Deck Grid */}
      <DeckGrid
        decks={filteredDecks}
        isLoading={isLoadingDecks}
        userId={userId}
        unmasteredThreshold={settings.unmasteredThreshold}
        emptyMessage={
          activeTab === "mine"
            ? "You haven't created any decks yet"
            : activeTab === "due"
              ? "No decks due for review"
              : "No decks found"
        }
        onStudy={handleStudy}
        onEdit={setEditingDeck}
        onDelete={setDeleteDeckId}
        onCopy={handleCopyDeck}
        isCopying={isCopying}
      />

      {/* Create/Edit Deck Dialog */}
      <DeckDialog
        open={isCreateDeckOpen || Boolean(editingDeck)}
        onClose={() => {
          setIsCreateDeckOpen(false);
          setEditingDeck(null);
          setSelectedSpecialtyForForm("");
        }}
        onSubmit={editingDeck ? handleUpdateDeck : handleCreateDeck}
        deck={editingDeck}
        specialties={specialties}
        modules={modules}
        onSpecialtyChange={setSelectedSpecialtyForForm}
        isLoading={isCreating || isUpdating}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(deleteDeckId)}
        onClose={() => setDeleteDeckId(null)}
        onConfirm={handleDeleteDeck}
        title="Delete Deck"
        message="Are you sure you want to delete this deck? This action cannot be undone."
        confirmText="Delete"
        variant="danger"
        isLoading={isDeleting}
      />

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar((p) => ({ ...p, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert severity={snackbar.severity} variant="filled">
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
