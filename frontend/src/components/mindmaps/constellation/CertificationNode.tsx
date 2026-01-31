"use client";

import { Box, Typography, Tooltip } from "@mui/material";
import { motion } from "framer-motion";
import type { ConstellationCertification } from "@/api/mindMapApi";
import { CERTIFICATION_COLORS } from "@/api/mindMapApi";

// Node size constant - must match ConstellationCanvas
const CERT_NODE_SIZE = 140;

interface CertificationNodeProps {
  certification: ConstellationCertification;
  position: { x: number; y: number };
  isSelected: boolean;
  isParent?: boolean;
  parentPosition?: { x: number; y: number };
  onClick: () => void;
  delay?: number;
}

// Convert slug to readable name (fallback if name not provided)
function formatCertName(name: string, slug: string): string {
  if (name && name !== slug) return name;
  return slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export default function CertificationNode({
  certification,
  position,
  isSelected,
  isParent = false,
  parentPosition,
  onClick,
  delay = 0,
}: CertificationNodeProps) {
  const color = CERTIFICATION_COLORS[certification.slug] || "#6b7280";
  const displayName = formatCertName(certification.name, certification.slug);

  // Count objectives with mind maps
  const mindMapCount = certification.objectives.filter((o) => o.hasMindMap).length;

  // Pre-calculate centered position (don't use CSS transform which gets overwritten by Framer)
  const centeredLeft = position.x - CERT_NODE_SIZE / 2;
  const centeredTop = position.y - CERT_NODE_SIZE / 2;

  return (
    <Tooltip
      title={
        <Box sx={{ textAlign: "center" }}>
          <Typography variant="body2" fontWeight={600}>
            {displayName}
          </Typography>
          <Typography variant="caption" sx={{ color: "rgba(255,255,255,0.7)" }}>
            {isParent ? "Click to go back" : `${certification.objectives.length} objectives`}
            {!isParent && mindMapCount > 0 && ` (${mindMapCount} with maps)`}
          </Typography>
        </Box>
      }
      arrow
      placement="top"
    >
      <Box
        component={motion.div}
        initial={{ scale: 0, opacity: 0 }}
        animate={{
          scale: isParent ? 0.9 : isSelected ? 1.2 : 1,
          opacity: 1,
          x: isParent && parentPosition ? parentPosition.x - position.x : 0,
          y: isParent && parentPosition ? parentPosition.y - position.y : 0,
        }}
        exit={{ scale: 0, opacity: 0 }}
        transition={{
          duration: 0.5,
          delay,
          type: "spring",
          stiffness: 200,
          damping: 20,
        }}
        onClick={onClick}
        sx={{
          position: "absolute",
          left: centeredLeft,
          top: centeredTop,
          // Don't use transform here - Framer Motion will overwrite it
          cursor: "pointer",
          zIndex: isParent ? 15 : isSelected ? 10 : 5,
        }}
      >
        {/* Outer glow */}
        <Box
          component={motion.div}
          animate={{
            scale: [1, 1.15, 1],
            opacity: [0.2, 0.4, 0.2],
          }}
          transition={{
            duration: 2.5,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          sx={{
            position: "absolute",
            inset: isParent ? -15 : -12,
            borderRadius: "50%",
            background: `radial-gradient(circle, ${color}40 0%, transparent 70%)`,
          }}
        />

        {/* Main node - bigger size (140px) */}
        <Box
          component={motion.div}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.95 }}
          sx={{
            width: isParent ? 150 : 140,
            height: isParent ? 150 : 140,
            borderRadius: "50%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            background: `linear-gradient(135deg, ${color}30 0%, ${color}10 100%)`,
            border: `3px solid ${color}80`,
            backdropFilter: "blur(10px)",
            boxShadow: isSelected || isParent
              ? `0 0 40px ${color}60, inset 0 0 30px ${color}20`
              : `0 0 25px ${color}30, inset 0 0 15px ${color}10`,
            transition: "box-shadow 0.3s ease, border-color 0.3s ease, width 0.3s ease, height 0.3s ease",
            "&:hover": {
              boxShadow: `0 0 40px ${color}60, inset 0 0 30px ${color}20`,
              borderColor: color,
            },
          }}
        >
          {/* Certification name - full text, no truncation */}
          <Typography
            sx={{
              fontSize: isParent ? "1rem" : "1.1rem",
              fontWeight: 700,
              color: color,
              textShadow: `0 0 15px ${color}80`,
              textTransform: "uppercase",
              letterSpacing: "0.04em",
              maxWidth: isParent ? 130 : 115,
              textAlign: "center",
              lineHeight: 1.2,
              overflow: "hidden",
              textOverflow: "ellipsis",
              display: "-webkit-box",
              WebkitLineClamp: 3,
              WebkitBoxOrient: "vertical",
            }}
          >
            {displayName}
          </Typography>

          {/* Objective count indicator - hide when parent */}
          {!isParent && (
            <Box
              sx={{
                position: "absolute",
                bottom: 0,
                right: 0,
                width: 30,
                height: 30,
                borderRadius: "50%",
                background: mindMapCount > 0 ? color : "rgba(75, 85, 99, 0.8)",
                border: "2px solid rgba(0, 0, 0, 0.3)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Typography
                sx={{
                  fontSize: "0.8rem",
                  fontWeight: 700,
                  color: "#fff",
                }}
              >
                {certification.objectives.length}
              </Typography>
            </Box>
          )}
        </Box>
      </Box>
    </Tooltip>
  );
}
