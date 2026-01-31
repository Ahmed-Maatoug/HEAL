"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Stack from "@mui/material/Stack";
import CircularProgress from "@mui/material/CircularProgress";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import {
  PlayArrow,
  Delete,
  Add,
  Download,
  CheckCircle,
  Public,
} from "@mui/icons-material";
import Link from "next/link";
import {
  useGetDeckByIdQuery,
  useGetCardsByDeckQuery,
  useCreateCardMutation,
  useUpdateCardMutation,
  useDeleteCardMutation,
  useDeleteDeckMutation,
  useLazyExportToJsonQuery,
  useLazyExportToCsvQuery,
} from "@/features/flashcards/api/flashcardsApi";
import { useAppSelector } from "@/store/hooks";

// HEAL Components
import {
  HealGlassCard,
  HealButton,
  HealStatusChip,
  HealProgressBar,
  CardTable,
  CardDialog,
  ConfirmDialog,
  ExportDialog,
} from "@/features/flashcards/components";
import { AccentBar } from "@/components/common/AccentBar";
import type { CardFormData } from "@/features/flashcards/components/dialogs/CardDialog";
import type { FlashCard } from "@/features/flashcards/types";

export default function DeckDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const deckId = Number(params.id);

  const user = useAppSelector((state) => state.auth.user);
  const userId = user?.id ? parseInt(user.id) : undefined;

  // Queries
  const { data: deckData, isLoading: isLoadingDeck } = useGetDeckByIdQuery(
    { id: deckId, userId },
    { skip: !deckId }
  );
  const { data: cardsData, isLoading: isLoadingCards } = useGetCardsByDeckQuery(
    deckId,
    { skip: !deckId }
  );

  // Mutations
  const [createCard, { isLoading: isCreatingCard }] = useCreateCardMutation();
  const [updateCard, { isLoading: isUpdatingCard }] = useUpdateCardMutation();
  const [deleteCard, { isLoading: isDeletingCard }] = useDeleteCardMutation();
  const [deleteDeck, { isLoading: isDeletingDeck }] = useDeleteDeckMutation();
  const [triggerExportJson, { isLoading: isExportingJson }] =
    useLazyExportToJsonQuery();
  const [triggerExportCsv, { isLoading: isExportingCsv }] =
    useLazyExportToCsvQuery();

  // Data
  const deck = deckData;
  const cards = cardsData || [];

  // State
  const [isCardDialogOpen, setIsCardDialogOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<FlashCard | null>(null);
  const [deleteCardId, setDeleteCardId] = useState<number | null>(null);
  const [isDeckDeleteOpen, setIsDeckDeleteOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success" as "success" | "error",
  });

  // Computed
  const isMastered =
    deck && deck.cardCount > 0 && deck.masteredCount === deck.cardCount;
  const progress =
    deck && deck.cardCount > 0
      ? (deck.masteredCount / deck.cardCount) * 100
      : 0;

  // Handlers
  const handleSaveCard = async (data: CardFormData) => {
    try {
      if (editingCard) {
        await updateCard({
          id: editingCard.id,
          frontContent: data.frontContent,
          backContent: data.backContent,
          hint: data.hint || undefined,
        }).unwrap();
        setSnackbar({
          open: true,
          message: "Card updated successfully!",
          severity: "success",
        });
      } else {
        await createCard({
          deckId,
          frontContent: data.frontContent,
          backContent: data.backContent,
          hint: data.hint || undefined,
          sequence: cards.length + 1,
        }).unwrap();
        setSnackbar({
          open: true,
          message: "Card created successfully!",
          severity: "success",
        });
      }
      setIsCardDialogOpen(false);
      setEditingCard(null);
    } catch {
      setSnackbar({
        open: true,
        message: "Failed to save card",
        severity: "error",
      });
    }
  };

  const handleDeleteCard = async () => {
    if (!deleteCardId) return;
    try {
      await deleteCard(deleteCardId).unwrap();
      setDeleteCardId(null);
      setSnackbar({
        open: true,
        message: "Card deleted successfully!",
        severity: "success",
      });
    } catch {
      setSnackbar({
        open: true,
        message: "Failed to delete card",
        severity: "error",
      });
    }
  };

  const handleDeleteDeck = async () => {
    try {
      await deleteDeck(deckId).unwrap();
      router.push("/flashcards");
    } catch {
      setSnackbar({
        open: true,
        message: "Failed to delete deck",
        severity: "error",
      });
    }
  };

  const handleExport = async (format: "json" | "csv") => {
    try {
      let data: string;
      let filename: string;
      let mimeType: string;

      if (format === "json") {
        const result = await triggerExportJson(deckId).unwrap();
        data =
          (result as { data?: { jsonData?: string } })?.data?.jsonData || "[]";
        filename = `${deck?.title || "flashcards"}.json`;
        mimeType = "application/json";
      } else {
        const result = await triggerExportCsv(deckId).unwrap();
        data = (result as { data?: { csvData?: string } })?.data?.csvData || "";
        filename = `${deck?.title || "flashcards"}.csv`;
        mimeType = "text/csv";
      }

      // Download file
      const blob = new Blob([data], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setIsExportOpen(false);
      setSnackbar({
        open: true,
        message: "Cards exported successfully!",
        severity: "success",
      });
    } catch {
      setSnackbar({
        open: true,
        message: "Failed to export cards",
        severity: "error",
      });
    }
  };

  // Loading state
  if (isLoadingDeck || isLoadingCards) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          background: (theme) => theme.palette.heal.bgGradient,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <CircularProgress
          sx={{ color: (theme) => theme.palette.heal.primary }}
        />
      </Box>
    );
  }

  // Not found state
  if (!deck) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          background: (theme) => theme.palette.heal.bgGradient,
          p: { xs: 2, sm: 3, md: 4 },
        }}
      >
        <Box sx={{ mb: 3 }}>
          <Box sx={{ display: "flex", alignItems: "baseline", gap: 1 }}>
            <Box>
              <Typography
                component={Link}
                href="/flashcards"
                variant="h4"
                fontWeight={700}
                sx={{
                  textDecoration: "none",
                  color: (theme) => theme.palette.heal.textPrimary,
                  "&:hover": { opacity: 0.8 },
                }}
              >
                Flashcards
              </Typography>
              <AccentBar mt={1} mb={0} maxWidth={130} />
            </Box>
          </Box>
        </Box>
        <HealGlassCard sx={{ textAlign: "center", py: 6 }}>
          <Typography
            variant="h5"
            sx={{ color: (theme) => theme.palette.heal.textPrimary, mb: 2 }}
          >
            Deck not found
          </Typography>
          <HealButton
            healVariant="secondary"
            component={Link}
            href="/flashcards"
          >
            Go to Flashcards
          </HealButton>
        </HealGlassCard>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background: (theme) => theme.palette.heal.bgGradient,
        p: { xs: 2, sm: 3, md: 4 },
      }}
    >
      {/* Header Navigation */}
      <Box sx={{ mb: 3 }}>
        <Box sx={{ display: "flex", alignItems: "baseline", gap: 1 }}>
          <Box>
            <Typography
              component={Link}
              href="/flashcards"
              variant="h4"
              fontWeight={700}
              sx={{
                textDecoration: "none",
                color: (theme) => theme.palette.heal.textPrimary,
                "&:hover": { opacity: 0.8 },
              }}
            >
              Flashcards
            </Typography>
            <AccentBar mt={1} mb={0} maxWidth={130} />
          </Box>
          <Typography
            variant="h4"
            fontWeight={400}
            sx={{ color: (theme) => theme.palette.heal.textSecondary }}
          >
            / {deck.title}
          </Typography>
        </Box>
      </Box>

      {/* Header Card */}
      <HealGlassCard sx={{ mb: 3 }}>
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            justifyContent: "space-between",
            gap: 3,
          }}
        >
          {/* Deck Info */}
          <Box sx={{ flex: 1 }}>
            <Stack
              direction="row"
              spacing={1}
              alignItems="center"
              sx={{ mb: 1 }}
            >
              <Typography
                variant="h4"
                sx={{
                  color: (theme) => theme.palette.heal.textPrimary,
                  fontWeight: 700,
                }}
              >
                {deck.title}
              </Typography>
              {isMastered && (
                <HealStatusChip
                  status="mastered"
                  label="Mastered"
                  icon={<CheckCircle sx={{ fontSize: "0.9rem !important" }} />}
                />
              )}
              {deck.isPublic && (
                <HealStatusChip
                  status="new"
                  label="Public"
                  icon={<Public sx={{ fontSize: "0.9rem !important" }} />}
                />
              )}
            </Stack>

            <Typography
              sx={{
                color: (theme) => theme.palette.heal.textTertiary,
                mb: 2,
              }}
            >
              {deck.description || "No description provided."}
            </Typography>

            {/* Tags */}
            <Stack
              direction="row"
              spacing={1}
              flexWrap="wrap"
              useFlexGap
              sx={{ mb: 2 }}
            >
              {deck.specialtyTitle && (
                <Box
                  sx={{
                    px: 1.5,
                    py: 0.5,
                    borderRadius: 2,
                    bgcolor: (theme) => theme.palette.heal.primarySubtle,
                    color: (theme) => theme.palette.heal.primary,
                    fontSize: "0.8rem",
                    fontWeight: 500,
                  }}
                >
                  {deck.specialtyTitle}
                </Box>
              )}
              {deck.moduleTitle && (
                <Box
                  sx={{
                    px: 1.5,
                    py: 0.5,
                    borderRadius: 2,
                    bgcolor: (theme) => theme.palette.heal.surfaceSubtle,
                    color: (theme) => theme.palette.heal.textSecondary,
                    fontSize: "0.8rem",
                    fontWeight: 500,
                  }}
                >
                  {deck.moduleTitle}
                </Box>
              )}
              <Box
                sx={{
                  px: 1.5,
                  py: 0.5,
                  borderRadius: 2,
                  bgcolor:
                    deck.difficulty === "EASY"
                      ? "rgba(34, 197, 94, 0.15)"
                      : deck.difficulty === "HARD"
                        ? "rgba(239, 68, 68, 0.15)"
                        : "rgba(245, 158, 11, 0.15)",
                  color:
                    deck.difficulty === "EASY"
                      ? "#22c55e"
                      : deck.difficulty === "HARD"
                        ? "#ef4444"
                        : "#f59e0b",
                  fontSize: "0.8rem",
                  fontWeight: 600,
                }}
              >
                {deck.difficulty}
              </Box>
            </Stack>

            {/* Progress */}
            <Box sx={{ maxWidth: 300 }}>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  mb: 0.5,
                }}
              >
                <Typography
                  variant="caption"
                  sx={{ color: (theme) => theme.palette.heal.textTertiary }}
                >
                  {cards.length} cards · {deck.masteredCount} mastered
                </Typography>
                <Typography
                  variant="caption"
                  sx={{
                    color: (theme) => theme.palette.heal.primary,
                    fontWeight: 600,
                  }}
                >
                  {Math.round(progress)}%
                </Typography>
              </Box>
              <HealProgressBar value={progress} size="small" />
            </Box>
          </Box>

          {/* Actions */}
          <Stack
            direction={{ xs: "row", md: "column" }}
            spacing={1}
            sx={{ flexShrink: 0 }}
          >
            <HealButton
              healVariant="primary"
              startIcon={<PlayArrow />}
              onClick={() => router.push(`/flashcards?study=${deckId}`)}
              disabled={cards.length === 0}
            >
              Study Deck
            </HealButton>
            <HealButton
              healVariant="danger"
              startIcon={<Delete />}
              onClick={() => setIsDeckDeleteOpen(true)}
            >
              Delete Deck
            </HealButton>
          </Stack>
        </Box>
      </HealGlassCard>

      {/* Action Bar */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "flex-end",
          gap: 1,
          mb: 3,
        }}
      >
        <HealButton
          healVariant="secondary"
          startIcon={<Download />}
          onClick={() => setIsExportOpen(true)}
          disabled={cards.length === 0}
        >
          Export
        </HealButton>
        <HealButton
          healVariant="primary"
          startIcon={<Add />}
          onClick={() => {
            setEditingCard(null);
            setIsCardDialogOpen(true);
          }}
        >
          Add Card
        </HealButton>
      </Box>

      {/* Cards Table */}
      <CardTable
        cards={cards}
        onAdd={() => {
          setEditingCard(null);
          setIsCardDialogOpen(true);
        }}
        onEdit={(card) => {
          setEditingCard(card);
          setIsCardDialogOpen(true);
        }}
        onDelete={setDeleteCardId}
      />

      {/* Card Dialog */}
      <CardDialog
        open={isCardDialogOpen}
        onClose={() => {
          setIsCardDialogOpen(false);
          setEditingCard(null);
        }}
        onSubmit={handleSaveCard}
        card={editingCard}
        isLoading={isCreatingCard || isUpdatingCard}
      />

      {/* Delete Card Confirmation */}
      <ConfirmDialog
        open={Boolean(deleteCardId)}
        onClose={() => setDeleteCardId(null)}
        onConfirm={handleDeleteCard}
        title="Delete Card"
        message="Are you sure you want to delete this flashcard? This action cannot be undone."
        confirmText="Delete"
        variant="danger"
        isLoading={isDeletingCard}
      />

      {/* Delete Deck Confirmation */}
      <ConfirmDialog
        open={isDeckDeleteOpen}
        onClose={() => setIsDeckDeleteOpen(false)}
        onConfirm={handleDeleteDeck}
        title="Delete Deck"
        message={`This will permanently delete "${deck.title}" and all ${cards.length} cards. This action cannot be undone.`}
        confirmText="Delete Deck"
        variant="danger"
        isLoading={isDeletingDeck}
      />

      {/* Export Dialog */}
      <ExportDialog
        open={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        onExport={handleExport}
        cardCount={cards.length}
        isLoading={isExportingJson || isExportingCsv}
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
