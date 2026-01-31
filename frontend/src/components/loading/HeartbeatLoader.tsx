"use client";

import { Box, Typography, keyframes } from "@mui/material";

/**
 * PERFORMANCE FIX: Removed `mounted` state check that caused 1-frame delay.
 * This component now renders IMMEDIATELY on first paint.
 *
 * The previous pattern:
 *   const [mounted, setMounted] = useState(false);
 *   useEffect(() => { setMounted(true); }, []);
 *   if (!mounted) return null;
 *
 * Was causing the loader to show blank for ~16ms before appearing.
 * For a loading indicator, instant visibility is more important than
 * hydration synchronization concerns.
 */

const ecgPulse = keyframes`
  0% {
    stroke-dashoffset: 1000;
    opacity: 0;
  }
  10% {
    opacity: 1;
  }
  90% {
    opacity: 1;
  }
  100% {
    stroke-dashoffset: -1000;
    opacity: 0;
  }
`;

const heartbeat = keyframes`
  0% { transform: scale(1) translateZ(0); }
  14% { transform: scale(1.1) translateZ(0); }
  28% { transform: scale(1) translateZ(0); }
  42% { transform: scale(1.1) translateZ(0); }
  70% { transform: scale(1) translateZ(0); }
`;

const HEARTBEAT_PATH =
  "M0,50 L100,50 L120,20 L140,80 L160,50 L250,50 L270,10 L290,90 L310,50 L400,50 L420,30 L440,70 L460,50 L600,50";

interface HeartbeatLoaderProps {
  message?: string;
  fullscreen?: boolean;
}

export function HeartbeatLoader({
  message = "Loading...",
  fullscreen = false,
}: HeartbeatLoaderProps) {
  // REMOVED: mounted state check - loader now appears INSTANTLY
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: fullscreen ? "100vh" : "100%",
        minHeight: fullscreen ? "auto" : "200px",
        background: fullscreen
          ? "var(--heal-bg-primary, #f8fafc)"
          : "transparent",
        gap: 3,
        position: "relative",
        overflow: "hidden",
        transform: "translateZ(0)",
        willChange: "transform",
        "&::before": {
          content: '""',
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundImage: `
            linear-gradient(rgba(16, 185, 129, 0.05) 1px, transparent 1px),
            linear-gradient(90deg, rgba(16, 185, 129, 0.05) 1px, transparent 1px)
          `,
          backgroundSize: "20px 20px",
          pointerEvents: "none",
          transform: "translateZ(0)",
          backfaceVisibility: "hidden",
        },
      }}
    >
      <Box sx={{ position: "relative", width: "300px", height: "100px" }}>
        <svg
          style={{ width: "100%", height: "100%" }}
          preserveAspectRatio="none"
          viewBox="0 0 600 100"
        >
          <defs>
            <linearGradient
              id="loaderPulseGradient"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <stop
                offset="0%"
                stopColor="var(--heal-primary, #10b981)"
                stopOpacity="0"
              />
              <stop
                offset="50%"
                stopColor="var(--heal-primary, #10b981)"
                stopOpacity="1"
              />
              <stop
                offset="100%"
                stopColor="var(--heal-primary, #10b981)"
                stopOpacity="0"
              />
            </linearGradient>
          </defs>

          {/* Background Trace */}
          <path
            d={HEARTBEAT_PATH}
            fill="none"
            stroke="var(--heal-primary, #10b981)"
            strokeWidth="2"
            opacity="0.1"
          />

          {/* Animated Pulse */}
          <path
            d={HEARTBEAT_PATH}
            fill="none"
            stroke="url(#loaderPulseGradient)"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{
              filter: "drop-shadow(0 0 8px var(--heal-primary, #10b981))",
              strokeDasharray: "1000",
              animation: `${ecgPulse} 2s linear infinite`,
              willChange: "stroke-dashoffset, opacity",
              transform: "translateZ(0)",
            }}
          />
        </svg>
      </Box>

      <Typography
        variant="body1"
        sx={{
          color: "var(--heal-text-secondary, #64748b)",
          fontWeight: 600,
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          letterSpacing: "0.05em",
          animation: `${heartbeat} 1.5s ease-in-out infinite`,
          display: "flex",
          alignItems: "center",
          gap: 1,
          willChange: "transform",
          transform: "translateZ(0)",
          backfaceVisibility: "hidden",
        }}
      >
        {message}
      </Typography>
    </Box>
  );
}
