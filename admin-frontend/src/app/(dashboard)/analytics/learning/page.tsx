'use client';

import { Box, Paper, Typography, Skeleton, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, LinearProgress, Chip } from '@mui/material';
import Grid from '@mui/material/Grid2';
import {
  Quiz as QuizIcon,
  Assessment as AssessmentIcon,
  CheckCircle as CheckCircleIcon,
  HelpOutline as HelpIcon,
  Speed as SpeedIcon,
  Timer as TimerIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
} from '@mui/icons-material';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatsCard } from '@/components/ui/StatsCard';
import { useGetLearningStatsQuery, useGetExamScoresTrendQuery, useGetProgressBySpecialtyQuery } from '@/api/client';

export default function LearningAnalyticsPage() {
  const { data: stats, isLoading: statsLoading } = useGetLearningStatsQuery();
  const { data: scoresTrend, isLoading: trendLoading } = useGetExamScoresTrendQuery({ days: 30 });
  const { data: specialtyProgress, isLoading: progressLoading } = useGetProgressBySpecialtyQuery();

  const formatPercentage = (value: number) => `${value.toFixed(1)}%`;
  const formatTime = (minutes: number) => {
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  };

  return (
    <Box>
      <PageHeader
        title="Learning Progress"
        subtitle="Track student learning outcomes and performance"
      />

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Total Exams Taken"
            value={stats?.totalExamsTaken ?? 0}
            icon={<QuizIcon />}
            loading={statsLoading}
            color="primary"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Average Score"
            value={formatPercentage(stats?.averageScore ?? 0)}
            icon={<AssessmentIcon />}
            loading={statsLoading}
            color="secondary"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Pass Rate"
            value={formatPercentage(stats?.passRate ?? 0)}
            icon={<CheckCircleIcon />}
            loading={statsLoading}
            color="success"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Questions Answered"
            value={stats?.totalQuestionsAnswered ?? 0}
            icon={<HelpIcon />}
            loading={statsLoading}
            color="warning"
          />
        </Grid>
      </Grid>

      <Grid container spacing={3} sx={{ mt: 2 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Correct Answer Rate"
            value={formatPercentage(stats?.correctAnswerRate ?? 0)}
            icon={<SpeedIcon />}
            loading={statsLoading}
            color="primary"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Avg Time Per Exam"
            value={formatTime(stats?.averageTimePerExam ?? 0)}
            icon={<TimerIcon />}
            loading={statsLoading}
            color="secondary"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Top Specialty"
            value={stats?.topPerformingSpecialty ?? 'N/A'}
            icon={<TrendingUpIcon />}
            loading={statsLoading}
            color="success"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Needs Improvement"
            value={stats?.lowestPerformingSpecialty ?? 'N/A'}
            icon={<TrendingDownIcon />}
            loading={statsLoading}
            color="error"
          />
        </Grid>
      </Grid>

      <Grid container spacing={3} sx={{ mt: 2 }}>
        <Grid size={{ xs: 12, lg: 6 }}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Exam Scores Trend (Last 30 Days)
            </Typography>
            {trendLoading ? (
              <Skeleton variant="rectangular" height={300} />
            ) : (
              <TableContainer sx={{ maxHeight: 300 }}>
                <Table stickyHeader size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Date</TableCell>
                      <TableCell align="right">Avg Score</TableCell>
                      <TableCell align="right">Exams</TableCell>
                      <TableCell align="right">Trend</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {Array.isArray(scoresTrend) && scoresTrend.slice().reverse().map((item, index) => {
                      const prevScore = scoresTrend[scoresTrend.length - 1 - index - 1]?.averageScore ?? item.averageScore;
                      const change = (item.averageScore ?? 0) - prevScore;
                      return (
                        <TableRow key={item.date}>
                          <TableCell>{item.date ? new Date(item.date).toLocaleDateString() : '-'}</TableCell>
                          <TableCell align="right">{(item.averageScore ?? 0).toFixed(1)}%</TableCell>
                          <TableCell align="right">{item.examCount ?? 0}</TableCell>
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

        <Grid size={{ xs: 12, lg: 6 }}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Progress by Specialty
            </Typography>
            {progressLoading ? (
              <Skeleton variant="rectangular" height={300} />
            ) : (
              <TableContainer sx={{ maxHeight: 300 }}>
                <Table stickyHeader size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Specialty</TableCell>
                      <TableCell align="right">Students</TableCell>
                      <TableCell align="right">Avg Score</TableCell>
                      <TableCell>Progress</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {Array.isArray(specialtyProgress) && specialtyProgress.map((item) => (
                      <TableRow key={item.specialtyId}>
                        <TableCell>{item.specialtyName || 'N/A'}</TableCell>
                        <TableCell align="right">{item.enrolledStudents ?? 0}</TableCell>
                        <TableCell align="right">{(item.averageScore ?? 0).toFixed(1)}%</TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <LinearProgress
                              variant="determinate"
                              value={item.completionRate ?? 0}
                              sx={{ flexGrow: 1, height: 8, borderRadius: 4 }}
                              color={(item.completionRate ?? 0) >= 70 ? 'success' : (item.completionRate ?? 0) >= 40 ? 'warning' : 'error'}
                            />
                            <Typography variant="caption" sx={{ minWidth: 40 }}>
                              {(item.completionRate ?? 0).toFixed(0)}%
                            </Typography>
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Paper>
        </Grid>
      </Grid>

      <Grid container spacing={3} sx={{ mt: 2 }}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Performance Distribution
            </Typography>
            <Box sx={{ mt: 2 }}>
              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                  <Typography variant="body2" color="text.secondary">Excellent (90-100%)</Typography>
                  <Typography variant="body2" fontWeight="medium">15%</Typography>
                </Box>
                <LinearProgress variant="determinate" value={15} color="success" sx={{ height: 8, borderRadius: 4 }} />
              </Box>
              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                  <Typography variant="body2" color="text.secondary">Good (70-89%)</Typography>
                  <Typography variant="body2" fontWeight="medium">45%</Typography>
                </Box>
                <LinearProgress variant="determinate" value={45} color="primary" sx={{ height: 8, borderRadius: 4 }} />
              </Box>
              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                  <Typography variant="body2" color="text.secondary">Average (50-69%)</Typography>
                  <Typography variant="body2" fontWeight="medium">30%</Typography>
                </Box>
                <LinearProgress variant="determinate" value={30} color="warning" sx={{ height: 8, borderRadius: 4 }} />
              </Box>
              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                  <Typography variant="body2" color="text.secondary">Needs Work (&lt;50%)</Typography>
                  <Typography variant="body2" fontWeight="medium">10%</Typography>
                </Box>
                <LinearProgress variant="determinate" value={10} color="error" sx={{ height: 8, borderRadius: 4 }} />
              </Box>
            </Box>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Question Difficulty Analysis
            </Typography>
            <Box sx={{ mt: 2 }}>
              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                  <Typography variant="body2" color="text.secondary">Easy Questions</Typography>
                  <Typography variant="body2" fontWeight="medium">85% correct</Typography>
                </Box>
                <LinearProgress variant="determinate" value={85} color="success" sx={{ height: 8, borderRadius: 4 }} />
              </Box>
              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                  <Typography variant="body2" color="text.secondary">Medium Questions</Typography>
                  <Typography variant="body2" fontWeight="medium">65% correct</Typography>
                </Box>
                <LinearProgress variant="determinate" value={65} color="warning" sx={{ height: 8, borderRadius: 4 }} />
              </Box>
              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                  <Typography variant="body2" color="text.secondary">Hard Questions</Typography>
                  <Typography variant="body2" fontWeight="medium">42% correct</Typography>
                </Box>
                <LinearProgress variant="determinate" value={42} color="error" sx={{ height: 8, borderRadius: 4 }} />
              </Box>
            </Box>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Completion Insights
            </Typography>
            <Box sx={{ mt: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2, pb: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
                <Typography variant="body2" color="text.secondary">Course Completion</Typography>
                <Typography variant="body2" fontWeight="medium">68%</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2, pb: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
                <Typography variant="body2" color="text.secondary">Lesson Completion</Typography>
                <Typography variant="body2" fontWeight="medium">75%</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2, pb: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
                <Typography variant="body2" color="text.secondary">Exam Attempts Rate</Typography>
                <Typography variant="body2" fontWeight="medium">82%</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2" color="text.secondary">Retake Rate</Typography>
                <Typography variant="body2" fontWeight="medium">23%</Typography>
              </Box>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
