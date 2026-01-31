'use client';

import { useState } from 'react';
import {
  Box, Paper, Typography, Button, IconButton, Chip, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, Switch, FormControlLabel, Skeleton
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  CheckCircle as CheckIcon,
} from '@mui/icons-material';
import { PageHeader } from '@/components/ui/PageHeader';
import {
  useGetSubscriptionPlansQuery,
  useCreateSubscriptionPlanMutation,
  useUpdateSubscriptionPlanMutation,
  useDeleteSubscriptionPlanMutation
} from '@/api/client';
import type { SubscriptionPlan } from '@/types';

export default function SubscriptionPlansPage() {
  const { data: plans, isLoading } = useGetSubscriptionPlansQuery();
  const [createPlan] = useCreateSubscriptionPlanMutation();
  const [updatePlan] = useUpdateSubscriptionPlanMutation();
  const [deletePlan] = useDeleteSubscriptionPlanMutation();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<SubscriptionPlan | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    nameFr: '',
    description: '',
    descriptionFr: '',
    priceMonthly: 0,
    priceYearly: 0,
    features: '',
    isActive: true,
    trialDays: 0,
    sortOrder: 0,
  });

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'TND',
      maximumFractionDigits: 0,
    }).format(value);
  };

  const handleOpenDialog = (plan?: SubscriptionPlan) => {
    if (plan) {
      setEditingPlan(plan);
      setFormData({
        name: plan.name,
        nameFr: plan.nameFr || '',
        description: plan.description || '',
        descriptionFr: plan.descriptionFr || '',
        priceMonthly: plan.priceMonthly,
        priceYearly: plan.priceYearly,
        features: plan.features.join('\n'),
        isActive: plan.isActive,
        trialDays: plan.trialDays,
        sortOrder: plan.sortOrder,
      });
    } else {
      setEditingPlan(null);
      setFormData({
        name: '',
        nameFr: '',
        description: '',
        descriptionFr: '',
        priceMonthly: 0,
        priceYearly: 0,
        features: '',
        isActive: true,
        trialDays: 7,
        sortOrder: 0,
      });
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingPlan(null);
  };

  const handleSubmit = async () => {
    const data = {
      ...formData,
      features: formData.features.split('\n').filter(f => f.trim()),
    };

    if (editingPlan) {
      await updatePlan({ id: editingPlan.id, ...data });
    } else {
      await createPlan(data);
    }
    handleCloseDialog();
  };

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this plan?')) {
      await deletePlan(id);
    }
  };

  return (
    <Box>
      <PageHeader
        title="Subscription Plans"
        subtitle="Manage your subscription plans and pricing"
        action={{
          label: 'Add Plan',
          icon: <AddIcon />,
          onClick: () => handleOpenDialog()
        }}
      />

      {isLoading ? (
        <Grid container spacing={3}>
          {[1, 2, 3].map((i) => (
            <Grid key={i} size={{ xs: 12, md: 4 }}>
              <Skeleton variant="rectangular" height={400} sx={{ borderRadius: 2 }} />
            </Grid>
          ))}
        </Grid>
      ) : (
        <Grid container spacing={3}>
          {Array.isArray(plans) && plans.map((plan) => (
            <Grid key={plan.id} size={{ xs: 12, md: 4 }}>
              <Paper sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column', position: 'relative' }}>
                <Box sx={{ position: 'absolute', top: 8, right: 8, display: 'flex', gap: 1 }}>
                  <IconButton size="small" onClick={() => handleOpenDialog(plan)}>
                    <EditIcon fontSize="small" />
                  </IconButton>
                  <IconButton size="small" color="error" onClick={() => handleDelete(plan.id)}>
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Box>

                <Box sx={{ mb: 2 }}>
                  <Chip
                    label={plan.isActive ? 'Active' : 'Inactive'}
                    color={plan.isActive ? 'success' : 'default'}
                    size="small"
                  />
                </Box>

                <Typography variant="h5" fontWeight="bold" gutterBottom>
                  {plan.name}
                </Typography>
                {plan.nameFr && (
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    {plan.nameFr}
                  </Typography>
                )}

                <Box sx={{ my: 3 }}>
                  <Typography variant="h3" fontWeight="bold" color="primary">
                    {formatCurrency(plan.priceMonthly)}
                    <Typography component="span" variant="body1" color="text.secondary">
                      /month
                    </Typography>
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    or {formatCurrency(plan.priceYearly)}/year (save {Math.round((1 - plan.priceYearly / (plan.priceMonthly * 12)) * 100)}%)
                  </Typography>
                </Box>

                {plan.trialDays > 0 && (
                  <Chip
                    label={`${plan.trialDays} days free trial`}
                    color="secondary"
                    size="small"
                    sx={{ mb: 2, width: 'fit-content' }}
                  />
                )}

                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  {plan.description}
                </Typography>

                <Box sx={{ flexGrow: 1 }}>
                  <Typography variant="subtitle2" gutterBottom>
                    Features:
                  </Typography>
                  {plan.features.map((feature, index) => (
                    <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <CheckIcon fontSize="small" color="success" />
                      <Typography variant="body2">{feature}</Typography>
                    </Box>
                  ))}
                </Box>
              </Paper>
            </Grid>
          ))}
        </Grid>
      )}

      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>{editingPlan ? 'Edit Plan' : 'Create New Plan'}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <TextField
              label="Name (English)"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              fullWidth
              required
            />
            <TextField
              label="Name (French)"
              value={formData.nameFr}
              onChange={(e) => setFormData({ ...formData, nameFr: e.target.value })}
              fullWidth
            />
            <TextField
              label="Description (English)"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              fullWidth
              multiline
              rows={2}
            />
            <TextField
              label="Description (French)"
              value={formData.descriptionFr}
              onChange={(e) => setFormData({ ...formData, descriptionFr: e.target.value })}
              fullWidth
              multiline
              rows={2}
            />
            <Grid container spacing={2}>
              <Grid size={{ xs: 6 }}>
                <TextField
                  label="Monthly Price (TND)"
                  type="number"
                  value={formData.priceMonthly}
                  onChange={(e) => setFormData({ ...formData, priceMonthly: Number(e.target.value) })}
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 6 }}>
                <TextField
                  label="Yearly Price (TND)"
                  type="number"
                  value={formData.priceYearly}
                  onChange={(e) => setFormData({ ...formData, priceYearly: Number(e.target.value) })}
                  fullWidth
                />
              </Grid>
            </Grid>
            <Grid container spacing={2}>
              <Grid size={{ xs: 6 }}>
                <TextField
                  label="Trial Days"
                  type="number"
                  value={formData.trialDays}
                  onChange={(e) => setFormData({ ...formData, trialDays: Number(e.target.value) })}
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 6 }}>
                <TextField
                  label="Sort Order"
                  type="number"
                  value={formData.sortOrder}
                  onChange={(e) => setFormData({ ...formData, sortOrder: Number(e.target.value) })}
                  fullWidth
                />
              </Grid>
            </Grid>
            <TextField
              label="Features (one per line)"
              value={formData.features}
              onChange={(e) => setFormData({ ...formData, features: e.target.value })}
              fullWidth
              multiline
              rows={4}
              placeholder="Access to all courses&#10;Unlimited exams&#10;Priority support"
            />
            <FormControlLabel
              control={
                <Switch
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                />
              }
              label="Active"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmit}>
            {editingPlan ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
