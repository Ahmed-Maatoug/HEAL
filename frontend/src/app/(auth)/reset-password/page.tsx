"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Box, Typography, CircularProgress, Alert } from "@mui/material";
import { GraduationCap } from "@/components/auth/GraduationCap";
import { Suspense } from "react";

async function resetPasswordWithGraphQL(
  token: string,
  newPassword: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const response = await fetch(
      process.env.NEXT_PUBLIC_GRAPHQL_URL || "http://localhost:8080/graphql",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query: `
            mutation ResetPassword($input: ResetPasswordInput!) {
              resetPassword(input: $input)
            }
          `,
          variables: {
            input: {
              token,
              newPassword,
            },
          },
        }),
      }
    );

    const result = await response.json();

    if (result.errors) {
      return {
        success: false,
        error: result.errors[0]?.message || "Failed to reset password",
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

function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    // Get token from URL query params or hash
    const tokenFromQuery = searchParams.get("token");
    const hashParams = new URLSearchParams(window.location.hash.substring(1));
    const tokenFromHash = hashParams.get("token") || hashParams.get("access_token");

    const resetToken = tokenFromQuery || tokenFromHash;
    setToken(resetToken);

    // Clear the hash/query to prevent token reuse
    if (resetToken) {
      window.history.replaceState(null, "", window.location.pathname);
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!token) {
      setError("Invalid or missing reset token");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    setIsLoading(true);

    try {
      const result = await resetPasswordWithGraphQL(token, password);

      if (!result.success) {
        setError(result.error || "Failed to reset password");
        return;
      }

      setSuccess(true);
      setTimeout(() => {
        router.push("/login");
      }, 3000);
    } catch {
      setError("An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  // Success state
  if (success) {
    return (
      <Box
        className="heal-glass-card"
        sx={{
          width: "100%",
          maxWidth: { xs: "100%", sm: "420px", md: "460px" },
          padding: { xs: "32px 24px", sm: "40px 32px", md: "48px 42px" },
          position: "relative",
          overflow: "visible",
          textAlign: "center",
        }}
      >
        <GraduationCap id="resetSuccessCap" />

        {/* Success Icon */}
        <Box
          sx={{
            width: 64,
            height: 64,
            borderRadius: "50%",
            background: "var(--heal-primary)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 20px",
            boxShadow: "0 4px 20px rgba(45, 212, 168, 0.4)",
          }}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="white"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ width: "32px", height: "32px" }}
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </Box>

        <Typography
          variant="h5"
          sx={{
            fontWeight: 600,
            color: "var(--heal-text-primary)",
            mb: 1.5,
            fontFamily: "'Plus Jakarta Sans', sans-serif",
          }}
        >
          Password Reset Successful
        </Typography>

        <Typography
          sx={{
            fontSize: "14px",
            color: "var(--heal-text-muted)",
            mb: 3,
            fontFamily: "'Plus Jakarta Sans', sans-serif",
          }}
        >
          Your password has been updated. Redirecting to login...
        </Typography>

        <CircularProgress size={24} sx={{ color: "var(--heal-primary)" }} />
      </Box>
    );
  }

  // Invalid token state
  if (token === null) {
    // Still loading
    return (
      <Box
        className="heal-glass-card"
        sx={{
          width: "100%",
          maxWidth: { xs: "100%", sm: "420px", md: "460px" },
          padding: { xs: "32px 24px", sm: "40px 32px", md: "48px 42px" },
          position: "relative",
          overflow: "visible",
          textAlign: "center",
        }}
      >
        <CircularProgress
          size={40}
          sx={{ mb: 2, color: "var(--heal-primary)" }}
        />
        <Typography
          sx={{
            fontSize: "14px",
            color: "var(--heal-text-muted)",
            fontFamily: "'Plus Jakarta Sans', sans-serif",
          }}
        >
          Validating reset link...
        </Typography>
      </Box>
    );
  }

  if (!token) {
    return (
      <Box
        className="heal-glass-card"
        sx={{
          width: "100%",
          maxWidth: { xs: "100%", sm: "420px", md: "460px" },
          padding: { xs: "32px 24px", sm: "40px 32px", md: "48px 42px" },
          position: "relative",
          overflow: "visible",
          textAlign: "center",
        }}
      >
        <GraduationCap id="resetInvalidCap" />

        {/* Error Icon */}
        <Box
          sx={{
            width: 64,
            height: 64,
            borderRadius: "50%",
            background: "rgba(239, 68, 68, 0.1)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 20px",
          }}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="var(--heal-error)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ width: "32px", height: "32px" }}
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="15" y1="9" x2="9" y2="15" />
            <line x1="9" y1="9" x2="15" y2="15" />
          </svg>
        </Box>

        <Typography
          variant="h5"
          sx={{
            fontWeight: 600,
            color: "var(--heal-text-primary)",
            mb: 1.5,
            fontFamily: "'Plus Jakarta Sans', sans-serif",
          }}
        >
          Invalid or Expired Link
        </Typography>

        <Typography
          sx={{
            fontSize: "14px",
            color: "var(--heal-text-muted)",
            mb: 3,
            fontFamily: "'Plus Jakarta Sans', sans-serif",
          }}
        >
          This password reset link is invalid or has expired. Please request a
          new one.
        </Typography>

        <Link
          href="/forgot-password"
          style={{
            display: "inline-block",
            width: "100%",
          }}
        >
          <button
            type="button"
            className="heal-btn-primary"
            style={{
              width: "100%",
              padding: "14px",
              fontSize: "15px",
              fontFamily: "'Plus Jakarta Sans', sans-serif",
            }}
          >
            Request New Link
          </button>
        </Link>
      </Box>
    );
  }

  return (
    <Box
      className="heal-glass-card"
      sx={{
        width: "100%",
        maxWidth: { xs: "100%", sm: "420px", md: "460px" },
        padding: { xs: "24px 20px", sm: "32px 28px", md: "44px 42px" },
        position: "relative",
        overflow: "visible",
        mt: { xs: 2, sm: 4, lg: 0 },
        mb: { xs: 4, sm: 6 },
      }}
    >
      <GraduationCap id="resetCap" />

      {/* Lock Icon */}
      <Box
        sx={{
          width: { xs: "55px", sm: "62px", md: "70px" },
          height: { xs: "55px", sm: "62px", md: "70px" },
          borderRadius: "50%",
          background: "var(--heal-primary-subtle)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          margin: { xs: "0 auto 16px", md: "0 auto 24px" },
        }}
      >
        <svg
          viewBox="0 0 24 24"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{
            width: "32px",
            height: "32px",
            stroke: "var(--heal-primary)",
            fill: "none",
            strokeWidth: 2,
          }}
        >
          <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
      </Box>

      {/* Header */}
      <Box sx={{ textAlign: "center", mb: { xs: 3, md: 4 } }}>
        <Typography
          variant="h4"
          sx={{
            fontSize: { xs: "22px", sm: "24px", md: "26px" },
            fontWeight: 600,
            color: "var(--heal-text-primary)",
            mb: 1,
            fontFamily: "'Plus Jakarta Sans', sans-serif",
          }}
        >
          Reset Password
        </Typography>
        <Typography
          sx={{
            fontSize: { xs: "13px", sm: "14px" },
            color: "var(--heal-text-muted)",
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            lineHeight: 1.5,
          }}
        >
          Enter your new password below
        </Typography>
      </Box>

      {/* Error Alert */}
      {error && (
        <Alert
          severity="error"
          sx={{
            mb: 3,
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
        {/* New Password Field */}
        <Box sx={{ mb: 2.25 }}>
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
              minLength={8}
              disabled={isLoading}
              style={{ paddingRight: "48px" }}
            />
            <span className="heal-floating-label">New Password</span>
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
          <Typography
            sx={{
              fontSize: "11px",
              color: "var(--heal-text-muted)",
              mt: 0.5,
              ml: 2,
              fontFamily: "'Plus Jakarta Sans', sans-serif",
            }}
          >
            At least 8 characters
          </Typography>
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
              minLength={8}
              disabled={isLoading}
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

        {/* Submit Button */}
        <button
          type="submit"
          className="heal-btn-primary"
          disabled={isLoading || !password || !confirmPassword}
          style={{
            width: "100%",
            padding: "14px",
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
            "Reset Password"
          )}
        </button>
      </Box>
    </Box>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <Box
          className="heal-glass-card"
          sx={{
            width: "100%",
            maxWidth: { xs: "100%", sm: "420px", md: "460px" },
            padding: { xs: "32px 24px", sm: "40px 32px", md: "48px 42px" },
            position: "relative",
            overflow: "visible",
            textAlign: "center",
          }}
        >
          <CircularProgress
            size={40}
            sx={{ mb: 2, color: "var(--heal-primary)" }}
          />
          <Typography
            sx={{
              fontSize: "14px",
              color: "var(--heal-text-muted)",
              fontFamily: "'Plus Jakarta Sans', sans-serif",
            }}
          >
            Loading...
          </Typography>
        </Box>
      }
    >
      <ResetPasswordContent />
    </Suspense>
  );
}
