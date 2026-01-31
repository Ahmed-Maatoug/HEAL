"use client";

import { ReactNode, useEffect } from "react";
import { Box, Typography } from "@mui/material";
import { useThemeMode } from "@/theme";
import { Particles } from "./Particles";
import { DNAHelix } from "./DNAHelix";
import { FloatingIcons } from "./FloatingIcons";
import { ECGLine } from "./ECGLine";
import { ThemeToggle } from "./ThemeToggle";

interface AuthLayoutProps {
  children: ReactNode;
}

export function AuthLayout({ children }: AuthLayoutProps) {
  const { mode } = useThemeMode();

  // Sync theme mode to html attribute for CSS variables
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", mode);
  }, [mode]);

  const isDark = mode === "dark";

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: { xs: "column", lg: "row" },
        height: "100vh",
        width: "100%",
        position: "relative",
        overflow: "hidden",
        fontFamily: "'Inter', 'Plus Jakarta Sans', sans-serif",
        background: isDark
          ? "linear-gradient(to bottom right, #021208 0%, #062412 50%, #000000 100%)"
          : "linear-gradient(160deg, #f0fdf4 0%, #dcfce7 50%, #d1fae5 100%)",
        backgroundColor: isDark ? "#020b05" : "#f0fdf4",
        transition: "background 0.3s ease, background-color 0.3s ease",
        alignItems: { xs: "center", lg: "stretch" },
        justifyContent: { xs: "flex-start", lg: "flex-start" },
        pt: { xs: 4, sm: 5, lg: 0 },
        pb: { xs: 4, sm: 5, lg: 0 },
        px: { xs: 2, sm: 3, lg: 0 },
      }}
    >
      <ThemeToggle />
      <Particles />

      <Box
        sx={{
          position: "absolute",
          inset: 0,
          background: isDark
            ? "radial-gradient(ellipse at center, rgba(16, 185, 129, 0.1) 0%, transparent 50%, #021208 100%)"
            : "radial-gradient(ellipse at center, rgba(15, 157, 122, 0.08) 0%, transparent 60%)",
          pointerEvents: "none",
          transition: "background 0.3s ease",
        }}
      />

      {/* Brand Side (Left) - Optimized for Structure & Responsiveness */}
      <Box
        sx={{
          flex: 1,
          display: { xs: "none", lg: "flex" },
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          padding: "20px",
          paddingRight: { lg: "260px", xl: "280px" }, // Offset for the form on the right
          position: "relative",
          zIndex: 10,
        }}
      >
        <DNAHelix variant="primary" />
        <FloatingIcons />

        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            width: "100%",
            maxWidth: "800px",
            textAlign: "center",
          }}
        >
          {/* Brand Logo Container */}
          <Box
            sx={{
              position: "relative",
              width: { lg: "22vw", xl: "28vw" },
              maxWidth: "380px",
              aspectRatio: "1/1",
              mt: -5, // Move logo up
              mb: -7, // Adjust gap to match text spacing
              filter: isDark
                ? "drop-shadow(0 0 50px rgba(52, 211, 153, 0.4))"
                : "drop-shadow(0 0 40px rgba(15, 157, 122, 0.2))",
              transition: "transform 0.5s ease-out",
              "&:hover": {
                transform: "scale(1.02)",
              },
            }}
          >
            {/* Glow effect */}
            <Box
              sx={{
                position: "absolute",
                inset: "15%",
                background: isDark
                  ? "rgba(16, 185, 129, 0.25)"
                  : "rgba(15, 157, 122, 0.15)",
                filter: "blur(80px)",
                borderRadius: "50%",
                zIndex: -1,
              }}
            />
            <Box
              component="img"
              src="/heal_logo.svg"
              alt="HEAL - Brand Logo"
              sx={{
                width: "100%",
                height: "100%",
                objectFit: "contain",
              }}
            />
          </Box>

          {/* Text and ECG Section */}
          <Box sx={{ position: "relative", zIndex: 11 }}>
            <ECGLine />

            <Box
              component="h1"
              sx={{
                fontSize: { lg: "3.5rem", xl: "5rem" },
                fontWeight: 900,
                fontFamily: "'Montserrat', sans-serif",
                letterSpacing: "0.02em",
                background: isDark
                  ? "linear-gradient(180deg, #4ade80 0%, #16a34a 100%)"
                  : "linear-gradient(180deg, #10b981 0%, #047857 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
                fontStyle: "italic",
                transform: "skewX(-10deg)",
                filter: isDark
                  ? "drop-shadow(0 0 20px rgba(74, 222, 128, 0.3))"
                  : "drop-shadow(0 4px 10px rgba(0, 0, 0, 0.1))",
                mt: -1,
                mb: 2,
              }}
            >
              HEAL
            </Box>

            <Typography
              component="p"
              sx={{
                fontSize: { lg: "1rem", xl: "1.25rem" },
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                fontWeight: 700,
                letterSpacing: "0.2em",
                color: isDark ? "#4ade80" : "#059669",
                textTransform: "uppercase",
                transition: "color 0.3s ease",
                textShadow: isDark
                  ? "0 0 10px rgba(74, 222, 128, 0.4)"
                  : "none",
              }}
            >
              AI-POWERED MASTERY
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Mobile Branding */}
      <Box
        sx={{
          display: { xs: "flex", lg: "none" },
          flexDirection: "column",
          alignItems: "center",
          mb: { xs: 2, sm: 3 },
          gap: { xs: 1, sm: 1.5 },
          position: "relative",
          zIndex: 10,
          width: "100%",
          maxWidth: "400px",
        }}
      >
        <Box
          sx={{
            position: "relative",
            width: { xs: "80px", sm: "100px" },
            height: { xs: "80px", sm: "100px" },
            filter: isDark
              ? "drop-shadow(0 0 15px rgba(52, 211, 153, 0.4))"
              : "drop-shadow(0 0 10px rgba(15, 157, 122, 0.2))",
          }}
        >
          {/* Glow effect behind logo */}
          <Box
            sx={{
              position: "absolute",
              inset: "10%",
              background: isDark
                ? "rgba(16, 185, 129, 0.3)"
                : "rgba(15, 157, 122, 0.2)",
              filter: "blur(20px)",
              borderRadius: "50%",
              zIndex: -1,
            }}
          />
          <Box
            component="img"
            src="/heal_logo.svg"
            alt="HEAL Logo"
            sx={{
              width: "100%",
              height: "100%",
              objectFit: "contain",
            }}
          />
        </Box>

        {/* ECG Line for Mobile */}
        <Box sx={{ width: "100%", maxWidth: "300px", my: -1 }}>
          <ECGLine />
        </Box>

        <Box sx={{ textAlign: "center" }}>
          <Box
            component="h2"
            sx={{
              fontSize: { xs: "1.75rem", sm: "2rem" },
              fontWeight: 800,
              fontFamily: "'Montserrat', sans-serif",
              background: isDark
                ? "linear-gradient(to bottom, #86efac 0%, #16a34a 100%)"
                : "linear-gradient(to bottom, #059669 0%, #047857 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              fontStyle: "italic",
              transform: "skewX(-6deg)",
              m: 0,
              lineHeight: 1.1,
            }}
          >
            HEAL
          </Box>
          <Typography
            sx={{
              fontSize: { xs: "8px", sm: "10px" },
              fontWeight: 700,
              letterSpacing: "0.15em",
              color: isDark ? "rgba(74, 222, 128, 0.8)" : "#047857",
              textTransform: "uppercase",
              mt: 0.5,
            }}
          >
            AI-Powered Mastery
          </Typography>
        </Box>
      </Box>
      {/* Form Content Container */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          // Desktop: position on right side with proper margin
          position: { xs: "relative", lg: "absolute" },
          right: { lg: "140px", xl: "160px" },
          top: { lg: "54%" },
          transform: { lg: "translateY(-50%)" },
          zIndex: 10,
          width: { xs: "100%", lg: "auto" },
          maxWidth: { xs: "100%", lg: "none" },
        }}
      >
        {children}
      </Box>
    </Box>
  );
}
