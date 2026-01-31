'use client';

import { useState } from 'react';
import {
  Box, Paper, Typography, Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, Chip, TextField, MenuItem, Avatar, Skeleton
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import {
  EmojiEvents as TrophyIcon,
  Star as StarIcon,
  Whatshot as FireIcon,
} from '@mui/icons-material';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatsCard } from '@/components/ui/StatsCard';
import { useGetLeaderboardQuery, useGetGamificationStatsQuery } from '@/api/client';
import type { LeaderboardPeriod } from '@/types';

const periodLabels: Record<LeaderboardPeriod, string> = {
  DAILY: 'Today',
  WEEKLY: 'This Week',
  MONTHLY: 'This Month',
  ALL_TIME: 'All Time',
};

export default function LeaderboardPage() {
  const [period, setPeriod] = useState<LeaderboardPeriod>('WEEKLY');
  const [limit, setLimit] = useState(50);

  const { data: leaderboard, isLoading } = useGetLeaderboardQuery({ period, limit });
  const { data: stats } = useGetGamificationStatsQuery();

  const getRankColor = (rank: number) => {
    if (rank === 1) return '#FFD700'; // Gold
    if (rank === 2) return '#C0C0C0'; // Silver
    if (rank === 3) return '#CD7F32'; // Bronze
    return undefined;
  };

  const getRankBadge = (rank: number) => {
    if (rank <= 3) {
      return (
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: '50%',
            bgcolor: getRankColor(rank),
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: 2,
          }}
        >
          <TrophyIcon sx={{ color: 'white', fontSize: 20 }} />
        </Box>
      );
    }
    return (
      <Box
        sx={{
          width: 36,
          height: 36,
          borderRadius: '50%',
          bgcolor: 'grey.200',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Typography variant="body2" fontWeight="bold" color="text.secondary">
          {rank}
        </Typography>
      </Box>
    );
  };

  return (
    <Box>
      <PageHeader
        title="Leaderboard"
        subtitle="Top performing students ranked by stars"
      />

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Total Stars Awarded"
            value={stats?.totalStarsAwarded?.toLocaleString() ?? 0}
            icon={<StarIcon />}
            loading={!stats}
            color="warning"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Active Streaks"
            value={stats?.activeStreaks ?? 0}
            icon={<FireIcon />}
            loading={!stats}
            color="error"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Longest Streak"
            value={`${stats?.longestStreak ?? 0} days`}
            icon={<FireIcon />}
            loading={!stats}
            color="success"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Badges Earned"
            value={stats?.totalBadgesEarned ?? 0}
            icon={<TrophyIcon />}
            loading={!stats}
            color="primary"
          />
        </Grid>
      </Grid>

      <Paper sx={{ p: 2, mb: 2 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField
              select
              label="Time Period"
              value={period}
              onChange={(e) => setPeriod(e.target.value as LeaderboardPeriod)}
              fullWidth
              size="small"
            >
              {Object.entries(periodLabels).map(([value, label]) => (
                <MenuItem key={value} value={value}>{label}</MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField
              select
              label="Show Top"
              value={limit}
              onChange={(e) => setLimit(Number(e.target.value))}
              fullWidth
              size="small"
            >
              <MenuItem value={10}>Top 10</MenuItem>
              <MenuItem value={25}>Top 25</MenuItem>
              <MenuItem value={50}>Top 50</MenuItem>
              <MenuItem value={100}>Top 100</MenuItem>
            </TextField>
          </Grid>
        </Grid>
      </Paper>

      <Paper>
        {isLoading ? (
          <Box sx={{ p: 2 }}>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
              <Skeleton key={i} variant="rectangular" height={60} sx={{ mb: 1 }} />
            ))}
          </Box>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell width={80}>Rank</TableCell>
                  <TableCell>Student</TableCell>
                  <TableCell>University</TableCell>
                  <TableCell align="right">Stars</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {leaderboard?.map((entry) => (
                  <TableRow
                    key={entry.studentId}
                    hover
                    sx={{
                      bgcolor: entry.rank <= 3 ? `${getRankColor(entry.rank)}10` : undefined,
                    }}
                  >
                    <TableCell>
                      {getRankBadge(entry.rank)}
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Avatar
                          src={entry.profilePictureUrl}
                          sx={{ width: 40, height: 40 }}
                        >
                          {entry.studentName.charAt(0)}
                        </Avatar>
                        <Box>
                          <Typography variant="body1" fontWeight={entry.rank <= 3 ? 'bold' : 'medium'}>
                            {entry.studentName}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">
                        {entry.university || 'N/A'}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 0.5 }}>
                        <Typography
                          variant="body1"
                          fontWeight="bold"
                          color={entry.rank <= 3 ? 'warning.main' : 'text.primary'}
                        >
                          {entry.totalStars.toLocaleString()}
                        </Typography>
                        <StarIcon fontSize="small" sx={{ color: 'warning.main' }} />
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      {leaderboard && leaderboard.length > 0 && (
        <Grid container spacing={3} sx={{ mt: 3 }}>
          <Grid size={{ xs: 12, md: 4 }}>
            <Paper sx={{ p: 3, textAlign: 'center', bgcolor: '#FFD70020' }}>
              <TrophyIcon sx={{ fontSize: 48, color: '#FFD700', mb: 1 }} />
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                1st Place
              </Typography>
              <Typography variant="h5" fontWeight="bold">
                {leaderboard[0]?.studentName}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.5, mt: 1 }}>
                <Typography variant="h4" fontWeight="bold" color="warning.main">
                  {leaderboard[0]?.totalStars.toLocaleString()}
                </Typography>
                <StarIcon sx={{ color: 'warning.main', fontSize: 32 }} />
              </Box>
            </Paper>
          </Grid>
          {leaderboard.length > 1 && (
            <Grid size={{ xs: 12, md: 4 }}>
              <Paper sx={{ p: 3, textAlign: 'center', bgcolor: '#C0C0C020' }}>
                <TrophyIcon sx={{ fontSize: 40, color: '#C0C0C0', mb: 1 }} />
                <Typography variant="h6" fontWeight="bold" gutterBottom>
                  2nd Place
                </Typography>
                <Typography variant="h5" fontWeight="bold">
                  {leaderboard[1]?.studentName}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.5, mt: 1 }}>
                  <Typography variant="h4" fontWeight="bold" color="text.secondary">
                    {leaderboard[1]?.totalStars.toLocaleString()}
                  </Typography>
                  <StarIcon sx={{ color: 'warning.main', fontSize: 32 }} />
                </Box>
              </Paper>
            </Grid>
          )}
          {leaderboard.length > 2 && (
            <Grid size={{ xs: 12, md: 4 }}>
              <Paper sx={{ p: 3, textAlign: 'center', bgcolor: '#CD7F3220' }}>
                <TrophyIcon sx={{ fontSize: 36, color: '#CD7F32', mb: 1 }} />
                <Typography variant="h6" fontWeight="bold" gutterBottom>
                  3rd Place
                </Typography>
                <Typography variant="h5" fontWeight="bold">
                  {leaderboard[2]?.studentName}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.5, mt: 1 }}>
                  <Typography variant="h4" fontWeight="bold" color="text.secondary">
                    {leaderboard[2]?.totalStars.toLocaleString()}
                  </Typography>
                  <StarIcon sx={{ color: 'warning.main', fontSize: 32 }} />
                </Box>
              </Paper>
            </Grid>
          )}
        </Grid>
      )}
    </Box>
  );
}
