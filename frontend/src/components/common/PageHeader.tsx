"use client";

import { Box, Typography, useTheme } from "@mui/material";
import { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}

/**
 * @deprecated Use PageTitle instead for consistent page headers with the signature underline effect.
 * PageTitle provides dynamic underline width, better subtitle support, and improved accessibility.
 *
 * Migration: Replace <PageHeader title="X" subtitle="Y" /> with <PageTitle title="X" description="Y" />
 */
export function PageHeader({ title, subtitle, actions }: PageHeaderProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  return (
    <Box sx={{ mb: 4 }}>
      <Box
        sx={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 2,
        }}
      >
        <Box>
          <Typography variant="h4" fontWeight={700} gutterBottom>
            {title}
          </Typography>
          {subtitle && (
            <Typography variant="body1" color="text.secondary">
              {subtitle}
            </Typography>
          )}
        </Box>
        {actions && (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              flexWrap: "wrap",
            }}
          >
            {actions}
          </Box>
        )}
      </Box>
      {/* Green accent bar */}
      <Box
        sx={{
          mt: 1.5,
          height: 3,
          borderRadius: 1.5,
          background: isDark
            ? `linear-gradient(90deg, ${theme.palette.heal.primary} 0%, ${theme.palette.heal.primaryDark} 50%, transparent 100%)`
            : `linear-gradient(90deg, ${theme.palette.heal.primary} 0%, ${theme.palette.heal.primaryHover} 50%, transparent 100%)`,
          maxWidth: 200,
        }}
      />
    </Box>
  );
}

export default PageHeader;
