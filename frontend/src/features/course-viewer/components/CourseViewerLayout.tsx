"use client";

import React from "react";
import { Box, Slide } from "@mui/material";
import { useAppSelector } from "@/store/hooks";
import Sidebar from "./Sidebar";
import Header from "./Header";
import { uworldColors } from "@/theme/uworldTheme";

interface CourseViewerLayoutProps {
  children: React.ReactNode;
}

const CourseViewerLayout: React.FC<CourseViewerLayoutProps> = ({
  children,
}) => {
  const { sidebarOpen, sidebarWidth } = useAppSelector((state) => state.ui);
  const effectiveSidebarWidth = Math.max(sidebarWidth, 280);

  return (
    <Box
      sx={{
        display: "flex",
        minHeight: "100vh",
        backgroundColor: uworldColors.background.default,
      }}
    >
      {/* Sidebar with slide animation */}
      <Slide direction="right" in={sidebarOpen} mountOnEnter unmountOnExit>
        <Box>
          <Sidebar />
        </Box>
      </Slide>

      {/* Main Content Area */}
      <Box
        sx={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          marginLeft: sidebarOpen ? `${effectiveSidebarWidth}px` : 0,
          transition: "margin-left 300ms ease-out",
          minHeight: "100vh",
          backgroundColor: uworldColors.background.default,
        }}
      >
        {/* Header with breadcrumbs */}
        <Header />

        {/* Scrollable Content */}
        <Box
          component="main"
          sx={{
            flex: 1,
            overflowY: "auto",
            overflowX: "hidden",
            backgroundColor: uworldColors.background.default,
          }}
        >
          {children}
        </Box>
      </Box>
    </Box>
  );
};

export default CourseViewerLayout;
