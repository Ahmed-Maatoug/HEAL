"use client";

import { useMemo } from "react";
import type {
  MindMapTemplateData,
  UserMindMapOverlay,
  MindMapNode,
} from "@/api/mindMapApi";

interface UseMergedDataResult {
  mergedData: MindMapTemplateData;
  hasOverlay: boolean;
}

/**
 * Merges template data with user overlay
 * Applies user's custom positions and notes on top of the template
 */
export function useMergedData(
  templateData: MindMapTemplateData | undefined,
  overlay: UserMindMapOverlay | undefined | null
): UseMergedDataResult {
  const mergedData = useMemo<MindMapTemplateData>(() => {
    if (!templateData) {
      return { nodes: [], edges: [], viewport: { x: 0, y: 0, zoom: 1 } };
    }

    if (!overlay) {
      return templateData;
    }

    const nodePositions = overlay.nodePositions || {};
    const customNotes = overlay.customNotes || {};

    // Merge node positions and notes
    const mergedNodes: MindMapNode[] = templateData.nodes.map((node) => {
      const customPosition = nodePositions[node.id];
      const customNote = customNotes[node.id];

      return {
        ...node,
        position: customPosition || node.position,
        data: {
          ...node.data,
          userNote: customNote || node.data.userNote,
        },
      };
    });

    return {
      nodes: mergedNodes,
      edges: templateData.edges,
      viewport: templateData.viewport,
    };
  }, [templateData, overlay]);

  const hasOverlay = useMemo((): boolean => {
    if (!overlay) return false;

    const hasPositions =
      overlay.nodePositions && Object.keys(overlay.nodePositions).length > 0;
    const hasNotes =
      overlay.customNotes && Object.keys(overlay.customNotes).length > 0;

    return !!(hasPositions || hasNotes);
  }, [overlay]);

  return {
    mergedData,
    hasOverlay,
  };
}

/**
 * Calculate if there are unsaved changes
 */
export function hasUnsavedChanges(
  currentNodes: MindMapNode[],
  originalNodes: MindMapNode[]
): boolean {
  if (currentNodes.length !== originalNodes.length) return true;

  for (const currentNode of currentNodes) {
    const originalNode = originalNodes.find((n) => n.id === currentNode.id);
    if (!originalNode) return true;

    // Check position
    if (
      Math.abs(currentNode.position.x - originalNode.position.x) > 1 ||
      Math.abs(currentNode.position.y - originalNode.position.y) > 1
    ) {
      return true;
    }

    // Check user note
    if (currentNode.data.userNote !== originalNode.data.userNote) {
      return true;
    }
  }

  return false;
}
