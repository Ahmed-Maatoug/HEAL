"use client";

import { useEffect } from "react";
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Alert,
} from "@mui/material";
import {
  Info as InfoIcon,
  Warning as WarningIcon,
  Note as NoteIcon,
} from "@mui/icons-material";
import { useAppSelector, useAppDispatch } from "@/store/hooks";
import { setActiveSection } from "@/store/slices/medicalLibrarySlice";
import type {
  ArticleSection,
  ContentBlock,
  ParagraphBlock,
  HeadingBlock,
  ListBlock,
  TableBlock,
  NoteBlock,
} from "@/features/medical-library/types/article";

/**
 * ArticleContent - Renders article content with all content types
 * Features:
 * - Multiple content types (headings, paragraphs, lists, tables, notes)
 * - Auto-scroll sync with IntersectionObserver
 * - Highlight rendering support
 */
export default function ArticleContent() {
  const dispatch = useAppDispatch();
  const currentArticle = useAppSelector(
    (state) => state.medicalLibrary.currentArticle
  );
  const fontSize = useAppSelector((state) => state.medicalLibrary.fontSize);

  // IntersectionObserver for auto-scroll sync
  useEffect(() => {
    const observerOptions = {
      root: null,
      rootMargin: "-100px 0px -80% 0px", // Trigger when section is near top
      threshold: 0,
    };

    const observerCallback = (entries: IntersectionObserverEntry[]) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const sectionId = entry.target.id;
          if (sectionId) {
            dispatch(setActiveSection(sectionId));
          }
        }
      });
    };

    const observer = new IntersectionObserver(observerCallback, observerOptions);

    // Observe all section elements
    const sectionElements = document.querySelectorAll("[data-section-id]");
    sectionElements.forEach((element) => observer.observe(element));

    return () => {
      sectionElements.forEach((element) => observer.unobserve(element));
    };
  }, [currentArticle, dispatch]);

  if (!currentArticle) {
    return (
      <Box sx={{ py: 8, textAlign: "center" }}>
        <Typography variant="body1" color="text.secondary">
          No article loaded
        </Typography>
      </Box>
    );
  }

  // Font size mapping
  const fontSizeMap = {
    small: { body: "14px", h1: "28px", h2: "20px", h3: "16px" },
    medium: { body: "16px", h1: "32px", h2: "24px", h3: "18px" },
    large: { body: "18px", h1: "36px", h2: "28px", h3: "20px" },
  };

  const currentFontSize = fontSizeMap[fontSize];

  // Render content block based on type
  const renderContentBlock = (block: ContentBlock) => {
    switch (block.type) {
      case "heading1":
        return (
          <Typography
            key={block.id}
            variant="h1"
            sx={{
              fontSize: currentFontSize.h1,
              fontWeight: 700,
              color: "text.primary",
              mb: 3,
              mt: 4,
            }}
          >
            {(block as HeadingBlock).content}
          </Typography>
        );

      case "heading2":
        return (
          <Typography
            key={block.id}
            variant="h2"
            sx={{
              fontSize: currentFontSize.h2,
              fontWeight: 600,
              color: "text.primary",
              mb: 2,
              mt: 3,
            }}
          >
            {(block as HeadingBlock).content}
          </Typography>
        );

      case "heading3":
        return (
          <Typography
            key={block.id}
            variant="h3"
            sx={{
              fontSize: currentFontSize.h3,
              fontWeight: 600,
              color: "text.primary",
              mb: 1.5,
              mt: 2,
            }}
          >
            {(block as HeadingBlock).content}
          </Typography>
        );

      case "paragraph":
        return (
          <Typography
            key={block.id}
            variant="body1"
            sx={{
              fontSize: currentFontSize.body,
              lineHeight: 1.6,
              color: "text.primary",
              mb: 2,
            }}
          >
            {(block as ParagraphBlock).content}
          </Typography>
        );

      case "list":
        return (
          <Box key={block.id} component="ul" sx={{ mb: 2, pl: 3 }}>
            {(block as ListBlock).items.map((item) => (
              <Box
                key={item.id}
                component="li"
                sx={{
                  fontSize: currentFontSize.body,
                  lineHeight: 1.6,
                  color: "text.primary",
                  mb: 0.5,
                }}
              >
                {item.content}
                {item.children && item.children.length > 0 && (
                  <Box component="ul" sx={{ mt: 0.5, pl: 2 }}>
                    {item.children.map((child) => (
                      <Box
                        key={child.id}
                        component="li"
                        sx={{
                          fontSize: currentFontSize.body,
                          lineHeight: 1.6,
                          color: "text.primary",
                          mb: 0.5,
                        }}
                      >
                        {child.content}
                      </Box>
                    ))}
                  </Box>
                )}
              </Box>
            ))}
          </Box>
        );

      case "numbered-list":
        return (
          <Box key={block.id} component="ol" sx={{ mb: 2, pl: 3 }}>
            {(block as ListBlock).items.map((item) => (
              <Box
                key={item.id}
                component="li"
                sx={{
                  fontSize: currentFontSize.body,
                  lineHeight: 1.6,
                  color: "text.primary",
                  mb: 0.5,
                }}
              >
                {item.content}
              </Box>
            ))}
          </Box>
        );

      case "table":
        const tableBlock = block as TableBlock;
        return (
          <TableContainer
            key={block.id}
            component={Paper}
            sx={{
              mb: 3,
              border: "1px solid",
              borderColor: "divider",
              boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
            }}
          >
            {tableBlock.caption && (
              <Box sx={{ p: 2, borderBottom: "1px solid", borderColor: "divider" }}>
                <Typography
                  variant="caption"
                  sx={{
                    fontWeight: 600,
                    fontSize: "14px",
                    color: "text.secondary",
                  }}
                >
                  {tableBlock.caption}
                </Typography>
              </Box>
            )}
            <Table size="small">
              <TableHead>
                <TableRow sx={{ backgroundColor: "background.paper" }}>
                  {tableBlock.headers.map((header, index) => (
                    <TableCell
                      key={index}
                      sx={{
                        fontWeight: 600,
                        fontSize: "14px",
                        color: "text.primary",
                        borderBottom: "2px solid",
                        borderColor: "divider",
                      }}
                    >
                      {header}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {tableBlock.rows.map((row, rowIndex) => (
                  <TableRow
                    key={rowIndex}
                    sx={{
                      "&:hover": {
                        backgroundColor: "rgba(0, 102, 204, 0.04)",
                      },
                    }}
                  >
                    {row.cells.map((cell, cellIndex) => (
                      <TableCell
                        key={cellIndex}
                        sx={{
                          fontSize: currentFontSize.body,
                          color: "text.primary",
                        }}
                      >
                        {cell.content}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        );

      case "note":
        const noteBlock = block as NoteBlock;
        return (
          <Alert
            key={block.id}
            icon={<NoteIcon />}
            severity="info"
            sx={{ mb: 2 }}
          >
            {noteBlock.title && (
              <Typography
                variant="body2"
                sx={{ fontWeight: 600, mb: 0.5 }}
              >
                {noteBlock.title}
              </Typography>
            )}
            <Typography variant="body2">{noteBlock.content}</Typography>
          </Alert>
        );

      case "warning":
        const warningBlock = block as NoteBlock;
        return (
          <Alert
            key={block.id}
            icon={<WarningIcon />}
            severity="warning"
            sx={{ mb: 2 }}
          >
            {warningBlock.title && (
              <Typography
                variant="body2"
                sx={{ fontWeight: 600, mb: 0.5 }}
              >
                {warningBlock.title}
              </Typography>
            )}
            <Typography variant="body2">{warningBlock.content}</Typography>
          </Alert>
        );

      case "info":
        const infoBlock = block as NoteBlock;
        return (
          <Alert
            key={block.id}
            icon={<InfoIcon />}
            severity="info"
            sx={{ mb: 2 }}
          >
            {infoBlock.title && (
              <Typography
                variant="body2"
                sx={{ fontWeight: 600, mb: 0.5 }}
              >
                {infoBlock.title}
              </Typography>
            )}
            <Typography variant="body2">{infoBlock.content}</Typography>
          </Alert>
        );

      default:
        return null;
    }
  };

  // Render section recursively
  const renderSection = (section: ArticleSection) => {
    return (
      <Box
        key={section.id}
        id={section.id}
        data-section-id={section.id}
        sx={{ mb: 4 }}
      >
        {/* Section content */}
        {section.content.map((block) => renderContentBlock(block))}

        {/* Subsections */}
        {section.subsections &&
          section.subsections.map((subsection) => renderSection(subsection))}
      </Box>
    );
  };

  return (
    <Box>
      {/* Article header */}
      <Box sx={{ mb: 4 }}>
        <Typography
          variant="h4"
          sx={{
            fontSize: "28px",
            fontWeight: 700,
            color: "primary.main",
            mb: 1,
          }}
        >
          {currentArticle.title}
        </Typography>
        {currentArticle.subtitle && (
          <Typography
            variant="h6"
            sx={{
              fontSize: "18px",
              fontWeight: 400,
              color: "text.secondary",
              mb: 2,
            }}
          >
            {currentArticle.subtitle}
          </Typography>
        )}
        <Box
          sx={{
            display: "flex",
            gap: 2,
            flexWrap: "wrap",
            fontSize: "13px",
            color: "text.tertiary",
          }}
        >
          <Typography variant="caption">
            Category: {currentArticle.category}
          </Typography>
          <Typography variant="caption">
            Last Updated: {currentArticle.lastUpdated}
          </Typography>
          {currentArticle.validationNumber && (
            <Typography variant="caption">
              Validation: {currentArticle.validationNumber}
            </Typography>
          )}
        </Box>
      </Box>

      {/* Article sections */}
      {currentArticle.sections.map((section) => renderSection(section))}
    </Box>
  );
}
