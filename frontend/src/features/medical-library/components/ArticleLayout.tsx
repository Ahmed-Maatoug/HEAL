"use client";

import { type ReactNode } from "react";
import { Box, Container } from "@mui/material";
import { useAppSelector } from "@/store/hooks";

interface ArticleLayoutProps {
  children: ReactNode;
  sidebar: ReactNode;
  toolbar: ReactNode;
  notesPanel?: ReactNode;
}

/**
 * ArticleLayout - Main container for medical library article view
 * Three-column responsive layout: Sidebar | Content | Notes Panel
 */
export default function ArticleLayout({
  children,
  sidebar,
  toolbar,
  notesPanel,
}: ArticleLayoutProps) {
  const sidebarCollapsed = useAppSelector(
    (state) => state.medicalLibrary.sidebarCollapsed
  );
  const notesPanelOpen = useAppSelector(
    (state) => state.medicalLibrary.notesPanelOpen
  );

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        minHeight: "100vh",
        backgroundColor: "background.default",
      }}
    >
      {/* Toolbar - Fixed at top */}
      <Box
        sx={{
          position: "sticky",
          top: 0,
          zIndex: 1000,
          backgroundColor: "background.toolbar",
          borderBottom: "1px solid",
          borderColor: "divider",
          boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
        }}
      >
        {toolbar}
      </Box>

      {/* Main Content Area */}
      <Box
        sx={{
          display: "flex",
          flex: 1,
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Sidebar - Left Navigation */}
        <Box
          sx={{
            width: sidebarCollapsed ? 0 : { xs: 0, md: 280 },
            flexShrink: 0,
            transition: "width 300ms ease-out",
            overflow: "hidden",
            borderRight: sidebarCollapsed ? "none" : "1px solid",
            borderColor: "divider",
            backgroundColor: "background.paper",
            boxShadow: sidebarCollapsed
              ? "none"
              : "2px 0 8px rgba(0,0,0,0.05)",
          }}
        >
          {sidebar}
        </Box>

        {/* Article Content - Center */}
        <Box
          sx={{
            flex: 1,
            overflowY: "auto",
            overflowX: "hidden",
            display: "flex",
            justifyContent: "center",
          }}
        >
          <Container
            maxWidth="md"
            sx={{
              py: { xs: 3, md: 4 },
              px: { xs: 2, md: 4 },
            }}
          >
            {children}
          </Container>
        </Box>

        {/* Notes Panel - Right (Optional) */}
        {notesPanelOpen && notesPanel && (
          <Box
            sx={{
              width: { xs: "100%", md: 320 },
              flexShrink: 0,
              borderLeft: "1px solid",
              borderColor: "divider",
              backgroundColor: "background.paper",
              overflowY: "auto",
              position: { xs: "fixed", md: "relative" },
              right: 0,
              top: { xs: 64, md: 0 },
              bottom: 0,
              zIndex: { xs: 999, md: 0 },
              boxShadow: { xs: "-4px 0 12px rgba(0,0,0,0.15)", md: "none" },
            }}
          >
            {notesPanel}
          </Box>
        )}
      </Box>
    </Box>
  );
}
