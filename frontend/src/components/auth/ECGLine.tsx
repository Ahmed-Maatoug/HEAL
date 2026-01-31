"use client";

import { useEffect, useState, useId } from "react";
import { Box } from "@mui/material";

// Version1 exact heartbeat path pattern
const HEARTBEAT_PATH =
  "M0,50 L200,50 L220,20 L240,80 L260,50 L350,50 L370,10 L390,90 L410,50 L500,50 L520,30 L540,70 L560,50 L800,50";

export function ECGLine() {
  const [mounted, setMounted] = useState(false);
  const gradientId = useId();
  const pulseId = `pulseGradient-${gradientId.replace(/:/g, "")}`;

  useEffect(() => {
    // eslint-disable-next-line
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <Box
      sx={{
        position: "relative",
        width: "100%",
        // Responsive height
        height: { xs: "40px", sm: "50px", md: "60px" },
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        // Responsive margins
        marginTop: { xs: "10px", sm: "20px", md: "25px" },
        marginBottom: { xs: "4px", sm: "6px", md: "8px" },
        overflow: "visible",
      }}
    >
      <svg
        style={{ width: "100%", height: "100%" }}
        preserveAspectRatio="none"
        viewBox="0 0 800 100"
      >
        <defs>
          <linearGradient id={pulseId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#4ade80" stopOpacity="0" />
            <stop offset="50%" stopColor="#4ade80" stopOpacity="1" />
            <stop offset="100%" stopColor="#4ade80" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Static dark green trace - version1 style */}
        <path
          d={HEARTBEAT_PATH}
          fill="none"
          stroke="#064e3b"
          strokeWidth="2"
          opacity="0.5"
        />

        {/* Animated glowing pulse - version1 style */}
        <path
          d={HEARTBEAT_PATH}
          fill="none"
          stroke={`url(#${pulseId})`}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{
            filter: "drop-shadow(0 0 10px #4ade80)",
            strokeDasharray: "800",
            strokeDashoffset: "0",
            animation: "ecgPulseAnimation 3s linear infinite",
          }}
        />
      </svg>

      <style jsx>{`
        @keyframes ecgPulseAnimation {
          0% {
            stroke-dashoffset: 800;
            opacity: 0;
          }
          10% {
            opacity: 1;
          }
          90% {
            opacity: 1;
          }
          100% {
            stroke-dashoffset: -800;
            opacity: 0;
          }
        }
      `}</style>
    </Box>
  );
}
