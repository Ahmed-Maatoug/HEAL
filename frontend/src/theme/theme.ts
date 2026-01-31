"use client";

import { createTheme, type ThemeOptions } from "@mui/material/styles";

// Extend MUI's Palette interface to include HEAL colors
declare module "@mui/material/styles" {
  interface Palette {
    heal: {
      primary: string;
      primaryHover: string;
      primaryDark: string;
      primaryGlow: string;
      primaryShadow: string;
      primarySubtle: string;
      bgPrimary: string;
      bgSecondary: string;
      bgTertiary: string;
      bgGradient: string;
      bgGradientImmersive: string;
      surface: string;
      surfaceHover: string;
      surfaceSubtle: string;
      border: string;
      borderHover: string;
      borderFocus: string;
      textPrimary: string;
      textSecondary: string;
      textTertiary: string;
      textMuted: string;
      icon: string;
      iconHover: string;
      iconActive: string;
      glowSm: string;
      glowMd: string;
      glowLg: string;
    };
  }
  interface PaletteOptions {
    heal?: {
      primary?: string;
      primaryHover?: string;
      primaryDark?: string;
      primaryGlow?: string;
      primaryShadow?: string;
      primarySubtle?: string;
      bgPrimary?: string;
      bgSecondary?: string;
      bgTertiary?: string;
      bgGradient?: string;
      bgGradientImmersive?: string;
      surface?: string;
      surfaceHover?: string;
      surfaceSubtle?: string;
      border?: string;
      borderHover?: string;
      borderFocus?: string;
      textPrimary?: string;
      textSecondary?: string;
      textTertiary?: string;
      textMuted?: string;
      icon?: string;
      iconHover?: string;
      iconActive?: string;
      glowSm?: string;
      glowMd?: string;
      glowLg?: string;
    };
  }
}

// HEAL Design System - Dark Theme Palette
const healDarkPalette = {
  primary: "#2dd4a8",
  primaryHover: "#25b892",
  primaryDark: "#1a9d7a",
  primaryGlow: "rgba(45, 212, 168, 0.4)",
  primaryShadow: "rgba(45, 212, 168, 0.35)",
  primarySubtle: "rgba(45, 212, 168, 0.1)",
  bgPrimary: "#0d3d2d",
  bgSecondary: "#145c44",
  bgTertiary: "#0a2e22",
  bgGradient:
    "linear-gradient(160deg, #1a6b50 0%, #125a42 30%, #0d3d2d 70%, #0a2e22 100%)",
  bgGradientImmersive:
    "radial-gradient(ellipse at 20% 0%, rgba(45, 212, 168, 0.08) 0%, transparent 50%), " +
    "radial-gradient(ellipse at 80% 100%, rgba(16, 185, 129, 0.05) 0%, transparent 50%), " +
    "linear-gradient(160deg, #1a6b50 0%, #125a42 25%, #0d3d2d 50%, #0a2e22 75%, #071c15 100%)",
  surface: "rgba(255, 255, 255, 0.1)",
  surfaceHover: "rgba(255, 255, 255, 0.15)",
  surfaceSubtle: "rgba(255, 255, 255, 0.05)",
  border: "rgba(255, 255, 255, 0.1)",
  borderHover: "rgba(255, 255, 255, 0.2)",
  borderFocus: "#2dd4a8",
  textPrimary: "#ffffff",
  textSecondary: "rgba(255, 255, 255, 0.9)",
  textTertiary: "rgba(255, 255, 255, 0.7)",
  textMuted: "rgba(255, 255, 255, 0.5)",
  icon: "rgba(255, 255, 255, 0.5)",
  iconHover: "rgba(255, 255, 255, 1)",
  iconActive: "#2dd4a8",
  glowSm: "0 0 10px rgba(45, 212, 168, 0.2)",
  glowMd: "0 0 20px rgba(45, 212, 168, 0.3)",
  glowLg: "0 0 30px rgba(45, 212, 168, 0.4)",
};

