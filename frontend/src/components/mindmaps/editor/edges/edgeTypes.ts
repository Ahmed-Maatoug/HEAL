import type { EdgeTypes } from "@xyflow/react";
import LabeledEdge from "./LabeledEdge";

export const edgeTypes: EdgeTypes = {
  labeled: LabeledEdge,
};

// Default edge colors based on common labels
export const getEdgeColor = (label?: string): string => {
  if (!label) return "#94a3b8";

  const lowerLabel = label.toLowerCase();

  // Positive/Yes responses
  if (
    lowerLabel.includes("positif") ||
    lowerLabel.includes("positive") ||
    lowerLabel.includes("oui") ||
    lowerLabel.includes("yes") ||
    lowerLabel.includes("présent")
  ) {
    return "#22c55e";
  }

  // Negative/No responses
  if (
    lowerLabel.includes("négatif") ||
    lowerLabel.includes("negative") ||
    lowerLabel.includes("non") ||
    lowerLabel.includes("no") ||
    lowerLabel.includes("absent")
  ) {
    return "#ef4444";
  }

  // Neutral/other
  return "#6b7280";
};
