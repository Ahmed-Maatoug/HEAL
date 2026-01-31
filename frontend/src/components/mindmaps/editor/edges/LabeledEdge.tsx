"use client";

import { memo } from "react";
import {
  BaseEdge,
  EdgeLabelRenderer,
  getBezierPath,
  type EdgeProps,
} from "@xyflow/react";
import { Box, Typography } from "@mui/material";

interface LabeledEdgeData {
  label?: string;
  color?: string;
}

function LabeledEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
  selected,
  style = {},
}: EdgeProps) {
  const edgeData = data as LabeledEdgeData | undefined;
  const label = edgeData?.label;
  const color = edgeData?.color || "#94a3b8";

  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        style={{
          ...style,
          stroke: color,
          strokeWidth: selected ? 2.5 : 2,
          transition: "stroke-width 0.2s ease",
        }}
      />
      {label && (
        <EdgeLabelRenderer>
          <Box
            sx={{
              position: "absolute",
              transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
              pointerEvents: "all",
              px: 1,
              py: 0.25,
              borderRadius: 1,
              backgroundColor: "rgba(255, 255, 255, 0.95)",
              border: `1px solid ${color}`,
              boxShadow: "0 1px 4px rgba(0,0,0,0.1)",
            }}
            className="nodrag nopan"
          >
            <Typography
              sx={{
                fontSize: "0.7rem",
                fontWeight: 600,
                color: color,
                whiteSpace: "nowrap",
              }}
            >
              {label}
            </Typography>
          </Box>
        </EdgeLabelRenderer>
      )}
    </>
  );
}

export default memo(LabeledEdge);
