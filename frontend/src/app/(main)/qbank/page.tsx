"use client";

import { useState, useCallback, useMemo } from "react";
import {
  Box,
  Typography,
  Grid2 as Grid,
  Card,
  Checkbox,
  FormControlLabel,
  TextField,
  Button,
  Chip,
  Slider,
  Skeleton,
  Alert,
} from "@mui/material";
import {
  FilterList,
  PlayArrow,
  CheckCircle,
  Refresh,
} from "@mui/icons-material";
import { CERTIFICATION_COLOR_MAP } from "@/constants/certificationColors";
import { StudyStatusFilter } from "@/components/qbank";
import { PageTitle } from "@/components/common";
import {
  useGetStudyStatusCountsQuery,
  useLazyGetQBankQuestionsQuery,
  type StudyStatus,
} from "@/api/qbankApi";

// --- Mock Data (to be replaced with real API data) ---

const SPECIALTIES = [
  {
    id: 1,
    name: "Cardiologie-CCV",
    count: 120,
    color: CERTIFICATION_COLOR_MAP["Cardiologie-CCV"],
  },
  {
    id: 2,
    name: "Chirurgie Générale",
    count: 85,
    color: CERTIFICATION_COLOR_MAP["Chirurgie Générale"],
  },
  {
    id: 3,
    name: "Endocrinologie",
    count: 94,
    color: CERTIFICATION_COLOR_MAP["Endocrinologie"],
  },
  {
    id: 4,
    name: "Gastrologie-Entérologie",
    count: 110,
    color: CERTIFICATION_COLOR_MAP["Gastrologie-Entérologie"],
  },
  {
    id: 5,
    name: "Gynécologie-Obstétrique",
    count: 156,
    color: CERTIFICATION_COLOR_MAP["Gynécologie-Obstétrique"],
  },
  {
    id: 6,
    name: "Hématologie",
    count: 78,
    color: CERTIFICATION_COLOR_MAP["Hématologie"],
  },
  {
    id: 7,
    name: "Infectieux",
    count: 132,
    color: CERTIFICATION_COLOR_MAP["Infectieux"],
  },
  {
    id: 8,
    name: "Neurologie",
    count: 98,
    color: CERTIFICATION_COLOR_MAP["Neurologie"],
  },
  {
    id: 9,
    name: "Néphrologie",
    count: 65,
    color: CERTIFICATION_COLOR_MAP["Néphrologie"],
  },
  {
    id: 10,
    name: "ORL, Ophtalmologie",
    count: 99,
    color: CERTIFICATION_COLOR_MAP["ORL, Ophtalmologie"],
  },
  {
    id: 11,
    name: "Ortho, Rhumato",
    count: 150,
    color: CERTIFICATION_COLOR_MAP["Ortho, Rhumato"],
  },
  {
    id: 12,
    name: "Pneumologie",
    count: 105,
    color: CERTIFICATION_COLOR_MAP["Pneumologie"],
  },
  {
    id: 13,
    name: "Psychiatrie",
    count: 76,
    color: CERTIFICATION_COLOR_MAP["Psychiatrie"],
  },
  {
    id: 14,
    name: "Pédiatrie",
    count: 145,
    color: CERTIFICATION_COLOR_MAP["Pédiatrie"],
  },
  {
    id: 15,
    name: "Réanimation",
    count: 42,
    color: CERTIFICATION_COLOR_MAP["Réanimation"],
  },
  {
    id: 16,
    name: "Urologie",
    count: 58,
    color: CERTIFICATION_COLOR_MAP["Urologie"],
  },
];

