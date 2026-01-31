"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Divider,
  Stack,
} from "@mui/material";
import { HeartbeatLoader } from "@/components/loading/HeartbeatLoader";
import {
  ErrorOutline,
  Replay,
  HelpOutline,
  ArrowBack,
  Payment,
} from "@mui/icons-material";
import { keyframes } from "@mui/material/styles";
import Link from "next/link";

const pulseRed = keyframes`
  0% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.4); }
  70% { box-shadow: 0 0 0 15px rgba(239, 68, 68, 0); }
  100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); }
`;

export default function PaymentFailurePage() {
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(true);

  // Get error info from URL or defaults
  const errorCode = searchParams.get("error_code") || "ERR_PAYMENT_DECLINED";
  const reason =
    searchParams.get("reason") ||
    "The transaction was unsuccessful. This could be due to insufficient funds, or an issue with your bank verification.";

  useEffect(() => {
    // Simulate loading/finalizing status check
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 800);
    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return (
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "60vh",
          gap: 2,
        }}
      >
        <HeartbeatLoader message="Verifying status..." />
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
        minHeight: "60vh",
        p: 3,
      }}
    >
      <Card
        sx={{
          maxWidth: 500,
          width: "100%",
          textAlign: "center",
          overflow: "visible",
          borderTop: "4px solid var(--heal-error, #ef4444)",
        }}
      >
        <CardContent sx={{ p: 4 }}>
          {/* Animated Error Icon */}
          <Box
            sx={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              width: 80,
              height: 80,
              borderRadius: "50%",
              bgcolor: "error.main",
              mb: 3,
              animation: `${pulseRed} 2s infinite`,
              boxShadow: "0 8px 32px rgba(239, 68, 68, 0.3)",
            }}
          >
            <ErrorOutline
              sx={{
                fontSize: 48,
                color: "white",
              }}
            />
          </Box>

          <Typography
            variant="h4"
            fontWeight={700}
            gutterBottom
            sx={{ color: "error.main" }}
          >
            Payment Unsuccessful
          </Typography>

          <Box sx={{ mb: 4 }}>
            <Typography
              variant="body1"
              color="text.primary"
              fontWeight={600}
              gutterBottom
            >
              Status:{" "}
              <Box component="span" sx={{ color: "error.main" }}>
                Pending / Unpaid
              </Box>
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {reason}
            </Typography>
          </Box>

          {/* Pending Status Details */}
          <Box
            sx={{
              bgcolor: "rgba(239, 68, 68, 0.04)",
              borderRadius: 2,
              p: 3,
              mb: 4,
              textAlign: "left",
              border: "1px dashed rgba(239, 68, 68, 0.2)",
            }}
          >
            <Typography
              variant="subtitle2"
              color="text.secondary"
              sx={{ mb: 2, display: "flex", alignItems: "center", gap: 1 }}
            >
              <Payment fontSize="small" /> Transaction Information
            </Typography>

            <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                <Typography variant="caption" color="text.secondary">
                  Reference Code
                </Typography>
                <Typography
                  variant="caption"
                  fontWeight={600}
                  sx={{ fontFamily: "monospace" }}
                >
                  {errorCode}
                </Typography>
              </Box>
              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                <Typography variant="caption" color="text.secondary">
                  Timestamp
                </Typography>
                <Typography variant="caption" fontWeight={500}>
                  {new Date().toLocaleString()}
                </Typography>
              </Box>

              <Divider sx={{ my: 0.5 }} />

              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ fontStyle: "italic" }}
              >
                * Your subscription will remain inactive until a successful
                payment is confirmed. If you were charged, please contact
                support with the reference code above.
              </Typography>
            </Box>
          </Box>

          {/* Action Buttons */}
          <Stack spacing={2}>
            <Button
              component={Link}
              href="/subscription"
              variant="contained"
              size="large"
              fullWidth
              startIcon={<Replay />}
              color="primary"
              sx={{ py: 1.5, fontWeight: 700 }}
            >
              Retry Payment
            </Button>

            <Button
              component={Link}
              href="/support"
              variant="outlined"
              size="large"
              fullWidth
              startIcon={<HelpOutline />}
              sx={{ py: 1.5 }}
            >
              Contact Support
            </Button>

            <Button
              component={Link}
              href="/dashboard"
              variant="text"
              fullWidth
              startIcon={<ArrowBack />}
              sx={{ mt: 1, color: "text.secondary" }}
            >
              Back to Dashboard
            </Button>
          </Stack>
        </CardContent>
      </Card>

      {/* Trust Badges or Assurance */}
      <Typography
        variant="caption"
        color="text.disabled"
        sx={{ mt: 4, maxWidth: 400, textAlign: "center" }}
      >
        Your payment information is encrypted and secure. We do not store full
        card details on our servers.
      </Typography>
    </Box>
  );
}
