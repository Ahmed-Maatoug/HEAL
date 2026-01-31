'use client';

import { useState } from 'react';
import { Box, Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, MenuItem, Alert, FormControl, InputLabel, Select, Paper, Typography } from '@mui/material';
import { PageHeader } from '@/components/ui/PageHeader';
import { DataTable, Column } from '@/components/ui/DataTable';
import { useGetFlashcardsQuery, useCreateFlashcardMutation, useUpdateFlashcardMutation, useDeleteFlashcardMutation, useGetFlashcardDecksQuery } from '@/api/client';
import { Flashcard } from '@/types';

export default function FlashcardsPage() {
  const [selectedDeckId, setSelectedDeckId] = useState<number>(0);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editItem, setEditItem] = useState<Flashcard | null>(null);
  const [formData, setFormData] = useState({ deckId: 0, front: '', frontFr: '', back: '', backFr: '', sequence: 0 });
  const [error, setError] = useState('');

  const { data: decks } = useGetFlashcardDecksQuery({ page: 1, pageSize: 100 });
  const { data, isLoading, refetch } = useGetFlashcardsQuery(
    { deckId: selectedDeckId, page: page + 1, pageSize },
    { skip: selectedDeckId === 0 }
  );
  const [create] = useCreateFlashcardMutation();
  const [update] = useUpdateFlashcardMutation();
  const [remove] = useDeleteFlashcardMutation();

  const columns: Column<Flashcard>[] = [
    { key: 'id', label: 'ID', width: 80 },
    { key: 'front', label: 'Front', render: (row) => row.front.length > 60 ? row.front.substring(0, 60) + '...' : row.front },
    { key: 'sequence', label: 'Order', width: 80 },
  ];

  const handleCreate = () => {
    setEditItem(null);
    setFormData({ deckId: selectedDeckId || 0, front: '', frontFr: '', back: '', backFr: '', sequence: 0 });
    setDialogOpen(true);
  };

  const handleEdit = (item: Flashcard) => {
    setEditItem(item);
    setFormData({ deckId: item.deckId, front: item.front, frontFr: item.frontFr || '', back: item.back, backFr: item.backFr || '', sequence: item.sequence });
    setDialogOpen(true);
  };

  const handleDelete = async (item: Flashcard) => {
    if (confirm('Delete this flashcard?')) {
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
      <PageHeader title="Flashcards" subtitle="Manage individual flashcards" breadcrumbs={[{ label: 'Flashcards' }, { label: 'Cards' }]} action={selectedDeckId ? { label: 'Add Card', onClick: handleCreate } : undefined} />

      <Paper sx={{ p: 2, mb: 2 }}>
        <FormControl fullWidth size="small">
          <InputLabel>Select Deck</InputLabel>
          <Select value={selectedDeckId} label="Select Deck" onChange={(e) => { setSelectedDeckId(Number(e.target.value)); setPage(0); }}>
            <MenuItem value={0}>-- Select a deck --</MenuItem>
            {decks?.items?.map((d) => <MenuItem key={d.id} value={d.id}>{d.name}</MenuItem>)}
          </Select>
        </FormControl>
      </Paper>

      {selectedDeckId === 0 ? (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography color="text.secondary">Select a deck to view flashcards</Typography>
        </Paper>
      ) : (
        <DataTable columns={columns} data={data?.items ?? []} loading={isLoading} totalCount={data?.totalCount ?? 0} page={page} pageSize={pageSize} onPageChange={setPage} onPageSizeChange={setPageSize} onEdit={handleEdit} onDelete={handleDelete} />
      )}

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>{editItem ? 'Edit Flashcard' : 'Create Flashcard'}</DialogTitle>
        <DialogContent>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <TextField fullWidth select label="Deck" value={formData.deckId} onChange={(e) => setFormData({ ...formData, deckId: Number(e.target.value) })} margin="normal">
            {decks?.items?.map((d) => <MenuItem key={d.id} value={d.id}>{d.name}</MenuItem>)}
          </TextField>
          <TextField fullWidth label="Front" value={formData.front} onChange={(e) => setFormData({ ...formData, front: e.target.value })} margin="normal" multiline rows={3} />
          <TextField fullWidth label="Front (French)" value={formData.frontFr} onChange={(e) => setFormData({ ...formData, frontFr: e.target.value })} margin="normal" multiline rows={3} />
          <TextField fullWidth label="Back" value={formData.back} onChange={(e) => setFormData({ ...formData, back: e.target.value })} margin="normal" multiline rows={3} />
          <TextField fullWidth label="Back (French)" value={formData.backFr} onChange={(e) => setFormData({ ...formData, backFr: e.target.value })} margin="normal" multiline rows={3} />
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
