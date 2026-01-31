"use client";

import { Box, Breadcrumbs, Typography, IconButton, Tooltip } from "@mui/material";
import {
  Bookmark as BookmarkIcon,
  BookmarkBorder as BookmarkBorderIcon,
  Notes as NotesIcon,
  Share as ShareIcon,
  Print as PrintIcon,
  Highlight as HighlightIcon,
  HighlightOff as HighlightOffIcon,
  TextIncrease as TextIncreaseIcon,
  TextDecrease as TextDecreaseIcon,
} from "@mui/icons-material";
import { useAppSelector, useAppDispatch } from "@/store/hooks";
import {
  toggleBookmark,
  toggleNotesPanel,
  toggleShowHighlights,
  setFontSize,
} from "@/store/slices/medicalLibrarySlice";
import ProgressBar from "./ProgressBar";

/**
 * ArticleToolbar - Top sticky toolbar with controls
 * Features:
 * - Breadcrumb navigation
 * - Font size controls
 * - Highlight toggle
 * - Bookmark, notes, share, print
 * - Scroll progress bar
 */
export default function ArticleToolbar() {
  const dispatch = useAppDispatch();
  const currentArticle = useAppSelector(
    (state) => state.medicalLibrary.currentArticle
  );
  const bookmarkedArticles = useAppSelector(
    (state) => state.medicalLibrary.bookmarkedArticles
  );
  const showHighlights = useAppSelector(
    (state) => state.medicalLibrary.showHighlights
  );
  const fontSize = useAppSelector((state) => state.medicalLibrary.fontSize);

  if (!currentArticle) return null;

  const isBookmarked = bookmarkedArticles.includes(currentArticle.id);

  const handleFontSizeChange = (direction: "increase" | "decrease") => {
    if (direction === "increase") {
      if (fontSize === "small") dispatch(setFontSize("medium"));
      else if (fontSize === "medium") dispatch(setFontSize("large"));
    } else {
      if (fontSize === "large") dispatch(setFontSize("medium"));
      else if (fontSize === "medium") dispatch(setFontSize("small"));
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: currentArticle.title,
        text: currentArticle.subtitle || "",
        url: window.location.href,
      });
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      alert("Link copied to clipboard!");
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <Box sx={{ position: "relative" }}>
      {/* Progress bar at very top */}
      <ProgressBar />

      {/* Main toolbar content */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          px: { xs: 2, md: 3 },
          py: 1.5,
          gap: 2,
        }}
      >
        {/* Left: Breadcrumbs */}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Breadcrumbs
            aria-label="breadcrumb"
            sx={{
              "& .MuiBreadcrumbs-separator": {
                color: "text.tertiary",
              },
            }}
          >
            <Typography
              variant="body2"
              sx={{
                color: "text.secondary",
                fontSize: "13px",
                cursor: "pointer",
                "&:hover": {
                  color: "primary.main",
                },
              }}
            >
              Medical Library
            </Typography>
            <Typography
              variant="body2"
              sx={{
                color: "text.secondary",
                fontSize: "13px",
                cursor: "pointer",
                "&:hover": {
                  color: "primary.main",
                },
              }}
            >
              {currentArticle.category}
            </Typography>
            <Typography
              variant="body2"
              sx={{
                color: "text.primary",
                fontSize: "13px",
                fontWeight: 600,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {currentArticle.title}
            </Typography>
          </Breadcrumbs>
        </Box>

        {/* Right: Controls */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 0.5,
          }}
        >
          {/* Font size decrease */}
          <Tooltip title="Decrease font size">
            <span>
              <IconButton
                onClick={() => handleFontSizeChange("decrease")}
                size="small"
                disabled={fontSize === "small"}
                sx={{
                  color: "text.secondary",
                  "&:hover": {
                    backgroundColor: "rgba(0, 102, 204, 0.08)",
                    color: "primary.main",
                  },
                }}
              >
                <TextDecreaseIcon fontSize="small" />
              </IconButton>
            </span>
          </Tooltip>

          {/* Font size increase */}
          <Tooltip title="Increase font size">
            <span>
              <IconButton
                onClick={() => handleFontSizeChange("increase")}
                size="small"
                disabled={fontSize === "large"}
                sx={{
                  color: "text.secondary",
                  "&:hover": {
                    backgroundColor: "rgba(0, 102, 204, 0.08)",
                    color: "primary.main",
                  },
                }}
              >
                <TextIncreaseIcon fontSize="small" />
              </IconButton>
            </span>
          </Tooltip>

          {/* Divider */}
          <Box
            sx={{
              width: "1px",
              height: "24px",
              backgroundColor: "divider",
              mx: 0.5,
            }}
          />

          {/* Toggle highlights */}
          <Tooltip title={showHighlights ? "Hide highlights" : "Show highlights"}>
            <IconButton
              onClick={() => dispatch(toggleShowHighlights())}
              size="small"
              sx={{
                color: showHighlights ? "primary.main" : "text.secondary",
                "&:hover": {
                  backgroundColor: "rgba(0, 102, 204, 0.08)",
                  color: "primary.main",
                },
              }}
            >
              {showHighlights ? (
                <HighlightIcon fontSize="small" />
              ) : (
                <HighlightOffIcon fontSize="small" />
              )}
            </IconButton>
          </Tooltip>

          {/* Notes panel */}
          <Tooltip title="Toggle notes panel">
            <IconButton
              onClick={() => dispatch(toggleNotesPanel())}
              size="small"
              sx={{
                color: "text.secondary",
                "&:hover": {
                  backgroundColor: "rgba(0, 102, 204, 0.08)",
                  color: "primary.main",
                },
              }}
            >
              <NotesIcon fontSize="small" />
            </IconButton>
          </Tooltip>

          {/* Bookmark */}
          <Tooltip title={isBookmarked ? "Remove bookmark" : "Bookmark article"}>
            <IconButton
              onClick={() => dispatch(toggleBookmark(currentArticle.id))}
              size="small"
              sx={{
                color: isBookmarked ? "primary.main" : "text.secondary",
                "&:hover": {
                  backgroundColor: "rgba(0, 102, 204, 0.08)",
                  color: "primary.main",
                },
              }}
            >
              {isBookmarked ? (
                <BookmarkIcon fontSize="small" />
              ) : (
                <BookmarkBorderIcon fontSize="small" />
              )}
            </IconButton>
          </Tooltip>

          {/* Share */}
          <Tooltip title="Share article">
            <IconButton
              onClick={handleShare}
              size="small"
              sx={{
                color: "text.secondary",
                "&:hover": {
                  backgroundColor: "rgba(0, 102, 204, 0.08)",
                  color: "primary.main",
                },
              }}
            >
              <ShareIcon fontSize="small" />
            </IconButton>
          </Tooltip>

          {/* Print */}
          <Tooltip title="Print article">
            <IconButton
              onClick={handlePrint}
              size="small"
              sx={{
                color: "text.secondary",
                "&:hover": {
                  backgroundColor: "rgba(0, 102, 204, 0.08)",
                  color: "primary.main",
                },
              }}
            >
              <PrintIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>
    </Box>
  );
}
