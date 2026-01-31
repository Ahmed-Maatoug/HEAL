"use client";

import { memo } from "react";
import { Handle, Position } from "@xyflow/react";
import { Box, Typography } from "@mui/material";
import type { MindMapNodeData } from "@/api/mindMapApi";

interface RootNodeProps {
  data: MindMapNodeData;
  selected?: boolean;
}

function RootNode({ data, selected }: RootNodeProps) {
  return (
    <>
      <Box
        sx={{
          minWidth: 180,
          maxWidth: 280,
          borderRadius: 2,
          overflow: "hidden",
          boxShadow: selected
            ? "0 0 0 2px #2dd4a8, 0 4px 20px rgba(45, 212, 168, 0.3)"
            : "0 2px 12px rgba(0, 0, 0, 0.15)",
          transition: "box-shadow 0.2s ease",
          "&:hover": {
            boxShadow: "0 4px 20px rgba(0, 0, 0, 0.2)",
          },
        }}
      >
        {/* Header */}
        <Box
          sx={{
            px: 2,
            py: 1.5,
            background: "linear-gradient(135deg, #1e293b 0%, #0f172a 100%)",
            borderBottom: "1px solid rgba(255,255,255,0.1)",
          }}
        >
          <Typography
            sx={{
              fontSize: "0.9rem",
              fontWeight: 700,
              color: "#fff",
              textAlign: "center",
            }}
          >
            {data.label}
          </Typography>
        </Box>

        {/* Body */}
        <Box
          sx={{
            px: 2,
            py: 1.5,
            backgroundColor: "#fff",
          }}
        >
          {data.content ? (
            <Typography
              sx={{
                fontSize: "0.8rem",
                color: "#64748b",
                textAlign: "center",
              }}
            >
              {data.content}
            </Typography>
          ) : (
            <Typography
              sx={{
                fontSize: "0.75rem",
                color: "#94a3b8",
                textAlign: "center",
                fontStyle: "italic",
              }}
            >
              Root concept
            </Typography>
          )}
        </Box>

        {/* User note indicator */}
        {data.userNote && (
          <Box
            sx={{
              position: "absolute",
              top: -8,
              right: -8,
              width: 20,
              height: 20,
              borderRadius: "50%",
              backgroundColor: "#f59e0b",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
            }}
          >
            <Typography sx={{ fontSize: "0.7rem", color: "#fff" }}>!</Typography>
          </Box>
        )}
      </Box>

      {/* Output handle at bottom */}
      <Handle
        type="source"
        position={Position.Bottom}
        style={{
          width: 10,
          height: 10,
          backgroundColor: "#2dd4a8",
          border: "2px solid #fff",
        }}
      />
    </>
  );
}

export default memo(RootNode);
