"use client";

import { Box, keyframes } from "@mui/material";

// Animations
const float = keyframes`
  0%, 100% { transform: translateY(0) rotate(25deg); }
  50% { transform: translateY(-12px) rotate(30deg); }
`;

const pulseGlow = keyframes`
  0%, 100% { filter: drop-shadow(0 0 8px rgba(16, 185, 129, 0.5)) drop-shadow(0 4px 12px rgba(0, 0, 0, 0.4)); }
  50% { filter: drop-shadow(0 0 20px rgba(16, 185, 129, 0.9)) drop-shadow(0 8px 18px rgba(0, 0, 0, 0.5)); }
`;

const flash = keyframes`
  0%, 80%, 100% { opacity: 0; }
  85%, 95% { opacity: 0.8; }
`;

interface GraduationCapProps {
  id?: string;
}

export function GraduationCap({ id = "gradCap" }: GraduationCapProps) {
  return (
    <Box
      sx={{
        position: "absolute",
        // Responsive positioning
        top: { xs: "-50px", sm: "-60px", md: "-75px" },
        right: { xs: "-30px", sm: "-40px", md: "-55px" },
        // Responsive sizing
        width: { xs: "80px", sm: "100px", md: "130px" },
        height: { xs: "75px", sm: "95px", md: "120px" },
        zIndex: 20,
        animation: `${float} 5s ease-in-out infinite, ${pulseGlow} 4s ease-in-out infinite`,
        transition: "all 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275)",
        "&:hover": {
          transform: "scale(1.15) rotate(35deg) translateY(-5px)",
          zIndex: 30,
        },
      }}
    >
      <svg
        viewBox="0 0 100 100"
        style={{
          width: "100%",
          height: "100%",
          overflow: "visible",
        }}
      >
        <defs>
          {/* Main Cap Gradient - Emerald/Teal Deep */}
          <linearGradient
            id={`${id}Primary`}
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <stop offset="0%" stopColor="#10b981">
              <animate
                attributeName="stop-color"
                values="#10b981; #059669; #10b981"
                dur="4s"
                repeatCount="indefinite"
              />
            </stop>
            <stop offset="100%" stopColor="#064e3b" />
          </linearGradient>

          {/* Shimmer Effect */}
          <linearGradient id={`${id}Shimmer`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="white" stopOpacity="0">
              <animate
                attributeName="offset"
                values="-1; 2"
                dur="3s"
                repeatCount="indefinite"
              />
            </stop>
            <stop offset="0.5%" stopColor="white" stopOpacity="0.4">
              <animate
                attributeName="offset"
                values="-0.5; 2.5"
                dur="3s"
                repeatCount="indefinite"
              />
            </stop>
            <stop offset="1%" stopColor="white" stopOpacity="0">
              <animate
                attributeName="offset"
                values="0; 3"
                dur="3s"
                repeatCount="indefinite"
              />
            </stop>
          </linearGradient>

          {/* Under Side / Depth */}
          <linearGradient id={`${id}Depth`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#065f46" />
            <stop offset="100%" stopColor="#022c22" />
          </linearGradient>

          {/* Tassel Gold Gradient */}
          <linearGradient id={`${id}Gold`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fbbf24" />
            <stop offset="50%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#b45309" />
          </linearGradient>

          {/* Light Flash */}
          <radialGradient id={`${id}Flash`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="white" stopOpacity="1" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* 1. Cap Base (The part that sits on the head) */}
        <path
          d="M30,55 L30,65 C30,75 70,75 70,65 L70,55"
          fill={`url(#${id}Depth)`}
          opacity="0.9"
        />
        <path
          d="M30,55 C30,62 70,62 70,55 C70,48 30,48 30,55"
          fill="#064e3b"
          opacity="0.5"
        />

        {/* 2. Mortarboard Thickness (Edge) */}
        <path
          d="M5,40 L5,45 L50,65 L95,45 L95,40 L50,60 Z"
          fill={`url(#${id}Depth)`}
        />

        {/* 3. Mortarboard Top Surface */}
        <path d="M5,40 L50,20 L95,40 L50,60 Z" fill={`url(#${id}Primary)`} />

        {/* 4. Shimmer Layer */}
        <path
          d="M5,40 L50,20 L95,40 L50,60 Z"
          fill={`url(#${id}Shimmer)`}
          pointerEvents="none"
        />

        {/* 5. Central Button */}
        <circle cx="50" cy="40" r="3" fill="#047857" />
        <circle cx="50" cy="40" r="1.5" fill="#10b981" opacity="0.6" />

        {/* 6. Tassel String */}
        <path
          d="M50,40 Q65,40 75,55 C80,63 85,70 85,75"
          stroke={`url(#${id}Gold)`}
          strokeWidth="2.5"
          fill="none"
          strokeLinecap="round"
        />

        {/* 7. Tassel End (The Fringe) */}
        <g transform="translate(85, 75)">
          <path
            d="M-4,0 L4,0 L5,15 C5,18 0,20 -5,15 Z"
            fill={`url(#${id}Gold)`}
          />
          {/* Tassel Detail Lines */}
          <line
            x1="-2"
            y1="2"
            x2="-3"
            y2="12"
            stroke="#b45309"
            strokeWidth="0.5"
            opacity="0.5"
          />
          <line
            x1="0"
            y1="2"
            x2="0"
            y2="14"
            stroke="#b45309"
            strokeWidth="0.5"
            opacity="0.5"
          />
          <line
            x1="2"
            y1="2"
            x2="3"
            y2="12"
            stroke="#b45309"
            strokeWidth="0.5"
            opacity="0.5"
          />
        </g>

        {/* 8. Flashing Light Spot */}
        <circle
          cx="30"
          cy="35"
          r="8"
          fill={`url(#${id}Flash)`}
          style={{
            animation: `${flash} 5s infinite`,
          }}
        />
        <circle
          cx="70"
          cy="45"
          r="5"
          fill={`url(#${id}Flash)`}
          style={{
            animation: `${flash} 7s infinite 2s`,
          }}
        />
      </svg>
    </Box>
  );
}
