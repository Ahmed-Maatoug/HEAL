"use client";

import { useState, useEffect, useRef } from "react";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import { Close } from "@mui/icons-material";
import { HealButton, HealInput } from "../common";
import type { Deck } from "../../types";
import { DIFFICULTY_LEVELS } from "../../types";

interface Specialty {
  id: number;
  title: string;
}

interface Module {
  id: number;
  title: string;
}

interface DeckDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: DeckFormData) => void;
  deck?: Deck | null;
  specialties: Specialty[];
  modules: Module[];
  onSpecialtyChange: (specialtyId: number | "") => void;
  isLoading?: boolean;
}

export interface DeckFormData {
  title: string;
  description: string;
  specialtyId: number | "";
  moduleId: number | "";
  difficulty: string;
}

export default function DeckDialog({
  open,
  onClose,
  onSubmit,
  deck,
  specialties,
  modules,
  onSpecialtyChange,
  isLoading,
}: DeckDialogProps) {
  const [formData, setFormData] = useState<DeckFormData>({
    title: "",
    description: "",
    specialtyId: "",
    moduleId: "",
    difficulty: "MEDIUM",
  });

  const isEditing = Boolean(deck);
  const lastDeckIdRef = useRef<number | null>(null);

  useEffect(() => {
    if (deck) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFormData({
        title: deck.title,
        description: deck.description || "",
        specialtyId: deck.specialtyId || "",
        moduleId: deck.moduleId || "",
        difficulty: deck.difficulty || "MEDIUM",
      });
      if (deck.specialtyId && deck.id !== lastDeckIdRef.current) {
        lastDeckIdRef.current = deck.id;
        onSpecialtyChange(deck.specialtyId);
      }
    } else {
      setFormData({
        title: "",
        description: "",
        specialtyId: "",
        moduleId: "",
        difficulty: "MEDIUM",
      });
      lastDeckIdRef.current = null;
    }
  }, [deck, open, onSpecialtyChange]);

  const handleSpecialtyChange = (value: number | "") => {
    setFormData((prev) => ({ ...prev, specialtyId: value, moduleId: "" }));
    onSpecialtyChange(value);
  };

  const handleSubmit = () => {
    if (!formData.title.trim()) return;
    onSubmit(formData);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          bgcolor: (theme) =>
            theme.palette.mode === "dark"
              ? "rgba(13, 61, 45, 0.95)"
              : "rgba(255, 255, 255, 0.98)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          border: "1px solid",
          borderColor: (theme) => theme.palette.heal.border,
          borderRadius: 3,
        },
      }}
      slotProps={{
        backdrop: {
          sx: {
            bgcolor: "rgba(0, 0, 0, 0.6)",
            backdropFilter: "blur(4px)",
          },
        },
      }}
    >
      <DialogTitle
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderBottom: "1px solid",
          borderColor: (theme) => theme.palette.heal.border,
          pb: 2,
        }}
      >
        <Typography
          variant="h6"
          sx={{
            color: (theme) => theme.palette.heal.textPrimary,
            fontWeight: 600,
          }}
        >
          {isEditing ? "Edit Deck" : "Create New Deck"}
        </Typography>
        <IconButton
          onClick={onClose}
          sx={{
            color: (theme) => theme.palette.heal.icon,
            "&:hover": {
              color: (theme) => theme.palette.heal.iconHover,
            },
          }}
        >
          <Close />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ pt: 4, pb: 3 }}>
        <Stack spacing={3.5} sx={{ mt: 1 }}>
          <HealInput
            label="Deck Title"
            value={formData.title}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, title: e.target.value }))
            }
            required
            fullWidth
            placeholder="Enter deck title..."
          />

          <HealInput
            label="Description"
            value={formData.description}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, description: e.target.value }))
            }
            fullWidth
            multiline
            rows={3}
            placeholder="Optional description..."
          />

          <FormControl fullWidth>
            <InputLabel
              sx={{
                color: (theme) => theme.palette.heal.textMuted,
                "&.Mui-focused": {
                  color: (theme) => theme.palette.heal.primary,
                },
                "&.MuiInputLabel-shrink": {
                  bgcolor: (theme) =>
                    theme.palette.mode === "dark"
                      ? "rgba(13, 61, 45, 0.95)"
                      : "rgba(255, 255, 255, 0.98)",
                  px: 1,
                  mx: -0.5,
                },
              }}
            >
              Specialty
            </InputLabel>
            <Select
              value={formData.specialtyId}
              onChange={(e) =>
                handleSpecialtyChange(e.target.value as number | "")
              }
              label="Specialty"
              sx={{
                color: (theme) => theme.palette.heal.textPrimary,
                bgcolor: (theme) =>
                  theme.palette.mode === "dark"
                    ? "rgba(255, 255, 255, 0.1)"
                    : "rgba(255, 255, 255, 0.9)",
                backdropFilter: "blur(10px)",
                borderRadius: 2,
                "& .MuiOutlinedInput-notchedOutline": {
                  borderColor: (theme) =>
                    theme.palette.mode === "dark"
                      ? "rgba(255, 255, 255, 0.1)"
                      : "rgba(15, 157, 122, 0.15)",
                },
                "&:hover .MuiOutlinedInput-notchedOutline": {
                  borderColor: (theme) =>
                    theme.palette.mode === "dark"
                      ? "rgba(255, 255, 255, 0.2)"
                      : "rgba(15, 157, 122, 0.25)",
                },
                "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                  borderColor: (theme) => theme.palette.heal.primary,
                  borderWidth: 2,
                },
                "& .MuiSelect-icon": {
                  color: (theme) => theme.palette.heal.icon,
                },
              }}
              MenuProps={{
                PaperProps: {
                  sx: {
                    bgcolor: (theme) =>
                      theme.palette.mode === "dark"
                        ? "rgba(13, 61, 45, 0.98)"
                        : "rgba(255, 255, 255, 0.98)",
                    backdropFilter: "blur(20px)",
                    border: "1px solid",
                    borderColor: (theme) => theme.palette.heal.border,
                    borderRadius: 2,
                    "& .MuiMenuItem-root": {
                      color: (theme) => theme.palette.heal.textPrimary,
                      "&:hover": {
                        bgcolor: (theme) => theme.palette.heal.primarySubtle,
                      },
                      "&.Mui-selected": {
                        bgcolor: (theme) => theme.palette.heal.primarySubtle,
                        "&:hover": {
                          bgcolor: (theme) => theme.palette.heal.primarySubtle,
                        },
                      },
                    },
                  },
                },
              }}
            >
              <MenuItem value="">None</MenuItem>
              {specialties.map((s) => (
                <MenuItem key={s.id} value={s.id}>
                  {s.title}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {formData.specialtyId && (
            <FormControl fullWidth>
              <InputLabel
                sx={{
                  color: (theme) => theme.palette.heal.textMuted,
                  "&.Mui-focused": {
                    color: (theme) => theme.palette.heal.primary,
                  },
                  "&.MuiInputLabel-shrink": {
                    bgcolor: (theme) =>
                      theme.palette.mode === "dark"
                        ? "rgba(13, 61, 45, 0.95)"
                        : "rgba(255, 255, 255, 0.98)",
                    px: 1,
                    mx: -0.5,
                  },
                }}
              >
                Module
              </InputLabel>
              <Select
                value={formData.moduleId}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    moduleId: e.target.value as number | "",
                  }))
                }
                label="Module"
                sx={{
                  color: (theme) => theme.palette.heal.textPrimary,
                  bgcolor: (theme) =>
                    theme.palette.mode === "dark"
                      ? "rgba(255, 255, 255, 0.1)"
                      : "rgba(255, 255, 255, 0.9)",
                  backdropFilter: "blur(10px)",
                  borderRadius: 2,
                  "& .MuiOutlinedInput-notchedOutline": {
                    borderColor: (theme) =>
                      theme.palette.mode === "dark"
                        ? "rgba(255, 255, 255, 0.1)"
                        : "rgba(15, 157, 122, 0.15)",
                  },
                  "&:hover .MuiOutlinedInput-notchedOutline": {
                    borderColor: (theme) =>
                      theme.palette.mode === "dark"
                        ? "rgba(255, 255, 255, 0.2)"
                        : "rgba(15, 157, 122, 0.25)",
                  },
                  "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                    borderColor: (theme) => theme.palette.heal.primary,
                    borderWidth: 2,
                  },
                  "& .MuiSelect-icon": {
                    color: (theme) => theme.palette.heal.icon,
                  },
                }}
                MenuProps={{
                  PaperProps: {
                    sx: {
                      bgcolor: (theme) =>
                        theme.palette.mode === "dark"
                          ? "rgba(13, 61, 45, 0.98)"
                          : "rgba(255, 255, 255, 0.98)",
                      backdropFilter: "blur(20px)",
                      border: "1px solid",
                      borderColor: (theme) => theme.palette.heal.border,
                      borderRadius: 2,
                      "& .MuiMenuItem-root": {
                        color: (theme) => theme.palette.heal.textPrimary,
                        "&:hover": {
                          bgcolor: (theme) => theme.palette.heal.primarySubtle,
                        },
                        "&.Mui-selected": {
                          bgcolor: (theme) => theme.palette.heal.primarySubtle,
                          "&:hover": {
                            bgcolor: (theme) =>
                              theme.palette.heal.primarySubtle,
                          },
                        },
                      },
                    },
                  },
                }}
              >
                <MenuItem value="">None</MenuItem>
                {modules.map((m) => (
                  <MenuItem key={m.id} value={m.id}>
                    {m.title}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          )}

          <FormControl fullWidth>
            <InputLabel
              sx={{
                color: (theme) => theme.palette.heal.textMuted,
                "&.Mui-focused": {
                  color: (theme) => theme.palette.heal.primary,
                },
                "&.MuiInputLabel-shrink": {
                  bgcolor: (theme) =>
                    theme.palette.mode === "dark"
                      ? "rgba(13, 61, 45, 0.95)"
                      : "rgba(255, 255, 255, 0.98)",
                  px: 1,
                  mx: -0.5,
                },
              }}
            >
              Difficulty
            </InputLabel>
            <Select
              value={formData.difficulty}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, difficulty: e.target.value }))
              }
              label="Difficulty"
              sx={{
                color: (theme) => theme.palette.heal.textPrimary,
                bgcolor: (theme) =>
                  theme.palette.mode === "dark"
                    ? "rgba(255, 255, 255, 0.1)"
                    : "rgba(255, 255, 255, 0.9)",
                backdropFilter: "blur(10px)",
                borderRadius: 2,
                "& .MuiOutlinedInput-notchedOutline": {
                  borderColor: (theme) =>
                    theme.palette.mode === "dark"
                      ? "rgba(255, 255, 255, 0.1)"
                      : "rgba(15, 157, 122, 0.15)",
                },
                "&:hover .MuiOutlinedInput-notchedOutline": {
                  borderColor: (theme) =>
                    theme.palette.mode === "dark"
                      ? "rgba(255, 255, 255, 0.2)"
                      : "rgba(15, 157, 122, 0.25)",
                },
                "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                  borderColor: (theme) => theme.palette.heal.primary,
                  borderWidth: 2,
                },
                "& .MuiSelect-icon": {
                  color: (theme) => theme.palette.heal.icon,
                },
              }}
              MenuProps={{
                PaperProps: {
                  sx: {
                    bgcolor: (theme) =>
                      theme.palette.mode === "dark"
                        ? "rgba(13, 61, 45, 0.98)"
                        : "rgba(255, 255, 255, 0.98)",
                    backdropFilter: "blur(20px)",
                    border: "1px solid",
                    borderColor: (theme) => theme.palette.heal.border,
                    borderRadius: 2,
                    "& .MuiMenuItem-root": {
                      color: (theme) => theme.palette.heal.textPrimary,
                      "&:hover": {
                        bgcolor: (theme) => theme.palette.heal.primarySubtle,
                      },
                      "&.Mui-selected": {
                        bgcolor: (theme) => theme.palette.heal.primarySubtle,
                        "&:hover": {
                          bgcolor: (theme) => theme.palette.heal.primarySubtle,
                        },
                      },
                    },
                  },
                },
              }}
            >
              {DIFFICULTY_LEVELS.map((level) => (
                <MenuItem key={level.value} value={level.value}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <Box
                      sx={{
                        width: 12,
                        height: 12,
                        borderRadius: "50%",
                        bgcolor: level.color,
                      }}
                    />
                    {level.label}
                  </Box>
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Stack>
      </DialogContent>

      <DialogActions
        sx={{
          borderTop: "1px solid",
          borderColor: (theme) => theme.palette.heal.border,
          px: 3,
          py: 2,
        }}
      >
        <HealButton healVariant="ghost" onClick={onClose}>
          Cancel
        </HealButton>
        <HealButton
          healVariant="primary"
          onClick={handleSubmit}
          disabled={!formData.title.trim() || isLoading}
        >
          {isLoading ? "Saving..." : isEditing ? "Save Changes" : "Create Deck"}
        </HealButton>
      </DialogActions>
    </Dialog>
  );
}
