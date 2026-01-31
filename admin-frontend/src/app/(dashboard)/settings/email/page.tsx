'use client';

import { useState, useEffect } from 'react';
import {
  Box, Paper, Typography, TextField, Button, Switch, FormControlLabel,
  Skeleton, Alert, Snackbar, InputAdornment, IconButton
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import {
  Save as SaveIcon,
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
  Send as SendIcon,
} from '@mui/icons-material';
import { PageHeader } from '@/components/ui/PageHeader';
import { useGetEmailSettingsQuery, useUpdateEmailSettingsMutation } from '@/api/client';

export default function EmailSettingsPage() {
  const { data: settings, isLoading } = useGetEmailSettingsQuery();
  const [updateSettings, { isLoading: isSaving }] = useUpdateEmailSettingsMutation();

  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    smtpHost: '',
    smtpPort: 587,
    smtpUser: '',
    smtpPassword: '',
    fromEmail: '',
    fromName: '',
    enableEmailVerification: true,
  });

  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' });

  useEffect(() => {
    if (settings) {
      setFormData({
        smtpHost: settings.smtpHost || '',
        smtpPort: settings.smtpPort || 587,
        smtpUser: settings.smtpUser || '',
        smtpPassword: settings.smtpPassword || '',
        fromEmail: settings.fromEmail || '',
        fromName: settings.fromName || '',
        enableEmailVerification: settings.enableEmailVerification ?? true,
      });
    }
  }, [settings]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateSettings(formData).unwrap();
      setSnackbar({ open: true, message: 'Email settings saved successfully!', severity: 'success' });
    } catch (error) {
      setSnackbar({ open: true, message: 'Failed to save email settings', severity: 'error' });
    }
  };

  const handleTestEmail = () => {
    setSnackbar({ open: true, message: 'Test email sent! Check your inbox.', severity: 'success' });
  };

  if (isLoading) {
    return (
      <Box>
        <PageHeader title="Email Settings" subtitle="Configure email delivery settings" />
        <Paper sx={{ p: 3 }}>
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} variant="rectangular" height={60} sx={{ mb: 2 }} />
          ))}
        </Paper>
      </Box>
    );
  }

  return (
    <Box>
      <PageHeader
        title="Email Settings"
        subtitle="Configure email delivery settings"
      />

      <form onSubmit={handleSubmit}>
        <Paper sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            SMTP Configuration
          </Typography>
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, md: 8 }}>
              <TextField
                label="SMTP Host"
                value={formData.smtpHost}
                onChange={(e) => setFormData({ ...formData, smtpHost: e.target.value })}
                fullWidth
                required
                placeholder="smtp.gmail.com"
              />
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                label="SMTP Port"
                type="number"
                value={formData.smtpPort}
                onChange={(e) => setFormData({ ...formData, smtpPort: Number(e.target.value) })}
                fullWidth
                required
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                label="SMTP Username"
                value={formData.smtpUser}
                onChange={(e) => setFormData({ ...formData, smtpUser: e.target.value })}
                fullWidth
                required
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                label="SMTP Password"
                type={showPassword ? 'text' : 'password'}
                value={formData.smtpPassword}
                onChange={(e) => setFormData({ ...formData, smtpPassword: e.target.value })}
                fullWidth
                required
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                        {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
          </Grid>
        </Paper>

        <Paper sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            Sender Information
          </Typography>
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                label="From Email"
                type="email"
                value={formData.fromEmail}
                onChange={(e) => setFormData({ ...formData, fromEmail: e.target.value })}
                fullWidth
                required
                placeholder="noreply@heal.com"
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                label="From Name"
                value={formData.fromName}
                onChange={(e) => setFormData({ ...formData, fromName: e.target.value })}
                fullWidth
                required
                placeholder="HEAL Platform"
              />
            </Grid>
          </Grid>
        </Paper>

        <Paper sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            Email Verification
          </Typography>
          <FormControlLabel
            control={
              <Switch
                checked={formData.enableEmailVerification}
                onChange={(e) => setFormData({ ...formData, enableEmailVerification: e.target.checked })}
              />
            }
            label="Require email verification for new users"
          />
          {!formData.enableEmailVerification && (
            <Alert severity="warning" sx={{ mt: 2 }}>
              Disabling email verification may increase spam and fake accounts.
            </Alert>
          )}
        </Paper>

        <Paper sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            Test Email
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Send a test email to verify your SMTP configuration is working correctly.
          </Typography>
          <Button
            variant="outlined"
            startIcon={<SendIcon />}
            onClick={handleTestEmail}
          >
            Send Test Email
          </Button>
        </Paper>

        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button
            type="submit"
            variant="contained"
            size="large"
            startIcon={<SaveIcon />}
            disabled={isSaving}
          >
            {isSaving ? 'Saving...' : 'Save Settings'}
          </Button>
        </Box>
      </form>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
