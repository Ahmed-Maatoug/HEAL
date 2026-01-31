'use client'

import { useState } from 'react'
import {
    Box, Typography, Card, CardContent, Table, TableBody, TableCell, TableContainer,
    TableHead, TableRow, Paper, IconButton, Chip, Rating, Dialog, DialogTitle,
    DialogContent, DialogActions, Button, TextField, Switch, FormControlLabel,
    TablePagination, Alert, CircularProgress, Tooltip,
} from '@mui/material'
import {
    CheckCircle as ApproveIcon,
    Delete as DeleteIcon,
    Star as StarIcon,
    Visibility as ViewIcon,
} from '@mui/icons-material'
import { useGetReviewsQuery, useUpdateReviewMutation, useDeleteReviewMutation } from '@/api/client'
import type { Review } from '@/types'

export default function ReviewsPage() {
    const [page, setPage] = useState(0)
    const [rowsPerPage, setRowsPerPage] = useState(10)
    const [filterApproved, setFilterApproved] = useState<string>('')
    const [selectedReview, setSelectedReview] = useState<Review | null>(null)
    const [dialogOpen, setDialogOpen] = useState(false)
    const [adminNotes, setAdminNotes] = useState('')
    const [isApproved, setIsApproved] = useState(false)
    const [isFeatured, setIsFeatured] = useState(false)

    const { data, isLoading, error } = useGetReviewsQuery({
        page: page + 1,
        pageSize: rowsPerPage,
        isApproved: filterApproved || undefined,
    })

    const [updateReview, { isLoading: isUpdating }] = useUpdateReviewMutation()
    const [deleteReview, { isLoading: isDeleting }] = useDeleteReviewMutation()

    const handleOpenDialog = (review: Review) => {
        setSelectedReview(review)
        setIsApproved(review.isApproved)
        setIsFeatured(review.isFeatured)
        setAdminNotes(review.adminNotes || '')
        setDialogOpen(true)
    }

    const handleCloseDialog = () => {
        setDialogOpen(false)
        setSelectedReview(null)
    }

    const handleUpdate = async () => {
        if (!selectedReview) return
        try {
            await updateReview({
                id: selectedReview.id,
                isApproved,
                isFeatured,
                adminNotes: adminNotes || undefined,
            }).unwrap()
            handleCloseDialog()
        } catch (err) {
            console.error('Failed to update review:', err)
        }
    }

    const handleDelete = async (id: number) => {
        if (confirm('Are you sure you want to delete this review?')) {
            try {
                await deleteReview(id).unwrap()
            } catch (err) {
                console.error('Failed to delete review:', err)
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
        return <Alert severity="error">Failed to load reviews</Alert>
    }

    const reviews = data?.items || []

    return (
        <Box>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography variant="h4" fontWeight="bold">Reviews Management</Typography>
                <Box display="flex" gap={1}>
                    <Chip
                        label="All"
                        color={filterApproved === '' ? 'primary' : 'default'}
                        onClick={() => setFilterApproved('')}
                    />
                    <Chip
                        label="Pending"
                        color={filterApproved === 'false' ? 'warning' : 'default'}
                        onClick={() => setFilterApproved('false')}
                    />
                    <Chip
                        label="Approved"
                        color={filterApproved === 'true' ? 'success' : 'default'}
                        onClick={() => setFilterApproved('true')}
                    />
                </Box>
            </Box>

            <Card>
                <CardContent sx={{ p: 0 }}>
                    <TableContainer component={Paper} elevation={0}>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell>Reviewer</TableCell>
                                    <TableCell>Content</TableCell>
                                    <TableCell>Rating</TableCell>
                                    <TableCell>Status</TableCell>
                                    <TableCell>Date</TableCell>
                                    <TableCell align="right">Actions</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {reviews.map((review) => (
                                    <TableRow key={review.id} hover>
                                        <TableCell>
                                            <Typography fontWeight="medium">{review.reviewerName}</Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                {review.reviewerRole || 'Student'}
                                            </Typography>
                                        </TableCell>
                                        <TableCell sx={{ maxWidth: 300 }}>
                                            <Typography noWrap title={review.content}>
                                                {review.content.substring(0, 100)}...
                                            </Typography>
                                        </TableCell>
                                        <TableCell>
                                            <Rating value={review.rating} readOnly size="small" />
                                        </TableCell>
                                        <TableCell>
                                            <Box display="flex" gap={0.5}>
                                                <Chip
                                                    size="small"
                                                    label={review.isApproved ? 'Approved' : 'Pending'}
                                                    color={review.isApproved ? 'success' : 'warning'}
                                                />
                                                {review.isFeatured && (
                                                    <Chip size="small" label="Featured" color="info" icon={<StarIcon />} />
                                                )}
                                            </Box>
                                        </TableCell>
                                        <TableCell>
                                            {new Date(review.createdAt).toLocaleDateString()}
                                        </TableCell>
                                        <TableCell align="right">
                                            <Tooltip title="Review">
                                                <IconButton size="small" onClick={() => handleOpenDialog(review)}>
                                                    <ViewIcon />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title="Delete">
                                                <IconButton
                                                    size="small"
                                                    color="error"
                                                    onClick={() => handleDelete(review.id)}
                                                    disabled={isDeleting}
                                                >
                                                    <DeleteIcon />
                                                </IconButton>
                                            </Tooltip>
                                        </TableCell>
                                    </TableRow>
                                ))}
                                {reviews.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={6} align="center">
                                            <Typography color="text.secondary" py={4}>No reviews found</Typography>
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

            {/* Review Details Dialog */}
            <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
                <DialogTitle>Review Details</DialogTitle>
                <DialogContent>
                    {selectedReview && (
                        <Box display="flex" flexDirection="column" gap={2} pt={1}>
                            <Box>
                                <Typography variant="subtitle2" color="text.secondary">Reviewer</Typography>
                                <Typography fontWeight="medium">{selectedReview.reviewerName}</Typography>
                                <Typography variant="body2" color="text.secondary">
                                    {selectedReview.reviewerRole} • {selectedReview.reviewerInstitution}
                                </Typography>
                            </Box>
                            <Box>
                                <Typography variant="subtitle2" color="text.secondary">Rating</Typography>
                                <Rating value={selectedReview.rating} readOnly />
                            </Box>
                            <Box>
                                <Typography variant="subtitle2" color="text.secondary">Review</Typography>
                                <Typography>{selectedReview.content}</Typography>
                            </Box>
                            <FormControlLabel
                                control={<Switch checked={isApproved} onChange={(e) => setIsApproved(e.target.checked)} />}
                                label="Approved"
                            />
                            <FormControlLabel
                                control={<Switch checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} />}
                                label="Featured on Website"
                            />
                            <TextField
                                label="Admin Notes"
                                multiline
                                rows={3}
                                value={adminNotes}
                                onChange={(e) => setAdminNotes(e.target.value)}
                                fullWidth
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
                        startIcon={isUpdating ? <CircularProgress size={16} /> : <ApproveIcon />}
                    >
                        Save
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    )
}