// HEAL Design System - Light Theme Palette
const healLightPalette = {
  primary: "#0f9d7a",
  primaryHover: "#0d8a6b",
  primaryDark: "#0a7860",
  primaryGlow: "rgba(15, 157, 122, 0.3)",
  primaryShadow: "rgba(15, 157, 122, 0.25)",
  primarySubtle: "rgba(15, 157, 122, 0.08)",
  bgPrimary: "#f8fdfb",
  bgSecondary: "#eef7f4",
  bgTertiary: "#e5f2ed",
  bgGradient: "linear-gradient(160deg, #f8fdfb 0%, #eef7f4 50%, #e5f2ed 100%)",
  bgGradientImmersive:
    "radial-gradient(ellipse at 20% 0%, rgba(15, 157, 122, 0.06) 0%, transparent 50%), " +
    "radial-gradient(ellipse at 80% 100%, rgba(16, 185, 129, 0.04) 0%, transparent 50%), " +
    "linear-gradient(160deg, #f0fdf4 0%, #dcfce7 25%, #d1fae5 50%, #ecfdf5 75%, #f8fdfb 100%)",
  surface: "rgba(255, 255, 255, 0.9)",
  surfaceHover: "rgba(255, 255, 255, 1)",
  surfaceSubtle: "rgba(255, 255, 255, 0.7)",
  border: "rgba(15, 157, 122, 0.15)",
  borderHover: "rgba(15, 157, 122, 0.25)",
  borderFocus: "#0f9d7a",
  textPrimary: "#0a2a1f",
  textSecondary: "#1a4a3a",
  textTertiary: "#3d6a5a",
  textMuted: "#6a8f80",
  icon: "#6a8f80",
  iconHover: "#3d6a5a",
  iconActive: "#0f9d7a",
  glowSm: "0 0 10px rgba(15, 157, 122, 0.15)",
  glowMd: "0 0 20px rgba(15, 157, 122, 0.2)",
  glowLg: "0 0 30px rgba(15, 157, 122, 0.3)",
};

// Status colors (shared between themes)
const statusColors = {
  success: {
    main: "#22c55e",
    light: "#4ade80",
    dark: "#16a34a",
    contrastText: "#ffffff",
  },
  error: {
    main: "#ef4444",
    light: "#f87171",
    dark: "#dc2626",
    contrastText: "#ffffff",
  },
  warning: {
    main: "#f59e0b",
    light: "#fbbf24",
    dark: "#d97706",
    contrastText: "#ffffff",
  },
  info: {
    main: "#3b82f6",
    light: "#60a5fa",
    dark: "#2563eb",
    contrastText: "#ffffff",
  },
};

// HEAL Typography - Plus Jakarta Sans
const healTypography = {
  fontFamily:
    '"Plus Jakarta Sans", "Inter", "Roboto", "Helvetica", "Arial", sans-serif',
  h1: {
    fontSize: "2.75rem",
    fontWeight: 700,
    lineHeight: 1.2,
    letterSpacing: "-0.02em",
  },
  h2: {
    fontSize: "2.25rem",
    fontWeight: 700,
    lineHeight: 1.25,
    letterSpacing: "-0.01em",
  },
  h3: {
    fontSize: "1.75rem",
    fontWeight: 600,
    lineHeight: 1.3,
  },
  h4: {
    fontSize: "1.5rem",
    fontWeight: 600,
    lineHeight: 1.35,
  },
  h5: {
    fontSize: "1.25rem",
    fontWeight: 600,
    lineHeight: 1.4,
  },
  h6: {
    fontSize: "1rem",
    fontWeight: 600,
    lineHeight: 1.5,
  },
  body1: {
    fontSize: "1rem",
    lineHeight: 1.6,
  },
  body2: {
    fontSize: "0.875rem",
    lineHeight: 1.5,
  },
  caption: {
    fontSize: "0.75rem",
    lineHeight: 1.4,
  },
  button: {
    textTransform: "none" as const,
    fontWeight: 600,
  },
};

