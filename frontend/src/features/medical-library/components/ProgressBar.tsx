"use client";

import { useEffect, useState } from "react";
import { Box } from "@mui/material";

/**
 * ProgressBar - Scroll progress indicator
 * Fixed at very top of page, shows reading progress with gradient
 */
export default function ProgressBar() {
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
      const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const progress = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;
      setScrollProgress(progress);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll(); // Initial calculation

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      {/* Background bar */}
      <Box
        sx={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          height: "3px",
          backgroundColor: "#F0F0F0",
          zIndex: 1001,
        }}
      />

      {/* Progress fill with gradient */}
      <Box
        sx={{
          position: "fixed",
          top: 0,
          left: 0,
          height: "3px",
          width: `${scrollProgress}%`,
          background: "linear-gradient(90deg, #0066CC 0%, #27AE60 100%)",
          transition: "width 100ms ease-out",
          zIndex: 1002,
        }}
      />
    </>
  );
}
