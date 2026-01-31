import { Box, Typography, Paper } from "@mui/material";

interface ColorLegendProps {
  variant?: "standard" | "exam";
}

export default function ColorLegend({ variant = "standard" }: ColorLegendProps) {
  return (
    <Paper sx={{ p: 2 }} elevation={0} variant="outlined">
      <Typography variant="subtitle2" gutterBottom>
        Légende des statuts
      </Typography>
      <Box sx={{ mt: 2, display: "flex", flexDirection: "column", gap: 1 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Box sx={{ width: 16, height: 16, borderRadius: 1, bgcolor: "#22c55e" }} />
          <Typography variant="caption" color="text.secondary">
            Correct{variant === "exam" ? "e" : ""}
          </Typography>
        </Box>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Box sx={{ width: 16, height: 16, borderRadius: 1, bgcolor: "#f59e0b" }} />
          <Typography variant="caption" color="text.secondary">
            {variant === "exam" ? "Partielle" : "Partial"}
          </Typography>
        </Box>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Box sx={{ width: 16, height: 16, borderRadius: 1, bgcolor: "#ef4444" }} />
          <Typography variant="caption" color="text.secondary">
            Incorrect{variant === "exam" ? "e" : ""}
          </Typography>
        </Box>
        {variant === "exam" && (
          <>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Box
                sx={{
                  width: 16,
                  height: 16,
                  borderRadius: 1,
                  border: "2px solid",
                  borderColor: "warning.main",
                  bgcolor: "transparent",
                }}
              />
              <Typography variant="caption" color="text.secondary">
                Signalée
              </Typography>
            </Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Box
                sx={{
                  width: 16,
                  height: 16,
                  borderRadius: 1,
                  border: "2px solid",
                  borderColor: "error.main",
                  bgcolor: "transparent",
                }}
              />
              <Typography variant="caption" color="text.secondary">
                À réviser
              </Typography>
            </Box>
          </>
        )}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Box
            sx={{
              width: 16,
              height: 16,
              borderRadius: 1,
              border: "2px dashed",
              borderColor: "divider",
              bgcolor: "transparent",
            }}
          />
          <Typography variant="caption" color="text.secondary">
            Non répondue
          </Typography>
        </Box>
      </Box>
    </Paper>
  );
}
