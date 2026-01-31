"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Box, CircularProgress, Typography, Alert } from "@mui/material";
import { useAppDispatch } from "@/store/hooks";
import { setSession } from "@/store/slices/authSlice";
import { setTokens } from "@/lib/apollo";

function CallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useAppDispatch();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleCallback = async () => {
      // Check for error
      const errorParam = searchParams.get("error");
      if (errorParam) {
        setError(errorParam);
        setTimeout(() => router.push("/login?error=" + encodeURIComponent(errorParam)), 3000);
        return;
      }

      // Get tokens from URL params (sent by backend OAuth flow)
      const accessToken = searchParams.get("access_token");
      const refreshToken = searchParams.get("refresh_token");

      if (!accessToken || !refreshToken) {
        setError("Authentication failed - no tokens received");
        setTimeout(() => router.push("/login"), 3000);
        return;
      }

      try {
        // Store tokens in localStorage
        setTokens(accessToken, refreshToken);

        // Fetch user info with the new token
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
                query Me {
                  me {
                    id
                    email
                    firstName
                    lastName
                    profilePictureUrl
                    role
                    status
                  }
                }
              `,
            }),
          }
        );

        const result = await response.json();

        if (result.errors) {
          throw new Error(result.errors[0]?.message || "Failed to fetch user");
        }

        const user = result.data.me;

        // Update Redux state
        dispatch(setSession({ accessToken, user }));

        // Redirect to dashboard
        router.push("/dashboard");
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Authentication failed";
        setError(errorMessage);
        setTimeout(() => router.push("/login"), 3000);
      }
    };

    handleCallback();
  }, [searchParams, router, dispatch]);

  if (error) {
    return (
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "100vh",
          gap: 2,
          p: 4,
        }}
      >
        <Alert severity="error" sx={{ maxWidth: 400 }}>
          {error}
        </Alert>
        <Typography variant="body2" color="text.secondary">
          Redirecting to login...
        </Typography>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100vh",
        gap: 2,
      }}
    >
      <CircularProgress size={48} />
      <Typography variant="h6">Completing sign in...</Typography>
      <Typography variant="body2" color="text.secondary">
        Please wait while we verify your credentials
      </Typography>
    </Box>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            minHeight: "100vh",
            gap: 2,
          }}
        >
          <CircularProgress size={48} />
          <Typography variant="h6">Loading...</Typography>
        </Box>
      }
    >
      <CallbackContent />
    </Suspense>
  );
}
