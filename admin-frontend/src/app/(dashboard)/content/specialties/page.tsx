'use client';

import { useState } from 'react';
import { Box, Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Alert, MenuItem } from '@mui/material';
import { PageHeader } from '@/components/ui/PageHeader';
import { DataTable, Column } from '@/components/ui/DataTable';
import { useGetSpecialtiesQuery, useCreateSpecialtyMutation, useUpdateSpecialtyMutation, useDeleteSpecialtyMutation } from '@/api/client';
import { Specialty } from '@/types';

export default function SpecialtiesPage() {
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editItem, setEditItem] = useState<Specialty | null>(null);
  const [formData, setFormData] = useState<{ code: string; title: string; description: string; status: 'ACTIVE' | 'DRAFT' | 'ARCHIVED'; price: number }>({ code: '', title: '', description: '', status: 'DRAFT', price: 0 });
  const [error, setError] = useState('');

  const { data, isLoading, refetch } = useGetSpecialtiesQuery({ page: page + 1, pageSize });
  const [create] = useCreateSpecialtyMutation();
  const [update] = useUpdateSpecialtyMutation();
  const [remove] = useDeleteSpecialtyMutation();

  const columns: Column<Specialty>[] = [
    { key: 'id', label: 'ID', width: 80 },
    { key: 'code', label: 'Code', width: 100 },
    { key: 'title', label: 'Title' },
    { key: 'status', label: 'Status', width: 100 },
  ];

  const handleCreate = () => {
    setEditItem(null);
    setFormData({ code: '', title: '', description: '', status: 'DRAFT', price: 0 });
    setDialogOpen(true);
  };

  const handleEdit = (item: Specialty) => {
    setEditItem(item);
    setFormData({ code: item.code, title: item.title, description: item.description || '', status: item.status, price: item.price });
    setDialogOpen(true);
  };

  const handleDelete = async (item: Specialty) => {
    if (confirm(`Delete specialty "${item.title}"?`)) {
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
        title="Specialties"
        subtitle="Manage medical specialties"
        breadcrumbs={[{ label: 'Content' }, { label: 'Specialties' }]}
        action={{ label: 'Add Specialty', onClick: handleCreate }}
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
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editItem ? 'Edit Specialty' : 'Create Specialty'}</DialogTitle>
        <DialogContent>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <TextField fullWidth label="Code" value={formData.code} onChange={(e) => setFormData({ ...formData, code: e.target.value })} margin="normal" />
          <TextField fullWidth label="Title" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} margin="normal" />
          <TextField fullWidth label="Description" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} margin="normal" multiline rows={3} />
          <TextField fullWidth select label="Status" value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value as 'ACTIVE' | 'DRAFT' | 'ARCHIVED' })} margin="normal">
            <MenuItem value="DRAFT">Draft</MenuItem>
            <MenuItem value="ACTIVE">Active</MenuItem>
            <MenuItem value="ARCHIVED">Archived</MenuItem>
          </TextField>
          <TextField fullWidth label="Price" type="number" value={formData.price} onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })} margin="normal" />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained">{editItem ? 'Update' : 'Create'}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
