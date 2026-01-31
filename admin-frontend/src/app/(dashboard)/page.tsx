'use client';

import { Box } from '@mui/material';
import Grid from '@mui/material/Grid2';
import {
  People as PeopleIcon,
  School as SchoolIcon,
  Quiz as QuizIcon,
  CardMembership as CertIcon,
} from '@mui/icons-material';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatsCard } from '@/components/ui/StatsCard';
import { useGetDashboardStatsQuery } from '@/api/client';

export default function DashboardPage() {
  const { data: stats, isLoading } = useGetDashboardStatsQuery();

  return (
    <Box>
      <PageHeader
        title="Dashboard"
        subtitle="Overview of your medical education platform"
      />

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Total Users"
            value={stats?.totalUsers ?? 0}
            icon={<PeopleIcon />}
            loading={isLoading}
            color="primary"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Active Students"
            value={stats?.activeStudents ?? 0}
            icon={<SchoolIcon />}
            loading={isLoading}
            color="secondary"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Total Questions"
            value={stats?.totalQuestions ?? 0}
            icon={<QuizIcon />}
            loading={isLoading}
            color="success"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Total Exams"
            value={stats?.totalExams ?? 0}
            icon={<CertIcon />}
            loading={isLoading}
            color="warning"
          />
        </Grid>
      </Grid>

      <Grid container spacing={3} sx={{ mt: 2 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Specialties"
            value={stats?.totalSpecialties ?? 0}
            icon={<SchoolIcon />}
            loading={isLoading}
            color="primary"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Modules"
            value={stats?.totalModules ?? 0}
            icon={<SchoolIcon />}
            loading={isLoading}
            color="secondary"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Chapters"
            value={stats?.totalChapters ?? 0}
            icon={<SchoolIcon />}
            loading={isLoading}
            color="success"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Lessons"
            value={stats?.totalLessons ?? 0}
            icon={<SchoolIcon />}
            loading={isLoading}
            color="warning"
          />
        </Grid>
      </Grid>
    </Box>
  );
}
