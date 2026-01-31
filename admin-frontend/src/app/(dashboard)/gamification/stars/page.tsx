'use client';

import { useState } from 'react';
import {
  Box, Paper, Typography, Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, TablePagination, Chip, Button, TextField, MenuItem, Skeleton, Dialog,
  DialogTitle, DialogContent, DialogActions, LinearProgress
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import {
  Star as StarIcon,
  TrendingUp as TrendingUpIcon,
  CardGiftcard as GiftIcon,
  EmojiEvents as TrophyIcon,
} from '@mui/icons-material';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatsCard } from '@/components/ui/StatsCard';
import {
  useGetStarTransactionsQuery,
  useGetGamificationStatsQuery,
  useGetStarTrendQuery,
  useGetStarsBySourceQuery,
  useGrantStarsMutation,
  useGetStudentsQuery
} from '@/api/client';
import type { StarSourceType } from '@/types';

const sourceLabels: Record<StarSourceType, string> = {
  LESSON_COMPLETE: 'Lesson Completed',
  EXAM_PASS: 'Exam Passed',
  STREAK_BONUS: 'Streak Bonus',
  ACHIEVEMENT: 'Achievement',
  REFERRAL: 'Referral',
  DAILY_LOGIN: 'Daily Login',
  ADMIN_GRANT: 'Admin Grant',
};

const sourceColors: Record<StarSourceType, 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info'> = {
  LESSON_COMPLETE: 'primary',
  EXAM_PASS: 'success',
  STREAK_BONUS: 'warning',
  ACHIEVEMENT: 'secondary',
  REFERRAL: 'info',
  DAILY_LOGIN: 'primary',
  ADMIN_GRANT: 'error',
};

export default function StarsPage() {
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [sourceFilter, setSourceFilter] = useState<string>('');

  const { data: transactions, isLoading: transactionsLoading } = useGetStarTransactionsQuery({
    page: page + 1,
    pageSize,
    source: sourceFilter || undefined,
  });

  const { data: stats, isLoading: statsLoading } = useGetGamificationStatsQuery();
  const { data: starsBySource, isLoading: sourceLoading } = useGetStarsBySourceQuery();
  const { data: students } = useGetStudentsQuery({ pageSize: 1000 });
  const [grantStars] = useGrantStarsMutation();

  const [grantDialogOpen, setGrantDialogOpen] = useState(false);
  const [grantForm, setGrantForm] = useState({
    studentId: 0,
    amount: 10,
    description: '',
  });

  const handleGrantStars = async () => {
    await grantStars(grantForm);
    setGrantDialogOpen(false);
    setGrantForm({ studentId: 0, amount: 10, description: '' });
  };

  return (
    <Box>
      <PageHeader
        title="Stars Management"
        subtitle="Track and manage star rewards for students"
        action={{
          label: 'Grant Stars',
          icon: <GiftIcon />,
          onClick: () => setGrantDialogOpen(true)
        }}
      />

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Total Stars Awarded"
            value={stats?.totalStarsAwarded?.toLocaleString() ?? 0}
            icon={<StarIcon />}
            loading={statsLoading}
            color="warning"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Avg Stars Per User"
            value={stats?.averageStarsPerUser?.toFixed(1) ?? 0}
            icon={<TrendingUpIcon />}
            loading={statsLoading}
            color="primary"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Active Streaks"
            value={stats?.activeStreaks ?? 0}
            icon={<TrophyIcon />}
            loading={statsLoading}
            color="success"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Longest Streak"
            value={`${stats?.longestStreak ?? 0} days`}
            icon={<TrophyIcon />}
            loading={statsLoading}
            color="secondary"
          />
        </Grid>
      </Grid>

      <Grid container spacing={3} sx={{ mt: 2 }}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Stars by Source
            </Typography>
            {sourceLoading ? (
              <Skeleton variant="rectangular" height={200} />
            ) : (
              <Box sx={{ mt: 2 }}>
                {Array.isArray(starsBySource) && starsBySource.map((item) => (
                  <Box key={item.source} sx={{ mb: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                      <Typography variant="body2">{sourceLabels[item.source] || item.source}</Typography>
                      <Typography variant="body2" fontWeight="medium">
                        {(item.count ?? 0).toLocaleString()} ({(item.percentage ?? 0).toFixed(1)}%)
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={item.percentage ?? 0}
                      sx={{ height: 8, borderRadius: 4 }}
                      color={sourceColors[item.source] || 'primary'}
                    />
                  </Box>
                ))}
              </Box>
            )}
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, md: 8 }}>
          <Paper sx={{ p: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6">Star Transactions</Typography>
              <TextField
                select
                label="Filter by Source"
                value={sourceFilter}
                onChange={(e) => setSourceFilter(e.target.value)}
                size="small"
                sx={{ minWidth: 200 }}
              >
                <MenuItem value="">All Sources</MenuItem>
                {Object.entries(sourceLabels).map(([key, label]) => (
                  <MenuItem key={key} value={key}>{label}</MenuItem>
                ))}
              </TextField>
            </Box>

            {transactionsLoading ? (
              <Box>
                {[1, 2, 3, 4, 5].map((i) => (
                  <Skeleton key={i} variant="rectangular" height={50} sx={{ mb: 1 }} />
                ))}
              </Box>
            ) : (
              <>
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Student</TableCell>
                        <TableCell align="right">Amount</TableCell>
                        <TableCell>Source</TableCell>
                        <TableCell>Description</TableCell>
                        <TableCell>Date</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {transactions?.items.map((tx) => (
                        <TableRow key={tx.id} hover>
                          <TableCell>
                            <Box>
                              <Typography variant="body2" fontWeight="medium">
                                {tx.student?.user?.firstName} {tx.student?.user?.lastName}
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell align="right">
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 0.5 }}>
                              <Typography
                                variant="body2"
                                fontWeight="bold"
                                color={tx.amount > 0 ? 'success.main' : 'error.main'}
                              >
                                {tx.amount > 0 ? '+' : ''}{tx.amount}
                              </Typography>
                              <StarIcon fontSize="small" sx={{ color: 'warning.main' }} />
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={sourceLabels[tx.source]}
                              size="small"
                              color={sourceColors[tx.source]}
                              variant="outlined"
                            />
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {tx.description || '-'}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            {new Date(tx.createdAt).toLocaleDateString()}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
                <TablePagination
                  component="div"
                  count={transactions?.totalCount ?? 0}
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
        </Grid>
      </Grid>

      <Dialog open={grantDialogOpen} onClose={() => setGrantDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Grant Stars to Student</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <TextField
              select
              label="Select Student"
              value={grantForm.studentId}
              onChange={(e) => setGrantForm({ ...grantForm, studentId: Number(e.target.value) })}
              fullWidth
              required
            >
              {students?.items.map((student) => (
                <MenuItem key={student.id} value={student.id}>
                  {student.user?.firstName} {student.user?.lastName} ({student.user?.email})
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="Stars Amount"
              type="number"
              value={grantForm.amount}
              onChange={(e) => setGrantForm({ ...grantForm, amount: Number(e.target.value) })}
              fullWidth
              required
              helperText="Enter a positive number to grant, negative to deduct"
            />
            <TextField
              label="Description (optional)"
              value={grantForm.description}
              onChange={(e) => setGrantForm({ ...grantForm, description: e.target.value })}
              fullWidth
              multiline
              rows={2}
              placeholder="Reason for granting stars..."
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setGrantDialogOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleGrantStars}
            disabled={!grantForm.studentId || grantForm.amount === 0}
          >
            Grant Stars
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
