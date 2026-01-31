"use client";

import { useState, useEffect } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import { HelpOutline } from "@mui/icons-material";
import type { FlashCard } from "../../types";

interface FlipCardProps {
  card: FlashCard;
  isFlipped: boolean;
  onFlip: () => void;
  showHint?: boolean;
  enlarged?: boolean;
}

export default function FlipCard({
  card,
  isFlipped,
  onFlip,
  showHint = false,
  enlarged = false,
}: FlipCardProps) {
  const [hintVisible, setHintVisible] = useState(false);

  // Reset hint visibility when card changes
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHintVisible(false);
  }, [card.id]);

  const cardFaceStyles = {
    position: "absolute" as const,
    width: "100%",
    height: "100%",
    backfaceVisibility: "hidden" as const,
    WebkitBackfaceVisibility: "hidden" as const,
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center",
    justifyContent: "center",
    p: 4,
    bgcolor: (theme: { palette: { mode: string } }) =>
      theme.palette.mode === "dark"
        ? "rgba(255, 255, 255, 0.1)"
        : "rgba(255, 255, 255, 0.9)",
    backdropFilter: "blur(20px)",
    WebkitBackdropFilter: "blur(20px)",
    border: "1px solid",
    borderColor: (theme: { palette: { mode: string } }) =>
      theme.palette.mode === "dark"
        ? "rgba(255, 255, 255, 0.1)"
        : "rgba(15, 157, 122, 0.15)",
    borderRadius: 3,
    cursor: "pointer",
    transition: "box-shadow 0.3s ease",
    "&:hover": {
      boxShadow: (theme: { palette: { mode: string } }) =>
        theme.palette.mode === "dark"
          ? "0 0 30px rgba(45, 212, 168, 0.3)"
          : "0 0 30px rgba(15, 157, 122, 0.2)",
    },
  };

  return (
    <Box
      sx={{
        perspective: "1000px",
        width: "100%",
        height: enlarged
          ? { xs: 450, sm: 550, md: 650 }
          : { xs: 300, sm: 350, md: 400 },
        transition: "height 0.3s ease",
      }}
      onClick={onFlip}
    >
      <Box
        sx={{
          position: "relative",
          width: "100%",
          height: "100%",
          transition: "transform 0.6s",
          transformStyle: "preserve-3d",
          transform: isFlipped ? "rotateY(180deg)" : "rotateY(0)",
        }}
      >
        {/* Front Face */}
        <Box sx={cardFaceStyles}>
          <Typography
            variant="overline"
            sx={{
              position: "absolute",
              top: 16,
              left: 16,
              color: (theme) => theme.palette.heal.textMuted,
              letterSpacing: 1,
            }}
          >
            QUESTION
          </Typography>

          <Typography
            variant={enlarged ? "h4" : "h5"}
            sx={{
              color: (theme) => theme.palette.heal.textPrimary,
              textAlign: "center",
              fontWeight: 500,
              lineHeight: 1.6,
              maxHeight: "70%",
              overflow: "auto",
              fontSize: enlarged
                ? { xs: "1.5rem", sm: "1.75rem", md: "2rem" }
                : undefined,
            }}
          >
            {card.frontContent}
          </Typography>

          {/* Hint Button */}
          {card.hint && showHint && (
            <Box sx={{ position: "absolute", bottom: 16, right: 16 }}>
              <IconButton
                onClick={(e) => {
                  e.stopPropagation();
                  setHintVisible(!hintVisible);
                }}
                sx={{
                  color: (theme) => theme.palette.heal.icon,
                  "&:hover": {
                    color: (theme) => theme.palette.heal.primary,
                    bgcolor: (theme) => theme.palette.heal.surface,
                  },
                }}
              >
                <HelpOutline />
              </IconButton>
            </Box>
          )}

          {/* Hint Display */}
          {hintVisible && card.hint && (
            <Box
              sx={{
                position: "absolute",
                bottom: 60,
                left: 16,
                right: 16,
                p: 2,
                bgcolor: (theme) => theme.palette.heal.primarySubtle,
                borderRadius: 2,
                border: "1px solid",
                borderColor: (theme) => theme.palette.heal.primary,
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <Typography
                variant="body2"
                sx={{ color: (theme) => theme.palette.heal.primary }}
              >
                💡 {card.hint}
              </Typography>
            </Box>
          )}

          {/* Click to flip indicator */}
          <Typography
            variant="caption"
            sx={{
              position: "absolute",
              bottom: 16,
              color: (theme) => theme.palette.heal.textMuted,
            }}
          >
            Click or press Space to flip
          </Typography>
        </Box>

        {/* Back Face */}
        <Box
          sx={{
            ...cardFaceStyles,
            transform: "rotateY(180deg)",
            bgcolor: (theme) =>
              theme.palette.mode === "dark"
                ? "rgba(45, 212, 168, 0.1)"
                : "rgba(15, 157, 122, 0.05)",
          }}
        >
          <Typography
            variant="overline"
            sx={{
              position: "absolute",
              top: 16,
              left: 16,
              color: (theme) => theme.palette.heal.primary,
              letterSpacing: 1,
            }}
          >
            ANSWER
          </Typography>

          <Typography
            variant={enlarged ? "h4" : "h5"}
            sx={{
              color: (theme) => theme.palette.heal.textPrimary,
              textAlign: "center",
              fontWeight: 500,
              lineHeight: 1.6,
              maxHeight: "80%",
              overflow: "auto",
              fontSize: enlarged
                ? { xs: "1.5rem", sm: "1.75rem", md: "2rem" }
                : undefined,
            }}
          >
            {card.backContent}
          </Typography>

          {/* Rate indicator */}
          <Typography
            variant="caption"
            sx={{
              position: "absolute",
              bottom: 16,
              color: (theme) => theme.palette.heal.textMuted,
            }}
          >
            Rate your answer below (1-3)
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
