"use client";

import { Box, keyframes } from "@mui/material";
import { ReactNode } from "react";

const gradientAnimation = keyframes`
  0% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0% 50%;
  }
`;

const floatAnimation = keyframes`
  0%, 100% {
    transform: translateY(0) rotate(0deg);
    opacity: 0.3;
  }
  50% {
    transform: translateY(-20px) rotate(5deg);
    opacity: 0.5;
  }
`;

interface AnimatedGradientBackgroundProps {
  children: ReactNode;
}

export default function AnimatedGradientBackground({
  children,
}: AnimatedGradientBackgroundProps) {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        p: 2,
        background: `linear-gradient(
          -45deg,
          #0a2e22,
          #0d3d2d,
          #145c44,
          #1a6b50,
          #2dd4a8,
          #25b892,
          #145c44,
          #0d3d2d
        )`,
        backgroundSize: "400% 400%",
        animation: `${gradientAnimation} 15s ease infinite`,
        position: "relative",
        overflow: "hidden",
        "&::before": {
          content: '""',
          position: "absolute",
          top: "10%",
          left: "5%",
          width: "300px",
          height: "300px",
          background:
            "radial-gradient(circle, rgba(45, 212, 168, 0.4) 0%, transparent 70%)",
          borderRadius: "50%",
          animation: `${floatAnimation} 8s ease-in-out infinite`,
          pointerEvents: "none",
        },
        "&::after": {
          content: '""',
          position: "absolute",
          bottom: "15%",
          right: "10%",
          width: "250px",
          height: "250px",
          background:
            "radial-gradient(circle, rgba(45, 212, 168, 0.3) 0%, transparent 70%)",
          borderRadius: "50%",
          animation: `${floatAnimation} 10s ease-in-out infinite reverse`,
          pointerEvents: "none",
        },
      }}
    >
      {/* Additional floating orbs for more depth */}
      <Box
        sx={{
          position: "absolute",
          top: "40%",
          right: "25%",
          width: "150px",
          height: "150px",
          background:
            "radial-gradient(circle, rgba(37, 184, 146, 0.25) 0%, transparent 70%)",
          borderRadius: "50%",
          animation: `${floatAnimation} 12s ease-in-out infinite 2s`,
          pointerEvents: "none",
        }}
      />
      <Box
        sx={{
          position: "absolute",
          bottom: "30%",
          left: "15%",
          width: "180px",
          height: "180px",
          background:
            "radial-gradient(circle, rgba(26, 107, 80, 0.3) 0%, transparent 70%)",
          borderRadius: "50%",
          animation: `${floatAnimation} 9s ease-in-out infinite 1s`,
          pointerEvents: "none",
        }}
      />
      {/* Content container with relative positioning */}
      <Box sx={{ position: "relative", zIndex: 1, width: "100%" }}>
        {children}
      </Box>
    </Box>
  );
}
