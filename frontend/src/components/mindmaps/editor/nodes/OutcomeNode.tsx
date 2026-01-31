"use client";

import { memo } from "react";
import { Handle, Position } from "@xyflow/react";
import { Box, Typography } from "@mui/material";
import type { MindMapNodeData } from "@/api/mindMapApi";

interface OutcomeNodeProps {
  data: MindMapNodeData;
  selected?: boolean;
}

function OutcomeNode({ data, selected }: OutcomeNodeProps) {
  // Green for positive outcomes, red for negative, gray for neutral
  const getOutcomeColor = (): string => {
    if (data.color) return data.color;
    const label = data.label.toLowerCase();
    if (
      label.includes("confirmé") ||
      label.includes("confirmed") ||
      label.includes("positif") ||
      label.includes("oui")
    ) {
      return "#22c55e";
    }
    if (
      label.includes("infirmé") ||
      label.includes("ruled out") ||
      label.includes("négatif") ||
      label.includes("non")
    ) {
      return "#ef4444";
    }
    return "#6b7280";
  };

  const fillColor = getOutcomeColor();

  return (
    <>
      {/* Input handle at top */}
      <Handle
        type="target"
        position={Position.Top}
        style={{
          width: 8,
          height: 8,
          backgroundColor: fillColor,
          border: "2px solid #fff",
        }}
      />

      {/* Ellipse/pill shape */}
      <Box
        sx={{
          minWidth: 120,
          maxWidth: 200,
          px: 2.5,
          py: 1.5,
          borderRadius: 50,
          backgroundColor: fillColor,
          boxShadow: selected
            ? `0 0 0 3px #fff, 0 0 0 5px ${fillColor}, 0 4px 20px ${fillColor}50`
            : `0 4px 12px ${fillColor}40`,
          transition: "box-shadow 0.2s ease, transform 0.1s ease",
          "&:hover": {
            boxShadow: `0 6px 20px ${fillColor}50`,
            transform: "scale(1.02)",
          },
        }}
      >
        <Typography
          sx={{
            fontSize: "0.85rem",
            fontWeight: 700,
            color: "#fff",
            textAlign: "center",
            textShadow: "0 1px 2px rgba(0,0,0,0.2)",
          }}
        >
          {data.label}
        </Typography>

        {data.content && (
          <Typography
            sx={{
              fontSize: "0.7rem",
              color: "rgba(255,255,255,0.85)",
              textAlign: "center",
              mt: 0.5,
            }}
          >
            {data.content}
          </Typography>
        )}

        {/* User note indicator */}
        {data.userNote && (
          <Box
            sx={{
              position: "absolute",
              top: -6,
              right: -6,
              width: 18,
              height: 18,
              borderRadius: "50%",
              backgroundColor: "#f59e0b",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
            }}
          >
            <svg width="10" height="10" viewBox="0 0 24 24" fill="#fff">
              <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z" />
            </svg>
          </Box>
        )}
      </Box>
    </>
  );
}

export default memo(OutcomeNode);
