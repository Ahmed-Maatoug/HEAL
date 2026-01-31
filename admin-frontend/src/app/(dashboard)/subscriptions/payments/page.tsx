'use client';

import { useState } from 'react';
import {
  Box, Paper, Typography, Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, TablePagination, Chip, IconButton, TextField, MenuItem, Button, Skeleton, Dialog,
  DialogTitle, DialogContent, DialogActions
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import {
  Visibility as ViewIcon,
  Refresh as RefreshIcon,
  Download as DownloadIcon,
} from '@mui/icons-material';
import { PageHeader } from '@/components/ui/PageHeader';
import { useGetPaymentsQuery, useRefundPaymentMutation } from '@/api/client';
import type { Payment, PaymentStatus, PaymentGateway } from '@/types';

const statusColors: Record<PaymentStatus, 'success' | 'warning' | 'error' | 'default'> = {
  COMPLETED: 'success',
  PENDING: 'warning',
  FAILED: 'error',
  REFUNDED: 'default',
};

const gatewayColors: Record<PaymentGateway, 'primary' | 'secondary' | 'success' | 'warning'> = {
  STRIPE: 'primary',
  PAYPAL: 'secondary',
  CHARGILY: 'success',
  MANUAL: 'warning',
};

export default function PaymentsPage() {
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [gatewayFilter, setGatewayFilter] = useState<string>('');

  const { data, isLoading, refetch } = useGetPaymentsQuery({
    page: page + 1,
    pageSize,
    status: statusFilter || undefined,
    gateway: gatewayFilter || undefined,
  });

  const [refundPayment] = useRefundPaymentMutation();
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'TND',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const handleRefund = async (id: number) => {
    if (confirm('Are you sure you want to refund this payment?')) {
      await refundPayment(id);
    }
  };

  const handleViewDetails = (payment: Payment) => {
    setSelectedPayment(payment);
    setDetailsOpen(true);
  };

  return (
    <Box>
      <PageHeader
        title="Payments"
        subtitle="View and manage all payment transactions"
        action={{
          label: 'Refresh',
          icon: <RefreshIcon />,
          onClick: () => refetch()
        }}
      />

      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField
              select
              label="Status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              fullWidth
              size="small"
            >
              <MenuItem value="">All Statuses</MenuItem>
              <MenuItem value="COMPLETED">Completed</MenuItem>
              <MenuItem value="PENDING">Pending</MenuItem>
              <MenuItem value="FAILED">Failed</MenuItem>
              <MenuItem value="REFUNDED">Refunded</MenuItem>
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField
              select
              label="Payment Gateway"
              value={gatewayFilter}
              onChange={(e) => setGatewayFilter(e.target.value)}
              fullWidth
              size="small"
            >
              <MenuItem value="">All Gateways</MenuItem>
              <MenuItem value="STRIPE">Stripe</MenuItem>
              <MenuItem value="CHARGILY">Chargily</MenuItem>
              <MenuItem value="PAYPAL">PayPal</MenuItem>
              <MenuItem value="MANUAL">Manual</MenuItem>
            </TextField>
          </Grid>
        </Grid>
      </Paper>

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
                    <TableCell>ID</TableCell>
                    <TableCell>User</TableCell>
                    <TableCell>Amount</TableCell>
                    <TableCell>Gateway</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Date</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {Array.isArray(data?.items) && data.items.map((payment) => (
                    <TableRow key={payment.id} hover>
                      <TableCell>#{payment.id}</TableCell>
                      <TableCell>
                        <Box>
                          <Typography variant="body2" fontWeight="medium">
                            {payment.user?.firstName} {payment.user?.lastName}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {payment.user?.email}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight="bold">
                          {formatCurrency(payment.amount, payment.currency)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={payment.gateway}
                          size="small"
                          color={gatewayColors[payment.gateway]}
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={payment.status}
                          size="small"
                          color={statusColors[payment.status]}
                        />
                      </TableCell>
                      <TableCell>
                        {new Date(payment.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell align="right">
                        <IconButton size="small" onClick={() => handleViewDetails(payment)}>
                          <ViewIcon fontSize="small" />
                        </IconButton>
                        {payment.status === 'COMPLETED' && (
                          <Button
                            size="small"
                            color="error"
                            onClick={() => handleRefund(payment.id)}
                          >
                            Refund
                          </Button>
                        )}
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

      <Dialog open={detailsOpen} onClose={() => setDetailsOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Payment Details #{selectedPayment?.id}</DialogTitle>
        <DialogContent>
          {selectedPayment && (
            <Box sx={{ mt: 2 }}>
              <Grid container spacing={2}>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="body2" color="text.secondary">User</Typography>
                  <Typography variant="body1" fontWeight="medium">
                    {selectedPayment.user?.firstName} {selectedPayment.user?.lastName}
                  </Typography>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="body2" color="text.secondary">Email</Typography>
                  <Typography variant="body1">{selectedPayment.user?.email}</Typography>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="body2" color="text.secondary">Amount</Typography>
                  <Typography variant="h6" color="primary" fontWeight="bold">
                    {formatCurrency(selectedPayment.amount, selectedPayment.currency)}
                  </Typography>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="body2" color="text.secondary">Status</Typography>
                  <Chip
                    label={selectedPayment.status}
                    color={statusColors[selectedPayment.status]}
                    size="small"
                  />
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="body2" color="text.secondary">Gateway</Typography>
                  <Typography variant="body1">{selectedPayment.gateway}</Typography>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="body2" color="text.secondary">Transaction ID</Typography>
                  <Typography variant="body1" sx={{ fontFamily: 'monospace', fontSize: '0.875rem' }}>
                    {selectedPayment.gatewayTransactionId || 'N/A'}
                  </Typography>
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <Typography variant="body2" color="text.secondary">Description</Typography>
                  <Typography variant="body1">{selectedPayment.description || 'No description'}</Typography>
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <Typography variant="body2" color="text.secondary">Date</Typography>
                  <Typography variant="body1">
                    {new Date(selectedPayment.createdAt).toLocaleString()}
                  </Typography>
                </Grid>
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailsOpen(false)}>Close</Button>
          {selectedPayment?.status === 'COMPLETED' && (
            <Button color="error" onClick={() => handleRefund(selectedPayment.id)}>
              Refund Payment
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Box>
  );
}
