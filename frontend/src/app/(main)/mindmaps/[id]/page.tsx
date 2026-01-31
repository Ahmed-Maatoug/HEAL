"use client";

import { use } from "react";
import dynamic from "next/dynamic";
import { Box } from "@mui/material";
import { HeartbeatLoader } from "@/components/loading/HeartbeatLoader";

/**
 * Mind Map Editor Page
 *
 * Displays the React Flow editor for a specific mind map.
 * Uses dynamic import for performance optimization.
 */
const MindMapEditor = dynamic(
  () =>
    import("@/components/mindmaps/editor/MindMapEditor").then(
      (mod) => mod.default
    ),
  {
    ssr: false,
    loading: () => (
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "60vh",
          width: "100%",
        }}
      >
        <HeartbeatLoader message="Loading editor..." fullscreen={false} />
      </Box>
    ),
  }
);

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function MindMapEditorPage({ params }: PageProps) {
  const { id } = use(params);

  return (
    <Box
      sx={{
        width: "100%",
        height: "calc(100vh - 64px)", // Account for header
        minHeight: 600,
        backgroundColor: "#f8fafc",
      }}
    >
      <MindMapEditor mindMapId={id} />
    </Box>
  );
}
