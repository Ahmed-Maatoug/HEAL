"use client";

import { useEffect } from "react";
import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import { useAppDispatch } from "@/store/hooks";
import { setCurrentArticle, startReadingSession } from "@/store/slices/medicalLibrarySlice";
import { uworldTheme } from "@/theme/uworldTheme";
import { sampleMedicalArticle } from "@/data/sampleArticle";
import ArticleLayout from "@/features/medical-library/components/ArticleLayout";
import ArticleSidebar from "@/features/medical-library/components/ArticleSidebar";
import ArticleToolbar from "@/features/medical-library/components/ArticleToolbar";
import ArticleContent from "@/features/medical-library/components/ArticleContent";
import SelectionPopover from "@/features/medical-library/components/SelectionPopover";
import NotesPanel from "@/features/medical-library/components/NotesPanel";

/**
 * Medical Library Page - UWorld-inspired article viewer
 * Features:
 * - Professional blue/white theme
 * - Multi-color text highlighting
 * - Auto-scroll navigation sync
 * - Reading progress tracking
 * - Notes and bookmarks
 */
export default function MedicalLibraryPage() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    // Load sample article
    dispatch(setCurrentArticle(sampleMedicalArticle));
    dispatch(startReadingSession(sampleMedicalArticle.id));

    // Cleanup on unmount
    return () => {
      // End reading session could be called here if needed
    };
  }, [dispatch]);

  return (
    <ThemeProvider theme={uworldTheme}>
      <CssBaseline />
      <ArticleLayout
        sidebar={<ArticleSidebar />}
        toolbar={<ArticleToolbar />}
        notesPanel={<NotesPanel />}
      >
        <ArticleContent />
      </ArticleLayout>
      <SelectionPopover />
    </ThemeProvider>
  );
}
