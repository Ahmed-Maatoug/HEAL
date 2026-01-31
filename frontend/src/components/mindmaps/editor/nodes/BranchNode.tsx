"use client";

import { memo } from "react";
import { Handle, Position } from "@xyflow/react";
import { Box, Typography } from "@mui/material";
import type { MindMapNodeData } from "@/api/mindMapApi";

interface BranchNodeProps {
  data: MindMapNodeData;
  selected?: boolean;
}

function BranchNode({ data, selected }: BranchNodeProps) {
  const borderColor = data.color || "#3b82f6";

  return (
    <>
      {/* Input handle at top */}
      <Handle
        type="target"
        position={Position.Top}
        style={{
          width: 8,
          height: 8,
          backgroundColor: borderColor,
          border: "2px solid #fff",
        }}
      />

      <Box
        sx={{
          minWidth: 140,
          maxWidth: 220,
          px: 2,
          py: 1.5,
          borderRadius: 2,
          backgroundColor: "#fff",
          border: `2px solid ${borderColor}`,
          boxShadow: selected
            ? `0 0 0 2px ${borderColor}, 0 4px 20px ${borderColor}40`
            : "0 2px 8px rgba(0, 0, 0, 0.1)",
          transition: "box-shadow 0.2s ease, transform 0.1s ease",
          "&:hover": {
            boxShadow: `0 4px 16px ${borderColor}30`,
            transform: "translateY(-1px)",
          },
        }}
      >
        <Typography
          sx={{
            fontSize: "0.85rem",
            fontWeight: 600,
            color: "#1e293b",
            textAlign: "center",
          }}
        >
          {data.label}
        </Typography>

        {data.content && (
          <Typography
            sx={{
              fontSize: "0.75rem",
              color: "#64748b",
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
              width: 16,
              height: 16,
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

      {/* Output handle at bottom */}
      <Handle
        type="source"
        position={Position.Bottom}
        style={{
          width: 8,
          height: 8,
          backgroundColor: borderColor,
          border: "2px solid #fff",
        }}
      />
    </>
  );
}

export default memo(BranchNode);
