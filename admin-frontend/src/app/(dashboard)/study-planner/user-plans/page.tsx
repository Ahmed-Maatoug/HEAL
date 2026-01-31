'use client';

import { useState } from 'react';
import {
  Box, Paper, Typography, Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, TablePagination, Chip, IconButton, Skeleton, Dialog, DialogTitle,
  DialogContent, DialogActions, Button, LinearProgress
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import {
  Visibility as ViewIcon,
  CalendarMonth as CalendarIcon,
  CheckCircle as CheckIcon,
  Schedule as ScheduleIcon,
} from '@mui/icons-material';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatsCard } from '@/components/ui/StatsCard';
import { useGetStudyPlansQuery, useGetStudyTasksQuery } from '@/api/client';
import type { StudyPlan, StudyTask } from '@/types';

const taskStatusColors = {
  PENDING: 'default' as const,
  IN_PROGRESS: 'warning' as const,
  COMPLETED: 'success' as const,
  SKIPPED: 'error' as const,
};

export default function UserPlansPage() {
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  const { data, isLoading } = useGetStudyPlansQuery({ page: page + 1, pageSize });

  const [selectedPlan, setSelectedPlan] = useState<StudyPlan | null>(null);
  const [tasksDialogOpen, setTasksDialogOpen] = useState(false);

  const { data: tasks, isLoading: tasksLoading } = useGetStudyTasksQuery(selectedPlan?.id!, {
    skip: !selectedPlan?.id,
  });

  const handleViewTasks = (plan: StudyPlan) => {
    setSelectedPlan(plan);
    setTasksDialogOpen(true);
  };

  const activePlans = data?.items.filter(p => p.isActive).length ?? 0;
  const completedPlans = data?.items.filter(p => p.completedTasksCount === p.totalTasksCount).length ?? 0;

  return (
    <Box>
      <PageHeader
        title="User Study Plans"
        subtitle="Monitor student study plans and progress"
      />

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Total Plans"
            value={data?.totalCount ?? 0}
            icon={<CalendarIcon />}
            loading={isLoading}
            color="primary"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Active Plans"
            value={activePlans}
            icon={<ScheduleIcon />}
            loading={isLoading}
            color="success"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Completed Plans"
            value={completedPlans}
            icon={<CheckIcon />}
            loading={isLoading}
            color="secondary"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Avg Completion"
            value={`${data?.items.length ? Math.round(data.items.reduce((sum, p) => sum + (p.completedTasksCount / p.totalTasksCount) * 100, 0) / data.items.length) : 0}%`}
            icon={<CheckIcon />}
            loading={isLoading}
            color="warning"
          />
        </Grid>
      </Grid>

      <Paper>
        {isLoading ? (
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
                    <TableCell>Student</TableCell>
                    <TableCell>Plan Name</TableCell>
                    <TableCell>Template</TableCell>
                    <TableCell>Progress</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Period</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {data?.items.map((plan) => {
                    const progress = plan.totalTasksCount > 0
                      ? Math.round((plan.completedTasksCount / plan.totalTasksCount) * 100)
                      : 0;
                    return (
                      <TableRow key={plan.id} hover>
                        <TableCell>
                          <Box>
                            <Typography variant="body2" fontWeight="medium">
                              {plan.studentName}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {plan.studentEmail}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" fontWeight="medium">
                            {plan.name}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary">
                            {plan.template?.name || 'Custom'}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 150 }}>
                            <LinearProgress
                              variant="determinate"
                              value={progress}
                              sx={{ flexGrow: 1, height: 8, borderRadius: 4 }}
                              color={progress === 100 ? 'success' : progress > 50 ? 'primary' : 'warning'}
                            />
                            <Typography variant="caption" sx={{ minWidth: 35 }}>
                              {progress}%
                            </Typography>
                          </Box>
                          <Typography variant="caption" color="text.secondary">
                            {plan.completedTasksCount}/{plan.totalTasksCount} tasks
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={plan.isActive ? 'Active' : 'Inactive'}
                            color={plan.isActive ? 'success' : 'default'}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">
                            {new Date(plan.startDate).toLocaleDateString()} - {new Date(plan.endDate).toLocaleDateString()}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <IconButton size="small" onClick={() => handleViewTasks(plan)} title="View Tasks">
                            <ViewIcon fontSize="small" />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination
              component="div"
              count={data?.totalCount ?? 0}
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

      <Dialog open={tasksDialogOpen} onClose={() => setTasksDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          Study Plan Tasks - {selectedPlan?.name}
        </DialogTitle>
        <DialogContent>
          {tasksLoading ? (
            <Box sx={{ py: 2 }}>
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} variant="rectangular" height={50} sx={{ mb: 1 }} />
              ))}
            </Box>
          ) : tasks?.length ? (
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>#</TableCell>
                    <TableCell>Task</TableCell>
                    <TableCell>Type</TableCell>
                    <TableCell>Scheduled</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Completed</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {tasks.map((task) => (
                    <TableRow key={task.id}>
                      <TableCell>{task.sequence}</TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight="medium">
                          {task.title}
                        </Typography>
                        {task.description && (
                          <Typography variant="caption" color="text.secondary">
                            {task.description}
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        <Chip label={task.taskType} size="small" variant="outlined" />
                      </TableCell>
                      <TableCell>
                        {new Date(task.scheduledDate).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={task.status}
                          size="small"
                          color={taskStatusColors[task.status]}
                        />
                      </TableCell>
                      <TableCell>
                        {task.completedAt ? new Date(task.completedAt).toLocaleDateString() : '-'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          ) : (
            <Typography variant="body2" color="text.secondary" sx={{ py: 4, textAlign: 'center' }}>
              No tasks found for this plan
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setTasksDialogOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
