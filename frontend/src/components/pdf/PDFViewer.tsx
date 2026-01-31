"use client";

import { useState, useCallback } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import {
  Box,
  IconButton,
  Typography,
  CircularProgress,
  Alert,
  Paper,
  Slider,
} from "@mui/material";
import {
  ZoomIn,
  ZoomOut,
  NavigateBefore,
  NavigateNext,
  FirstPage,
  LastPage,
  Fullscreen,
} from "@mui/icons-material";

// Set up PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

interface PDFViewerProps {
  url: string;
  title?: string;
}

export default function PDFViewer({ url }: PDFViewerProps) {
  const [numPages, setNumPages] = useState<number>(0);
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [scale, setScale] = useState<number>(1.0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const onDocumentLoadSuccess = useCallback(
    ({ numPages }: { numPages: number }) => {
      setNumPages(numPages);
      setIsLoading(false);
    },
    []
  );

  const onDocumentLoadError = useCallback((error: Error) => {
    setError(`Failed to load PDF: ${error.message}`);
    setIsLoading(false);
  }, []);

  const goToPage = (page: number) => {
    setPageNumber(Math.max(1, Math.min(numPages, page)));
  };

  const zoomIn = () => setScale((prev) => Math.min(prev + 0.25, 3.0));
  const zoomOut = () => setScale((prev) => Math.max(prev - 0.25, 0.5));

  const handleFullscreen = () => {
    const element = document.getElementById("pdf-container");
    if (element?.requestFullscreen) {
      element.requestFullscreen();
    }
  };

  if (error) {
    return (
      <Alert severity="error" sx={{ m: 2 }}>
        {error}
      </Alert>
    );
  }

  return (
    <Box
      id="pdf-container"
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        bgcolor: "background.default",
      }}
    >
      {/* Toolbar */}
      <Paper
        elevation={1}
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          p: 1,
          borderRadius: 0,
          gap: 2,
        }}
      >
        {/* Navigation */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
          <IconButton
            size="small"
            onClick={() => goToPage(1)}
            disabled={pageNumber <= 1}
          >
            <FirstPage />
          </IconButton>
          <IconButton
            size="small"
            onClick={() => goToPage(pageNumber - 1)}
            disabled={pageNumber <= 1}
          >
            <NavigateBefore />
          </IconButton>
          <Typography variant="body2" sx={{ mx: 1 }}>
            Page {pageNumber} of {numPages}
          </Typography>
          <IconButton
            size="small"
            onClick={() => goToPage(pageNumber + 1)}
            disabled={pageNumber >= numPages}
          >
            <NavigateNext />
          </IconButton>
          <IconButton
            size="small"
            onClick={() => goToPage(numPages)}
            disabled={pageNumber >= numPages}
          >
            <LastPage />
          </IconButton>
        </Box>

        {/* Page Slider */}
        {numPages > 1 && (
          <Box sx={{ flex: 1, maxWidth: 200, mx: 2 }}>
            <Slider
              value={pageNumber}
              min={1}
              max={numPages}
              onChange={(_, value) => goToPage(value as number)}
              size="small"
            />
          </Box>
        )}

        {/* Zoom Controls */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
          <IconButton size="small" onClick={zoomOut} disabled={scale <= 0.5}>
            <ZoomOut />
          </IconButton>
          <Typography
            variant="body2"
            sx={{ minWidth: 50, textAlign: "center" }}
          >
            {Math.round(scale * 100)}%
          </Typography>
          <IconButton size="small" onClick={zoomIn} disabled={scale >= 3.0}>
            <ZoomIn />
          </IconButton>
          <IconButton size="small" onClick={handleFullscreen}>
            <Fullscreen />
          </IconButton>
        </Box>
      </Paper>

      {/* PDF Content */}
      <Box
        sx={{
          flex: 1,
          overflow: "auto",
          display: "flex",
          justifyContent: "center",
          p: 2,
          bgcolor: "grey.900",
        }}
      >
        {isLoading && (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              height: "100%",
            }}
          >
            <CircularProgress />
          </Box>
        )}
        <Document
          file={url}
          onLoadSuccess={onDocumentLoadSuccess}
          onLoadError={onDocumentLoadError}
          loading={null}
        >
          <Page
            pageNumber={pageNumber}
            scale={scale}
            renderTextLayer={false}
            renderAnnotationLayer={false}
            loading={null}
          />
        </Document>
      </Box>
    </Box>
  );
}
