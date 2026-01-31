"use client";

import React, {
  useMemo,
  useCallback,
  useState,
  useEffect,
  useRef,
} from "react";
import {
  Box,
  Typography,
  Divider,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Alert,
  AlertTitle,
  alpha,
  IconButton,
  Tooltip,
} from "@mui/material";
import {
  Info as InfoIcon,
  Warning as WarningIcon,
  Lightbulb as NoteIcon,
  VisibilityOff as HideHighlightsIcon,
  Visibility as ShowHighlightsIcon,
  CheckCircleOutline as MarkAsReadIcon,
  Settings as SettingsIcon,
  Bookmark as BookmarkIcon,
  Share as ShareIcon,
  Print as PrintIcon,
} from "@mui/icons-material";
import type {
  ContentBlock,
  CourseSection,
  HeadingBlock,
  ParagraphBlock,
  ListBlock,
  TableBlock,
  FigureBlock,
  NoteBlock,
  ListItem,
} from "@/types/content";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { openMediaModal } from "@/store/slices/uiSlice";
import {
  setActiveSection,
  expandAllNodes,
} from "@/store/slices/navigationSlice";
import {
  initializeHighlights,
  toggleHideHighlights,
  type HighlightColor,
} from "@/store/slices/highlightSlice";
import { initializeSettings } from "@/store/slices/settingsSlice";
import { markSectionAsRead } from "@/store/slices/progressSlice";
import HighlightPopover from "./HighlightPopover";
import SettingsPanel from "./SettingsPanel";
import NoteTooltip from "./NoteTooltip";
import { uworldColors } from "@/theme/uworldTheme";

// ============================================
// Highlight color mapping (including blue for notes)
// ============================================
const HIGHLIGHT_COLOR_MAP: Record<HighlightColor | "blue", string> = {
  yellow: "#FFEB3B",
  green: "#A5D6A7",
  cyan: "#80DEEA",
  pink: "#F48FB1",
  orange: "#FFCC80",
  blue: "rgba(63, 81, 181, 0.3)", // Blue for notes
};

// ============================================
// Font size mapping
// ============================================
const FONT_SIZE_MAP = {
  small: {
    heading1: "1.5rem",
    heading2: "1.35rem",
    heading3: "1.15rem",
    heading4: "1.05rem",
    body: "1rem",
    caption: "0.9rem",
  },
  medium: {
    heading1: "1.75rem",
    heading2: "1.5rem",
    heading3: "1.25rem",
    heading4: "1.125rem",
    body: "1.125rem",
    caption: "1rem",
  },
  large: {
    heading1: "2rem",
    heading2: "1.75rem",
    heading3: "1.5rem",
    heading4: "1.25rem",
    body: "1.25rem",
    caption: "1.125rem",
  },
};

// ============================================
// Styled Components for Content Blocks
// ============================================

interface HeadingProps {
  block: HeadingBlock;
  fontSize: "small" | "medium" | "large";
}

const Heading: React.FC<HeadingProps> = ({ block, fontSize }) => {
  const variantMap = {
    heading1: "h4" as const,
    heading2: "h5" as const,
    heading3: "h6" as const,
    heading4: "subtitle1" as const,
  };

  const styleMap = {
    heading1: {
      fontWeight: 700,
      color: "primary.main",
      fontSize: FONT_SIZE_MAP[fontSize].heading1,
      mb: 2,
      mt: 4,
      scrollMarginTop: 200,
      textTransform: "uppercase" as const,
      letterSpacing: "0.5px",
    },
    heading2: {
      fontWeight: 600,
      color: "text.primary",
      fontSize: FONT_SIZE_MAP[fontSize].heading2,
      mb: 1.5,
      mt: 3,
      scrollMarginTop: 200,
    },
    heading3: {
      fontWeight: 600,
      color: "text.primary",
      fontSize: FONT_SIZE_MAP[fontSize].heading3,
      mb: 1,
      mt: 2.5,
      scrollMarginTop: 200,
    },
    heading4: {
      fontWeight: 600,
      color: "text.secondary",
      fontSize: FONT_SIZE_MAP[fontSize].heading4,
      mb: 1,
      mt: 2,
      scrollMarginTop: 200,
    },
  };

  return (
    <Typography
      id={block.anchor || block.id}
      variant={variantMap[block.type]}
      component={
        block.type === "heading1"
          ? "h1"
          : block.type === "heading2"
            ? "h2"
            : block.type === "heading3"
              ? "h3"
              : "h4"
      }
      sx={styleMap[block.type]}
    >
      {block.content}
    </Typography>
  );
};

