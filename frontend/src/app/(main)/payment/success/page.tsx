"use client";

import { useEffect, useState, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Divider,
} from "@mui/material";
import { CheckCircle, Email, ArrowForward } from "@mui/icons-material";
import { HeartbeatLoader } from "@/components/loading/HeartbeatLoader";
import { keyframes } from "@mui/material/styles";
import Link from "next/link";
import { AchievementCelebration, useCelebration } from "@/components/gamification";

// Success checkmark animation
const scaleIn = keyframes`
  0% {
    transform: scale(0);
    opacity: 0;
  }
  50% {
    transform: scale(1.2);
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
`;

interface PaymentDetails {
  transactionId: string;
  amount: number;
  plan: string;
  billingCycle: string;
  date: string;
  email: string;
}

// Demo payment details (in production, fetch from API using transaction ID)
const getDemoPaymentDetails = (transactionId: string): PaymentDetails => ({
  transactionId: transactionId || "TXN-" + Date.now(),
  amount: 99.99,
  plan: "Premium",
  billingCycle: "Monthly",
  date: new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }),
  email: "student@example.com",
});

export default function PaymentSuccessPage() {
  const searchParams = useSearchParams();
  const [paymentDetails, setPaymentDetails] = useState<PaymentDetails | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(true);

  // Get transaction ID for unique celebration tracking (memoized to prevent infinite loop)
  const txnId = useMemo(() => {
    return searchParams.get("txn_id") || Date.now().toString();
  }, [searchParams]);

  // Celebration hook - tracks if celebration has been shown for this payment
  const { shouldShow: shouldShowCelebration, markAsShown: markCelebrationShown } = useCelebration(
    `payment-success-${txnId}`,
    "PAYMENT_SUCCESS"
  );

  useEffect(() => {
    // Simulate fetching payment details
    setTimeout(() => {
      setPaymentDetails(getDemoPaymentDetails(txnId));
      setIsLoading(false);
    }, 500);
  }, [txnId]);

  if (isLoading) {
    return (
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "60vh",
        }}
      >
        <HeartbeatLoader message="Confirming payment..." />
      </Box>
    );
  }

  if (!paymentDetails) {
    return (
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "60vh",
        }}
      >
        <Typography color="error">Failed to load payment details</Typography>
      </Box>
    );
  }

  // Show celebration when payment details are loaded and not shown before
  const showCelebration = shouldShowCelebration && !isLoading && paymentDetails;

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
      {/* Achievement Celebration */}
      {showCelebration && (
        <AchievementCelebration
          type="PAYMENT_SUCCESS"
          metadata={{ planName: paymentDetails?.plan }}
          onComplete={markCelebrationShown}
        />
      )}

      <Card
        sx={{
          maxWidth: 500,
          width: "100%",
          textAlign: "center",
          overflow: "visible",
        }}
      >
        <CardContent sx={{ p: 4 }}>
          {/* Animated Success Icon */}
          <Box
            sx={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              width: 80,
              height: 80,
              borderRadius: "50%",
              bgcolor: "success.main",
              mb: 3,
              animation: `${scaleIn} 0.5s ease-out`,
              boxShadow: "0 8px 32px rgba(34, 197, 94, 0.4)",
            }}
          >
            <CheckCircle
              sx={{
                fontSize: 48,
                color: "white",
              }}
            />
          </Box>

          <Typography variant="h4" fontWeight={700} gutterBottom>
            Payment Successful!
          </Typography>

          <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
            Thank you for your purchase. Your subscription is now active.
          </Typography>

          {/* Payment Details */}
          <Box
            sx={{
              bgcolor: "action.hover",
              borderRadius: 2,
              p: 3,
              mb: 3,
              textAlign: "left",
            }}
          >
            <Typography
              variant="subtitle2"
              color="text.secondary"
              sx={{ mb: 2 }}
            >
              Payment Details
            </Typography>

            <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  Transaction ID
                </Typography>
                <Typography
                  variant="body2"
                  fontWeight={500}
                  sx={{ fontFamily: "monospace" }}
                >
                  {paymentDetails.transactionId}
                </Typography>
              </Box>

              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  Plan
                </Typography>
                <Typography variant="body2" fontWeight={500}>
                  {paymentDetails.plan}
                </Typography>
              </Box>

              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  Billing Cycle
                </Typography>
                <Typography variant="body2" fontWeight={500}>
                  {paymentDetails.billingCycle}
                </Typography>
              </Box>

              <Divider sx={{ my: 1 }} />

              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  Amount Paid
                </Typography>
                <Typography variant="h6" fontWeight={700} color="primary.main">
                  ${paymentDetails.amount.toFixed(2)}
                </Typography>
              </Box>

              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  Date
                </Typography>
                <Typography variant="body2" fontWeight={500}>
                  {paymentDetails.date}
                </Typography>
              </Box>
            </Box>
          </Box>

          {/* Email Confirmation Notice */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              p: 2,
              bgcolor: "primary.main",
              borderRadius: 2,
              mb: 3,
              color: "white",
            }}
          >
            <Email />
            <Typography variant="body2" sx={{ textAlign: "left" }}>
              A confirmation email has been sent to your registered email
              address.
            </Typography>
          </Box>

          {/* CTA Button */}
          <Button
            component={Link}
            href="/courses"
            variant="contained"
            size="large"
            fullWidth
            endIcon={<ArrowForward />}
            sx={{ py: 1.5 }}
          >
            Start Learning
          </Button>

          <Button
            component={Link}
            href="/dashboard"
            variant="text"
            fullWidth
            sx={{ mt: 1 }}
          >
            Go to Dashboard
          </Button>
        </CardContent>
      </Card>
    </Box>
  );
}
