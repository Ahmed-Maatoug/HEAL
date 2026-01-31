"use client";

import { Box, Typography, IconButton } from "@mui/material";
import {
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  CheckCircle as CheckCircleIcon,
  RadioButtonUnchecked as RadioButtonUncheckedIcon,
} from "@mui/icons-material";
import { useAppSelector, useAppDispatch } from "@/store/hooks";
import { toggleSidebar, setActiveSection } from "@/store/slices/medicalLibrarySlice";
import type { ArticleSection, OutlineItem } from "@/features/medical-library/types/article";

/**
 * ArticleSidebar - Left navigation outline with auto-scroll sync
 * Features:
 * - Hierarchical outline (H1/H2/H3)
 * - Active section highlighting
 * - Auto-scroll sync
 * - Collapsible
 * - Progress indicators
 */
export default function ArticleSidebar() {
  const dispatch = useAppDispatch();
  const currentArticle = useAppSelector(
    (state) => state.medicalLibrary.currentArticle
  );
  const activeSection = useAppSelector(
    (state) => state.medicalLibrary.activeSection
  );
  const sidebarCollapsed = useAppSelector(
    (state) => state.medicalLibrary.sidebarCollapsed
  );
  const readSections = useAppSelector((state) => {
    const articleId = state.medicalLibrary.currentArticle?.id;
    return articleId ? state.medicalLibrary.readSections[articleId] || [] : [];
  });

  if (!currentArticle) return null;

  // Build outline items from article sections
  const buildOutline = (sections: ArticleSection[], level: 1 | 2 | 3 = 1): OutlineItem[] => {
    return sections.map((section) => ({
      id: section.id,
      title: section.title,
      level,
      isRead: readSections.includes(section.id),
      children: section.subsections
        ? buildOutline(section.subsections, Math.min(level + 1, 3) as 1 | 2 | 3)
        : undefined,
    }));
  };

  const outlineItems = buildOutline(currentArticle.sections);

  const handleSectionClick = (sectionId: string) => {
    // Scroll to section
    const element = document.getElementById(sectionId);
    if (element) {
      const offset = 100; // Account for sticky toolbar
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });
    }

    // Update active section
    dispatch(setActiveSection(sectionId));
  };

  const renderOutlineItem = (item: OutlineItem) => {
    const isActive = activeSection === item.id;
    const indentPx = (item.level - 1) * 12;

    return (
      <Box key={item.id}>
        <Box
          onClick={() => handleSectionClick(item.id)}
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            py: 1,
            px: 2,
            pl: 2 + indentPx / 8,
            cursor: "pointer",
            borderLeft: isActive ? "3px solid" : "3px solid transparent",
            borderColor: isActive ? "primary.main" : "transparent",
            backgroundColor: isActive
              ? "rgba(0, 102, 204, 0.08)"
              : "transparent",
            transition: "all 150ms ease-out",
            "&:hover": {
              backgroundColor: isActive
                ? "rgba(0, 102, 204, 0.08)"
                : "rgba(0, 0, 0, 0.04)",
            },
          }}
        >
          {/* Progress indicator */}
          <Box
            sx={{
              flexShrink: 0,
              width: 20,
              height: 20,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {item.isRead ? (
              <CheckCircleIcon
                sx={{
                  fontSize: 18,
                  color: "success.main",
                }}
              />
            ) : (
              <RadioButtonUncheckedIcon
                sx={{
                  fontSize: 18,
                  color: "text.tertiary",
                }}
              />
            )}
          </Box>

          {/* Section title */}
          <Typography
            variant="body2"
            sx={{
              fontSize: item.level === 1 ? "16px" : item.level === 2 ? "14px" : "13px",
              fontWeight: item.level === 1 ? 700 : item.level === 2 ? 600 : 400,
              color: isActive ? "primary.main" : "text.primary",
              lineHeight: 1.4,
            }}
          >
            {item.title}
          </Typography>
        </Box>

        {/* Render children recursively */}
        {item.children && item.children.map((child) => renderOutlineItem(child))}
      </Box>
    );
  };

  return (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        position: "relative",
      }}
    >
      {/* Header */}
      <Box
        sx={{
          p: 2,
          borderBottom: "1px solid",
          borderColor: "divider",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: 600, fontSize: "14px" }}>
          Table of Contents
        </Typography>

        <IconButton
          onClick={() => dispatch(toggleSidebar())}
          size="small"
          sx={{
            color: "text.secondary",
            "&:hover": {
              backgroundColor: "rgba(0, 102, 204, 0.08)",
              color: "primary.main",
            },
          }}
        >
          <ChevronLeftIcon fontSize="small" />
        </IconButton>
      </Box>

      {/* Outline */}
      <Box
        sx={{
          flex: 1,
          overflowY: "auto",
          overflowX: "hidden",
          py: 1,
          // Custom scrollbar styling
          "&::-webkit-scrollbar": {
            width: "6px",
          },
          "&::-webkit-scrollbar-track": {
            backgroundColor: "transparent",
          },
          "&::-webkit-scrollbar-thumb": {
            backgroundColor: "rgba(0,0,0,0.2)",
            borderRadius: "3px",
            "&:hover": {
              backgroundColor: "rgba(0,0,0,0.3)",
            },
          },
        }}
      >
        {outlineItems.map((item) => renderOutlineItem(item))}
      </Box>

      {/* Collapsed state toggle button */}
      {sidebarCollapsed && (
        <IconButton
          onClick={() => dispatch(toggleSidebar())}
          sx={{
            position: "fixed",
            left: 8,
            top: "50%",
            transform: "translateY(-50%)",
            zIndex: 1001,
            backgroundColor: "background.paper",
            boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
            "&:hover": {
              backgroundColor: "primary.main",
              color: "white",
            },
          }}
        >
          <ChevronRightIcon />
        </IconButton>
      )}
    </Box>
  );
}
