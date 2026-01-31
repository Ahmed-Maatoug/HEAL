"use client";

import React, { useMemo, useCallback, useEffect, useRef } from "react";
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
  CircularProgress,
  alpha,
} from "@mui/material";
import {
  Search as SearchIcon,
  BookmarkBorder as BookmarksIcon,
  MenuBook as ContentIcon,
  ChevronLeft as CloseIcon,
  Clear as ClearIcon,
} from "@mui/icons-material";
import { useAppSelector, useAppDispatch } from "@/store/hooks";
import {
  setSearchQuery,
  setActiveTab,
  toggleSidebar,
} from "@/store/slices/uiSlice";
import {
  setActiveSection,
  expandAllNodes,
} from "@/store/slices/navigationSlice";
import {
  initializeBookmarks,
  toggleBookmark,
} from "@/store/slices/bookmarkSlice";
import { initializeProgress } from "@/store/slices/progressSlice";
import {
  sidebarData,
  getAllNodeIds,
  findNodeById,
  type TreeNode,
} from "@/data/sidebarData";
import { tbcPulmonaireArticle } from "@/data/articleData";
import { uworldColors } from "@/theme/uworldTheme";
import TreeItem from "./TreeItem";

// Search result interface
interface SearchResult {
  id: string;
  title: string;
  snippet: string;
  sectionId: string;
}

