'use client';

import { useState } from 'react';
import { Box, Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, MenuItem, Alert, FormControlLabel, Switch } from '@mui/material';
import { PageHeader } from '@/components/ui/PageHeader';
import { DataTable, Column } from '@/components/ui/DataTable';
import { useGetLessonsQuery, useCreateLessonMutation, useUpdateLessonMutation, useDeleteLessonMutation, useGetChaptersQuery } from '@/api/client';
import { Lesson } from '@/types';

export default function LessonsPage() {
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editItem, setEditItem] = useState<Lesson | null>(null);
  const [formData, setFormData] = useState<{ chapterId: number; title: string; description: string; sequence: number; mediaType: 'PDF' | 'VIDEO' | 'AUDIO' | 'TEXT' | 'INTERACTIVE'; isMandatory: boolean }>({ chapterId: 0, title: '', description: '', sequence: 0, mediaType: 'TEXT', isMandatory: false });
  const [error, setError] = useState('');

  const { data, isLoading, refetch } = useGetLessonsQuery({ page: page + 1, pageSize });
  const { data: chapters } = useGetChaptersQuery({ page: 1, pageSize: 100 });
  const [create] = useCreateLessonMutation();
  const [update] = useUpdateLessonMutation();
  const [remove] = useDeleteLessonMutation();

  const columns: Column<Lesson>[] = [
    { key: 'id', label: 'ID', width: 80 },
    { key: 'title', label: 'Title' },
    { key: 'chapterId', label: 'Chapter', render: (row) => chapters?.items?.find(c => c.id === row.chapterId)?.title || row.chapterId },
    { key: 'mediaType', label: 'Type', width: 100 },
    { key: 'sequence', label: 'Order', width: 80 },
  ];

  const handleCreate = () => {
    setEditItem(null);
    setFormData({ chapterId: 0, title: '', description: '', sequence: 0, mediaType: 'TEXT' as const, isMandatory: false });
    setDialogOpen(true);
  };

  const handleEdit = (item: Lesson) => {
    setEditItem(item);
    setFormData({ chapterId: item.chapterId, title: item.title, description: item.description || '', sequence: item.sequence, mediaType: item.mediaType, isMandatory: item.isMandatory });
    setDialogOpen(true);
  };

  const handleDelete = async (item: Lesson) => {
    if (confirm(`Delete lesson "${item.title}"?`)) {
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
        title="Lessons"
        subtitle="Manage course lessons"
        breadcrumbs={[{ label: 'Content' }, { label: 'Lessons' }]}
        action={{ label: 'Add Lesson', onClick: handleCreate }}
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

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>{editItem ? 'Edit Lesson' : 'Create Lesson'}</DialogTitle>
        <DialogContent>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <TextField fullWidth select label="Chapter" value={formData.chapterId} onChange={(e) => setFormData({ ...formData, chapterId: Number(e.target.value) })} margin="normal">
            {chapters?.items?.map((c) => <MenuItem key={c.id} value={c.id}>{c.title}</MenuItem>)}
          </TextField>
          <TextField fullWidth label="Title" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} margin="normal" />
          <TextField fullWidth label="Description" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} margin="normal" multiline rows={3} />
          <TextField fullWidth select label="Media Type" value={formData.mediaType} onChange={(e) => setFormData({ ...formData, mediaType: e.target.value as 'PDF' | 'VIDEO' | 'AUDIO' | 'TEXT' | 'INTERACTIVE' })} margin="normal">
            <MenuItem value="TEXT">Text</MenuItem>
            <MenuItem value="PDF">PDF</MenuItem>
            <MenuItem value="VIDEO">Video</MenuItem>
            <MenuItem value="AUDIO">Audio</MenuItem>
            <MenuItem value="INTERACTIVE">Interactive</MenuItem>
          </TextField>
          <TextField fullWidth label="Order" type="number" value={formData.sequence} onChange={(e) => setFormData({ ...formData, sequence: parseInt(e.target.value) || 0 })} margin="normal" />
          <FormControlLabel control={<Switch checked={formData.isMandatory} onChange={(e) => setFormData({ ...formData, isMandatory: e.target.checked })} />} label="Mandatory" sx={{ mt: 1 }} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained">{editItem ? 'Update' : 'Create'}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
