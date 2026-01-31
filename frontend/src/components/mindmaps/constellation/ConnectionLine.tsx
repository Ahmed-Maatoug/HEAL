"use client";

import { motion } from "framer-motion";

interface ConnectionLineProps {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color?: string;
  delay?: number;
  animated?: boolean;
}

export default function ConnectionLine({
  x1,
  y1,
  x2,
  y2,
  color = "rgba(45, 212, 168, 0.3)",
  delay = 0,
  animated = true,
}: ConnectionLineProps) {
  // Calculate control point for curved line
  const midX = (x1 + x2) / 2;
  const midY = (y1 + y2) / 2;

  // Add curve by offsetting the control point
  const dx = x2 - x1;
  const dy = y2 - y1;
  const distance = Math.sqrt(dx * dx + dy * dy);

  // Perpendicular offset for curve
  const curveOffset = distance * 0.1;
  const ctrlX = midX - (dy / distance) * curveOffset;
  const ctrlY = midY + (dx / distance) * curveOffset;

  const pathD = `M ${x1} ${y1} Q ${ctrlX} ${ctrlY} ${x2} ${y2}`;
  const pathLength = distance * 1.1; // Approximate curved length

  return (
    <motion.path
      d={pathD}
      fill="none"
      stroke={color}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeDasharray={animated ? `4 6` : undefined}
      initial={{ pathLength: 0, opacity: 0 }}
      animate={{ pathLength: 1, opacity: 1 }}
      exit={{ pathLength: 0, opacity: 0 }}
      transition={{
        pathLength: { duration: 0.6, delay, ease: "easeOut" },
        opacity: { duration: 0.3, delay },
      }}
      style={{
        filter: "drop-shadow(0 0 3px rgba(45, 212, 168, 0.3))",
      }}
    />
  );
}

interface ConnectionLinesContainerProps {
  children: React.ReactNode;
  width: number;
  height: number;
}

export function ConnectionLinesContainer({
  children,
  width,
  height,
}: ConnectionLinesContainerProps) {
  return (
    <svg
      width={width}
      height={height}
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        pointerEvents: "none",
        zIndex: 1,
      }}
    >
      {children}
    </svg>
  );
}
