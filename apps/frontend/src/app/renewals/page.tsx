'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Box,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Avatar,
  Divider,
  Grid,
  Skeleton,
  Alert,
  IconButton,
  Select,
  MenuItem,
  FormControl,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Snackbar,
  InputLabel,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  TablePagination,
  Tabs,
  Tab,
} from '@mui/material';
import {
  Autorenew,
  Search,
  ArrowBack,
  EventNote,
  Warning,
  CheckCircle,
  Refresh,
  Info,
} from '@mui/icons-material';
import DashboardLayout from '../../components/DashboardLayout';

export default function RenewalsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [renewals, setRenewals] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');

  // Tab State
  const [activeTab, setActiveTab] = useState(0);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
    if (newValue === 0) {
      setSelectedType('All');
      setSelectedStatus('All');
    } else if (newValue === 1) {
      setSelectedType('Tax');
      setSelectedStatus('All');
    } else if (newValue === 2) {
      setSelectedType('Fitness');
      setSelectedStatus('All');
    } else if (newValue === 3) {
      setSelectedType('All');
      setSelectedStatus('due');
    } else if (newValue === 4) {
      setSelectedType('All');
      setSelectedStatus('expired');
    }
  };

  // Pagination States
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Statistics derived state
  const [totalTracked, setTotalTracked] = useState(0);
  const [expiredCount, setExpiredCount] = useState(0);
  const [dueSoonCount, setDueSoonCount] = useState(0);
  const [activeCount, setActiveCount] = useState(0);

  // Renew Dialog States
  const [renewOpen, setRenewOpen] = useState(false);
  const [selectedRenewal, setSelectedRenewal] = useState<any>(null);
  const [renewExpiry, setRenewExpiry] = useState('');
  const [policyNum, setPolicyNum] = useState('');
  const [premiumAmount, setPremiumAmount] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Detail Dialog States
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailItem, setDetailItem] = useState<any>(null);

  // Toast Notification States
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastSeverity, setToastSeverity] = useState<'success' | 'error' | 'info' | 'warning'>('success');

  const triggerToast = (message: string, severity: 'success' | 'error' | 'info' | 'warning' = 'success') => {
    setToastMessage(message);
    setToastSeverity(severity);
    setToastOpen(true);
  };

  const fetchRenewals = async (token: string) => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams();
      if (searchQuery.trim()) queryParams.append('search', searchQuery);
      if (selectedType !== 'All') queryParams.append('type', selectedType);
      if (selectedStatus !== 'All') queryParams.append('status', selectedStatus);

      const url = `http://localhost:3001/api/v1/dashboard/renewals/list?${queryParams.toString()}`;
      const res = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!res.ok) {
        if (res.status === 401) {
          localStorage.clear();
          router.push('/login');
          return;
        }
        throw new Error('Failed to fetch renewals list');
      }

      const data = await res.json();
      setRenewals(data);

      // Compute statistics dynamically from the current results
      // (To get overall statistics, we also fetch the unfiltered summary stats from the API)
      fetchSummaryStats(token);
    } catch (err: any) {
      console.error(err);
      triggerToast(err.message || 'Error fetching renewals', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchSummaryStats = async (token: string) => {
    try {
      const res = await fetch('http://localhost:3001/api/v1/dashboard/stats', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      if (res.ok) {
        const stats = await res.json();
        // Since stats returns totals, let's use them
        setExpiredCount(stats.expiredRecords || 0);
        setDueSoonCount(stats.dueRenewals || 0);
        setActiveCount(stats.activePolicies || 0);
        setTotalTracked((stats.expiredRecords || 0) + (stats.dueRenewals || 0) + (stats.activePolicies || 0));
      }
    } catch (err) {
      console.error('Failed to fetch summary stats:', err);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      router.push('/login');
      return;
    }

    setPage(0);

    const handler = setTimeout(() => {
      fetchRenewals(token);
    }, 300);

    return () => clearTimeout(handler);
  }, [searchQuery, selectedType, selectedStatus, router]);

  // Synchronize Tab State with dropdown selectors
  useEffect(() => {
    if (selectedType === 'All' && selectedStatus === 'All') {
      setActiveTab(0);
    } else if (selectedType === 'Tax' && selectedStatus === 'All') {
      setActiveTab(1);
    } else if (selectedType === 'Fitness' && selectedStatus === 'All') {
      setActiveTab(2);
    } else if (selectedType === 'All' && selectedStatus === 'due') {
      setActiveTab(3);
    } else if (selectedType === 'All' && selectedStatus === 'expired') {
      setActiveTab(4);
    } else {
      setActiveTab(0); // fallback
    }
  }, [selectedType, selectedStatus]);

  const handleRefresh = () => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      fetchRenewals(token);
      triggerToast('Renewals list refreshed', 'info');
    }
  };

  const handleOpenRenew = (item: any) => {
    setSelectedRenewal(item);
    setRenewExpiry('');
    setPolicyNum('');
    setPremiumAmount('');
    setRenewOpen(true);
  };

  const handleOpenDetail = (item: any) => {
    setDetailItem(item);
    setDetailOpen(true);
  };

  const handleRenewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('accessToken');
    if (!token || !selectedRenewal || !renewExpiry) {
      triggerToast('Expiry date is required.', 'error');
      return;
    }

    // Validation for Insurance
    if (selectedRenewal.renewal_type === 'Insurance' && (!policyNum.trim() || !premiumAmount.trim())) {
      triggerToast('Policy number and premium amount are required for Insurance.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      let res;
      if (selectedRenewal.renewal_type === 'Insurance') {
        // Insurance renewal logic: registers a new insurance policy
        res = await fetch('http://localhost:3001/api/v1/dashboard/insurance', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            vehicle_id: selectedRenewal.vehicle_id,
            policy_number: policyNum,
            premium_amount: Number(premiumAmount),
            policy_end: renewExpiry,
          }),
        });
      } else {
        // Standard renewal logic: updates standard certificates (Tax, Fitness, etc.)
        res = await fetch(`http://localhost:3001/api/v1/dashboard/vehicles/${selectedRenewal.vehicle_id}/renew`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            type: selectedRenewal.renewal_type,
            expiry_date: renewExpiry,
          }),
        });
      }

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || 'Renewal transaction failed');
      }

      triggerToast(`Successfully renewed ${selectedRenewal.renewal_type} for ${selectedRenewal.vehicle_number}!`, 'success');
      setRenewOpen(false);
      fetchRenewals(token);
    } catch (err: any) {
      triggerToast(err.message || 'Error executing renewal', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusStyle = (status: string) => {
    if (status === 'expired') return { color: '#DC2626', bg: '#FEE2E2', text: 'EXPIRED' };
    if (status === 'due') return { color: '#D97706', bg: '#FEF3C7', text: 'DUE SOON' };
    return { color: '#059669', bg: '#D1FAE5', text: 'ACTIVE' };
  };

  const formatDaysLeft = (days: number) => {
    if (days < 0) {
      return `Expired ${Math.abs(days)} day${Math.abs(days) === 1 ? '' : 's'} ago`;
    }
    if (days === 0) {
      return 'Expires today';
    }
    if (days <= 30) {
      return `${days} day${days === 1 ? '' : 's'} left (Due Soon)`;
    }
    return `${days} day${days === 1 ? '' : 's'} remaining`;
  };

  return (
    <DashboardLayout title="Renewal Management">
      {/* Header and Back navigation */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Button
          variant="outlined"
          onClick={() => router.push('/')}
          startIcon={<ArrowBack />}
          sx={{
            borderColor: '#E2E8F0',
            color: '#475569',
            textTransform: 'none',
            borderRadius: '8px',
            '&:hover': {
              backgroundColor: '#F1F5F9',
              borderColor: '#CBD5E1',
            },
          }}
        >
          Back to Dashboard
        </Button>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <IconButton
            onClick={handleRefresh}
            sx={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)',
              '&:hover': { backgroundColor: '#F8FAFC' },
            }}
          >
            <Refresh sx={{ color: '#64748B' }} />
          </IconButton>
          <Typography variant="h5" sx={{ fontWeight: 800, color: '#0F172A', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
            Renewal Control Panel
          </Typography>
        </Box>
      </Box>

      {/* KPI Cards Grid */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {/* Card 1: Total Tracked Expiries */}
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)' }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Box>
                  <Typography variant="body2" sx={{ color: '#64748B', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', mb: 1 }}>
                    Total Tracked
                  </Typography>
                  <Typography variant="h3" sx={{ fontWeight: 700, color: '#0F172A', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                    {totalTracked}
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: '#EFF6FF', color: '#2563EB', width: 48, height: 48, borderRadius: '10px' }}>
                  <Autorenew sx={{ fontSize: 28 }} />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Card 2: Expired Renewals */}
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)' }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Box>
                  <Typography variant="body2" sx={{ color: '#64748B', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', mb: 1 }}>
                    Expired Records
                  </Typography>
                  <Typography variant="h3" sx={{ fontWeight: 700, color: '#DC2626', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                    {expiredCount}
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: '#FEF2F2', color: '#EF4444', width: 48, height: 48, borderRadius: '10px' }}>
                  <Warning sx={{ fontSize: 28 }} />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Card 3: Due Soon Expiries */}
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)' }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Box>
                  <Typography variant="body2" sx={{ color: '#64748B', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', mb: 1 }}>
                    Due Soon (30d)
                  </Typography>
                  <Typography variant="h3" sx={{ fontWeight: 700, color: '#D97706', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                    {dueSoonCount}
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: '#FFFBEB', color: '#F59E0B', width: 48, height: 48, borderRadius: '10px' }}>
                  <EventNote sx={{ fontSize: 28 }} />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Card 4: Active/Renewed Expiries */}
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)' }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Box>
                  <Typography variant="body2" sx={{ color: '#64748B', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', mb: 1 }}>
                    Active Expiries
                  </Typography>
                  <Typography variant="h3" sx={{ fontWeight: 700, color: '#059669', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                    {activeCount}
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: '#ECFDF5', color: '#10B981', width: 48, height: 48, borderRadius: '10px' }}>
                  <CheckCircle sx={{ fontSize: 28 }} />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Tab Quick Filters */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          textColor="primary"
          indicatorColor="primary"
          variant="scrollable"
          scrollButtons="auto"
          sx={{
            '& .MuiTab-root': {
              textTransform: 'none',
              fontWeight: 600,
              fontSize: '14px',
              fontFamily: '"Inter", sans-serif',
              minWidth: 120,
              pb: 1.5,
            },
          }}
        >
          <Tab label="All Renewals" />
          <Tab label="Tax Expiries" />
          <Tab label="Fitness Expiries" />
          <Tab label="Due Soon" />
          <Tab label="Expired" />
        </Tabs>
      </Box>

      {/* Filter Card Bar */}
      <Card sx={{ borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)', mb: 3, p: 2, backgroundColor: '#FFFFFF' }}>
        <Grid container spacing={2} alignItems="center">
          {/* Search Field */}
          <Grid item xs={12} sm={4} md={4}>
            <TextField
              size="small"
              fullWidth
              placeholder="Search by vehicle number or owner..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              InputProps={{
                startAdornment: <Search sx={{ color: '#94A3B8', mr: 1, fontSize: 20 }} />,
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: '8px',
                  backgroundColor: '#F8FAFC',
                },
              }}
            />
          </Grid>

          {/* Renewal Category Select */}
          <Grid item xs={6} sm={3} md={2.5}>
            <FormControl size="small" fullWidth>
              <InputLabel id="filter-type-label">Renewal Type</InputLabel>
              <Select
                labelId="filter-type-label"
                value={selectedType}
                label="Renewal Type"
                onChange={(e) => setSelectedType(e.target.value)}
                sx={{ borderRadius: '8px', backgroundColor: '#F8FAFC' }}
              >
                <MenuItem value="All">All Types</MenuItem>
                <MenuItem value="Tax">Tax</MenuItem>
                <MenuItem value="Fitness">Fitness</MenuItem>
                <MenuItem value="Permit">Permit</MenuItem>
                <MenuItem value="National Permit">National Permit</MenuItem>
                <MenuItem value="Insurance">Insurance</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          {/* Status Select */}
          <Grid item xs={6} sm={3} md={2.5}>
            <FormControl size="small" fullWidth>
              <InputLabel id="filter-status-label">Status</InputLabel>
              <Select
                labelId="filter-status-label"
                value={selectedStatus}
                label="Status"
                onChange={(e) => setSelectedStatus(e.target.value)}
                sx={{ borderRadius: '8px', backgroundColor: '#F8FAFC' }}
              >
                <MenuItem value="All">All Statuses</MenuItem>
                <MenuItem value="expired">Expired</MenuItem>
                <MenuItem value="due">Due Soon</MenuItem>
                <MenuItem value="renewed">Active/Renewed</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          {/* Clear Filters Button */}
          <Grid item xs={12} sm={2} md={3} sx={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              variant="outlined"
              fullWidth
              onClick={() => {
                setSearchQuery('');
                setSelectedType('All');
                setSelectedStatus('All');
              }}
              sx={{
                textTransform: 'none',
                borderRadius: '8px',
                borderColor: '#CBD5E1',
                color: '#64748B',
                '&:hover': {
                  backgroundColor: '#F8FAFC',
                  borderColor: '#94A3B8',
                },
              }}
            >
              Clear Filters
            </Button>
          </Grid>
        </Grid>
      </Card>

      {/* Renewals Table */}
      <Card sx={{ borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)' }}>
        <CardContent sx={{ p: 0 }}>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
              <CircularProgress />
            </Box>
          ) : renewals.length === 0 ? (
            <Box sx={{ py: 8, textAlign: 'center' }}>
              <Typography variant="body1" sx={{ color: '#64748B' }}>
                No renewals found matching the specified filters.
              </Typography>
            </Box>
          ) : (
            <TableContainer component={Paper} elevation={0} sx={{ border: 'none', borderRadius: '12px' }}>
              <Table sx={{ minWidth: 650 }}>
                <TableHead sx={{ backgroundColor: '#F8FAFC' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700, color: '#475569', fontSize: '13px' }}>Vehicle Number</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: '#475569', fontSize: '13px' }}>Owner Name</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: '#475569', fontSize: '13px' }}>Vehicle Type</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: '#475569', fontSize: '13px' }}>Renewal Type</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: '#475569', fontSize: '13px' }}>Expiry Date</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: '#475569', fontSize: '13px' }}>Days Remaining</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: '#475569', fontSize: '13px', textAlign: 'center' }}>Status</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: '#475569', fontSize: '13px', textAlign: 'center' }}>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {renewals.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((item) => {
                    const statusStyle = getStatusStyle(item.status);
                    return (
                      <TableRow
                        key={item.id}
                        sx={{
                          '&:hover': { backgroundColor: '#F8FAFC' },
                          transition: 'background-color 0.2s ease',
                        }}
                      >
                        <TableCell>
                          <Button
                            onClick={() => handleOpenDetail(item)}
                            sx={{
                              fontWeight: 700,
                              color: '#2563EB',
                              fontFamily: 'monospace',
                              fontSize: '14px',
                              textTransform: 'none',
                              p: 0,
                              minWidth: 0,
                              '&:hover': {
                                textDecoration: 'underline',
                                backgroundColor: 'transparent',
                              },
                            }}
                          >
                            {item.vehicle_number}
                          </Button>
                        </TableCell>
                        <TableCell sx={{ color: '#334155', fontWeight: 500 }}>{item.owner_name}</TableCell>
                        <TableCell sx={{ color: '#475569', fontSize: '13px' }}>{item.vehicle_type}</TableCell>
                        <TableCell>
                          <Chip
                            label={item.renewal_type}
                            size="small"
                            sx={{
                              fontWeight: 600,
                              fontSize: '11px',
                              color: '#475569',
                              backgroundColor: '#F1F5F9',
                              border: '1px solid #E2E8F0',
                            }}
                          />
                        </TableCell>
                        <TableCell sx={{ color: '#475569', fontFamily: 'monospace' }}>
                          {item.expiry_date ? new Date(item.expiry_date).toLocaleDateString() : '-'}
                        </TableCell>
                        <TableCell sx={{ color: item.days_left < 0 ? '#DC2626' : item.days_left <= 30 ? '#D97706' : '#334155', fontWeight: 600 }}>
                          {formatDaysLeft(item.days_left)}
                        </TableCell>
                        <TableCell sx={{ textAlign: 'center' }}>
                          <Chip
                            label={statusStyle.text}
                            size="small"
                            sx={{
                              fontWeight: 700,
                              fontSize: '10px',
                              color: statusStyle.color,
                              backgroundColor: statusStyle.bg,
                              borderRadius: '6px',
                              border: '1px solid currentColor',
                            }}
                          />
                        </TableCell>
                        <TableCell sx={{ textAlign: 'center' }}>
                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() => handleOpenRenew(item)}
                            sx={{
                              textTransform: 'none',
                              borderRadius: '6px',
                              borderColor: '#3B82F6',
                              color: '#2563EB',
                              fontWeight: 600,
                              '&:hover': {
                                backgroundColor: '#EFF6FF',
                                borderColor: '#2563EB',
                              },
                            }}
                          >
                            Renew
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          )}
          <TablePagination
            rowsPerPageOptions={[10, 25, 50, 100]}
            component="div"
            count={renewals.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={(e, newPage) => setPage(newPage)}
            onRowsPerPageChange={(e) => {
              setRowsPerPage(parseInt(e.target.value, 10));
              setPage(0);
            }}
          />
        </CardContent>
      </Card>

      {/* Renew Form Modal */}
      <Dialog open={renewOpen} onClose={() => !submitting && setRenewOpen(false)} maxWidth="sm" fullWidth>
        <form onSubmit={handleRenewSubmit}>
          <DialogTitle sx={{ fontWeight: 700, color: '#0F172A' }}>
            Execute Renewal Transaction
          </DialogTitle>
          <DialogContent dividers>
            <Typography variant="body2" sx={{ color: '#64748B', mb: 3 }}>
              Enter the renewal credentials and the new expiry details for this vehicle.
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Vehicle Number"
                  fullWidth
                  disabled
                  value={selectedRenewal?.vehicle_number || ''}
                  size="small"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Renewal Category"
                  fullWidth
                  disabled
                  value={selectedRenewal?.renewal_type || ''}
                  size="small"
                />
              </Grid>
              
              {/* Conditional inputs for Insurance policies */}
              {selectedRenewal?.renewal_type === 'Insurance' && (
                <>
                  <Grid item xs={12}>
                    <TextField
                      label="New Policy Number"
                      fullWidth
                      required
                      placeholder="e.g. POL-1234567"
                      value={policyNum}
                      onChange={(e) => setPolicyNum(e.target.value)}
                      size="small"
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      label="Premium Amount (INR)"
                      fullWidth
                      required
                      type="number"
                      placeholder="e.g. 15000"
                      value={premiumAmount}
                      onChange={(e) => setPremiumAmount(e.target.value)}
                      size="small"
                    />
                  </Grid>
                </>
              )}

              <Grid item xs={12}>
                <TextField
                  label="New Expiry Date"
                  fullWidth
                  required
                  type="date"
                  InputLabelProps={{ shrink: true }}
                  value={renewExpiry}
                  onChange={(e) => setRenewExpiry(e.target.value)}
                  size="small"
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ p: 2.5 }}>
            <Button
              disabled={submitting}
              onClick={() => setRenewOpen(false)}
              sx={{ color: '#64748B', textTransform: 'none' }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={submitting}
              sx={{
                textTransform: 'none',
                backgroundColor: '#2563EB',
                borderRadius: '8px',
                px: 3,
                '&:hover': { backgroundColor: '#1D4ED8' },
              }}
            >
              {submitting ? <CircularProgress size={20} color="inherit" /> : 'Confirm Renewal'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Detail Modal */}
      <Dialog open={detailOpen} onClose={() => setDetailOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, color: '#0F172A' }}>
          Vehicle Quick Specs
        </DialogTitle>
        <DialogContent dividers>
          {detailItem && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Box>
                <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 600 }}>Vehicle Number</Typography>
                <Typography variant="body1" sx={{ fontWeight: 700, color: '#0F172A', fontFamily: 'monospace' }}>
                  {detailItem.vehicle_number}
                </Typography>
              </Box>
              <Box>
                <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 600 }}>Owner Name</Typography>
                <Typography variant="body1" sx={{ fontWeight: 500, color: '#334155' }}>
                  {detailItem.owner_name}
                </Typography>
              </Box>
              <Box>
                <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 600 }}>Vehicle Type</Typography>
                <Typography variant="body1" sx={{ fontWeight: 500, color: '#334155' }}>
                  {detailItem.vehicle_type}
                </Typography>
              </Box>
              <Box>
                <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 600 }}>Current Expiry</Typography>
                <Typography variant="body1" sx={{ fontWeight: 500, color: '#334155', fontFamily: 'monospace' }}>
                  {new Date(detailItem.expiry_date).toLocaleDateString()}
                </Typography>
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setDetailOpen(false)} sx={{ textTransform: 'none' }}>
            Close
          </Button>
          <Button
            variant="contained"
            onClick={() => {
              setDetailOpen(false);
              router.push(`/vehicles`);
            }}
            sx={{
              textTransform: 'none',
              backgroundColor: '#2563EB',
              borderRadius: '8px',
              '&:hover': { backgroundColor: '#1D4ED8' },
            }}
          >
            Go to Profile
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar alerts */}
      <Snackbar
        open={toastOpen}
        autoHideDuration={5000}
        onClose={() => setToastOpen(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert onClose={() => setToastOpen(false)} severity={toastSeverity} sx={{ width: '100%', borderRadius: '8px' }}>
          {toastMessage}
        </Alert>
      </Snackbar>
    </DashboardLayout>
  );
}
