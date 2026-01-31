"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  Box,
  Typography,
  TextField,
  Button,
  Avatar,
  Chip,
  CircularProgress,
  Autocomplete,
  MenuItem,
  useTheme,
  IconButton,
  Tooltip,
} from "@mui/material";
import {
  Person,
  Save,
  Google,
  GitHub,
  Email,
  PhotoCamera,
  Close,
  School,
  AccountCircle,
  Link as LinkIcon,
  CalendarToday,
  Verified,
  Schedule,
} from "@mui/icons-material";
import { motion, AnimatePresence } from "framer-motion";

import { useAppSelector, useAppDispatch } from "@/store/hooks";
import { useUser } from "@/contexts/UserContext";
import { updateUser as updateUserState } from "@/store/slices/authSlice";
import {
  useGetMeWithProfileQuery,
  useGetAccountInfoQuery,
  useUpdateStudentProfileMutation,
} from "@/api/profileApi";
import { useUploadAvatarMutation } from "@/api/usersApi";
import {
  FACULTIES,
  STATUS_OPTIONS,
  PROMOTION_OPTIONS,
  SPECIALTY_OPTIONS,
  PROVIDER_CONFIG,
} from "@/constants/profile-options";
import {
  GlassCard,
  ProfileSkeleton,
  useSuccessToast,
} from "@/components/profile";

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
} as const;

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring" as const,
      stiffness: 300,
      damping: 25,
    },
  },
};

