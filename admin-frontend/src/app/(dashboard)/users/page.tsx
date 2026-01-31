'use client';

import { useState } from 'react';
import { Box, Chip, Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, MenuItem, Alert } from '@mui/material';
import { PageHeader } from '@/components/ui/PageHeader';
import { DataTable, Column } from '@/components/ui/DataTable';
import { useGetUsersQuery, useCreateUserMutation, useUpdateUserMutation, useDeleteUserMutation, useUpdateUserStatusMutation } from '@/api/client';
import { User, UserRole } from '@/types';

export default function UsersPage() {
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editUser, setEditUser] = useState<User | null>(null);
  const [formData, setFormData] = useState<{ email: string; firstName: string; lastName: string; role: UserRole; password: string }>({ email: '', firstName: '', lastName: '', role: 'STUDENT', password: '' });
  const [error, setError] = useState('');

  const { data, isLoading, refetch } = useGetUsersQuery({ page: page + 1, pageSize, search });
  const [createUser] = useCreateUserMutation();
  const [updateUser] = useUpdateUserMutation();
  const [deleteUser] = useDeleteUserMutation();
  const [updateStatus] = useUpdateUserStatusMutation();

  const columns: Column<User>[] = [
    { key: 'id', label: 'ID', width: 80 },
    { key: 'email', label: 'Email' },
    { key: 'firstName', label: 'First Name' },
    { key: 'lastName', label: 'Last Name' },
    {
      key: 'role',
      label: 'Role',
      render: (row) => (
        <Chip
          label={row.role}
          size="small"
          color={row.role === 'ADMIN' ? 'error' : row.role === 'INSTRUCTOR' ? 'warning' : 'default'}
        />
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <Chip
          label={row.status}
          size="small"
          color={row.status === 'ACTIVE' ? 'success' : row.status === 'SUSPENDED' ? 'error' : 'default'}
        />
      ),
    },
  ];

  const handleCreate = () => {
    setEditUser(null);
    setFormData({ email: '', firstName: '', lastName: '', role: 'STUDENT', password: '' });
    setDialogOpen(true);
  };

  const handleEdit = (user: User) => {
    setEditUser(user);
    setFormData({ email: user.email, firstName: user.firstName, lastName: user.lastName, role: user.role, password: '' });
    setDialogOpen(true);
  };

  const handleDelete = async (user: User) => {
    if (confirm(`Delete user ${user.email}?`)) {
      await deleteUser(user.id);
      refetch();
    }
  };

  const handleSubmit = async () => {
    setError('');
    try {
      if (editUser) {
        await updateUser({ id: editUser.id, ...formData }).unwrap();
      } else {
        await createUser(formData).unwrap();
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
        title="Users"
        subtitle="Manage platform users"
        action={{ label: 'Add User', onClick: handleCreate }}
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
        onSearch={setSearch}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editUser ? 'Edit User' : 'Create User'}</DialogTitle>
        <DialogContent>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <TextField
            fullWidth
            label="Email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            margin="normal"
          />
          <TextField
            fullWidth
            label="First Name"
            value={formData.firstName}
            onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
            margin="normal"
          />
          <TextField
            fullWidth
            label="Last Name"
            value={formData.lastName}
            onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
            margin="normal"
          />
          <TextField
            fullWidth
            select
            label="Role"
            value={formData.role}
            onChange={(e) => setFormData({ ...formData, role: e.target.value as UserRole })}
            margin="normal"
          >
            <MenuItem value="STUDENT">Student</MenuItem>
            <MenuItem value="INSTRUCTOR">Instructor</MenuItem>
            <MenuItem value="ADMIN">Admin</MenuItem>
          </TextField>
          {!editUser && (
            <TextField
              fullWidth
              label="Password"
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              margin="normal"
            />
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained">
            {editUser ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
