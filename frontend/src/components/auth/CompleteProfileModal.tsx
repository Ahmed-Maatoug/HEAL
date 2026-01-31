"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  Box,
  Typography,
  CircularProgress,
  Alert,
} from "@mui/material";
import { getAccessToken } from "@/lib/apollo/client";
import { FACULTIES } from "@/constants/profile-options";

async function checkHasPassword(accessToken: string): Promise<boolean> {
  try {
    const response = await fetch(
      process.env.NEXT_PUBLIC_GRAPHQL_URL || "http://localhost:8080/graphql",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          query: `
            query SecurityStatus {
              securityStatus {
                hasPassword
              }
            }
          `,
        }),
      }
    );

    const result = await response.json();
    return result.data?.securityStatus?.hasPassword ?? true;
  } catch {
    return true;
  }
}

async function setPasswordMutation(
  accessToken: string,
  newPassword: string,
  confirmPassword: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const response = await fetch(
      process.env.NEXT_PUBLIC_GRAPHQL_URL || "http://localhost:8080/graphql",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          query: `
            mutation SetPassword($input: SetPasswordInput!) {
              setPassword(input: $input)
            }
          `,
          variables: {
            input: {
              newPassword,
              confirmPassword,
            },
          },
        }),
      }
    );

    const result = await response.json();

    if (result.errors) {
      return {
        success: false,
        error: result.errors[0]?.message || "Failed to set password",
      };
    }

    return { success: result.data.setPassword };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Network error",
    };
  }
}

async function updateStudentProfileMutation(
  accessToken: string,
  faculty: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const response = await fetch(
      process.env.NEXT_PUBLIC_GRAPHQL_URL || "http://localhost:8080/graphql",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          query: `
            mutation UpdateStudentProfile($input: UpdateStudentProfileInput!) {
              updateStudentProfile(input: $input) {
                id
              }
            }
          `,
          variables: {
            input: {
              faculty,
            },
          },
        }),
      }
    );

    const result = await response.json();

    if (result.errors) {
      return {
        success: false,
        error: result.errors[0]?.message || "Failed to update profile",
      };
    }

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Network error",
    };
  }
}