const Sidebar: React.FC = () => {
  const dispatch = useAppDispatch();
  const { searchQuery, activeTab, sidebarWidth } = useAppSelector(
    (state) => state.ui
  );
  const { activeSection, expandedNodes } = useAppSelector(
    (state) => state.navigation
  );
  const { bookmarkedIds } = useAppSelector((state) => state.bookmarks);
  const { readSections } = useAppSelector((state) => state.progress);

  // Ref for the tree content container to auto-scroll
  const treeContainerRef = useRef<HTMLDivElement>(null);

  // isSearching state for loading indicator (computed from query length)
  const isSearching = searchQuery.length >= 2 && searchQuery.length < 3;

  // Initialize bookmarks and progress from localStorage on mount
  useEffect(() => {
    dispatch(initializeBookmarks());
    dispatch(initializeProgress());

    // Auto-expand all course nodes on first mount so everything is visible
    if (expandedNodes.length === 0) {
      const allIds = getAllNodeIds(sidebarData);
      dispatch(expandAllNodes(allIds));
    }
  }, [dispatch, expandedNodes.length]);

  // Auto-expand parent nodes and scroll to active section when it changes
  useEffect(() => {
    if (!activeSection) return;

    // Scroll the sidebar to show the active item after a short delay for expansion animation
    const scrollTimeout = setTimeout(() => {
      if (treeContainerRef.current) {
        const activeElement = treeContainerRef.current.querySelector(
          `[data-node-id="${activeSection}"]`
        );
        if (activeElement) {
          activeElement.scrollIntoView({
            behavior: "smooth",
            block: "center",
          });
        }
      }
    }, 150);

    return () => clearTimeout(scrollTimeout);
  }, [activeSection, dispatch]);

  // Dynamic content search - search through actual course content
  const computedSearchResults = useMemo(() => {
    if (!searchQuery.trim() || searchQuery.length < 2) {
      return [];
    }

    const results: SearchResult[] = [];
    const query = searchQuery.toLowerCase();

    // Search through article sections and content
    const searchSection = (
      section: (typeof tbcPulmonaireArticle.sections)[0],
      parentTitle = ""
    ) => {
      const sectionTitle = section.title || parentTitle;

      // Search in section content blocks
      section.content.forEach((block) => {
        if ("content" in block && typeof block.content === "string") {
          const content = block.content.toLowerCase();
          if (content.includes(query)) {
            // Get snippet around the match
            const index = content.indexOf(query);
            const start = Math.max(0, index - 40);
            const end = Math.min(content.length, index + query.length + 60);
            const snippet =
              (start > 0 ? "..." : "") +
              block.content.slice(start, end) +
              (end < content.length ? "..." : "");

            results.push({
              id: block.id,
              title: sectionTitle,
              snippet,
              sectionId: section.id,
            });
          }
        }

        // Search in list items
        if ("items" in block && Array.isArray(block.items)) {
          block.items.forEach((item) => {
            if (item.content.toLowerCase().includes(query)) {
              const snippet =
                item.content.length > 100
                  ? item.content.slice(0, 100) + "..."
                  : item.content;
              results.push({
                id: item.id,
                title: sectionTitle,
                snippet,
                sectionId: section.id,
              });
            }
          });
        }
      });

      // Recursively search subsections
      section.subsections?.forEach((sub) => searchSection(sub, sectionTitle));
    };

    tbcPulmonaireArticle.sections.forEach((section) => searchSection(section));

    return results.slice(0, 15); // Limit to 15 results
  }, [searchQuery]);

  // Filter nodes based on search query (for navigation tree)
  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return sidebarData;

    const filterNodes = (nodes: TreeNode[]): TreeNode[] => {
      return nodes.reduce<TreeNode[]>((acc, node) => {
        const matchesSearch = node.label
          .toLowerCase()
          .includes(searchQuery.toLowerCase());
        const filteredChildren = node.children
          ? filterNodes(node.children)
          : [];

        if (matchesSearch || filteredChildren.length > 0) {
          acc.push({
            ...node,
            children:
              filteredChildren.length > 0 ? filteredChildren : node.children,
          });
        }
        return acc;
      }, []);
    };

    return filterNodes(sidebarData);
  }, [searchQuery]);

  // Get bookmarked items from Redux state
  const bookmarkedItems = useMemo(() => {
    return bookmarkedIds
      .map((id) => findNodeById(sidebarData, id))
      .filter((node): node is TreeNode => node !== undefined);
  }, [bookmarkedIds]);

  const handleClearSearch = useCallback(() => {
    dispatch(setSearchQuery(""));
  }, [dispatch]);

  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      dispatch(setSearchQuery(e.target.value));
    },
    [dispatch]
  );

  const handleTabChange = useCallback(
    (_: React.SyntheticEvent, newValue: "content" | "bookmarks") => {
      dispatch(setActiveTab(newValue));
    },
    [dispatch]
  );

  const handleSelectNode = useCallback(
    (nodeId: string) => {
      dispatch(setActiveSection(nodeId));
      // Smooth scroll to section
      const element = document.getElementById(nodeId);
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    },
    [dispatch]
  );

  const handleToggleBookmark = useCallback(
    (nodeId: string) => {
      dispatch(toggleBookmark(nodeId));
    },
    [dispatch]
  );

  const handleCloseSidebar = useCallback(() => {
    dispatch(toggleSidebar());
  }, [dispatch]);

  // Handle search result click
  const handleSearchResultClick = useCallback(
    (sectionId: string) => {
      dispatch(setActiveSection(sectionId));
      dispatch(setSearchQuery(""));
      const element = document.getElementById(sectionId);
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    },
    [dispatch]
  );

  return (
    <Box
      sx={{
        width: Math.max(sidebarWidth, 280),
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        backgroundColor: uworldColors.background.paper,
        borderRight: `1px solid ${uworldColors.border.default}`,
        position: "fixed",
        left: "var(--app-sidebar-width, 0px)",
        top: 0,
        zIndex: 100,
        transition: "left 0.3s ease",
      }}
    >
      {/* Header */}
      <Box
        sx={{
          p: 2,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderBottom: `1px solid ${uworldColors.border.default}`,
        }}
      >
        <Typography
          variant="h6"
          sx={{
            fontWeight: 600,
            fontSize: "14px",
            color: uworldColors.text.primary,
          }}
        >
          Table of Contents
        </Typography>
        <IconButton
          size="small"
          onClick={handleCloseSidebar}
          sx={{
            color: uworldColors.text.secondary,
            "&:hover": {
              backgroundColor: uworldColors.primary.subtle,
              color: uworldColors.primary.main,
            },
          }}
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </Box>

      {/* Search Bar */}
      <Box sx={{ p: 1.5, pb: 1 }}>
        <TextField
          fullWidth
          size="small"
          placeholder="Search in course content..."
          value={searchQuery}
          onChange={handleSearchChange}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon
                  sx={{ color: uworldColors.text.secondary, fontSize: 20 }}
                />
              </InputAdornment>
            ),
            endAdornment: searchQuery && (
              <InputAdornment position="end">
                {isSearching ? (
                  <CircularProgress
                    size={18}
                    sx={{ color: uworldColors.primary.main }}
                  />
                ) : (
                  <IconButton size="small" onClick={handleClearSearch}>
                    <ClearIcon
                      sx={{ fontSize: 18, color: uworldColors.text.secondary }}
                    />
                  </IconButton>
                )}
              </InputAdornment>
            ),
            sx: {
              backgroundColor: uworldColors.background.default,
              "& .MuiOutlinedInput-notchedOutline": {
                borderColor: uworldColors.border.default,
              },
              "&:hover .MuiOutlinedInput-notchedOutline": {
                borderColor: uworldColors.primary.main,
              },
              "& input": {
                color: uworldColors.text.primary,
              },
              "& input::placeholder": {
                color: uworldColors.text.secondary,
                opacity: 1,
              },
            },
          }}
        />
      </Box>

      {/* Dynamic Search Results */}
      {computedSearchResults.length > 0 && (
        <Box
          sx={{
            maxHeight: 300,
            overflowY: "auto",
            borderBottom: `1px solid ${uworldColors.border.default}`,
            backgroundColor: alpha(uworldColors.primary.main, 0.04),
          }}
        >
          <Typography
            variant="caption"
            sx={{
              px: 2,
              py: 1,
              display: "block",
              color: uworldColors.text.secondary,
              fontWeight: 600,
              fontSize: "0.8rem",
            }}
          >
            {computedSearchResults.length} results found
          </Typography>
          <List dense disablePadding>
            {computedSearchResults.map((result) => (
              <ListItem key={result.id} disablePadding>
                <ListItemButton
                  onClick={() => handleSearchResultClick(result.sectionId)}
                  sx={{
                    py: 1,
                    px: 2,
                    "&:hover": {
                      backgroundColor: alpha(uworldColors.primary.main, 0.08),
                    },
                  }}
                >
                  <ListItemText
                    primary={result.title}
                    secondary={
                      <Typography
                        component="span"
                        variant="body2"
                        sx={{
                          color: uworldColors.text.secondary,
                          fontSize: "0.85rem",
                          display: "-webkit-box",
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden",
                        }}
                        dangerouslySetInnerHTML={{
                          __html: result.snippet.replace(
                            new RegExp(`(${searchQuery})`, "gi"),
                            `<mark style="background-color: #FFEB3B; color: ${uworldColors.text.primary}; padding: 0 2px; border-radius: 2px;">$1</mark>`
                          ),
                        }}
                      />
                    }
                    primaryTypographyProps={{
                      fontWeight: 600,
                      color: uworldColors.primary.main,
                      fontSize: "0.9rem",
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
          borderBottom: `1px solid ${uworldColors.border.default}`,
        }}
      >
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          sx={{
            minHeight: 44,
            "& .MuiTabs-indicator": {
              backgroundColor: uworldColors.primary.main,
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
              fontSize: "0.875rem",
              color: uworldColors.text.secondary,
              "&.Mui-selected": {
                color: uworldColors.primary.main,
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
              fontSize: "0.875rem",
              color: uworldColors.text.secondary,
              "&.Mui-selected": {
                color: uworldColors.primary.main,
              },
            }}
          />
        </Tabs>
      </Box>

      {/* Expand/Collapse Controls */}

      {/* Tree Content */}
      <Box
        ref={treeContainerRef}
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
            backgroundColor: alpha(uworldColors.text.primary, 0.2),
            borderRadius: "3px",
            "&:hover": {
              backgroundColor: alpha(uworldColors.text.primary, 0.3),
            },
          },
        }}
      >
        {activeTab === "content" ? (
          filteredData.length > 0 ? (
            filteredData.map((node) => (
              <TreeItem
                key={node.id}
                node={node}
                level={0}
                isExpanded={expandedNodes.includes(node.id)}
                isActive={activeSection === node.id}
                isBookmarked={bookmarkedIds.includes(node.id)}
                isRead={readSections.includes(node.id)}
                expandedNodes={expandedNodes}
                activeSection={activeSection}
                bookmarkedIds={bookmarkedIds}
                readSections={readSections}
                onSelectNode={handleSelectNode}
                onToggleBookmark={handleToggleBookmark}
              />
            ))
          ) : (
            <Box sx={{ p: 3, textAlign: "center" }}>
              <Typography
                sx={{ color: uworldColors.text.secondary }}
                variant="body2"
              >
                No results found for &quot;{searchQuery}&quot;
              </Typography>
            </Box>
          )
        ) : bookmarkedItems.length > 0 ? (
          bookmarkedItems.map((node) => (
            <TreeItem
              key={node.id}
              node={node}
              level={0}
              isExpanded={false}
              isActive={activeSection === node.id}
              isBookmarked={bookmarkedIds.includes(node.id)}
              isRead={readSections.includes(node.id)}
              expandedNodes={expandedNodes}
              activeSection={activeSection}
              bookmarkedIds={bookmarkedIds}
              readSections={readSections}
              onSelectNode={handleSelectNode}
              onToggleBookmark={handleToggleBookmark}
            />
          ))
        ) : (
          <Box sx={{ p: 3, textAlign: "center" }}>
            <Typography
              sx={{ color: uworldColors.text.secondary }}
              variant="body2"
            >
              No bookmarks yet
            </Typography>
            <Typography
              sx={{
                color: uworldColors.text.tertiary,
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
};

export default Sidebar;