// Helper to format date
function formatDate(dateString: string | null | undefined): string {
  if (!dateString) return "N/A";
  return new Date(dateString).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function ProfilePage() {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const dispatch = useAppDispatch();
  const reduxUser = useAppSelector((state) => state.auth.user);
  const { userId } = useUser();
  const { showToast, ToastComponent } = useSuccessToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // API Queries
  const { data: user, isLoading: isLoadingUser } = useGetMeWithProfileQuery();
  const { data: accountInfo, isLoading: isLoadingAccountInfo } =
    useGetAccountInfoQuery();
  const [updateProfile, { isLoading: isUpdating }] =
    useUpdateStudentProfileMutation();
  const [uploadAvatar, { isLoading: isUploadingAvatar }] =
    useUploadAvatarMutation();

  // Form state
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    faculty: "",
    studentStatus: "",
    promotion: "",
    specialty: "",
  });

  const [initialFormData, setInitialFormData] = useState(formData);

  // Initialize form data from user
  useEffect(() => {
    const userData = user || reduxUser;
    if (userData) {
      const data = {
        firstName: userData.firstName || "",
        lastName: userData.lastName || "",
        faculty: userData.student?.faculty || "",
        studentStatus: userData.student?.studentStatus || "",
        promotion: userData.student?.promotion || "",
        specialty: userData.student?.specialty || "",
      };
      setFormData(data);
      setInitialFormData(data);
    }
  }, [user, reduxUser]);

  // Check for changes
  const hasChanges = useMemo(() => {
    return JSON.stringify(formData) !== JSON.stringify(initialFormData);
  }, [formData, initialFormData]);

  // Handlers
  const handleCancel = () => {
    setFormData(initialFormData);
  };

  const handleSave = async () => {
    if (!userId) return;

    try {
      await updateProfile({
        firstName: formData.firstName || undefined,
        lastName: formData.lastName || undefined,
        faculty: formData.faculty || undefined,
        studentStatus: formData.studentStatus || undefined,
        promotion: formData.promotion || undefined,
        specialty: formData.specialty || undefined,
      }).unwrap();

      // Update Redux store
      dispatch(
        updateUserState({
          firstName: formData.firstName,
          lastName: formData.lastName,
        })
      );

      setInitialFormData(formData);
      showToast("Profil mis à jour avec succès");
    } catch (error) {
      console.error("Failed to update profile:", error);
    }
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file || !userId) return;

    try {
      await uploadAvatar({ userId, file }).unwrap();
      showToast("Photo de profil mise à jour");
    } catch (error) {
      console.error("Failed to upload avatar:", error);
    }
  };

  const getProviderIcon = (provider: string) => {
    const config = PROVIDER_CONFIG[provider] || PROVIDER_CONFIG.email;
    switch (provider.toLowerCase()) {
      case "google":
        return <Google sx={{ color: config.color }} />;
      case "github":
        return <GitHub sx={{ color: isDark ? "#fff" : config.color }} />;
      default:
        return <Email sx={{ color: config.color }} />;
    }
  };

  // Loading state
  if (isLoadingUser) {
    return (
      <Box sx={{ p: { xs: 2, md: 4 } }}>
        <ProfileSkeleton />
      </Box>
    );
  }

  const userData = user || reduxUser;
  const userInitials = userData
    ? `${userData.firstName?.charAt(0) || ""}${userData.lastName?.charAt(0) || ""}`.toUpperCase() ||
      userData.email?.charAt(0).toUpperCase()
    : "U";

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 1200, mx: "auto" }}>
      <ToastComponent />

      {/* Page Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
      >
        <Box sx={{ mb: 4 }}>
          <Typography
            variant="h4"
            fontWeight={700}
            sx={{
              background: isDark
                ? "linear-gradient(135deg, #2DD4BF, #34D399)"
                : "linear-gradient(135deg, #0F9D7A, #059669)",
              backgroundClip: "text",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            Mon Profil
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mt: 0.5 }}>
            Gérez vos informations personnelles et académiques
          </Typography>
        </Box>
      </motion.div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Personal Information Card */}
        <GlassCard
          title="Informations Personnelles"
          icon={<AccountCircle />}
          delay={0}
        >
          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              gap: 4,
              alignItems: { xs: "center", sm: "flex-start" },
            }}
          >
            {/* Avatar Section */}
            <Box sx={{ textAlign: "center" }}>
              <motion.div whileHover={{ scale: 1.02 }}>
                <Box
                  sx={{
                    position: "relative",
                    cursor: "pointer",
                    "&:hover .avatar-overlay": {
                      opacity: 1,
                    },
                    "&:hover": {
                      "& .avatar-glow": {
                        opacity: 1,
                      },
                    },
                  }}
                  onClick={handleAvatarClick}
                >
                  {/* Glow effect */}
                  <Box
                    className="avatar-glow"
                    sx={{
                      position: "absolute",
                      inset: -8,
                      borderRadius: "50%",
                      background: isDark
                        ? "radial-gradient(circle, rgba(45, 212, 191, 0.4), transparent 70%)"
                        : "radial-gradient(circle, rgba(15, 157, 122, 0.3), transparent 70%)",
                      opacity: 0,
                      transition: "opacity 0.3s ease",
                      filter: "blur(8px)",
                    }}
                  />

                  <Avatar
                    src={userData?.profilePictureUrl || undefined}
                    sx={{
                      width: 140,
                      height: 140,
                      fontSize: 48,
                      bgcolor: "primary.main",
                      border: "4px solid",
                      borderColor: isDark
                        ? "rgba(45, 212, 191, 0.3)"
                        : "rgba(15, 157, 122, 0.2)",
                      boxShadow: isDark
                        ? "0 8px 32px rgba(0, 0, 0, 0.4)"
                        : "0 8px 32px rgba(0, 0, 0, 0.1)",
                      transition: "all 0.3s ease",
                    }}
                  >
                    {userInitials || <Person sx={{ fontSize: 48 }} />}
                  </Avatar>

                  {/* Hover Overlay */}
                  <Box
                    className="avatar-overlay"
                    sx={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      bgcolor: "rgba(0, 0, 0, 0.5)",
                      borderRadius: "50%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      opacity: 0,
                      transition: "opacity 0.2s ease-in-out",
                      color: "white",
                    }}
                  >
                    {isUploadingAvatar ? (
                      <CircularProgress size={24} color="inherit" />
                    ) : (
                      <PhotoCamera />
                    )}
                  </Box>

                  <input
                    type="file"
                    ref={fileInputRef}
                    hidden
                    accept="image/*"
                    onChange={handleFileChange}
                  />
                </Box>
              </motion.div>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 2, fontWeight: 500 }}
              >
                Cliquez pour modifier
              </Typography>
            </Box>

            {/* Form Fields */}
            <Box sx={{ flex: 1, width: "100%" }}>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "flex-end",
                  mb: 2,
                }}
              >
                <AnimatePresence>
                  {hasChanges && (
                    <motion.div
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ type: "spring", stiffness: 400 }}
                    >
                      <Box sx={{ display: "flex", gap: 1 }}>
                        <Button
                          size="small"
                          startIcon={<Close />}
                          onClick={handleCancel}
                          disabled={isUpdating}
                          sx={{ color: "text.secondary" }}
                        >
                          Annuler
                        </Button>
                        <Button
                          variant="contained"
                          size="small"
                          startIcon={
                            isUpdating ? (
                              <CircularProgress size={16} color="inherit" />
                            ) : (
                              <Save />
                            )
                          }
                          onClick={handleSave}
                          disabled={isUpdating}
                          sx={{
                            background: isDark
                              ? "linear-gradient(135deg, #2DD4BF, #34D399)"
                              : "linear-gradient(135deg, #0F9D7A, #059669)",
                            "&:hover": {
                              background: isDark
                                ? "linear-gradient(135deg, #34D399, #2DD4BF)"
                                : "linear-gradient(135deg, #059669, #0F9D7A)",
                            },
                          }}
                        >
                          {isUpdating ? "Enregistrement..." : "Enregistrer"}
                        </Button>
                      </Box>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Box>

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                  gap: 2,
                }}
              >
                <TextField
                  label="Prénom"
                  variant="outlined"
                  value={formData.firstName}
                  onChange={(e) =>
                    setFormData({ ...formData, firstName: e.target.value })
                  }
                  fullWidth
                />
                <TextField
                  label="Nom"
                  variant="outlined"
                  value={formData.lastName}
                  onChange={(e) =>
                    setFormData({ ...formData, lastName: e.target.value })
                  }
                  fullWidth
                />
                <TextField
                  label="Email"
                  value={userData?.email || ""}
                  disabled
                  fullWidth
                  helperText="L'email ne peut pas être modifié"
                  sx={{ gridColumn: { xs: "1", sm: "1 / -1" } }}
                />
                <TextField
                  select
                  label="Faculté"
                  value={formData.faculty}
                  disabled
                  fullWidth
                  helperText="La faculté ne peut pas être modifiée"
                  sx={{ gridColumn: { xs: "1", sm: "1 / -1" } }}
                >
                  <MenuItem value="">
                    <em>Sélectionner une faculté</em>
                  </MenuItem>
                  {FACULTIES.map((faculty) => (
                    <MenuItem key={faculty.value} value={faculty.value}>
                      {faculty.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Box>
            </Box>
          </Box>
        </GlassCard>

        {/* Academic Information Card */}
        <Box sx={{ mt: 3 }}>
          <GlassCard
            title="Informations Académiques"
            subtitle="Vos informations de formation médicale"
            icon={<School />}
            delay={1}
          >
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                gap: 2,
              }}
            >
              <TextField
                select
                label="Statut"
                value={formData.studentStatus}
                onChange={(e) =>
                  setFormData({ ...formData, studentStatus: e.target.value })
                }
                fullWidth
              >
                <MenuItem value="">
                  <em>Sélectionner un statut</em>
                </MenuItem>
                {STATUS_OPTIONS.map((status) => (
                  <MenuItem key={status.value} value={status.value}>
                    {status.label}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                select
                label="Promotion"
                value={formData.promotion}
                onChange={(e) =>
                  setFormData({ ...formData, promotion: e.target.value })
                }
                fullWidth
              >
                <MenuItem value="">
                  <em>Sélectionner une promotion</em>
                </MenuItem>
                {PROMOTION_OPTIONS.map((promo) => (
                  <MenuItem key={promo.value} value={promo.value}>
                    {promo.label}
                  </MenuItem>
                ))}
              </TextField>

              <Autocomplete
                options={SPECIALTY_OPTIONS}
                groupBy={(option) => option.category}
                getOptionLabel={(option) => option.label}
                value={
                  SPECIALTY_OPTIONS.find(
                    (opt) => opt.value === formData.specialty
                  ) || null
                }
                onChange={(_, newValue) =>
                  setFormData({
                    ...formData,
                    specialty: newValue?.value || "",
                  })
                }
                renderInput={(params) => (
                  <TextField {...params} label="Spécialité" />
                )}
                fullWidth
              />
            </Box>
          </GlassCard>
        </Box>

        {/* Two-column layout for Connected Accounts and Account Info */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
            gap: 3,
            mt: 3,
          }}
        >
          {/* Connected Accounts */}
          <GlassCard
            title="Comptes Connectés"
            subtitle="Vos comptes liés"
            icon={<LinkIcon />}
            delay={2}
          >
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              {/* Email account always shown */}
              <motion.div variants={itemVariants} whileHover={{ y: -2 }}>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 2,
                    p: 2,
                    borderRadius: 2,
                    bgcolor: isDark
                      ? "rgba(45, 212, 191, 0.08)"
                      : "rgba(15, 157, 122, 0.05)",
                    border: "1px solid",
                    borderColor: isDark
                      ? "rgba(45, 212, 191, 0.15)"
                      : "rgba(15, 157, 122, 0.1)",
                    transition: "all 0.2s ease",
                    "&:hover": {
                      borderColor: isDark
                        ? "rgba(45, 212, 191, 0.3)"
                        : "rgba(15, 157, 122, 0.2)",
                    },
                  }}
                >
                  {getProviderIcon("email")}
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography variant="body1" fontWeight={500}>
                      Email
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      noWrap
                    >
                      {userData?.email || "Non connecté"}
                    </Typography>
                  </Box>
                  <Chip
                    label="Connecté"
                    size="small"
                    sx={{
                      bgcolor: isDark
                        ? "rgba(45, 212, 191, 0.2)"
                        : "rgba(15, 157, 122, 0.15)",
                      color: "primary.main",
                      fontWeight: 500,
                    }}
                  />
                </Box>
              </motion.div>

              {/* Connected social accounts from API */}
              {accountInfo?.connectedAccounts
                ?.filter((acc) => acc.provider !== "email")
                .map((account, index) => (
                  <motion.div
                    key={account.provider}
                    variants={itemVariants}
                    whileHover={{ y: -2 }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 2,
                        p: 2,
                        borderRadius: 2,
                        bgcolor: isDark
                          ? "rgba(45, 212, 191, 0.08)"
                          : "rgba(15, 157, 122, 0.05)",
                        border: "1px solid",
                        borderColor: isDark
                          ? "rgba(45, 212, 191, 0.15)"
                          : "rgba(15, 157, 122, 0.1)",
                        transition: "all 0.2s ease",
                        "&:hover": {
                          borderColor: isDark
                            ? "rgba(45, 212, 191, 0.3)"
                            : "rgba(15, 157, 122, 0.2)",
                        },
                      }}
                    >
                      {getProviderIcon(account.provider)}
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography variant="body1" fontWeight={500}>
                          {PROVIDER_CONFIG[account.provider]?.name ||
                            account.provider}
                        </Typography>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          noWrap
                        >
                          {account.email || "Connecté"}
                        </Typography>
                      </Box>
                      <Chip
                        label="Connecté"
                        size="small"
                        sx={{
                          bgcolor: isDark
                            ? "rgba(45, 212, 191, 0.2)"
                            : "rgba(15, 157, 122, 0.15)",
                          color: "primary.main",
                          fontWeight: 500,
                        }}
                      />
                    </Box>
                  </motion.div>
                ))}
            </Box>
          </GlassCard>

          {/* Account Information */}
          <GlassCard
            title="Informations du Compte"
            subtitle="Détails de votre compte"
            icon={<CalendarToday />}
            delay={3}
          >
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
              <motion.div variants={itemVariants} whileHover={{ y: -2 }}>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 2,
                    p: 2,
                    borderRadius: 2,
                    bgcolor: isDark
                      ? "rgba(45, 212, 191, 0.08)"
                      : "rgba(15, 157, 122, 0.05)",
                    border: "1px solid",
                    borderColor: isDark
                      ? "rgba(45, 212, 191, 0.15)"
                      : "rgba(15, 157, 122, 0.1)",
                  }}
                >
                  <CalendarToday
                    sx={{ color: "primary.main", fontSize: 20 }}
                  />
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Compte créé le
                    </Typography>
                    <Typography variant="body1" fontWeight={500}>
                      {formatDate(accountInfo?.createdAt || userData?.createdAt)}
                    </Typography>
                  </Box>
                </Box>
              </motion.div>

              <motion.div variants={itemVariants} whileHover={{ y: -2 }}>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 2,
                    p: 2,
                    borderRadius: 2,
                    bgcolor: isDark
                      ? "rgba(45, 212, 191, 0.08)"
                      : "rgba(15, 157, 122, 0.05)",
                    border: "1px solid",
                    borderColor: isDark
                      ? "rgba(45, 212, 191, 0.15)"
                      : "rgba(15, 157, 122, 0.1)",
                  }}
                >
                  <Schedule sx={{ color: "primary.main", fontSize: 20 }} />
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Dernière connexion
                    </Typography>
                    <Typography variant="body1" fontWeight={500}>
                      {formatDate(accountInfo?.lastLoginAt || userData?.lastLoginAt)}
                    </Typography>
                  </Box>
                </Box>
              </motion.div>

              <motion.div variants={itemVariants} whileHover={{ y: -2 }}>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 2,
                    p: 2,
                    borderRadius: 2,
                    bgcolor: isDark
                      ? "rgba(45, 212, 191, 0.08)"
                      : "rgba(15, 157, 122, 0.05)",
                    border: "1px solid",
                    borderColor: isDark
                      ? "rgba(45, 212, 191, 0.15)"
                      : "rgba(15, 157, 122, 0.1)",
                  }}
                >
                  <Verified sx={{ color: "primary.main", fontSize: 20 }} />
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="body2" color="text.secondary">
                      Email vérifié
                    </Typography>
                    <Typography variant="body1" fontWeight={500}>
                      {accountInfo?.emailVerified ? "Oui" : "Non"}
                    </Typography>
                  </Box>
                  <Chip
                    label={accountInfo?.emailVerified ? "Vérifié" : "Non vérifié"}
                    size="small"
                    sx={{
                      bgcolor: accountInfo?.emailVerified
                        ? isDark
                          ? "rgba(45, 212, 191, 0.2)"
                          : "rgba(15, 157, 122, 0.15)"
                        : isDark
                          ? "rgba(239, 68, 68, 0.2)"
                          : "rgba(239, 68, 68, 0.1)",
                      color: accountInfo?.emailVerified
                        ? "primary.main"
                        : "error.main",
                      fontWeight: 500,
                    }}
                  />
                </Box>
              </motion.div>
            </Box>
          </GlassCard>
        </Box>
      </motion.div>
    </Box>
  );
}
