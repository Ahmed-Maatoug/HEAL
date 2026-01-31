'use client';

import { useState } from 'react';
import { Box, Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, MenuItem, Alert } from '@mui/material';
import { PageHeader } from '@/components/ui/PageHeader';
import { DataTable, Column } from '@/components/ui/DataTable';
import { useGetModulesQuery, useCreateModuleMutation, useUpdateModuleMutation, useDeleteModuleMutation, useGetSpecialtiesQuery } from '@/api/client';
import { Module } from '@/types';

export default function ModulesPage() {
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editItem, setEditItem] = useState<Module | null>(null);
  const [formData, setFormData] = useState({ specialtyId: 0, title: '', description: '', sequence: 0 });
  const [error, setError] = useState('');

  const { data, isLoading, refetch } = useGetModulesQuery({ page: page + 1, pageSize });
  const { data: specialties } = useGetSpecialtiesQuery({ page: 1, pageSize: 100 });
  const [create] = useCreateModuleMutation();
  const [update] = useUpdateModuleMutation();
  const [remove] = useDeleteModuleMutation();

  const columns: Column<Module>[] = [
    { key: 'id', label: 'ID', width: 80 },
    { key: 'title', label: 'Title' },
    { key: 'specialtyId', label: 'Specialty', render: (row) => specialties?.items?.find(s => s.id === row.specialtyId)?.title || row.specialtyId },
    { key: 'sequence', label: 'Order', width: 80 },
  ];

  const handleCreate = () => {
    setEditItem(null);
    setFormData({ specialtyId: 0, title: '', description: '', sequence: 0 });
    setDialogOpen(true);
  };

  const handleEdit = (item: Module) => {
    setEditItem(item);
    setFormData({ specialtyId: item.specialtyId, title: item.title, description: item.description || '', sequence: item.sequence });
    setDialogOpen(true);
  };

  const handleDelete = async (item: Module) => {
    if (confirm(`Delete module "${item.title}"?`)) {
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
        title="Modules"
        subtitle="Manage course modules"
        breadcrumbs={[{ label: 'Content' }, { label: 'Modules' }]}
        action={{ label: 'Add Module', onClick: handleCreate }}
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
        <DialogTitle>{editItem ? 'Edit Module' : 'Create Module'}</DialogTitle>
        <DialogContent>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <TextField fullWidth select label="Specialty" value={formData.specialtyId} onChange={(e) => setFormData({ ...formData, specialtyId: Number(e.target.value) })} margin="normal">
            {specialties?.items?.map((s) => <MenuItem key={s.id} value={s.id}>{s.title}</MenuItem>)}
          </TextField>
          <TextField fullWidth label="Title" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} margin="normal" />
          <TextField fullWidth label="Description" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} margin="normal" multiline rows={3} />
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
