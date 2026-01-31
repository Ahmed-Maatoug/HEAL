"use client";

import { useState, Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Box, Typography, CircularProgress, Alert } from "@mui/material";
import { GraduationCap } from "@/components/auth/GraduationCap";
import { HeartbeatLoader } from "@/components/loading/HeartbeatLoader";
import { useAppDispatch } from "@/store/hooks";
import { setSession, setUser } from "@/store/slices/authSlice";
import { setTokens, getAccessToken } from "@/lib/apollo";

// GraphQL login mutation using fetch
async function loginWithGraphQL(email: string, password: string) {
  const response = await fetch(
    process.env.NEXT_PUBLIC_GRAPHQL_URL || "http://localhost:8080/graphql",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        query: `
          mutation Login($input: LoginInput!) {
            login(input: $input) {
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
          input: { email, password },
        },
      }),
    }
  );

  const result = await response.json();

  if (result.errors) {
    throw new Error(result.errors[0]?.message || "Login failed");
  }

  return result.data.login;
}

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useAppDispatch();

  // Get redirect URL from query params (set by AuthGuard when redirecting to login)
  const redirectTo = searchParams.get("redirectTo") || searchParams.get("redirect") || "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);

  // Check if already logged in
  useEffect(() => {
    const token = getAccessToken();
    if (token) {
      // Use window.location for reliable redirect (avoids any potential middleware interference)
      window.location.href = redirectTo;
    }
  }, [redirectTo]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const data = await loginWithGraphQL(email, password);

      const { accessToken, refreshToken, user } = data;

      // Store tokens in localStorage
      setTokens(accessToken, refreshToken);

      // Update Redux state
      dispatch(setSession({ accessToken, user }));

      console.log("[Login] Success - redirecting to:", redirectTo);

      // Set navigating state to keep loader visible during redirect
      setIsNavigating(true);

      // Small delay to ensure state update renders before navigation
      requestAnimationFrame(() => {
        window.location.href = redirectTo;
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "An unexpected error occurred";
      if (errorMessage.includes("invalid credentials") || errorMessage.includes("not found")) {
        setError("Invalid email or password");
      } else if (errorMessage.includes("email not verified")) {
        setError("Please verify your email address. Check your inbox for the confirmation link.");
      } else {
        setError(errorMessage);
      }
      setIsLoading(false);
    }
    // Note: Don't set isLoading to false on success - we're navigating away
  };

  const handleOAuthLogin = async (provider: "google" | "facebook") => {
    setIsLoading(true);
    setError(null);

    try {
      // Use redirect-based OAuth flow (same as signup)
      const backendUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
      const redirectUri = `${window.location.origin}/auth/callback`;

      // Redirect to backend OAuth handler
      window.location.href = `${backendUrl}/auth/${provider}?redirect_uri=${encodeURIComponent(redirectUri)}`;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "OAuth login failed";
      setError(errorMessage);
      setIsLoading(false);
    }
  };

  const togglePassword = () => {
    setShowPassword(!showPassword);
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
      <GraduationCap id="loginCap" />

      {(isLoading || isNavigating) && (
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
          <HeartbeatLoader message={isNavigating ? "Redirecting to dashboard..." : "Validating Credentials..."} />
        </Box>
      )}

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
          Hello,{" "}
          <Box component="span" sx={{ color: "var(--heal-primary)" }}>
            Future Doc!
          </Box>
        </Typography>
        <Typography
          sx={{
            fontSize: { xs: "12px", sm: "13px" },
            color: "var(--heal-text-muted)",
            fontFamily: "'Plus Jakarta Sans', sans-serif",
          }}
        >
          Empowering your journey to medical excellence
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
                transition: "stroke 0.3s ease",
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
              style={{ padding: "16px 14px 16px 48px" }}
            />
            <span className="heal-floating-label">Email</span>
          </Box>
        </Box>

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
              style={{ padding: "16px 48px 16px 48px" }}
            />
            <span className="heal-floating-label">Password</span>
            <button
              type="button"
              onClick={togglePassword}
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
                transition: "opacity 0.2s ease",
                zIndex: 1,
              }}
              onMouseEnter={(e) => (e.currentTarget.style.opacity = "1")}
              onMouseLeave={(e) => (e.currentTarget.style.opacity = "0.5")}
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

        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 1.5,
          }}
        >
          <Box
            component="label"
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.25,
              cursor: "pointer",
            }}
            onClick={() => setRememberMe(!rememberMe)}
          >
            <Box className={`heal-checkbox ${rememberMe ? "checked" : ""}`}>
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
                  opacity: rememberMe ? 1 : 0,
                }}
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </Box>
            <Typography
              sx={{
                fontSize: "13px",
                color: "var(--heal-text-tertiary)",
                fontFamily: "'Plus Jakarta Sans', sans-serif",
              }}
            >
              Remember Me
            </Typography>
          </Box>
          <Link
            href="/forgot-password"
            style={{
              fontSize: "12px",
              color: "var(--heal-primary)",
              textDecoration: "none",
              fontWeight: 500,
              fontFamily: "'Plus Jakarta Sans', sans-serif",
            }}
          >
            Forgot Password?
          </Link>
        </Box>

        <button
          type="submit"
          className="heal-btn-primary"
          disabled={isLoading}
          style={{
            width: "100%",
            padding: "14px",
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
            "Sign In"
          )}
        </button>

        <Box className="heal-divider" sx={{ my: 1.5 }}>
          <span>Or</span>
        </Box>

        <Box className="heal-oauth-buttons">
          <button
            type="button"
            className="heal-btn-google"
            onClick={() => handleOAuthLogin("google")}
            disabled={isLoading}
            style={{ padding: "14px", fontSize: "13px" }}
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
            Sign In With Google
          </button>

          <button
            type="button"
            className="heal-btn-facebook"
            onClick={() => handleOAuthLogin("facebook")}
            disabled={isLoading}
            style={{ padding: "14px", fontSize: "13px" }}
          >
            <svg viewBox="0 0 24 24" style={{ width: "18px", height: "18px" }}>
              <path
                d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"
                fill="#ffffff"
              />
            </svg>
            Sign In With Facebook
          </button>
        </Box>

        <Typography
          sx={{
            textAlign: "center",
            mt: 1.5,
            fontSize: "13px",
            color: "var(--heal-text-muted)",
            fontFamily: "'Plus Jakarta Sans', sans-serif",
          }}
        >
          Don&apos;t Have An Account?
          <Link
            href="/register"
            style={{
              color: "var(--heal-primary)",
              textDecoration: "none",
              fontWeight: 600,
              marginLeft: "8px",
            }}
          >
            Sign Up
          </Link>
        </Typography>
      </Box>
    </Box>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
          <HeartbeatLoader message="Preparing your workspace..." />
        </Box>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
