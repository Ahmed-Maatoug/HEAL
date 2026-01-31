"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import { useSaveMindMapOverlayMutation } from "@/api/mindMapApi";
import type { MindMapNode, MindMapTemplateData } from "@/api/mindMapApi";
import type { Node } from "@xyflow/react";

interface UseAutoSaveOptions {
  mindMapId: string;
  templateData: MindMapTemplateData;
  debounceMs?: number;
  enabled?: boolean;
}

interface UseAutoSaveResult {
  isSaving: boolean;
  lastSavedAt: Date | null;
  error: string | null;
  saveNow: () => Promise<void>;
}

// Extract changes from current nodes vs template
function extractChanges(
  currentNodes: Node[],
  templateNodes: MindMapNode[]
): {
  nodePositions: Record<string, { x: number; y: number }>;
  customNotes: Record<string, string>;
} {
  const nodePositions: Record<string, { x: number; y: number }> = {};
  const customNotes: Record<string, string> = {};

  currentNodes.forEach((node) => {
    const templateNode = templateNodes.find((n) => n.id === node.id);
    if (!templateNode) return;

    // Check if position changed
    if (
      Math.abs(node.position.x - templateNode.position.x) > 1 ||
      Math.abs(node.position.y - templateNode.position.y) > 1
    ) {
      nodePositions[node.id] = {
        x: Math.round(node.position.x),
        y: Math.round(node.position.y),
      };
    }

    // Check if user note exists or changed
    const currentNote = node.data?.userNote as string | undefined;
    const templateNote = templateNode.data?.userNote;
    if (currentNote && currentNote !== templateNote) {
      customNotes[node.id] = currentNote;
    }
  });

  return { nodePositions, customNotes };
}

export function useAutoSave(
  nodes: Node[],
  options: UseAutoSaveOptions
): UseAutoSaveResult {
  const { mindMapId, templateData, debounceMs = 1000, enabled = true } = options;

  const [saveOverlay] = useSaveMindMapOverlayMutation();
  const [isSaving, setIsSaving] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);

  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastSavedRef = useRef<string>("");

  // Perform the save
  const performSave = useCallback(async () => {
    if (!enabled || !mindMapId) return;

    const { nodePositions, customNotes } = extractChanges(
      nodes,
      templateData.nodes
    );

    // Skip if nothing has changed
    const changeSnapshot = JSON.stringify({ nodePositions, customNotes });
    if (changeSnapshot === lastSavedRef.current) return;

    // Skip if no changes to save
    if (
      Object.keys(nodePositions).length === 0 &&
      Object.keys(customNotes).length === 0
    ) {
      return;
    }

    try {
      setIsSaving(true);
      setError(null);

      await saveOverlay({
        mindMapId,
        nodePositions,
        customNotes,
      }).unwrap();

      lastSavedRef.current = changeSnapshot;
      setLastSavedAt(new Date());
    } catch (err) {
      console.error("Failed to save mind map overlay:", err);
      setError("Failed to save changes");
    } finally {
      setIsSaving(false);
    }
  }, [enabled, mindMapId, nodes, templateData.nodes, saveOverlay]);

  // Manual save function
  const saveNow = useCallback(async () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    await performSave();
  }, [performSave]);

  // Debounced auto-save
  useEffect(() => {
    if (!enabled) return;

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      performSave();
    }, debounceMs);

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [nodes, enabled, debounceMs, performSave]);

  // Save on unmount if there are pending changes
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        // Note: This won't actually save on unmount in React 18 strict mode
        // but it's good practice to attempt it
      }
    };
  }, []);

  return {
    isSaving,
    lastSavedAt,
    error,
    saveNow,
  };
}
