"use client";

import React from "react";
import { Box, Typography, IconButton, Collapse, alpha, CircularProgress } from "@mui/material";
import {
  BookmarkBorder as BookmarkIcon,
  Bookmark as BookmarkedIcon,
  CheckCircle as CheckCircleIcon,
  RadioButtonUnchecked as RadioButtonUncheckedIcon,
} from "@mui/icons-material";
import type { TreeNode } from "@/data/sidebarData";
import { uworldColors } from "@/theme/uworldTheme";

interface TreeItemProps {
  node: TreeNode;
  level: number;
  isExpanded: boolean;
  isActive: boolean;
  isBookmarked: boolean;
  isRead: boolean;
  expandedNodes: string[];
  activeSection: string | null;
  bookmarkedIds: string[];
  readSections: string[];
  onSelectNode: (nodeId: string) => void;
  onToggleBookmark: (nodeId: string) => void;
}

const TreeItem: React.FC<TreeItemProps> = ({
  node,
  level,
  isExpanded,
  isActive,
  isBookmarked,
  isRead,
  expandedNodes,
  activeSection,
  bookmarkedIds,
  readSections,
  onSelectNode,
  onToggleBookmark,
}) => {
  const hasChildren = node.children && node.children.length > 0;
  const isTopLevel = level === 0;

  // Helper to check if node and all children are read
  const isFullyRead = React.useMemo(() => {
    const checkNode = (n: TreeNode): boolean => {
      // If leaf or no children, check simple read status
      if (!n.children || n.children.length === 0) {
        return readSections.includes(n.id);
      }
      // If parent, all children must be read (recursively)
      return n.children.every(checkNode);
    };
    return checkNode(node);
  }, [node, readSections]);

  const handleClick = () => {
    onSelectNode(node.id);
  };

  // Font size based on level
  const getFontSize = () => {
    if (isTopLevel) return "15px";
    if (level === 1) return "14px";
    return "13px";
  };

  // Font weight based on level and active state
  const getFontWeight = () => {
    if (isActive) return 600;
    if (isTopLevel) return 600;
    if (level === 1) return 500;
    return 400;
  };

  // Indentation
  const indentPx = level * 12;

  return (
    <Box data-node-id={node.id}>
      <Box
        onClick={handleClick}
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 0.5,
          py: 0.75,
          px: 1.5,
          pl: 1.5 + indentPx / 8,
          cursor: "pointer",
          borderLeft: isActive ? "3px solid" : "3px solid transparent",
          borderColor: isActive ? uworldColors.primary.main : "transparent",
          backgroundColor: isActive
            ? uworldColors.primary.subtle
            : "transparent",
          transition: "all 150ms ease-out",
          "&:hover": {
            backgroundColor: isActive
              ? uworldColors.primary.subtle
              : alpha(uworldColors.text.primary, 0.04),
          },
        }}
      >
        {/* Expand/Collapse or Progress indicator */}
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
          {isFullyRead ? (
            <CheckCircleIcon
              sx={{
                fontSize: 16,
                color: "#27AE60",
              }}
            />
          ) : !hasChildren && isActive ? (
            <CircularProgress
              size={14}
              thickness={5}
              sx={{ color: uworldColors.primary.main }}
            />
          ) : (
            <RadioButtonUncheckedIcon
              sx={{
                fontSize: 16,
                color: uworldColors.text.tertiary,
              }}
            />
          )}
        </Box>

        {/* Section title */}
        <Typography
          variant="body2"
          sx={{
            flex: 1,
            fontSize: getFontSize(),
            fontWeight: getFontWeight(),
            color: isActive
              ? uworldColors.primary.main
              : uworldColors.text.primary,
            lineHeight: 1.4,
            wordBreak: "break-word",
          }}
        >
          {node.label}
        </Typography>

        {/* Bookmark Icon - Always visible */}
        <IconButton
          size="small"
          onClick={(e) => {
            e.stopPropagation();
            onToggleBookmark(node.id);
          }}
          sx={{
            p: 0.25,
            opacity: isBookmarked ? 1 : 0.3,
            color: isBookmarked ? "#F59E0B" : uworldColors.text.secondary,
            transition: "opacity 0.2s, color 0.2s",
            "&:hover": {
              opacity: 1,
              color: "#F59E0B",
            },
          }}
        >
          {isBookmarked ? (
            <BookmarkedIcon sx={{ fontSize: 16 }} />
          ) : (
            <BookmarkIcon sx={{ fontSize: 16 }} />
          )}
        </IconButton>
      </Box>

      {/* Children */}
      {hasChildren && (
        <Collapse in={isExpanded} timeout="auto" unmountOnExit>
          <Box>
            {node.children!.map((child) => (
              <TreeItem
                key={child.id}
                node={child}
                level={level + 1}
                isExpanded={expandedNodes.includes(child.id)}
                isActive={activeSection === child.id}
                isBookmarked={bookmarkedIds.includes(child.id)}
                isRead={readSections.includes(child.id)}
                expandedNodes={expandedNodes}
                activeSection={activeSection}
                bookmarkedIds={bookmarkedIds}
                readSections={readSections}
                onSelectNode={onSelectNode}
                onToggleBookmark={onToggleBookmark}
              />
            ))}
          </Box>
        </Collapse>
      )}
    </Box>
  );
};

export default TreeItem;