const SUBJECTS = [
  { name: "Ischémie Aiguë Des Membres", count: 45 },
  { name: "Syndromes Coronariens Aigus", count: 82 },
  { name: "Endocardites Infectieuses", count: 34 },
  { name: "Douleurs Thoraciques Aigües", count: 56 },
  { name: "Maladies Veineuses Thrombo-Emboliques", count: 67 },
  { name: "Hypertension Artérielle", count: 89 },
  { name: "Occlusions Intestinales Aiguës", count: 43 },
  { name: "Hémorragies Digestives", count: 51 },
  { name: "Hydatidoses Hépatiques & Pulmonaires", count: 28 },
  { name: "Péritonites Aiguës", count: 39 },
  { name: "Cancers Colorectaux", count: 64 },
  { name: "Appendicite Aiguë", count: 42 },
  { name: "Hépatites Virales", count: 55 },
  { name: "Diarrhées Chroniques", count: 37 },
  { name: "Ictères", count: 48 },
  { name: "Ulcère Gastrique & Duodénal", count: 52 },
  { name: "Cancer du col de l'utérus", count: 41 },
  { name: "Métrorragies", count: 33 },
  { name: "Cancer Du Sein", count: 76 },
  { name: "Contraception", count: 49 },
  { name: "Prééclampsies & Éclampsies", count: 31 },
  { name: "Grossesse Extra-utérine", count: 38 },
  { name: "Accident Vasculaire Cérébral", count: 85 },
  { name: "Céphalées", count: 47 },
  { name: "Épilepsies", count: 59 },
  { name: "Cancer Du Cavum", count: 24 },
  { name: "Œil Rouge", count: 29 },
  { name: "Dysphagies", count: 22 },
  { name: "Infections Des Voies Aériennes Supérieures", count: 61 },
  { name: "Infections Respiratoires Basses", count: 72 },
  { name: "Tuberculose Pulmonaire Commune", count: 58 },
  { name: "Broncho-Pneumopathie Chronique Obliterante", count: 65 },
  { name: "Cancers Broncho-Pulmonaires", count: 71 },
  { name: "Asthme", count: 84 },
  { name: "États Confusionnels", count: 26 },
  { name: "Troubles Anxieux", count: 53 },
  { name: "Troubles De L'humeur", count: 68 },
  { name: "Schizophrénie", count: 44 },
  { name: "Hyperthyroïdies", count: 35 },
  { name: "Hypothyroïdies de l'enfant et de l'adulte", count: 32 },
  { name: "Diabète Sucré", count: 91 },
  { name: "Dyslipidémies", count: 46 },
  { name: "Hypercalcémies", count: 19 },
  { name: "Insuffisance Surrénalienne Aiguë", count: 27 },
  { name: "Purpuras", count: 23 },
  { name: "Splénomégalies", count: 21 },
  { name: "Transfusion Sanguine", count: 36 },
  { name: "Anémies", count: 73 },
  { name: "Adénopathies Superficielles", count: 25 },
  { name: "Méningites Bactériennes & Virales", count: 49 },
  { name: "Infections Sexuellement Transmissibles", count: 54 },
  { name: "Troubles de l'hydratation, dyskaliémies", count: 62 },
  { name: "Troubles Acido-Basiques", count: 33 },
  { name: "Hématuries", count: 28 },
  { name: "Insuffisance Rénale Aiguë", count: 51 },
  { name: "Œdèmes", count: 31 },
  { name: "Polyarthrite Rhumatoïde", count: 42 },
  { name: "Arthrite Septique", count: 26 },
  { name: "Fractures Ouvertes De La Jambe", count: 34 },
  { name: "Vaccinations", count: 57 },
  { name: "Bronchiolite", count: 39 },
  { name: "Déshydratations Aiguës De L'enfant", count: 41 },
  { name: "Coma", count: 48 },
  { name: "P.E.C Douleur Aiguë", count: 55 },
  { name: "Brûlures Cutanées", count: 27 },
  { name: "État De Choc Hémorragique", count: 31 },
  { name: "Traumatisme Crânien", count: 43 },
  { name: "État De Choc Cardiogénique", count: 29 },
  { name: "Intoxications Aiguës", count: 52 },
  { name: "États Septiques Graves", count: 64 },
  { name: "Arrêt Cardiorespiratoire", count: 38 },
  { name: "Polytraumatismes", count: 47 },
  { name: "Infections Urinaires", count: 59 },
  { name: "Lithiases Urinaires", count: 36 },
  { name: "Tumeur De La Prostate", count: 45 },
];

const YEARS = [2020, 2021, 2022, 2023, 2024, 2025, 2026];

// TODO: Get from auth context
const MOCK_STUDENT_ID = 1;

// Mock status counts for testing UI (remove when API returns real data)
const MOCK_STATUS_COUNTS = {
  unused: 1245,
  correct: 850,
  incorrect: 320,
  marked: 156,
  omitted: 45,
};

