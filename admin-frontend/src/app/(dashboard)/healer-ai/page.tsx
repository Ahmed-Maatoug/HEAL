'use client';

import { useState } from 'react';
import {
  Box, Paper, Typography, Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, TablePagination, Skeleton, LinearProgress
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import {
  Psychology as AIIcon,
  Message as MessageIcon,
  Person as PersonIcon,
  Token as TokenIcon,
} from '@mui/icons-material';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatsCard } from '@/components/ui/StatsCard';
import { useGetHealerStatsQuery, useGetHealerUserStatsQuery } from '@/api/client';

export default function HealerAIPage() {
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  const { data: stats, isLoading: statsLoading } = useGetHealerStatsQuery();
  const { data: userStats, isLoading: userStatsLoading } = useGetHealerUserStatsQuery({ page: page + 1, pageSize });

  const maxTokens = userStats?.items.reduce((max, u) => Math.max(max, u.totalTokensUsed), 0) ?? 1;

  return (
    <Box>
      <PageHeader
        title="Healer AI Token Usage"
        subtitle="Monitor AI assistant token consumption per user"
      />

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Total Tokens Used"
            value={(stats?.totalTokensUsed ?? 0).toLocaleString()}
            icon={<TokenIcon />}
            loading={statsLoading}
            color="primary"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Total Sessions"
            value={stats?.totalSessions ?? 0}
            icon={<AIIcon />}
            loading={statsLoading}
            color="success"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Active Users"
            value={stats?.activeUsersCount ?? 0}
            icon={<PersonIcon />}
            loading={statsLoading}
            color="secondary"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Avg Tokens/Session"
            value={stats?.avgTokensPerSession?.toFixed(0) ?? '0'}
            icon={<MessageIcon />}
            loading={statsLoading}
            color="warning"
          />
        </Grid>
      </Grid>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Token Consumption Overview
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Box
                sx={{
                  width: 80,
                  height: 80,
                  borderRadius: '50%',
                  bgcolor: 'primary.light',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <TokenIcon sx={{ color: 'primary.main', fontSize: 40 }} />
              </Box>
              <Box>
                <Typography variant="h3" fontWeight="bold">
                  {(stats?.totalTokensUsed ?? 0).toLocaleString()}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Total tokens consumed across all sessions
                </Typography>
              </Box>
            </Box>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Usage Metrics
            </Typography>
            <Grid container spacing={2}>
              <Grid size={{ xs: 6 }}>
                <Typography variant="body2" color="text.secondary">Total Messages</Typography>
                <Typography variant="h5" fontWeight="medium">
                  {(stats?.totalMessages ?? 0).toLocaleString()}
                </Typography>
              </Grid>
              <Grid size={{ xs: 6 }}>
                <Typography variant="body2" color="text.secondary">Avg Messages/Session</Typography>
                <Typography variant="h5" fontWeight="medium">
                  {stats?.averageMessagesPerSession?.toFixed(1) ?? '0'}
                </Typography>
              </Grid>
            </Grid>
          </Paper>
        </Grid>
      </Grid>

      <Paper>
        <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
          <Typography variant="h6">Token Usage by User</Typography>
          <Typography variant="body2" color="text.secondary">
            Sorted by total tokens consumed (highest first)
          </Typography>
        </Box>
        {userStatsLoading ? (
          <Box sx={{ p: 2 }}>
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} variant="rectangular" height={60} sx={{ mb: 1 }} />
            ))}
          </Box>
        ) : (
          <>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>User</TableCell>
                    <TableCell align="center">Sessions</TableCell>
                    <TableCell>Total Tokens</TableCell>
                    <TableCell align="center">Avg Tokens/Session</TableCell>
                    <TableCell>Last Activity</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {userStats?.items.map((user) => {
                    const percentage = maxTokens > 0 ? (user.totalTokensUsed / maxTokens) * 100 : 0;
                    return (
                      <TableRow key={user.userId} hover>
                        <TableCell>
                          <Box>
                            <Typography variant="body2" fontWeight="medium">
                              {user.userName}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {user.email}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell align="center">
                          <Typography variant="body2" fontWeight="medium">
                            {user.sessionCount}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 200 }}>
                            <LinearProgress
                              variant="determinate"
                              value={percentage}
                              sx={{ flexGrow: 1, height: 8, borderRadius: 4 }}
                              color={percentage > 75 ? 'error' : percentage > 50 ? 'warning' : 'primary'}
                            />
                            <Typography variant="body2" sx={{ minWidth: 80, textAlign: 'right' }}>
                              {user.totalTokensUsed.toLocaleString()}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell align="center">
                          <Typography variant="body2">
                            {user.avgTokensPerSession?.toFixed(0) ?? '0'}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary">
                            {new Date(user.lastActivity).toLocaleString()}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination
              component="div"
              count={userStats?.totalCount ?? 0}
              page={page}
              onPageChange={(_, newPage) => setPage(newPage)}
              rowsPerPage={pageSize}
              onRowsPerPageChange={(e) => {
                setPageSize(parseInt(e.target.value, 10));
                setPage(0);
              }}
              rowsPerPageOptions={[10, 25, 50]}
            />
          </>
        )}
      </Paper>
    </Box>
  );
}
