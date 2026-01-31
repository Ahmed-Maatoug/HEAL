'use client';

import { useState } from 'react';
import {
  Box, Paper, Typography, Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, TablePagination, Chip, IconButton, Skeleton, Dialog, DialogTitle,
  DialogContent, DialogActions, Button
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import {
  Visibility as ViewIcon,
  Note as NoteIcon,
  Star as StarIcon,
  Person as PersonIcon,
  PushPin as PinIcon,
} from '@mui/icons-material';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatsCard } from '@/components/ui/StatsCard';
import { useGetNotesQuery, useGetNoteQuery } from '@/api/client';
import type { Note } from '@/types';

export default function NotebooksPage() {
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  const { data, isLoading } = useGetNotesQuery({ page: page + 1, pageSize });

  const [selectedNoteId, setSelectedNoteId] = useState<number | null>(null);
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);

  const { data: selectedNote, isLoading: noteLoading } = useGetNoteQuery(selectedNoteId!, {
    skip: !selectedNoteId,
  });

  const handleViewNote = (noteId: number) => {
    setSelectedNoteId(noteId);
    setDetailsDialogOpen(true);
  };

  const favoriteCount = data?.items.filter(n => n.isFavorite).length ?? 0;
  const pinnedCount = data?.items.filter(n => n.isPinned).length ?? 0;
  const uniqueStudents = new Set(data?.items.map(n => n.studentId)).size;

  return (
    <Box>
      <PageHeader
        title="Student Notebooks"
        subtitle="Monitor student notes and notebooks"
      />

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Total Notes"
            value={data?.totalCount ?? 0}
            icon={<NoteIcon />}
            loading={isLoading}
            color="primary"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Pinned Notes"
            value={pinnedCount}
            icon={<PinIcon />}
            loading={isLoading}
            color="secondary"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Favorite Notes"
            value={favoriteCount}
            icon={<StarIcon />}
            loading={isLoading}
            color="warning"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Students with Notes"
            value={uniqueStudents}
            icon={<PersonIcon />}
            loading={isLoading}
            color="success"
          />
        </Grid>
      </Grid>

      <Paper>
        {isLoading ? (
          <Box sx={{ p: 2 }}>
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} variant="rectangular" height={60} sx={{ mb: 1 }} />
            ))}
          </Box>
        ) : (
          <>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Student</TableCell>
                    <TableCell>Title</TableCell>
                    <TableCell>Lesson/Chapter</TableCell>
                    <TableCell>Tags</TableCell>
                    <TableCell align="center">Status</TableCell>
                    <TableCell>Created</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {data?.items.map((note) => (
                    <TableRow key={note.id} hover>
                      <TableCell>
                        <Box>
                          <Typography variant="body2" fontWeight="medium">
                            {note.studentName}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {note.studentEmail}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Box
                            sx={{
                              width: 12,
                              height: 12,
                              borderRadius: '50%',
                              bgcolor: note.color || '#ffffff',
                              border: '1px solid',
                              borderColor: 'divider',
                              flexShrink: 0,
                            }}
                          />
                          <Typography variant="body2" fontWeight="medium" sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {note.title}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary">
                          {note.lessonTitle || note.chapterTitle || 'General'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                          {note.tags?.slice(0, 2).map((tag, i) => (
                            <Chip key={i} label={tag} size="small" variant="outlined" />
                          ))}
                          {(note.tags?.length ?? 0) > 2 && (
                            <Chip label={`+${note.tags!.length - 2}`} size="small" variant="outlined" />
                          )}
                        </Box>
                      </TableCell>
                      <TableCell align="center">
                        <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
                          {note.isPinned && <PinIcon fontSize="small" sx={{ color: 'info.main' }} />}
                          {note.isFavorite && <StarIcon fontSize="small" sx={{ color: 'warning.main' }} />}
                        </Box>
                      </TableCell>
                      <TableCell>
                        {new Date(note.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell align="right">
                        <IconButton size="small" onClick={() => handleViewNote(note.id)} title="View Details">
                          <ViewIcon fontSize="small" />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination
              component="div"
              count={data?.totalCount ?? 0}
              page={page}
              onPageChange={(_, newPage) => setPage(newPage)}
              rowsPerPage={pageSize}
              onRowsPerPageChange={(e) => {
                setPageSize(parseInt(e.target.value, 10));
                setPage(0);
              }}
              rowsPerPageOptions={[10, 25, 50]}
            />
          </>
        )}
      </Paper>

      <Dialog open={detailsDialogOpen} onClose={() => setDetailsDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box
              sx={{
                width: 16,
                height: 16,
                borderRadius: '50%',
                bgcolor: selectedNote?.color || '#ffffff',
                border: '1px solid',
                borderColor: 'divider',
              }}
            />
            {selectedNote?.title}
            {selectedNote?.isPinned && <PinIcon sx={{ color: 'info.main' }} />}
            {selectedNote?.isFavorite && <StarIcon sx={{ color: 'warning.main' }} />}
          </Box>
        </DialogTitle>
        <DialogContent>
          {noteLoading ? (
            <Box sx={{ py: 2 }}>
              <Skeleton variant="rectangular" height={200} />
            </Box>
          ) : selectedNote ? (
            <Box sx={{ mt: 1 }}>
              <Box sx={{ mb: 3, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 6 }}>
                    <Typography variant="caption" color="text.secondary">Student</Typography>
                    <Typography variant="body2">{selectedNote.studentName}</Typography>
                    <Typography variant="caption" color="text.secondary">{selectedNote.studentEmail}</Typography>
                  </Grid>
                  <Grid size={{ xs: 6 }}>
                    <Typography variant="caption" color="text.secondary">Created</Typography>
                    <Typography variant="body2">
                      {new Date(selectedNote.createdAt).toLocaleString()}
                    </Typography>
                  </Grid>
                  <Grid size={{ xs: 6 }}>
                    <Typography variant="caption" color="text.secondary">Last Updated</Typography>
                    <Typography variant="body2">
                      {new Date(selectedNote.updatedAt).toLocaleString()}
                    </Typography>
                  </Grid>
                  <Grid size={{ xs: 6 }}>
                    <Typography variant="caption" color="text.secondary">Location</Typography>
                    <Typography variant="body2">
                      {selectedNote.lessonTitle || selectedNote.chapterTitle || 'General'}
                    </Typography>
                  </Grid>
                </Grid>
              </Box>

              {selectedNote.tags && selectedNote.tags.length > 0 && (
                <Box sx={{ mb: 2 }}>
                  <Typography variant="caption" color="text.secondary" gutterBottom>Tags</Typography>
                  <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mt: 0.5 }}>
                    {selectedNote.tags.map((tag, i) => (
                      <Chip key={i} label={tag} size="small" />
                    ))}
                  </Box>
                </Box>
              )}

              <Typography variant="caption" color="text.secondary">Content</Typography>
              <Paper variant="outlined" sx={{ p: 2, mt: 0.5, maxHeight: 300, overflow: 'auto' }}>
                <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                  {selectedNote.content}
                </Typography>
              </Paper>
            </Box>
          ) : null}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailsDialogOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