interface ParagraphProps {
  block: ParagraphBlock;
  fontSize: "small" | "medium" | "large";
  onMediaClick?: (mediaId: string, mediaType: "figure" | "table") => void;
}

const Paragraph: React.FC<ParagraphProps> = ({
  block,
  fontSize,
  onMediaClick,
}) => {
  const renderContent = useMemo(() => {
    const text = block.content;
    const mediaRefRegex = /\[(figure|table):(\w+)\]/g;
    const parts: React.ReactNode[] = [];
    let lastIndex = 0;
    let match;

    while ((match = mediaRefRegex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parts.push(text.slice(lastIndex, match.index));
      }

      const mediaType = match[1] as "figure" | "table";
      const mediaId = match[2];
      const label = `(${mediaType.charAt(0).toUpperCase() + mediaType.slice(1)} ${mediaId})`;

      parts.push(
        <Box
          key={`${mediaType}-${mediaId}-${match.index}`}
          component="span"
          onClick={() => onMediaClick?.(mediaId, mediaType)}
          sx={{
            color: "primary.main",
            cursor: "pointer",
            fontWeight: 500,
            "&:hover": {
              textDecoration: "underline",
            },
          }}
        >
          {label}
        </Box>
      );

      lastIndex = match.index + match[0].length;
    }

    if (lastIndex < text.length) {
      parts.push(text.slice(lastIndex));
    }

    return parts.length > 0 ? parts : text;
  }, [block.content, onMediaClick]);

  return (
    <Typography
      variant="body1"
      component="p"
      sx={{
        color: "text.primary",
        fontSize: FONT_SIZE_MAP[fontSize].body,
        lineHeight: 1.7,
        mb: 2,
        fontStyle: block.emphasis ? "italic" : "normal",
        "& em, & i": {
          fontStyle: "italic",
        },
        "& strong, & b": {
          fontWeight: 600,
          color: "text.primary",
        },
      }}
    >
      {renderContent}
    </Typography>
  );
};

interface ListRendererProps {
  block: ListBlock;
  fontSize: "small" | "medium" | "large";
}

const ListRenderer: React.FC<ListRendererProps> = ({ block, fontSize }) => {
  const containsHtml = (str: string) => /<[a-z][\s\S]*>/i.test(str);

  const renderListItems = (items: ListItem[], depth = 0): React.ReactNode => {
    return items.map((item) => (
      <Box
        key={item.id}
        component="li"
        sx={{
          mb: 1,
          color: "text.primary",
          fontSize: FONT_SIZE_MAP[fontSize].body,
          lineHeight: 1.7,
          pl: depth > 0 ? 2 : 0,
          userSelect: "text",
        }}
      >
        {containsHtml(item.content) ? (
          <Typography
            component="span"
            sx={{
              color: "text.primary",
              fontSize: "inherit",
              lineHeight: "inherit",
              "& em, & i": { fontStyle: "italic" },
              "& strong, & b": { fontWeight: 600, color: "text.primary" },
            }}
            dangerouslySetInnerHTML={{ __html: item.content }}
          />
        ) : (
          <Typography
            component="span"
            sx={{
              color: "text.primary",
              fontSize: "inherit",
              lineHeight: "inherit",
            }}
          >
            {item.content}
          </Typography>
        )}
        {item.children && item.children.length > 0 && (
          <Box
            component={block.type === "numbered-list" ? "ol" : "ul"}
            sx={{
              pl: 2,
              mt: 0.5,
              listStyleType:
                block.type === "numbered-list" ? "lower-alpha" : "circle",
            }}
          >
            {renderListItems(item.children, depth + 1)}
          </Box>
        )}
      </Box>
    ));
  };

  return (
    <Box sx={{ mb: 2 }}>
      {block.title && (
        <Typography
          variant="body1"
          sx={{
            color: "text.primary",
            fontWeight: 500,
            mb: 1,
            fontSize: FONT_SIZE_MAP[fontSize].body,
          }}
        >
          {block.title}
        </Typography>
      )}
      <Box
        component={block.type === "numbered-list" ? "ol" : "ul"}
        sx={{
          pl: 3,
          mb: 2,
          "& li::marker": {
            color: "primary.main",
            fontWeight: 600,
          },
        }}
      >
        {renderListItems(block.items)}
      </Box>
    </Box>
  );
};

