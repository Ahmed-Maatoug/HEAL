'use client';

import { useState } from 'react';
import { Box, Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, MenuItem, Alert, Chip } from '@mui/material';
import { useRouter } from 'next/navigation';
import { PageHeader } from '@/components/ui/PageHeader';
import { DataTable, Column } from '@/components/ui/DataTable';
import { useGetExamsQuery, useCreateExamMutation, useUpdateExamMutation, useDeleteExamMutation, useGetSpecialtiesQuery, useGetModulesQuery } from '@/api/client';
import { Exam, ExamType, ContentStatus } from '@/types';

export default function ExamsPage() {
  const router = useRouter();
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editItem, setEditItem] = useState<Exam | null>(null);
  const [formData, setFormData] = useState<{
    specialtyId: number;
    moduleId: number;
    title: string;
    description: string;
    examType: ExamType;
    timeLimitMinutes: number;
    maxScore: number;
    passingScore: number;
    status: ContentStatus;
  }>({
    specialtyId: 0, moduleId: 0, title: '', description: '',
    examType: 'QUIZ', timeLimitMinutes: 60, maxScore: 100, passingScore: 50, status: 'DRAFT'
  });
  const [error, setError] = useState('');

  const { data, isLoading, refetch } = useGetExamsQuery({ page: page + 1, pageSize });
  const { data: specialties } = useGetSpecialtiesQuery({ page: 1, pageSize: 100 });
  const { data: modules } = useGetModulesQuery({ page: 1, pageSize: 100 });
  const [create] = useCreateExamMutation();
  const [update] = useUpdateExamMutation();
  const [remove] = useDeleteExamMutation();

  const columns: Column<Exam>[] = [
    { key: 'id', label: 'ID', width: 80 },
    { key: 'title', label: 'Title' },
    { key: 'examType', label: 'Type', render: (row) => <Chip label={row.examType} size="small" /> },
    { key: 'timeLimitMinutes', label: 'Duration', render: (row) => `${row.timeLimitMinutes || 0} min` },
    { key: 'status', label: 'Status', render: (row) => <Chip label={row.status} size="small" color={row.status === 'ACTIVE' ? 'success' : row.status === 'DRAFT' ? 'warning' : 'default'} /> },
    { key: 'questionCount', label: 'Questions', width: 100 },
  ];

  const handleCreate = () => {
    setEditItem(null);
    setFormData({ specialtyId: 0, moduleId: 0, title: '', description: '', examType: 'QUIZ', timeLimitMinutes: 60, maxScore: 100, passingScore: 50, status: 'DRAFT' });
    setDialogOpen(true);
  };

  const handleView = (item: Exam) => {
    router.push(`/qcm/exams/${item.id}`);
  };

  const handleEdit = (item: Exam) => {
    setEditItem(item);
    setFormData({
      specialtyId: item.specialtyId || 0, moduleId: item.moduleId || 0,
      title: item.title, description: item.description || '',
      examType: item.examType, timeLimitMinutes: item.timeLimitMinutes || 60,
      maxScore: item.maxScore, passingScore: item.passingScore, status: item.status
    });
    setDialogOpen(true);
  };

  const handleDelete = async (item: Exam) => {
    if (confirm(`Delete exam "${item.title}"?`)) {
      await remove(item.id);
      refetch();
    }
  };

  const handleSubmit = async () => {
    setError('');
    try {
      if (editItem) {
        await update({ id: editItem.id, ...formData }).unwrap();
      } else {
        await create(formData).unwrap();
      }
      setDialogOpen(false);
      refetch();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Operation failed');
    }
  };

  return (
    <Box>
      <PageHeader
        title="Exams"
        subtitle="Manage QCM exams"
        breadcrumbs={[{ label: 'QCM' }, { label: 'Exams' }]}
        action={{ label: 'Add Exam', onClick: handleCreate }}
      />

      <DataTable
        columns={columns}
        data={data?.items ?? []}
        loading={isLoading}
        totalCount={data?.totalCount ?? 0}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        onView={handleView}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editItem ? 'Edit Exam' : 'Create Exam'}</DialogTitle>
        <DialogContent>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <TextField fullWidth label="Title" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} margin="normal" />
          <TextField fullWidth label="Description" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} margin="normal" multiline rows={2} />
          <TextField fullWidth select label="Specialty" value={formData.specialtyId} onChange={(e) => setFormData({ ...formData, specialtyId: Number(e.target.value) })} margin="normal">
            <MenuItem value={0}>None</MenuItem>
            {specialties?.items?.map((s) => <MenuItem key={s.id} value={s.id}>{s.title}</MenuItem>)}
          </TextField>
          <TextField fullWidth select label="Module" value={formData.moduleId} onChange={(e) => setFormData({ ...formData, moduleId: Number(e.target.value) })} margin="normal">
            <MenuItem value={0}>None</MenuItem>
            {modules?.items?.map((m) => <MenuItem key={m.id} value={m.id}>{m.title}</MenuItem>)}
          </TextField>
          <TextField fullWidth select label="Type" value={formData.examType} onChange={(e) => setFormData({ ...formData, examType: e.target.value as ExamType })} margin="normal">
            <MenuItem value="QUIZ">Quiz</MenuItem>
            <MenuItem value="MODULE_EXAM">Module Exam</MenuItem>
            <MenuItem value="CHAPTER_EXAM">Chapter Exam</MenuItem>
            <MenuItem value="PRACTICE_EXAM">Practice Exam</MenuItem>
            <MenuItem value="MOCK_EXAM">Mock Exam</MenuItem>
            <MenuItem value="FINAL_EXAM">Final Exam</MenuItem>
            <MenuItem value="OBJECTIVE_SERIES">Objective Series</MenuItem>
            <MenuItem value="CERTIFICATION_SERIES">Certification Series</MenuItem>
          </TextField>
          <TextField fullWidth select label="Status" value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value as ContentStatus })} margin="normal">
            <MenuItem value="DRAFT">Draft</MenuItem>
            <MenuItem value="ACTIVE">Active</MenuItem>
            <MenuItem value="ARCHIVED">Archived</MenuItem>
          </TextField>
          <TextField fullWidth label="Time Limit (minutes)" type="number" value={formData.timeLimitMinutes} onChange={(e) => setFormData({ ...formData, timeLimitMinutes: parseInt(e.target.value) || 60 })} margin="normal" />
          <TextField fullWidth label="Max Score" type="number" value={formData.maxScore} onChange={(e) => setFormData({ ...formData, maxScore: parseInt(e.target.value) || 100 })} margin="normal" />
          <TextField fullWidth label="Passing Score (%)" type="number" value={formData.passingScore} onChange={(e) => setFormData({ ...formData, passingScore: parseInt(e.target.value) || 50 })} margin="normal" />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained">{editItem ? 'Update' : 'Create'}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