export default function CompleteProfileModal() {
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [faculty, setFaculty] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const checkProfile = async () => {
      const token = getAccessToken();
      if (!token) return;

      const hasPassword = await checkHasPassword(token);
      if (!hasPassword) {
        // Set flag to delay onboarding tour until profile is complete
        localStorage.setItem("profile_setup_pending", "true");
        setOpen(true);
      } else {
        // Profile is complete, remove the flag if it exists
        localStorage.removeItem("profile_setup_pending");
      }
    };

    checkProfile();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    if (!faculty) {
      setError("Please select your faculty");
      return;
    }

    setIsLoading(true);

    try {
      const accessToken = getAccessToken();
      if (!accessToken) {
        setError("Session expired. Please log in again.");
        return;
      }

      const passwordResult = await setPasswordMutation(
        accessToken,
        password,
        confirmPassword
      );

      if (!passwordResult.success) {
        setError(passwordResult.error || "Failed to set password");
        return;
      }

      const profileResult = await updateStudentProfileMutation(
        accessToken,
        faculty
      );

      if (!profileResult.success) {
        setError(profileResult.error || "Failed to update faculty");
        return;
      }

      // Remove the pending flag so onboarding tour can start
      localStorage.removeItem("profile_setup_pending");
      setOpen(false);
    } catch {
      setError("An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  if (!open) return null;

  return (
    <Dialog
      open={open}
      maxWidth="xs"
      fullWidth
      disableEscapeKeyDown
      sx={{
        zIndex: 100000, // Higher than GuidedTour (99990) so modal appears first
      }}
      PaperProps={{
        sx: {
          borderRadius: "20px",
          bgcolor: "rgba(13, 61, 45, 0.98)",
          backdropFilter: "blur(20px)",
          border: "1px solid rgba(45, 212, 168, 0.1)",
          overflow: "visible",
        },
      }}
      slotProps={{
        backdrop: {
          sx: {
            backgroundColor: "rgba(0, 0, 0, 0.8)",
            backdropFilter: "blur(8px)",
          },
        },
      }}
    >
      <DialogContent sx={{ p: { xs: 3, sm: 4 }, pt: { xs: 4, sm: 5 } }}>
        {/* Header */}
        <Box sx={{ textAlign: "center", mb: 3 }}>
          <Typography
            variant="h5"
            sx={{
              fontSize: { xs: "20px", sm: "22px" },
              fontWeight: 600,
              color: "var(--heal-text-primary)",
              mb: 0.5,
              fontFamily: "'Plus Jakarta Sans', sans-serif",
            }}
          >
            Complete Your{" "}
            <Box component="span" sx={{ color: "var(--heal-primary)" }}>
              Profile
            </Box>
          </Typography>
          <Typography
            sx={{
              fontSize: "13px",
              color: "var(--heal-text-muted)",
              fontFamily: "'Plus Jakarta Sans', sans-serif",
            }}
          >
            Set up your password and faculty to continue
          </Typography>
        </Box>

        {/* Error Alert */}
        {error && (
          <Alert
            severity="error"
            sx={{
              mb: 2,
              py: 0.5,
              backgroundColor: "rgba(239, 68, 68, 0.1)",
              color: "var(--heal-error)",
              border: "1px solid rgba(239, 68, 68, 0.2)",
              "& .MuiAlert-icon": {
                color: "var(--heal-error)",
              },
            }}
          >
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit}>
          {/* Faculty Dropdown */}
          <Box sx={{ mb: 2 }}>
            <Box className="heal-input-wrapper">
              <svg
                viewBox="0 0 24 24"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{
                  position: "absolute",
                  left: "16px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  width: "18px",
                  height: "18px",
                  stroke: "var(--heal-icon)",
                  fill: "none",
                  strokeWidth: 2,
                  zIndex: 1,
                }}
              >
                <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                <path d="M6 12v5c3 3 9 3 12 0v-5" />
              </svg>
              <select
                className={`heal-input ${faculty ? "has-value" : ""}`}
                value={faculty}
                onChange={(e) => setFaculty(e.target.value)}
                required
                disabled={isLoading}
                style={{
                  paddingLeft: "48px",
                  paddingRight: "16px",
                  appearance: "none",
                  cursor: "pointer",
                  colorScheme: "dark",
                }}
              >
                <option value="" disabled></option>
                {FACULTIES.map((fac) => (
                  <option key={fac.value} value={fac.value}>
                    {fac.label}
                  </option>
                ))}
              </select>
              <span className="heal-floating-label">Faculty *</span>
              <svg
                viewBox="0 0 24 24"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{
                  position: "absolute",
                  right: "16px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  width: "14px",
                  height: "14px",
                  stroke: "var(--heal-icon)",
                  fill: "none",
                  strokeWidth: 2,
                  pointerEvents: "none",
                }}
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </Box>
          </Box>

          {/* Password Field */}
          <Box sx={{ mb: 2 }}>
            <Box className="heal-input-wrapper">
              <svg
                viewBox="0 0 24 24"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{
                  position: "absolute",
                  left: "16px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  width: "18px",
                  height: "18px",
                  stroke: "var(--heal-icon)",
                  fill: "none",
                  strokeWidth: 2,
                  zIndex: 1,
                }}
              >
                <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              <input
                type={showPassword ? "text" : "password"}
                className={`heal-input ${password ? "has-value" : ""}`}
                placeholder=" "
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={isLoading}
                minLength={8}
                style={{ paddingRight: "48px" }}
              />
              <span className="heal-floating-label">Password</span>
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: "absolute",
                  right: "14px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  padding: "4px",
                  opacity: 0.5,
                  zIndex: 1,
                }}
              >
                <svg
                  viewBox="0 0 24 24"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{
                    width: "18px",
                    height: "18px",
                    stroke: "var(--heal-text-primary)",
                    fill: "none",
                  }}
                >
                  {showPassword ? (
                    <>
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </>
                  ) : (
                    <>
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </>
                  )}
                </svg>
              </button>
            </Box>
          </Box>

          {/* Confirm Password Field */}
          <Box sx={{ mb: 3 }}>
            <Box className="heal-input-wrapper">
              <svg
                viewBox="0 0 24 24"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{
                  position: "absolute",
                  left: "16px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  width: "18px",
                  height: "18px",
                  stroke: "var(--heal-icon)",
                  fill: "none",
                  strokeWidth: 2,
                  zIndex: 1,
                }}
              >
                <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              <input
                type={showConfirmPassword ? "text" : "password"}
                className={`heal-input ${confirmPassword ? "has-value" : ""}`}
                placeholder=" "
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                disabled={isLoading}
                minLength={8}
                style={{ paddingRight: "48px" }}
              />
              <span className="heal-floating-label">Confirm Password</span>
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                style={{
                  position: "absolute",
                  right: "14px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  padding: "4px",
                  opacity: 0.5,
                  zIndex: 1,
                }}
              >
                <svg
                  viewBox="0 0 24 24"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{
                    width: "18px",
                    height: "18px",
                    stroke: "var(--heal-text-primary)",
                    fill: "none",
                  }}
                >
                  {showConfirmPassword ? (
                    <>
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </>
                  ) : (
                    <>
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </>
                  )}
                </svg>
              </button>
            </Box>
          </Box>

          {/* Continue Button */}
          <button
            type="submit"
            className="heal-btn-primary"
            disabled={isLoading}
            style={{
              width: "100%",
              padding: "12px",
              fontSize: "15px",
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
            }}
          >
            {isLoading ? (
              <CircularProgress size={20} sx={{ color: "inherit" }} />
            ) : (
              "Continue"
            )}
          </button>
        </Box>
      </DialogContent>
    </Dialog>
  );
}
