"use client";

import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import {
  Box,
  Typography,
  TextField,
  InputAdornment,
  Tab,
  Tabs,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  ListItemIcon,
  Collapse,
  Drawer,
  alpha,
  useTheme,
  useMediaQuery,
  CircularProgress,
} from "@mui/material";
import {
  Search as SearchIcon,
  BookmarkBorder as BookmarksIcon,
  MenuBook as ContentIcon,
  ChevronLeft as CloseIcon,
  Clear as ClearIcon,
  ExpandMore,
  ChevronRight,
  CheckCircle as ReadIcon,
  RadioButtonUnchecked as UnreadIcon,
  Bookmark as BookmarkFilledIcon,
  BookmarkBorder as BookmarkEmptyIcon,
  Menu,
} from "@mui/icons-material";
import { useAppSelector, useAppDispatch } from "@/store/hooks";
import { toggleBookmark, initializeBookmarks } from "@/store/slices/bookmarkSlice";
import { initializeProgress, selectCourseProgress } from "@/store/slices/progressSlice";
import type { NavItem } from "@/types/course2";
// Import default navigation for backward compatibility
import { courseNavigation as defaultNavigation } from "@/data/course2/navigation";

const SIDEBAR_WIDTH = 300;

// Flatten navigation for search
const flattenNavigation = (items: NavItem[], parentTitle = ""): Array<NavItem & { fullTitle: string }> => {
  const result: Array<NavItem & { fullTitle: string }> = [];

  items.forEach((item) => {
    const fullTitle = parentTitle ? `${parentTitle} > ${item.title}` : item.title;
    result.push({ ...item, fullTitle });

    if (item.children) {
      result.push(...flattenNavigation(item.children, fullTitle));
    }
  });

  return result;
};

// flatNavigation is now computed per-instance based on navigation prop

// TreeItem component for navigation
interface TreeItemProps {
  item: NavItem;
  activeSection: string;
  expandedNodes: string[];
  readSections: string[];
  bookmarkedIds: string[];
  pendingReadSection?: string | null;
  onSelect: (id: string) => void;
  onToggleExpand: (id: string) => void;
  onToggleBookmark: (id: string) => void;
}

function TreeItem({
  item,
  activeSection,
  expandedNodes,
  readSections,
  bookmarkedIds,
  pendingReadSection = null,
  onSelect,
  onToggleExpand,
  onToggleBookmark,
}: TreeItemProps) {
  const isExpanded = expandedNodes.includes(item.id);
  const isActive = activeSection === item.id;
  const isRead = readSections.includes(item.id);
  const isPending = pendingReadSection === item.id;
  const isBookmarked = bookmarkedIds.includes(item.id);
  const hasChildren = item.children && item.children.length > 0;
  const paddingLeft = 1 + item.level * 1.5;

  return (
    <Box data-node-id={item.id}>
      <ListItem
        disablePadding
        secondaryAction={
          <IconButton
            edge="end"
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              onToggleBookmark(item.id);
            }}
            sx={{
              opacity: isBookmarked ? 1 : 0,
              transition: "opacity 0.2s",
              color: isBookmarked ? "primary.main" : "text.secondary",
              ".MuiListItem-root:hover &": {
                opacity: 1,
              },
            }}
          >
            {isBookmarked ? (
              <BookmarkFilledIcon sx={{ fontSize: 16 }} />
            ) : (
              <BookmarkEmptyIcon sx={{ fontSize: 16 }} />
            )}
          </IconButton>
        }
      >
        <ListItemButton
          onClick={() => {
            onSelect(item.id);
          }}
          sx={{
            pl: paddingLeft,
            py: 1, // Increased padding for better hierarchy
            borderRadius: 1,
            mr: 4,
            backgroundColor: isActive
              ? alpha("#007BFF", 0.12)
              : "transparent",
            borderLeft: isActive ? "3px solid" : "3px solid transparent",
            borderColor: isActive ? "primary.main" : "transparent",
            "&:hover": {
              backgroundColor: isActive
                ? alpha("#007BFF", 0.16)
                : alpha("#000", 0.04),
            },
          }}
        >
          {/* Read status icon */}
          <ListItemIcon sx={{ minWidth: 24 }}>
            {isRead ? (
              <ReadIcon sx={{ fontSize: 16, color: "#27AE60" }} />
            ) : isPending ? (
              <CircularProgress size={16} thickness={5} sx={{ color: alpha("#27AE60", 0.6) }} />
            ) : (
              <UnreadIcon sx={{ fontSize: 16, color: "text.disabled" }} />
            )}
          </ListItemIcon>



          <ListItemText
            primary={item.title}
            primaryTypographyProps={{
              fontSize: item.level === 0 ? "1rem" : "0.9rem", // Increased font size
              fontWeight: isActive ? 700 : item.level === 0 ? 600 : 400, // Increased weight
              color: isActive ? "primary.main" : "text.primary",
              sx: {
                overflow: "hidden",
                textOverflow: "ellipsis",
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
              },
            }}
          />
        </ListItemButton>
      </ListItem>

      {/* Children - always visible */}
      {hasChildren && (
        <Box>
          <List dense disablePadding>
            {item.children!.map((child) => (
              <TreeItem
                key={child.id}
                item={child}
                activeSection={activeSection}
                expandedNodes={expandedNodes}
                readSections={readSections}
                bookmarkedIds={bookmarkedIds}
                pendingReadSection={pendingReadSection}
                onSelect={onSelect}
                onToggleExpand={onToggleExpand}
                onToggleBookmark={onToggleBookmark}
              />
            ))}
          </List>
        </Box>
      )}
    </Box>
  );
}

