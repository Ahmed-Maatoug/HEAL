/**
 * Navigation Constants
 * Centralized values for consistent navigation across the app
 */

export const NAVIGATION = {
  // Z-Index Layers (managed to avoid conflicts with Tour and modals)
  zIndex: {
    progress: 9999,
    tour: 1300,
    focusModeToggle: 1200,
    appBar: 1100,
    sidebar: 1100,
    mobileNav: 1100,
  },

  // Width Constants
  width: {
    sidebarCollapsed: 72,
    sidebarExpanded: 240,
    sidebarMobile: 280,
  },

  // Transitions (hardware-accelerated for 60fps)
  transition: {
    fast: "0.15s ease",
    base: "0.3s ease",
    slow: "0.5s ease",
    expand: "width 0.3s ease, opacity 0.2s ease",
  },

  // Glass Effect Styles
  glassEffect: {
    dark: {
      background: "rgba(13, 61, 45, 0.9)",
      blur: "blur(16px)",
      border: "rgba(255, 255, 255, 0.1)",
    },
    light: {
      background: "rgba(238, 247, 244, 0.95)",
      blur: "blur(16px)",
      border: "rgba(15, 157, 122, 0.15)",
    },
  },

  // Hover Glow Effects
  hoverGlow: {
    dark: "0 4px 15px rgba(45, 212, 168, 0.12)",
    light: "0 4px 15px rgba(15, 157, 122, 0.08)",
  },

  // Active Indicator Glow
  activeGlow: {
    dark: "2px 0 8px rgba(45, 212, 168, 0.3)",
    light: "2px 0 8px rgba(15, 157, 122, 0.2)",
  },

  // Border Radius
  borderRadius: {
    navItem: 1.5, // 12px with MUI 8px base
    card: 2, // 16px
  },
} as const;

export type NavigationConstants = typeof NAVIGATION;
