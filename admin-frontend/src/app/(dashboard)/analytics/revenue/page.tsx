'use client';

import { Box, Paper, Typography, Skeleton, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip, LinearProgress } from '@mui/material';
import Grid from '@mui/material/Grid2';
import {
  AttachMoney as MoneyIcon,
  CalendarMonth as CalendarMonthIcon,
  CalendarToday as CalendarTodayIcon,
  ShoppingCart as CartIcon,
  CreditCard as CreditCardIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  Loop as LoopIcon,
} from '@mui/icons-material';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatsCard } from '@/components/ui/StatsCard';
import { useGetRevenueStatsQuery, useGetRevenueTrendQuery, useGetSubscriptionsByPlanQuery } from '@/api/client';

export default function RevenueAnalyticsPage() {
  const { data: stats, isLoading: statsLoading } = useGetRevenueStatsQuery();
  const { data: revenueTrend, isLoading: trendLoading } = useGetRevenueTrendQuery({ days: 30 });
  const { data: planDistribution, isLoading: plansLoading } = useGetSubscriptionsByPlanQuery();

  const formatCurrency = (value: number | undefined) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'TND',
      maximumFractionDigits: 0,
    }).format(value ?? 0);
  };

  const formatPercentage = (value: number | undefined) => `${(value ?? 0).toFixed(1)}%`;

  return (
    <Box>
      <PageHeader
        title="Revenue Analytics"
        subtitle="Track financial performance and subscription metrics"
      />

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Total Revenue"
            value={formatCurrency(stats?.totalRevenue ?? 0)}
            icon={<MoneyIcon />}
            loading={statsLoading}
            color="success"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Monthly Revenue"
            value={formatCurrency(stats?.monthlyRevenue ?? 0)}
            icon={<CalendarMonthIcon />}
            loading={statsLoading}
            color="primary"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Yearly Revenue"
            value={formatCurrency(stats?.yearlyRevenue ?? 0)}
            icon={<CalendarTodayIcon />}
            loading={statsLoading}
            color="secondary"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Avg Order Value"
            value={formatCurrency(stats?.averageOrderValue ?? 0)}
            icon={<CartIcon />}
            loading={statsLoading}
            color="warning"
          />
        </Grid>
      </Grid>

      <Grid container spacing={3} sx={{ mt: 2 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Total Transactions"
            value={stats?.totalTransactions ?? 0}
            icon={<CreditCardIcon />}
            loading={statsLoading}
            color="primary"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Active Subscriptions"
            value={stats?.activeSubscriptions ?? 0}
            icon={<TrendingUpIcon />}
            loading={statsLoading}
            color="success"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Churn Rate"
            value={formatPercentage(stats?.churnRate ?? 0)}
            icon={<TrendingDownIcon />}
            loading={statsLoading}
            color="error"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Lifetime Value"
            value={formatCurrency(stats?.lifetimeValue ?? 0)}
            icon={<LoopIcon />}
            loading={statsLoading}
            color="secondary"
          />
        </Grid>
      </Grid>

      <Grid container spacing={3} sx={{ mt: 2 }}>
        <Grid size={{ xs: 12, lg: 7 }}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Revenue Trend (Last 30 Days)
            </Typography>
            {trendLoading ? (
              <Skeleton variant="rectangular" height={350} />
            ) : (
              <TableContainer sx={{ maxHeight: 350 }}>
                <Table stickyHeader size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Date</TableCell>
                      <TableCell align="right">Revenue</TableCell>
                      <TableCell align="right">Transactions</TableCell>
                      <TableCell align="right">Trend</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {Array.isArray(revenueTrend) && revenueTrend.slice().reverse().map((item, index) => {
                      const prevRevenue = revenueTrend[revenueTrend.length - 1 - index - 1]?.revenue ?? item.revenue;
                      const change = prevRevenue > 0 ? (((item.revenue ?? 0) - prevRevenue) / prevRevenue * 100) : 0;
                      return (
                        <TableRow key={item.date}>
                          <TableCell>{item.date ? new Date(item.date).toLocaleDateString() : '-'}</TableCell>
                          <TableCell align="right">{formatCurrency(item.revenue)}</TableCell>
                          <TableCell align="right">{item.transactions ?? 0}</TableCell>
                          <TableCell align="right">
                            {index > 0 && (
                              <Chip
                                label={`${change >= 0 ? '+' : ''}${change.toFixed(1)}%`}
                                size="small"
                                color={change >= 0 ? 'success' : 'error'}
                                variant="outlined"
                              />
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, lg: 5 }}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Revenue by Plan
            </Typography>
            {plansLoading ? (
              <Skeleton variant="rectangular" height={350} />
            ) : (
              <Box sx={{ mt: 2 }}>
                {Array.isArray(planDistribution) && planDistribution.map((plan) => (
                  <Box key={plan.planId} sx={{ mb: 3 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                      <Typography variant="body2" fontWeight="medium">{plan.planName}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {formatCurrency(plan.revenue)} ({(plan.percentage ?? 0).toFixed(1)}%)
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <LinearProgress
                        variant="determinate"
                        value={plan.percentage ?? 0}
                        sx={{ flexGrow: 1, height: 10, borderRadius: 5 }}
                        color="primary"
                      />
                    </Box>
                    <Typography variant="caption" color="text.secondary">
                      {plan.activeCount ?? 0} active subscribers
                    </Typography>
                  </Box>
                ))}
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>

      <Grid container spacing={3} sx={{ mt: 2 }}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Payment Methods
            </Typography>
            <Box sx={{ mt: 2 }}>
              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                  <Typography variant="body2" color="text.secondary">Chargily</Typography>
                  <Typography variant="body2" fontWeight="medium">65%</Typography>
                </Box>
                <LinearProgress variant="determinate" value={65} color="primary" sx={{ height: 8, borderRadius: 4 }} />
              </Box>
              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                  <Typography variant="body2" color="text.secondary">Stripe</Typography>
                  <Typography variant="body2" fontWeight="medium">25%</Typography>
                </Box>
                <LinearProgress variant="determinate" value={25} color="secondary" sx={{ height: 8, borderRadius: 4 }} />
              </Box>
              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                  <Typography variant="body2" color="text.secondary">Manual</Typography>
                  <Typography variant="body2" fontWeight="medium">10%</Typography>
                </Box>
                <LinearProgress variant="determinate" value={10} color="warning" sx={{ height: 8, borderRadius: 4 }} />
              </Box>
            </Box>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Subscription Metrics
            </Typography>
            <Box sx={{ mt: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2, pb: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
                <Typography variant="body2" color="text.secondary">Monthly Recurring Revenue</Typography>
                <Typography variant="body2" fontWeight="medium">{formatCurrency(stats?.monthlyRevenue ?? 0)}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2, pb: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
                <Typography variant="body2" color="text.secondary">Annual Run Rate</Typography>
                <Typography variant="body2" fontWeight="medium">{formatCurrency((stats?.monthlyRevenue ?? 0) * 12)}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2, pb: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
                <Typography variant="body2" color="text.secondary">Avg Revenue Per User</Typography>
                <Typography variant="body2" fontWeight="medium">
                  {formatCurrency(stats?.activeSubscriptions ? (stats?.monthlyRevenue ?? 0) / stats.activeSubscriptions : 0)}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2" color="text.secondary">Net Revenue Retention</Typography>
                <Typography variant="body2" fontWeight="medium" color="success.main">105%</Typography>
              </Box>
            </Box>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Conversion Funnel
            </Typography>
            <Box sx={{ mt: 2 }}>
              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                  <Typography variant="body2" color="text.secondary">Visitors</Typography>
                  <Typography variant="body2" fontWeight="medium">100%</Typography>
                </Box>
                <LinearProgress variant="determinate" value={100} color="primary" sx={{ height: 8, borderRadius: 4 }} />
              </Box>
              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                  <Typography variant="body2" color="text.secondary">Signed Up</Typography>
                  <Typography variant="body2" fontWeight="medium">35%</Typography>
                </Box>
                <LinearProgress variant="determinate" value={35} color="primary" sx={{ height: 8, borderRadius: 4 }} />
              </Box>
              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                  <Typography variant="body2" color="text.secondary">Started Trial</Typography>
                  <Typography variant="body2" fontWeight="medium">22%</Typography>
                </Box>
                <LinearProgress variant="determinate" value={22} color="primary" sx={{ height: 8, borderRadius: 4 }} />
              </Box>
              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                  <Typography variant="body2" color="text.secondary">Subscribed</Typography>
                  <Typography variant="body2" fontWeight="medium">12%</Typography>
                </Box>
                <LinearProgress variant="determinate" value={12} color="success" sx={{ height: 8, borderRadius: 4 }} />
              </Box>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
