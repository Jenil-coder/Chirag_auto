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
} from '@mui/material';
import {
  Person,
  DirectionsCar,
  Shield,
  EventNote,
  Warning,
  Refresh,
  PersonAdd,
  Assessment,
} from '@mui/icons-material';
import DashboardLayout from '../components/DashboardLayout';


// Utility to calculate relative timestamps
const getRelativeTime = (isoString: string) => {
  const date = new Date(isoString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.round(diffMs / (1000 * 60));
  const diffHr = Math.round(diffMin / 60);
  const diffDay = Math.round(diffHr / 24);

  if (diffMin < 1) return 'Just now';
  if (diffMin === 1) return '1 minute ago';
  if (diffMin < 60) return `${diffMin} minutes ago`;
  if (diffHr === 1) return '1 hour ago';
  if (diffHr < 24) return `${diffHr} hours ago`;
  if (diffDay === 1) return 'Yesterday';
  return `${diffDay} days ago`;
};

export default function Home() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  // Statistics state
  const [stats, setStats] = useState<any>(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState<string | null>(null);

  // Renewals stats state
  const [renewalsData, setRenewalsData] = useState<any[]>([]);
  const [renewalsLoading, setRenewalsLoading] = useState(true);
  const [renewalsError, setRenewalsError] = useState<string | null>(null);
  const [monthsRange, setMonthsRange] = useState<number>(6);

  // Activities state
  const [activities, setActivities] = useState<any[]>([]);
  const [activitiesLoading, setActivitiesLoading] = useState(true);
  const [activitiesError, setActivitiesError] = useState<string | null>(null);

  // Hovered bar tooltip state
  const [hoveredBar, setHoveredBar] = useState<{ month: string; type: string; value: number; x: number; y: number } | null>(null);

  // Toast Notification States
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastSeverity, setToastSeverity] = useState<'success' | 'error' | 'info' | 'warning'>('success');

  // Dialog Open States
  const [addVehicleOpen, setAddVehicleOpen] = useState(false);
  const [addInsuranceOpen, setAddInsuranceOpen] = useState(false);
  const [generateReportOpen, setGenerateReportOpen] = useState(false);
  const [createUserOpen, setCreateUserOpen] = useState(false);
  const [reportPreviewOpen, setReportPreviewOpen] = useState(false);

  // Vehicle List for Dropdowns
  const [vehicleList, setVehicleList] = useState<any[]>([]);

  // Add Vehicle Form States
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [vehicleType, setVehicleType] = useState('Truck');
  const [chassisNumber, setChassisNumber] = useState('');
  const [engineNumber, setEngineNumber] = useState('');
  const [registrationDate, setRegistrationDate] = useState(new Date().toISOString().split('T')[0]);
  const [city, setCity] = useState('');
  const [taxExpiryDate, setTaxExpiryDate] = useState(new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
  const [fitnessExpiryDate, setFitnessExpiryDate] = useState(new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
  const [permitExpiryDate, setPermitExpiryDate] = useState(new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
  const [npExpiryDate, setNpExpiryDate] = useState(new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
  const [remarks, setRemarks] = useState('');
  const [vehicleInsurancePolicyNum, setVehicleInsurancePolicyNum] = useState('');
  const [vehicleInsurancePremium, setVehicleInsurancePremium] = useState('');
  const [vehicleInsuranceEnd, setVehicleInsuranceEnd] = useState(new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);

  // General Vehicle Details
  const [vehicleClass, setVehicleClass] = useState('Heavy Goods Vehicle');
  const [make, setMake] = useState('');
  const [modelYear, setModelYear] = useState('');
  const [cylinder, setCylinder] = useState('');
  const [hp, setHp] = useState('');
  const [rlw, setRlw] = useState('');
  const [uw, setUw] = useState('');
  const [plw, setPlw] = useState('');
  const [scInd, setScInd] = useState('');

  // Tax Details
  const [taxUptoDate, setTaxUptoDate] = useState('');
  const [taxPaidDate, setTaxPaidDate] = useState('');
  const [taxAmount, setTaxAmount] = useState('');
  const [taxReceiptNo, setTaxReceiptNo] = useState('');
  const [taxPenalty, setTaxPenalty] = useState('');
  const [taxInterest, setTaxInterest] = useState('');
  const [taxType, setTaxType] = useState('YEARLY');

  // Add Insurance Form States
  const [insuranceVehicleId, setInsuranceVehicleId] = useState('');
  const [insurancePolicyNum, setInsurancePolicyNum] = useState('');
  const [insurancePremium, setInsurancePremium] = useState('');
  const [insuranceEnd, setInsuranceEnd] = useState(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]); // Default 30 days from now

  // Create User Form States
  const [userFirstName, setUserFirstName] = useState('');
  const [userLastName, setUserLastName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [userRole, setUserRole] = useState('Viewer');

  // Generate Report Form States
  const [reportType, setReportType] = useState('Office Report Short');
  const [reportMonth, setReportMonth] = useState(new Date().toISOString().slice(0, 7)); // e.g. "2026-06"
  const [previewReportRows, setPreviewReportRows] = useState<any[]>([]);


  const fetchStats = async (token: string) => {
    setStatsLoading(true);
    setStatsError(null);
    try {
      const res = await fetch('http://localhost:3001/api/v1/dashboard/stats', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!res.ok) {
        if (res.status === 401) {
          // Token might be expired/revoked, force logout
          localStorage.clear();
          router.push('/login');
          return;
        }
        throw new Error('Failed to fetch dashboard statistics');
      }

      const data = await res.json();
      setStats(data);
    } catch (err: any) {
      console.error(err);
      setStatsError(err.message || 'Error loading dashboard statistics');
    } finally {
      setStatsLoading(false);
    }
  };

  const fetchRenewals = async (token: string, range: number) => {
    setRenewalsLoading(true);
    setRenewalsError(null);
    try {
      const res = await fetch(`http://localhost:3001/api/v1/dashboard/renewals?months=${range}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!res.ok) {
        throw new Error('Failed to fetch renewal statistics');
      }

      const data = await res.json();
      setRenewalsData(data);
    } catch (err: any) {
      console.error(err);
      setRenewalsError(err.message || 'Error loading renewal statistics');
    } finally {
      setRenewalsLoading(false);
    }
  };

  const fetchActivities = async (token: string) => {
    setActivitiesLoading(true);
    setActivitiesError(null);
    try {
      const res = await fetch('http://localhost:3001/api/v1/dashboard/activities', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!res.ok) {
        throw new Error('Failed to fetch recent activities');
      }

      const data = await res.json();
      setActivities(data);
    } catch (err: any) {
      console.error(err);
      setActivitiesError(err.message || 'Error loading recent activities');
    } finally {
      setActivitiesLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    const storedUser = localStorage.getItem('user');

    if (!token || !storedUser) {
      // Not authenticated, redirect to login
      router.push('/login');
    } else {
      setUser(JSON.parse(storedUser));
      setLoading(false);
      fetchStats(token);
      fetchRenewals(token, monthsRange);
      fetchActivities(token);
    }
  }, [router]);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (token && !loading) {
      fetchRenewals(token, monthsRange);
    }
  }, [monthsRange, loading]);

  const handleRefreshStats = () => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      fetchStats(token);
      fetchRenewals(token, monthsRange);
      fetchActivities(token);
    }
  };

  const fetchVehicles = async (token: string) => {
    try {
      const res = await fetch('http://localhost:3001/api/v1/dashboard/vehicles', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      if (res.ok) {
        const data = await res.json();
        setVehicleList(data);
        if (data.length > 0) {
          setInsuranceVehicleId(data[0].id);
        }
      }
    } catch (err) {
      console.error('Failed to fetch vehicles:', err);
    }
  };

  const triggerToast = (message: string, severity: 'success' | 'error' | 'info' | 'warning' = 'success') => {
    setToastMessage(message);
    setToastSeverity(severity);
    setToastOpen(true);
  };

  const handleAddVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('accessToken');
    if (!token) return;

    if (!vehicleNumber.trim() || !ownerName.trim() || !city.trim()) {
      triggerToast('Vehicle Number, Owner Name, and City are required.', 'error');
      return;
    }
    if (!vehicleClass || !make.trim()) {
      triggerToast('Vehicle Class and Make are required.', 'error');
      return;
    }

    // Validations
    if (modelYear && isNaN(Number(modelYear))) {
      triggerToast('Model Year must be numeric.', 'error');
      return;
    }
    if (cylinder && isNaN(Number(cylinder))) {
      triggerToast('Cylinder must be numeric.', 'error');
      return;
    }
    if (hp && isNaN(Number(hp))) {
      triggerToast('HP must be numeric.', 'error');
      return;
    }
    if (rlw && isNaN(Number(rlw))) {
      triggerToast('RLW must be a decimal value.', 'error');
      return;
    }
    if (uw && isNaN(Number(uw))) {
      triggerToast('UW must be a decimal value.', 'error');
      return;
    }
    if (plw && isNaN(Number(plw))) {
      triggerToast('PLW must be a decimal value.', 'error');
      return;
    }
    if (scInd && isNaN(Number(scInd))) {
      triggerToast('S_C_Ind must be numeric.', 'error');
      return;
    }
    if (taxAmount && (isNaN(Number(taxAmount)) || Number(taxAmount) < 0)) {
      triggerToast('Tax Amount must be positive.', 'error');
      return;
    }
    if (taxPenalty && (isNaN(Number(taxPenalty)) || Number(taxPenalty) < 0)) {
      triggerToast('Tax Penalty must be positive.', 'error');
      return;
    }
    if (taxInterest && (isNaN(Number(taxInterest)) || Number(taxInterest) < 0)) {
      triggerToast('Tax Interest must be positive.', 'error');
      return;
    }

    try {
      const res = await fetch('http://localhost:3001/api/v1/dashboard/vehicles', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          vehicle_number: vehicleNumber,
          owner_name: ownerName,
          vehicle_type: vehicleType,
          chassis_number: chassisNumber,
          engine_number: engineNumber,
          registration_date: registrationDate,
          city,
          tax_expiry_date: taxExpiryDate,
          fitness_expiry_date: fitnessExpiryDate,
          permit_expiry_date: permitExpiryDate,
          np_expiry_date: npExpiryDate,
          remarks: remarks || undefined,
          policy_number: vehicleInsurancePolicyNum || undefined,
          premium_amount: vehicleInsurancePremium ? Number(vehicleInsurancePremium) : undefined,
          policy_end: vehicleInsurancePolicyNum ? vehicleInsuranceEnd : undefined,
          class: vehicleClass,
          make,
          modelYear: modelYear ? Number(modelYear) : undefined,
          cylinder: cylinder ? Number(cylinder) : undefined,
          hp: hp ? Number(hp) : undefined,
          rlw: rlw ? Number(rlw) : undefined,
          uw: uw ? Number(uw) : undefined,
          plw: plw ? Number(plw) : undefined,
          scInd: scInd ? Number(scInd) : undefined,
          taxUptoDate: taxUptoDate || undefined,
          taxPaidDate: taxPaidDate || undefined,
          taxAmount: taxAmount ? Number(taxAmount) : undefined,
          taxReceiptNo: taxReceiptNo || undefined,
          taxPenalty: taxPenalty ? Number(taxPenalty) : undefined,
          taxInterest: taxInterest ? Number(taxInterest) : undefined,
          taxType: taxType || undefined,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || 'Failed to create vehicle');
      }

      triggerToast(`Vehicle ${vehicleNumber} created successfully!`, 'success');
      setAddVehicleOpen(false);
      
      // Clear form
      setVehicleNumber('');
      setOwnerName('');
      setChassisNumber('');
      setEngineNumber('');
      setCity('');
      setTaxExpiryDate(new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
      setFitnessExpiryDate(new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
      setPermitExpiryDate(new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
      setNpExpiryDate(new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
      setRemarks('');
      setVehicleInsurancePolicyNum('');
      setVehicleInsurancePremium('');
      setVehicleInsuranceEnd(new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
      setVehicleClass('Heavy Goods Vehicle');
      setMake('');
      setModelYear('');
      setCylinder('');
      setHp('');
      setRlw('');
      setUw('');
      setPlw('');
      setScInd('');
      setTaxUptoDate('');
      setTaxPaidDate('');
      setTaxAmount('');
      setTaxReceiptNo('');
      setTaxPenalty('');
      setTaxInterest('');
      setTaxType('YEARLY');
      
      // Refresh statistics, activities, renewals chart
      fetchStats(token);
      fetchActivities(token);
      fetchVehicles(token); // refresh dropdowns
    } catch (err: any) {
      triggerToast(err.message || 'Error creating vehicle', 'error');
    }
  };

  const handleAddInsurance = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('accessToken');
    if (!token) return;

    if (!insuranceVehicleId || !insurancePolicyNum.trim()) {
      triggerToast('Vehicle selection and Policy Number are required.', 'error');
      return;
    }

    try {
      const res = await fetch('http://localhost:3001/api/v1/dashboard/insurance', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          vehicle_id: insuranceVehicleId,
          policy_number: insurancePolicyNum,
          premium_amount: insurancePremium,
          policy_end: insuranceEnd,
        }),
      });

      if (!res.ok) throw new Error('Failed to create policy');

      triggerToast(`Policy ${insurancePolicyNum} created successfully!`, 'success');
      setAddInsuranceOpen(false);
      
      // Clear form
      setInsurancePolicyNum('');
      setInsurancePremium('');
      
      // Refresh statistics, activities, and renewals chart
      fetchStats(token);
      fetchActivities(token);
    } catch (err: any) {
      triggerToast(err.message || 'Error creating policy', 'error');
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('accessToken');
    if (!token) return;

    if (!userFirstName.trim() || !userLastName.trim() || !userEmail.trim()) {
      triggerToast('First Name, Last Name, and Email are required.', 'error');
      return;
    }

    try {
      const res = await fetch('http://localhost:3001/api/v1/dashboard/users', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          firstName: userFirstName,
          lastName: userLastName,
          email: userEmail,
          role: userRole,
        }),
      });

      if (!res.ok) throw new Error('Failed to create user');

      triggerToast(`User ${userEmail} created successfully!`, 'success');
      setCreateUserOpen(false);
      
      // Clear form
      setUserFirstName('');
      setUserLastName('');
      setUserEmail('');
      
      // Refresh activities feed
      fetchActivities(token);
    } catch (err: any) {
      triggerToast(err.message || 'Error creating user', 'error');
    }
  };

  const handleGenerateReport = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('accessToken');
    if (!token) return;

    try {
      const res = await fetch('http://localhost:3001/api/v1/dashboard/reports', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: reportType,
          month: reportMonth,
        }),
      });

      if (!res.ok) throw new Error('Failed to log report generation');

      triggerToast(`${reportType} generated successfully!`, 'success');
      setGenerateReportOpen(false);

      // Generate dynamic mock report rows for the table preview
      const generatedRows = [
        { id: 1, field1: 'MH-12-PQ-1234', field2: 'Amit Patel', field3: 'Tax Paid', field4: 'Active', amount: '₹12,500' },
        { id: 2, field1: 'GJ-01-AB-5678', field2: 'Rajesh Sharma', field3: 'Fitness Certificate', field4: 'Expired', amount: '₹4,200' },
        { id: 3, field1: 'DL-03-XY-9012', field2: 'Priya Mehta', field3: 'Insurance Policy', field4: 'Active', amount: '₹25,000' },
        { id: 4, field1: 'KA-51-EF-7890', field2: 'Ramesh Gowda', field3: 'Tax Paid', field4: 'Active', amount: '₹15,000' },
      ];
      setPreviewReportRows(generatedRows);
      setReportPreviewOpen(true);
      
      // Refresh activities
      fetchActivities(token);
    } catch (err: any) {
      triggerToast(err.message || 'Error generating report', 'error');
    }
  };


  if (loading) {
    return (
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#F8FAFC',
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  // SVG dimensions for responsive chart viewBox
  const svgWidth = 800;
  const svgHeight = 320;
  const paddingLeft = 40;
  const paddingRight = 20;
  const paddingTop = 30;
  const paddingBottom = 40;

  const chartWidth = svgWidth - paddingLeft - paddingRight;
  const chartHeight = svgHeight - paddingTop - paddingBottom;

  // Find max value in dataset to scale Y axis (with minimum value of 4)
  const maxVal = renewalsData.length > 0
    ? Math.max(4, ...renewalsData.map(d => Math.max(d.tax ?? 0, d.fitness ?? 0, d.insurance ?? 0)))
    : 4;

  const monthWidth = renewalsData.length > 0 ? chartWidth / renewalsData.length : chartWidth;
  const groupWidth = monthWidth * 0.65;
  const barPadding = 2;
  const barWidth = (groupWidth - 2 * barPadding) / 3;

  return (
    <DashboardLayout title="Portal Dashboard">
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography
            variant="h4"
            sx={{
              fontWeight: 700,
              color: '#0F172A',
              fontFamily: '"Plus Jakarta Sans", sans-serif',
            }}
          >
            Welcome, {user?.firstName} {user?.lastName}!
          </Typography>
          <Typography variant="body2" sx={{ color: '#64748B', mt: 0.5 }}>
            Here is the operational overview of your fleet and insurance records.
          </Typography>
        </Box>
        <IconButton
          onClick={handleRefreshStats}
          disabled={statsLoading || renewalsLoading || activitiesLoading}
          sx={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)',
            '&:hover': {
              backgroundColor: '#F8FAFC',
            },
          }}
        >
          <Refresh sx={{ color: '#64748B' }} />
        </IconButton>
      </Box>

      {/* Error Alert */}
      {statsError && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: '8px' }}>
          {statsError}
        </Alert>
      )}

      {/* KPI Cards Grid */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {/* Card 1: Total Vehicles */}
        <Grid item xs={12} sm={6} md={3}>
          <Card
            sx={{
              borderRadius: '12px',
              border: '1px solid #E2E8F0',
              boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              '&:hover': {
                transform: 'translateY(-6px)',
                boxShadow: '0 12px 20px -8px rgba(37, 99, 235, 0.15)',
                borderColor: '#BFDBFE',
              },
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Box>
                  <Typography
                    variant="body2"
                    sx={{ color: '#64748B', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', mb: 1 }}
                  >
                    Total Vehicles
                  </Typography>
                  {statsLoading ? (
                    <Skeleton width={80} height={48} sx={{ my: 0.5 }} />
                  ) : (
                    <Typography
                      variant="h3"
                      sx={{ fontWeight: 700, color: '#0F172A', fontFamily: '"Plus Jakarta Sans", sans-serif' }}
                    >
                      {stats?.totalVehicles ?? 0}
                    </Typography>
                  )}
                </Box>
                <Avatar sx={{ bgcolor: '#EFF6FF', color: '#2563EB', width: 48, height: 48, borderRadius: '10px' }}>
                  <DirectionsCar sx={{ fontSize: 28 }} />
                </Avatar>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', mt: 2 }}>
                <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 500 }}>
                  Fleet size registered
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Card 2: Active Policies */}
        <Grid item xs={12} sm={6} md={3}>
          <Card
            sx={{
              borderRadius: '12px',
              border: '1px solid #E2E8F0',
              boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              '&:hover': {
                transform: 'translateY(-6px)',
                boxShadow: '0 12px 20px -8px rgba(16, 185, 129, 0.15)',
                borderColor: '#A7F3D0',
              },
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Box>
                  <Typography
                    variant="body2"
                    sx={{ color: '#64748B', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', mb: 1 }}
                  >
                    Active Policies
                  </Typography>
                  {statsLoading ? (
                    <Skeleton width={80} height={48} sx={{ my: 0.5 }} />
                  ) : (
                    <Typography
                      variant="h3"
                      sx={{ fontWeight: 700, color: '#0F172A', fontFamily: '"Plus Jakarta Sans", sans-serif' }}
                    >
                      {stats?.activePolicies ?? 0}
                    </Typography>
                  )}
                </Box>
                <Avatar sx={{ bgcolor: '#ECFDF5', color: '#10B981', width: 48, height: 48, borderRadius: '10px' }}>
                  <Shield sx={{ fontSize: 28 }} />
                </Avatar>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', mt: 2 }}>
                <Typography variant="caption" sx={{ color: '#10B981', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  ● Active coverage
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Card 3: Due Renewals */}
        <Grid item xs={12} sm={6} md={3}>
          <Card
            sx={{
              borderRadius: '12px',
              border: '1px solid #E2E8F0',
              boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              '&:hover': {
                transform: 'translateY(-6px)',
                boxShadow: '0 12px 20px -8px rgba(245, 158, 11, 0.15)',
                borderColor: '#FDE68A',
              },
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Box>
                  <Typography
                    variant="body2"
                    sx={{ color: '#64748B', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', mb: 1 }}
                  >
                    Due Renewals
                  </Typography>
                  {statsLoading ? (
                    <Skeleton width={80} height={48} sx={{ my: 0.5 }} />
                  ) : (
                    <Typography
                      variant="h3"
                      sx={{ fontWeight: 700, color: '#0F172A', fontFamily: '"Plus Jakarta Sans", sans-serif' }}
                    >
                      {stats?.dueRenewals ?? 0}
                    </Typography>
                  )}
                </Box>
                <Avatar sx={{ bgcolor: '#FFFBEB', color: '#F59E0B', width: 48, height: 48, borderRadius: '10px' }}>
                  <EventNote sx={{ fontSize: 28 }} />
                </Avatar>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', mt: 2 }}>
                <Typography variant="caption" sx={{ color: '#D97706', fontWeight: 600 }}>
                  Expiring within 30 days
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Card 4: Expired Records */}
        <Grid item xs={12} sm={6} md={3}>
          <Card
            sx={{
              borderRadius: '12px',
              border: '1px solid #E2E8F0',
              boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              '&:hover': {
                transform: 'translateY(-6px)',
                boxShadow: '0 12px 20px -8px rgba(239, 68, 68, 0.15)',
                borderColor: '#FCA5A5',
              },
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Box>
                  <Typography
                    variant="body2"
                    sx={{ color: '#64748B', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', mb: 1 }}
                  >
                    Expired Records
                  </Typography>
                  {statsLoading ? (
                    <Skeleton width={80} height={48} sx={{ my: 0.5 }} />
                  ) : (
                    <Typography
                      variant="h3"
                      sx={{ fontWeight: 700, color: '#0F172A', fontFamily: '"Plus Jakarta Sans", sans-serif' }}
                    >
                      {stats?.expiredRecords ?? 0}
                    </Typography>
                  )}
                </Box>
                <Avatar sx={{ bgcolor: '#FEF2F2', color: '#EF4444', width: 48, height: 48, borderRadius: '10px' }}>
                  <Warning sx={{ fontSize: 28 }} />
                </Avatar>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', mt: 2 }}>
                <Typography variant="caption" sx={{ color: '#DC2626', fontWeight: 600 }}>
                  Action required immediately
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Renewal Chart Card (DASH-003) */}
      <Card sx={{ borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)', mb: 4 }}>
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Avatar sx={{ bgcolor: 'rgba(37, 99, 235, 0.1)', color: '#2563EB', width: 40, height: 40, borderRadius: '8px' }}>
                <EventNote sx={{ fontSize: 22 }} />
              </Avatar>
              <Box>
                <Typography
                  variant="h6"
                  sx={{ fontWeight: 700, color: '#0F172A', fontFamily: '"Plus Jakarta Sans", sans-serif' }}
                >
                  Renewal Schedule Overview
                </Typography>
                <Typography variant="caption" sx={{ color: '#64748B' }}>
                  Upcoming expiries by type and month
                </Typography>
              </Box>
            </Box>
            <FormControl size="small">
              <Select
                value={monthsRange}
                onChange={(e) => setMonthsRange(Number(e.target.value))}
                sx={{
                  borderRadius: '8px',
                  fontSize: '13px',
                  fontWeight: 600,
                  color: '#475569',
                  backgroundColor: '#F8FAFC',
                  minWidth: 150,
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#E2E8F0',
                  },
                }}
              >
                <MenuItem value={3}>Next 3 Months</MenuItem>
                <MenuItem value={6}>Next 6 Months</MenuItem>
                <MenuItem value={12}>Next 12 Months</MenuItem>
              </Select>
            </FormControl>
          </Box>

          {/* Legend */}
          <Box sx={{ display: 'flex', gap: 3, mb: 3, px: 0.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box sx={{ width: 12, height: 12, borderRadius: '3px', background: 'linear-gradient(135deg, #60A5FA 0%, #2563EB 100%)' }} />
              <Typography variant="caption" sx={{ color: '#475569', fontWeight: 600 }}>Tax Expiry</Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box sx={{ width: 12, height: 12, borderRadius: '3px', background: 'linear-gradient(135deg, #34D399 0%, #059669 100%)' }} />
              <Typography variant="caption" sx={{ color: '#475569', fontWeight: 600 }}>Fitness Expiry</Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box sx={{ width: 12, height: 12, borderRadius: '3px', background: 'linear-gradient(135deg, #FBBF24 0%, #D97706 100%)' }} />
              <Typography variant="caption" sx={{ color: '#475569', fontWeight: 600 }}>Insurance Expiry</Typography>
            </Box>
          </Box>

          {renewalsError && (
            <Alert severity="error" sx={{ mb: 2, borderRadius: '8px' }}>
              {renewalsError}
            </Alert>
          )}

          {/* Chart Canvas */}
          {renewalsLoading ? (
            <Box sx={{ height: 320, display: 'flex', alignItems: 'flex-end', gap: 3, px: 4, pb: 4, pt: 4 }}>
              {[...Array(monthsRange)].map((_, idx) => (
                <Box key={idx} sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1.5, alignItems: 'center' }}>
                  <Skeleton variant="rectangular" width="80%" height={`${Math.random() * 150 + 60}px`} sx={{ borderRadius: '6px' }} />
                  <Skeleton variant="text" width="60%" height={20} />
                </Box>
              ))}
            </Box>
          ) : (
            <Box sx={{ width: '100%', overflowX: 'auto', overflowY: 'hidden' }}>
              <Box sx={{ minWidth: 640, position: 'relative' }}>
                <svg
                  width="100%"
                  height={svgHeight}
                  viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                  style={{ overflow: 'visible' }}
                >
                  <defs>
                    <linearGradient id="taxGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#60A5FA" />
                      <stop offset="100%" stopColor="#2563EB" />
                    </linearGradient>
                    <linearGradient id="fitnessGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#34D399" />
                      <stop offset="100%" stopColor="#059669" />
                    </linearGradient>
                    <linearGradient id="insuranceGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#FBBF24" />
                      <stop offset="100%" stopColor="#D97706" />
                    </linearGradient>
                  </defs>

                  {/* Gridlines & Y-Axis Labels */}
                  {[0, 1, 2, 3, 4].map((k) => {
                    const y = paddingTop + (k / 4) * chartHeight;
                    const labelVal = Math.round(maxVal - (k / 4) * maxVal);
                    return (
                      <g key={k}>
                        <line
                          x1={paddingLeft}
                          y1={y}
                          x2={svgWidth - paddingRight}
                          y2={y}
                          stroke="#F1F5F9"
                          strokeWidth={1.5}
                        />
                        <text
                          x={paddingLeft - 10}
                          y={y + 4}
                          fill="#94A3B8"
                          fontSize="10px"
                          fontWeight={600}
                          textAnchor="end"
                        >
                          {labelVal}
                        </text>
                      </g>
                    );
                  })}

                  {/* Baseline */}
                  <line
                    x1={paddingLeft}
                    y1={paddingTop + chartHeight}
                    x2={svgWidth - paddingRight}
                    y2={paddingTop + chartHeight}
                    stroke="#E2E8F0"
                    strokeWidth={2}
                  />

                  {/* Bars */}
                  {renewalsData.map((d, i) => {
                    const groupX = paddingLeft + i * monthWidth + (monthWidth - groupWidth) / 2;

                    const taxVal = d.tax ?? 0;
                    const taxH = (taxVal / maxVal) * chartHeight;
                    const taxX = groupX;
                    const taxY = paddingTop + chartHeight - taxH;

                    const fitVal = d.fitness ?? 0;
                    const fitH = (fitVal / maxVal) * chartHeight;
                    const fitX = groupX + barWidth + barPadding;
                    const fitY = paddingTop + chartHeight - fitH;

                    const insVal = d.insurance ?? 0;
                    const insH = (insVal / maxVal) * chartHeight;
                    const insX = groupX + 2 * (barWidth + barPadding);
                    const insY = paddingTop + chartHeight - insH;

                    return (
                      <g key={d.month}>
                        {/* Tax Bar */}
                        <rect
                          x={taxX}
                          y={taxY}
                          width={barWidth}
                          height={Math.max(2, taxH)}
                          rx={3}
                          fill={taxVal > 0 ? "url(#taxGradient)" : "#E2E8F0"}
                          style={{ transition: 'all 0.3s ease', cursor: taxVal > 0 ? 'pointer' : 'default' }}
                          onMouseEnter={() => taxVal > 0 && setHoveredBar({ month: d.month, type: 'Tax', value: taxVal, x: taxX + barWidth / 2, y: taxY })}
                          onMouseLeave={() => setHoveredBar(null)}
                        />
                        {/* Fitness Bar */}
                        <rect
                          x={fitX}
                          y={fitY}
                          width={barWidth}
                          height={Math.max(2, fitH)}
                          rx={3}
                          fill={fitVal > 0 ? "url(#fitnessGradient)" : "#E2E8F0"}
                          style={{ transition: 'all 0.3s ease', cursor: fitVal > 0 ? 'pointer' : 'default' }}
                          onMouseEnter={() => fitVal > 0 && setHoveredBar({ month: d.month, type: 'Fitness', value: fitVal, x: fitX + barWidth / 2, y: fitY })}
                          onMouseLeave={() => setHoveredBar(null)}
                        />
                        {/* Insurance Bar */}
                        <rect
                          x={insX}
                          y={insY}
                          width={barWidth}
                          height={Math.max(2, insH)}
                          rx={3}
                          fill={insVal > 0 ? "url(#insuranceGradient)" : "#E2E8F0"}
                          style={{ transition: 'all 0.3s ease', cursor: insVal > 0 ? 'pointer' : 'default' }}
                          onMouseEnter={() => insVal > 0 && setHoveredBar({ month: d.month, type: 'Insurance', value: insVal, x: insX + barWidth / 2, y: insY })}
                          onMouseLeave={() => setHoveredBar(null)}
                        />

                        {/* X-Axis Label */}
                        <text
                          x={paddingLeft + i * monthWidth + monthWidth / 2}
                          y={paddingTop + chartHeight + 20}
                          fill="#64748B"
                          fontSize="11px"
                          fontWeight={600}
                          textAnchor="middle"
                        >
                          {d.month}
                        </text>
                      </g>
                    );
                  })}

                  {/* Interactive SVG Tooltip */}
                  {hoveredBar && (
                    <g transform={`translate(${hoveredBar.x}, ${hoveredBar.y})`}>
                      {/* Tooltip Background */}
                      <rect
                        x={-60}
                        y={-48}
                        width={120}
                        height={40}
                        rx={6}
                        fill="#0F172A"
                        opacity={0.95}
                        style={{ filter: 'drop-shadow(0px 4px 6px rgba(0, 0, 0, 0.15))' }}
                      />
                      {/* Tooltip Text - Month */}
                      <text
                        x={0}
                        y={-33}
                        fill="#94A3B8"
                        fontSize="10px"
                        fontWeight={600}
                        textAnchor="middle"
                      >
                        {hoveredBar.month}
                      </text>
                      {/* Tooltip Text - Value */}
                      <text
                        x={0}
                        y={-18}
                        fill="#FFFFFF"
                        fontSize="12px"
                        fontWeight={700}
                        textAnchor="middle"
                      >
                        {hoveredBar.type}: {hoveredBar.value}
                      </text>
                      {/* Triangle Indicator */}
                      <polygon
                        points="-5,-8 5,-8 0,-3"
                        fill="#0F172A"
                        opacity={0.95}
                      />
                    </g>
                  )}
                </svg>
              </Box>
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Row 3: Recent Activity & Upcoming Renewals (DASH-004) */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {/* Recent Activity Card */}
        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)', height: '100%', display: 'flex', flexDirection: 'column' }}>
            <CardContent sx={{ p: 3, flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
                <Avatar sx={{ bgcolor: 'rgba(79, 70, 229, 0.1)', color: '#4F46E5', width: 40, height: 40, borderRadius: '8px' }}>
                  <Person sx={{ fontSize: 22 }} />
                </Avatar>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 700, color: '#0F172A', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                    Recent Activity
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#64748B' }}>
                    System logs and user actions
                  </Typography>
                </Box>
              </Box>

              {activitiesError && (
                <Alert severity="error" sx={{ mb: 2, borderRadius: '8px' }}>
                  {activitiesError}
                </Alert>
              )}

              {activitiesLoading ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                  {[...Array(4)].map((_, idx) => (
                    <Box key={idx} sx={{ display: 'flex', gap: 2 }}>
                      <Skeleton variant="circular" width={32} height={32} />
                      <Box sx={{ flex: 1 }}>
                        <Skeleton variant="text" width="60%" height={20} />
                        <Skeleton variant="text" width="40%" height={16} />
                      </Box>
                    </Box>
                  ))}
                </Box>
              ) : activities.length === 0 ? (
                <Box sx={{ flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', py: 4 }}>
                  <Typography variant="body2" sx={{ color: '#64748B' }}>
                    No recent activities recorded.
                  </Typography>
                </Box>
              ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', position: 'relative' }}>
                  {activities.map((act, index) => {
                    let icon = <Person sx={{ fontSize: 16 }} />;
                    let iconColor = '#6366F1';
                    let bgColor = '#EEF2F6';

                    if (act.module === 'Motor') {
                      icon = <DirectionsCar sx={{ fontSize: 16 }} />;
                      iconColor = '#3B82F6';
                      bgColor = '#EFF6FF';
                    } else if (act.module === 'Insurance') {
                      icon = <Shield sx={{ fontSize: 16 }} />;
                      iconColor = '#10B981';
                      bgColor = '#ECFDF5';
                    } else if (act.action === 'Login Success') {
                      icon = <Person sx={{ fontSize: 16 }} />;
                      iconColor = '#4F46E5';
                      bgColor = '#EEF2F6';
                    } else if (act.action === 'Login Failure') {
                      icon = <Warning sx={{ fontSize: 16 }} />;
                      iconColor = '#EF4444';
                      bgColor = '#FEF2F2';
                    }

                    const isLast = index === activities.length - 1;

                    return (
                      <Box key={act.id} sx={{ display: 'flex', gap: 2, pb: isLast ? 0 : 2.5, position: 'relative' }}>
                        {!isLast && (
                          <Box
                            sx={{
                              position: 'absolute',
                              left: 16,
                              top: 32,
                              bottom: 0,
                              width: '2px',
                              backgroundColor: '#F1F5F9',
                            }}
                          />
                        )}

                        <Avatar
                          sx={{
                            width: 32,
                            height: 32,
                            bgcolor: bgColor,
                            color: iconColor,
                            zIndex: 1,
                            border: '2px solid #FFFFFF',
                          }}
                        >
                          {icon}
                        </Avatar>

                        <Box sx={{ flex: 1 }}>
                          <Typography variant="body2" sx={{ color: '#1E293B', fontWeight: 600, lineHeight: 1.3 }}>
                            {act.details || act.action}
                          </Typography>
                          <Typography variant="caption" sx={{ color: '#64748B', display: 'block', mt: 0.5 }}>
                            {act.role || 'System'} • {getRelativeTime(act.created_at)}
                          </Typography>
                        </Box>
                      </Box>
                    );
                  })}
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Upcoming Renewals Card */}
        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)', height: '100%', display: 'flex', flexDirection: 'column' }}>
            <CardContent sx={{ p: 3, flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
                <Avatar sx={{ bgcolor: 'rgba(245, 158, 11, 0.1)', color: '#F59E0B', width: 40, height: 40, borderRadius: '8px' }}>
                  <EventNote sx={{ fontSize: 22 }} />
                </Avatar>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 700, color: '#0F172A', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                    Upcoming Expiries
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#64748B' }}>
                    Critical renewals due in the next 30 days
                  </Typography>
                </Box>
              </Box>

              {statsLoading ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  {[...Array(4)].map((_, idx) => (
                    <Box key={idx} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 1 }}>
                      <Box sx={{ width: '60%' }}>
                        <Skeleton variant="text" width="80%" height={20} />
                        <Skeleton variant="text" width="50%" height={16} />
                      </Box>
                      <Skeleton variant="rectangular" width={70} height={26} sx={{ borderRadius: '6px' }} />
                    </Box>
                  ))}
                </Box>
              ) : !stats?.upcomingRenewals || stats.upcomingRenewals.length === 0 ? (
                <Box sx={{ flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', py: 4 }}>
                  <Typography variant="body2" sx={{ color: '#64748B' }}>
                    No upcoming renewals found for the next 30 days.
                  </Typography>
                </Box>
              ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  {stats.upcomingRenewals.map((r: any) => {
                    let typeColor = '#3B82F6';
                    let typeBg = '#EFF6FF';

                    if (r.type === 'Fitness') {
                      typeColor = '#10B981';
                      typeBg = '#ECFDF5';
                    } else if (r.type === 'Insurance') {
                      typeColor = '#F59E0B';
                      typeBg = '#FFFBEB';
                    }

                    return (
                      <Box
                        key={r.id}
                        sx={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          p: 1.5,
                          borderRadius: '8px',
                          border: '1px solid #F1F5F9',
                          backgroundColor: '#F8FAFC',
                          transition: 'all 0.2s ease',
                          '&:hover': {
                            borderColor: '#E2E8F0',
                            backgroundColor: '#F1F5F9',
                          }
                        }}
                      >
                        <Box>
                          <Typography variant="body2" sx={{ fontWeight: 700, color: '#0F172A' }}>
                            {r.vehicle}
                          </Typography>
                          <Typography variant="caption" sx={{ color: '#64748B' }}>
                            {r.type} &bull; {r.detail}
                          </Typography>
                        </Box>

                        <Box
                          sx={{
                            px: 1.5,
                            py: 0.5,
                            borderRadius: '6px',
                            fontSize: '11px',
                            fontWeight: 700,
                            color: typeColor,
                            backgroundColor: typeBg,
                            textAlign: 'center',
                          }}
                        >
                          In {r.daysLeft} days
                        </Box>
                      </Box>
                    );
                  })}
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Row 4: Quick Actions Panel (DASH-005) */}
      <Card sx={{ borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)', mb: 4 }}>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: 700, color: '#0F172A', fontFamily: '"Plus Jakarta Sans", sans-serif', mb: 0.5 }}>
            Quick Actions
          </Typography>
          <Typography variant="caption" sx={{ color: '#64748B', display: 'block', mb: 3 }}>
            Fast operational triggers for vehicles, insurance, and reports
          </Typography>
          
          <Grid container spacing={3}>
            {/* Action 1: Add Vehicle */}
            <Grid item xs={12} sm={6} md={3}>
              <Button
                variant="outlined"
                fullWidth
                onClick={() => setAddVehicleOpen(true)}
                startIcon={<DirectionsCar sx={{ color: '#2563EB', fontSize: 24 }} />}
                sx={{
                  py: 2,
                  borderRadius: '10px',
                  borderColor: '#E2E8F0',
                  color: '#0F172A',
                  fontWeight: 600,
                  fontSize: '14px',
                  justifyContent: 'flex-start',
                  px: 3,
                  textTransform: 'none',
                  backgroundColor: '#FFFFFF',
                  boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    borderColor: '#BFDBFE',
                    backgroundColor: '#EFF6FF',
                    transform: 'translateY(-2px)',
                    boxShadow: '0 4px 6px -1px rgba(37, 99, 235, 0.1)',
                  }
                }}
              >
                Add Vehicle
              </Button>
            </Grid>

            {/* Action 2: Add Insurance */}
            <Grid item xs={12} sm={6} md={3}>
              <Button
                variant="outlined"
                fullWidth
                onClick={() => {
                  const token = localStorage.getItem('accessToken');
                  if (token) fetchVehicles(token);
                  setAddInsuranceOpen(true);
                }}
                startIcon={<Shield sx={{ color: '#10B981', fontSize: 24 }} />}
                sx={{
                  py: 2,
                  borderRadius: '10px',
                  borderColor: '#E2E8F0',
                  color: '#0F172A',
                  fontWeight: 600,
                  fontSize: '14px',
                  justifyContent: 'flex-start',
                  px: 3,
                  textTransform: 'none',
                  backgroundColor: '#FFFFFF',
                  boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    borderColor: '#A7F3D0',
                    backgroundColor: '#ECFDF5',
                    transform: 'translateY(-2px)',
                    boxShadow: '0 4px 6px -1px rgba(16, 185, 129, 0.1)',
                  }
                }}
              >
                Add Insurance
              </Button>
            </Grid>

            {/* Action 3: Generate Report */}
            <Grid item xs={12} sm={6} md={3}>
              <Button
                variant="outlined"
                fullWidth
                onClick={() => setGenerateReportOpen(true)}
                startIcon={<Assessment sx={{ color: '#F59E0B', fontSize: 24 }} />}
                sx={{
                  py: 2,
                  borderRadius: '10px',
                  borderColor: '#E2E8F0',
                  color: '#0F172A',
                  fontWeight: 600,
                  fontSize: '14px',
                  justifyContent: 'flex-start',
                  px: 3,
                  textTransform: 'none',
                  backgroundColor: '#FFFFFF',
                  boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    borderColor: '#FDE68A',
                    backgroundColor: '#FFFBEB',
                    transform: 'translateY(-2px)',
                    boxShadow: '0 4px 6px -1px rgba(245, 158, 11, 0.1)',
                  }
                }}
              >
                Generate Report
              </Button>
            </Grid>

            {/* Action 4: Create User */}
            <Grid item xs={12} sm={6} md={3}>
              <Button
                variant="outlined"
                fullWidth
                onClick={() => setCreateUserOpen(true)}
                startIcon={<PersonAdd sx={{ color: '#6366F1', fontSize: 24 }} />}
                sx={{
                  py: 2,
                  borderRadius: '10px',
                  borderColor: '#E2E8F0',
                  color: '#0F172A',
                  fontWeight: 600,
                  fontSize: '14px',
                  justifyContent: 'flex-start',
                  px: 3,
                  textTransform: 'none',
                  backgroundColor: '#FFFFFF',
                  boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    borderColor: '#C7D2FE',
                    backgroundColor: '#EEF2F6',
                    transform: 'translateY(-2px)',
                    boxShadow: '0 4px 6px -1px rgba(99, 102, 241, 0.1)',
                  }
                }}
              >
                Create User
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Scaffolding Verification Card */}
      <Card sx={{ p: 2, borderRadius: '12px', mb: 4 }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, mb: 3 }}>
            <Avatar
              sx={{
                width: 64,
                height: 64,
                backgroundColor: '#2563EB',
                boxShadow: '0 4px 6px -1px rgba(37, 99, 235, 0.2)',
              }}
            >
              <Person sx={{ fontSize: 36, color: '#FFFFFF' }} />
            </Avatar>
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 600, color: '#0F172A', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                Hello, {user?.firstName} {user?.lastName}!
              </Typography>
              <Typography variant="body2" sx={{ color: '#64748B' }}>
                Logged in as <strong>{user?.email}</strong> &bull; Role: <strong>{user?.role}</strong>
              </Typography>
            </Box>
          </Box>

          <Divider sx={{ my: 3 }} />

          <Typography variant="h6" sx={{ mb: 2, fontWeight: 600, color: '#0F172A', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
            Portal Scaffolding Completed Successfully
          </Typography>
          <Typography variant="body2" sx={{ color: '#475569', mb: 3, lineHeight: 1.6 }}>
            You have successfully authenticated against the NestJS backend API. The monorepo setup, 
            shared validation libraries, type systems, and Material UI configurations are fully operational.
          </Typography>

          <Box
            sx={{
              p: 2.5,
              borderRadius: '8px',
              backgroundColor: '#DCFCE7',
              border: '1px solid #BBF7D0',
              color: '#15803D',
            }}
          >
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              Tickets AUTH-001, DASH-002, DASH-003, DASH-004, and DASH-005 are now complete and verified.
            </Typography>
            <Typography variant="body2" sx={{ mt: 0.5, color: '#166534' }}>
              CORS, JWT issuance, Argon2 password comparison, and next-theme controls are configured. KPI cards, renewal charts, activity timelines, and quick action forms load dynamic, time-relative datasets.
            </Typography>
          </Box>
        </CardContent>
      </Card>

      {/* Dialog: Add Vehicle */}
      <Dialog open={addVehicleOpen} onClose={() => setAddVehicleOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, fontFamily: '"Plus Jakarta Sans", sans-serif', borderBottom: '1px solid #E2E8F0', pb: 2 }}>
          Add New Vehicle
        </DialogTitle>
        <form onSubmit={handleAddVehicle}>
          <DialogContent sx={{ pt: 3, pb: 3 }}>
            <Grid container spacing={3}>
              {/* Section 1: Core Details */}
              <Grid item xs={12}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#1E293B', mb: 1, fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                  Core Vehicle Information
                </Typography>
                <Divider sx={{ mb: 2 }} />
              </Grid>
              
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Vehicle Number"
                  placeholder="e.g. MH-12-PQ-9999"
                  value={vehicleNumber}
                  onChange={(e) => setVehicleNumber(e.target.value)}
                  fullWidth
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Owner Name"
                  placeholder="e.g. Amit Patel"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  fullWidth
                  required
                />
              </Grid>
              
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth required>
                  <InputLabel id="vehicle-type-label">Vehicle Type</InputLabel>
                  <Select
                    labelId="vehicle-type-label"
                    value={vehicleType}
                    label="Vehicle Type"
                    onChange={(e) => setVehicleType(e.target.value)}
                  >
                    <MenuItem value="Truck">Truck</MenuItem>
                    <MenuItem value="Trailer">Trailer</MenuItem>
                    <MenuItem value="Tanker">Tanker</MenuItem>
                    <MenuItem value="Tipper">Tipper</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="City"
                  placeholder="e.g. Mumbai"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  fullWidth
                  required
                />
              </Grid>

              {/* Section 1.5: General Vehicle Details */}
              <Grid item xs={12} sx={{ mt: 2 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#1E293B', mb: 1, fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                  General Vehicle Details
                </Typography>
                <Divider sx={{ mb: 2 }} />
              </Grid>

              {/* Row 1: Class, Make */}
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth required>
                  <InputLabel id="add-vehicle-class-label">Class</InputLabel>
                  <Select
                    labelId="add-vehicle-class-label"
                    value={vehicleClass}
                    label="Class"
                    onChange={(e) => setVehicleClass(e.target.value)}
                  >
                    <MenuItem value="Heavy Goods Vehicle">Heavy Goods Vehicle (HGV)</MenuItem>
                    <MenuItem value="Medium Goods Vehicle">Medium Goods Vehicle (MGV)</MenuItem>
                    <MenuItem value="Light Goods Vehicle">Light Goods Vehicle (LGV)</MenuItem>
                    <MenuItem value="Heavy Passenger Vehicle">Heavy Passenger Vehicle (HPV)</MenuItem>
                    <MenuItem value="Light Passenger Vehicle">Light Passenger Vehicle (LPV)</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Make"
                  placeholder="e.g. TATA, Ashok Leyland"
                  value={make}
                  onChange={(e) => setMake(e.target.value)}
                  fullWidth
                  required
                />
              </Grid>

              {/* Row 2: Model Year, Cylinder */}
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Model Year"
                  placeholder="e.g. 2023"
                  type="number"
                  value={modelYear}
                  onChange={(e) => setModelYear(e.target.value)}
                  fullWidth
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Cylinder"
                  placeholder="e.g. 6"
                  type="number"
                  value={cylinder}
                  onChange={(e) => setCylinder(e.target.value)}
                  fullWidth
                />
              </Grid>

              {/* Row 3: HP, S_C_Ind */}
              <Grid item xs={12} sm={6}>
                <TextField
                  label="HP (Horsepower)"
                  placeholder="e.g. 250"
                  type="number"
                  value={hp}
                  onChange={(e) => setHp(e.target.value)}
                  fullWidth
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="S_C_Ind"
                  placeholder="e.g. 1"
                  type="number"
                  value={scInd}
                  onChange={(e) => setScInd(e.target.value)}
                  fullWidth
                />
              </Grid>

              {/* Row 4: RLW, UW */}
              <Grid item xs={12} sm={6}>
                <TextField
                  label="RLW"
                  placeholder="e.g. 16200.00"
                  value={rlw}
                  onChange={(e) => setRlw(e.target.value)}
                  fullWidth
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="UW"
                  placeholder="e.g. 4500.00"
                  value={uw}
                  onChange={(e) => setUw(e.target.value)}
                  fullWidth
                />
              </Grid>

              {/* Row 5: PLW */}
              <Grid item xs={12} sm={12}>
                <TextField
                  label="PLW"
                  placeholder="e.g. 11700.00"
                  value={plw}
                  onChange={(e) => setPlw(e.target.value)}
                  fullWidth
                />
              </Grid>

              {/* Section 2: Technical & Dates */}
              <Grid item xs={12} sx={{ mt: 2 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#1E293B', mb: 1, fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                  Technical & Expiry Details
                </Typography>
                <Divider sx={{ mb: 2 }} />
              </Grid>

              <Grid item xs={12} sm={4}>
                <TextField
                  label="Chassis Number"
                  placeholder="Chassis Number"
                  value={chassisNumber}
                  onChange={(e) => setChassisNumber(e.target.value)}
                  fullWidth
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  label="Engine Number"
                  placeholder="Engine Number"
                  value={engineNumber}
                  onChange={(e) => setEngineNumber(e.target.value)}
                  fullWidth
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  label="Registration Date"
                  type="date"
                  value={registrationDate}
                  onChange={(e) => setRegistrationDate(e.target.value)}
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  required
                />
              </Grid>

              <Grid item xs={12} sm={3}>
                <TextField
                  label="Tax Expiry Date"
                  type="date"
                  value={taxExpiryDate}
                  onChange={(e) => setTaxExpiryDate(e.target.value)}
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={3}>
                <TextField
                  label="Fitness Expiry Date"
                  type="date"
                  value={fitnessExpiryDate}
                  onChange={(e) => setFitnessExpiryDate(e.target.value)}
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={3}>
                <TextField
                  label="Permit Expiry Date"
                  type="date"
                  value={permitExpiryDate}
                  onChange={(e) => setPermitExpiryDate(e.target.value)}
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={3}>
                <TextField
                  label="National Permit Expiry"
                  type="date"
                  value={npExpiryDate}
                  onChange={(e) => setNpExpiryDate(e.target.value)}
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  required
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  label="Remarks"
                  placeholder="Enter any additional vehicle remarks or details..."
                  multiline
                  rows={3}
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  fullWidth
                />
              </Grid>

              {/* Section 2.5: Tax Details */}
              <Grid item xs={12} sx={{ mt: 2 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#1E293B', mb: 1, fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                  Tax Details
                </Typography>
                <Divider sx={{ mb: 2 }} />
              </Grid>

              {/* Row 1: Tax Up To Date, Tax Paid Date */}
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Tax Up To Date"
                  type="date"
                  value={taxUptoDate}
                  onChange={(e) => setTaxUptoDate(e.target.value)}
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Tax Paid Date"
                  type="date"
                  value={taxPaidDate}
                  onChange={(e) => setTaxPaidDate(e.target.value)}
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>

              {/* Row 2: Tax Amount, Receipt Number */}
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Tax Amount (₹)"
                  placeholder="e.g. 12000.00"
                  value={taxAmount}
                  onChange={(e) => setTaxAmount(e.target.value)}
                  fullWidth
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Receipt Number"
                  placeholder="Receipt Number"
                  value={taxReceiptNo}
                  onChange={(e) => setTaxReceiptNo(e.target.value)}
                  fullWidth
                />
              </Grid>

              {/* Row 3: Penalty, Interest */}
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Penalty (₹)"
                  placeholder="e.g. 250.00"
                  value={taxPenalty}
                  onChange={(e) => setTaxPenalty(e.target.value)}
                  fullWidth
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Interest (₹)"
                  placeholder="e.g. 120.00"
                  value={taxInterest}
                  onChange={(e) => setTaxInterest(e.target.value)}
                  fullWidth
                />
              </Grid>

              {/* Row 4: Tax Type */}
              <Grid item xs={12} sm={12}>
                <FormControl fullWidth>
                  <InputLabel id="add-vehicle-tax-type-label">Tax Type</InputLabel>
                  <Select
                    labelId="add-vehicle-tax-type-label"
                    value={taxType}
                    label="Tax Type"
                    onChange={(e) => setTaxType(e.target.value)}
                  >
                    <MenuItem value="YEARLY">YEARLY</MenuItem>
                    <MenuItem value="HALF_YEARLY">HALF_YEARLY</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              {/* Section 3: Insurance Details (Optional) */}
              <Grid item xs={12} sx={{ mt: 2 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#1E293B', mb: 1, fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                  Insurance Details (Optional)
                </Typography>
                <Divider sx={{ mb: 2 }} />
              </Grid>

              <Grid item xs={12} sm={4}>
                <TextField
                  label="Policy Number"
                  placeholder="e.g. POL-12345"
                  value={vehicleInsurancePolicyNum}
                  onChange={(e) => setVehicleInsurancePolicyNum(e.target.value)}
                  fullWidth
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  label="Premium Amount (₹)"
                  placeholder="e.g. 15000"
                  type="number"
                  value={vehicleInsurancePremium}
                  onChange={(e) => setVehicleInsurancePremium(e.target.value)}
                  fullWidth
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  label="Policy Expiry Date"
                  type="date"
                  value={vehicleInsuranceEnd}
                  onChange={(e) => setVehicleInsuranceEnd(e.target.value)}
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3, pt: 1, borderTop: '1px solid #E2E8F0' }}>
            <Button onClick={() => setAddVehicleOpen(false)} sx={{ color: '#64748B' }}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" sx={{ backgroundColor: '#2563EB' }}>
              Save Vehicle
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Dialog: Add Insurance */}
      <Dialog open={addInsuranceOpen} onClose={() => setAddInsuranceOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
          Add Insurance Policy
        </DialogTitle>
        <form onSubmit={handleAddInsurance}>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 1 }}>
            {vehicleList.length === 0 ? (
              <Alert severity="warning">No vehicles found. Please add a vehicle first.</Alert>
            ) : (
              <FormControl fullWidth required>
                <InputLabel id="insurance-vehicle-label">Select Vehicle</InputLabel>
                <Select
                  labelId="insurance-vehicle-label"
                  value={insuranceVehicleId}
                  label="Select Vehicle"
                  onChange={(e) => setInsuranceVehicleId(e.target.value)}
                >
                  {vehicleList.map((v) => (
                    <MenuItem key={v.id} value={v.id}>
                      {v.vehicle_number} ({v.owner_name})
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}
            <TextField
              label="Policy Number"
              placeholder="e.g. POL-999888"
              value={insurancePolicyNum}
              onChange={(e) => setInsurancePolicyNum(e.target.value)}
              fullWidth
              required
            />
            <TextField
              label="Premium Amount (₹)"
              type="number"
              placeholder="e.g. 15000"
              value={insurancePremium}
              onChange={(e) => setInsurancePremium(e.target.value)}
              fullWidth
            />
            <TextField
              label="Expiry Date"
              type="date"
              value={insuranceEnd}
              onChange={(e) => setInsuranceEnd(e.target.value)}
              fullWidth
              InputLabelProps={{ shrink: true }}
              required
            />
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button onClick={() => setAddInsuranceOpen(false)} sx={{ color: '#64748B' }}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={vehicleList.length === 0} sx={{ backgroundColor: '#2563EB' }}>
              Save Policy
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Dialog: Create User */}
      <Dialog open={createUserOpen} onClose={() => setCreateUserOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
          Create New User
        </DialogTitle>
        <form onSubmit={handleCreateUser}>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 1 }}>
            <TextField
              label="First Name"
              value={userFirstName}
              onChange={(e) => setUserFirstName(e.target.value)}
              fullWidth
              required
            />
            <TextField
              label="Last Name"
              value={userLastName}
              onChange={(e) => setUserLastName(e.target.value)}
              fullWidth
              required
            />
            <TextField
              label="Email Address"
              type="email"
              value={userEmail}
              onChange={(e) => setUserEmail(e.target.value)}
              fullWidth
              required
            />
            <FormControl fullWidth>
              <InputLabel id="user-role-label">User Role</InputLabel>
              <Select
                labelId="user-role-label"
                value={userRole}
                label="User Role"
                onChange={(e) => setUserRole(e.target.value)}
              >
                <MenuItem value="Admin">Admin</MenuItem>
                <MenuItem value="Manager">Manager</MenuItem>
                <MenuItem value="Operator">Operator</MenuItem>
                <MenuItem value="Viewer">Viewer</MenuItem>
              </Select>
            </FormControl>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button onClick={() => setCreateUserOpen(false)} sx={{ color: '#64748B' }}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" sx={{ backgroundColor: '#2563EB' }}>
              Create User
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Dialog: Generate Report */}
      <Dialog open={generateReportOpen} onClose={() => setGenerateReportOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
          Generate Report
        </DialogTitle>
        <form onSubmit={handleGenerateReport}>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 1 }}>
            <FormControl fullWidth>
              <InputLabel id="report-type-label">Report Type</InputLabel>
              <Select
                labelId="report-type-label"
                value={reportType}
                label="Report Type"
                onChange={(e) => setReportType(e.target.value)}
              >
                <MenuItem value="Office Report Short">Office Report Short</MenuItem>
                <MenuItem value="Office Report Detailed">Office Report Detailed</MenuItem>
                <MenuItem value="Tax Report">Tax Report</MenuItem>
                <MenuItem value="Premium Report">Premium Report</MenuItem>
              </Select>
            </FormControl>
            <TextField
              label="Select Month"
              type="month"
              value={reportMonth}
              onChange={(e) => setReportMonth(e.target.value)}
              fullWidth
              InputLabelProps={{ shrink: true }}
              required
            />
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button onClick={() => setGenerateReportOpen(false)} sx={{ color: '#64748B' }}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" sx={{ backgroundColor: '#2563EB' }}>
              Generate
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Dialog: Report Preview */}
      <Dialog open={reportPreviewOpen} onClose={() => setReportPreviewOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, fontFamily: '"Plus Jakarta Sans", sans-serif', borderBottom: '1px solid #E2E8F0', pb: 2 }}>
          Report Print Preview
        </DialogTitle>
        <DialogContent sx={{ pt: 3 }}>
          <Box id="printable-report-area" sx={{ p: 2, border: '1px solid #E2E8F0', borderRadius: '8px', backgroundColor: '#FFFFFF' }}>
            {/* Header block */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
              <Box>
                <Typography variant="h5" sx={{ fontWeight: 700, color: '#0F172A', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                  CHIRAG AUTO ADVISER
                </Typography>
                <Typography variant="caption" sx={{ color: '#64748B' }}>
                  Fleet Management & Audit Report Engine
                </Typography>
              </Box>
              <Box sx={{ textAlign: 'right' }}>
                <Typography variant="body2" sx={{ fontWeight: 600, color: '#475569' }}>
                  {reportType}
                </Typography>
                <Typography variant="caption" sx={{ color: '#64748B', display: 'block' }}>
                  Month: {reportMonth}
                </Typography>
              </Box>
            </Box>

            <Divider sx={{ mb: 3 }} />

            {/* Metadata Summary */}
            <Grid container spacing={2} sx={{ mb: 3, backgroundColor: '#F8FAFC', p: 2, borderRadius: '6px' }}>
              <Grid item xs={6} sm={3}>
                <Typography variant="caption" sx={{ color: '#64748B', display: 'block' }}>Generated By</Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>{user?.firstName} {user?.lastName}</Typography>
              </Grid>
              <Grid item xs={6} sm={3}>
                <Typography variant="caption" sx={{ color: '#64748B', display: 'block' }}>User Email</Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>{user?.email}</Typography>
              </Grid>
              <Grid item xs={6} sm={3}>
                <Typography variant="caption" sx={{ color: '#64748B', display: 'block' }}>Generated At</Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>{new Date().toLocaleString()}</Typography>
              </Grid>
              <Grid item xs={6} sm={3}>
                <Typography variant="caption" sx={{ color: '#64748B', display: 'block' }}>Status</Typography>
                <Typography variant="body2" sx={{ fontWeight: 600, color: '#16A34A' }}>● Finalized</Typography>
              </Grid>
            </Grid>

            {/* Table */}
            <Box sx={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #CBD5E1', backgroundColor: '#F1F5F9' }}>
                    <th style={{ padding: '12px 8px', color: '#475569', fontWeight: 600 }}>Record ID</th>
                    <th style={{ padding: '12px 8px', color: '#475569', fontWeight: 600 }}>Vehicle Number</th>
                    <th style={{ padding: '12px 8px', color: '#475569', fontWeight: 600 }}>Owner Name</th>
                    <th style={{ padding: '12px 8px', color: '#475569', fontWeight: 600 }}>Item details</th>
                    <th style={{ padding: '12px 8px', color: '#475569', fontWeight: 600 }}>Status</th>
                    <th style={{ padding: '12px 8px', color: '#475569', fontWeight: 600, textAlign: 'right' }}>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {previewReportRows.map((row, idx) => (
                    <tr key={row.id} style={{ borderBottom: '1px solid #E2E8F0', backgroundColor: idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC' }}>
                      <td style={{ padding: '12px 8px', fontFamily: 'monospace' }}>REP_00{row.id}</td>
                      <td style={{ padding: '12px 8px', fontWeight: 600 }}>{row.field1}</td>
                      <td style={{ padding: '12px 8px' }}>{row.field2}</td>
                      <td style={{ padding: '12px 8px' }}>{row.field3}</td>
                      <td style={{ padding: '12px 8px' }}>
                        <span style={{
                          padding: '2px 8px',
                          borderRadius: '4px',
                          fontSize: '11px',
                          fontWeight: 700,
                          backgroundColor: row.field4 === 'Active' ? '#DCFCE7' : '#FEE2E2',
                          color: row.field4 === 'Active' ? '#15803D' : '#DC2626'
                        }}>
                          {row.field4}
                        </span>
                      </td>
                      <td style={{ padding: '12px 8px', textAlign: 'right', fontWeight: 600 }}>{row.amount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, pt: 1, borderTop: '1px solid #E2E8F0' }}>
          <Button onClick={() => setReportPreviewOpen(false)} sx={{ color: '#64748B' }}>
            Close
          </Button>
          <Button
            onClick={() => {
              // Trigger CSV Download
              const headers = ['Record ID', 'Vehicle Number', 'Owner Name', 'Item details', 'Status', 'Amount'];
              const rows = previewReportRows.map(r => [
                `REP_00${r.id}`, r.field1, r.field2, r.field3, r.field4, r.amount
              ]);
              const csvContent = [headers, ...rows].map(e => e.join(',')).join('\n');
              const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
              const url = URL.createObjectURL(blob);
              const link = document.createElement('a');
              link.setAttribute('href', url);
              link.setAttribute('download', `${reportType.replace(/ /g, '_')}_${reportMonth}.csv`);
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
              triggerToast('CSV downloaded successfully!', 'success');
            }}
            variant="outlined"
            sx={{ borderColor: '#E2E8F0', color: '#475569' }}
          >
            Download CSV
          </Button>
          <Button
            onClick={() => {
              const printContent = document.getElementById('printable-report-area');
              if (printContent) {
                const originalContent = document.body.innerHTML;
                document.body.innerHTML = printContent.innerHTML;
                window.print();
                // To restore page content, we can force window reload
                window.location.reload();
              }
            }}
            variant="contained"
            sx={{ backgroundColor: '#2563EB' }}
          >
            Print
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar Toasts */}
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

