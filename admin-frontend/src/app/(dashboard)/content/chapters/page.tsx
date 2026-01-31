'use client';

import { useState } from 'react';
import { Box, Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, MenuItem, Alert } from '@mui/material';
import { PageHeader } from '@/components/ui/PageHeader';
import { DataTable, Column } from '@/components/ui/DataTable';
import { useGetChaptersQuery, useCreateChapterMutation, useUpdateChapterMutation, useDeleteChapterMutation, useGetModulesQuery } from '@/api/client';
import { Chapter } from '@/types';

export default function ChaptersPage() {
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editItem, setEditItem] = useState<Chapter | null>(null);
  const [formData, setFormData] = useState({ moduleId: 0, title: '', description: '', sequence: 0 });
  const [error, setError] = useState('');

  const { data, isLoading, refetch } = useGetChaptersQuery({ page: page + 1, pageSize });
  const { data: modules } = useGetModulesQuery({ page: 1, pageSize: 100 });
  const [create] = useCreateChapterMutation();
  const [update] = useUpdateChapterMutation();
  const [remove] = useDeleteChapterMutation();

  const columns: Column<Chapter>[] = [
    { key: 'id', label: 'ID', width: 80 },
    { key: 'title', label: 'Title' },
    { key: 'moduleId', label: 'Module', render: (row) => modules?.items?.find(m => m.id === row.moduleId)?.title || row.moduleId },
    { key: 'sequence', label: 'Order', width: 80 },
  ];

  const handleCreate = () => {
    setEditItem(null);
    setFormData({ moduleId: 0, title: '', description: '', sequence: 0 });
    setDialogOpen(true);
  };

  const handleEdit = (item: Chapter) => {
    setEditItem(item);
    setFormData({ moduleId: item.moduleId, title: item.title, description: item.description || '', sequence: item.sequence });
    setDialogOpen(true);
  };

  const handleDelete = async (item: Chapter) => {
    if (confirm(`Delete chapter "${item.title}"?`)) {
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
        title="Chapters"
        subtitle="Manage course chapters"
        breadcrumbs={[{ label: 'Content' }, { label: 'Chapters' }]}
        action={{ label: 'Add Chapter', onClick: handleCreate }}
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
        <DialogTitle>{editItem ? 'Edit Chapter' : 'Create Chapter'}</DialogTitle>
        <DialogContent>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <TextField fullWidth select label="Module" value={formData.moduleId} onChange={(e) => setFormData({ ...formData, moduleId: Number(e.target.value) })} margin="normal">
            {modules?.items?.map((m) => <MenuItem key={m.id} value={m.id}>{m.title}</MenuItem>)}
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
