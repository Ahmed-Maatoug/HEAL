"use client";

import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import { Edit, Delete, Add } from "@mui/icons-material";
import { HealGlassCard, HealButton } from "../common";
import type { FlashCard } from "../../types";

interface CardTableProps {
  cards: FlashCard[];
  onAdd: () => void;
  onEdit: (card: FlashCard) => void;
  onDelete: (cardId: number) => void;
}

export default function CardTable({
  cards,
  onAdd,
  onEdit,
  onDelete,
}: CardTableProps) {
  if (cards.length === 0) {
    return (
      <HealGlassCard
        sx={{
          textAlign: "center",
          py: 6,
        }}
      >
        <Typography
          variant="h6"
          sx={{
            color: (theme) => theme.palette.heal.textTertiary,
            mb: 2,
          }}
        >
          No cards in this deck yet
        </Typography>
        <HealButton healVariant="primary" startIcon={<Add />} onClick={onAdd}>
          Create First Card
        </HealButton>
      </HealGlassCard>
    );
  }

  return (
    <HealGlassCard noPadding>
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell
                sx={{
                  color: (theme) => theme.palette.heal.textTertiary,
                  fontWeight: 600,
                  borderBottom: "1px solid",
                  borderColor: (theme) => theme.palette.heal.border,
                  bgcolor: "transparent",
                }}
              >
                Front (Question)
              </TableCell>
              <TableCell
                sx={{
                  color: (theme) => theme.palette.heal.textTertiary,
                  fontWeight: 600,
                  borderBottom: "1px solid",
                  borderColor: (theme) => theme.palette.heal.border,
                  bgcolor: "transparent",
                }}
              >
                Back (Answer)
              </TableCell>
              <TableCell
                width={120}
                sx={{
                  color: (theme) => theme.palette.heal.textTertiary,
                  fontWeight: 600,
                  borderBottom: "1px solid",
                  borderColor: (theme) => theme.palette.heal.border,
                  bgcolor: "transparent",
                }}
              >
                Actions
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {cards.map((card, index) => (
              <TableRow
                key={card.id}
                sx={{
                  "&:hover": {
                    bgcolor: (theme) => theme.palette.heal.surfaceSubtle,
                  },
                  "& td": {
                    borderBottom:
                      index === cards.length - 1 ? "none" : "1px solid",
                    borderColor: (theme) => theme.palette.heal.border,
                  },
                }}
              >
                <TableCell
                  sx={{
                    color: (theme) => theme.palette.heal.textPrimary,
                    maxWidth: 300,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  <Tooltip title={card.frontContent} placement="top-start">
                    <span>{card.frontContent}</span>
                  </Tooltip>
                </TableCell>
                <TableCell
                  sx={{
                    color: (theme) => theme.palette.heal.textSecondary,
                    maxWidth: 300,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  <Tooltip title={card.backContent} placement="top-start">
                    <span>{card.backContent}</span>
                  </Tooltip>
                </TableCell>
                <TableCell>
                  <Box sx={{ display: "flex", gap: 0.5 }}>
                    <Tooltip title="Edit card">
                      <IconButton
                        size="small"
                        onClick={() => onEdit(card)}
                        sx={{
                          color: (theme) => theme.palette.heal.icon,
                          "&:hover": {
                            color: (theme) => theme.palette.heal.iconHover,
                            bgcolor: (theme) => theme.palette.heal.surface,
                          },
                        }}
                      >
                        <Edit fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete card">
                      <IconButton
                        size="small"
                        onClick={() => onDelete(card.id)}
                        sx={{
                          color: (theme) => theme.palette.heal.icon,
                          "&:hover": {
                            color: "#ef4444",
                            bgcolor: "rgba(239, 68, 68, 0.1)",
                          },
                        }}
                      >
                        <Delete fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </HealGlassCard>
  );
}
