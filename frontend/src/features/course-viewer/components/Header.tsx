"use client";

import React from "react";
import {
  Box,
  Typography,
  IconButton,
  Breadcrumbs,
  Link as MuiLink,
} from "@mui/material";
import {
  Menu as MenuIcon,
  NavigateNext as NavigateNextIcon,
  Home as HomeIcon,
} from "@mui/icons-material";
import { useAppSelector, useAppDispatch } from "@/store/hooks";
import { toggleSidebar } from "@/store/slices/uiSlice";
import { setActiveSection } from "@/store/slices/navigationSlice";
import { getBreadcrumbPath, sidebarData } from "@/data/sidebarData";
import { uworldColors } from "@/theme/uworldTheme";

const Header: React.FC = () => {
  const dispatch = useAppDispatch();
  const { sidebarOpen } = useAppSelector((state) => state.ui);
  const { activeSection } = useAppSelector((state) => state.navigation);

  const breadcrumbPath = activeSection
    ? getBreadcrumbPath(sidebarData, activeSection)
    : null;

  const handleToggleSidebar = () => {
    dispatch(toggleSidebar());
  };

  const handleBreadcrumbClick = (nodeId: string) => {
    dispatch(setActiveSection(nodeId));
    const element = document.getElementById(nodeId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <Box
      sx={{
        height: 56,
        minHeight: 56,
        maxHeight: 56,
        display: "flex",
        alignItems: "center",
        gap: 2,
        px: 2,
        backgroundColor: uworldColors.background.default,
        borderBottom: `1px solid ${uworldColors.border.default}`,
        position: "sticky",
        top: 0,
        zIndex: 50,
        flexShrink: 0,
      }}
    >
      {/* Menu Toggle (visible when sidebar is closed) */}
      {!sidebarOpen && (
        <IconButton
          onClick={handleToggleSidebar}
          sx={{
            color: uworldColors.text.secondary,
            "&:hover": {
              backgroundColor: uworldColors.primary.subtle,
              color: uworldColors.primary.main,
            },
          }}
        >
          <MenuIcon />
        </IconButton>
      )}

      {/* Breadcrumbs */}
      <Breadcrumbs
        separator={
          <NavigateNextIcon
            sx={{ fontSize: 18, color: uworldColors.text.muted }}
          />
        }
        sx={{
          flex: 1,
          "& .MuiBreadcrumbs-ol": {
            flexWrap: "nowrap",
          },
        }}
      >
        <MuiLink
          component="button"
          underline="hover"
          onClick={() => handleBreadcrumbClick("course-72")}
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 0.5,
            color: uworldColors.text.secondary,
            fontSize: "0.875rem",
            fontWeight: 500,
            cursor: "pointer",
            "&:hover": {
              color: uworldColors.primary.main,
            },
          }}
        >
          <HomeIcon sx={{ fontSize: 18 }} />
          Course
        </MuiLink>

        {breadcrumbPath &&
          breadcrumbPath.slice(1).map((node, index, arr) => {
            const isLast = index === arr.length - 1;
            return isLast ? (
              <Typography
                key={node.id}
                sx={{
                  color: uworldColors.primary.main,
                  fontSize: "0.875rem",
                  fontWeight: 600,
                  maxWidth: 300,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {node.label}
              </Typography>
            ) : (
              <MuiLink
                key={node.id}
                component="button"
                underline="hover"
                onClick={() => handleBreadcrumbClick(node.id)}
                sx={{
                  color: uworldColors.text.secondary,
                  fontSize: "0.875rem",
                  fontWeight: 500,
                  cursor: "pointer",
                  maxWidth: 200,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  "&:hover": {
                    color: uworldColors.primary.main,
                  },
                }}
              >
                {node.label}
              </MuiLink>
            );
          })}
      </Breadcrumbs>
    </Box>
  );
};

export default Header;
