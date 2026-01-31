'use client';

import { Box, Paper, Typography, Skeleton, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip } from '@mui/material';
import Grid from '@mui/material/Grid2';
import {
  People as PeopleIcon,
  Today as TodayIcon,
  CalendarMonth as CalendarMonthIcon,
  Timer as TimerIcon,
  MenuBook as MenuBookIcon,
  Style as StyleIcon,
  Quiz as QuizIcon,
  Schedule as ScheduleIcon,
} from '@mui/icons-material';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatsCard } from '@/components/ui/StatsCard';
import { useGetEngagementStatsQuery, useGetActiveUsersTrendQuery } from '@/api/client';

export default function EngagementAnalyticsPage() {
  const { data: stats, isLoading: statsLoading } = useGetEngagementStatsQuery();
  const { data: trend, isLoading: trendLoading } = useGetActiveUsersTrendQuery({ days: 30 });

  const formatTime = (minutes: number) => {
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  };

  return (
    <Box>
      <PageHeader
        title="User Engagement"
        subtitle="Track how users interact with the platform"
      />

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Daily Active Users"
            value={stats?.dailyActiveUsers ?? 0}
            icon={<TodayIcon />}
            loading={statsLoading}
            color="primary"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Weekly Active Users"
            value={stats?.weeklyActiveUsers ?? 0}
            icon={<CalendarMonthIcon />}
            loading={statsLoading}
            color="secondary"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Monthly Active Users"
            value={stats?.monthlyActiveUsers ?? 0}
            icon={<PeopleIcon />}
            loading={statsLoading}
            color="success"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Avg Session Time"
            value={formatTime(stats?.averageSessionMinutes ?? 0)}
            icon={<TimerIcon />}
            loading={statsLoading}
            color="warning"
          />
        </Grid>
      </Grid>

      <Grid container spacing={3} sx={{ mt: 2 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Total Study Hours"
            value={stats?.totalStudyHours?.toLocaleString() ?? 0}
            icon={<ScheduleIcon />}
            loading={statsLoading}
            color="primary"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Lessons Completed"
            value={stats?.lessonsCompleted ?? 0}
            icon={<MenuBookIcon />}
            loading={statsLoading}
            color="secondary"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Flashcards Reviewed"
            value={stats?.flashcardsReviewed ?? 0}
            icon={<StyleIcon />}
            loading={statsLoading}
            color="success"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Exams Taken"
            value={stats?.examsTaken ?? 0}
            icon={<QuizIcon />}
            loading={statsLoading}
            color="warning"
          />
        </Grid>
      </Grid>

      <Grid container spacing={3} sx={{ mt: 2 }}>
        <Grid size={{ xs: 12 }}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Active Users Trend (Last 30 Days)
            </Typography>
            {trendLoading ? (
              <Box>
                <Skeleton variant="rectangular" height={200} />
              </Box>
            ) : (
              <TableContainer sx={{ maxHeight: 400 }}>
                <Table stickyHeader size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Date</TableCell>
                      <TableCell align="right">Active Users</TableCell>
                      <TableCell align="right">Trend</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {Array.isArray(trend) && trend.slice().reverse().map((item, index) => {
                      const prevValue = trend[trend.length - 1 - index - 1]?.activeUsers ?? item.activeUsers;
                      const change = prevValue > 0 ? (((item.activeUsers ?? 0) - prevValue) / prevValue * 100) : 0;
                      return (
                        <TableRow key={item.date}>
                          <TableCell>{item.date ? new Date(item.date).toLocaleDateString() : '-'}</TableCell>
                          <TableCell align="right">{(item.activeUsers ?? 0).toLocaleString()}</TableCell>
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
      </Grid>

      <Grid container spacing={3} sx={{ mt: 2 }}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Engagement Metrics
            </Typography>
            <Box sx={{ mt: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2, pb: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
                <Typography variant="body2" color="text.secondary">DAU/MAU Ratio</Typography>
                <Typography variant="body2" fontWeight="medium">
                  {stats?.monthlyActiveUsers
                    ? ((stats.dailyActiveUsers / stats.monthlyActiveUsers) * 100).toFixed(1)
                    : 0}%
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2, pb: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
                <Typography variant="body2" color="text.secondary">WAU/MAU Ratio</Typography>
                <Typography variant="body2" fontWeight="medium">
                  {stats?.monthlyActiveUsers
                    ? ((stats.weeklyActiveUsers / stats.monthlyActiveUsers) * 100).toFixed(1)
                    : 0}%
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2, pb: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
                <Typography variant="body2" color="text.secondary">Lessons per User</Typography>
                <Typography variant="body2" fontWeight="medium">
                  {stats?.monthlyActiveUsers
                    ? (stats.lessonsCompleted / stats.monthlyActiveUsers).toFixed(1)
                    : 0}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2" color="text.secondary">Exams per User</Typography>
                <Typography variant="body2" fontWeight="medium">
                  {stats?.monthlyActiveUsers
                    ? (stats.examsTaken / stats.monthlyActiveUsers).toFixed(1)
                    : 0}
                </Typography>
              </Box>
            </Box>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Study Time Distribution
            </Typography>
            <Box sx={{ mt: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2, pb: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
                <Typography variant="body2" color="text.secondary">Avg Daily Study Time</Typography>
                <Typography variant="body2" fontWeight="medium">
                  {formatTime(Math.round((stats?.totalStudyHours ?? 0) * 60 / 30 / Math.max(stats?.monthlyActiveUsers ?? 1, 1)))}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2, pb: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
                <Typography variant="body2" color="text.secondary">Total Platform Hours</Typography>
                <Typography variant="body2" fontWeight="medium">{(stats?.totalStudyHours ?? 0).toLocaleString()}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2, pb: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
                <Typography variant="body2" color="text.secondary">Peak Usage Time</Typography>
                <Typography variant="body2" fontWeight="medium">8 PM - 10 PM</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2" color="text.secondary">Most Active Day</Typography>
                <Typography variant="body2" fontWeight="medium">Sunday</Typography>
              </Box>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
