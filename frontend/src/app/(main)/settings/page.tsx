"use client";

import React, { useState, useEffect } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Tabs,
  Tab,
  Switch,
  FormControlLabel,
  Divider,
  Alert,
  IconButton,
  InputAdornment,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import { PageTitle } from "@/components/common";
import {
  Security,
  Notifications,
  Palette,
  Visibility,
  VisibilityOff,
  QrCode2,
  ContentCopy,
  School,
  Restore,
  SettingsApplications,
  Language,
} from "@mui/icons-material";
import { useChangePasswordMutation } from "@/api/authApi";
import {
  useGetFlashcardSettingsQuery,
  useUpdateFlashcardSettingsMutation,
  useResetFlashcardSettingsMutation,
} from "@/features/flashcards/api/flashcardsApi";
import {
  useGetSecurityStatusQuery,
  useSetPasswordMutation,
  useGenerateTOTPSecretMutation,
  useEnableTwoFactorMutation,
  useDisableTwoFactorMutation,
  useResetAccountMutation,
} from "@/api/securityApi";
import {
  useGetNotificationPreferencesQuery,
  useUpdateNotificationPreferencesMutation,
  useResetNotificationPreferencesMutation,
  type NotificationPreferences,
  type NotificationPreferencesInput,
} from "@/api/notificationPreferencesApi";
import { useThemeMode } from "@/theme";
import { useSelector } from "react-redux";
import type { RootState } from "@/store/store";
import { Warning, RestartAlt, ErrorOutline } from "@mui/icons-material";
import { AccountResetWarningDialog } from "@/components/settings";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useRouter } from "next/navigation";

interface FlashcardSettings {
  againIntervalMinutes: number;
  hardIntervalMinutes: number;
  gotItIntervalMinutes: number;
  enableAdaptiveIntervals: boolean;
  masteryThreshold: number;
  unmasteredThreshold: number;
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div role="tabpanel" hidden={value !== index} {...other}>
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

// Helper to format minutes to human readable
function formatMinutes(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  if (minutes < 1440)
    return `${Math.round(minutes / 60)} hour${minutes >= 120 ? "s" : ""}`;
  return `${Math.round(minutes / 1440)} day${minutes >= 2880 ? "s" : ""}`;
}

// Preset options for intervals
const INTERVAL_PRESETS = [
  { label: "10 min", value: 10 },
  { label: "30 min", value: 30 },
  { label: "1 hour", value: 60 },
  { label: "4 hours", value: 240 },
  { label: "1 day", value: 1440 },
  { label: "2 days", value: 2880 },
  { label: "4 days", value: 5760 },
  { label: "1 week", value: 10080 },
  { label: "2 weeks", value: 20160 },
];

import { useUser } from "@/contexts/UserContext";

export default function SettingsPage() {
  const { mode, toggleTheme } = useThemeMode();
  const router = useRouter();
  const { logout } = useAuth();

  // Get user ID from UserContext
  const {
    userId: contextUserId,
    isLoading: isUserLoading,
  } = useUser();
  const userId = contextUserId ?? 0;

  const [tabValue, setTabValue] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Get user email from Redux
  const userEmail = useSelector((state: RootState) => state.auth.user?.email);

  // Security status query
  const { data: securityStatus, isLoading: isLoadingSecurityStatus } =
    useGetSecurityStatusQuery(undefined, { skip: !userId });

  // Determine if user needs to set password (social-only) or change password
  const hasPassword = securityStatus?.hasPassword ?? true;
  const hasSocialAccounts = securityStatus?.hasSocialAccounts ?? false;
  const socialProviders = securityStatus?.socialProviders ?? [];
  const twoFactorEnabled = securityStatus?.twoFactorEnabled ?? false;

  // Account reset
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetAccount, { isLoading: isResettingAccount }] =
    useResetAccountMutation();

