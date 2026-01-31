'use client';

import { useState } from 'react';
import { Box, Paper, TextField, Button, Alert, Typography, Chip } from '@mui/material';
import { Send as SendIcon } from '@mui/icons-material';
import { PageHeader } from '@/components/ui/PageHeader';
import { DataTable, Column } from '@/components/ui/DataTable';
import { useGetNotificationsQuery, useBroadcastNotificationMutation, useDeleteNotificationMutation } from '@/api/client';
import { Notification } from '@/types';

export default function NotificationsPage() {
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const { data, isLoading, refetch } = useGetNotificationsQuery({ page: page + 1, pageSize });
  const [broadcast] = useBroadcastNotificationMutation();
  const [remove] = useDeleteNotificationMutation();

  const columns: Column<Notification>[] = [
    { key: 'id', label: 'ID', width: 80 },
    { key: 'title', label: 'Title' },
    { key: 'message', label: 'Message', render: (row) => row.message.length > 50 ? row.message.substring(0, 50) + '...' : row.message },
    { key: 'type', label: 'Type', render: (row) => <Chip label={row.type} size="small" /> },
    { key: 'sentAt', label: 'Sent', render: (row) => new Date(row.sentAt).toLocaleDateString() },
  ];

  const handleBroadcast = async () => {
    if (!title.trim() || !message.trim()) {
      setError('Title and message are required');
      return;
    }
    setError('');
    setSuccess('');
    try {
      await broadcast({ title, message, type: 'SYSTEM' }).unwrap();
      setSuccess('Notification broadcasted successfully');
      setTitle('');
      setMessage('');
      refetch();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Broadcast failed');
    }
  };

  const handleDelete = async (item: Notification) => {
    if (confirm('Delete this notification?')) {
      await remove(item.id);
      refetch();
    }
  };

  return (
    <Box>
      <PageHeader title="Notifications" subtitle="Broadcast system notifications to all users" />

      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>Broadcast New Notification</Typography>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}
        <TextField fullWidth label="Title" value={title} onChange={(e) => setTitle(e.target.value)} margin="normal" />
        <TextField fullWidth label="Message" value={message} onChange={(e) => setMessage(e.target.value)} margin="normal" multiline rows={3} />
        <Button variant="contained" startIcon={<SendIcon />} onClick={handleBroadcast} sx={{ mt: 2 }}>
          Broadcast to All Users
        </Button>
      </Paper>

      <Typography variant="h6" gutterBottom>Recent Notifications</Typography>
      <DataTable
        columns={columns}
        data={data?.items ?? []}
        loading={isLoading}
        totalCount={data?.totalCount ?? 0}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        onDelete={handleDelete}
        searchable={false}
      />
    </Box>
  );
}
