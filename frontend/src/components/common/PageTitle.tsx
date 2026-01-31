"use client";

import { Box, Typography, useTheme } from "@mui/material";
import { ReactNode, useRef, useState, useLayoutEffect } from "react";

interface PageTitleProps {
  title: string;
  subtitle?: string | ReactNode;
  description?: string;
  actions?: ReactNode;
  underlineWidthPercent?: number; // percentage of title width (default: 50)
}

export function PageTitle({
  title,
  subtitle,
  description,
  actions,
  underlineWidthPercent = 50,
}: PageTitleProps) {
  const theme = useTheme();
  const titleRef = useRef<HTMLSpanElement>(null);
  const [underlineWidth, setUnderlineWidth] = useState(60);

  useLayoutEffect(() => {
    if (titleRef.current) {
      const titleWidth = titleRef.current.offsetWidth;
      const calculatedWidth = Math.min(
        200,
        Math.max(40, titleWidth * (underlineWidthPercent / 100))
      );
      setUnderlineWidth(calculatedWidth);
    }
  }, [title, underlineWidthPercent]);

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
          <Typography
            variant="h4"
            sx={{
              fontWeight: 700,
              color: (theme as any).palette.heal?.textPrimary || theme.palette.text.primary,
              mb: 0.5,
            }}
          >
            <Box component="span" ref={titleRef}>
              {title}
            </Box>
            {subtitle && (
              <Box
                component="span"
                sx={{
                  color: (theme as any).palette.heal?.textMuted || theme.palette.text.secondary,
                  fontWeight: 400,
                  fontSize: "1rem",
                  ml: 1.5,
                }}
              >
                {typeof subtitle === "string" ? `/ ${subtitle}` : subtitle}
              </Box>
            )}
          </Typography>
          <Box
            sx={{
              width: underlineWidth,
              height: 3,
              background:
                theme.palette.mode === "dark"
                  ? `linear-gradient(90deg, ${(theme as any).palette.heal?.primary || theme.palette.primary.main} 0%, ${(theme as any).palette.heal?.primaryDark || theme.palette.primary.dark} 50%, transparent 100%)`
                  : `linear-gradient(90deg, ${(theme as any).palette.heal?.primary || theme.palette.primary.main} 0%, ${(theme as any).palette.heal?.primaryHover || theme.palette.primary.light} 50%, transparent 100%)`,
              borderRadius: 1.5,
              transition: "width 0.3s ease",
              willChange: "width",
              transform: "translateZ(0)",
            }}
          />
          {description && (
            <Typography
              variant="body2"
              sx={{
                mt: 1.5,
                color: (theme as any).palette.heal?.textSecondary || theme.palette.text.secondary,
              }}
            >
              {description}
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
    </Box>
  );
}

export default PageTitle;
