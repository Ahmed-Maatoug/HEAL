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
  AccountTree as MindMapIcon,
  People as PeopleIcon,
  BubbleChart as NodesIcon,
} from '@mui/icons-material';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatsCard } from '@/components/ui/StatsCard';
import { useGetMindMapsQuery } from '@/api/client';
import type { MindMap } from '@/types';

export default function UserMindMapsPage() {
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [selectedMap, setSelectedMap] = useState<MindMap | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  const { data, isLoading } = useGetMindMapsQuery({
    page: page + 1,
    pageSize,
  });

  const handleViewMap = (map: MindMap) => {
    setSelectedMap(map);
    setPreviewOpen(true);
  };

  const publishedCount = data?.items.filter(m => m.isPublished).length ?? 0;
  const totalViews = data?.items.reduce((sum, m) => sum + m.viewCount, 0) ?? 0;
  const totalNodes = data?.items.reduce((sum, m) => sum + (m.nodeCount || 0), 0) ?? 0;

  return (
    <Box>
      <PageHeader
        title="User Mind Maps"
        subtitle="Monitor student-created mind maps"
      />

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Total Mind Maps"
            value={data?.totalCount ?? 0}
            icon={<MindMapIcon />}
            loading={isLoading}
            color="primary"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Public Maps"
            value={publishedCount}
            icon={<PeopleIcon />}
            loading={isLoading}
            color="success"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Total Views"
            value={totalViews}
            icon={<ViewIcon />}
            loading={isLoading}
            color="secondary"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Total Nodes"
            value={totalNodes}
            icon={<NodesIcon />}
            loading={isLoading}
            color="warning"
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
                    <TableCell>Module/Chapter</TableCell>
                    <TableCell align="center">Nodes</TableCell>
                    <TableCell align="center">Views</TableCell>
                    <TableCell>Visibility</TableCell>
                    <TableCell>Created</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {data?.items.map((mindMap) => (
                    <TableRow key={mindMap.id} hover>
                      <TableCell>
                        <Box>
                          <Typography variant="body2" fontWeight="medium">
                            {mindMap.ownerName}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {mindMap.ownerEmail}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight="medium">
                          {mindMap.title}
                        </Typography>
                        {mindMap.description && (
                          <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                            {mindMap.description.substring(0, 50)}...
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary">
                          {mindMap.moduleTitle || 'General'}
                          {mindMap.chapterTitle && ` / ${mindMap.chapterTitle}`}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Typography variant="body2">{mindMap.nodeCount || 0}</Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Typography variant="body2">{mindMap.viewCount}</Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={mindMap.isPublished ? 'Public' : 'Private'}
                          color={mindMap.isPublished ? 'success' : 'default'}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        {new Date(mindMap.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell align="right">
                        <IconButton size="small" onClick={() => handleViewMap(mindMap)} title="View Details">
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

      <Dialog open={previewOpen} onClose={() => setPreviewOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          Mind Map Details - {selectedMap?.title}
        </DialogTitle>
        <DialogContent>
          {selectedMap && (
            <Box sx={{ py: 2 }}>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography variant="subtitle2" color="text.secondary">Student</Typography>
                  <Typography variant="body1">{selectedMap.ownerName}</Typography>
                  <Typography variant="body2" color="text.secondary">{selectedMap.ownerEmail}</Typography>
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography variant="subtitle2" color="text.secondary">Created</Typography>
                  <Typography variant="body1">{new Date(selectedMap.createdAt).toLocaleString()}</Typography>
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography variant="subtitle2" color="text.secondary">Module/Chapter</Typography>
                  <Typography variant="body1">
                    {selectedMap.moduleTitle || 'General'}
                    {selectedMap.chapterTitle && ` / ${selectedMap.chapterTitle}`}
                  </Typography>
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography variant="subtitle2" color="text.secondary">Stats</Typography>
                  <Typography variant="body1">
                    {selectedMap.nodeCount || 0} nodes, {selectedMap.viewCount} views
                  </Typography>
                </Grid>
                {selectedMap.description && (
                  <Grid size={{ xs: 12 }}>
                    <Typography variant="subtitle2" color="text.secondary">Description</Typography>
                    <Typography variant="body1">{selectedMap.description}</Typography>
                  </Grid>
                )}
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPreviewOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
