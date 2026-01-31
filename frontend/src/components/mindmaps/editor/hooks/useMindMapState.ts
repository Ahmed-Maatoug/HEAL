"use client";

import { useState, useCallback, useMemo } from "react";
import {
  useNodesState,
  useEdgesState,
  type Node,
  type Edge,
  type OnNodesChange,
  type OnEdgesChange,
  type OnConnect,
  addEdge,
} from "@xyflow/react";
import type { MindMapNode, MindMapEdge, MindMapTemplateData } from "@/api/mindMapApi";

interface UndoHistoryEntry {
  nodes: Node[];
  edges: Edge[];
}

interface UseMindMapStateResult {
  nodes: Node[];
  edges: Edge[];
  onNodesChange: OnNodesChange;
  onEdgesChange: OnEdgesChange;
  onConnect: OnConnect;
  selectedNodeId: string | null;
  setSelectedNodeId: (id: string | null) => void;
  updateNodeNote: (nodeId: string, note: string) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  resetToTemplate: (template: MindMapTemplateData) => void;
  hasChanges: boolean;
}

// Convert API types to React Flow types
function convertToFlowNodes(nodes: MindMapNode[]): Node[] {
  return nodes.map((node) => ({
    id: node.id,
    type: node.type || "branch",
    position: node.position,
    data: node.data as unknown as Record<string, unknown>,
  }));
}

function convertToFlowEdges(edges: MindMapEdge[]): Edge[] {
  return edges.map((edge) => ({
    id: edge.id,
    source: edge.source,
    target: edge.target,
    type: edge.type === "labeled" || edge.label ? "labeled" : "default",
    animated: edge.animated,
    data: {
      label: edge.label,
    },
  }));
}

export function useMindMapState(
  initialData?: MindMapTemplateData
): UseMindMapStateResult {
  // React Flow state
  const [nodes, setNodes, onNodesChange] = useNodesState(
    initialData ? convertToFlowNodes(initialData.nodes) : []
  );
  const [edges, setEdges, onEdgesChange] = useEdgesState(
    initialData ? convertToFlowEdges(initialData.edges) : []
  );

  // Selection state
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  // Undo/redo history
  const [history, setHistory] = useState<UndoHistoryEntry[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  // Track initial state for change detection
  const [initialSnapshot, setInitialSnapshot] = useState<string>("");

  // Initialize history on first load
  useMemo(() => {
    if (initialData) {
      const snapshot = JSON.stringify({ nodes: initialData.nodes, edges: initialData.edges });
      setInitialSnapshot(snapshot);
    }
  }, [initialData]);

  // Save state to history
  const saveToHistory = useCallback(() => {
    const entry: UndoHistoryEntry = {
      nodes: JSON.parse(JSON.stringify(nodes)),
      edges: JSON.parse(JSON.stringify(edges)),
    };

    setHistory((prev) => {
      // Remove any future history if we're not at the end
      const newHistory = prev.slice(0, historyIndex + 1);
      // Limit history size
      if (newHistory.length >= 50) {
        newHistory.shift();
      }
      return [...newHistory, entry];
    });
    setHistoryIndex((prev) => prev + 1);
  }, [nodes, edges, historyIndex]);

  // Handle connection
  const onConnect: OnConnect = useCallback(
    (connection) => {
      saveToHistory();
      setEdges((eds) => addEdge(connection, eds));
    },
    [setEdges, saveToHistory]
  );

  // Custom nodes change handler with history
  const handleNodesChange: OnNodesChange = useCallback(
    (changes) => {
      // Check if this is a position change that should be saved
      const hasPositionChange = changes.some(
        (change) => change.type === "position" && change.dragging === false
      );

      if (hasPositionChange) {
        saveToHistory();
      }

      onNodesChange(changes);
    },
    [onNodesChange, saveToHistory]
  );

  // Update node note
  const updateNodeNote = useCallback(
    (nodeId: string, note: string) => {
      saveToHistory();
      setNodes((nds) =>
        nds.map((node) => {
          if (node.id === nodeId) {
            return {
              ...node,
              data: {
                ...node.data,
                userNote: note,
              },
            };
          }
          return node;
        })
      );
    },
    [setNodes, saveToHistory]
  );

  // Undo
  const undo = useCallback(() => {
    if (historyIndex > 0) {
      const entry = history[historyIndex - 1];
      setNodes(entry.nodes);
      setEdges(entry.edges);
      setHistoryIndex((prev) => prev - 1);
    }
  }, [history, historyIndex, setNodes, setEdges]);

  // Redo
  const redo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const entry = history[historyIndex + 1];
      setNodes(entry.nodes);
      setEdges(entry.edges);
      setHistoryIndex((prev) => prev + 1);
    }
  }, [history, historyIndex, setNodes, setEdges]);

  // Reset to template
  const resetToTemplate = useCallback(
    (template: MindMapTemplateData) => {
      setNodes(convertToFlowNodes(template.nodes));
      setEdges(convertToFlowEdges(template.edges));
      setHistory([]);
      setHistoryIndex(-1);
    },
    [setNodes, setEdges]
  );

  // Check for changes
  const hasChanges = useMemo(() => {
    const currentSnapshot = JSON.stringify({ nodes, edges });
    return currentSnapshot !== initialSnapshot;
  }, [nodes, edges, initialSnapshot]);

  return {
    nodes,
    edges,
    onNodesChange: handleNodesChange,
    onEdgesChange,
    onConnect,
    selectedNodeId,
    setSelectedNodeId,
    updateNodeNote,
    undo,
    redo,
    canUndo: historyIndex > 0,
    canRedo: historyIndex < history.length - 1,
    resetToTemplate,
    hasChanges,
  };
}
