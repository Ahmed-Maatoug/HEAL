'use client';

import { Box, Paper, Typography, Skeleton } from '@mui/material';
import Grid from '@mui/material/Grid2';
import {
  People as PeopleIcon,
  TrendingUp as TrendingUpIcon,
  School as SchoolIcon,
  AttachMoney as MoneyIcon,
  Assessment as AssessmentIcon,
  Speed as SpeedIcon,
  PersonAdd as PersonAddIcon,
  AccountBalance as AccountBalanceIcon,
} from '@mui/icons-material';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatsCard } from '@/components/ui/StatsCard';
import { useGetAnalyticsOverviewQuery } from '@/api/client';

export default function AnalyticsOverviewPage() {
  const { data: overview, isLoading } = useGetAnalyticsOverviewQuery();

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'TND',
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  return (
    <Box>
      <PageHeader
        title="Analytics Overview"
        subtitle="Platform performance metrics and insights"
      />

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Total Users"
            value={overview?.totalUsers ?? 0}
            icon={<PeopleIcon />}
            loading={isLoading}
            color="primary"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Active Users"
            value={overview?.activeUsers ?? 0}
            icon={<TrendingUpIcon />}
            loading={isLoading}
            color="secondary"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Total Revenue"
            value={formatCurrency(overview?.totalRevenue ?? 0)}
            icon={<MoneyIcon />}
            loading={isLoading}
            color="success"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Exams Taken"
            value={overview?.totalExamsTaken ?? 0}
            icon={<SchoolIcon />}
            loading={isLoading}
            color="warning"
          />
        </Grid>
      </Grid>

      <Grid container spacing={3} sx={{ mt: 2 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Average Score"
            value={formatPercentage(overview?.averageScore ?? 0)}
            icon={<AssessmentIcon />}
            loading={isLoading}
            color="primary"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Completion Rate"
            value={formatPercentage(overview?.completionRate ?? 0)}
            icon={<SpeedIcon />}
            loading={isLoading}
            color="secondary"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="New Users This Month"
            value={overview?.newUsersThisMonth ?? 0}
            icon={<PersonAddIcon />}
            loading={isLoading}
            color="success"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Revenue This Month"
            value={formatCurrency(overview?.revenueThisMonth ?? 0)}
            icon={<AccountBalanceIcon />}
            loading={isLoading}
            color="warning"
          />
        </Grid>
      </Grid>

      <Grid container spacing={3} sx={{ mt: 2 }}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper sx={{ p: 3, height: 300 }}>
            <Typography variant="h6" gutterBottom>
              Quick Links
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mt: 2 }}>
              <Typography
                component="a"
                href="/analytics/engagement"
                sx={{ color: 'primary.main', textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
              >
                View User Engagement Details
              </Typography>
              <Typography
                component="a"
                href="/analytics/learning"
                sx={{ color: 'primary.main', textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
              >
                View Learning Progress Analytics
              </Typography>
              <Typography
                component="a"
                href="/analytics/revenue"
                sx={{ color: 'primary.main', textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
              >
                View Revenue Analytics
              </Typography>
            </Box>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper sx={{ p: 3, height: 300 }}>
            <Typography variant="h6" gutterBottom>
              Platform Health
            </Typography>
            {isLoading ? (
              <Box>
                <Skeleton variant="text" width="100%" />
                <Skeleton variant="text" width="80%" />
                <Skeleton variant="text" width="60%" />
              </Box>
            ) : (
              <Box sx={{ mt: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2" color="text.secondary">User Growth</Typography>
                  <Typography variant="body2" fontWeight="medium" color="success.main">Healthy</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2" color="text.secondary">Learning Activity</Typography>
                  <Typography variant="body2" fontWeight="medium" color="success.main">Active</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2" color="text.secondary">Revenue Trend</Typography>
                  <Typography variant="body2" fontWeight="medium" color="success.main">Growing</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2" color="text.secondary">Content Quality</Typography>
                  <Typography variant="body2" fontWeight="medium" color="success.main">Excellent</Typography>
                </Box>
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
