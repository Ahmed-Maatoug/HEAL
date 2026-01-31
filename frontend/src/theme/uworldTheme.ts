"use client";

import { createTheme, type ThemeOptions } from "@mui/material/styles";

/**
 * UWorld Medical Library Theme
 * Professional blue/white color scheme matching UWorld's interface
 * Clean, minimal design with subtle shadows and smooth transitions
 */

// UWorld Color Palette
const uworldColors = {
  // Primary Blues (UWorld signature)
  primary: {
    main: "#0066CC",
    hover: "#0052A3",
    light: "#4A90E2",
    subtle: "rgba(0, 102, 204, 0.08)",
    contrastText: "#FFFFFF",
  },

  // Status Colors
  success: "#27AE60",
  error: "#E74C3C",
  warning: "#F39C12",
  info: "#3498DB",

  // Neutrals (Clean White Background)
  background: {
    default: "#FFFFFF",
    paper: "#F8F9FA",
    toolbar: "#FAFBFC",
  },

  // Text Colors
  text: {
    primary: "#1A1A1A",
    secondary: "#666666",
    tertiary: "#999999",
    muted: "#CCCCCC",
  },

  // Borders & Dividers
  border: {
    default: "#E0E0E0",
    light: "#EEEEEE",
    focus: "#0066CC",
  },

  // Highlight Colors (User-facing)
  highlights: {
    yellow: {
      bg: "rgba(255, 235, 59, 0.4)",
      border: "#FDD835",
    },
    blue: {
      bg: "rgba(63, 81, 181, 0.2)",
      border: "#3F51B5",
    },
    green: {
      bg: "rgba(76, 175, 80, 0.2)",
      border: "#4CAF50",
    },
    pink: {
      bg: "rgba(233, 30, 99, 0.15)",
      border: "#E91E63",
    },
  },
};

// Typography configuration
const uworldTypography = {
  fontFamily: '"Open Sans", "Inter", "Roboto", "Helvetica", "Arial", sans-serif',
  h1: {
    fontSize: "2rem",      // 32px
    fontWeight: 700,
    lineHeight: 1.2,
    letterSpacing: "-0.01em",
  },
  h2: {
    fontSize: "1.5rem",    // 24px
    fontWeight: 600,
    lineHeight: 1.3,
  },
  h3: {
    fontSize: "1.125rem",  // 18px
    fontWeight: 600,
    lineHeight: 1.4,
  },
  h4: {
    fontSize: "1rem",      // 16px
    fontWeight: 600,
    lineHeight: 1.5,
  },
  h5: {
    fontSize: "0.875rem",  // 14px
    fontWeight: 600,
    lineHeight: 1.5,
  },
  h6: {
    fontSize: "0.8125rem", // 13px
    fontWeight: 600,
    lineHeight: 1.5,
  },
  body1: {
    fontSize: "1rem",      // 16px
    lineHeight: 1.6,
  },
  body2: {
    fontSize: "0.875rem",  // 14px
    lineHeight: 1.5,
  },
  caption: {
    fontSize: "0.75rem",   // 12px
    lineHeight: 1.4,
  },
  button: {
    textTransform: "none" as const,
    fontWeight: 600,
  },
};

