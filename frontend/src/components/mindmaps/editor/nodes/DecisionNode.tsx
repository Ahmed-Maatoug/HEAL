"use client";

import { memo } from "react";
import { Handle, Position } from "@xyflow/react";
import { Box, Typography } from "@mui/material";
import type { MindMapNodeData } from "@/api/mindMapApi";

interface DecisionNodeProps {
  data: MindMapNodeData;
  selected?: boolean;
}

function DecisionNode({ data, selected }: DecisionNodeProps) {
  const fillColor = data.color || "#8b5cf6";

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
          top: -4,
        }}
      />

      {/* Diamond shape container */}
      <Box
        sx={{
          width: 100,
          height: 100,
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {/* Diamond background */}
        <Box
          sx={{
            position: "absolute",
            width: "100%",
            height: "100%",
            transform: "rotate(45deg)",
            backgroundColor: fillColor,
            borderRadius: 2,
            boxShadow: selected
              ? `0 0 0 3px #fff, 0 0 0 5px ${fillColor}, 0 4px 20px ${fillColor}50`
              : `0 4px 12px ${fillColor}40`,
            transition: "box-shadow 0.2s ease",
            "&:hover": {
              boxShadow: `0 6px 20px ${fillColor}50`,
            },
          }}
        />

        {/* Content (not rotated) */}
        <Box
          sx={{
            position: "relative",
            zIndex: 1,
            textAlign: "center",
            px: 1,
          }}
        >
          <Typography
            sx={{
              fontSize: "0.75rem",
              fontWeight: 700,
              color: "#fff",
              textShadow: "0 1px 2px rgba(0,0,0,0.2)",
              lineHeight: 1.2,
            }}
          >
            {data.label}
          </Typography>
        </Box>

        {/* User note indicator */}
        {data.userNote && (
          <Box
            sx={{
              position: "absolute",
              top: 0,
              right: 0,
              width: 16,
              height: 16,
              borderRadius: "50%",
              backgroundColor: "#f59e0b",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
              zIndex: 2,
            }}
          >
            <svg width="10" height="10" viewBox="0 0 24 24" fill="#fff">
              <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z" />
            </svg>
          </Box>
        )}
      </Box>

      {/* Output handles on left and right for Yes/No branches */}
      <Handle
        type="source"
        position={Position.Left}
        id="left"
        style={{
          width: 8,
          height: 8,
          backgroundColor: "#22c55e",
          border: "2px solid #fff",
          left: -4,
        }}
      />
      <Handle
        type="source"
        position={Position.Right}
        id="right"
        style={{
          width: 8,
          height: 8,
          backgroundColor: "#ef4444",
          border: "2px solid #fff",
          right: -4,
        }}
      />
      <Handle
        type="source"
        position={Position.Bottom}
        id="bottom"
        style={{
          width: 8,
          height: 8,
          backgroundColor: fillColor,
          border: "2px solid #fff",
          bottom: -4,
        }}
      />
    </>
  );
}

export default memo(DecisionNode);
