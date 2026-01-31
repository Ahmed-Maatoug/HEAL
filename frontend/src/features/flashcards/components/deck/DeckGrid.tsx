"use client";

import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid2";
import Typography from "@mui/material/Typography";
import CircularProgress from "@mui/material/CircularProgress";
import DeckCard from "./DeckCard";
import { HealGlassCard } from "../common";
import type { Deck } from "../../types";

interface DeckGridProps {
  decks: Deck[];
  isLoading?: boolean;
  userId: number;
  unmasteredThreshold: number;
  emptyMessage?: string;
  onStudy: (deckId: number) => void;
  onEdit?: (deck: Deck) => void;
  onDelete?: (deckId: number) => void;
  onCopy?: (deckId: number) => void;
  isCopying?: boolean;
}

export default function DeckGrid({
  decks,
  isLoading,
  userId,
  unmasteredThreshold,
  emptyMessage = "No decks found",
  onStudy,
  onEdit,
  onDelete,
  onCopy,
  isCopying,
}: DeckGridProps) {
  if (isLoading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          py: 8,
        }}
      >
        <CircularProgress
          sx={{ color: (theme) => theme.palette.heal.primary }}
        />
      </Box>
    );
  }

  if (!decks || decks.length === 0) {
    return (
      <HealGlassCard variant="subtle" sx={{ textAlign: "center", py: 6 }}>
        <Typography
          sx={{
            color: (theme) => theme.palette.heal.textTertiary,
            fontSize: "1.1rem",
          }}
        >
          {emptyMessage}
        </Typography>
      </HealGlassCard>
    );
  }

  return (
    <Grid container spacing={3}>
      {decks.map((deck) => (
        <Grid key={deck.id} size={{ xs: 12, sm: 6, lg: 4 }}>
          <DeckCard
            deck={deck}
            isOwner={deck.ownerStudentId === userId}
            unmasteredThreshold={unmasteredThreshold}
            onStudy={onStudy}
            onEdit={onEdit}
            onDelete={onDelete}
            onCopy={onCopy}
            isCopying={isCopying}
          />
        </Grid>
      ))}
    </Grid>
  );
}
