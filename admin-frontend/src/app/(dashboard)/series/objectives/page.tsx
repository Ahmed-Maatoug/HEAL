'use client';

import { useState } from 'react';
import { Box, Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, MenuItem, Alert } from '@mui/material';
import { PageHeader } from '@/components/ui/PageHeader';
import { DataTable, Column } from '@/components/ui/DataTable';
import { useGetExamsQuery, useCreateExamMutation, useUpdateExamMutation, useDeleteExamMutation, useGetSpecialtiesQuery } from '@/api/client';
import { Exam } from '@/types';

export default function ObjectivesPage() {
    const [page, setPage] = useState(0);
    const [pageSize, setPageSize] = useState(20);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editItem, setEditItem] = useState<Exam | null>(null);
    const [formData, setFormData] = useState<Partial<Exam>>({
        title: '',
        description: '',
        examType: 'OBJECTIVE_SERIES',
        maxScore: 100,
        passingScore: 60,
        status: 'ACTIVE',
        specialtyId: undefined
    });
    const [error, setError] = useState('');

    const { data, isLoading, refetch } = useGetExamsQuery({
        page: page + 1,
        pageSize,
        examType: 'OBJECTIVE_SERIES'
    });
    const { data: specialtiesData } = useGetSpecialtiesQuery({});
    const specialties = specialtiesData?.items || [];

    const [create] = useCreateExamMutation();
    const [update] = useUpdateExamMutation();
    const [remove] = useDeleteExamMutation();

    const columns: Column<Exam>[] = [
        { key: 'id', label: 'ID', width: 80 },
        { key: 'title', label: 'Title' },
        {
            key: 'specialtyId',
            label: 'Specialty',
            render: (row) => specialties.find(s => s.id === row.specialtyId)?.title || 'N/A'
        },
        { key: 'status', label: 'Status' },
        { key: 'questionCount', label: 'Questions', width: 100 },
    ];

    const handleCreate = () => {
        setEditItem(null);
        setFormData({
            title: '',
            description: '',
            examType: 'OBJECTIVE_SERIES',
            maxScore: 100,
            passingScore: 60,
            status: 'ACTIVE',
            specialtyId: undefined
        });
        setDialogOpen(true);
    };

    const handleEdit = (item: Exam) => {
        setEditItem(item);
        setFormData({
            title: item.title,
            description: item.description,
            examType: item.examType,
            maxScore: item.maxScore,
            passingScore: item.passingScore,
            status: item.status,
            specialtyId: item.specialtyId
        });
        setDialogOpen(true);
    };

    const handleDelete = async (item: Exam) => {
        if (confirm(`Delete series "${item.title}"?`)) {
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
        } catch (err: any) {
            setError(err?.data?.message || err?.message || 'Operation failed');
        }
    };

    return (
        <Box>
            <PageHeader
                title="Objectives Series"
                subtitle="Manage objective series for exam preparation"
                breadcrumbs={[{ label: 'Series' }, { label: 'Objectives' }]}
                action={{ label: 'Add Series', onClick: handleCreate }}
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
                <DialogTitle>{editItem ? 'Edit Objective Series' : 'Create Objective Series'}</DialogTitle>
                <DialogContent>
                    {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

                    <TextField
                        fullWidth
                        label="Title"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        margin="normal"
                        required
                    />

                    <TextField
                        fullWidth
                        select
                        label="Specialty"
                        value={formData.specialtyId || ''}
                        onChange={(e) => setFormData({ ...formData, specialtyId: Number(e.target.value) })}
                        margin="normal"
                    >
                        {specialties.map((s) => (
                            <MenuItem key={s.id} value={s.id}>{s.title}</MenuItem>
                        ))}
                    </TextField>

                    <TextField
                        fullWidth
                        label="Description"
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        margin="normal"
                        multiline
                        rows={3}
                    />

                    <Box sx={{ display: 'flex', gap: 2 }}>
                        <TextField
                            fullWidth
                            label="Max Score"
                            type="number"
                            value={formData.maxScore}
                            onChange={(e) => setFormData({ ...formData, maxScore: parseInt(e.target.value) || 0 })}
                            margin="normal"
                        />
                        <TextField
                            fullWidth
                            label="Passing Score"
                            type="number"
                            value={formData.passingScore}
                            onChange={(e) => setFormData({ ...formData, passingScore: parseInt(e.target.value) || 0 })}
                            margin="normal"
                        />
                    </Box>

                    <TextField
                        fullWidth
                        select
                        label="Status"
                        value={formData.status}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                        margin="normal"
                    >
                        <MenuItem value="ACTIVE">Active</MenuItem>
                        <MenuItem value="DRAFT">Draft</MenuItem>
                        <MenuItem value="ARCHIVED">Archived</MenuItem>
                    </TextField>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
                    <Button onClick={handleSubmit} variant="contained" color="primary">
                        {editItem ? 'Update' : 'Create'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
