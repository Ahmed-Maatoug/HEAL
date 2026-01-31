"use client";

import { Box } from "@mui/material";
import { HeartbeatLoader } from "@/components/loading/HeartbeatLoader";

export default function MindMapEditorLoading() {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "60vh",
        width: "100%",
      }}
    >
      <HeartbeatLoader message="Loading mind map..." fullscreen={false} />
    </Box>
  );
}