// UWorld Theme Configuration
const uworldThemeOptions: ThemeOptions = {
  palette: {
    mode: "light",
    primary: {
      main: uworldColors.primary.main,
      light: uworldColors.primary.light,
      dark: uworldColors.primary.hover,
      contrastText: uworldColors.primary.contrastText,
    },
    secondary: {
      main: "#6B7280",
      light: "#9CA3AF",
      dark: "#4B5563",
      contrastText: "#FFFFFF",
    },
    success: {
      main: uworldColors.success,
      light: "#2ECC71",
      dark: "#229954",
      contrastText: "#FFFFFF",
    },
    error: {
      main: uworldColors.error,
      light: "#EC7063",
      dark: "#C0392B",
      contrastText: "#FFFFFF",
    },
    warning: {
      main: uworldColors.warning,
      light: "#F4D03F",
      dark: "#D68910",
      contrastText: "#FFFFFF",
    },
    info: {
      main: uworldColors.info,
      light: "#5DADE2",
      dark: "#2874A6",
      contrastText: "#FFFFFF",
    },
    background: {
      default: uworldColors.background.default,
      paper: uworldColors.background.paper,
    },
    text: {
      primary: uworldColors.text.primary,
      secondary: uworldColors.text.secondary,
    },
    divider: uworldColors.border.default,
  },
  typography: uworldTypography,
  shape: {
    borderRadius: 4, // Minimal rounded corners (UWorld style)
  },
  components: {
    // Base styles
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: uworldColors.background.default,
          color: uworldColors.text.primary,
        },
      },
    },

    // Button styles (minimal, no gradients)
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 4,
          padding: "8px 16px",
          fontWeight: 600,
          textTransform: "none",
          boxShadow: "none",
          "&:hover": {
            boxShadow: "none",
          },
        },
        contained: {
          backgroundColor: uworldColors.primary.main,
          color: "#FFFFFF",
          "&:hover": {
            backgroundColor: uworldColors.primary.hover,
          },
        },
        outlined: {
          borderColor: uworldColors.border.default,
          color: uworldColors.primary.main,
          "&:hover": {
            borderColor: uworldColors.primary.main,
            backgroundColor: uworldColors.primary.subtle,
          },
        },
        text: {
          color: uworldColors.primary.main,
          "&:hover": {
            backgroundColor: uworldColors.primary.subtle,
          },
        },
      },
    },

    // Card styles (subtle shadow)
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 6,
          border: `1px solid ${uworldColors.border.light}`,
          backgroundColor: uworldColors.background.paper,
          boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
        },
      },
    },

    // Paper styles
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
          backgroundColor: uworldColors.background.paper,
        },
        elevation1: {
          boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
        },
        elevation2: {
          boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
        },
        elevation3: {
          boxShadow: "0 4px 12px rgba(0,0,0,0.12)",
        },
      },
    },

    // TextField styles
    MuiTextField: {
      styleOverrides: {
        root: {
          "& .MuiOutlinedInput-root": {
            borderRadius: 4,
            backgroundColor: uworldColors.background.paper,
            "& fieldset": {
              borderColor: uworldColors.border.default,
            },
            "&:hover fieldset": {
              borderColor: uworldColors.border.focus,
            },
            "&.Mui-focused fieldset": {
              borderColor: uworldColors.border.focus,
              borderWidth: 2,
            },
          },
        },
      },
    },

    // IconButton styles
    MuiIconButton: {
      styleOverrides: {
        root: {
          color: uworldColors.text.secondary,
          "&:hover": {
            backgroundColor: uworldColors.primary.subtle,
            color: uworldColors.primary.main,
          },
        },
      },
    },

    // Tooltip styles
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: uworldColors.text.primary,
          color: "#FFFFFF",
          fontSize: "0.75rem",
          borderRadius: 4,
        },
      },
    },

    // Tabs styles
    MuiTabs: {
      styleOverrides: {
        root: {
          borderBottom: `1px solid ${uworldColors.border.light}`,
        },
        indicator: {
          backgroundColor: uworldColors.primary.main,
          height: 3,
        },
      },
    },

    // Tab styles
    MuiTab: {
      styleOverrides: {
        root: {
          textTransform: "none",
          fontWeight: 600,
          fontSize: "0.875rem",
          "&.Mui-selected": {
            color: uworldColors.primary.main,
          },
        },
      },
    },

    // Divider styles
    MuiDivider: {
      styleOverrides: {
        root: {
          borderColor: uworldColors.border.light,
        },
      },
    },

    // AppBar styles
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: uworldColors.background.toolbar,
          color: uworldColors.text.primary,
          boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
        },
      },
    },
  },
};

export const uworldTheme = createTheme(uworldThemeOptions);

// Export color constants for use in components
export { uworldColors };
