"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Box, Typography, CircularProgress, Alert } from "@mui/material";
import { GraduationCap } from "@/components/auth/GraduationCap";

// GraphQL mutation for password reset
async function requestPasswordReset(email: string): Promise<{ success: boolean; error?: string }> {
  const response = await fetch(
    process.env.NEXT_PUBLIC_GRAPHQL_URL || "http://localhost:8080/graphql",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: `mutation ForgotPassword($email: String!) {
          forgotPassword(email: $email)
        }`,
        variables: { email },
      }),
    }
  );

  const result = await response.json();
  if (result.errors) {
    return { success: false, error: result.errors[0]?.message || "Failed to send reset email" };
  }
  return { success: true };
}

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(
        () => setResendCooldown(resendCooldown - 1),
        1000
      );
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  const handleSubmit = useCallback(
    async (e?: React.FormEvent) => {
      if (e) e.preventDefault();
      setError(null);
      setIsLoading(true);

      try {
        const result = await requestPasswordReset(email);

        if (result.error) {
          if (result.error.includes("rate limit")) {
            setError("Too many attempts. Please wait a few minutes before trying again.");
          } else {
            // Don't reveal if email exists or not for security
            setSuccess(true);
            setResendCooldown(60);
          }
        } else {
          setSuccess(true);
          setResendCooldown(60);
        }
      } catch {
        setError("An unexpected error occurred. Please try again.");
      } finally {
        setIsLoading(false);
      }
    },
    [email]
  );

  const handleResend = async () => {
    if (resendCooldown > 0) return;
    await handleSubmit();
  };

  if (success) {
    return (
      <Box
        className="heal-glass-card"
        sx={{
          width: "100%",
          maxWidth: { xs: "100%", sm: "420px", md: "460px" },
          padding: { xs: "24px 20px", sm: "32px 28px", md: "44px 42px" },
          position: "relative",
          overflow: "visible",
          textAlign: "center",
        }}
      >
        <GraduationCap id="forgotSuccessCap" />
        <Box
          sx={{
            width: { xs: "60px", sm: "70px", md: "80px" },
            height: { xs: "60px", sm: "70px", md: "80px" },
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
              width: "40px",
              height: "40px",
              stroke: "var(--heal-primary)",
              fill: "none",
              strokeWidth: 2,
            }}
          >
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
          </svg>
        </Box>

        <Typography
          variant="h5"
          sx={{
            fontSize: { xs: "20px", sm: "22px", md: "24px" },
            fontWeight: 600,
            color: "var(--heal-text-primary)",
            mb: 1.5,
            fontFamily: "'Plus Jakarta Sans', sans-serif",
          }}
        >
          Check Your Email
        </Typography>

        <Typography
          sx={{
            fontSize: { xs: "13px", sm: "14px" },
            color: "var(--heal-text-muted)",
            mb: { xs: 3, md: 4 },
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            lineHeight: 1.6,
          }}
        >
          We&apos;ve sent a password reset link to{" "}
          <Box
            component="span"
            sx={{ color: "var(--heal-primary)", fontWeight: 500 }}
          >
            {email}
          </Box>
          . Please check your inbox and follow the instructions.
        </Typography>

        <button
          type="button"
          onClick={handleResend}
          disabled={resendCooldown > 0 || isLoading}
          style={{
            width: "100%",
            padding: "12px",
            fontSize: "14px",
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            background: "transparent",
            border: "1px solid var(--heal-border)",
            borderRadius: "8px",
            color: resendCooldown > 0 ? "var(--heal-text-muted)" : "var(--heal-text-primary)",
            cursor: resendCooldown > 0 ? "not-allowed" : "pointer",
            marginBottom: "16px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "8px",
            transition: "all 0.2s ease",
          }}
        >
          {isLoading ? (
            <CircularProgress size={18} sx={{ color: "var(--heal-primary)" }} />
          ) : resendCooldown > 0 ? (
            `Resend in ${resendCooldown}s`
          ) : (
            "Resend Reset Email"
          )}
        </button>

        <Link
          href="/login"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            color: "var(--heal-primary)",
            textDecoration: "none",
            fontWeight: 600,
            fontSize: "14px",
            fontFamily: "'Plus Jakarta Sans', sans-serif",
          }}
        >
          <svg
            viewBox="0 0 24 24"
            style={{
              width: "18px",
              height: "18px",
              stroke: "currentColor",
              fill: "none",
              strokeWidth: 2,
            }}
          >
            <path d="m15 18-6-6 6-6" />
          </svg>
          Back to Sign In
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
      <GraduationCap id="forgotCap" />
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
          Forgot Password?
        </Typography>
        <Typography
          sx={{
            fontSize: { xs: "13px", sm: "14px" },
            color: "var(--heal-text-muted)",
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            lineHeight: 1.5,
          }}
        >
          No worries! Enter your email and we&apos;ll send you a reset link.
        </Typography>
      </Box>

      {error && (
        <Alert
          severity="error"
          sx={{
            mb: 3,
            backgroundColor: "rgba(239, 68, 68, 0.1)",
            color: "var(--heal-error)",
            border: "1px solid rgba(239, 68, 68, 0.2)",
            "& .MuiAlert-icon": { color: "var(--heal-error)" },
          }}
        >
          {error}
        </Alert>
      )}

      <Box component="form" onSubmit={handleSubmit}>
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
              <rect width="20" height="16" x="2" y="4" rx="2" />
              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
            </svg>
            <input
              type="email"
              className={`heal-input ${email ? "has-value" : ""}`}
              placeholder=" "
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={isLoading}
            />
            <span className="heal-floating-label">Email</span>
          </Box>
        </Box>

        <button
          type="submit"
          className="heal-btn-primary"
          disabled={isLoading || !email}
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
            "Send Reset Link"
          )}
        </button>

        <Box sx={{ textAlign: "center", mt: 4 }}>
          <Link
            href="/login"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              color: "var(--heal-text-muted)",
              textDecoration: "none",
              fontSize: "14px",
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              transition: "color 0.2s ease",
            }}
          >
            <svg
              viewBox="0 0 24 24"
              style={{
                width: "18px",
                height: "18px",
                stroke: "currentColor",
                fill: "none",
                strokeWidth: 2,
              }}
            >
              <path d="m15 18-6-6 6-6" />
            </svg>
            Back to Sign In
          </Link>
        </Box>
      </Box>
    </Box>
  );
}
