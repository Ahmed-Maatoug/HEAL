"use client";

import { Box } from "@mui/material";
import { ReactNode } from "react";
import { HeartbeatLoader } from "../loading/HeartbeatLoader";

interface LoadingWrapperProps {
  isLoading: boolean;
  children: ReactNode;
  message?: string;
  minHeight?: string | number;
  fullscreen?: boolean;
}

export function LoadingWrapper({
  isLoading,
  children,
  message = "Loading...",
  minHeight = 400,
  fullscreen = false,
}: LoadingWrapperProps) {
  if (isLoading) {
    return (
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: fullscreen ? "100vh" : minHeight,
          width: "100%",
        }}
      >
        <HeartbeatLoader message={message} fullscreen={fullscreen} />
      </Box>
    );
  }

  return <>{children}</>;
}

export default LoadingWrapper;