interface TableRendererProps {
  block: TableBlock;
  fontSize: "small" | "medium" | "large";
}

const TableRenderer: React.FC<TableRendererProps> = ({ block, fontSize }) => {
  return (
    <Box sx={{ mb: 3 }}>
      <TableContainer
        component={Paper}
        elevation={0}
        sx={{
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 1,
          overflow: "hidden",
        }}
      >
        <Table size="small">
          <TableHead>
            <TableRow sx={{ backgroundColor: "background.paper" }}>
              {block.headers.map((header, index) => (
                <TableCell
                  key={`header-${index}`}
                  sx={{
                    fontWeight: 600,
                    color: "text.primary",
                    fontSize: FONT_SIZE_MAP[fontSize].body,
                    borderBottom: "2px solid",
                    borderColor: "primary.main",
                    py: 1.5,
                  }}
                >
                  {header}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {block.rows.map((row, rowIndex) => (
              <TableRow
                key={`row-${rowIndex}`}
                sx={{
                  "&:hover": {
                    backgroundColor: alpha("#0066CC", 0.04),
                  },
                }}
              >
                {row.cells.map((cell, cellIndex) => (
                  <TableCell
                    key={`cell-${rowIndex}-${cellIndex}`}
                    colSpan={cell.colspan}
                    rowSpan={cell.rowspan}
                    sx={{
                      color: "text.primary",
                      fontSize: FONT_SIZE_MAP[fontSize].body,
                      borderBottom: "1px solid",
                      borderColor: "divider",
                      py: 1,
                      fontWeight: cell.isHeader ? 600 : 400,
                      backgroundColor: cell.isHeader
                        ? "background.paper"
                        : "inherit",
                    }}
                    dangerouslySetInnerHTML={{ __html: cell.content }}
                  />
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      {block.caption && (
        <Typography
          variant="caption"
          component="p"
          sx={{
            mt: 1,
            color: "text.secondary",
            fontSize: FONT_SIZE_MAP[fontSize].caption,
            textAlign: "center",
            fontStyle: "italic",
          }}
        >
          {block.caption}
        </Typography>
      )}
    </Box>
  );
};

interface FigureRendererProps {
  block: FigureBlock;
  fontSize: "small" | "medium" | "large";
  onClick?: () => void;
}

const FigureRenderer: React.FC<FigureRendererProps> = ({
  block,
  fontSize,
  onClick,
}) => {
  return (
    <Box sx={{ mb: 3, textAlign: "center" }}>
      <Paper
        elevation={0}
        onClick={onClick}
        sx={{
          display: "inline-block",
          p: 2,
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 1,
          cursor: onClick ? "pointer" : "default",
          transition: "all 0.2s ease",
          "&:hover": onClick
            ? {
                borderColor: "primary.main",
                boxShadow: `0 0 0 2px ${alpha("#0066CC", 0.1)}`,
              }
            : {},
        }}
      >
        <Box
          component="img"
          src={block.src}
          alt={block.alt}
          sx={{
            maxWidth: block.width || "100%",
            height: "auto",
            borderRadius: 1,
          }}
        />
      </Paper>
      {block.caption && (
        <Typography
          variant="caption"
          component="p"
          sx={{
            mt: 1,
            color: "text.secondary",
            fontSize: FONT_SIZE_MAP[fontSize].caption,
            fontStyle: "italic",
          }}
        >
          <strong>Figure {block.figureId}:</strong> {block.caption}
        </Typography>
      )}
    </Box>
  );
};

interface NoteRendererProps {
  block: NoteBlock;
  fontSize: "small" | "medium" | "large";
}

const NoteRenderer: React.FC<NoteRendererProps> = ({ block, fontSize }) => {
  const severityMap = {
    note: "info" as const,
    warning: "warning" as const,
    info: "info" as const,
  };

  const iconMap = {
    note: <NoteIcon />,
    warning: <WarningIcon />,
    info: <InfoIcon />,
  };

  return (
    <Alert
      severity={severityMap[block.type]}
      icon={iconMap[block.type]}
      sx={{
        mb: 2,
        borderRadius: 1,
        "& .MuiAlert-message": {
          width: "100%",
        },
      }}
    >
      {block.title && (
        <AlertTitle sx={{ fontWeight: 600 }}>{block.title}</AlertTitle>
      )}
      <Typography
        variant="body2"
        sx={{
          color: "inherit",
          fontSize: FONT_SIZE_MAP[fontSize].body,
          lineHeight: 1.6,
        }}
        dangerouslySetInnerHTML={{ __html: block.content }}
      />
    </Alert>
  );
};

// ============================================
// Main Content Renderer Component
// ============================================

interface ContentRendererProps {
  sections: CourseSection[];
  className?: string;
  title?: string;
  category?: string;
}

// Helper to get parent section IDs
const getParentIds = (
  targetId: string,
  sectionList: CourseSection[],
  parents: string[] = []
): string[] => {
  for (const section of sectionList) {
    if (section.id === targetId) {
      return parents;
    }
    if (section.subsections) {
      const result = getParentIds(targetId, section.subsections, [
        ...parents,
        section.id,
      ]);
      if (result.length > 0) {
        return result;
      }
    }
  }
  return [];
};

const ContentRenderer: React.FC<ContentRendererProps> = ({
  sections,
  className,
  title = "Course Content",
  category = "Medical Education",
}) => {
  const dispatch = useAppDispatch();
  const { fontSize, fontFamily, lineHeight, letterSpacing } = useAppSelector(
    (state) => state.settings
  );
  const { activeSection } = useAppSelector((state) => state.navigation);
  const { hideHighlights } = useAppSelector((state) => state.highlights);
  const { readSections } = useAppSelector((state) => state.progress);
  const contentRef = useRef<HTMLDivElement>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Text selection state
  const [popoverPosition, setPopoverPosition] = useState<{
    top: number;
    left: number;
    bottom?: number;
  } | null>(null);
  const [selectedText, setSelectedText] = useState("");
  const [selectionRange, setSelectionRange] = useState<Range | null>(null);
  const [selectionData, setSelectionData] = useState<{
    sectionId: string;
    startOffset: number;
    endOffset: number;
  } | null>(null);

  // Initialize highlights and settings
  useEffect(() => {
    dispatch(initializeHighlights());
    dispatch(initializeSettings());
  }, [dispatch]);

  // Keep track of active section in ref to avoid effect dependency cycle
  const activeSectionRef = useRef(activeSection);
  useEffect(() => {
    activeSectionRef.current = activeSection;
  }, [activeSection]);

  // Track dwell time for active section (5 seconds)
  useEffect(() => {
    if (!activeSection) return;

    const timer = setTimeout(() => {
      dispatch(markSectionAsRead(activeSection));
    }, 10000);

    return () => clearTimeout(timer);
  }, [activeSection, dispatch]);

  // IntersectionObserver for auto-scroll sync (like medical-library)
  useEffect(() => {
    const observerOptions = {
      root: null,
      rootMargin: "-80px 0px -80% 0px",
      threshold: 0,
    };

    const observerCallback = (entries: IntersectionObserverEntry[]) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const sectionId = entry.target.id;
          if (sectionId && sectionId !== activeSectionRef.current) {
            dispatch(setActiveSection(sectionId));
            // Auto-expand parent nodes to keep section visible in sidebar
            const parentIds = getParentIds(sectionId, sections);
            if (parentIds.length > 0) {
              dispatch(expandAllNodes(parentIds));
            }
          }
        }
      });
    };

    const observer = new IntersectionObserver(
      observerCallback,
      observerOptions
    );

    // Observe all section elements
    const sectionElements = document.querySelectorAll("[data-section-id]");
    sectionElements.forEach((element) => observer.observe(element));

    return () => {
      sectionElements.forEach((element) => observer.unobserve(element));
    };
  }, [sections, dispatch]);

  // Toolbar handlers
  const handleToggleHighlights = () => {
    dispatch(toggleHideHighlights());
  };

  const handleMarkAsRead = () => {
    if (activeSection) {
      dispatch(markSectionAsRead(activeSection));
    }
  };

  const isCurrentSectionRead = activeSection
    ? readSections.includes(activeSection)
    : false;

  // Handle text selection
  useEffect(() => {
    const processSelection = () => {
      const selection = window.getSelection();
      if (!selection || selection.isCollapsed || !contentRef.current) {
        return;
      }

      const text = selection.toString().trim();
      // Allow any character count (1 or more)
      if (text.length < 1) return;

      const range = selection.getRangeAt(0);
      const container = range.commonAncestorContainer;
      if (!contentRef.current || !contentRef.current.contains(container)) return;

      const rect = range.getBoundingClientRect();

      // Calculate position using viewport coordinates for fixed positioning
      setPopoverPosition({
        top: rect.top + window.scrollY,
        left: rect.left + rect.width / 2,
        bottom: rect.bottom + window.scrollY,
      });

      setSelectedText(text);
      setSelectionRange(range.cloneRange());
      setSelectionData({
        sectionId: activeSection || "content",
        startOffset: range.startOffset,
        endOffset: range.endOffset,
      });
    };

    const handleMouseUp = (e: MouseEvent) => {
      // Don't process selection if click was inside the highlight popover
      const popover = document.querySelector('[data-highlight-popover]');
      if (popover && popover.contains(e.target as Node)) {
        return;
      }
      // Small delay to ensure selection is complete
      setTimeout(processSelection, 10);
    };

    const handleDoubleClick = () => {
      // Double-click selects a word, process it immediately
      setTimeout(processSelection, 10);
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      // Handle keyboard selection (Shift + Arrow keys)
      if (e.shiftKey) {
        setTimeout(processSelection, 10);
      }
    };

    document.addEventListener("mouseup", handleMouseUp);
    document.addEventListener("dblclick", handleDoubleClick);
    document.addEventListener("keyup", handleKeyUp);

    return () => {
      document.removeEventListener("mouseup", handleMouseUp);
      document.removeEventListener("dblclick", handleDoubleClick);
      document.removeEventListener("keyup", handleKeyUp);
    };
  }, [activeSection]);

  // Apply highlight to selected text
  const handleHighlightApplied = useCallback(
    (color: HighlightColor, highlightId: string) => {
      if (!selectionRange) return;

      try {
        const highlightSpan = document.createElement("mark");
        highlightSpan.style.backgroundColor = HIGHLIGHT_COLOR_MAP[color];
        highlightSpan.style.padding = "2px 0";
        highlightSpan.style.borderRadius = "2px";
        highlightSpan.className = "user-highlight";
        highlightSpan.setAttribute("data-highlight-id", highlightId);
        selectionRange.surroundContents(highlightSpan);
      } catch {
        console.log("Could not apply visual highlight to complex selection");
      }

      window.getSelection()?.removeAllRanges();
    },
    [selectionRange]
  );

  const handleClosePopover = useCallback(() => {
    setPopoverPosition(null);
    setSelectedText("");
    setSelectionRange(null);
    setSelectionData(null);
    window.getSelection()?.removeAllRanges();
  }, []);

  const handleMediaClick = useCallback(
    (mediaId: string, mediaType: "figure" | "table") => {
      dispatch(openMediaModal({ mediaId, mediaType }));
    },
    [dispatch]
  );

  const renderBlock = useCallback(
    (block: ContentBlock): React.ReactNode => {
      switch (block.type) {
        case "heading1":
        case "heading2":
        case "heading3":
        case "heading4":
          return <Heading key={block.id} block={block} fontSize={fontSize} />;

        case "paragraph":
          return (
            <Paragraph
              key={block.id}
              block={block}
              fontSize={fontSize}
              onMediaClick={handleMediaClick}
            />
          );

        case "list":
        case "numbered-list":
          return (
            <ListRenderer key={block.id} block={block} fontSize={fontSize} />
          );

        case "table":
          return (
            <TableRenderer key={block.id} block={block} fontSize={fontSize} />
          );

        case "figure":
          return (
            <FigureRenderer
              key={block.id}
              block={block}
              fontSize={fontSize}
              onClick={() =>
                handleMediaClick(block.figureId || block.id, "figure")
              }
            />
          );

        case "note":
        case "warning":
        case "info":
          return (
            <NoteRenderer key={block.id} block={block} fontSize={fontSize} />
          );

        case "divider":
          return <Divider key={block.id} sx={{ my: 4 }} />;

        case "html":
          return (
            <Box
              key={block.id}
              sx={{
                mb: 2,
                color: "text.primary",
                fontSize: FONT_SIZE_MAP[fontSize].body,
                "& table": {
                  width: "100%",
                  borderCollapse: "collapse",
                  mb: 2,
                },
                "& th, & td": {
                  border: "1px solid",
                  borderColor: "divider",
                  p: 1,
                },
                "& th": {
                  backgroundColor: "background.paper",
                  fontWeight: 600,
                },
              }}
              dangerouslySetInnerHTML={{ __html: block.content }}
            />
          );

        default:
          return null;
      }
    },
    [handleMediaClick, fontSize]
  );

  const renderSection = (
    section: CourseSection,
    depth = 0
  ): React.ReactNode => {
    return (
      <Box
        key={section.id}
        id={section.anchor || section.id}
        data-section-id={section.id}
        sx={{
          scrollMarginTop: 80, // Account for sticky header (56px) + sticky toolbar (~140px)
          mb: 4,
        }}
      >
        {section.content.map((block) => renderBlock(block))}
        {section.subsections?.map((subsection) =>
          renderSection(subsection, depth + 1)
        )}
      </Box>
    );
  };

  return (
    <>
      {/* Toolbar - Matching medical-library style */}
      <Box
        sx={{
          position: "sticky",
          top: 56,
          zIndex: 40,
          backgroundColor: uworldColors.background.default,
          borderBottom: `1px solid ${uworldColors.border.default}`,
          boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
        }}
      >
        <Box
          sx={{
            maxWidth: 960,
            mx: "auto",
            px: { xs: 2, md: 4 },
            py: 2,
          }}
        >
          {/* Title */}
          <Typography
            variant="h4"
            sx={{
              fontWeight: 700,
              color: uworldColors.primary.main,
              fontSize: { xs: "1.5rem", md: "1.75rem" },
              mb: 0.5,
              fontFamily: fontFamily,
            }}
          >
            {title}
          </Typography>

          {/* Subtitle / Category */}
          <Typography
            variant="body2"
            sx={{
              color: uworldColors.text.secondary,
              mb: 2,
              fontFamily: fontFamily,
            }}
          >
            Category: {category}
          </Typography>

          {/* Actions row */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              flexWrap: "wrap",
            }}
          >
            {/* Hide/Show Highlights */}
            <Tooltip
              title={hideHighlights ? "Show highlights" : "Hide highlights"}
            >
              <IconButton
                size="small"
                onClick={handleToggleHighlights}
                sx={{
                  color: hideHighlights
                    ? uworldColors.text.secondary
                    : uworldColors.primary.main,
                }}
              >
                {hideHighlights ? (
                  <ShowHighlightsIcon />
                ) : (
                  <HideHighlightsIcon />
                )}
              </IconButton>
            </Tooltip>

            {/* Mark as Read */}
            <Tooltip
              title={isCurrentSectionRead ? "Already read" : "Mark as read"}
            >
              <IconButton
                size="small"
                onClick={handleMarkAsRead}
                sx={{
                  color: isCurrentSectionRead
                    ? "#27AE60"
                    : uworldColors.text.secondary,
                }}
              >
                <MarkAsReadIcon />
              </IconButton>
            </Tooltip>

            {/* Bookmark */}
            <Tooltip title="Bookmark article">
              <IconButton
                size="small"
                sx={{ color: uworldColors.text.secondary }}
              >
                <BookmarkIcon />
              </IconButton>
            </Tooltip>

            {/* Share */}
            <Tooltip title="Share article">
              <IconButton
                size="small"
                sx={{ color: uworldColors.text.secondary }}
              >
                <ShareIcon />
              </IconButton>
            </Tooltip>

            {/* Print */}
            <Tooltip title="Print article">
              <IconButton
                size="small"
                onClick={() => window.print()}
                sx={{ color: uworldColors.text.secondary }}
              >
                <PrintIcon />
              </IconButton>
            </Tooltip>

            <Box sx={{ flex: 1 }} />

            {/* Settings */}
            <Tooltip title="Settings">
              <IconButton
                size="small"
                onClick={() => setSettingsOpen(true)}
                sx={{ color: uworldColors.text.secondary }}
              >
                <SettingsIcon />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>
      </Box>

      {/* Main Content */}
      <Box
        ref={contentRef}
        className={className}
        sx={{
          maxWidth: 960,
          mx: "auto",
          px: { xs: 2, md: 4 },
          py: { xs: 3, md: 4 },
          userSelect: "text",
          // Typography settings
          fontFamily: fontFamily,
          lineHeight: lineHeight,
          letterSpacing: letterSpacing,
          "& p, & li": {
            lineHeight: lineHeight,
          },
          // Hide highlights when toggled
          "& .user-highlight": {
            backgroundColor: hideHighlights
              ? "transparent !important"
              : undefined,
            color: "inherit",
          },
          // Blue underline style for notes (like a link)
          "& .note-highlight": {
            color: "#3b82f6",
            textDecoration: "underline",
            textDecorationColor: "#3b82f6",
            textDecorationThickness: "2px",
            textUnderlineOffset: "3px",
            cursor: "pointer",
            transition: "all 0.2s ease",
            borderRadius: "2px",
            padding: "1px 2px",
            "&:hover": {
              backgroundColor: "rgba(59, 130, 246, 0.1)",
              textDecorationColor: "#2563eb",
              color: "#2563eb",
            },
          },
        }}
      >
        {sections.map((section) => renderSection(section))}

        {/* Highlight Popover */}
        {popoverPosition && selectionData && (
          <HighlightPopover
            anchorPosition={popoverPosition}
            selectedText={selectedText}
            sectionId={selectionData.sectionId}
            startOffset={selectionData.startOffset}
            endOffset={selectionData.endOffset}
            onClose={handleClosePopover}
            onHighlightApplied={handleHighlightApplied}
          />
        )}
      </Box>

      {/* Settings Panel */}
      <SettingsPanel
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />

      {/* Note Tooltip for hover/edit */}
      <NoteTooltip />
    </>
  );
};

export default ContentRenderer;
