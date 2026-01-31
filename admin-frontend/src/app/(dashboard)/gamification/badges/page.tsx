'use client';

import { useState } from 'react';
import {
  Box, Paper, Typography, Button, IconButton, Chip, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, MenuItem, Switch, FormControlLabel, Skeleton
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  EmojiEvents as TrophyIcon,
  Star as StarIcon,
} from '@mui/icons-material';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatsCard } from '@/components/ui/StatsCard';
import {
  useGetBadgesQuery,
  useCreateBadgeMutation,
  useUpdateBadgeMutation,
  useDeleteBadgeMutation,
  useGetGamificationStatsQuery
} from '@/api/client';
import type { Badge, BadgeType } from '@/types';

const badgeTypeColors: Record<BadgeType, string> = {
  BRONZE: '#CD7F32',
  SILVER: '#C0C0C0',
  GOLD: '#FFD700',
  PLATINUM: '#E5E4E2',
  DIAMOND: '#B9F2FF',
};

const badgeTypeLabels: Record<BadgeType, string> = {
  BRONZE: 'Bronze',
  SILVER: 'Silver',
  GOLD: 'Gold',
  PLATINUM: 'Platinum',
  DIAMOND: 'Diamond',
};

export default function BadgesPage() {
  const { data: badges, isLoading } = useGetBadgesQuery();
  const { data: stats } = useGetGamificationStatsQuery();
  const [createBadge] = useCreateBadgeMutation();
  const [updateBadge] = useUpdateBadgeMutation();
  const [deleteBadge] = useDeleteBadgeMutation();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingBadge, setEditingBadge] = useState<Badge | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    nameFr: '',
    description: '',
    descriptionFr: '',
    iconUrl: '',
    type: 'BRONZE' as BadgeType,
    requirement: '',
    requirementValue: 1,
    starsReward: 10,
    isActive: true,
  });

  const handleOpenDialog = (badge?: Badge) => {
    if (badge) {
      setEditingBadge(badge);
      setFormData({
        name: badge.name,
        nameFr: badge.nameFr || '',
        description: badge.description || '',
        descriptionFr: badge.descriptionFr || '',
        iconUrl: badge.iconUrl || '',
        type: badge.type,
        requirement: badge.requirement,
        requirementValue: badge.requirementValue,
        starsReward: badge.starsReward,
        isActive: badge.isActive,
      });
    } else {
      setEditingBadge(null);
      setFormData({
        name: '',
        nameFr: '',
        description: '',
        descriptionFr: '',
        iconUrl: '',
        type: 'BRONZE',
        requirement: '',
        requirementValue: 1,
        starsReward: 10,
        isActive: true,
      });
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingBadge(null);
  };

  const handleSubmit = async () => {
    if (editingBadge) {
      await updateBadge({ id: editingBadge.id, ...formData });
    } else {
      await createBadge(formData);
    }
    handleCloseDialog();
  };

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this badge?')) {
      await deleteBadge(id);
    }
  };

  const badgesByType: Partial<Record<BadgeType, Badge[]>> = Array.isArray(badges) ? badges.reduce((acc, badge) => {
    if (!acc[badge.type]) acc[badge.type] = [];
    acc[badge.type]!.push(badge);
    return acc;
  }, {} as Partial<Record<BadgeType, Badge[]>>) : {};

  return (
    <Box>
      <PageHeader
        title="Badges"
        subtitle="Create and manage achievement badges"
        action={{
          label: 'Create Badge',
          icon: <AddIcon />,
          onClick: () => handleOpenDialog()
        }}
      />

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Total Badges"
            value={badges?.length ?? 0}
            icon={<TrophyIcon />}
            loading={isLoading}
            color="warning"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Badges Earned"
            value={stats?.totalBadgesEarned ?? 0}
            icon={<TrophyIcon />}
            loading={isLoading}
            color="success"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Active Badges"
            value={Array.isArray(badges) ? badges.filter(b => b.isActive).length : 0}
            icon={<TrophyIcon />}
            loading={isLoading}
            color="primary"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Total Stars Reward"
            value={Array.isArray(badges) ? badges.reduce((sum, b) => sum + (b.starsReward || 0), 0) : 0}
            icon={<StarIcon />}
            loading={isLoading}
            color="secondary"
          />
        </Grid>
      </Grid>

      {isLoading ? (
        <Grid container spacing={3}>
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Grid key={i} size={{ xs: 12, sm: 6, md: 4 }}>
              <Skeleton variant="rectangular" height={200} sx={{ borderRadius: 2 }} />
            </Grid>
          ))}
        </Grid>
      ) : (
        Object.entries(badgeTypeLabels).map(([type, label]) => {
          const typeBadges = badgesByType[type as BadgeType] || [];
          if (typeBadges.length === 0) return null;

          return (
            <Box key={type} sx={{ mb: 4 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                <Box
                  sx={{
                    width: 24,
                    height: 24,
                    borderRadius: '50%',
                    bgcolor: badgeTypeColors[type as BadgeType],
                    border: '2px solid',
                    borderColor: 'divider',
                  }}
                />
                <Typography variant="h6">{label} Badges</Typography>
              </Box>
              <Grid container spacing={3}>
                {typeBadges.map((badge) => (
                  <Grid key={badge.id} size={{ xs: 12, sm: 6, md: 4 }}>
                    <Paper sx={{ p: 3, height: '100%', position: 'relative' }}>
                      <Box sx={{ position: 'absolute', top: 8, right: 8, display: 'flex', gap: 1 }}>
                        <IconButton size="small" onClick={() => handleOpenDialog(badge)}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                        <IconButton size="small" color="error" onClick={() => handleDelete(badge.id)}>
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Box>

                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                        <Box
                          sx={{
                            width: 56,
                            height: 56,
                            borderRadius: '50%',
                            bgcolor: badgeTypeColors[badge.type],
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: 2,
                          }}
                        >
                          {badge.iconUrl ? (
                            <Box component="img" src={badge.iconUrl} alt={badge.name} sx={{ width: 32, height: 32 }} />
                          ) : (
                            <TrophyIcon sx={{ color: 'white', fontSize: 28 }} />
                          )}
                        </Box>
                        <Box>
                          <Typography variant="h6" fontWeight="bold">
                            {badge.name}
                          </Typography>
                          {badge.nameFr && (
                            <Typography variant="caption" color="text.secondary">
                              {badge.nameFr}
                            </Typography>
                          )}
                        </Box>
                      </Box>

                      <Chip
                        label={badge.isActive ? 'Active' : 'Inactive'}
                        color={badge.isActive ? 'success' : 'default'}
                        size="small"
                        sx={{ mb: 2 }}
                      />

                      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        {badge.description}
                      </Typography>

                      <Box sx={{ display: 'flex', justifyContent: 'space-between', pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
                        <Box>
                          <Typography variant="caption" color="text.secondary">Requirement</Typography>
                          <Typography variant="body2" fontWeight="medium">
                            {badge.requirement}: {badge.requirementValue}
                          </Typography>
                        </Box>
                        <Box sx={{ textAlign: 'right' }}>
                          <Typography variant="caption" color="text.secondary">Reward</Typography>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <Typography variant="body2" fontWeight="bold" color="warning.main">
                              +{badge.starsReward}
                            </Typography>
                            <StarIcon fontSize="small" sx={{ color: 'warning.main' }} />
                          </Box>
                        </Box>
                      </Box>
                    </Paper>
                  </Grid>
                ))}
              </Grid>
            </Box>
          );
        })
      )}

      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>{editingBadge ? 'Edit Badge' : 'Create New Badge'}</DialogTitle>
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
            <TextField
              select
              label="Badge Type"
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value as BadgeType })}
              fullWidth
            >
              {Object.entries(badgeTypeLabels).map(([value, label]) => (
                <MenuItem key={value} value={value}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ width: 16, height: 16, borderRadius: '50%', bgcolor: badgeTypeColors[value as BadgeType] }} />
                    {label}
                  </Box>
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="Icon URL (optional)"
              value={formData.iconUrl}
              onChange={(e) => setFormData({ ...formData, iconUrl: e.target.value })}
              fullWidth
              placeholder="https://example.com/badge-icon.png"
            />
            <Grid container spacing={2}>
              <Grid size={{ xs: 6 }}>
                <TextField
                  label="Requirement Type"
                  value={formData.requirement}
                  onChange={(e) => setFormData({ ...formData, requirement: e.target.value })}
                  fullWidth
                  placeholder="e.g., lessons_completed"
                />
              </Grid>
              <Grid size={{ xs: 6 }}>
                <TextField
                  label="Requirement Value"
                  type="number"
                  value={formData.requirementValue}
                  onChange={(e) => setFormData({ ...formData, requirementValue: Number(e.target.value) })}
                  fullWidth
                />
              </Grid>
            </Grid>
            <TextField
              label="Stars Reward"
              type="number"
              value={formData.starsReward}
              onChange={(e) => setFormData({ ...formData, starsReward: Number(e.target.value) })}
              fullWidth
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
            {editingBadge ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