export default function QBankPage() {
  // ==========================================
  // State
  // ==========================================
  const [selectedStatuses, setSelectedStatuses] = useState<StudyStatus[]>([
    "unused",
  ]);
  const [selectedEpreuve, setSelectedEpreuve] = useState<string[]>([
    "Jour.1",
    "Jour.2",
  ]);
  const [selectedSpecialties, setSelectedSpecialties] = useState<string[]>([]);
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const [selectedYears, setSelectedYears] = useState<number[]>(YEARS);
  const [questionCount, setQuestionCount] = useState<number>(50);
  const [isGenerating, setIsGenerating] = useState(false);

  // ==========================================
  // API Hooks
  // ==========================================

  // Get specialty IDs from selected specialty names
  const selectedSpecialtyIds = useMemo(() => {
    return selectedSpecialties
      .map((name) => SPECIALTIES.find((s) => s.name === name)?.id)
      .filter((id): id is number => id !== undefined);
  }, [selectedSpecialties]);

  // Study status counts query
  const {
    data: apiStatusCounts,
    isLoading: isLoadingCounts,
    refetch: refetchCounts,
  } = useGetStudyStatusCountsQuery({
    studentId: MOCK_STUDENT_ID,
    specialtyIds:
      selectedSpecialtyIds.length > 0 ? selectedSpecialtyIds : undefined,
  });

  // Use mock data if API returns no data (for testing)
  const statusCounts = useMemo(() => {
    if (apiStatusCounts && Object.values(apiStatusCounts).some((v) => v > 0)) {
      return apiStatusCounts;
    }
    // Fallback to mock data for testing
    return MOCK_STATUS_COUNTS;
  }, [apiStatusCounts]);

  // Lazy query for generating questions
  const [fetchQuestions, { isLoading: isFetchingQuestions }] =
    useLazyGetQBankQuestionsQuery();

  // ==========================================
  // Handlers
  // ==========================================

  const toggleSelection = <T,>(
    item: T,
    list: T[],
    setList: (l: T[]) => void
  ) => {
    if (list.includes(item)) {
      setList(list.filter((i) => i !== item));
    } else {
      setList([...list, item]);
    }
  };

  const handleStatusChange = useCallback((statuses: StudyStatus[]) => {
    setSelectedStatuses(statuses);
  }, []);

  const handleGenerate = useCallback(async () => {
    if (selectedStatuses.length === 0) {
      return;
    }

    setIsGenerating(true);

    try {
      const result = await fetchQuestions({
        studentId: MOCK_STUDENT_ID,
        statuses: selectedStatuses,
        specialtyIds:
          selectedSpecialtyIds.length > 0 ? selectedSpecialtyIds : undefined,
        limit: questionCount,
      }).unwrap();

      // TODO: Navigate to exam page with these questions
      console.log("Generated questions:", result);

      // For now, just show an alert
      if (result.length > 0) {
        alert(`Generated ${result.length} questions! Ready to start exam.`);
      } else {
        alert("No questions match your filters. Try adjusting your selection.");
      }
    } catch (error) {
      console.error("Error generating questions:", error);
      alert("Error generating questions. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  }, [selectedStatuses, selectedSpecialtyIds, questionCount, fetchQuestions]);

  // ==========================================
  // Computed Values
  // ==========================================

  const totalAvailableQuestions = useMemo(() => {
    if (!statusCounts) return 0;

    // Sum up counts for selected statuses
    return selectedStatuses.reduce((sum, status) => {
      return sum + (statusCounts[status] || 0);
    }, 0);
  }, [statusCounts, selectedStatuses]);

  const canGenerate =
    selectedStatuses.length > 0 && totalAvailableQuestions > 0 && !isGenerating;

  // ==========================================
  // Render
  // ==========================================

  return (
    <Box
      sx={{
        p: { xs: 1, sm: 2 },
        pb: { xs: 4, sm: 6 },
        overflowX: "hidden",
      }}
    >
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 2,
          maxWidth: "1600px",
          mx: "auto",
        }}
      >
        <PageTitle
          title="Questions Bank"
          description="Practice with curated medical questions across all specialties"
          actions={
            <Button
              size="small"
              startIcon={<Refresh />}
              onClick={() => refetchCounts()}
              disabled={isLoadingCounts}
              sx={{ color: "text.secondary" }}
            >
              Refresh
            </Button>
          }
        />

        {/* Top Row: Study Status & Exam Session */}
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 7 }}>
            {/* Study Status Filter - Real API Integration */}
            <StudyStatusFilter
              selectedStatuses={selectedStatuses}
              onStatusChange={handleStatusChange}
              counts={statusCounts}
              isLoading={isLoadingCounts}
              title="STUDY STATUS"
            />
          </Grid>
          <Grid size={{ xs: 12, md: 5 }}>
            <Card className="heal-glass-card" sx={{ p: 2, height: "100%" }}>
              <Typography
                variant="subtitle2"
                color="text.secondary"
                fontWeight={600}
                gutterBottom
              >
                EXAM SESSION
              </Typography>
              <Box sx={{ display: "flex", gap: 2 }}>
                {["Jour.1", "Jour.2"].map((epreuve) => (
                  <FormControlLabel
                    key={epreuve}
                    control={
                      <Checkbox
                        size="small"
                        checked={selectedEpreuve.includes(epreuve)}
                        onChange={() =>
                          toggleSelection(
                            epreuve,
                            selectedEpreuve,
                            setSelectedEpreuve
                          )
                        }
                        className="heal-checkbox"
                        checkedIcon={
                          <Box
                            className="heal-checkbox checked"
                            sx={{ width: 16, height: 16 }}
                          >
                            <CheckCircle
                              sx={{ fontSize: 14, color: "white" }}
                            />
                          </Box>
                        }
                        icon={
                          <Box
                            className="heal-checkbox"
                            sx={{ width: 16, height: 16 }}
                          />
                        }
                      />
                    }
                    label={<Typography variant="body2">{epreuve}</Typography>}
                  />
                ))}
              </Box>

              {/* Available Questions Info */}
              <Box
                sx={{
                  mt: 2,
                  pt: 2,
                  borderTop: "1px solid rgba(255,255,255,0.1)",
                }}
              >
                <Typography variant="caption" color="text.secondary">
                  Available questions:{" "}
                  {isLoadingCounts ? (
                    <Skeleton
                      variant="text"
                      width={40}
                      sx={{ display: "inline-block" }}
                    />
                  ) : (
                    <Typography
                      component="span"
                      variant="caption"
                      fontWeight={700}
                      color="primary.main"
                    >
                      {totalAvailableQuestions}
                    </Typography>
                  )}
                </Typography>
              </Box>
            </Card>
          </Grid>
        </Grid>

        {/* Warning if no status selected */}
        {selectedStatuses.length === 0 && (
          <Alert severity="info" sx={{ borderRadius: 2 }}>
            Select at least one study status to generate questions.
          </Alert>
        )}

        {/* Specialties */}
        <Card className="heal-glass-card" sx={{ p: 2 }}>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              mb: 1,
              alignItems: "center",
            }}
          >
            <Typography
              variant="subtitle2"
              color="text.secondary"
              fontWeight={600}
            >
              SPECIALTY ({selectedSpecialties.length}/{SPECIALTIES.length})
            </Typography>
            <Button
              size="small"
              variant="text"
              sx={{ fontSize: 11, color: "primary.main", fontWeight: 600 }}
              onClick={() =>
                setSelectedSpecialties(
                  selectedSpecialties.length === SPECIALTIES.length
                    ? []
                    : SPECIALTIES.map((s) => s.name)
                )
              }
            >
              {selectedSpecialties.length === SPECIALTIES.length
                ? "Deselect All"
                : "Select All"}
            </Button>
          </Box>
          <Grid container spacing={{ xs: 0.5, sm: 1 }}>
            {SPECIALTIES.map((spec) => (
              <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }} key={spec.id}>
                <Box
                  onClick={() =>
                    toggleSelection(
                      spec.name,
                      selectedSpecialties,
                      setSelectedSpecialties
                    )
                  }
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    p: { xs: 0.75, sm: 1 },
                    borderRadius: 1,
                    cursor: "pointer",
                    bgcolor: selectedSpecialties.includes(spec.name)
                      ? `${spec.color}20`
                      : "transparent",
                    border: "1px solid",
                    borderColor: selectedSpecialties.includes(spec.name)
                      ? spec.color
                      : "rgba(255,255,255,0.05)",
                    transition: "all 0.2s",
                    "&:hover": {
                      borderColor: spec.color,
                      bgcolor: `${spec.color}10`,
                    },
                  }}
                >
                  <Box
                    sx={{
                      width: 4,
                      height: 20,
                      borderRadius: 1,
                      bgcolor: spec.color,
                      mr: 1,
                      flexShrink: 0,
                    }}
                  />
                  <Typography
                    variant="caption"
                    noWrap
                    sx={{
                      fontWeight: 500,
                      flex: 1,
                      fontSize: { xs: "0.65rem", sm: "0.7rem" },
                    }}
                  >
                    {spec.name}
                  </Typography>
                  <Chip
                    label={spec.count}
                    size="small"
                    sx={{
                      height: 16,
                      fontSize: 10,
                      borderRadius: 0.5,
                      bgcolor: `${spec.color}25`,
                      color: spec.color,
                      fontWeight: 600,
                    }}
                  />
                </Box>
              </Grid>
            ))}
          </Grid>
        </Card>

        {/* Subjects - Full Width, No Scroll */}
        <Card className="heal-glass-card" sx={{ p: 2 }}>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              mb: 1,
              alignItems: "center",
            }}
          >
            <Typography
              variant="subtitle2"
              color="text.secondary"
              fontWeight={600}
            >
              SUBJECT ({selectedSubjects.length}/{SUBJECTS.length})
            </Typography>
            <Button
              size="small"
              variant="text"
              sx={{ fontSize: 11, color: "primary.main", fontWeight: 600 }}
              onClick={() =>
                setSelectedSubjects(
                  selectedSubjects.length === SUBJECTS.length
                    ? []
                    : SUBJECTS.map((s) => s.name)
                )
              }
            >
              {selectedSubjects.length === SUBJECTS.length
                ? "Deselect All"
                : "Select All"}
            </Button>
          </Box>
          <Grid container spacing={1}>
            {SUBJECTS.map((subject) => (
              <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }} key={subject.name}>
                <Box
                  onClick={() =>
                    toggleSelection(
                      subject.name,
                      selectedSubjects,
                      setSelectedSubjects
                    )
                  }
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    p: 1,
                    borderRadius: 1,
                    cursor: "pointer",
                    bgcolor: selectedSubjects.includes(subject.name)
                      ? "rgba(45, 212, 168, 0.15)"
                      : "transparent",
                    border: "1px solid",
                    borderColor: selectedSubjects.includes(subject.name)
                      ? "primary.main"
                      : "rgba(255,255,255,0.05)",
                    transition: "all 0.2s",
                    "&:hover": {
                      borderColor: "primary.main",
                      bgcolor: "rgba(45, 212, 168, 0.05)",
                    },
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      overflow: "hidden",
                    }}
                  >
                    <Checkbox
                      size="small"
                      checked={selectedSubjects.includes(subject.name)}
                      sx={{ p: 0, color: "rgba(255,255,255,0.2)" }}
                      className="heal-checkbox"
                      checkedIcon={
                        <Box
                          className="heal-checkbox checked"
                          sx={{ width: 14, height: 14 }}
                        >
                          <CheckCircle sx={{ fontSize: 12, color: "white" }} />
                        </Box>
                      }
                      icon={
                        <Box
                          className="heal-checkbox"
                          sx={{ width: 14, height: 14 }}
                        />
                      }
                    />
                    <Typography
                      variant="caption"
                      noWrap
                      sx={{ fontWeight: 500, fontSize: "0.7rem" }}
                    >
                      {subject.name}
                    </Typography>
                  </Box>
                  <Chip
                    label={subject.count}
                    size="small"
                    sx={{
                      height: 16,
                      fontSize: 10,
                      borderRadius: 0.5,
                      bgcolor: "rgba(255,255,255,0.1)",
                      ml: 1,
                    }}
                  />
                </Box>
              </Grid>
            ))}
          </Grid>
        </Card>

        {/* Bottom Controls: Year & Generate */}
        <Card className="heal-glass-card" sx={{ p: 2 }}>
          <Grid container spacing={3} alignItems="center">
            <Grid size={{ xs: 12, lg: 5 }}>
              <Typography
                variant="subtitle2"
                color="text.secondary"
                fontWeight={600}
                gutterBottom
              >
                YEAR
              </Typography>
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                {YEARS.map((year) => (
                  <Chip
                    key={year}
                    label={year}
                    onClick={() =>
                      toggleSelection(year, selectedYears, setSelectedYears)
                    }
                    color={selectedYears.includes(year) ? "primary" : "default"}
                    variant={
                      selectedYears.includes(year) ? "filled" : "outlined"
                    }
                    size="small"
                    sx={{ borderRadius: 1 }}
                  />
                ))}
              </Box>
            </Grid>
            <Grid size={{ xs: 12, lg: 7 }}>
              <Typography
                variant="subtitle2"
                color="text.secondary"
                fontWeight={600}
                gutterBottom
              >
                NOMBRE DE QCMs (Max{" "}
                {Math.min(300, totalAvailableQuestions || 300)})
              </Typography>
              <Box
                sx={{
                  display: "flex",
                  flexDirection: { xs: "column", sm: "row" },
                  alignItems: { xs: "stretch", sm: "center" },
                  gap: { xs: 2, sm: 3 },
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 2,
                    flex: 1,
                  }}
                >
                  <Slider
                    value={Math.min(
                      questionCount,
                      totalAvailableQuestions || questionCount
                    )}
                    onChange={(_, v) => setQuestionCount(v as number)}
                    min={10}
                    max={Math.min(300, totalAvailableQuestions || 300)}
                    step={10}
                    color="primary"
                    disabled={totalAvailableQuestions === 0}
                    sx={{
                      flex: 1,
                      height: { xs: 10, sm: 6 },
                      "& .MuiSlider-thumb": {
                        width: { xs: 24, sm: 18 },
                        height: { xs: 24, sm: 18 },
                      },
                      "& .MuiSlider-track": { height: { xs: 10, sm: 6 } },
                      "& .MuiSlider-rail": { height: { xs: 10, sm: 6 } },
                    }}
                  />
                  <TextField
                    type="number"
                    value={questionCount}
                    onChange={(e) =>
                      setQuestionCount(
                        Math.min(
                          Math.min(300, totalAvailableQuestions || 300),
                          Math.max(1, Number(e.target.value))
                        )
                      )
                    }
                    size="small"
                    disabled={totalAvailableQuestions === 0}
                    sx={{
                      width: { xs: 80, sm: 100 },
                      "& .MuiInputBase-root": {
                        height: { xs: 52, sm: 48 },
                        bgcolor: "rgba(0, 0, 0, 0.2)",
                        borderRadius: "12px",
                        border: "1px solid rgba(255, 255, 255, 0.1)",
                        color: "#ffffff",
                        "&.Mui-focused": {
                          borderColor: "primary.main",
                          boxShadow: "0 0 0 2px rgba(45, 212, 168, 0.2)",
                        },
                      },
                      "& .MuiInputBase-input": {
                        py: 0,
                        textAlign: "center",
                        fontWeight: 700,
                        fontSize: { xs: "1.1rem", sm: "1rem" },
                      },
                      "& fieldset": { border: "none" },
                    }}
                  />
                </Box>
                <Button
                  variant="contained"
                  className="heal-btn-primary"
                  startIcon={<PlayArrow />}
                  onClick={handleGenerate}
                  disabled={!canGenerate}
                  sx={{
                    minWidth: { xs: "100%", sm: 160 },
                    height: { xs: 52, sm: 48 },
                    fontSize: { xs: "1.1rem", sm: "1rem" },
                    boxShadow: canGenerate
                      ? "0 0 20px rgba(45, 212, 168, 0.3)"
                      : "none",
                    opacity: canGenerate ? 1 : 0.5,
                  }}
                >
                  {isGenerating || isFetchingQuestions
                    ? "CHARGEMENT..."
                    : "GÉNÉRER"}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </Card>
      </Box>
    </Box>
  );
}