// Dark theme configuration (HEAL)
const darkThemeOptions: ThemeOptions = {
  palette: {
    mode: "dark",
    primary: {
      main: healDarkPalette.primary,
      light: healDarkPalette.primaryHover,
      dark: healDarkPalette.primaryDark,
      contrastText: "#ffffff",
    },
    secondary: {
      main: "#6b7280",
      light: "#9ca3af",
      dark: "#4b5563",
      contrastText: "#ffffff",
    },
    ...statusColors,
    background: {
      default: healDarkPalette.bgPrimary,
      paper: healDarkPalette.bgSecondary,
    },
    text: {
      primary: healDarkPalette.textPrimary,
      secondary: healDarkPalette.textSecondary,
    },
    divider: healDarkPalette.border,
    heal: healDarkPalette,
  },
  typography: healTypography,
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          background: healDarkPalette.bgGradient,
          minHeight: "100vh",
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          padding: "10px 24px",
          fontWeight: 600,
          transition: "all 0.3s ease",
        },
        contained: {
          background: `linear-gradient(135deg, ${healDarkPalette.primary} 0%, ${healDarkPalette.primaryDark} 100%)`,
          boxShadow: "none",
          "&:hover": {
            background: `linear-gradient(135deg, ${healDarkPalette.primaryHover} 0%, ${healDarkPalette.primary} 100%)`,
            boxShadow: healDarkPalette.glowMd,
          },
        },
        outlined: {
          borderColor: healDarkPalette.border,
          "&:hover": {
            borderColor: healDarkPalette.borderHover,
            backgroundColor: healDarkPalette.surfaceSubtle,
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          border: `1px solid ${healDarkPalette.border}`,
          backgroundColor: healDarkPalette.surface,
          backdropFilter: "blur(20px)",
          backgroundImage: "none",
          transition: "all 0.3s ease",
          "&:hover": {
            borderColor: healDarkPalette.borderHover,
            boxShadow: healDarkPalette.glowSm,
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
          backgroundColor: healDarkPalette.surface,
          backdropFilter: "blur(20px)",
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          "& .MuiOutlinedInput-root": {
            borderRadius: 12,
            backgroundColor: healDarkPalette.surfaceSubtle,
            "& fieldset": {
              borderColor: healDarkPalette.border,
              borderWidth: 1,
            },
            "&:hover fieldset": {
              borderColor: healDarkPalette.borderHover,
              borderWidth: 1,
            },
            "&.Mui-focused fieldset": {
              borderColor: healDarkPalette.primary,
              borderWidth: 2,
              boxShadow: `0 0 0 3px ${healDarkPalette.primarySubtle}`,
            },
            "& .MuiOutlinedInput-input": {
              padding: "14px 16px",
            },
          },
          "& .MuiInputLabel-root": {
            "&.Mui-focused": {
              color: healDarkPalette.primary,
            },
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          fontWeight: 600,
        },
      },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          height: 8,
          backgroundColor: healDarkPalette.surfaceSubtle,
        },
        bar: {
          borderRadius: 8,
          background: `linear-gradient(90deg, ${healDarkPalette.primary} 0%, ${healDarkPalette.primaryHover} 100%)`,
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 20,
          border: `1px solid ${healDarkPalette.border}`,
          backgroundColor: healDarkPalette.bgSecondary,
          backdropFilter: "blur(20px)",
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        indicator: {
          backgroundColor: healDarkPalette.primary,
          height: 3,
          borderRadius: 2,
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          textTransform: "none",
          fontWeight: 600,
          "&.Mui-selected": {
            color: healDarkPalette.primary,
          },
        },
      },
    },
    MuiSwitch: {
      styleOverrides: {
        switchBase: {
          "&.Mui-checked": {
            color: healDarkPalette.primary,
            "& + .MuiSwitch-track": {
              backgroundColor: healDarkPalette.primary,
            },
          },
        },
      },
    },
    MuiSelect: {
      styleOverrides: {
        outlined: {
          borderRadius: 12,
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: healDarkPalette.bgTertiary,
          border: `1px solid ${healDarkPalette.border}`,
          borderRadius: 8,
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
          backgroundColor: healDarkPalette.surface,
          backdropFilter: "blur(20px)",
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          backgroundImage: "none",
          backgroundColor: healDarkPalette.bgSecondary,
        },
      },
    },
  },
};

