"use client";

import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
} from "@mui/material";
import { useFocusMode } from "@/contexts/FocusModeContext";

interface ContentTableProps {
  title: string;
  headers: string[];
  rows: string[][];
  caption?: string;
}

export function ContentTable({ title, headers, rows, caption }: ContentTableProps) {
  const { isFullFocusMode } = useFocusMode();

  return (
    <Box sx={{ my: 4 }}>
      <Typography
        variant="subtitle1"
        fontWeight={700}
        sx={{ 
          mb: 2,
          color: "primary.main",
          fontSize: isFullFocusMode ? "1.4rem" : "1.2rem"
        }}
      >
        {title}
      </Typography>
      <TableContainer
        component={Paper}
        variant="outlined"
        sx={{
          borderRadius: 2,
          borderWidth: 2,
          "& .MuiTable-root": {
            minWidth: isFullFocusMode ? 600 : 400,
          },
        }}
      >
        <Table size={isFullFocusMode ? "medium" : "small"}>
          <TableHead>
            <TableRow
              sx={{
                bgcolor: "primary.main",
                "& th": {
                  color: "primary.contrastText",
                  fontWeight: 700,
                  borderBottom: "none",
                  py: isFullFocusMode ? 2.5 : 2,
                  fontSize: isFullFocusMode ? "1.1rem" : "1rem"
                },
              }}
            >
              {headers.map((header, index) => (
                <TableCell key={index}>{header}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((row, rowIndex) => (
              <TableRow
                key={rowIndex}
                sx={{
                  bgcolor: rowIndex % 2 === 0 ? "background.paper" : "action.hover",
                  "&:hover": {
                    bgcolor: "action.selected",
                  },
                }}
              >
                {row.map((cell, cellIndex) => (
                  <TableCell
                    key={cellIndex}
                    sx={{
                      borderColor: "divider",
                      py: isFullFocusMode ? 2 : 1.5,
                      fontSize: isFullFocusMode ? "1.05rem" : "0.95rem"
                    }}
                  >
                    {cell}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      {caption && (
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{
            display: "block",
            mt: 1.5,
            fontStyle: "italic",
            textAlign: "center",
            fontSize: isFullFocusMode ? "0.95rem" : "0.85rem"
          }}
        >
          {caption}
        </Typography>
      )}
    </Box>
  );
}
