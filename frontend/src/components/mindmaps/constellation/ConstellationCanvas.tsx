"use client";

import { useRef, useState, useMemo, useCallback, useEffect } from "react";
import { Box, IconButton, Typography, Fade, CircularProgress } from "@mui/material";
import { ArrowBack as ArrowBackIcon, CenterFocusStrong as CenterIcon } from "@mui/icons-material";
import { AnimatePresence, motion } from "framer-motion";
import { useGetConstellationDataQuery } from "@/api/mindMapApi";
import NeuralBackground from "./NeuralBackground";
import DayNode from "./DayNode";
import CertificationNode from "./CertificationNode";
import ObjectiveNode from "./ObjectiveNode";
import ConnectionLine, { ConnectionLinesContainer } from "./ConnectionLine";
import { useConstellationState } from "./hooks/useConstellationState";
import {
  useDayLayout,
  useCertificationLayout,
  useObjectiveLayout,
  getStaggerDelay,
  type NodePosition,
} from "./hooks/useOrbitalLayout";
import { CERTIFICATION_COLORS } from "@/api/mindMapApi";

// Node sizes for connection line calculations
const DAY_NODE_SIZE = 180; // Big day nodes
const CERT_NODE_SIZE = 140; // Bigger certification nodes
const OBJ_NODE_SIZE = 110; // Bigger objective nodes

interface ConstellationCanvasProps {
  onNavigateToEditor?: (mindMapId: string) => void;
}

// Calculate edge point on a circle towards another point
function getEdgePoint(
  centerX: number,
  centerY: number,
  radius: number,
  targetX: number,
  targetY: number
): { x: number; y: number } {
  const dx = targetX - centerX;
  const dy = targetY - centerY;
  const distance = Math.sqrt(dx * dx + dy * dy);
  if (distance === 0) return { x: centerX, y: centerY };
  return {
    x: centerX + (dx / distance) * radius,
    y: centerY + (dy / distance) * radius,
  };
}

