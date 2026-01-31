"use client";

import { Box, Typography, Tooltip } from "@mui/material";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import type { ConstellationObjective } from "@/api/mindMapApi";

// Node size constant - must match ConstellationCanvas
const OBJ_NODE_SIZE = 110;

interface ObjectiveNodeProps {
  objective: ConstellationObjective;
  position: { x: number; y: number };
  color: string;
  delay?: number;
}

// Convert slug to readable name
function formatObjectiveName(name: string, slug: string): string {
  if (name && name !== slug) return name;
  return slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export default function ObjectiveNode({
  objective,
  position,
  color,
  delay = 0,
}: ObjectiveNodeProps) {
  const router = useRouter();
  const displayName = formatObjectiveName(objective.name, objective.slug);
  const hasMindMap = objective.hasMindMap && objective.mindMapId;

  // Pre-calculate centered position (don't use CSS transform which gets overwritten by Framer)
  const centeredLeft = position.x - OBJ_NODE_SIZE / 2;
  const centeredTop = position.y - OBJ_NODE_SIZE / 2;

  const handleClick = () => {
    if (hasMindMap) {
      router.push(`/mindmaps/${objective.mindMapId}`);
    }
  };

  return (
    <Tooltip
      title={
        <Box sx={{ textAlign: "center" }}>
          <Typography variant="body2" fontWeight={600}>
            {displayName}
          </Typography>
          <Typography
            variant="caption"
            sx={{ color: hasMindMap ? "#2dd4a8" : "rgba(255,255,255,0.5)" }}
          >
            {hasMindMap ? "Click to open mind map" : "No mind map yet"}
          </Typography>
        </Box>
      }
      arrow
      placement="top"
    >
      <Box
        component={motion.div}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0, opacity: 0 }}
        transition={{
          duration: 0.35,
          delay,
          type: "spring",
          stiffness: 350,
          damping: 25,
        }}
        onClick={handleClick}
        sx={{
          position: "absolute",
          left: centeredLeft,
          top: centeredTop,
          // Don't use transform here - Framer Motion will overwrite it
          cursor: hasMindMap ? "pointer" : "default",
          zIndex: 5,
        }}
      >
        {/* Pulse for available mind maps */}
        {hasMindMap && (
          <Box
            component={motion.div}
            animate={{
              scale: [1, 1.6, 1],
              opacity: [0.4, 0, 0.4],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeOut",
              delay: delay + 0.5,
            }}
            sx={{
              position: "absolute",
              inset: -4,
              borderRadius: "50%",
              border: `1px solid ${color}`,
            }}
          />
        )}

        {/* Main node - bigger size (110px) */}
        <Box
          component={motion.div}
          whileHover={hasMindMap ? { scale: 1.1 } : undefined}
          whileTap={hasMindMap ? { scale: 0.9 } : undefined}
          sx={{
            width: 110,
            height: 110,
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: hasMindMap
              ? `linear-gradient(135deg, ${color}45 0%, ${color}18 100%)`
              : "linear-gradient(135deg, rgba(75, 85, 99, 0.35) 0%, rgba(75, 85, 99, 0.12) 100%)",
            border: hasMindMap
              ? `3px solid ${color}95`
              : "2.5px solid rgba(75, 85, 99, 0.6)",
            backdropFilter: "blur(8px)",
            boxShadow: hasMindMap
              ? `0 0 28px ${color}50, inset 0 0 18px ${color}18`
              : "0 0 15px rgba(0, 0, 0, 0.25)",
            transition: "all 0.3s ease",
            opacity: hasMindMap ? 1 : 0.7,
            "&:hover": hasMindMap
              ? {
                  boxShadow: `0 0 40px ${color}65, inset 0 0 25px ${color}25`,
                  borderColor: color,
                }
              : undefined,
          }}
        >
          {/* Icon or abbreviated text */}
          {hasMindMap ? (
            <Box
              sx={{
                width: 38,
                height: 38,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg
                width="36"
                height="36"
                viewBox="0 0 24 24"
                fill="none"
                stroke={color}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {/* Mind map icon */}
                <circle cx="12" cy="12" r="3" />
                <line x1="12" y1="3" x2="12" y2="9" />
                <line x1="12" y1="15" x2="12" y2="21" />
                <line x1="3" y1="12" x2="9" y2="12" />
                <line x1="15" y1="12" x2="21" y2="12" />
              </svg>
            </Box>
          ) : (
            <Box
              sx={{
                width: 16,
                height: 16,
                borderRadius: "50%",
                backgroundColor: "rgba(107, 114, 128, 0.7)",
              }}
            />
          )}
        </Box>

        {/* Label below */}
        <Box
          component={motion.div}
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: delay + 0.2, duration: 0.3 }}
          sx={{
            position: "absolute",
            top: "calc(100% + 12px)",
            left: "50%",
            transform: "translateX(-50%)",
            width: 150,
            textAlign: "center",
          }}
        >
          <Typography
            sx={{
              fontSize: "0.9rem",
              fontWeight: 600,
              color: hasMindMap ? "rgba(255, 255, 255, 0.95)" : "rgba(255, 255, 255, 0.5)",
              lineHeight: 1.3,
              overflow: "hidden",
              textOverflow: "ellipsis",
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              textShadow: hasMindMap ? "0 0 10px rgba(0,0,0,0.5)" : "none",
            }}
          >
            {displayName}
          </Typography>
        </Box>
      </Box>
    </Tooltip>
  );
}
