'use client'

import { useState } from 'react'
import {
    Box, Typography, Card, CardContent, Table, TableBody, TableCell, TableContainer,
    TableHead, TableRow, Paper, IconButton, Chip, Dialog, DialogTitle,
    DialogContent, DialogActions, Button, TextField, TablePagination, Alert,
    CircularProgress, Tooltip, FormControl, InputLabel, Select, MenuItem,
} from '@mui/material'
import {
    CheckCircle as ApproveIcon,
    Cancel as RejectIcon,
    Delete as DeleteIcon,
    Visibility as ViewIcon,
    SwapHoriz as SwapIcon,
} from '@mui/icons-material'
import {
    useGetUniversityChangeRequestsQuery,
    useProcessUniversityChangeRequestMutation,
    useDeleteUniversityChangeRequestMutation,
} from '@/api/client'
import type { UniversityChangeRequest } from '@/types'

const statusColors: Record<string, 'default' | 'warning' | 'success' | 'error'> = {
    pending: 'warning',
    approved: 'success',
    rejected: 'error',
}

export default function UniversityChangeRequestsPage() {
    const [page, setPage] = useState(0)
    const [rowsPerPage, setRowsPerPage] = useState(10)
    const [filterStatus, setFilterStatus] = useState<string>('')
    const [selectedRequest, setSelectedRequest] = useState<UniversityChangeRequest | null>(null)
    const [dialogOpen, setDialogOpen] = useState(false)
    const [decision, setDecision] = useState<'approved' | 'rejected'>('approved')
    const [adminNotes, setAdminNotes] = useState('')

    const { data, isLoading, error } = useGetUniversityChangeRequestsQuery({
        page: page + 1,
        pageSize: rowsPerPage,
        status: filterStatus || undefined,
    })

    const [processRequest, { isLoading: isProcessing }] = useProcessUniversityChangeRequestMutation()
    const [deleteRequest, { isLoading: isDeleting }] = useDeleteUniversityChangeRequestMutation()

    const handleOpenDialog = (request: UniversityChangeRequest) => {
        setSelectedRequest(request)
        setDecision('approved')
        setAdminNotes('')
        setDialogOpen(true)
    }

    const handleCloseDialog = () => {
        setDialogOpen(false)
        setSelectedRequest(null)
    }

    const handleProcess = async () => {
        if (!selectedRequest) return
        try {
            await processRequest({
                id: selectedRequest.id,
                status: decision,
                adminNotes: adminNotes || undefined,
            }).unwrap()
            handleCloseDialog()
        } catch (err) {
            console.error('Failed to process request:', err)
        }
    }

    const handleDelete = async (id: number) => {
        if (confirm('Are you sure you want to delete this request?')) {
            try {
                await deleteRequest(id).unwrap()
            } catch (err) {
                console.error('Failed to delete request:', err)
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
        return <Alert severity="error">Failed to load university change requests</Alert>
    }

    const requests = data?.items || []

    return (
        <Box>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography variant="h4" fontWeight="bold">University Change Requests</Typography>
                <Box display="flex" gap={1}>
                    <Chip
                        label="All"
                        color={filterStatus === '' ? 'primary' : 'default'}
                        onClick={() => setFilterStatus('')}
                    />
                    <Chip
                        label="Pending"
                        color={filterStatus === 'pending' ? 'warning' : 'default'}
                        onClick={() => setFilterStatus('pending')}
                    />
                    <Chip
                        label="Approved"
                        color={filterStatus === 'approved' ? 'success' : 'default'}
                        onClick={() => setFilterStatus('approved')}
                    />
                    <Chip
                        label="Rejected"
                        color={filterStatus === 'rejected' ? 'error' : 'default'}
                        onClick={() => setFilterStatus('rejected')}
                    />
                </Box>
            </Box>

            <Card>
                <CardContent sx={{ p: 0 }}>
                    <TableContainer component={Paper} elevation={0}>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell>Student</TableCell>
                                    <TableCell>Current University</TableCell>
                                    <TableCell></TableCell>
                                    <TableCell>Requested University</TableCell>
                                    <TableCell>Reason</TableCell>
                                    <TableCell>Status</TableCell>
                                    <TableCell>Date</TableCell>
                                    <TableCell align="right">Actions</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {requests.map((request) => (
                                    <TableRow key={request.id} hover>
                                        <TableCell>
                                            <Typography fontWeight="medium">{request.userName}</Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                {request.userEmail}
                                            </Typography>
                                        </TableCell>
                                        <TableCell>
                                            <Typography variant="body2">
                                                {request.currentUniversityName || 'Not Set'}
                                            </Typography>
                                        </TableCell>
                                        <TableCell sx={{ width: 40 }}>
                                            <SwapIcon color="action" />
                                        </TableCell>
                                        <TableCell>
                                            <Typography variant="body2" fontWeight="medium" color="primary">
                                                {request.requestedUniversityName || 'Unknown'}
                                            </Typography>
                                        </TableCell>
                                        <TableCell sx={{ maxWidth: 200 }}>
                                            <Typography noWrap title={request.reason}>
                                                {request.reason?.substring(0, 50) || '—'}
                                            </Typography>
                                        </TableCell>
                                        <TableCell>
                                            <Chip
                                                size="small"
                                                label={request.status}
                                                color={statusColors[request.status]}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            {new Date(request.createdAt).toLocaleDateString()}
                                        </TableCell>
                                        <TableCell align="right">
                                            {request.status === 'pending' ? (
                                                <>
                                                    <Tooltip title="Review & Process">
                                                        <IconButton size="small" onClick={() => handleOpenDialog(request)}>
                                                            <ViewIcon />
                                                        </IconButton>
                                                    </Tooltip>
                                                    <Tooltip title="Delete">
                                                        <IconButton
                                                            size="small"
                                                            color="error"
                                                            onClick={() => handleDelete(request.id)}
                                                            disabled={isDeleting}
                                                        >
                                                            <DeleteIcon />
                                                        </IconButton>
                                                    </Tooltip>
                                                </>
                                            ) : (
                                                <Tooltip title="View Details">
                                                    <IconButton size="small" onClick={() => handleOpenDialog(request)}>
                                                        <ViewIcon />
                                                    </IconButton>
                                                </Tooltip>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))}
                                {requests.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={8} align="center">
                                            <Typography color="text.secondary" py={4}>No requests found</Typography>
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

            {/* Request Details Dialog */}
            <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
                <DialogTitle>
                    {selectedRequest?.status === 'pending' ? 'Process Request' : 'Request Details'}
                </DialogTitle>
                <DialogContent>
                    {selectedRequest && (
                        <Box display="flex" flexDirection="column" gap={2} pt={1}>
                            <Box>
                                <Typography variant="subtitle2" color="text.secondary">Student</Typography>
                                <Typography fontWeight="medium">{selectedRequest.userName}</Typography>
                                <Typography variant="body2">{selectedRequest.userEmail}</Typography>
                            </Box>

                            <Box display="flex" gap={2} alignItems="center">
                                <Box flex={1}>
                                    <Typography variant="subtitle2" color="text.secondary">From</Typography>
                                    <Paper variant="outlined" sx={{ p: 1.5 }}>
                                        <Typography>{selectedRequest.currentUniversityName || 'Not Set'}</Typography>
                                    </Paper>
                                </Box>
                                <SwapIcon color="action" sx={{ mt: 2 }} />
                                <Box flex={1}>
                                    <Typography variant="subtitle2" color="text.secondary">To</Typography>
                                    <Paper variant="outlined" sx={{ p: 1.5, borderColor: 'primary.main' }}>
                                        <Typography color="primary" fontWeight="medium">
                                            {selectedRequest.requestedUniversityName}
                                        </Typography>
                                    </Paper>
                                </Box>
                            </Box>

                            {selectedRequest.reason && (
                                <Box>
                                    <Typography variant="subtitle2" color="text.secondary">Reason</Typography>
                                    <Typography>{selectedRequest.reason}</Typography>
                                </Box>
                            )}

                            {selectedRequest.status === 'pending' && (
                                <>
                                    <Box display="flex" gap={1}>
                                        <Button
                                            variant={decision === 'approved' ? 'contained' : 'outlined'}
                                            color="success"
                                            startIcon={<ApproveIcon />}
                                            onClick={() => setDecision('approved')}
                                            fullWidth
                                        >
                                            Approve
                                        </Button>
                                        <Button
                                            variant={decision === 'rejected' ? 'contained' : 'outlined'}
                                            color="error"
                                            startIcon={<RejectIcon />}
                                            onClick={() => setDecision('rejected')}
                                            fullWidth
                                        >
                                            Reject
                                        </Button>
                                    </Box>

                                    <TextField
                                        label="Admin Notes"
                                        multiline
                                        rows={3}
                                        value={adminNotes}
                                        onChange={(e) => setAdminNotes(e.target.value)}
                                        fullWidth
                                        placeholder={decision === 'rejected' ? 'Reason for rejection...' : 'Optional notes...'}
                                    />

                                    {decision === 'approved' && (
                                        <Alert severity="info">
                                            Approving this request will automatically update the student&apos;s university to <strong>{selectedRequest.requestedUniversityName}</strong>.
                                        </Alert>
                                    )}
                                </>
                            )}

                            {selectedRequest.status !== 'pending' && selectedRequest.adminNotes && (
                                <Box>
                                    <Typography variant="subtitle2" color="text.secondary">Admin Notes</Typography>
                                    <Typography>{selectedRequest.adminNotes}</Typography>
                                </Box>
                            )}
                        </Box>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseDialog}>
                        {selectedRequest?.status === 'pending' ? 'Cancel' : 'Close'}
                    </Button>
                    {selectedRequest?.status === 'pending' && (
                        <Button
                            onClick={handleProcess}
                            variant="contained"
                            color={decision === 'approved' ? 'success' : 'error'}
                            disabled={isProcessing}
                            startIcon={isProcessing ? <CircularProgress size={16} /> : (decision === 'approved' ? <ApproveIcon /> : <RejectIcon />)}
                        >
                            {decision === 'approved' ? 'Approve' : 'Reject'}
                        </Button>
                    )}
                </DialogActions>
            </Dialog>
        </Box>
    )
}
