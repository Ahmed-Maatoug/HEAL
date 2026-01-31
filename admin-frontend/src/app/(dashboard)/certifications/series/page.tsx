'use client';

import { useState } from 'react';
import { Box, Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, MenuItem, Alert } from '@mui/material';
import { PageHeader } from '@/components/ui/PageHeader';
import { DataTable, Column } from '@/components/ui/DataTable';
import { useGetCertificationSeriesQuery, useCreateCertificationSeriesMutation, useUpdateCertificationSeriesMutation, useDeleteCertificationSeriesMutation, useGetCertificationSpecialtiesQuery } from '@/api/client';
import { CertificationSeries } from '@/types';

export default function CertificationSeriesPage() {
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editItem, setEditItem] = useState<CertificationSeries | null>(null);
  const [formData, setFormData] = useState<{ certificationSpecialtyId: number; examId: number; name: string; slug: string; description: string; difficulty: 'EASY' | 'MEDIUM' | 'HARD'; sequence: number; isActive: boolean }>({ certificationSpecialtyId: 0, examId: 0, name: '', slug: '', description: '', difficulty: 'MEDIUM', sequence: 0, isActive: true });
  const [error, setError] = useState('');

  const { data, isLoading, refetch } = useGetCertificationSeriesQuery({ page: page + 1, pageSize });
  const { data: specialties } = useGetCertificationSpecialtiesQuery({});
  const [create] = useCreateCertificationSeriesMutation();
  const [update] = useUpdateCertificationSeriesMutation();
  const [remove] = useDeleteCertificationSeriesMutation();

  const columns: Column<CertificationSeries>[] = [
    { key: 'id', label: 'ID', width: 80 },
    { key: 'name', label: 'Name' },
    { key: 'certificationSpecialtyId', label: 'Specialty', render: (row) => specialties?.find(s => s.id === row.certificationSpecialtyId)?.name || row.certificationSpecialtyId },
    { key: 'difficulty', label: 'Difficulty' },
    { key: 'sequence', label: 'Order', width: 80 },
  ];

  const handleCreate = () => {
    setEditItem(null);
    setFormData({ certificationSpecialtyId: 0, examId: 0, name: '', slug: '', description: '', difficulty: 'MEDIUM', sequence: 0, isActive: true });
    setDialogOpen(true);
  };

  const handleEdit = (item: CertificationSeries) => {
    setEditItem(item);
    setFormData({ certificationSpecialtyId: item.certificationSpecialtyId, examId: item.examId, name: item.name, slug: item.slug, description: item.description || '', difficulty: item.difficulty, sequence: item.sequence, isActive: item.isActive });
    setDialogOpen(true);
  };

  const handleDelete = async (item: CertificationSeries) => {
    if (confirm(`Delete "${item.name}"?`)) {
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
      <PageHeader title="Certification Series" subtitle="Manage certification series by year and faculty" breadcrumbs={[{ label: 'Certifications' }, { label: 'Series' }]} action={{ label: 'Add Series', onClick: handleCreate }} />
      <DataTable columns={columns} data={data?.items ?? []} loading={isLoading} totalCount={data?.totalCount ?? 0} page={page} pageSize={pageSize} onPageChange={setPage} onPageSizeChange={setPageSize} onEdit={handleEdit} onDelete={handleDelete} />
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editItem ? 'Edit Series' : 'Create Series'}</DialogTitle>
        <DialogContent>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <TextField fullWidth select label="Specialty" value={formData.certificationSpecialtyId} onChange={(e) => setFormData({ ...formData, certificationSpecialtyId: Number(e.target.value) })} margin="normal">
            {specialties?.map((s) => <MenuItem key={s.id} value={s.id}>{s.name}</MenuItem>)}
          </TextField>
          <TextField fullWidth label="Name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} margin="normal" />
          <TextField fullWidth label="Slug" value={formData.slug} onChange={(e) => setFormData({ ...formData, slug: e.target.value })} margin="normal" />
          <TextField fullWidth select label="Difficulty" value={formData.difficulty} onChange={(e) => setFormData({ ...formData, difficulty: e.target.value as 'EASY' | 'MEDIUM' | 'HARD' })} margin="normal">
            <MenuItem value="EASY">Easy</MenuItem>
            <MenuItem value="MEDIUM">Medium</MenuItem>
            <MenuItem value="HARD">Hard</MenuItem>
          </TextField>
          <TextField fullWidth label="Description" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} margin="normal" multiline rows={2} />
          <TextField fullWidth label="Order" type="number" value={formData.sequence} onChange={(e) => setFormData({ ...formData, sequence: parseInt(e.target.value) || 0 })} margin="normal" />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained">{editItem ? 'Update' : 'Create'}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
