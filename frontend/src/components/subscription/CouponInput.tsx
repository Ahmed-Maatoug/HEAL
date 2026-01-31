"use client";

import { useState } from "react";
import {
  Box,
  TextField,
  Button,
  Alert,
  CircularProgress,
  Typography,
  IconButton,
} from "@mui/material";
import { LocalOffer, Close, CheckCircle } from "@mui/icons-material";

interface CouponValidationResult {
  valid: boolean;
  code: string;
  discountType: "PERCENTAGE" | "FIXED";
  discountValue: number;
  message?: string;
}

interface AppliedCoupon {
  code: string;
  discountType: "PERCENTAGE" | "FIXED";
  discountValue: number;
}

interface CouponInputProps {
  originalPrice: number;
  onCouponApplied: (coupon: AppliedCoupon | null, finalPrice: number) => void;
  disabled?: boolean;
}

export default function CouponInput({
  originalPrice,
  onCouponApplied,
  disabled = false,
}: CouponInputProps) {
  const [couponCode, setCouponCode] = useState("");
  const [isValidating, setIsValidating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(
    null
  );

  const calculateDiscount = (coupon: AppliedCoupon): number => {
    if (coupon.discountType === "PERCENTAGE") {
      return (originalPrice * coupon.discountValue) / 100;
    }
    return Math.min(coupon.discountValue, originalPrice);
  };

  const calculateFinalPrice = (coupon: AppliedCoupon | null): number => {
    if (!coupon) return originalPrice;
    const discount = calculateDiscount(coupon);
    return Math.max(0, originalPrice - discount);
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
      setError("Please enter a coupon code");
      return;
    }

    setIsValidating(true);
    setError(null);

    try {
      // In production, this would call the actual API endpoint
      // For now, we'll simulate validation with static logic
      const response = await simulateCouponValidation(
        couponCode.trim().toUpperCase()
      );

      if (response.valid) {
        const newCoupon: AppliedCoupon = {
          code: response.code,
          discountType: response.discountType,
          discountValue: response.discountValue,
        };
        setAppliedCoupon(newCoupon);
        const finalPrice = calculateFinalPrice(newCoupon);
        onCouponApplied(newCoupon, finalPrice);
        setCouponCode("");
      } else {
        setError(response.message || "Invalid coupon code");
      }
    } catch {
      setError("Failed to validate coupon. Please try again.");
    } finally {
      setIsValidating(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setError(null);
    onCouponApplied(null, originalPrice);
  };

  // Simulated coupon validation (replace with actual API call in production)
  const simulateCouponValidation = async (
    code: string
  ): Promise<CouponValidationResult> => {
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 800));

    // Static validation for demo purposes
    const validCoupons: Record<
      string,
      Omit<CouponValidationResult, "valid" | "code">
    > = {
      WELCOME20: { discountType: "PERCENTAGE", discountValue: 20 },
      HEAL50: { discountType: "FIXED", discountValue: 50 },
      STUDENT15: { discountType: "PERCENTAGE", discountValue: 15 },
      PREMIUM100: { discountType: "FIXED", discountValue: 100 },
    };

    if (validCoupons[code]) {
      return {
        valid: true,
        code,
        ...validCoupons[code],
      };
    }

    return {
      valid: false,
      code,
      discountType: "PERCENTAGE",
      discountValue: 0,
      message: "This coupon code is invalid or has expired",
    };
  };

  const formatDiscount = (coupon: AppliedCoupon): string => {
    if (coupon.discountType === "PERCENTAGE") {
      return `${coupon.discountValue}% off`;
    }
    return `$${coupon.discountValue.toFixed(2)} off`;
  };

  if (appliedCoupon) {
    const discount = calculateDiscount(appliedCoupon);

    return (
      <Box>
        <Alert
          severity="success"
          icon={<CheckCircle />}
          action={
            <IconButton
              size="small"
              onClick={handleRemoveCoupon}
              disabled={disabled}
              sx={{ color: "inherit" }}
            >
              <Close fontSize="small" />
            </IconButton>
          }
          sx={{ mb: 2 }}
        >
          <Box>
            <Typography variant="subtitle2" fontWeight={600}>
              Coupon Applied: {appliedCoupon.code}
            </Typography>
            <Typography variant="body2">
              {formatDiscount(appliedCoupon)} &bull; You save $
              {discount.toFixed(2)}
            </Typography>
          </Box>
        </Alert>

        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            p: 2,
            bgcolor: "action.hover",
            borderRadius: 1,
          }}
        >
          <Box>
            <Typography variant="body2" color="text.secondary">
              Original Price
            </Typography>
            <Typography
              variant="body1"
              sx={{ textDecoration: "line-through", color: "text.disabled" }}
            >
              ${originalPrice.toFixed(2)}
            </Typography>
          </Box>
          <Box sx={{ textAlign: "right" }}>
            <Typography variant="body2" color="text.secondary">
              Final Price
            </Typography>
            <Typography variant="h6" fontWeight={700} color="primary.main">
              ${calculateFinalPrice(appliedCoupon).toFixed(2)}
            </Typography>
          </Box>
        </Box>
      </Box>
    );
  }

  return (
    <Box>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Box sx={{ display: "flex", gap: 1 }}>
        <TextField
          size="small"
          placeholder="Enter coupon code"
          value={couponCode}
          onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
          disabled={disabled || isValidating}
          onKeyPress={(e) => {
            if (e.key === "Enter") {
              handleApplyCoupon();
            }
          }}
          InputProps={{
            startAdornment: (
              <LocalOffer
                sx={{ color: "text.disabled", mr: 1, fontSize: 20 }}
              />
            ),
          }}
          sx={{ flex: 1 }}
        />
        <Button
          variant="outlined"
          onClick={handleApplyCoupon}
          disabled={disabled || isValidating || !couponCode.trim()}
          sx={{ minWidth: 100 }}
        >
          {isValidating ? <CircularProgress size={20} /> : "Apply"}
        </Button>
      </Box>

      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ mt: 1, display: "block" }}
      >
        Have a promotional code? Enter it above to get a discount.
      </Typography>
    </Box>
  );
}
