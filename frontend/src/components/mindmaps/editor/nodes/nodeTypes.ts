import type { NodeTypes } from "@xyflow/react";
import RootNode from "./RootNode";
import BranchNode from "./BranchNode";
import DecisionNode from "./DecisionNode";
import OutcomeNode from "./OutcomeNode";

export const nodeTypes: NodeTypes = {
  root: RootNode,
  branch: BranchNode,
  decision: DecisionNode,
  outcome: OutcomeNode,
};

export type MindMapNodeType = "root" | "branch" | "decision" | "outcome";

// Default node for each type
export const getDefaultNodeData = (type: MindMapNodeType) => {
  switch (type) {
    case "root":
      return {
        label: "New Root",
        content: "",
      };
    case "branch":
      return {
        label: "New Branch",
        color: "#3b82f6",
      };
    case "decision":
      return {
        label: "Decision?",
        color: "#8b5cf6",
      };
    case "outcome":
      return {
        label: "Outcome",
        color: "#22c55e",
      };
    default:
      return {
        label: "Node",
      };
  }
};
