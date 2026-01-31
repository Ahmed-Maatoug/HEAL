'use client';

import { useState } from 'react';
import { Box, Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, MenuItem, Alert, FormControlLabel, Switch } from '@mui/material';
import { PageHeader } from '@/components/ui/PageHeader';
import { DataTable, Column } from '@/components/ui/DataTable';
import { useGetFlashcardDecksQuery, useCreateFlashcardDeckMutation, useUpdateFlashcardDeckMutation, useDeleteFlashcardDeckMutation, useGetModulesQuery, useGetChaptersQuery } from '@/api/client';
import { FlashcardDeck } from '@/types';

export default function FlashcardDecksPage() {
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editItem, setEditItem] = useState<FlashcardDeck | null>(null);
  const [formData, setFormData] = useState({ moduleId: 0, chapterId: 0, name: '', nameFr: '', description: '', isPublished: false });
  const [error, setError] = useState('');

  const { data, isLoading, refetch } = useGetFlashcardDecksQuery({ page: page + 1, pageSize });
  const { data: modules } = useGetModulesQuery({ page: 1, pageSize: 100 });
  const { data: chapters } = useGetChaptersQuery({ page: 1, pageSize: 200 });
  const [create] = useCreateFlashcardDeckMutation();
  const [update] = useUpdateFlashcardDeckMutation();
  const [remove] = useDeleteFlashcardDeckMutation();

  const columns: Column<FlashcardDeck>[] = [
    { key: 'id', label: 'ID', width: 80 },
    { key: 'name', label: 'Name' },
    { key: 'moduleId', label: 'Module', render: (row) => modules?.items?.find(m => m.id === row.moduleId)?.title || '-' },
    { key: 'cardCount', label: 'Cards', width: 80 },
  ];

  const handleCreate = () => {
    setEditItem(null);
    setFormData({ moduleId: 0, chapterId: 0, name: '', nameFr: '', description: '', isPublished: false });
    setDialogOpen(true);
  };

  const handleEdit = (item: FlashcardDeck) => {
    setEditItem(item);
    setFormData({ moduleId: item.moduleId || 0, chapterId: item.chapterId || 0, name: item.name, nameFr: item.nameFr || '', description: item.description || '', isPublished: item.isPublished || false });
    setDialogOpen(true);
  };

  const handleDelete = async (item: FlashcardDeck) => {
    if (confirm(`Delete deck "${item.name}"?`)) {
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
      <PageHeader title="Flashcard Decks" subtitle="Manage flashcard decks" breadcrumbs={[{ label: 'Flashcards' }, { label: 'Decks' }]} action={{ label: 'Add Deck', onClick: handleCreate }} />
      <DataTable columns={columns} data={data?.items ?? []} loading={isLoading} totalCount={data?.totalCount ?? 0} page={page} pageSize={pageSize} onPageChange={setPage} onPageSizeChange={setPageSize} onEdit={handleEdit} onDelete={handleDelete} />
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editItem ? 'Edit Deck' : 'Create Deck'}</DialogTitle>
        <DialogContent>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <TextField fullWidth label="Name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} margin="normal" />
          <TextField fullWidth label="Name (French)" value={formData.nameFr} onChange={(e) => setFormData({ ...formData, nameFr: e.target.value })} margin="normal" />
          <TextField fullWidth select label="Module" value={formData.moduleId} onChange={(e) => setFormData({ ...formData, moduleId: Number(e.target.value) })} margin="normal">
            <MenuItem value={0}>None</MenuItem>
            {modules?.items?.map((m) => <MenuItem key={m.id} value={m.id}>{m.title}</MenuItem>)}
          </TextField>
          <TextField fullWidth select label="Chapter" value={formData.chapterId} onChange={(e) => setFormData({ ...formData, chapterId: Number(e.target.value) })} margin="normal">
            <MenuItem value={0}>None</MenuItem>
            {chapters?.items?.map((c) => <MenuItem key={c.id} value={c.id}>{c.title}</MenuItem>)}
          </TextField>
          <TextField fullWidth label="Description" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} margin="normal" multiline rows={2} />
          <FormControlLabel control={<Switch checked={formData.isPublished} onChange={(e) => setFormData({ ...formData, isPublished: e.target.checked })} />} label="Published" sx={{ mt: 1 }} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained">{editItem ? 'Update' : 'Create'}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
