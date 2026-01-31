'use client';

import { Paper, Box, Typography, Skeleton } from '@mui/material';
import { TrendingUp, TrendingDown } from '@mui/icons-material';

interface StatsCardProps {
  title: string;
  value: number | string;
  icon: React.ReactNode;
  trend?: number;
  loading?: boolean;
  color?: 'primary' | 'secondary' | 'success' | 'warning' | 'error';
}

export function StatsCard({
  title,
  value,
  icon,
  trend,
  loading = false,
  color = 'primary',
}: StatsCardProps) {
  const colorMap = {
    primary: { bg: '#eff6ff', fg: '#2563eb' },
    secondary: { bg: '#f5f3ff', fg: '#7c3aed' },
    success: { bg: '#f0fdf4', fg: '#16a34a' },
    warning: { bg: '#fffbeb', fg: '#d97706' },
    error: { bg: '#fef2f2', fg: '#dc2626' },
  };

  const colors = colorMap[color];

  return (
    <Paper sx={{ p: 3, height: '100%' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
        <Box
          sx={{
            width: 48,
            height: 48,
            borderRadius: 2,
            bgcolor: colors.bg,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: colors.fg,
          }}
        >
          {icon}
        </Box>
        {trend !== undefined && !loading && (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.5,
              color: trend >= 0 ? 'success.main' : 'error.main',
            }}
          >
            {trend >= 0 ? (
              <TrendingUp fontSize="small" />
            ) : (
              <TrendingDown fontSize="small" />
            )}
            <Typography variant="body2" fontWeight="medium">
              {Math.abs(trend)}%
            </Typography>
          </Box>
        )}
      </Box>

      {loading ? (
        <>
          <Skeleton variant="text" width={80} height={40} />
          <Skeleton variant="text" width={120} />
        </>
      ) : (
        <>
          <Typography variant="h4" fontWeight="bold">
            {typeof value === 'number' ? value.toLocaleString() : value}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {title}
          </Typography>
        </>
      )}
    </Paper>
  );
}
