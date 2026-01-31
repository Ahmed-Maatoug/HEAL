'use client'

import { useState } from 'react'
import {
    Box, Typography, Card, CardContent, Table, TableBody, TableCell, TableContainer,
    TableHead, TableRow, Paper, IconButton, Chip, Dialog, DialogTitle,
    DialogContent, DialogActions, Button, TextField, Select, MenuItem,
    TablePagination, Alert, CircularProgress, Tooltip, FormControl, InputLabel,
} from '@mui/material'
import {
    CheckCircle as ResolveIcon,
    Delete as DeleteIcon,
    Visibility as ViewIcon,
    FilterList as FilterIcon,
} from '@mui/icons-material'
import {
    useGetErrorReportsQuery,
    useUpdateErrorReportStatusMutation,
    useDeleteErrorReportMutation,
} from '@/api/client'
import type { ErrorReport, ErrorReportStatus, ErrorReportCategory } from '@/types'

const statusColors: Record<ErrorReportStatus, 'default' | 'warning' | 'info' | 'success' | 'error'> = {
    pending: 'warning',
    reviewing: 'info',
    resolved: 'success',
    rejected: 'error',
}

const categoryLabels: Record<ErrorReportCategory, string> = {
    explanation: 'Explanation Error',
    statement: 'Statement Error',
    duplicate: 'Duplicate Question',
    answers: 'Answer Error',
    other: 'Other',
}