  // Password change
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showPasswords, setShowPasswords] = useState(false);

  // MFA
  const [mfaDialogOpen, setMfaDialogOpen] = useState(false);
  const [mfaDisableDialogOpen, setMfaDisableDialogOpen] = useState(false);
  const [mfaQrCodeUrl, setMfaQrCodeUrl] = useState<string | null>(null);
  const [mfaSecret, setMfaSecret] = useState<string | null>(null);
  const [mfaVerifyCode, setMfaVerifyCode] = useState("");
  const [mfaDisableCode, setMfaDisableCode] = useState("");

  // Security mutations
  const [setPassword, { isLoading: isSettingPassword }] = useSetPasswordMutation();
  const [generateTOTPSecret, { isLoading: isGeneratingTOTP }] =
    useGenerateTOTPSecretMutation();
  const [enableTwoFactor, { isLoading: isEnabling2FA }] =
    useEnableTwoFactorMutation();
  const [disableTwoFactor, { isLoading: isDisabling2FA }] =
    useDisableTwoFactorMutation();

  // Notification Preferences
  const { data: notificationPrefs, isLoading: isLoadingNotificationPrefs } =
    useGetNotificationPreferencesQuery(undefined, { skip: !userId });
  const [updateNotificationPrefs, { isLoading: isUpdatingNotificationPrefs }] =
    useUpdateNotificationPreferencesMutation();
  const [resetNotificationPrefs, { isLoading: isResettingNotificationPrefs }] =
    useResetNotificationPreferencesMutation();

  // Flashcard Settings
  const { data: flashcardSettingsData, isLoading: isLoadingSettings } =
    useGetFlashcardSettingsQuery(userId, {
      skip: !userId,
    });
  const [updateFlashcardSettings, { isLoading: isUpdatingSettings }] =
    useUpdateFlashcardSettingsMutation();
  const [resetFlashcardSettings, { isLoading: isResettingSettings }] =
    useResetFlashcardSettingsMutation();

  const flashcardSettings: FlashcardSettings = (
    flashcardSettingsData as { data?: FlashcardSettings }
  )?.data || {
    againIntervalMinutes: 30,
    hardIntervalMinutes: 1440,
    gotItIntervalMinutes: 5760,
    enableAdaptiveIntervals: true,
    masteryThreshold: 3,
    unmasteredThreshold: 3,
  };

  const [localSettings, setLocalSettings] = useState(flashcardSettings);

  // Sync local settings when data loads
  useEffect(() => {
    const settings = (flashcardSettingsData as { data?: FlashcardSettings })
      ?.data;
    if (settings) {
      setLocalSettings(settings);
    }
  }, [flashcardSettingsData]);

  const handleSaveFlashcardSettings = async () => {
    try {
      await updateFlashcardSettings({
        userId,
        againIntervalMinutes: localSettings.againIntervalMinutes,
        hardIntervalMinutes: localSettings.hardIntervalMinutes,
        gotItIntervalMinutes: localSettings.gotItIntervalMinutes,
        enableAdaptiveIntervals: localSettings.enableAdaptiveIntervals,
        masteryThreshold: localSettings.masteryThreshold,
        unmasteredThreshold: localSettings.unmasteredThreshold,
      }).unwrap();
      setSuccess("Flashcard settings saved successfully");
    } catch {
      setError("Failed to save flashcard settings");
    }
  };

  const handleResetFlashcardSettings = async () => {
    try {
      await resetFlashcardSettings(userId).unwrap();
      setSuccess("Flashcard settings reset to defaults");
    } catch {
      setError("Failed to reset flashcard settings");
    }
  };

  const [changePassword] = useChangePasswordMutation();

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setError("New passwords do not match");
      return;
    }

    if (passwordData.newPassword.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    setIsLoading(true);
    try {
      await changePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      }).unwrap();

      setSuccess("Password updated successfully");
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (err: unknown) {
      // RTK Query errors can have different structures
      type RTKError = {
        data?: { message?: string; data?: { message?: string } };
        message?: string;
      };
      const rtkError = err as RTKError;
      const errorMessage =
        rtkError?.data?.message ||
        rtkError?.data?.data?.message ||
        rtkError?.message ||
        "";

      if (errorMessage.toLowerCase().includes("invalid current password")) {
        setError("Invalid current password. Please try again.");
      } else {
        setError(
          errorMessage ||
            "Failed to update password. Please check your current password."
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Set password handler (for social-only users)
  const handleSetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (passwordData.newPassword.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    try {
      await setPassword({
        newPassword: passwordData.newPassword,
        confirmPassword: passwordData.confirmPassword,
      }).unwrap();

      setSuccess("Password set successfully! You can now log in with email/password.");
      setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch {
      setError("Failed to set password. Please try again.");
    }
  };

  // MFA handlers
  const handleEnableMfa = async () => {
    setError(null);
    try {
      const result = await generateTOTPSecret().unwrap();
      setMfaQrCodeUrl(result.qrCodeUrl);
      setMfaSecret(result.secret);
      setMfaDialogOpen(true);
      setMfaVerifyCode("");
    } catch {
      setError("Failed to generate 2FA secret. Please try again.");
    }
  };

  const handleVerifyMfa = async () => {
    setError(null);
    if (mfaVerifyCode.length !== 6) {
      setError("Please enter a 6-digit code");
      return;
    }

    try {
      await enableTwoFactor({ code: mfaVerifyCode }).unwrap();
      setSuccess("Two-factor authentication enabled successfully!");
      setMfaDialogOpen(false);
      setMfaQrCodeUrl(null);
      setMfaSecret(null);
      setMfaVerifyCode("");
    } catch {
      setError("Invalid verification code. Please try again.");
    }
  };

  const handleDisableMfa = async () => {
    setMfaDisableDialogOpen(true);
    setMfaDisableCode("");
  };

  const confirmDisableMfa = async () => {
    setError(null);
    if (mfaDisableCode.length !== 6) {
      setError("Please enter a 6-digit code");
      return;
    }

    try {
      await disableTwoFactor({ code: mfaDisableCode }).unwrap();
      setSuccess("Two-factor authentication disabled.");
      setMfaDisableDialogOpen(false);
      setMfaDisableCode("");
    } catch {
      setError("Invalid verification code. Please try again.");
    }
  };

  // Account reset handler
  const handleResetAccount = async () => {
    setError(null);
    if (!userEmail) {
      setError("User email not found. Please try again.");
      return;
    }

    try {
      const result = await resetAccount({ confirmationEmail: userEmail }).unwrap();
      if (result.success) {
        // Close dialog first
        setResetDialogOpen(false);
        // Logout and redirect to login
        await logout();
        router.push("/login?reset=success");
      }
    } catch (err) {
      console.error("Reset account error:", err);
      setError("Failed to reset account. Please try again later.");
    }
  };

  return (
    <Box>
      {/* Header */}
      <PageTitle
        title="Settings"
        description="Manage your account preferences and security"
      />

      {/* Alerts */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}
      {success && (
        <Alert
          severity="success"
          sx={{ mb: 3 }}
          onClose={() => setSuccess(null)}
        >
          {success}
        </Alert>
      )}

      {/* Tabs */}
      <Card>
        <Tabs
          value={tabValue}
          onChange={(_, newValue) => setTabValue(newValue)}
          sx={{
            borderBottom: 1,
            borderColor: "divider",
            px: 2,
            "& .MuiTab-root": {
              textTransform: "none",
              minWidth: "auto",
              px: 3,
            },
          }}
        >
          <Tab icon={<Security />} iconPosition="start" label="Security" />
          <Tab icon={<SettingsApplications />} iconPosition="start" label="System" />
          <Tab
            icon={<Notifications />}
            iconPosition="start"
            label="Notifications"
          />
          <Tab icon={<Palette />} iconPosition="start" label="Appearance" />
          <Tab icon={<School />} iconPosition="start" label="Flashcards" />
          <Tab
            icon={<ErrorOutline />}
            iconPosition="start"
            label="Account"
            sx={{
              color: "error.main",
              "&.Mui-selected": {
                color: "error.main",
              },
              "& .MuiTab-iconWrapper": {
                color: "error.main",
              },
            }}
          />
        </Tabs>

        <CardContent sx={{ p: 4 }}>
          {/* Security Tab */}
          <TabPanel value={tabValue} index={0}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              Security Settings
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Manage your password and two-factor authentication
            </Typography>

            {/* Password Change / Set Password */}
            <Box sx={{ mb: 4 }}>
              <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                {hasPassword ? "Change Password" : "Set Password"}
              </Typography>
              {isUserLoading || isLoadingSecurityStatus || !userId ? (
                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                  <CircularProgress size={20} />
                  <Typography variant="body2" color="text.secondary">
                    Loading...
                  </Typography>
                </Box>
              ) : !hasPassword && hasSocialAccounts ? (
                // Social-only user - show Set Password form
                <>
                  <Alert severity="info" sx={{ maxWidth: 400, mb: 2 }}>
                    Your account is linked to social providers ({socialProviders.join(", ")}).
                    You can set a password to also log in with email/password.
                  </Alert>
                  <form onSubmit={handleSetPassword}>
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 2,
                        maxWidth: 400,
                      }}
                    >
                      <TextField
                        label="New Password"
                        type={showPasswords ? "text" : "password"}
                        value={passwordData.newPassword}
                        onChange={(e) =>
                          setPasswordData({
                            ...passwordData,
                            newPassword: e.target.value,
                          })
                        }
                        size="small"
                        required
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton
                                onClick={() => setShowPasswords(!showPasswords)}
                                edge="end"
                                size="small"
                              >
                                {showPasswords ? <VisibilityOff /> : <Visibility />}
                              </IconButton>
                            </InputAdornment>
                          ),
                        }}
                      />
                      <TextField
                        label="Confirm Password"
                        type={showPasswords ? "text" : "password"}
                        value={passwordData.confirmPassword}
                        onChange={(e) =>
                          setPasswordData({
                            ...passwordData,
                            confirmPassword: e.target.value,
                          })
                        }
                        size="small"
                        required
                      />
                      <Button
                        type="submit"
                        variant="contained"
                        disabled={
                          isSettingPassword ||
                          !passwordData.newPassword ||
                          !passwordData.confirmPassword
                        }
                        sx={{ alignSelf: "flex-start", minWidth: 140 }}
                      >
                        {isSettingPassword ? <CircularProgress size={20} /> : "Set Password"}
                      </Button>
                    </Box>
                  </form>
                </>
              ) : hasPassword ? (
                // User has password - show Change Password form
                <form onSubmit={handlePasswordChange}>
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 2,
                      maxWidth: 400,
                    }}
                  >
                    <TextField
                      label="Current Password"
                      type="password"
                      value={passwordData.currentPassword}
                      onChange={(e) =>
                        setPasswordData({
                          ...passwordData,
                          currentPassword: e.target.value,
                        })
                      }
                      size="small"
                      required
                    />
                    <TextField
                      label="New Password"
                      type={showPasswords ? "text" : "password"}
                      value={passwordData.newPassword}
                      onChange={(e) =>
                        setPasswordData({
                          ...passwordData,
                          newPassword: e.target.value,
                        })
                      }
                      size="small"
                      required
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              onClick={() => setShowPasswords(!showPasswords)}
                              edge="end"
                              size="small"
                            >
                              {showPasswords ? <VisibilityOff /> : <Visibility />}
                            </IconButton>
                          </InputAdornment>
                        ),
                      }}
                    />
                    <TextField
                      label="Confirm New Password"
                      type={showPasswords ? "text" : "password"}
                      value={passwordData.confirmPassword}
                      onChange={(e) =>
                        setPasswordData({
                          ...passwordData,
                          confirmPassword: e.target.value,
                        })
                      }
                      size="small"
                      required
                    />
                    <Button
                      type="submit"
                      variant="contained"
                      disabled={
                        isLoading ||
                        !passwordData.currentPassword ||
                        !passwordData.newPassword ||
                        !passwordData.confirmPassword
                      }
                      sx={{ alignSelf: "flex-start", minWidth: 140 }}
                    >
                      {isLoading ? <CircularProgress size={20} /> : "Update Password"}
                    </Button>
                  </Box>
                </form>
              ) : null}
            </Box>

            <Divider sx={{ my: 3 }} />

            {/* 2FA */}
            <Box sx={{ mb: 4 }}>
              <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                Two-Factor Authentication (2FA)
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Add an extra layer of security to your account using an
                authenticator app.
              </Typography>

              {twoFactorEnabled ? (
                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                  <Alert severity="success" sx={{ flex: 1, maxWidth: 400 }}>
                    Two-factor authentication is enabled
                  </Alert>
                  <Button
                    variant="outlined"
                    color="error"
                    onClick={handleDisableMfa}
                    disabled={isDisabling2FA}
                  >
                    Disable 2FA
                  </Button>
                </Box>
              ) : (
                <Button
                  variant="contained"
                  startIcon={<QrCode2 />}
                  onClick={handleEnableMfa}
                  disabled={isGeneratingTOTP}
                >
                  {isGeneratingTOTP ? <CircularProgress size={20} /> : "Enable 2FA"}
                </Button>
              )}
            </Box>

          </TabPanel>

          {/* System Tab */}
          <TabPanel value={tabValue} index={1}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              System Settings
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Configure system preferences and regional settings
            </Typography>

            {/* Language Setting */}
            <Card variant="outlined" sx={{ mb: 3 }}>
              <CardContent>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
                  <Language color="primary" />
                  <Typography variant="subtitle1" fontWeight={600}>
                    Language
                  </Typography>
                </Box>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Select your preferred language for the interface
                </Typography>
                <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                  {[
                    { label: "Fran\u00e7ais", value: "fr", default: true },
                    { label: "English", value: "en" },
                    { label: "\u0627\u0644\u0639\u0631\u0628\u064a\u0629", value: "ar" },
                  ].map((lang) => (
                    <Button
                      key={lang.value}
                      variant={lang.default ? "contained" : "outlined"}
                      size="small"
                      sx={{ minWidth: 100 }}
                    >
                      {lang.label}
                      {lang.default && (
                        <Typography variant="caption" sx={{ ml: 0.5, opacity: 0.7 }}>
                          (Default)
                        </Typography>
                      )}
                    </Button>
                  ))}
                </Box>
              </CardContent>
            </Card>

            {/* Status Setting */}
            <Card variant="outlined" sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                  Status
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Set your availability status visible to other users
                </Typography>
                <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                  {[
                    { label: "Online", value: "online", color: "success", default: true },
                    { label: "Away", value: "away", color: "warning" },
                    { label: "Do Not Disturb", value: "dnd", color: "error" },
                    { label: "Offline", value: "offline", color: "default" },
                  ].map((status) => (
                    <Button
                      key={status.value}
                      variant={status.default ? "contained" : "outlined"}
                      color={status.default ? status.color as "success" : "inherit"}
                      size="small"
                      sx={{
                        minWidth: 120,
                        borderColor: !status.default ? `${status.color}.main` : undefined,
                        color: !status.default ? `${status.color}.main` : undefined,
                      }}
                    >
                      <Box
                        sx={{
                          width: 8,
                          height: 8,
                          borderRadius: "50%",
                          bgcolor: status.color === "default" ? "grey.500" : `${status.color}.main`,
                          mr: 1,
                        }}
                      />
                      {status.label}
                    </Button>
                  ))}
                </Box>
              </CardContent>
            </Card>

            {/* Visibility Setting */}
            <Card variant="outlined" sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                  Profile Visibility
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Control how you appear to other users in rankings and leaderboards
                </Typography>
                <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  <Box
                    sx={{
                      p: 2,
                      border: "2px solid",
                      borderColor: "primary.main",
                      borderRadius: 2,
                      bgcolor: "primary.main",
                      color: "primary.contrastText",
                      cursor: "pointer",
                    }}
                  >
                    <Typography variant="subtitle2" fontWeight={600}>
                      Show my name
                    </Typography>
                    <Typography variant="body2" sx={{ opacity: 0.8 }}>
                      Your name will be visible on leaderboards and rankings
                    </Typography>
                  </Box>
                  <Box
                    sx={{
                      p: 2,
                      border: "1px solid",
                      borderColor: "divider",
                      borderRadius: 2,
                      cursor: "pointer",
                      "&:hover": { borderColor: "primary.main" },
                    }}
                  >
                    <Typography variant="subtitle2" fontWeight={600}>
                      Anonymous
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Appear as &quot;Anonymous User&quot; in rankings and leaderboards
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>

            {/* Timezone Setting */}
            <Card variant="outlined" sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                  Timezone
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Set your local timezone for accurate scheduling
                </Typography>
                <TextField
                  select
                  size="small"
                  defaultValue="Africa/Casablanca"
                  sx={{ minWidth: 250 }}
                  SelectProps={{ native: true }}
                  disabled
                >
                  <option value="Africa/Casablanca">Africa/Casablanca (GMT+1)</option>
                  <option value="Europe/Paris">Europe/Paris (GMT+1)</option>
                  <option value="Europe/London">Europe/London (GMT)</option>
                  <option value="America/New_York">America/New_York (GMT-5)</option>
                </TextField>
              </CardContent>
            </Card>

            {/* Date Format Setting */}
            <Card variant="outlined" sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                  Date Format
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Choose how dates are displayed throughout the app
                </Typography>
                <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                  {[
                    { label: "DD/MM/YYYY", value: "dmy", default: true },
                    { label: "MM/DD/YYYY", value: "mdy" },
                    { label: "YYYY-MM-DD", value: "ymd" },
                  ].map((format) => (
                    <Button
                      key={format.value}
                      variant={format.default ? "contained" : "outlined"}
                      size="small"
                    >
                      {format.label}
                    </Button>
                  ))}
                </Box>
              </CardContent>
            </Card>

            {/* Auto-Save Setting */}
            <Card variant="outlined" sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                  Auto-Save
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Automatically save your progress and notes
                </Typography>
                <FormControlLabel
                  control={<Switch defaultChecked disabled />}
                  label="Enable auto-save"
                />
              </CardContent>
            </Card>

            {/* Accessibility */}
            <Card variant="outlined">
              <CardContent>
                <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                  Accessibility
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Adjust settings to improve accessibility
                </Typography>
                <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                  <FormControlLabel
                    control={<Switch disabled />}
                    label="Reduce motion"
                  />
                  <FormControlLabel
                    control={<Switch disabled />}
                    label="High contrast mode"
                  />
                  <FormControlLabel
                    control={<Switch defaultChecked disabled />}
                    label="Screen reader optimizations"
                  />
                </Box>
              </CardContent>
            </Card>
          </TabPanel>

          {/* Notifications Tab */}
          <TabPanel value={tabValue} index={2}>
            {isLoadingNotificationPrefs ? (
              <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
                <CircularProgress />
              </Box>
            ) : (
              <>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                  <Box>
                    <Typography variant="h6" fontWeight={600} gutterBottom>
                      Notification Preferences
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Control how and when you receive notifications
                    </Typography>
                  </Box>
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<Restore />}
                    onClick={async () => {
                      try {
                        await resetNotificationPrefs().unwrap();
                        setSuccess("Notification preferences reset to defaults");
                      } catch {
                        setError("Failed to reset notification preferences");
                      }
                    }}
                    disabled={isResettingNotificationPrefs}
                  >
                    Reset to Defaults
                  </Button>
                </Box>

                {/* Master Channel Switches */}
                <Card variant="outlined" sx={{ mb: 3 }}>
                  <CardContent>
                    <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                      Notification Channels
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      Enable or disable entire notification channels
                    </Typography>
                    <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={notificationPrefs?.emailEnabled ?? true}
                            onChange={(e) =>
                              updateNotificationPrefs({ emailEnabled: e.target.checked })
                            }
                            disabled={isUpdatingNotificationPrefs}
                          />
                        }
                        label="Email notifications"
                      />
                      <FormControlLabel
                        control={
                          <Switch
                            checked={notificationPrefs?.pushEnabled ?? true}
                            onChange={(e) =>
                              updateNotificationPrefs({ pushEnabled: e.target.checked })
                            }
                            disabled={isUpdatingNotificationPrefs}
                          />
                        }
                        label="Push notifications"
                      />
                      <FormControlLabel
                        control={
                          <Switch
                            checked={notificationPrefs?.inAppEnabled ?? true}
                            onChange={(e) =>
                              updateNotificationPrefs({ inAppEnabled: e.target.checked })
                            }
                            disabled={isUpdatingNotificationPrefs}
                          />
                        }
                        label="In-app notifications"
                      />
                    </Box>
                  </CardContent>
                </Card>

                {/* Category-specific Settings */}
                <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2 }}>
                  Notification Categories
                </Typography>

                {/* Security Notifications */}
                <Card variant="outlined" sx={{ mb: 2 }}>
                  <CardContent>
                    <Typography variant="subtitle2" fontWeight={600} gutterBottom color="error.main">
                      Security Alerts
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      Login alerts, password changes, and security events
                    </Typography>
                    <Box sx={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={notificationPrefs?.securityEmail ?? true}
                            onChange={(e) =>
                              updateNotificationPrefs({ securityEmail: e.target.checked })
                            }
                            disabled={isUpdatingNotificationPrefs || !notificationPrefs?.emailEnabled}
                          />
                        }
                        label="Email"
                      />
                      <FormControlLabel
                        control={
                          <Switch
                            checked={notificationPrefs?.securityPush ?? true}
                            onChange={(e) =>
                              updateNotificationPrefs({ securityPush: e.target.checked })
                            }
                            disabled={isUpdatingNotificationPrefs || !notificationPrefs?.pushEnabled}
                          />
                        }
                        label="Push"
                      />
                      <FormControlLabel
                        control={
                          <Switch
                            checked={notificationPrefs?.securityInApp ?? true}
                            onChange={(e) =>
                              updateNotificationPrefs({ securityInApp: e.target.checked })
                            }
                            disabled={isUpdatingNotificationPrefs || !notificationPrefs?.inAppEnabled}
                          />
                        }
                        label="In-App"
                      />
                    </Box>
                  </CardContent>
                </Card>

                {/* Achievements */}
                <Card variant="outlined" sx={{ mb: 2 }}>
                  <CardContent>
                    <Typography variant="subtitle2" fontWeight={600} gutterBottom color="success.main">
                      Achievements & Milestones
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      Course completions, streaks, and learning achievements
                    </Typography>
                    <Box sx={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={notificationPrefs?.achievementsEmail ?? true}
                            onChange={(e) =>
                              updateNotificationPrefs({ achievementsEmail: e.target.checked })
                            }
                            disabled={isUpdatingNotificationPrefs || !notificationPrefs?.emailEnabled}
                          />
                        }
                        label="Email"
                      />
                      <FormControlLabel
                        control={
                          <Switch
                            checked={notificationPrefs?.achievementsPush ?? true}
                            onChange={(e) =>
                              updateNotificationPrefs({ achievementsPush: e.target.checked })
                            }
                            disabled={isUpdatingNotificationPrefs || !notificationPrefs?.pushEnabled}
                          />
                        }
                        label="Push"
                      />
                      <FormControlLabel
                        control={
                          <Switch
                            checked={notificationPrefs?.achievementsInApp ?? true}
                            onChange={(e) =>
                              updateNotificationPrefs({ achievementsInApp: e.target.checked })
                            }
                            disabled={isUpdatingNotificationPrefs || !notificationPrefs?.inAppEnabled}
                          />
                        }
                        label="In-App"
                      />
                    </Box>
                  </CardContent>
                </Card>

                {/* Progress Updates */}
                <Card variant="outlined" sx={{ mb: 2 }}>
                  <CardContent>
                    <Typography variant="subtitle2" fontWeight={600} gutterBottom color="info.main">
                      Progress Updates
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      Weekly summaries and learning progress reports
                    </Typography>
                    <Box sx={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={notificationPrefs?.progressEmail ?? true}
                            onChange={(e) =>
                              updateNotificationPrefs({ progressEmail: e.target.checked })
                            }
                            disabled={isUpdatingNotificationPrefs || !notificationPrefs?.emailEnabled}
                          />
                        }
                        label="Email"
                      />
                      <FormControlLabel
                        control={
                          <Switch
                            checked={notificationPrefs?.progressPush ?? false}
                            onChange={(e) =>
                              updateNotificationPrefs({ progressPush: e.target.checked })
                            }
                            disabled={isUpdatingNotificationPrefs || !notificationPrefs?.pushEnabled}
                          />
                        }
                        label="Push"
                      />
                      <FormControlLabel
                        control={
                          <Switch
                            checked={notificationPrefs?.progressInApp ?? true}
                            onChange={(e) =>
                              updateNotificationPrefs({ progressInApp: e.target.checked })
                            }
                            disabled={isUpdatingNotificationPrefs || !notificationPrefs?.inAppEnabled}
                          />
                        }
                        label="In-App"
                      />
                    </Box>
                  </CardContent>
                </Card>

                {/* Reminders */}
                <Card variant="outlined" sx={{ mb: 2 }}>
                  <CardContent>
                    <Typography variant="subtitle2" fontWeight={600} gutterBottom color="warning.main">
                      Study Reminders
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      Exam reminders, study session alerts, and deadlines
                    </Typography>
                    <Box sx={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={notificationPrefs?.remindersEmail ?? true}
                            onChange={(e) =>
                              updateNotificationPrefs({ remindersEmail: e.target.checked })
                            }
                            disabled={isUpdatingNotificationPrefs || !notificationPrefs?.emailEnabled}
                          />
                        }
                        label="Email"
                      />
                      <FormControlLabel
                        control={
                          <Switch
                            checked={notificationPrefs?.remindersPush ?? true}
                            onChange={(e) =>
                              updateNotificationPrefs({ remindersPush: e.target.checked })
                            }
                            disabled={isUpdatingNotificationPrefs || !notificationPrefs?.pushEnabled}
                          />
                        }
                        label="Push"
                      />
                      <FormControlLabel
                        control={
                          <Switch
                            checked={notificationPrefs?.remindersInApp ?? true}
                            onChange={(e) =>
                              updateNotificationPrefs({ remindersInApp: e.target.checked })
                            }
                            disabled={isUpdatingNotificationPrefs || !notificationPrefs?.inAppEnabled}
                          />
                        }
                        label="In-App"
                      />
                    </Box>
                  </CardContent>
                </Card>

                {/* New Content */}
                <Card variant="outlined" sx={{ mb: 2 }}>
                  <CardContent>
                    <Typography variant="subtitle2" fontWeight={600} gutterBottom color="primary.main">
                      New Content
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      New courses, lessons, and learning materials
                    </Typography>
                    <Box sx={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={notificationPrefs?.contentEmail ?? true}
                            onChange={(e) =>
                              updateNotificationPrefs({ contentEmail: e.target.checked })
                            }
                            disabled={isUpdatingNotificationPrefs || !notificationPrefs?.emailEnabled}
                          />
                        }
                        label="Email"
                      />
                      <FormControlLabel
                        control={
                          <Switch
                            checked={notificationPrefs?.contentPush ?? false}
                            onChange={(e) =>
                              updateNotificationPrefs({ contentPush: e.target.checked })
                            }
                            disabled={isUpdatingNotificationPrefs || !notificationPrefs?.pushEnabled}
                          />
                        }
                        label="Push"
                      />
                      <FormControlLabel
                        control={
                          <Switch
                            checked={notificationPrefs?.contentInApp ?? true}
                            onChange={(e) =>
                              updateNotificationPrefs({ contentInApp: e.target.checked })
                            }
                            disabled={isUpdatingNotificationPrefs || !notificationPrefs?.inAppEnabled}
                          />
                        }
                        label="In-App"
                      />
                    </Box>
                  </CardContent>
                </Card>

                {/* Billing */}
                <Card variant="outlined" sx={{ mb: 2 }}>
                  <CardContent>
                    <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                      Billing & Subscription
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      Payment confirmations and subscription updates
                    </Typography>
                    <Box sx={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={notificationPrefs?.billingEmail ?? true}
                            onChange={(e) =>
                              updateNotificationPrefs({ billingEmail: e.target.checked })
                            }
                            disabled={isUpdatingNotificationPrefs || !notificationPrefs?.emailEnabled}
                          />
                        }
                        label="Email"
                      />
                      <FormControlLabel
                        control={
                          <Switch
                            checked={notificationPrefs?.billingPush ?? false}
                            onChange={(e) =>
                              updateNotificationPrefs({ billingPush: e.target.checked })
                            }
                            disabled={isUpdatingNotificationPrefs || !notificationPrefs?.pushEnabled}
                          />
                        }
                        label="Push"
                      />
                      <FormControlLabel
                        control={
                          <Switch
                            checked={notificationPrefs?.billingInApp ?? true}
                            onChange={(e) =>
                              updateNotificationPrefs({ billingInApp: e.target.checked })
                            }
                            disabled={isUpdatingNotificationPrefs || !notificationPrefs?.inAppEnabled}
                          />
                        }
                        label="In-App"
                      />
                    </Box>
                  </CardContent>
                </Card>

                {/* Marketing */}
                <Card variant="outlined" sx={{ mb: 3 }}>
                  <CardContent>
                    <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                      Marketing & Promotions
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      Special offers, tips, and platform updates
                    </Typography>
                    <Box sx={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={notificationPrefs?.marketingEmail ?? false}
                            onChange={(e) =>
                              updateNotificationPrefs({ marketingEmail: e.target.checked })
                            }
                            disabled={isUpdatingNotificationPrefs || !notificationPrefs?.emailEnabled}
                          />
                        }
                        label="Email"
                      />
                      <FormControlLabel
                        control={
                          <Switch
                            checked={notificationPrefs?.marketingPush ?? false}
                            onChange={(e) =>
                              updateNotificationPrefs({ marketingPush: e.target.checked })
                            }
                            disabled={isUpdatingNotificationPrefs || !notificationPrefs?.pushEnabled}
                          />
                        }
                        label="Push"
                      />
                      <FormControlLabel
                        control={
                          <Switch
                            checked={notificationPrefs?.marketingInApp ?? false}
                            onChange={(e) =>
                              updateNotificationPrefs({ marketingInApp: e.target.checked })
                            }
                            disabled={isUpdatingNotificationPrefs || !notificationPrefs?.inAppEnabled}
                          />
                        }
                        label="In-App"
                      />
                    </Box>
                  </CardContent>
                </Card>

                {/* Quiet Hours */}
                <Card variant="outlined" sx={{ mb: 3 }}>
                  <CardContent>
                    <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                      Quiet Hours
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      Pause non-urgent notifications during specific hours
                    </Typography>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={notificationPrefs?.quietHoursEnabled ?? false}
                          onChange={(e) =>
                            updateNotificationPrefs({ quietHoursEnabled: e.target.checked })
                          }
                          disabled={isUpdatingNotificationPrefs}
                        />
                      }
                      label="Enable quiet hours"
                    />
                    {notificationPrefs?.quietHoursEnabled && (
                      <Box sx={{ display: "flex", gap: 2, mt: 2, alignItems: "center" }}>
                        <TextField
                          label="Start time"
                          type="time"
                          size="small"
                          value={notificationPrefs?.quietHoursStart ?? "22:00"}
                          onChange={(e) =>
                            updateNotificationPrefs({ quietHoursStart: e.target.value })
                          }
                          disabled={isUpdatingNotificationPrefs}
                          InputLabelProps={{ shrink: true }}
                        />
                        <Typography variant="body2">to</Typography>
                        <TextField
                          label="End time"
                          type="time"
                          size="small"
                          value={notificationPrefs?.quietHoursEnd ?? "08:00"}
                          onChange={(e) =>
                            updateNotificationPrefs({ quietHoursEnd: e.target.value })
                          }
                          disabled={isUpdatingNotificationPrefs}
                          InputLabelProps={{ shrink: true }}
                        />
                      </Box>
                    )}
                  </CardContent>
                </Card>

                {/* Email Digest */}
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                      Email Digest
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      Receive a summary of your activity instead of individual emails
                    </Typography>
                    <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={notificationPrefs?.dailyDigestEnabled ?? false}
                            onChange={(e) =>
                              updateNotificationPrefs({ dailyDigestEnabled: e.target.checked })
                            }
                            disabled={isUpdatingNotificationPrefs || !notificationPrefs?.emailEnabled}
                          />
                        }
                        label="Daily digest"
                      />
                      <FormControlLabel
                        control={
                          <Switch
                            checked={notificationPrefs?.weeklyDigestEnabled ?? true}
                            onChange={(e) =>
                              updateNotificationPrefs({ weeklyDigestEnabled: e.target.checked })
                            }
                            disabled={isUpdatingNotificationPrefs || !notificationPrefs?.emailEnabled}
                          />
                        }
                        label="Weekly digest"
                      />
                    </Box>
                  </CardContent>
                </Card>
              </>
            )}
          </TabPanel>

          {/* Appearance Tab */}
          <TabPanel value={tabValue} index={3}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              Appearance
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Customize how the app looks
            </Typography>

            <FormControlLabel
              control={
                <Switch checked={mode === "dark"} onChange={toggleTheme} />
              }
              label={`Dark mode (currently ${mode})`}
            />
          </TabPanel>

          {/* Flashcards Tab */}
          <TabPanel value={tabValue} index={4}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              Flashcard Settings
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Customize your spaced repetition intervals. Set how long until a
              card reappears based on your response.
            </Typography>

            {isLoadingSettings ? (
              <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
                <CircularProgress />
              </Box>
            ) : (
              <>
                {/* Again Interval */}
                <Box sx={{ mb: 4 }}>
                  <Typography
                    variant="subtitle1"
                    fontWeight={600}
                    gutterBottom
                    sx={{ color: "error.main" }}
                  >
                    Again (Didn&apos;t know it)
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mb: 2 }}
                  >
                    Card will reappear after:{" "}
                    <strong>
                      {formatMinutes(localSettings.againIntervalMinutes)}
                    </strong>
                  </Typography>
                  <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                    {INTERVAL_PRESETS.slice(0, 5).map((preset) => (
                      <Button
                        key={preset.value}
                        variant={
                          localSettings.againIntervalMinutes === preset.value
                            ? "contained"
                            : "outlined"
                        }
                        color="error"
                        size="small"
                        onClick={() =>
                          setLocalSettings({
                            ...localSettings,
                            againIntervalMinutes: preset.value,
                          })
                        }
                      >
                        {preset.label}
                      </Button>
                    ))}
                  </Box>
                </Box>

                <Divider sx={{ my: 3 }} />

                {/* Hard Interval */}
                <Box sx={{ mb: 4 }}>
                  <Typography
                    variant="subtitle1"
                    fontWeight={600}
                    gutterBottom
                    sx={{ color: "warning.main" }}
                  >
                    Hard (Difficult recall)
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mb: 2 }}
                  >
                    Card will reappear after:{" "}
                    <strong>
                      {formatMinutes(localSettings.hardIntervalMinutes)}
                    </strong>
                  </Typography>
                  <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                    {INTERVAL_PRESETS.slice(2, 7).map((preset) => (
                      <Button
                        key={preset.value}
                        variant={
                          localSettings.hardIntervalMinutes === preset.value
                            ? "contained"
                            : "outlined"
                        }
                        color="warning"
                        size="small"
                        onClick={() =>
                          setLocalSettings({
                            ...localSettings,
                            hardIntervalMinutes: preset.value,
                          })
                        }
                      >
                        {preset.label}
                      </Button>
                    ))}
                  </Box>
                </Box>

                <Divider sx={{ my: 3 }} />

                {/* Got It Interval */}
                <Box sx={{ mb: 4 }}>
                  <Typography
                    variant="subtitle1"
                    fontWeight={600}
                    gutterBottom
                    sx={{ color: "success.main" }}
                  >
                    Got It! (Easy recall)
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mb: 2 }}
                  >
                    Card will reappear after:{" "}
                    <strong>
                      {formatMinutes(localSettings.gotItIntervalMinutes)}
                    </strong>
                  </Typography>
                  <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                    {INTERVAL_PRESETS.slice(4).map((preset) => (
                      <Button
                        key={preset.value}
                        variant={
                          localSettings.gotItIntervalMinutes === preset.value
                            ? "contained"
                            : "outlined"
                        }
                        color="success"
                        size="small"
                        onClick={() =>
                          setLocalSettings({
                            ...localSettings,
                            gotItIntervalMinutes: preset.value,
                          })
                        }
                      >
                        {preset.label}
                      </Button>
                    ))}
                  </Box>
                </Box>

                <Divider sx={{ my: 3 }} />

                {/* Advanced Settings */}
                <Box sx={{ mb: 4 }}>
                  <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                    Advanced Settings
                  </Typography>

                  <FormControlLabel
                    control={
                      <Switch
                        checked={localSettings.enableAdaptiveIntervals}
                        onChange={(e) =>
                          setLocalSettings({
                            ...localSettings,
                            enableAdaptiveIntervals: e.target.checked,
                          })
                        }
                      />
                    }
                    label="Enable adaptive intervals (increase spacing for well-known cards)"
                  />

                  <Box sx={{ mt: 2 }}>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mb: 1 }}
                    >
                      Mastery threshold:{" "}
                      <strong>
                        {localSettings.masteryThreshold} correct answers
                      </strong>
                    </Typography>
                    <Box sx={{ display: "flex", gap: 1 }}>
                      {[2, 3, 4, 5].map((threshold) => (
                        <Button
                          key={threshold}
                          variant={
                            localSettings.masteryThreshold === threshold
                              ? "contained"
                              : "outlined"
                          }
                          size="small"
                          onClick={() =>
                            setLocalSettings({
                              ...localSettings,
                              masteryThreshold: threshold,
                            })
                          }
                        >
                          {threshold}
                        </Button>
                      ))}
                    </Box>
                  </Box>

                  <Box sx={{ mt: 2 }}>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mb: 1 }}
                    >
                      Unmastered threshold:{" "}
                      <strong>
                        {localSettings.unmasteredThreshold} Again/Hard sessions
                      </strong>
                    </Typography>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ display: "block", mb: 1 }}
                    >
                      Decks will be marked as &quot;Unmastered&quot; after this
                      many sessions with Again or Hard responses
                    </Typography>
                    <Box sx={{ display: "flex", gap: 1 }}>
                      {[2, 3, 4, 5].map((threshold) => (
                        <Button
                          key={threshold}
                          variant={
                            localSettings.unmasteredThreshold === threshold
                              ? "contained"
                              : "outlined"
                          }
                          color="error"
                          size="small"
                          onClick={() =>
                            setLocalSettings({
                              ...localSettings,
                              unmasteredThreshold: threshold,
                            })
                          }
                        >
                          {threshold}
                        </Button>
                      ))}
                    </Box>
                  </Box>
                </Box>

                {/* Action Buttons */}
                <Box sx={{ display: "flex", gap: 2, mt: 4 }}>
                  <Button
                    variant="contained"
                    onClick={handleSaveFlashcardSettings}
                    disabled={isUpdatingSettings}
                  >
                    {isUpdatingSettings ? (
                      <CircularProgress size={20} />
                    ) : (
                      "Save Settings"
                    )}
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<Restore />}
                    onClick={handleResetFlashcardSettings}
                    disabled={isResettingSettings}
                  >
                    {isResettingSettings ? (
                      <CircularProgress size={20} />
                    ) : (
                      "Reset to Defaults"
                    )}
                  </Button>
                </Box>
              </>
            )}
          </TabPanel>

          {/* Account Tab - Danger Zone */}
          <TabPanel value={tabValue} index={5}>
            {/* Danger Zone Header */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 2,
                mb: 1,
              }}
            >
              <ErrorOutline sx={{ color: "error.main", fontSize: 32 }} />
              <Typography
                variant="h5"
                fontWeight={800}
                color="error.main"
                sx={{ textTransform: "uppercase", letterSpacing: 1 }}
              >
                Danger Zone
              </Typography>
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
              Irreversible and destructive actions for your account
            </Typography>

            {/* Danger Zone Container */}
            <Box
              sx={{
                border: "2px solid",
                borderColor: "error.main",
                borderRadius: 3,
                overflow: "hidden",
              }}
            >
              {/* Red header bar */}
              <Box
                sx={{
                  bgcolor: (theme) =>
                    theme.palette.mode === "dark"
                      ? "rgba(239, 68, 68, 0.15)"
                      : "rgba(239, 68, 68, 0.08)",
                  borderBottom: "1px solid",
                  borderColor: (theme) =>
                    theme.palette.mode === "dark"
                      ? "rgba(239, 68, 68, 0.3)"
                      : "rgba(239, 68, 68, 0.2)",
                  px: 3,
                  py: 2,
                }}
              >
                <Typography
                  variant="subtitle1"
                  fontWeight={700}
                  color="error.main"
                  sx={{ display: "flex", alignItems: "center", gap: 1 }}
                >
                  <RestartAlt />
                  Reinitialize Account
                </Typography>
              </Box>

              {/* Content */}
              <Box sx={{ p: 3 }}>
                <Typography variant="body1" sx={{ mb: 2 }}>
                  Reset your learning progress and start fresh. This will permanently delete:
                </Typography>

                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                    gap: 2,
                    mb: 3,
                  }}
                >
                  {/* Data to DELETE */}
                  <Box
                    sx={{
                      p: 2,
                      borderRadius: 2,
                      bgcolor: (theme) =>
                        theme.palette.mode === "dark"
                          ? "rgba(239, 68, 68, 0.1)"
                          : "rgba(239, 68, 68, 0.05)",
                      border: "1px solid",
                      borderColor: (theme) =>
                        theme.palette.mode === "dark"
                          ? "rgba(239, 68, 68, 0.3)"
                          : "rgba(239, 68, 68, 0.15)",
                    }}
                  >
                    <Typography
                      variant="caption"
                      fontWeight={700}
                      color="error.main"
                      sx={{ textTransform: "uppercase", letterSpacing: 0.5, display: "block", mb: 1.5 }}
                    >
                      Will be deleted
                    </Typography>
                    <Box component="ul" sx={{ m: 0, pl: 2.5, "& li": { mb: 0.5 } }}>
                      <li><Typography variant="body2" color="text.secondary">Q-Bank question history</Typography></li>
                      <li><Typography variant="body2" color="text.secondary">Exam submissions and results</Typography></li>
                      <li><Typography variant="body2" color="text.secondary">Lesson progress</Typography></li>
                      <li><Typography variant="body2" color="text.secondary">Learning streak</Typography></li>
                      <li><Typography variant="body2" color="text.secondary">Series progress</Typography></li>
                    </Box>
                  </Box>

                  {/* Data to PRESERVE */}
                  <Box
                    sx={{
                      p: 2,
                      borderRadius: 2,
                      bgcolor: (theme) =>
                        theme.palette.mode === "dark"
                          ? "rgba(34, 197, 94, 0.1)"
                          : "rgba(34, 197, 94, 0.05)",
                      border: "1px solid",
                      borderColor: (theme) =>
                        theme.palette.mode === "dark"
                          ? "rgba(34, 197, 94, 0.3)"
                          : "rgba(34, 197, 94, 0.15)",
                    }}
                  >
                    <Typography
                      variant="caption"
                      fontWeight={700}
                      color="success.main"
                      sx={{ textTransform: "uppercase", letterSpacing: 0.5, display: "block", mb: 1.5 }}
                    >
                      Will be preserved
                    </Typography>
                    <Box component="ul" sx={{ m: 0, pl: 2.5, "& li": { mb: 0.5 } }}>
                      <li><Typography variant="body2" color="text.secondary">Flashcards and decks</Typography></li>
                      <li><Typography variant="body2" color="text.secondary">Notes and highlights</Typography></li>
                      <li><Typography variant="body2" color="text.secondary">Your account and subscription</Typography></li>
                    </Box>
                  </Box>
                </Box>

                <Alert
                  severity="error"
                  icon={<Warning />}
                  sx={{
                    mb: 3,
                    "& .MuiAlert-message": { fontWeight: 500 },
                  }}
                >
                  <strong>Warning:</strong> This action cannot be undone. You will be logged out after the reset completes.
                </Alert>

                <Button
                  variant="contained"
                  color="error"
                  size="large"
                  startIcon={<RestartAlt />}
                  onClick={() => setResetDialogOpen(true)}
                  sx={{
                    fontWeight: 700,
                    px: 4,
                    py: 1.5,
                    borderRadius: 2,
                    textTransform: "none",
                    fontSize: "1rem",
                  }}
                >
                  Reset My Progress
                </Button>
              </Box>
            </Box>
          </TabPanel>
        </CardContent>
      </Card>

      {/* MFA Setup Dialog */}
      <Dialog
        open={mfaDialogOpen}
        onClose={() => setMfaDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Set Up Two-Factor Authentication</DialogTitle>
        <DialogContent>
          <Box sx={{ textAlign: "center", py: 2 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Scan this QR code with your authenticator app (Google
              Authenticator, Authy, etc.)
            </Typography>

            {mfaQrCodeUrl && (
              <Box sx={{ display: "flex", justifyContent: "center", mb: 2 }}>
                <Box
                  sx={{
                    p: 2,
                    bgcolor: "white",
                    borderRadius: 2,
                    display: "inline-block",
                  }}
                >
                  <img
                    src={mfaQrCodeUrl}
                    alt="2FA QR Code"
                    style={{ width: 200, height: 200 }}
                  />
                </Box>
              </Box>
            )}

            {mfaSecret && (
              <Box sx={{ mb: 3 }}>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Or enter this code manually:
                </Typography>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 1,
                    p: 1,
                    bgcolor: "background.default",
                    borderRadius: 1,
                  }}
                >
                  <Typography
                    variant="body2"
                    fontFamily="monospace"
                    sx={{ letterSpacing: 1 }}
                  >
                    {mfaSecret}
                  </Typography>
                  <IconButton
                    size="small"
                    onClick={() => navigator.clipboard.writeText(mfaSecret)}
                  >
                    <ContentCopy fontSize="small" />
                  </IconButton>
                </Box>
              </Box>
            )}

            <TextField
              label="Verification Code"
              value={mfaVerifyCode}
              onChange={(e) => setMfaVerifyCode(e.target.value.replace(/\D/g, ""))}
              placeholder="000000"
              inputProps={{
                maxLength: 6,
                style: { textAlign: "center", letterSpacing: 8 },
              }}
              fullWidth
              sx={{ maxWidth: 200 }}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setMfaDialogOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleVerifyMfa}
            disabled={isEnabling2FA || mfaVerifyCode.length !== 6}
          >
            {isEnabling2FA ? <CircularProgress size={20} /> : "Verify & Enable"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* MFA Disable Dialog */}
      <Dialog
        open={mfaDisableDialogOpen}
        onClose={() => setMfaDisableDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Disable Two-Factor Authentication</DialogTitle>
        <DialogContent>
          <Box sx={{ py: 2 }}>
            <Alert severity="warning" sx={{ mb: 3 }}>
              Disabling 2FA will make your account less secure. Are you sure?
            </Alert>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Enter your authenticator code to confirm:
            </Typography>
            <TextField
              label="Verification Code"
              value={mfaDisableCode}
              onChange={(e) => setMfaDisableCode(e.target.value.replace(/\D/g, ""))}
              placeholder="000000"
              inputProps={{
                maxLength: 6,
                style: { textAlign: "center", letterSpacing: 8 },
              }}
              fullWidth
              sx={{ maxWidth: 200 }}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setMfaDisableDialogOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            color="error"
            onClick={confirmDisableMfa}
            disabled={isDisabling2FA || mfaDisableCode.length !== 6}
          >
            {isDisabling2FA ? <CircularProgress size={20} /> : "Disable 2FA"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Account Reset Warning Dialog */}
      <AccountResetWarningDialog
        open={resetDialogOpen}
        onClose={() => setResetDialogOpen(false)}
        onConfirm={handleResetAccount}
        userEmail={userEmail || ""}
        isResetting={isResettingAccount}
      />
    </Box>
  );
}
