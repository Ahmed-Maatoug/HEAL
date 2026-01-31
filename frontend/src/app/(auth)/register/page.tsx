"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Box, Typography, CircularProgress, Alert } from "@mui/material";
import { GraduationCap } from "@/components/auth/GraduationCap";
import { HeartbeatLoader } from "@/components/loading/HeartbeatLoader";
import { Suspense } from "react";
import { setTokens, getAccessToken } from "@/lib/apollo/client";
import { useAppDispatch } from "@/store/hooks";
import { setSession, setUser } from "@/store/slices/authSlice";
import { FACULTIES } from "@/constants/profile-options";

interface RegisterResponse {
  register: {
    accessToken: string;
    refreshToken: string;
    expiresAt: string;
    user: {
      id: string;
      email: string;
      firstName: string;
      lastName: string;
      profilePictureUrl: string | null;
      role: string;
      status: string;
    };
  };
}

async function registerWithGraphQL(
  email: string,
  password: string,
  firstName: string,
  lastName: string,
  faculty: string
): Promise<{ success: boolean; data?: RegisterResponse; error?: string }> {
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
            mutation Register($input: RegisterInput!) {
              register(input: $input) {
                accessToken
                refreshToken
                expiresAt
                user {
                  id
                  email
                  firstName
                  lastName
                  profilePictureUrl
                  role
                  status
                }
              }
            }
          `,
          variables: {
            input: {
              email,
              password,
              firstName,
              lastName,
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
        error: result.errors[0]?.message || "Registration failed",
      };
    }

    return { success: true, data: result.data };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Network error",
    };
  }
}

function RegisterFormContent() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [faculty, setFaculty] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Check if already logged in
  useEffect(() => {
    const token = getAccessToken();
    if (token) {
      router.push("/dashboard");
    }
  }, [router]);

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

    if (!agreeTerms) {
      setError("Please agree to the Terms of Service and Privacy Policy");
      return;
    }

    setIsLoading(true);

    try {
      const result = await registerWithGraphQL(email, password, firstName, lastName, faculty);

      if (!result.success || !result.data) {
        setError(result.error || "Registration failed");
        return;
      }

      const { accessToken, refreshToken, user } = result.data.register;

      // Store tokens in localStorage
      setTokens(accessToken, refreshToken);

      // Update Redux state
      dispatch(
        setSession({
          accessToken,
          user: {
            id: user.id,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            profilePictureUrl: user.profilePictureUrl,
            role: user.role,
            status: user.status,
          },
        })
      );

      // Redirect to dashboard
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  const handleOAuthSignup = async (provider: "google" | "facebook") => {
    setIsLoading(true);
    setError(null);

    try {
      // For OAuth, redirect to backend OAuth endpoint
      const backendUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
      const redirectUri = `${window.location.origin}/auth/callback`;

      // Redirect to backend OAuth handler
      window.location.href = `${backendUrl}/auth/${provider}?redirect_uri=${encodeURIComponent(redirectUri)}`;
    } catch {
      setError("OAuth signup failed");
      setIsLoading(false);
    }
  };

  return (
    <Box
      className="heal-glass-card"
      sx={{
        width: "100%",
        maxWidth: { xs: "360px", sm: "400px", md: "440px" },
        padding: { xs: "16px 20px", sm: "20px 24px", md: "24px 28px" },
        position: "relative",
        maxHeight: "95vh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-start",
        mt: 0,
        mb: 0,
        pt: { xs: 1.5, sm: 2, md: 2.5 },
      }}
    >
      <GraduationCap id="registerCap" />

      {/* Robust Loading Overlay */}
      {isLoading && (
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            zIndex: 100,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "rgba(0, 0, 0, 0.01)",
            backdropFilter: "blur(12px)",
            borderRadius: "inherit",
            animation: "fadeIn 0.3s ease-out",
          }}
        >
          <HeartbeatLoader message="Creating Account..." />
        </Box>
      )}

      {/* Welcome Header */}
      <Box sx={{ textAlign: "center", mb: 1 }}>
        <Typography
          variant="h4"
          sx={{
            fontSize: { xs: "20px", sm: "22px", md: "24px" },
            fontWeight: 600,
            color: "var(--heal-text-primary)",
            mb: 0.25,
            fontFamily: "'Plus Jakarta Sans', sans-serif",
          }}
        >
          Join{" "}
          <Box component="span" sx={{ color: "var(--heal-primary)" }}>
            HEAL
          </Box>
        </Typography>
        <Typography
          sx={{
            fontSize: "13px",
            color: "var(--heal-text-muted)",
            fontFamily: "'Plus Jakarta Sans', sans-serif",
          }}
        >
          Start your medical education journey
        </Typography>
      </Box>

      {/* Reserved space for error message to prevent layout shift */}
      <Box sx={{ mb: 1.5, minHeight: "40px" }}>
        <Alert
          severity="error"
          sx={{
            py: 0.5,
            visibility: error ? "visible" : "hidden",
            opacity: error ? 1 : 0,
            transition: "opacity 0.2s ease",
            backgroundColor: "rgba(239, 68, 68, 0.1)",
            color: "var(--heal-error)",
            border: "1px solid rgba(239, 68, 68, 0.2)",
            "& .MuiAlert-icon": {
              color: "var(--heal-error)",
            },
          }}
        >
          {error || "placeholder"}
        </Alert>
      </Box>

      <Box component="form" onSubmit={handleSubmit}>
        {/* Name Fields */}
        <Box sx={{ display: "flex", gap: 1.5, mb: 1.25 }}>
          {/* First Name with Floating Label */}
          <Box sx={{ flex: 1 }}>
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
                <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              <input
                type="text"
                className={`heal-input ${firstName ? "has-value" : ""}`}
                placeholder=" "
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
                disabled={isLoading}
              />
              <span className="heal-floating-label">First Name</span>
            </Box>
          </Box>

          {/* Last Name with Floating Label */}
          <Box sx={{ flex: 1 }}>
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
                <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              <input
                type="text"
                className={`heal-input ${lastName ? "has-value" : ""}`}
                placeholder=" "
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
                disabled={isLoading}
              />
              <span className="heal-floating-label">Last Name</span>
            </Box>
          </Box>
        </Box>

        {/* Email Field with Floating Label */}
        <Box sx={{ mb: 1.25 }}>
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

        {/* Faculty Dropdown */}
        <Box sx={{ mb: 1.25 }}>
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
              <option value="" disabled>

              </option>
              {FACULTIES.map((fac) => (
                <option
                  key={fac.value}
                  value={fac.value}
                >
                  {fac.label}
                </option>
              ))}
            </select>
            <span className="heal-floating-label">Faculté *</span>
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

        {/* Password Field with Floating Label */}
        <Box sx={{ mb: 1.25 }}>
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

        {/* Confirm Password Field with Floating Label */}
        <Box sx={{ mb: 1.25 }}>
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

        {/* Terms Checkbox */}
        <Box
          component="label"
          sx={{
            display: "flex",
            alignItems: "flex-start",
            gap: 1.25,
            cursor: "pointer",
            mb: 1.5,
          }}
          onClick={() => setAgreeTerms(!agreeTerms)}
        >
          <Box
            className={`heal-checkbox ${agreeTerms ? "checked" : ""}`}
            sx={{ mt: 0.25 }}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{
                width: "10px",
                height: "10px",
                strokeWidth: 3,
                opacity: agreeTerms ? 1 : 0,
              }}
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </Box>
          <Typography
            sx={{
              fontSize: "12px",
              color: "var(--heal-text-tertiary)",
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              lineHeight: 1.5,
            }}
          >
            I agree to the{" "}
            <Link
              href="/terms"
              style={{ color: "var(--heal-primary)", textDecoration: "none" }}
              onClick={(e) => e.stopPropagation()}
            >
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link
              href="/privacy"
              style={{ color: "var(--heal-primary)", textDecoration: "none" }}
              onClick={(e) => e.stopPropagation()}
            >
              Privacy Policy
            </Link>
          </Typography>
        </Box>

        {/* Sign Up Button */}
        <button
          type="submit"
          className="heal-btn-primary"
          disabled={isLoading}
          style={{
            width: "100%",
            padding: "10px",
            fontSize: "14px",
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
            "Create Account"
          )}
        </button>

        {/* Divider */}
        <Box className="heal-divider" sx={{ my: 1.5 }}>
          <span>Or</span>
        </Box>

        {/* OAuth Buttons */}
        <Box className="heal-oauth-buttons">
          {/* Google Button */}
          <button
            type="button"
            className="heal-btn-google"
            onClick={() => handleOAuthSignup("google")}
            disabled={isLoading}
            style={{ padding: "10px", fontSize: "13px" }}
          >
            <svg viewBox="0 0 24 24" style={{ width: "18px", height: "18px" }}>
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#EA4335"
              />
            </svg>
            Sign Up With Google
          </button>

          {/* Facebook Button */}
          <button
            type="button"
            className="heal-btn-facebook"
            onClick={() => handleOAuthSignup("facebook")}
            disabled={isLoading}
            style={{ padding: "10px", fontSize: "13px" }}
          >
            <svg viewBox="0 0 24 24" style={{ width: "18px", height: "18px" }}>
              <path
                d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"
                fill="#ffffff"
              />
            </svg>
            Sign Up With Facebook
          </button>
        </Box>

        {/* Sign In Link */}
        <Typography
          sx={{
            textAlign: "center",
            mt: 1.5,
            fontSize: "13px",
            color: "var(--heal-text-muted)",
            fontFamily: "'Plus Jakarta Sans', sans-serif",
          }}
        >
          Already Have An Account?
          <Link
            href="/login"
            style={{
              color: "var(--heal-primary)",
              textDecoration: "none",
              fontWeight: 600,
              marginLeft: "8px",
            }}
          >
            Sign In
          </Link>
        </Typography>
      </Box>
    </Box>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
          <HeartbeatLoader message="Setting up your medical profile..." />
        </Box>
      }
    >
      <RegisterFormContent />
    </Suspense>
  );
}