interface Course2SidebarProps {
  sidebarOpen: boolean;
  onCloseSidebar: () => void;
  onNavigate: (sectionId: string) => void;
  activeSection: string;
  pendingReadSection?: string | null;
  navigation?: NavItem[];
  courseId?: string;
}

export function Course2Sidebar({
  sidebarOpen,
  onCloseSidebar,
  onNavigate,
  activeSection,
  pendingReadSection = null,
  navigation = defaultNavigation,
  courseId,
}: Course2SidebarProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("lg"));
  const dispatch = useAppDispatch();
  const treeContainerRef = useRef<HTMLDivElement>(null);

  const { bookmarkedIds } = useAppSelector((state) => state.bookmarks);
  const { readSections } = useAppSelector((state) => state.progress);

  // Get course-specific progress if courseId is provided
  const courseProgress = useAppSelector((state) =>
    courseId ? selectCourseProgress(state, courseId) : readSections
  );

  // Compute flattened navigation for search and bookmarks
  const flatNavigation = useMemo(() => flattenNavigation(navigation), [navigation]);

  // Get initial expanded nodes from navigation (all level 0 items)
  const initialExpandedNodes = useMemo(() => {
    return navigation.filter((item) => item.level === 0).map((item) => item.id);
  }, [navigation]);

  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"content" | "bookmarks">("content");
  const [expandedNodes, setExpandedNodes] = useState<string[]>(initialExpandedNodes);

  // Initialize bookmarks and progress
  useEffect(() => {
    dispatch(initializeBookmarks());
    dispatch(initializeProgress());
  }, [dispatch]);

  // Auto-scroll to active section in sidebar
  useEffect(() => {
    if (!activeSection || !treeContainerRef.current) return;

    const timer = setTimeout(() => {
      const activeElement = treeContainerRef.current?.querySelector(
        `[data-node-id="${activeSection}"]`
      );
      if (activeElement) {
        activeElement.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }
    }, 150);

    return () => clearTimeout(timer);
  }, [activeSection]);

  // Search results - includes both navigation titles and content text
  const searchResults = useMemo(() => {
    if (!searchQuery.trim() || searchQuery.length < 2) return [];

    const query = searchQuery.toLowerCase();
    const results: Array<NavItem & { fullTitle: string; matchedText?: string }> = [];

    // Search through navigation items and their content
    flatNavigation.forEach((item) => {
      const titleMatch = item.title.toLowerCase().includes(query) ||
                        item.fullTitle.toLowerCase().includes(query);

      // Also search in the actual DOM content of each section
      let contentMatch = false;
      let matchedText = '';

      if (typeof document !== 'undefined') {
        const sectionElement = document.getElementById(item.id);
        if (sectionElement) {
          const sectionText = sectionElement.textContent || '';
          contentMatch = sectionText.toLowerCase().includes(query);

          if (contentMatch && !titleMatch) {
            // Extract a snippet around the match
            const lowerText = sectionText.toLowerCase();
            const matchIndex = lowerText.indexOf(query);
            const start = Math.max(0, matchIndex - 40);
            const end = Math.min(sectionText.length, matchIndex + query.length + 40);
            matchedText = '...' + sectionText.substring(start, end).trim() + '...';
          }
        }
      }

      if (titleMatch || contentMatch) {
        results.push({ ...item, matchedText });
      }
    });

    return results;
  }, [searchQuery, flatNavigation]);

  // Filter navigation for bookmarks
  const bookmarkedItems = useMemo(() => {
    return flatNavigation.filter((item) => bookmarkedIds.includes(item.id));
  }, [bookmarkedIds, flatNavigation]);

  const handleToggleExpand = useCallback((nodeId: string) => {
    setExpandedNodes((prev) =>
      prev.includes(nodeId)
        ? prev.filter((id) => id !== nodeId)
        : [...prev, nodeId]
    );
  }, []);

  const handleToggleBookmark = useCallback(
    (nodeId: string) => {
      dispatch(toggleBookmark(nodeId));
    },
    [dispatch]
  );

  const handleSearchResultClick = useCallback(
    (sectionId: string) => {
      onNavigate(sectionId);
      setSearchQuery("");
    },
    [onNavigate]
  );

  const sidebarContent = (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
      {/* Search Bar */}
      <Box sx={{ p: 1.5, pb: 1, pt: isMobile ? 1.5 : 1.5 }}>
        <TextField
          fullWidth
          size="small"
          placeholder="Search in course content..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ color: "text.secondary", fontSize: 20 }} />
              </InputAdornment>
            ),
            endAdornment: searchQuery && (
              <InputAdornment position="end">
                <IconButton size="small" onClick={() => setSearchQuery("")}>
                  <ClearIcon sx={{ fontSize: 18, color: "text.secondary" }} />
                </IconButton>
              </InputAdornment>
            ),
            sx: {
              backgroundColor: "background.default",
              "& input": {
                color: "text.primary",
              },
              "& input::placeholder": {
                color: "text.secondary",
                opacity: 1,
              },
            },
          }}
        />
      </Box>

      {/* Search Results */}
      {searchResults.length > 0 && (
        <Box
          sx={{
            maxHeight: 300,
            overflowY: "auto",
            borderBottom: "1px solid",
            borderColor: "divider",
            backgroundColor: alpha("#007BFF", 0.04),
          }}
        >
          <Typography
            variant="caption"
            sx={{
              px: 2,
              py: 1,
              display: "block",
              color: "text.secondary",
              fontWeight: 600,
              fontSize: "0.8rem",
            }}
          >
            {searchResults.length} results found
          </Typography>
          <List dense disablePadding>
            {searchResults.map((result) => (
              <ListItem key={result.id} disablePadding>
                <ListItemButton
                  onClick={() => handleSearchResultClick(result.id)}
                  sx={{
                    py: 1,
                    px: 2,
                    "&:hover": {
                      backgroundColor: alpha("#007BFF", 0.08),
                    },
                  }}
                >
                  <ListItemText
                    primary={result.title}
                    secondary={
                      result.matchedText ||
                      (result.fullTitle !== result.title ? result.fullTitle : undefined)
                    }
                    primaryTypographyProps={{
                      fontWeight: 600,
                      color: "primary.main",
                      fontSize: "0.9rem",
                    }}
                    secondaryTypographyProps={{
                      fontSize: "0.75rem",
                      color: "text.secondary",
                      noWrap: !result.matchedText,
                    }}
                  />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </Box>
      )}

      {/* Tabs */}
      <Box
        sx={{
          px: 1.5,
          borderBottom: "1px solid",
          borderColor: "divider",
        }}
      >
        <Tabs
          value={activeTab}
          onChange={(_, newValue) => setActiveTab(newValue)}
          sx={{
            minHeight: 44,
            "& .MuiTabs-indicator": {
              backgroundColor: "primary.main",
            },
          }}
        >
          <Tab
            value="content"
            label="Content"
            icon={<ContentIcon sx={{ fontSize: 18 }} />}
            iconPosition="start"
            sx={{
              minHeight: 44,
              textTransform: "none",
              fontSize: "0.95rem",
              fontWeight: 600,
              color: "text.secondary",
              "&.Mui-selected": {
                color: "primary.main",
              },
            }}
          />
          <Tab
            value="bookmarks"
            label={`Bookmarks${bookmarkedIds.length > 0 ? ` (${bookmarkedIds.length})` : ""}`}
            icon={<BookmarksIcon sx={{ fontSize: 18 }} />}
            iconPosition="start"
            sx={{
              minHeight: 44,
              textTransform: "none",
              fontSize: "0.95rem",
              fontWeight: 600,
              color: "text.secondary",
              "&.Mui-selected": {
                color: "primary.main",
              },
            }}
          />
        </Tabs>
      </Box>

      {/* Tree Content */}
      <Box
        ref={treeContainerRef}
        sx={{
          flex: 1,
          overflowY: "auto",
          overflowX: "hidden",
          py: 1,
          "&::-webkit-scrollbar": {
            width: "6px",
          },
          "&::-webkit-scrollbar-track": {
            backgroundColor: "transparent",
          },
          "&::-webkit-scrollbar-thumb": {
            backgroundColor: alpha("#000", 0.2),
            borderRadius: "3px",
            "&:hover": {
              backgroundColor: alpha("#000", 0.3),
            },
          },
        }}
      >
        {activeTab === "content" ? (
          <List dense disablePadding>
            {navigation.map((item) => (
              <TreeItem
                key={item.id}
                item={item}
                activeSection={activeSection}
                expandedNodes={expandedNodes}
                readSections={courseProgress}
                bookmarkedIds={bookmarkedIds}
                pendingReadSection={pendingReadSection}
                onSelect={onNavigate}
                onToggleExpand={handleToggleExpand}
                onToggleBookmark={handleToggleBookmark}
              />
            ))}
          </List>
        ) : bookmarkedItems.length > 0 ? (
          <List dense disablePadding>
            {bookmarkedItems.map((item) => (
              <ListItem key={item.id} disablePadding>
                <ListItemButton
                  onClick={() => onNavigate(item.id)}
                  sx={{
                    py: 1,
                    px: 2,
                    backgroundColor:
                      activeSection === item.id
                        ? alpha("#007BFF", 0.12)
                        : "transparent",
                    "&:hover": {
                      backgroundColor: alpha("#007BFF", 0.08),
                    },
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 24 }}>
                    <BookmarkFilledIcon
                      sx={{ fontSize: 16, color: "primary.main" }}
                    />
                  </ListItemIcon>
                  <ListItemText
                    primary={item.title}
                    primaryTypographyProps={{
                      fontSize: "0.95rem", // Increased font size
                      fontWeight: activeSection === item.id ? 700 : 500,
                    }}
                  />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        ) : (
          <Box sx={{ p: 3, textAlign: "center" }}>
            <Typography sx={{ color: "text.secondary" }} variant="body2">
              No bookmarks yet
            </Typography>
            <Typography
              sx={{
                color: "text.disabled",
                mt: 1,
                display: "block",
              }}
              variant="caption"
            >
              Click the bookmark icon on any section to save it here
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );

  // Mobile drawer
  if (isMobile) {
    return (
      <Drawer
        variant="temporary"
        open={sidebarOpen}
        onClose={onCloseSidebar}
        ModalProps={{ keepMounted: true }}
        sx={{
          "& .MuiDrawer-paper": {
            width: SIDEBAR_WIDTH,
            boxSizing: "border-box",
          },
        }}
      >
        {sidebarContent}
      </Drawer>
    );
  }

  // Desktop fixed sidebar
  if (!sidebarOpen) return null;

  return (
    <Box
      component="nav"
      sx={{
        width: SIDEBAR_WIDTH,
        flexShrink: 0,
        position: "fixed",
        left: "var(--app-sidebar-width, 0px)",
        top: "var(--app-header-height, 64px)", // Account for app header
        height: "calc(100vh - var(--app-header-height, 64px))", // Adjust height to fit below header
        borderRight: 1,
        borderColor: "divider",
        bgcolor: "background.paper",
        zIndex: 100,
        transition: "left 0.3s ease",
      }}
    >
      {sidebarContent}
    </Box>
  );
}

// Mobile toggle button component
export function Course2SidebarToggle({ onClick }: { onClick: () => void }) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("lg"));

  if (!isMobile) return null;

  return (
    <IconButton
      onClick={onClick}
      sx={{
        position: "fixed",
        bottom: 16,
        right: 16,
        zIndex: 1100,
        bgcolor: "primary.main",
        color: "primary.contrastText",
        boxShadow: 3,
        "&:hover": {
          bgcolor: "primary.dark",
        },
      }}
    >
      <Menu />
    </IconButton>
  );
}

export default Course2Sidebar;
