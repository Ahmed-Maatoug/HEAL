"use client";

import { useCallback, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Box, CircularProgress, Typography, Alert } from "@mui/material";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
  type NodeMouseHandler,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import {
  useGetMindMapQuery,
  useToggleMindMapFavoriteMutation,
  useResetMindMapOverlayMutation,
  type MindMap,
} from "@/api/mindMapApi";
import { nodeTypes } from "./nodes/nodeTypes";
import { edgeTypes } from "./edges/edgeTypes";
import { useMindMapState } from "./hooks/useMindMapState";
import { useAutoSave } from "./hooks/useAutoSave";
import { useMergedData } from "./hooks/useMergedData";
import MindMapToolbar from "./MindMapToolbar";
import MindMapSidebar from "./MindMapSidebar";

interface MindMapEditorProps {
  mindMapId: string;
}

export default function MindMapEditor({ mindMapId }: MindMapEditorProps) {
  const router = useRouter();

  // Fetch mind map data
  const {
    data: mindMap,
    isLoading,
    error,
    refetch,
  } = useGetMindMapQuery(mindMapId);

  // Mutations
  const [toggleFavorite, { isLoading: isFavoriteLoading }] =
    useToggleMindMapFavoriteMutation();
  const [resetOverlay, { isLoading: isResetting }] =
    useResetMindMapOverlayMutation();

  // Merge template with overlay
  const { mergedData, hasOverlay } = useMergedData(
    mindMap?.templateData,
    mindMap?.userOverlay
  );

  // Mind map state management
  const {
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    selectedNodeId,
    setSelectedNodeId,
    updateNodeNote,
    undo,
    redo,
    canUndo,
    canRedo,
    resetToTemplate,
    hasChanges,
  } = useMindMapState(mergedData);

  // Auto-save
  const { isSaving, lastSavedAt, error: saveError } = useAutoSave(nodes, {
    mindMapId,
    templateData: mindMap?.templateData || { nodes: [], edges: [] },
    enabled: !!mindMap,
  });

  // Get selected node
  const selectedNode = useMemo(() => {
    if (!selectedNodeId) return null;
    return nodes.find((n) => n.id === selectedNodeId) || null;
  }, [nodes, selectedNodeId]);

  // Handle node click
  const onNodeClick: NodeMouseHandler = useCallback(
    (_event, node) => {
      setSelectedNodeId(node.id);
    },
    [setSelectedNodeId]
  );

  // Handle pane click (deselect)
  const onPaneClick = useCallback(() => {
    setSelectedNodeId(null);
  }, [setSelectedNodeId]);

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Undo: Ctrl+Z
      if (e.ctrlKey && e.key === "z" && !e.shiftKey) {
        e.preventDefault();
        undo();
      }
      // Redo: Ctrl+Shift+Z or Ctrl+Y
      if ((e.ctrlKey && e.shiftKey && e.key === "z") || (e.ctrlKey && e.key === "y")) {
        e.preventDefault();
        redo();
      }
      // Escape: Deselect
      if (e.key === "Escape") {
        setSelectedNodeId(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [undo, redo, setSelectedNodeId]);

  // Handle back navigation
  const handleBack = useCallback(() => {
    router.push("/mindmaps");
  }, [router]);

  // Handle favorite toggle
  const handleToggleFavorite = useCallback(async () => {
    if (!mindMap) return;
    try {
      await toggleFavorite(mindMapId).unwrap();
      refetch();
    } catch (err) {
      console.error("Failed to toggle favorite:", err);
    }
  }, [mindMap, mindMapId, toggleFavorite, refetch]);

  // Handle reset
  const handleReset = useCallback(async () => {
    if (!mindMap) return;

    const confirmed = window.confirm(
      "Reset to original? This will remove all your position changes and notes."
    );
    if (!confirmed) return;

    try {
      await resetOverlay(mindMapId).unwrap();
      resetToTemplate(mindMap.templateData);
      refetch();
    } catch (err) {
      console.error("Failed to reset overlay:", err);
    }
  }, [mindMap, mindMapId, resetOverlay, resetToTemplate, refetch]);

  // Loading state
  if (isLoading) {
    return (
      <Box
        sx={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#f8fafc",
        }}
      >
        <Box sx={{ textAlign: "center" }}>
          <CircularProgress size={40} />
          <Typography sx={{ mt: 2, color: "#64748b" }}>
            Loading mind map...
          </Typography>
        </Box>
      </Box>
    );
  }

  // Error state
  if (error || !mindMap) {
    return (
      <Box
        sx={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#f8fafc",
          p: 4,
        }}
      >
        <Alert severity="error" sx={{ maxWidth: 400 }}>
          Failed to load mind map. It may have been deleted or you don&apos;t have
          access.
        </Alert>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        position: "relative",
        width: "100%",
        height: "100%",
        minHeight: 600,
      }}
    >
      {/* Toolbar */}
      <MindMapToolbar
        title={mindMap.title}
        isFavorite={mindMap.isFavorite}
        onBack={handleBack}
        onToggleFavorite={handleToggleFavorite}
        onUndo={undo}
        onRedo={redo}
        onReset={handleReset}
        canUndo={canUndo}
        canRedo={canRedo}
        hasChanges={hasChanges}
        isSaving={isSaving || isResetting}
        lastSavedAt={lastSavedAt}
        isFavoriteLoading={isFavoriteLoading}
      />

      {/* React Flow canvas */}
      <Box sx={{ position: "absolute", top: 56, left: 0, right: 0, bottom: 0 }}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeClick={onNodeClick}
          onPaneClick={onPaneClick}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          defaultViewport={mergedData.viewport || { x: 0, y: 0, zoom: 1 }}
          fitView
          fitViewOptions={{ padding: 0.2 }}
          minZoom={0.2}
          maxZoom={2}
          attributionPosition="bottom-left"
          proOptions={{ hideAttribution: true }}
        >
          <Background
            variant={BackgroundVariant.Dots}
            gap={20}
            size={1}
            color="#e2e8f0"
          />
          <Controls position="bottom-left" />
          <MiniMap
            nodeStrokeWidth={3}
            zoomable
            pannable
            position="bottom-right"
            style={{
              backgroundColor: "#f8fafc",
              border: "1px solid #e2e8f0",
              borderRadius: 8,
            }}
          />
        </ReactFlow>
      </Box>

      {/* Sidebar */}
      <MindMapSidebar
        selectedNode={selectedNode}
        onClose={() => setSelectedNodeId(null)}
        onUpdateNote={updateNodeNote}
      />

      {/* Save error toast */}
      {saveError && (
        <Box
          sx={{
            position: "absolute",
            bottom: 16,
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 20,
          }}
        >
          <Alert severity="warning" sx={{ boxShadow: 2 }}>
            {saveError}
          </Alert>
        </Box>
      )}
    </Box>
  );
}
