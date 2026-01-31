'use client';

import { useState } from 'react';
import { Box, Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, MenuItem, Alert, FormControlLabel, Switch } from '@mui/material';
import { PageHeader } from '@/components/ui/PageHeader';
import { DataTable, Column } from '@/components/ui/DataTable';
import { useGetCertificationSpecialtiesQuery, useCreateCertificationSpecialtyMutation, useUpdateCertificationSpecialtyMutation, useDeleteCertificationSpecialtyMutation, useGetCertificationDaysQuery } from '@/api/client';
import { CertificationSpecialty } from '@/types';

export default function CertificationSpecialtiesPage() {
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editItem, setEditItem] = useState<CertificationSpecialty | null>(null);
  const [formData, setFormData] = useState({ dayId: 0, name: '', slug: '', description: '', sequence: 0, isActive: true });
  const [error, setError] = useState('');

  const { data, isLoading, refetch } = useGetCertificationSpecialtiesQuery({});
  const { data: days } = useGetCertificationDaysQuery();
  const [create] = useCreateCertificationSpecialtyMutation();
  const [update] = useUpdateCertificationSpecialtyMutation();
  const [remove] = useDeleteCertificationSpecialtyMutation();

  const columns: Column<CertificationSpecialty>[] = [
    { key: 'id', label: 'ID', width: 80 },
    { key: 'name', label: 'Name' },
    { key: 'dayId', label: 'Day', render: (row) => days?.find(d => d.id === row.dayId)?.name || row.dayId },
    { key: 'sequence', label: 'Order', width: 80 },
    { key: 'isActive', label: 'Active', render: (row) => row.isActive ? 'Yes' : 'No' },
  ];

  const handleCreate = () => {
    setEditItem(null);
    setFormData({ dayId: 0, name: '', slug: '', description: '', sequence: 0, isActive: true });
    setDialogOpen(true);
  };

  const handleEdit = (item: CertificationSpecialty) => {
    setEditItem(item);
    setFormData({ dayId: item.dayId, name: item.name, slug: item.slug, description: item.description || '', sequence: item.sequence, isActive: item.isActive });
    setDialogOpen(true);
  };

  const handleDelete = async (item: CertificationSpecialty) => {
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

  // Client-side pagination for non-paginated API
  const paginatedData = data?.slice(page * pageSize, (page + 1) * pageSize) ?? [];

  return (
    <Box>
      <PageHeader title="Certification Specialties" subtitle="Manage certification specialty categories" breadcrumbs={[{ label: 'Certifications' }, { label: 'Specialties' }]} action={{ label: 'Add Specialty', onClick: handleCreate }} />
      <DataTable columns={columns} data={paginatedData} loading={isLoading} totalCount={data?.length ?? 0} page={page} pageSize={pageSize} onPageChange={setPage} onPageSizeChange={setPageSize} onEdit={handleEdit} onDelete={handleDelete} />
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editItem ? 'Edit Specialty' : 'Create Specialty'}</DialogTitle>
        <DialogContent>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <TextField fullWidth select label="Day" value={formData.dayId} onChange={(e) => setFormData({ ...formData, dayId: Number(e.target.value) })} margin="normal">
            {days?.map((d) => <MenuItem key={d.id} value={d.id}>{d.name}</MenuItem>)}
          </TextField>
          <TextField fullWidth label="Name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} margin="normal" />
          <TextField fullWidth label="Slug" value={formData.slug} onChange={(e) => setFormData({ ...formData, slug: e.target.value })} margin="normal" />
          <TextField fullWidth label="Description" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} margin="normal" multiline rows={2} />
          <TextField fullWidth label="Order" type="number" value={formData.sequence} onChange={(e) => setFormData({ ...formData, sequence: parseInt(e.target.value) || 0 })} margin="normal" />
          <FormControlLabel control={<Switch checked={formData.isActive} onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })} />} label="Active" sx={{ mt: 1 }} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained">{editItem ? 'Update' : 'Create'}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
