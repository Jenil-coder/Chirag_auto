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
  Button,
  TextField,
  Select,
  MenuItem,
  FormControl,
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
  Snackbar,
  Alert,
} from '@mui/material';
import {
  Assessment,
  ArrowBack,
  Download,
  Print,
  Refresh,
} from '@mui/icons-material';
import DashboardLayout from '../../components/DashboardLayout';

export default function ReportsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [reportsData, setReportsData] = useState<any[]>([]);
  const [reportMetadata, setReportMetadata] = useState<any>(null);

  // Filters State
  const [reportType, setReportType] = useState('Office Report Short');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedCity, setSelectedCity] = useState('All');
  const [ownerName, setOwnerName] = useState('');
  const [citiesList, setCitiesList] = useState<string[]>([]);

  // Pagination States
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Toast Notification States
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastSeverity, setToastSeverity] = useState<'success' | 'error' | 'info' | 'warning'>('success');

  const triggerToast = (message: string, severity: 'success' | 'error' | 'info' | 'warning' = 'success') => {
    setToastMessage(message);
    setToastSeverity(severity);
    setToastOpen(true);
  };

  // Fetch unique cities to populate dropdown
  const fetchCities = async () => {
    const token = localStorage.getItem('accessToken');
    if (!token) return;
    try {
      const res = await fetch('http://localhost:3001/api/v1/dashboard/vehicles', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (res.ok) {
        const data = await res.json();
        const uniqueCities = Array.from(new Set(data.map((v: any) => v.city).filter(Boolean))) as string[];
        setCitiesList(uniqueCities.sort());
      }
    } catch (err) {
      console.error('Failed to fetch cities for filters:', err);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      router.push('/login');
      return;
    }
    fetchCities();
  }, [router]);

  const handleGenerateReport = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('accessToken');
    if (!token) return;

    setLoading(true);
    setReportsData([]);
    setReportMetadata(null);
    setPage(0);

    try {
      const res = await fetch('http://localhost:3001/api/v1/dashboard/reports', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: reportType,
          filters: {
            startDate: startDate || undefined,
            endDate: endDate || undefined,
            city: selectedCity !== 'All' ? selectedCity : undefined,
            ownerName: ownerName.trim() || undefined,
          },
        }),
      });

      if (!res.ok) {
        throw new Error('Failed to generate report');
      }

      const result = await res.json();
      setReportsData(result.data || []);
      setReportMetadata(result.report || null);
      triggerToast(`${reportType} generated successfully!`, 'success');
    } catch (err: any) {
      console.error(err);
      triggerToast(err.message || 'Error generating report', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Dynamic columns configuration based on active report type
  const getColumns = () => {
    switch (reportType) {
      case 'Office Report Short':
        return [
          { key: 'vehicle_number', label: 'Vehicle Number' },
          { key: 'owner_name', label: 'Owner Name' },
          { key: 'vehicle_type', label: 'Type' },
          { key: 'city', label: 'City' },
          { key: 'registration_date', label: 'Reg Date' },
        ];
      case 'Office Report Detailed':
        return [
          { key: 'vehicle_number', label: 'Vehicle Number' },
          { key: 'owner_name', label: 'Owner Name' },
          { key: 'chassis_number', label: 'Chassis Number' },
          { key: 'engine_number', label: 'Engine Number' },
          { key: 'vehicle_type', label: 'Type' },
          { key: 'city', label: 'City' },
          { key: 'tax_expiry', label: 'Tax Expiry' },
          { key: 'fitness_expiry', label: 'Fitness Expiry' },
          { key: 'permit_expiry', label: 'Permit Expiry' },
          { key: 'insurance_policy', label: 'Insurance Policy' },
          { key: 'class', label: 'Class' },
          { key: 'make', label: 'Make' },
          { key: 'model_year', label: 'Model Year' },
          { key: 'cylinder', label: 'Cylinder' },
          { key: 'hp', label: 'HP' },
          { key: 'rlw', label: 'RLW' },
          { key: 'uw', label: 'UW' },
          { key: 'plw', label: 'PLW' },
          { key: 'sc_ind', label: 'S_C_Ind' },
          { key: 'tax_upto_date', label: 'Tax Up To Date' },
          { key: 'tax_paid_date', label: 'Tax Paid Date' },
          { key: 'tax_amount', label: 'Tax Amount' },
          { key: 'tax_receipt_no', label: 'Tax Receipt No' },
          { key: 'tax_penalty', label: 'Tax Penalty' },
          { key: 'tax_interest', label: 'Tax Interest' },
          { key: 'tax_type', label: 'Tax Type' },
        ];
      case 'Tax Report':
      case 'Tax Label Report':
        return [
          { key: 'vehicle_number', label: 'Vehicle Number' },
          { key: 'owner_name', label: 'Owner Name' },
          { key: 'tax_expiry', label: 'Tax Expiry' },
          { key: 'tax_status', label: 'Status' },
        ];
      case 'Party Report':
        return [
          { key: 'owner_name', label: 'Owner Name' },
          { key: 'vehicle_number', label: 'Vehicle Number' },
          { key: 'vehicle_type', label: 'Type' },
          { key: 'city', label: 'City' },
          { key: 'registration_date', label: 'Reg Date' },
        ];
      case 'All Detail Report':
        return [
          { key: 'vehicle_number', label: 'Vehicle Number' },
          { key: 'owner_name', label: 'Owner Name' },
          { key: 'chassis_number', label: 'Chassis' },
          { key: 'engine_number', label: 'Engine' },
          { key: 'vehicle_type', label: 'Type' },
          { key: 'city', label: 'City' },
          { key: 'registration_date', label: 'Reg Date' },
          { key: 'tax_expiry', label: 'Tax Expiry' },
          { key: 'fitness_expiry', label: 'Fitness Expiry' },
          { key: 'permit_expiry', label: 'Permit Expiry' },
          { key: 'np_expiry', label: 'NP Expiry' },
          { key: 'insurance_policy', label: 'Policy' },
          { key: 'insurance_expiry', label: 'Insurance Expiry' },
          { key: 'class', label: 'Class' },
          { key: 'make', label: 'Make' },
          { key: 'model_year', label: 'Model Year' },
          { key: 'cylinder', label: 'Cylinder' },
          { key: 'hp', label: 'HP' },
          { key: 'rlw', label: 'RLW' },
          { key: 'uw', label: 'UW' },
          { key: 'plw', label: 'PLW' },
          { key: 'sc_ind', label: 'S_C_Ind' },
          { key: 'tax_upto_date', label: 'Tax Up To Date' },
          { key: 'tax_paid_date', label: 'Tax Paid Date' },
          { key: 'tax_amount', label: 'Tax Amount' },
          { key: 'tax_receipt_no', label: 'Tax Receipt No' },
          { key: 'tax_penalty', label: 'Tax Penalty' },
          { key: 'tax_interest', label: 'Tax Interest' },
          { key: 'tax_type', label: 'Tax Type' },
        ];
      case 'City Wise Report':
        return [
          { key: 'city', label: 'City' },
          { key: 'vehicle_number', label: 'Vehicle Number' },
          { key: 'owner_name', label: 'Owner Name' },
          { key: 'vehicle_type', label: 'Type' },
        ];
      case 'Inspection Report':
        return [
          { key: 'vehicle_number', label: 'Vehicle Number' },
          { key: 'owner_name', label: 'Owner Name' },
          { key: 'fitness_expiry', label: 'Fitness Expiry' },
          { key: 'fitness_status', label: 'Status' },
        ];
      default:
        return [];
    }
  };

  const handleExportCSV = () => {
    if (reportsData.length === 0) return;
    const columns = getColumns();
    const headers = columns.map(c => c.label).join(',');
    const rows = reportsData.map(row =>
      columns.map(c => {
        const val = row[c.key] || '';
        return `"${val.toString().replace(/"/g, '""')}"`;
      }).join(',')
    );

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${reportType.replace(/\s+/g, '_')}_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    triggerToast('Report exported as CSV successfully!', 'success');
  };

  const handleExportExcel = () => {
    if (reportsData.length === 0) return;
    const columns = getColumns();
    const headers = columns.map(c => c.label).join('\t');
    const rows = reportsData.map(row =>
      columns.map(c => {
        const val = row[c.key] ?? '';
        return val.toString().replace(/\t/g, ' ').replace(/\n/g, ' ');
      }).join('\t')
    );

    const content = [headers, ...rows].join('\n');
    const blob = new Blob([content], { type: 'application/vnd.ms-excel;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${reportType.replace(/\s+/g, '_')}_${Date.now()}.xls`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    triggerToast('Report exported as Excel successfully!', 'success');
  };

  const handlePrint = () => {
    window.print();
  };

  const columns = getColumns();

  return (
    <DashboardLayout title="Report Center">
      {/* Print Stylesheet Overrides */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #print-area, #print-area * {
            visibility: visible;
          }
          #print-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          /* Hide sidebar and buttons during print */
          nav, header, button, .no-print {
            display: none !important;
          }
        }
      `}</style>

      {/* Header and Back navigation */}
      <Box className="no-print" sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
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
        <Typography variant="h5" sx={{ fontWeight: 800, color: '#0F172A', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
          Report Generator Engine
        </Typography>
      </Box>

      {/* Filters Form Card */}
      <Card className="no-print" sx={{ borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)', mb: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <form onSubmit={handleGenerateReport}>
            <Grid container spacing={2.5} alignItems="center">
              {/* Report Type Select */}
              <Grid item xs={12} sm={6} md={3.5}>
                <FormControl size="small" fullWidth required>
                  <InputLabel id="report-type-label">Report Type</InputLabel>
                  <Select
                    labelId="report-type-label"
                    value={reportType}
                    label="Report Type"
                    onChange={(e) => setReportType(e.target.value)}
                    sx={{ borderRadius: '8px', backgroundColor: '#F8FAFC' }}
                  >
                    <MenuItem value="Office Report Short">Office Report Short</MenuItem>
                    <MenuItem value="Office Report Detailed">Office Report Detailed</MenuItem>
                    <MenuItem value="Tax Report">Tax Report</MenuItem>
                    <MenuItem value="Tax Label Report">Tax Label Report</MenuItem>
                    <MenuItem value="Party Report">Party Report</MenuItem>
                    <MenuItem value="All Detail Report">All Detail Report</MenuItem>
                    <MenuItem value="City Wise Report">City Wise Report</MenuItem>
                    <MenuItem value="Inspection Report">Inspection (Fitness) Report</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              {/* Start Date */}
              <Grid item xs={6} sm={3} md={2}>
                <TextField
                  label="Start Date"
                  type="date"
                  fullWidth
                  size="small"
                  InputLabelProps={{ shrink: true }}
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px', backgroundColor: '#F8FAFC' } }}
                />
              </Grid>

              {/* End Date */}
              <Grid item xs={6} sm={3} md={2}>
                <TextField
                  label="End Date"
                  type="date"
                  fullWidth
                  size="small"
                  InputLabelProps={{ shrink: true }}
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px', backgroundColor: '#F8FAFC' } }}
                />
              </Grid>

              {/* City Filter */}
              <Grid item xs={6} sm={6} md={2.25}>
                <FormControl size="small" fullWidth>
                  <InputLabel id="report-city-label">City/Location</InputLabel>
                  <Select
                    labelId="report-city-label"
                    value={selectedCity}
                    label="City/Location"
                    onChange={(e) => setSelectedCity(e.target.value)}
                    sx={{ borderRadius: '8px', backgroundColor: '#F8FAFC' }}
                  >
                    <MenuItem value="All">All Cities</MenuItem>
                    {citiesList.map((city) => (
                      <MenuItem key={city} value={city}>{city}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              {/* Party Name */}
              <Grid item xs={6} sm={6} md={2.25}>
                <TextField
                  label="Owner/Party Name"
                  placeholder="Filter by owner..."
                  fullWidth
                  size="small"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px', backgroundColor: '#F8FAFC' } }}
                />
              </Grid>

              {/* Form buttons */}
              <Grid item xs={12} sx={{ display: 'flex', gap: 1.5, justifyContent: 'flex-end', mt: 1 }}>
                <Button
                  variant="outlined"
                  onClick={() => {
                    setStartDate('');
                    setEndDate('');
                    setSelectedCity('All');
                    setOwnerName('');
                  }}
                  sx={{
                    textTransform: 'none',
                    borderRadius: '8px',
                    borderColor: '#CBD5E1',
                    color: '#64748B',
                    '&:hover': { backgroundColor: '#F8FAFC', borderColor: '#94A3B8' },
                  }}
                >
                  Clear Filters
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  disabled={loading}
                  sx={{
                    textTransform: 'none',
                    borderRadius: '8px',
                    backgroundColor: '#2563EB',
                    px: 3,
                    '&:hover': { backgroundColor: '#1D4ED8' },
                  }}
                >
                  {loading ? <CircularProgress size={20} color="inherit" /> : 'Generate Report'}
                </Button>
              </Grid>
            </Grid>
          </form>
        </CardContent>
      </Card>

      {/* Report Preview & Printing Area */}
      {reportsData.length > 0 && (
        <Card id="print-area" sx={{ borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)' }}>
          <CardContent sx={{ p: 3 }}>
            {/* Report Metadata and Branding */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
              <Box>
                <Typography variant="h5" sx={{ fontWeight: 800, color: '#0F172A', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                  {reportMetadata?.reportName || `${reportType} Report`}
                </Typography>
                <Typography variant="caption" sx={{ color: '#64748B', display: 'block', mt: 0.5 }}>
                  Report ID: {reportMetadata?.id} | Generated by: {reportMetadata?.generatedBy} | Date: {new Date(reportMetadata?.generatedAt).toLocaleString()}
                </Typography>
                <Typography variant="caption" sx={{ color: '#059669', fontWeight: 600, display: 'block', mt: 0.5 }}>
                  ● Count: {reportsData.length} records retrieved
                </Typography>
              </Box>
              <Box className="no-print" sx={{ display: 'flex', gap: 1 }}>
                <Button
                  variant="outlined"
                  startIcon={<Print />}
                  onClick={handlePrint}
                  sx={{ textTransform: 'none', borderRadius: '8px', borderColor: '#E2E8F0', color: '#475569' }}
                >
                  Print Report
                </Button>
                <Button
                  variant="contained"
                  startIcon={<Download />}
                  onClick={handleExportCSV}
                  sx={{ textTransform: 'none', borderRadius: '8px', backgroundColor: '#10B981', '&:hover': { backgroundColor: '#059669' } }}
                >
                  Export CSV
                </Button>
                <Button
                  variant="contained"
                  startIcon={<Download />}
                  onClick={handleExportExcel}
                  sx={{ textTransform: 'none', borderRadius: '8px', backgroundColor: '#3B82F6', '&:hover': { backgroundColor: '#2563EB' } }}
                >
                  Export Excel
                </Button>
              </Box>
            </Box>

            <Divider sx={{ mb: 3 }} />

            {/* Preview Table */}
            <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid #E2E8F0', borderRadius: '8px' }}>
              <Table sx={{ minWidth: 650 }}>
                <TableHead sx={{ backgroundColor: '#F8FAFC' }}>
                  <TableRow>
                    {columns.map((col) => (
                      <TableCell key={col.key} sx={{ fontWeight: 700, color: '#475569', fontSize: '13px' }}>
                        {col.label}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {reportsData.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((row, index) => (
                    <TableRow key={index} sx={{ '&:hover': { backgroundColor: '#F8FAFC' }, transition: 'background-color 0.2s ease' }}>
                      {columns.map((col) => {
                        const val = row[col.key];
                        // Render status chips nicely
                        if (col.key === 'tax_status' || col.key === 'fitness_status') {
                          const isExpired = val === 'expired';
                          const isDue = val === 'due';
                          return (
                            <TableCell key={col.key}>
                              <Chip
                                label={val ? val.toUpperCase() : '-'}
                                size="small"
                                sx={{
                                  fontWeight: 700,
                                  fontSize: '10px',
                                  color: isExpired ? '#DC2626' : isDue ? '#D97706' : '#059669',
                                  backgroundColor: isExpired ? '#FEE2E2' : isDue ? '#FEF3C7' : '#D1FAE5',
                                  borderRadius: '6px',
                                }}
                              />
                            </TableCell>
                          );
                        }
                        return (
                          <TableCell key={col.key} sx={{ color: '#334155', fontWeight: col.key === 'vehicle_number' ? 700 : 500, fontFamily: col.key === 'vehicle_number' ? 'monospace' : 'inherit' }}>
                            {val || '-'}
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>

            <TablePagination
              className="no-print"
              rowsPerPageOptions={[10, 25, 50, 100]}
              component="div"
              count={reportsData.length}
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
      )}

      {/* Empty State */}
      {!loading && reportsData.length === 0 && (
        <Box className="no-print" sx={{ py: 10, textAlign: 'center', backgroundColor: '#FFFFFF', borderRadius: '12px', border: '1px dashed #CBD5E1' }}>
          <Avatar sx={{ bgcolor: '#EFF6FF', color: '#2563EB', width: 64, height: 64, mx: 'auto', mb: 2 }}>
            <Assessment sx={{ fontSize: 36 }} />
          </Avatar>
          <Typography variant="h6" sx={{ fontWeight: 700, color: '#0F172A', mb: 1 }}>
            No report data compiled
          </Typography>
          <Typography variant="body2" sx={{ color: '#64748B', maxWidth: 400, mx: 'auto' }}>
            Choose a report type and configure filtering options above to generate operational statistics and charts.
          </Typography>
        </Box>
      )}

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