export default function ConstellationCanvas({
  onNavigateToEditor: _onNavigateToEditor,
}: ConstellationCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 1200, height: 700 });

  // Pan/drag state
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const panStartRef = useRef({ x: 0, y: 0, panX: 0, panY: 0 });

  // Fetch constellation data
  const { data: constellationData, isLoading, error } = useGetConstellationDataQuery();

  // Navigation state
  const { state, selectDay, selectCertification, goBack, canGoBack } =
    useConstellationState();

  // Wrap navigation functions to reset pan on level change
  const handleSelectDay = useCallback((day: Parameters<typeof selectDay>[0]) => {
    setPan({ x: 0, y: 0 });
    selectDay(day);
  }, [selectDay]);

  const handleSelectCertification = useCallback((cert: Parameters<typeof selectCertification>[0]) => {
    setPan({ x: 0, y: 0 });
    selectCertification(cert);
  }, [selectCertification]);

  const handleGoBack = useCallback(() => {
    setPan({ x: 0, y: 0 });
    goBack();
  }, [goBack]);

  // Pan/drag handlers
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    // Only pan with left mouse button
    if (e.button !== 0) return;
    setIsPanning(true);
    panStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
  }, [pan]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isPanning) return;
    const dx = e.clientX - panStartRef.current.x;
    const dy = e.clientY - panStartRef.current.y;
    setPan({
      x: panStartRef.current.panX + dx,
      y: panStartRef.current.panY + dy,
    });
  }, [isPanning]);

  const handleMouseUp = useCallback(() => {
    setIsPanning(false);
  }, []);

  const handleMouseLeave = useCallback(() => {
    setIsPanning(false);
  }, []);

  const resetPan = useCallback(() => {
    setPan({ x: 0, y: 0 });
  }, []);

  // Update dimensions on resize
  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setDimensions({ width: rect.width, height: rect.height });
      }
    };

    updateDimensions();
    window.addEventListener("resize", updateDimensions);
    return () => window.removeEventListener("resize", updateDimensions);
  }, []);

  // Layout calculations
  const dayLayout = useDayLayout(dimensions.width, dimensions.height);

  const certLayout = useCertificationLayout(
    state.selectedDay?.certifications.length || 0,
    dimensions.width,
    dimensions.height,
    state.selectedDayId === 1 ? "left" : "right"
  );

  // Get position for objective layout - objectives expand from screen center
  const selectedCertPosition: NodePosition = useMemo(() => {
    // In OBJECTIVES view, objectives expand from center of screen
    // The parent certification moves to the corner
    return {
      x: dimensions.width / 2,
      y: dimensions.height / 2,
      angle: state.selectedDayId === 1 ? 0 : 180,
    };
  }, [dimensions, state.selectedDayId]);

  const objectiveLayout = useObjectiveLayout(
    state.selectedCert?.objectives.length || 0,
    dimensions.width,
    dimensions.height,
    selectedCertPosition
  );

  // Get level title
  const getLevelTitle = (): string => {
    switch (state.level) {
      case "DAYS":
        return "Choose Your Day";
      case "CERTIFICATIONS":
        return state.selectedDay?.label || "Certifications";
      case "OBJECTIVES":
        return state.selectedCert?.name || "Objectives";
      default:
        return "";
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <Box
        sx={{
          width: "100%",
          height: "100%",
          minHeight: 600,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "rgba(3, 7, 18, 1)",
        }}
      >
        <Box sx={{ textAlign: "center" }}>
          <CircularProgress sx={{ color: "#2dd4a8" }} size={48} />
          <Typography sx={{ mt: 2, color: "rgba(255,255,255,0.6)" }}>
            Loading constellation...
          </Typography>
        </Box>
      </Box>
    );
  }

  // Error state
  if (error || !constellationData) {
    return (
      <Box
        sx={{
          width: "100%",
          height: "100%",
          minHeight: 600,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "rgba(3, 7, 18, 1)",
        }}
      >
        <Typography sx={{ color: "rgba(255,255,255,0.6)" }}>
          Failed to load constellation data
        </Typography>
      </Box>
    );
  }

  return (
    <Box
      ref={containerRef}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseLeave}
      sx={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        borderRadius: 2,
        cursor: isPanning ? "grabbing" : "grab",
        userSelect: "none",
      }}
    >
      {/* Animated background */}
      <NeuralBackground particleCount={40} />

      {/* Header with back button and title */}
      <Box
        sx={{
          position: "absolute",
          top: 24,
          left: 24,
          right: 24,
          display: "flex",
          alignItems: "center",
          gap: 2,
          zIndex: 20,
        }}
      >
        <Fade in={canGoBack}>
          <IconButton
            onClick={handleGoBack}
            sx={{
              color: "rgba(255,255,255,0.7)",
              backgroundColor: "rgba(255,255,255,0.05)",
              backdropFilter: "blur(10px)",
              border: "1px solid rgba(255,255,255,0.1)",
              "&:hover": {
                backgroundColor: "rgba(255,255,255,0.1)",
                color: "#fff",
              },
            }}
          >
            <ArrowBackIcon />
          </IconButton>
        </Fade>

        {/* Reset pan button - only show when panned */}
        <Fade in={pan.x !== 0 || pan.y !== 0}>
          <IconButton
            onClick={resetPan}
            sx={{
              color: "rgba(255,255,255,0.7)",
              backgroundColor: "rgba(255,255,255,0.05)",
              backdropFilter: "blur(10px)",
              border: "1px solid rgba(255,255,255,0.1)",
              "&:hover": {
                backgroundColor: "rgba(255,255,255,0.1)",
                color: "#fff",
              },
            }}
          >
            <CenterIcon />
          </IconButton>
        </Fade>

        <AnimatePresence mode="wait">
          <Box
            key={state.level}
            component={motion.div}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.3 }}
          >
            <Typography
              variant="h5"
              sx={{
                color: "#fff",
                fontWeight: 600,
                textShadow: "0 2px 10px rgba(0,0,0,0.5)",
              }}
            >
              {getLevelTitle()}
            </Typography>
          </Box>
        </AnimatePresence>
      </Box>

      {/* Breadcrumb */}
      <Box
        sx={{
          position: "absolute",
          bottom: 24,
          left: "50%",
          transform: "translateX(-50%)",
          display: "flex",
          alignItems: "center",
          gap: 1,
          zIndex: 20,
          px: 3,
          py: 1.5,
          borderRadius: 3,
          backgroundColor: "rgba(0,0,0,0.4)",
          backdropFilter: "blur(10px)",
          border: "1px solid rgba(255,255,255,0.1)",
        }}
      >
        <BreadcrumbItem
          label="Days"
          isActive={state.level === "DAYS"}
          onClick={() => state.level !== "DAYS" && handleGoBack()}
        />
        {state.selectedDay && (
          <>
            <BreadcrumbSeparator />
            <BreadcrumbItem
              label={state.selectedDay.label}
              isActive={state.level === "CERTIFICATIONS"}
              onClick={() => state.level === "OBJECTIVES" && handleGoBack()}
            />
          </>
        )}
        {state.selectedCert && (
          <>
            <BreadcrumbSeparator />
            <BreadcrumbItem label={state.selectedCert.name} isActive={true} />
          </>
        )}
      </Box>

      {/* Pannable content container */}
      <Box
        sx={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          transform: `translate(${pan.x}px, ${pan.y}px)`,
          transition: isPanning ? "none" : "transform 0.3s ease-out",
        }}
      >
        {/* Connection lines SVG layer */}
        <ConnectionLinesContainer width={dimensions.width} height={dimensions.height}>
          <AnimatePresence>
            {/* Day to certification connections */}
            {state.level === "CERTIFICATIONS" && state.selectedDay && (
              <>
                {state.selectedDay.certifications.map((cert, index) => {
                  const dayPos =
                    state.selectedDayId === 1 ? dayLayout.day1 : dayLayout.day2;
                  const certPos = certLayout[index];
                  if (!certPos) return null;

                  // Day node position when selected: animates with x/y offset from base position
                  // Base position is centered at dayPos, then framer motion adds offsets
                  const dayNodeX = dayPos.x + (state.selectedDayId === 1 ? -120 : 120);
                  const dayNodeY = dayPos.y - 220;
                  const scaledDayRadius = (DAY_NODE_SIZE / 2) * 0.45; // 180px * 0.45 scale / 2 = ~40px

                  // Get edge points for clean connections
                  const dayEdge = getEdgePoint(dayNodeX, dayNodeY, scaledDayRadius, certPos.x, certPos.y);
                  const certEdge = getEdgePoint(certPos.x, certPos.y, CERT_NODE_SIZE / 2, dayNodeX, dayNodeY);

                  return (
                    <ConnectionLine
                      key={`day-cert-${cert.slug}`}
                      x1={dayEdge.x}
                      y1={dayEdge.y}
                      x2={certEdge.x}
                      y2={certEdge.y}
                      color={`${CERTIFICATION_COLORS[cert.slug] || "#6b7280"}60`}
                      delay={getStaggerDelay(index, 0.03)}
                    />
                  );
                })}
              </>
            )}

            {/* Certification to objective connections */}
            {state.level === "OBJECTIVES" && state.selectedCert && (
              <>
                {state.selectedCert.objectives.map((obj, index) => {
                  const objPos = objectiveLayout[index];
                  if (!objPos) return null;

                  // Parent certification is in the corner (150px * 0.9 scale = 135px, radius = 67.5px)
                  const parentCertX = state.selectedDayId === 1 ? 140 : dimensions.width - 140;
                  const parentCertY = 140;
                  const parentCertRadius = 68;

                  // Get edge points for clean connections
                  const certEdge = getEdgePoint(parentCertX, parentCertY, parentCertRadius, objPos.x, objPos.y);
                  const objEdge = getEdgePoint(objPos.x, objPos.y, OBJ_NODE_SIZE / 2, parentCertX, parentCertY);

                  return (
                    <ConnectionLine
                      key={`cert-obj-${obj.slug}`}
                      x1={certEdge.x}
                      y1={certEdge.y}
                      x2={objEdge.x}
                      y2={objEdge.y}
                      color={`${CERTIFICATION_COLORS[state.selectedCert!.slug] || "#6b7280"}40`}
                      delay={getStaggerDelay(index, 0.02)}
                    />
                  );
                })}
              </>
            )}
          </AnimatePresence>
        </ConnectionLinesContainer>

        {/* Day nodes - only show in DAYS and CERTIFICATIONS levels */}
        <AnimatePresence>
          {constellationData.map((day) => {
            const position = day.id === 1 ? dayLayout.day1 : dayLayout.day2;
            const isSelected = state.selectedDayId === day.id;
            // Hide Day nodes in OBJECTIVES view - certification becomes the parent
            const isVisible =
              state.level === "DAYS" ||
              (state.level === "CERTIFICATIONS" && isSelected);

            return (
              <DayNode
                key={`day-${day.id}`}
                day={day}
                position={position}
                isSelected={state.level !== "DAYS" && isSelected}
                isVisible={isVisible}
                onClick={() => {
                  if (state.level === "DAYS") {
                    handleSelectDay(day);
                  } else if (state.level === "CERTIFICATIONS") {
                    // Click on Day node goes back to DAYS view
                    handleGoBack();
                  }
                }}
                delay={day.id === 1 ? 0 : 0.1}
              />
            );
          })}
        </AnimatePresence>

        {/* Certification nodes */}
        <AnimatePresence>
          {state.level !== "DAYS" && state.selectedDay && (
            <>
              {state.selectedDay.certifications.map((cert, index) => {
                const position = certLayout[index];
                if (!position) return null;

                const isSelected = state.selectedCertSlug === cert.slug;
                // Hide non-selected certifications when objectives are shown
                if (state.level === "OBJECTIVES" && !isSelected) return null;

                // In OBJECTIVES view, the selected certification acts as "parent" in corner
                const isParentInObjectives = state.level === "OBJECTIVES" && isSelected;

                return (
                  <CertificationNode
                    key={`cert-${cert.slug}`}
                    certification={cert}
                    position={position}
                    isSelected={isSelected}
                    isParent={isParentInObjectives}
                    parentPosition={isParentInObjectives ? {
                      x: state.selectedDayId === 1 ? 140 : dimensions.width - 140,
                      y: 140,
                    } : undefined}
                    onClick={() => handleSelectCertification(cert)}
                    delay={getStaggerDelay(index, 0.04)}
                  />
                );
              })}
            </>
          )}
        </AnimatePresence>

        {/* Objective nodes */}
        <AnimatePresence>
          {state.level === "OBJECTIVES" && state.selectedCert && (
            <>
              {state.selectedCert.objectives.map((obj, index) => {
                const position = objectiveLayout[index];
                if (!position) return null;

                return (
                  <ObjectiveNode
                    key={`obj-${obj.slug}`}
                    objective={obj}
                    position={position}
                    color={CERTIFICATION_COLORS[state.selectedCert!.slug] || "#6b7280"}
                    delay={getStaggerDelay(index, 0.03)}
                  />
                );
              })}
            </>
          )}
        </AnimatePresence>
      </Box>
    </Box>
  );
}

// Breadcrumb components
function BreadcrumbItem({
  label,
  isActive,
  onClick,
}: {
  label: string;
  isActive: boolean;
  onClick?: () => void;
}) {
  return (
    <Typography
      onClick={onClick}
      sx={{
        fontSize: "0.85rem",
        color: isActive ? "#2dd4a8" : "rgba(255,255,255,0.5)",
        fontWeight: isActive ? 600 : 400,
        cursor: onClick && !isActive ? "pointer" : "default",
        transition: "color 0.2s ease",
        "&:hover": onClick && !isActive ? { color: "rgba(255,255,255,0.8)" } : undefined,
      }}
    >
      {label}
    </Typography>
  );
}

function BreadcrumbSeparator() {
  return (
    <Typography sx={{ color: "rgba(255,255,255,0.3)", fontSize: "0.85rem" }}>
      /
    </Typography>
  );
}
