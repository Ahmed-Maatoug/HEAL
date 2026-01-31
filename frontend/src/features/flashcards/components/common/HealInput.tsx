"use client";

import { forwardRef } from "react";
import TextField from "@mui/material/TextField";
import type { TextFieldProps } from "@mui/material/TextField";
import type { SxProps, Theme } from "@mui/material/styles";

export interface HealInputProps extends Omit<TextFieldProps, "variant"> {
  healVariant?: "default" | "search";
}

const HealInput = forwardRef<HTMLDivElement, HealInputProps>(
  ({ healVariant = "default", sx, ...props }, ref) => {
    const baseStyles: SxProps<Theme> = {
      "& .MuiOutlinedInput-root": {
        bgcolor: (theme) =>
          theme.palette.mode === "dark"
            ? "rgba(255, 255, 255, 0.1)"
            : "rgba(255, 255, 255, 0.9)",
        backdropFilter: "blur(10px)",
        borderRadius: 2,
        transition: "all 0.3s ease",
        "& fieldset": {
          borderColor: (theme) =>
            theme.palette.mode === "dark"
              ? "rgba(255, 255, 255, 0.1)"
              : "rgba(15, 157, 122, 0.15)",
          transition: "all 0.3s ease",
        },
        "&:hover fieldset": {
          borderColor: (theme) =>
            theme.palette.mode === "dark"
              ? "rgba(255, 255, 255, 0.2)"
              : "rgba(15, 157, 122, 0.25)",
        },
        "&.Mui-focused fieldset": {
          borderColor: (theme) => theme.palette.heal.primary,
          borderWidth: 2,
        },
        "&.Mui-focused": {
          boxShadow: (theme) =>
            theme.palette.mode === "dark"
              ? "0 0 10px rgba(45, 212, 168, 0.2)"
              : "0 0 10px rgba(15, 157, 122, 0.15)",
        },
      },
      "& .MuiInputLabel-root": {
        color: (theme) => theme.palette.heal.textMuted,
        "&.Mui-focused": {
          color: (theme) => theme.palette.heal.primary,
        },
        "&.MuiInputLabel-shrink": {
          bgcolor: (theme) =>
            theme.palette.mode === "dark"
              ? "rgba(13, 61, 45, 0.95)"
              : "rgba(255, 255, 255, 0.98)",
          px: 1,
          mx: -0.5,
        },
      },
      "& .MuiInputBase-input": {
        color: (theme) => theme.palette.heal.textPrimary,
      },
      "& .MuiInputAdornment-root": {
        color: (theme) => theme.palette.heal.icon,
      },
    };

    const searchStyles: SxProps<Theme> =
      healVariant === "search"
        ? {
            "& .MuiOutlinedInput-root": {
              bgcolor: (theme) =>
                theme.palette.mode === "dark"
                  ? "rgba(255, 255, 255, 0.05)"
                  : "rgba(255, 255, 255, 0.9)",
              borderRadius: 3,
            },
          }
        : {};

    return (
      <TextField
        ref={ref}
        variant="outlined"
        sx={[baseStyles, searchStyles, ...(Array.isArray(sx) ? sx : [sx])]}
        {...props}
      />
    );
  }
);

HealInput.displayName = "HealInput";

export default HealInput;
