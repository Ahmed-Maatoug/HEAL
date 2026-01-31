'use client';

import { useState } from 'react';
import { Box, Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Alert } from '@mui/material';
import { PageHeader } from '@/components/ui/PageHeader';
import { DataTable, Column } from '@/components/ui/DataTable';
import { useGetCertificationDaysQuery, useCreateCertificationDayMutation, useUpdateCertificationDayMutation, useDeleteCertificationDayMutation } from '@/api/client';
import { CertificationDay } from '@/types';

export default function CertificationDaysPage() {
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editItem, setEditItem] = useState<CertificationDay | null>(null);
  const [formData, setFormData] = useState({ name: '', nameFr: '', description: '', sequence: 0 });
  const [error, setError] = useState('');

  const { data, isLoading, refetch } = useGetCertificationDaysQuery();
  const [create] = useCreateCertificationDayMutation();
  const [update] = useUpdateCertificationDayMutation();
  const [remove] = useDeleteCertificationDayMutation();

  const columns: Column<CertificationDay>[] = [
    { key: 'id', label: 'ID', width: 80 },
    { key: 'name', label: 'Name' },
    { key: 'nameFr', label: 'Name (French)' },
    { key: 'sequence', label: 'Order', width: 80 },
  ];

  const handleCreate = () => {
    setEditItem(null);
    setFormData({ name: '', nameFr: '', description: '', sequence: 0 });
    setDialogOpen(true);
  };

  const handleEdit = (item: CertificationDay) => {
    setEditItem(item);
    setFormData({ name: item.name, nameFr: item.nameFr || '', description: item.description || '', sequence: item.sequence });
    setDialogOpen(true);
  };

  const handleDelete = async (item: CertificationDay) => {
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
      <PageHeader title="Certification Days" subtitle="Manage certification day categories (Day 1, Day 2)" breadcrumbs={[{ label: 'Certifications' }, { label: 'Days' }]} action={{ label: 'Add Day', onClick: handleCreate }} />
      <DataTable columns={columns} data={paginatedData} loading={isLoading} totalCount={data?.length ?? 0} page={page} pageSize={pageSize} onPageChange={setPage} onPageSizeChange={setPageSize} onEdit={handleEdit} onDelete={handleDelete} />
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editItem ? 'Edit Day' : 'Create Day'}</DialogTitle>
        <DialogContent>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <TextField fullWidth label="Name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} margin="normal" />
          <TextField fullWidth label="Name (French)" value={formData.nameFr} onChange={(e) => setFormData({ ...formData, nameFr: e.target.value })} margin="normal" />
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