// Light theme configuration (HEAL)
const lightThemeOptions: ThemeOptions = {
  palette: {
    mode: "light",
    primary: {
      main: healLightPalette.primary,
      light: healLightPalette.primaryHover,
      dark: healLightPalette.primaryDark,
      contrastText: "#ffffff",
    },
    secondary: {
      main: "#6b7280",
      light: "#9ca3af",
      dark: "#4b5563",
      contrastText: "#ffffff",
    },
    ...statusColors,
    background: {
      default: healLightPalette.bgPrimary,
      paper: healLightPalette.bgSecondary,
    },
    text: {
      primary: healLightPalette.textPrimary,
      secondary: healLightPalette.textSecondary,
    },
    divider: healLightPalette.border,
    heal: healLightPalette,
  },
  typography: healTypography,
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          background: healLightPalette.bgGradient,
          minHeight: "100vh",
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          padding: "10px 24px",
          fontWeight: 600,
          transition: "all 0.3s ease",
        },
        contained: {
          background: `linear-gradient(135deg, ${healLightPalette.primary} 0%, ${healLightPalette.primaryDark} 100%)`,
          boxShadow: "none",
          "&:hover": {
            background: `linear-gradient(135deg, ${healLightPalette.primaryHover} 0%, ${healLightPalette.primary} 100%)`,
            boxShadow: healLightPalette.glowMd,
          },
        },
        outlined: {
          borderColor: healLightPalette.border,
          "&:hover": {
            borderColor: healLightPalette.borderHover,
            backgroundColor: healLightPalette.surfaceSubtle,
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          border: `1px solid ${healLightPalette.border}`,
          background: `linear-gradient(
            145deg,
            rgba(220, 252, 231, 0.92) 0%,
            rgba(209, 250, 229, 0.88) 50%,
            rgba(187, 247, 208, 0.85) 100%
          )`,
          backdropFilter: "blur(20px)",
          backgroundImage: "none",
          boxShadow:
            "0 4px 20px rgba(0, 0, 0, 0.05), 0 0 0 1px rgba(15, 157, 122, 0.08)",
          transition: "all 0.3s ease",
          "&:hover": {
            borderColor: healLightPalette.borderHover,
            boxShadow: `${healLightPalette.glowSm}, 0 8px 32px rgba(0, 0, 0, 0.08)`,
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
          background: `linear-gradient(
            145deg,
            rgba(220, 252, 231, 0.92) 0%,
            rgba(209, 250, 229, 0.88) 50%,
            rgba(187, 247, 208, 0.85) 100%
          )`,
          backdropFilter: "blur(20px)",
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          "& .MuiOutlinedInput-root": {
            borderRadius: 12,
            backgroundColor: healLightPalette.surfaceSubtle,
            "& fieldset": {
              borderColor: healLightPalette.border,
              borderWidth: 1,
            },
            "&:hover fieldset": {
              borderColor: healLightPalette.borderHover,
              borderWidth: 1,
            },
            "&.Mui-focused fieldset": {
              borderColor: healLightPalette.primary,
              borderWidth: 2,
              boxShadow: `0 0 0 3px ${healLightPalette.primarySubtle}`,
            },
            "& .MuiOutlinedInput-input": {
              padding: "14px 16px",
            },
          },
          "& .MuiInputLabel-root": {
            "&.Mui-focused": {
              color: healLightPalette.primary,
            },
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          fontWeight: 600,
        },
      },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          height: 8,
          backgroundColor: healLightPalette.surfaceSubtle,
        },
        bar: {
          borderRadius: 8,
          background: `linear-gradient(90deg, ${healLightPalette.primary} 0%, ${healLightPalette.primaryHover} 100%)`,
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 20,
          border: `1px solid ${healLightPalette.border}`,
          backgroundColor: healLightPalette.surface,
          backdropFilter: "blur(20px)",
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        indicator: {
          backgroundColor: healLightPalette.primary,
          height: 3,
          borderRadius: 2,
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          textTransform: "none",
          fontWeight: 600,
          "&.Mui-selected": {
            color: healLightPalette.primary,
          },
        },
      },
    },
    MuiSwitch: {
      styleOverrides: {
        switchBase: {
          "&.Mui-checked": {
            color: healLightPalette.primary,
            "& + .MuiSwitch-track": {
              backgroundColor: healLightPalette.primary,
            },
          },
        },
      },
    },
    MuiSelect: {
      styleOverrides: {
        outlined: {
          borderRadius: 12,
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: healLightPalette.bgTertiary,
          border: `1px solid ${healLightPalette.border}`,
          borderRadius: 8,
          color: healLightPalette.textPrimary,
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
          backgroundColor: healLightPalette.surface,
          backdropFilter: "blur(20px)",
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          backgroundImage: "none",
          backgroundColor: healLightPalette.bgSecondary,
        },
      },
    },
  },
};

export const darkTheme = createTheme(darkThemeOptions);
export const lightTheme = createTheme(lightThemeOptions);
