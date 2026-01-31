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
} from '@mui/icons-material';
import { PageHeader } from '@/components/ui/PageHeader';
import { useGetPaymentSettingsQuery, useUpdatePaymentSettingsMutation } from '@/api/client';

export default function PaymentSettingsPage() {
  const { data: settings, isLoading } = useGetPaymentSettingsQuery();
  const [updateSettings, { isLoading: isSaving }] = useUpdatePaymentSettingsMutation();

  const [showStripeSecret, setShowStripeSecret] = useState(false);
  const [showChargilySecret, setShowChargilySecret] = useState(false);

  const [formData, setFormData] = useState({
    stripeEnabled: false,
    stripePublicKey: '',
    stripeSecretKey: '',
    chargilyEnabled: false,
    chargilyApiKey: '',
    chargilyApiSecret: '',
    defaultCurrency: 'TND',
  });

  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' });

  useEffect(() => {
    if (settings) {
      setFormData({
        stripeEnabled: settings.stripeEnabled ?? false,
        stripePublicKey: settings.stripePublicKey || '',
        stripeSecretKey: settings.stripeSecretKey || '',
        chargilyEnabled: settings.chargilyEnabled ?? false,
        chargilyApiKey: settings.chargilyApiKey || '',
        chargilyApiSecret: settings.chargilyApiSecret || '',
        defaultCurrency: settings.defaultCurrency || 'TND',
      });
    }
  }, [settings]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateSettings(formData).unwrap();
      setSnackbar({ open: true, message: 'Payment settings saved successfully!', severity: 'success' });
    } catch (error) {
      setSnackbar({ open: true, message: 'Failed to save payment settings', severity: 'error' });
    }
  };

  if (isLoading) {
    return (
      <Box>
        <PageHeader title="Payment Settings" subtitle="Configure payment gateway settings" />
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
        title="Payment Settings"
        subtitle="Configure payment gateway settings"
      />

      <form onSubmit={handleSubmit}>
        <Paper sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            General Settings
          </Typography>
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                select
                label="Default Currency"
                value={formData.defaultCurrency}
                onChange={(e) => setFormData({ ...formData, defaultCurrency: e.target.value })}
                fullWidth
                SelectProps={{ native: true }}
              >
                <option value="TND">Tunisian Dinar (TND)</option>
                <option value="USD">US Dollar (USD)</option>
                <option value="EUR">Euro (EUR)</option>
              </TextField>
            </Grid>
          </Grid>
        </Paper>

        <Paper sx={{ p: 3, mb: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6">
              Chargily (Algeria)
            </Typography>
            <FormControlLabel
              control={
                <Switch
                  checked={formData.chargilyEnabled}
                  onChange={(e) => setFormData({ ...formData, chargilyEnabled: e.target.checked })}
                />
              }
              label="Enabled"
            />
          </Box>
          {formData.chargilyEnabled && (
            <Grid container spacing={3}>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  label="Chargily API Key"
                  value={formData.chargilyApiKey}
                  onChange={(e) => setFormData({ ...formData, chargilyApiKey: e.target.value })}
                  fullWidth
                  required={formData.chargilyEnabled}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  label="Chargily API Secret"
                  type={showChargilySecret ? 'text' : 'password'}
                  value={formData.chargilyApiSecret}
                  onChange={(e) => setFormData({ ...formData, chargilyApiSecret: e.target.value })}
                  fullWidth
                  required={formData.chargilyEnabled}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={() => setShowChargilySecret(!showChargilySecret)} edge="end">
                          {showChargilySecret ? <VisibilityOffIcon /> : <VisibilityIcon />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <Alert severity="info">
                  Chargily is recommended for accepting payments in Algeria. Get your API keys from{' '}
                  <a href="https://chargily.com" target="_blank" rel="noopener noreferrer">chargily.com</a>
                </Alert>
              </Grid>
            </Grid>
          )}
        </Paper>

        <Paper sx={{ p: 3, mb: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6">
              Stripe (International)
            </Typography>
            <FormControlLabel
              control={
                <Switch
                  checked={formData.stripeEnabled}
                  onChange={(e) => setFormData({ ...formData, stripeEnabled: e.target.checked })}
                />
              }
              label="Enabled"
            />
          </Box>
          {formData.stripeEnabled && (
            <Grid container spacing={3}>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  label="Stripe Public Key"
                  value={formData.stripePublicKey}
                  onChange={(e) => setFormData({ ...formData, stripePublicKey: e.target.value })}
                  fullWidth
                  required={formData.stripeEnabled}
                  placeholder="pk_test_..."
                />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  label="Stripe Secret Key"
                  type={showStripeSecret ? 'text' : 'password'}
                  value={formData.stripeSecretKey}
                  onChange={(e) => setFormData({ ...formData, stripeSecretKey: e.target.value })}
                  fullWidth
                  required={formData.stripeEnabled}
                  placeholder="sk_test_..."
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={() => setShowStripeSecret(!showStripeSecret)} edge="end">
                          {showStripeSecret ? <VisibilityOffIcon /> : <VisibilityIcon />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <Alert severity="info">
                  Stripe is recommended for accepting international payments. Get your API keys from{' '}
                  <a href="https://dashboard.stripe.com/apikeys" target="_blank" rel="noopener noreferrer">stripe.com/dashboard</a>
                </Alert>
              </Grid>
            </Grid>
          )}
        </Paper>

        {!formData.stripeEnabled && !formData.chargilyEnabled && (
          <Alert severity="warning" sx={{ mb: 3 }}>
            No payment gateways are enabled. Users will not be able to make payments until at least one gateway is configured.
          </Alert>
        )}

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
