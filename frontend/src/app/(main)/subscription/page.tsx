"use client";

import { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Grid2 as Grid,
  Chip,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  CircularProgress,
  Alert,
  TextField,
  InputAdornment,
  Skeleton,
} from "@mui/material";
import {
  CheckCircle,
  Star,
  Diamond,
  Cancel,
  WorkspacePremium,
  School,
  LocalOffer,
  Check,
} from "@mui/icons-material";
import {
  useGetSubscriptionPlansQuery,
  useGetMySubscriptionQuery,
  useInitiatePaymentMutation,
  useLazyValidateCouponQuery,
  type SubscriptionPlan,
  type Coupon,
} from "@/api/paymentApi";

// Plan icons and colors mapping
const PLAN_CONFIG: Record<string, { icon: typeof School; color: string; isPopular?: boolean }> = {
  free: { icon: School, color: "#64748b" },
  basic: { icon: School, color: "#64748b" },
  pro: { icon: Star, color: "#3b82f6", isPopular: true },
  premium: { icon: Star, color: "#3b82f6", isPopular: true },
  elite: { icon: Diamond, color: "#8b5cf6" },
};

export default function SubscriptionPage() {
  const [openCancelDialog, setOpenCancelDialog] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);

  // API hooks
  const { data: plans, isLoading: plansLoading, error: plansError } = useGetSubscriptionPlansQuery();
  const { data: mySubscription, isLoading: subscriptionLoading } = useGetMySubscriptionQuery();
  const [initiatePayment, { isLoading: paymentLoading }] = useInitiatePaymentMutation();
  const [validateCoupon, { isLoading: couponLoading }] = useLazyValidateCouponQuery();

  // Get current plan code
  const currentPlanCode = mySubscription?.plan?.code?.toLowerCase() || "free";

  // Handle upgrade/subscribe
  const handleChangePlan = async (planId: string) => {
    setSelectedPlanId(planId);

    try {
      const result = await initiatePayment({
        planId,
        gateway: "CLICTOPAY",
        couponCode: appliedCoupon?.code,
      }).unwrap();

      // Redirect to ClicToPay payment page
      if (result.redirectUrl) {
        window.location.href = result.redirectUrl;
      }
    } catch (error) {
      console.error("Payment initiation failed:", error);
      setSelectedPlanId(null);
    }
  };

  // Handle coupon validation
  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;

    setCouponError(null);
    try {
      const result = await validateCoupon(couponCode.trim()).unwrap();
      if (result && result.isValid) {
        setAppliedCoupon(result);
        setCouponError(null);
      } else {
        setCouponError("Invalid or expired coupon code");
        setAppliedCoupon(null);
      }
    } catch {
      setCouponError("Failed to validate coupon");
      setAppliedCoupon(null);
    }
  };

  // Remove applied coupon
  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode("");
    setCouponError(null);
  };

  // Calculate discounted price
  const getDiscountedPrice = (price: number): number => {
    if (!appliedCoupon) return price;

    if (appliedCoupon.discountType === "PERCENTAGE") {
      return price * (1 - appliedCoupon.discountValue / 100);
    } else {
      return Math.max(0, price - appliedCoupon.discountValue);
    }
  };

  // Handle cancel subscription (placeholder - needs backend implementation)
  const handleCancelSubscription = () => {
    // TODO: Implement cancel subscription API
    setOpenCancelDialog(false);
  };

  // Format date
  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  // Loading state
  if (plansLoading || subscriptionLoading) {
    return (
      <Box sx={{ maxWidth: 1200, mx: "auto", p: { xs: 2, md: 4 } }}>
        <Box sx={{ mb: 6, textAlign: "center" }}>
          <Skeleton variant="text" width={400} height={60} sx={{ mx: "auto" }} />
          <Skeleton variant="text" width={500} height={30} sx={{ mx: "auto", mt: 2 }} />
        </Box>
        <Grid container spacing={4}>
          {[1, 2, 3].map((i) => (
            <Grid key={i} size={{ xs: 12, md: 4 }}>
              <Skeleton variant="rounded" height={500} />
            </Grid>
          ))}
        </Grid>
      </Box>
    );
  }

  // Error state
  if (plansError) {
    return (
      <Box sx={{ maxWidth: 800, mx: "auto", p: 4, textAlign: "center" }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          Failed to load subscription plans. Please try again later.
        </Alert>
        <Button variant="contained" onClick={() => window.location.reload()}>
          Retry
        </Button>
      </Box>
    );
  }

  // Filter active plans and sort by price
  const activePlans = (plans || [])
    .filter((plan) => plan.isActive)
    .sort((a, b) => a.priceTND - b.priceTND);

  return (
    <Box sx={{ maxWidth: 1200, mx: "auto", p: { xs: 2, md: 4 } }}>
      <Box sx={{ mb: 6, textAlign: "center" }}>
        <Typography
          variant="h3"
          fontWeight={800}
          gutterBottom
          sx={{
            background: "linear-gradient(45deg, #3b82f6 30%, #8b5cf6 90%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          Choose Your Path to Mastery
        </Typography>
        <Typography
          variant="h6"
          color="text.secondary"
          sx={{ maxWidth: 600, mx: "auto" }}
        >
          Unlock full potential with our premium study tools tailored for every
          stage of your medical journey.
        </Typography>
      </Box>

      {/* Current Subscription Indicator */}
      {mySubscription && mySubscription.status === "ACTIVE" && (
        <Card
          sx={{
            mb: 6,
            bgcolor: "primary.50",
            border: "1px solid",
            borderColor: "primary.200",
          }}
        >
          <CardContent
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 2,
            }}
          >
            <Box>
              <Typography
                variant="subtitle2"
                color="primary.main"
                fontWeight={700}
                gutterBottom
              >
                CURRENT SUBSCRIPTION
              </Typography>
              <Box sx={{ display: "flex", alignItems: "baseline", gap: 1 }}>
                <Typography variant="h4" fontWeight={700}>
                  {mySubscription.plan.name}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {mySubscription.daysRemaining > 0
                    ? `${mySubscription.daysRemaining} days remaining`
                    : "Expires soon"}
                </Typography>
              </Box>
              <Typography variant="body2" color="text.secondary">
                Renews on {formatDate(mySubscription.expiresAt)}
              </Typography>
            </Box>
            <Box sx={{ display: "flex", gap: 2 }}>
              <Button
                variant="outlined"
                color="error"
                onClick={() => setOpenCancelDialog(true)}
                startIcon={<Cancel />}
              >
                Cancel Subscription
              </Button>
            </Box>
          </CardContent>
        </Card>
      )}

      {/* Subscription Plans Grid */}
      <Grid container spacing={4} alignItems="stretch">
        {activePlans.map((plan) => {
          const planCode = plan.code.toLowerCase();
          const config = PLAN_CONFIG[planCode] || { icon: School, color: "#64748b" };
          const PlanIcon = config.icon;
          const isCurrent = currentPlanCode === planCode;
          const isRecommended = config.isPopular;
          const discountedPrice = getDiscountedPrice(plan.priceTND);
          const hasDiscount = appliedCoupon && discountedPrice < plan.priceTND;
          const isProcessing = selectedPlanId === plan.id && paymentLoading;

          return (
            <Grid key={plan.id} size={{ xs: 12, md: 4 }}>
              <Card
                sx={{
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  position: "relative",
                  border: isCurrent
                    ? "2px solid"
                    : isRecommended
                      ? "2px solid"
                      : "1px solid",
                  borderColor: isCurrent
                    ? "success.main"
                    : isRecommended
                      ? "primary.main"
                      : "divider",
                  transform:
                    isRecommended && !isCurrent ? "scale(1.05)" : "scale(1)",
                  zIndex: isRecommended && !isCurrent ? 2 : 1,
                  borderRadius: 4,
                  boxShadow: isRecommended ? 8 : 1,
                  transition: "transform 0.2s",
                  "&:hover": {
                    transform: isRecommended
                      ? "scale(1.06)"
                      : "translateY(-4px)",
                  },
                }}
              >
                {isRecommended && !isCurrent && (
                  <Chip
                    label="RECOMMENDED"
                    color="primary"
                    size="small"
                    sx={{
                      position: "absolute",
                      top: 16,
                      right: 16,
                      fontWeight: 700,
                    }}
                  />
                )}
                {isCurrent && (
                  <Chip
                    label="ACTIVE"
                    color="success"
                    size="small"
                    sx={{
                      position: "absolute",
                      top: 16,
                      right: 16,
                      fontWeight: 700,
                    }}
                  />
                )}

                <CardContent
                  sx={{
                    flex: 1,
                    p: 4,
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  <Box
                    sx={{
                      width: 56,
                      height: 56,
                      borderRadius: 3,
                      bgcolor: `${config.color}20`,
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      mb: 3,
                      color: config.color,
                    }}
                  >
                    <PlanIcon fontSize="large" />
                  </Box>

                  <Typography variant="h5" fontWeight={700} gutterBottom>
                    {plan.name}
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    paragraph
                    sx={{ minHeight: 40 }}
                  >
                    {plan.description}
                  </Typography>

                  <Box sx={{ my: 2, display: "flex", alignItems: "baseline", flexWrap: "wrap", gap: 1 }}>
                    {hasDiscount && (
                      <Typography
                        variant="h5"
                        fontWeight={500}
                        color="text.secondary"
                        sx={{ textDecoration: "line-through" }}
                      >
                        {plan.priceTND.toFixed(0)} TND
                      </Typography>
                    )}
                    <Typography
                      variant="h3"
                      fontWeight={800}
                      color={hasDiscount ? "success.main" : "text.primary"}
                    >
                      {plan.priceTND === 0 ? "Free" : `${discountedPrice.toFixed(0)} TND`}
                    </Typography>
                    {plan.durationDays > 0 && (
                      <Typography
                        variant="body1"
                        color="text.secondary"
                        fontWeight={500}
                      >
                        /{plan.durationDays} days
                      </Typography>
                    )}
                  </Box>

                  <Divider sx={{ my: 3 }} />

                  <List disablePadding sx={{ mb: 4, flex: 1 }}>
                    {plan.features.map((feature, idx) => (
                      <ListItem key={idx} disablePadding sx={{ mb: 1.5 }}>
                        <ListItemIcon sx={{ minWidth: 32 }}>
                          <CheckCircle
                            sx={{ color: "success.main", fontSize: 20 }}
                          />
                        </ListItemIcon>
                        <ListItemText
                          primary={feature}
                          primaryTypographyProps={{
                            variant: "body2",
                            fontWeight: 500,
                          }}
                        />
                      </ListItem>
                    ))}
                  </List>

                  <Button
                    variant={
                      isCurrent
                        ? "outlined"
                        : isRecommended
                          ? "contained"
                          : "outlined"
                    }
                    color={isCurrent ? "success" : "primary"}
                    fullWidth
                    size="large"
                    disabled={isCurrent || paymentLoading || plan.priceTND === 0}
                    onClick={() => handleChangePlan(plan.id)}
                    sx={{
                      py: 1.5,
                      borderRadius: 3,
                      textTransform: "none",
                      fontSize: "1rem",
                      fontWeight: 700,
                      borderWidth: isCurrent ? 2 : 1,
                    }}
                  >
                    {isProcessing ? (
                      <CircularProgress size={24} color="inherit" />
                    ) : isCurrent ? (
                      "Current Plan"
                    ) : plan.priceTND === 0 ? (
                      "Free Plan"
                    ) : currentPlanCode !== "free" ? (
                      "Upgrade"
                    ) : (
                      "Subscribe"
                    )}
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      {/* Coupon Input */}
      <Box sx={{ maxWidth: 500, mx: "auto", mt: 6 }}>
        <Card sx={{ p: 3 }}>
          <Typography variant="subtitle1" fontWeight={600} gutterBottom>
            Have a coupon code?
          </Typography>

          {appliedCoupon ? (
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
              <Chip
                icon={<LocalOffer />}
                label={`${appliedCoupon.code} - ${
                  appliedCoupon.discountType === "PERCENTAGE"
                    ? `${appliedCoupon.discountValue}% off`
                    : `${appliedCoupon.discountValue} TND off`
                }`}
                color="success"
                onDelete={handleRemoveCoupon}
              />
              <Check color="success" />
            </Box>
          ) : (
            <Box sx={{ display: "flex", gap: 2, alignItems: "flex-start" }}>
              <TextField
                size="small"
                placeholder="Enter coupon code"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                error={!!couponError}
                helperText={couponError}
                disabled={couponLoading}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LocalOffer color="action" />
                    </InputAdornment>
                  ),
                }}
                sx={{ flex: 1 }}
              />
              <Button
                variant="outlined"
                onClick={handleApplyCoupon}
                disabled={!couponCode.trim() || couponLoading}
              >
                {couponLoading ? <CircularProgress size={20} /> : "Apply"}
              </Button>
            </Box>
          )}
        </Card>
      </Box>

      {/* Cancel Confirmation Dialog */}
      <Dialog
        open={openCancelDialog}
        onClose={() => setOpenCancelDialog(false)}
      >
        <DialogTitle>Cancel Subscription?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to cancel your subscription? You will lose
            access to premium features at the end of your billing period.
            Your progress and data will be preserved.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenCancelDialog(false)} color="inherit">
            Keep Subscription
          </Button>
          <Button
            onClick={handleCancelSubscription}
            color="error"
            variant="contained"
          >
            Yes, Cancel
          </Button>
        </DialogActions>
      </Dialog>

      {/* Recommendation Helper */}
      <Box sx={{ mt: 8, textAlign: "center" }}>
        <Box
          sx={{
            display: "inline-flex",
            alignItems: "center",
            gap: 1,
            bgcolor: "background.paper",
            p: 1,
            pl: 2,
            borderRadius: 10,
            border: "1px solid",
            borderColor: "divider",
          }}
        >
          <WorkspacePremium color="warning" />
          <Typography variant="body2" fontWeight={500}>
            Based on your usage history, the <strong>Pro Plan</strong> is the
            best value for you.
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