export default function ErrorReportsPage() {
    const [page, setPage] = useState(0)
    const [rowsPerPage, setRowsPerPage] = useState(10)
    const [filterStatus, setFilterStatus] = useState<string>('')
    const [filterCategory, setFilterCategory] = useState<string>('')
    const [selectedReport, setSelectedReport] = useState<ErrorReport | null>(null)
    const [dialogOpen, setDialogOpen] = useState(false)
    const [newStatus, setNewStatus] = useState<ErrorReportStatus>('pending')
    const [adminNotes, setAdminNotes] = useState('')

    const { data, isLoading, error } = useGetErrorReportsQuery({
        page: page + 1,
        pageSize: rowsPerPage,
        status: filterStatus || undefined,
        category: filterCategory || undefined,
    })

    const [updateStatus, { isLoading: isUpdating }] = useUpdateErrorReportStatusMutation()
    const [deleteReport, { isLoading: isDeleting }] = useDeleteErrorReportMutation()

    const handleOpenDialog = (report: ErrorReport) => {
        setSelectedReport(report)
        setNewStatus(report.status)
        setAdminNotes(report.adminNotes || '')
        setDialogOpen(true)
    }

    const handleCloseDialog = () => {
        setDialogOpen(false)
        setSelectedReport(null)
    }

    const handleUpdate = async () => {
        if (!selectedReport) return
        try {
            await updateStatus({
                id: selectedReport.id,
                status: newStatus,
                adminNotes: adminNotes || undefined,
            }).unwrap()
            handleCloseDialog()
        } catch (err) {
            console.error('Failed to update error report:', err)
        }
    }

    const handleDelete = async (id: number) => {
        if (confirm('Are you sure you want to delete this error report?')) {
            try {
                await deleteReport(id).unwrap()
            } catch (err) {
                console.error('Failed to delete error report:', err)
            }
        }
    }

    if (isLoading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
                <CircularProgress />
            </Box>
        )
    }

    if (error) {
        return <Alert severity="error">Failed to load error reports</Alert>
    }

    const reports = data?.items || []

    return (
        <Box>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography variant="h4" fontWeight="bold">Error Reports</Typography>
                <Box display="flex" gap={2}>
                    <FormControl size="small" sx={{ minWidth: 120 }}>
                        <InputLabel>Status</InputLabel>
                        <Select
                            value={filterStatus}
                            label="Status"
                            onChange={(e) => setFilterStatus(e.target.value)}
                        >
                            <MenuItem value="">All</MenuItem>
                            <MenuItem value="pending">Pending</MenuItem>
                            <MenuItem value="reviewing">Reviewing</MenuItem>
                            <MenuItem value="resolved">Resolved</MenuItem>
                            <MenuItem value="rejected">Rejected</MenuItem>
                        </Select>
                    </FormControl>
                    <FormControl size="small" sx={{ minWidth: 140 }}>
                        <InputLabel>Category</InputLabel>
                        <Select
                            value={filterCategory}
                            label="Category"
                            onChange={(e) => setFilterCategory(e.target.value)}
                        >
                            <MenuItem value="">All</MenuItem>
                            <MenuItem value="explanation">Explanation</MenuItem>
                            <MenuItem value="statement">Statement</MenuItem>
                            <MenuItem value="duplicate">Duplicate</MenuItem>
                            <MenuItem value="answers">Answers</MenuItem>
                            <MenuItem value="other">Other</MenuItem>
                        </Select>
                    </FormControl>
                </Box>
            </Box>

            <Card>
                <CardContent sx={{ p: 0 }}>
                    <TableContainer component={Paper} elevation={0}>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell>Reporter</TableCell>
                                    <TableCell>Category</TableCell>
                                    <TableCell>Question/Exam</TableCell>
                                    <TableCell>Description</TableCell>
                                    <TableCell>Status</TableCell>
                                    <TableCell>Date</TableCell>
                                    <TableCell align="right">Actions</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {reports.map((report) => (
                                    <TableRow key={report.id} hover>
                                        <TableCell>
                                            <Typography fontWeight="medium">{report.userName || 'Anonymous'}</Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                {report.userEmail}
                                            </Typography>
                                        </TableCell>
                                        <TableCell>
                                            <Chip
                                                size="small"
                                                label={categoryLabels[report.category]}
                                                variant="outlined"
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <Typography variant="body2">
                                                {report.examTitle || `Exam #${report.examId}`}
                                            </Typography>
                                            {report.questionId && (
                                                <Typography variant="caption" color="text.secondary">
                                                    Q#{report.questionId}
                                                </Typography>
                                            )}
                                        </TableCell>
                                        <TableCell sx={{ maxWidth: 200 }}>
                                            <Typography noWrap title={report.description}>
                                                {report.description?.substring(0, 50) || '—'}...
                                            </Typography>
                                        </TableCell>
                                        <TableCell>
                                            <Chip
                                                size="small"
                                                label={report.status}
                                                color={statusColors[report.status]}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            {new Date(report.createdAt).toLocaleDateString()}
                                        </TableCell>
                                        <TableCell align="right">
                                            <Tooltip title="View & Update">
                                                <IconButton size="small" onClick={() => handleOpenDialog(report)}>
                                                    <ViewIcon />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title="Delete">
                                                <IconButton
                                                    size="small"
                                                    color="error"
                                                    onClick={() => handleDelete(report.id)}
                                                    disabled={isDeleting}
                                                >
                                                    <DeleteIcon />
                                                </IconButton>
                                            </Tooltip>
                                        </TableCell>
                                    </TableRow>
                                ))}
                                {reports.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={7} align="center">
                                            <Typography color="text.secondary" py={4}>No error reports found</Typography>
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                    <TablePagination
                        component="div"
                        count={data?.totalCount || 0}
                        page={page}
                        onPageChange={(_, newPage) => setPage(newPage)}
                        rowsPerPage={rowsPerPage}
                        onRowsPerPageChange={(e) => {
                            setRowsPerPage(parseInt(e.target.value, 10))
                            setPage(0)
                        }}
                    />
                </CardContent>
            </Card>

            {/* Error Report Details Dialog */}
            <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
                <DialogTitle>Error Report Details</DialogTitle>
                <DialogContent>
                    {selectedReport && (
                        <Box display="flex" flexDirection="column" gap={2} pt={1}>
                            <Box display="flex" gap={2}>
                                <Box flex={1}>
                                    <Typography variant="subtitle2" color="text.secondary">Reporter</Typography>
                                    <Typography fontWeight="medium">{selectedReport.userName || 'Anonymous'}</Typography>
                                    <Typography variant="body2">{selectedReport.userEmail}</Typography>
                                </Box>
                                <Box flex={1}>
                                    <Typography variant="subtitle2" color="text.secondary">Category</Typography>
                                    <Chip label={categoryLabels[selectedReport.category]} size="small" />
                                </Box>
                            </Box>

                            {selectedReport.questionText && (
                                <Box>
                                    <Typography variant="subtitle2" color="text.secondary">Question</Typography>
                                    <Paper variant="outlined" sx={{ p: 1.5, bgcolor: 'grey.50' }}>
                                        <Typography variant="body2">{selectedReport.questionText}</Typography>
                                    </Paper>
                                </Box>
                            )}

                            <Box>
                                <Typography variant="subtitle2" color="text.secondary">Description</Typography>
                                <Typography>{selectedReport.description || 'No description provided'}</Typography>
                            </Box>

                            <FormControl fullWidth>
                                <InputLabel>Update Status</InputLabel>
                                <Select
                                    value={newStatus}
                                    label="Update Status"
                                    onChange={(e) => setNewStatus(e.target.value as ErrorReportStatus)}
                                >
                                    <MenuItem value="pending">Pending</MenuItem>
                                    <MenuItem value="reviewing">Reviewing</MenuItem>
                                    <MenuItem value="resolved">Resolved</MenuItem>
                                    <MenuItem value="rejected">Rejected</MenuItem>
                                </Select>
                            </FormControl>

                            <TextField
                                label="Admin Notes"
                                multiline
                                rows={3}
                                value={adminNotes}
                                onChange={(e) => setAdminNotes(e.target.value)}
                                fullWidth
                                placeholder="Add notes about how this was resolved..."
                            />
                        </Box>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseDialog}>Cancel</Button>
                    <Button
                        onClick={handleUpdate}
                        variant="contained"
                        disabled={isUpdating}
                        startIcon={isUpdating ? <CircularProgress size={16} /> : <ResolveIcon />}
                    >
                        Update
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    )
}
