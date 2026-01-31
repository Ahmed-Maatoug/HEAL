"use client";

import { useState, useEffect } from "react";
import {
  Box,
  Typography,
  TextField,
  IconButton,
  Slide,
  Divider,
} from "@mui/material";
import { Close as CloseIcon } from "@mui/icons-material";
import type { Node } from "@xyflow/react";
import type { MindMapNodeData } from "@/api/mindMapApi";

interface MindMapSidebarProps {
  selectedNode: Node | null;
  onClose: () => void;
  onUpdateNote: (nodeId: string, note: string) => void;
}

export default function MindMapSidebar({
  selectedNode,
  onClose,
  onUpdateNote,
}: MindMapSidebarProps) {
  const [noteValue, setNoteValue] = useState("");

  // Sync note value when node changes
  useEffect(() => {
    if (selectedNode) {
      const nodeData = selectedNode.data as unknown as MindMapNodeData;
      setNoteValue(nodeData.userNote || "");
    } else {
      setNoteValue("");
    }
  }, [selectedNode]);

  // Handle note save
  const handleNoteBlur = () => {
    if (selectedNode) {
      const nodeData = selectedNode.data as unknown as MindMapNodeData;
      if (noteValue !== (nodeData.userNote || "")) {
        onUpdateNote(selectedNode.id, noteValue);
      }
    }
  };

  const isOpen = selectedNode !== null;
  const nodeData = selectedNode?.data as unknown as MindMapNodeData | undefined;

  return (
    <Slide direction="left" in={isOpen} mountOnEnter unmountOnExit>
      <Box
        sx={{
          position: "absolute",
          top: 56,
          right: 0,
          bottom: 0,
          width: 320,
          backgroundColor: "#fff",
          borderLeft: "1px solid rgba(0, 0, 0, 0.08)",
          display: "flex",
          flexDirection: "column",
          zIndex: 10,
        }}
      >
        {/* Header */}
        <Box
          sx={{
            px: 2,
            py: 1.5,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "1px solid rgba(0, 0, 0, 0.08)",
          }}
        >
          <Typography variant="subtitle1" fontWeight={600}>
            Node Details
          </Typography>
          <IconButton onClick={onClose} size="small">
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>

        {/* Content */}
        <Box sx={{ flex: 1, overflow: "auto", p: 2 }}>
          {nodeData && (
            <>
              {/* Node label */}
              <Box sx={{ mb: 3 }}>
                <Typography
                  variant="caption"
                  sx={{ color: "#64748b", textTransform: "uppercase", letterSpacing: 0.5 }}
                >
                  Label
                </Typography>
                <Typography variant="body1" fontWeight={500} sx={{ mt: 0.5 }}>
                  {nodeData.label}
                </Typography>
                {nodeData.labelFr && (
                  <Typography variant="body2" sx={{ color: "#64748b", mt: 0.5 }}>
                    FR: {nodeData.labelFr}
                  </Typography>
                )}
              </Box>

              {/* Node type */}
              <Box sx={{ mb: 3 }}>
                <Typography
                  variant="caption"
                  sx={{ color: "#64748b", textTransform: "uppercase", letterSpacing: 0.5 }}
                >
                  Type
                </Typography>
                <Box
                  sx={{
                    mt: 0.5,
                    display: "inline-flex",
                    px: 1.5,
                    py: 0.5,
                    borderRadius: 1,
                    backgroundColor: getTypeColor(selectedNode?.type || "branch").bg,
                    color: getTypeColor(selectedNode?.type || "branch").text,
                  }}
                >
                  <Typography variant="body2" fontWeight={500} sx={{ textTransform: "capitalize" }}>
                    {selectedNode?.type || "branch"}
                  </Typography>
                </Box>
              </Box>

              {/* Content if exists */}
              {nodeData.content && (
                <Box sx={{ mb: 3 }}>
                  <Typography
                    variant="caption"
                    sx={{ color: "#64748b", textTransform: "uppercase", letterSpacing: 0.5 }}
                  >
                    Content
                  </Typography>
                  <Typography variant="body2" sx={{ mt: 0.5, color: "#475569" }}>
                    {nodeData.content}
                  </Typography>
                </Box>
              )}

              <Divider sx={{ my: 2 }} />

              {/* User note */}
              <Box>
                <Typography
                  variant="caption"
                  sx={{ color: "#64748b", textTransform: "uppercase", letterSpacing: 0.5 }}
                >
                  Your Notes
                </Typography>
                <TextField
                  fullWidth
                  multiline
                  rows={6}
                  placeholder="Add your personal notes here..."
                  value={noteValue}
                  onChange={(e) => setNoteValue(e.target.value)}
                  onBlur={handleNoteBlur}
                  sx={{
                    mt: 1,
                    "& .MuiOutlinedInput-root": {
                      backgroundColor: "#f8fafc",
                      fontSize: "0.875rem",
                    },
                  }}
                />
                <Typography variant="caption" sx={{ color: "#94a3b8", mt: 1, display: "block" }}>
                  Notes are saved automatically and private to you
                </Typography>
              </Box>
            </>
          )}
        </Box>
      </Box>
    </Slide>
  );
}

function getTypeColor(type: string): { bg: string; text: string } {
  switch (type) {
    case "root":
      return { bg: "#1e293b", text: "#fff" };
    case "branch":
      return { bg: "#dbeafe", text: "#1e40af" };
    case "decision":
      return { bg: "#ede9fe", text: "#5b21b6" };
    case "outcome":
      return { bg: "#dcfce7", text: "#166534" };
    default:
      return { bg: "#f1f5f9", text: "#475569" };
  }
}
