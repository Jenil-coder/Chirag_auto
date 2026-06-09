'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Box,
  Typography,
  Grid,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Button,
  Chip,
  Divider,
  Tooltip,
  Snackbar,
  Alert,
  CircularProgress,
  IconButton,
  Avatar,
  Badge,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  useMediaQuery,
  useTheme as useMuiTheme,
  Menu,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  DirectionsCar,
  Shield,
  People,
  Settings as SettingsIcon,
  Autorenew,
  Assessment,
  ChevronLeft,
  ChevronRight,
  Menu as MenuIcon,
  Notifications,
  ExitToApp,
  Save,
  ArrowBack,
  CheckCircle,
  Warning,
  Info,
  DirectionsCar as CarIcon,
  CalendarToday,
  Assignment,
  Speed,
  LocalTaxiOutlined,
  Add,
} from '@mui/icons-material';

interface NavItem {
  text: string;
  icon: React.ReactNode;
  path: string;
}

const menuItems: NavItem[] = [
  { text: 'Dashboard', icon: <DashboardIcon />, path: '/' },
  { text: 'Motor Management', icon: <DirectionsCar />, path: '/vehicles' },
  { text: 'Renewal Management', icon: <Autorenew />, path: '/renewals' },
  { text: 'Report Center', icon: <Assessment />, path: '/reports' },
  { text: 'Insurance Management', icon: <Shield />, path: '/policies' },
  { text: 'User Management', icon: <People />, path: '/users' },
  { text: 'Settings', icon: <SettingsIcon />, path: '/settings' },
];

const VEHICLE_CLASSES = [
  'Heavy Goods Vehicle',
  'Light Motor Vehicle',
  'Medium Goods Vehicle',
  'Maxi Cab',
  'Motor Cab',
  'Omni Bus',
  'Private Service Vehicle',
  'School Bus',
  'Tractor',
  'Trailer',
  'Two Wheeler',
  'Three Wheeler',
];

const VEHICLE_TYPES = ['Truck', 'Bus', 'Van', 'Tanker', 'Trailer', 'Tractor', 'Auto', 'Car'];

const TAX_TYPES = ['YEARLY', 'QUARTERLY', 'HALF_YEARLY', 'MONTHLY', 'ONE_TIME'];

// ─── Defined at module level so React never re-creates this component type ─────
// (Defining a component inside another causes remount on every render → focus loss)
const fieldSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '8px',
    fontSize: '14px',
    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#2563EB' },
    '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#2563EB' },
  },
  '& .MuiInputLabel-root.Mui-focused': { color: '#2563EB' },
  '& .MuiInputLabel-root': { fontSize: '14px' },
};

function SectionCard({ number, title, icon, children }: {
  number: number;
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Box
      sx={{
        background: '#FFFFFF',
        borderRadius: '12px',
        border: '1px solid #E2E8F0',
        boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
        overflow: 'hidden',
        mb: 3,
      }}
    >
      {/* Card Header */}
      <Box sx={{ px: 3, py: 2.5, borderBottom: '1px solid #F1F5F9', display: 'flex', alignItems: 'center', gap: 2, background: 'linear-gradient(to right, #F8FAFF, #FFFFFF)' }}>
        <Box sx={{ width: 32, height: 32, borderRadius: '8px', backgroundColor: '#2563EB', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Typography sx={{ color: '#FFFFFF', fontWeight: 700, fontSize: '13px', fontFamily: '"Inter",sans-serif' }}>{number}</Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexGrow: 1 }}>
          <Box sx={{ color: '#2563EB', display: 'flex', alignItems: 'center' }}>{icon}</Box>
          <Typography sx={{ fontWeight: 700, fontSize: '15px', color: '#0F172A', fontFamily: '"Plus Jakarta Sans","Inter",sans-serif' }}>{title}</Typography>
        </Box>
      </Box>
      {/* Card Body */}
      <Box sx={{ px: 3, py: 3 }}>{children}</Box>
    </Box>
  );
}

export default function AddVehiclePage() {
  const router = useRouter();
  const muiTheme = useMuiTheme();
  const isMobile = useMediaQuery(muiTheme.breakpoints.down('md'));

  // Sidebar state
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const sidebarWidth = sidebarOpen ? 280 : 72;

  // Auth / user
  const [user, setUser] = useState<any>(null);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const isMenuOpen = Boolean(anchorEl);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [notifAnchorEl, setNotifAnchorEl] = useState<null | HTMLElement>(null);
  const isNotifOpen = Boolean(notifAnchorEl);

  // Toast
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastSeverity, setToastSeverity] = useState<'success' | 'error' | 'info' | 'warning'>('success');

  // Submission state
  const [submitting, setSubmitting] = useState(false);

  // ─── Section 1: Core Vehicle Information ───────────────────────────────────
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [vehicleType, setVehicleType] = useState('Truck');
  const [city, setCity] = useState('');
  const [chassisNumber, setChassisNumber] = useState('');
  const [engineNumber, setEngineNumber] = useState('');
  const [registrationDate, setRegistrationDate] = useState('');
  const [remarks, setRemarks] = useState('');

  // ─── Section 2: General Vehicle Details ────────────────────────────────────
  const [vehicleClass, setVehicleClass] = useState('Heavy Goods Vehicle');
  const [make, setMake] = useState('');
  const [modelYear, setModelYear] = useState('');
  const [cylinder, setCylinder] = useState('');
  const [hp, setHp] = useState('');
  const [rlw, setRlw] = useState('');
  const [uw, setUw] = useState('');
  const [plw, setPlw] = useState('');
  const [scInd, setScInd] = useState('');

  // ─── Section 3: Technical & Expiry Details ─────────────────────────────────
  const [taxExpiryDate, setTaxExpiryDate] = useState('');
  const [fitnessExpiryDate, setFitnessExpiryDate] = useState('');
  const [permitExpiryDate, setPermitExpiryDate] = useState('');
  const [npExpiryDate, setNpExpiryDate] = useState('');

  // ─── Section 4: Tax Details ─────────────────────────────────────────────────
  const [taxUptoDate, setTaxUptoDate] = useState('');
  const [taxPaidDate, setTaxPaidDate] = useState('');
  const [taxAmount, setTaxAmount] = useState('');
  const [taxReceiptNo, setTaxReceiptNo] = useState('');
  const [taxPenalty, setTaxPenalty] = useState('');
  const [taxInterest, setTaxInterest] = useState('');
  const [taxType, setTaxType] = useState('YEARLY');

  // ─── Section 5: Insurance Details ──────────────────────────────────────────
  const [insurancePolicyNum, setInsurancePolicyNum] = useState('');
  const [insurancePremium, setInsurancePremium] = useState('');
  const [insuranceEnd, setInsuranceEnd] = useState('');

  const triggerToast = (msg: string, sev: 'success' | 'error' | 'info' | 'warning' = 'success') => {
    setToastMessage(msg);
    setToastSeverity(sev);
    setToastOpen(true);
  };

  // ─── Auth effects ──────────────────────────────────────────────────────────
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) setUser(JSON.parse(storedUser));
    const token = localStorage.getItem('accessToken');
    if (!token) router.push('/login');
  }, [router]);

  const fetchNotifications = async () => {
    const token = localStorage.getItem('accessToken');
    if (!token) return;
    try {
      const res = await fetch('http://localhost:3001/api/v1/dashboard/notifications', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) setNotifications(await res.json());
    } catch {}
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 20000);
    return () => clearInterval(interval);
  }, []);

  const handleMarkAsRead = async (id: string) => {
    const token = localStorage.getItem('accessToken');
    if (!token) return;
    try {
      await fetch(`http://localhost:3001/api/v1/dashboard/notifications/${id}/read`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
      });
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    } catch {}
  };

  const handleSignOut = async () => {
    setAnchorEl(null);
    const token = localStorage.getItem('accessToken');
    if (token) {
      try {
        await fetch('http://localhost:3001/api/v1/auth/logout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        });
      } catch {}
    }
    localStorage.clear();
    router.push('/login');
  };

  // ─── Form submission ──────────────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!vehicleNumber.trim()) { triggerToast('Vehicle Number is required.', 'error'); return; }
    if (!ownerName.trim()) { triggerToast('Owner Name is required.', 'error'); return; }
    if (!city.trim()) { triggerToast('City is required.', 'error'); return; }
    if (!vehicleClass) { triggerToast('Vehicle Class is required.', 'error'); return; }
    if (!make.trim()) { triggerToast('Make is required.', 'error'); return; }
    if (modelYear && isNaN(Number(modelYear))) { triggerToast('Model Year must be numeric.', 'error'); return; }
    if (cylinder && isNaN(Number(cylinder))) { triggerToast('Cylinder must be numeric.', 'error'); return; }
    if (hp && isNaN(Number(hp))) { triggerToast('HP must be numeric.', 'error'); return; }
    if (rlw && isNaN(Number(rlw))) { triggerToast('RLW must be a decimal.', 'error'); return; }
    if (uw && isNaN(Number(uw))) { triggerToast('UW must be a decimal.', 'error'); return; }
    if (plw && isNaN(Number(plw))) { triggerToast('PLW must be a decimal.', 'error'); return; }
    if (taxAmount && isNaN(Number(taxAmount))) { triggerToast('Tax Amount must be numeric.', 'error'); return; }
    if (taxPenalty && isNaN(Number(taxPenalty))) { triggerToast('Tax Penalty must be numeric.', 'error'); return; }
    if (taxInterest && isNaN(Number(taxInterest))) { triggerToast('Tax Interest must be numeric.', 'error'); return; }
    if (insurancePremium && isNaN(Number(insurancePremium))) { triggerToast('Insurance Premium must be numeric.', 'error'); return; }

    const token = localStorage.getItem('accessToken');
    if (!token) { router.push('/login'); return; }

    setSubmitting(true);
    try {
      const body: any = {
        vehicle_number: vehicleNumber.trim().toUpperCase(),
        owner_name: ownerName.trim(),
        vehicle_type: vehicleType,
        city: city.trim(),
        chassis_number: chassisNumber.trim() || undefined,
        engine_number: engineNumber.trim() || undefined,
        registration_date: registrationDate || undefined,
        remarks: remarks.trim() || undefined,
        class: vehicleClass,
        make: make.trim(),
        model_year: modelYear ? Number(modelYear) : undefined,
        cylinder: cylinder ? Number(cylinder) : undefined,
        hp: hp ? Number(hp) : undefined,
        rlw: rlw ? Number(rlw) : undefined,
        uw: uw ? Number(uw) : undefined,
        plw: plw ? Number(plw) : undefined,
        sc_ind: scInd.trim() || undefined,
        tax_upto_date: taxUptoDate || undefined,
        tax_paid_date: taxPaidDate || undefined,
        tax_amount: taxAmount ? Number(taxAmount) : undefined,
        tax_receipt_no: taxReceiptNo.trim() || undefined,
        tax_penalty: taxPenalty ? Number(taxPenalty) : undefined,
        tax_interest: taxInterest ? Number(taxInterest) : undefined,
        tax_type: taxType,
        tax_expiry_date: taxExpiryDate || undefined,
        fitness_expiry_date: fitnessExpiryDate || undefined,
        permit_expiry_date: permitExpiryDate || undefined,
        np_expiry_date: npExpiryDate || undefined,
      };

      if (insurancePolicyNum.trim()) {
        body.insurance = {
          policy_number: insurancePolicyNum.trim(),
          premium_amount: insurancePremium ? Number(insurancePremium) : undefined,
          policy_end: insuranceEnd || undefined,
        };
      }

      const res = await fetch('http://localhost:3001/api/v1/dashboard/vehicles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || 'Failed to create vehicle');
      }

      triggerToast(`Vehicle ${vehicleNumber.toUpperCase()} registered successfully!`, 'success');
      setTimeout(() => router.push('/vehicles'), 1500);
    } catch (err: any) {
      triggerToast(err.message || 'Error creating vehicle', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setVehicleNumber(''); setOwnerName(''); setVehicleType('Truck'); setCity('');
    setChassisNumber(''); setEngineNumber(''); setRegistrationDate(''); setRemarks('');
    setVehicleClass('Heavy Goods Vehicle'); setMake(''); setModelYear('');
    setCylinder(''); setHp(''); setRlw(''); setUw(''); setPlw(''); setScInd('');
    setTaxExpiryDate(''); setFitnessExpiryDate(''); setPermitExpiryDate(''); setNpExpiryDate('');
    setTaxUptoDate(''); setTaxPaidDate(''); setTaxAmount(''); setTaxReceiptNo('');
    setTaxPenalty(''); setTaxInterest(''); setTaxType('YEARLY');
    setInsurancePolicyNum(''); setInsurancePremium(''); setInsuranceEnd('');
    triggerToast('Form cleared.', 'info');
  };

  // ─── Derived status helper ─────────────────────────────────────────────────
  const getExpiryStatus = (dateStr: string) => {
    if (!dateStr) return null;
    const days = Math.ceil((new Date(dateStr).getTime() - Date.now()) / 86400000);
    if (days < 0) return { label: 'Expired', color: '#DC2626', bg: '#FEF2F2' };
    if (days <= 30) return { label: `${days}d left`, color: '#D97706', bg: '#FFFBEB' };
    return { label: 'Valid', color: '#059669', bg: '#ECFDF5' };
  };

  // ─── Sidebar Content ───────────────────────────────────────────────────────
  const sidebarContent = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', backgroundColor: '#0F172A', color: '#FFFFFF' }}>
      {/* Logo */}
      <Box sx={{ height: 72, display: 'flex', alignItems: 'center', px: sidebarOpen ? 3 : 2, gap: 1.5, borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <DirectionsCar sx={{ fontSize: 28, color: '#3B82F6' }} />
        {sidebarOpen && (
          <Typography variant="h6" noWrap sx={{ fontWeight: 700, letterSpacing: '-0.025em', fontFamily: '"Plus Jakarta Sans","Inter",sans-serif', background: 'linear-gradient(90deg,#3B82F6 0%,#60A5FA 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Auto Adviser
          </Typography>
        )}
      </Box>

      {/* Nav */}
      <List sx={{ px: 1.5, py: 3, flexGrow: 1, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
        {menuItems.map((item) => {
          const isActive = item.path === '/vehicles';
          return (
            <ListItem key={item.text} disablePadding sx={{ display: 'block' }}>
              <Tooltip title={!sidebarOpen ? item.text : ''} placement="right">
                <ListItemButton
                  component={Link}
                  href={item.path}
                  sx={{
                    minHeight: 48, justifyContent: sidebarOpen ? 'initial' : 'center', px: 2.5, borderRadius: '8px', position: 'relative',
                    color: isActive ? '#FFFFFF' : '#94A3B8',
                    backgroundColor: isActive ? 'rgba(37,99,235,0.15)' : 'transparent',
                    '&:hover': { backgroundColor: 'rgba(255,255,255,0.05)', color: '#FFFFFF' },
                    ...(isActive && { '&::before': { content: '""', position: 'absolute', left: 0, top: '15%', height: '70%', width: '4px', backgroundColor: '#3B82F6', borderRadius: '0 4px 4px 0' } }),
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 0, mr: sidebarOpen ? 2 : 'auto', justifyContent: 'center', color: isActive ? '#3B82F6' : '#94A3B8' }}>
                    {item.icon}
                  </ListItemIcon>
                  {sidebarOpen && <ListItemText primary={item.text} primaryTypographyProps={{ fontSize: '14px', fontWeight: isActive ? 600 : 500, fontFamily: '"Inter",sans-serif' }} />}
                </ListItemButton>
              </Tooltip>
            </ListItem>
          );
        })}
      </List>

      {/* Collapse toggle */}
      {!isMobile && (
        <Box sx={{ p: 1.5, borderTop: '1px solid rgba(255,255,255,0.08)', display: 'flex', justifyContent: sidebarOpen ? 'flex-end' : 'center' }}>
          <IconButton onClick={() => setSidebarOpen(!sidebarOpen)} sx={{ color: '#94A3B8', '&:hover': { backgroundColor: 'rgba(255,255,255,0.05)', color: '#FFFFFF' } }}>
            {sidebarOpen ? <ChevronLeft /> : <ChevronRight />}
          </IconButton>
        </Box>
      )}
    </Box>
  );

  // SectionCard and fieldSx are defined at module level above — see top of file

  const taxStatus = getExpiryStatus(taxExpiryDate);
  const fitnessStatus = getExpiryStatus(fitnessExpiryDate);
  const permitStatus = getExpiryStatus(permitExpiryDate);
  const npStatus = getExpiryStatus(npExpiryDate);
  const insuranceStatus = getExpiryStatus(insuranceEnd);

  const overviewItems = [
    { label: 'Vehicle Number', value: vehicleNumber || '—', icon: <CarIcon sx={{ fontSize: 18 }} /> },
    { label: 'Owner Name', value: ownerName || '—', icon: <Assignment sx={{ fontSize: 18 }} /> },
    { label: 'Vehicle Type', value: vehicleType, icon: <Speed sx={{ fontSize: 18 }} /> },
    { label: 'Class', value: vehicleClass || '—', icon: <Info sx={{ fontSize: 18 }} /> },
    { label: 'City', value: city || '—', icon: <LocalTaxiOutlined sx={{ fontSize: 18 }} /> },
    { label: 'Registration Date', value: registrationDate || '—', icon: <CalendarToday sx={{ fontSize: 18 }} /> },
  ];

  const certStatuses = [
    { label: 'Tax', status: taxStatus, date: taxExpiryDate },
    { label: 'Fitness', status: fitnessStatus, date: fitnessExpiryDate },
    { label: 'Permit', status: permitStatus, date: permitExpiryDate },
    { label: 'National Permit', status: npStatus, date: npExpiryDate },
    { label: 'Insurance', status: insuranceStatus, date: insuranceEnd },
  ];

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', backgroundColor: '#F1F5F9', fontFamily: '"Inter","Plus Jakarta Sans",sans-serif' }}>

      {/* ── Sidebar ── */}
      <Box component="nav" sx={{ width: isMobile ? 0 : sidebarWidth, flexShrink: 0, transition: muiTheme.transitions.create('width', { easing: muiTheme.transitions.easing.sharp, duration: muiTheme.transitions.duration.enteringScreen }) }}>
        {isMobile ? (
          <Drawer variant="temporary" open={mobileOpen} onClose={() => setMobileOpen(false)} ModalProps={{ keepMounted: true }} sx={{ '& .MuiDrawer-paper': { width: 280, backgroundColor: '#0F172A', border: 'none' } }}>
            {sidebarContent}
          </Drawer>
        ) : (
          <Drawer variant="permanent" sx={{ '& .MuiDrawer-paper': { width: sidebarWidth, transition: muiTheme.transitions.create('width', { easing: muiTheme.transitions.easing.sharp, duration: muiTheme.transitions.duration.enteringScreen }), overflowX: 'hidden', backgroundColor: '#0F172A', borderRight: '1px solid rgba(255,255,255,0.08)' } }} open={sidebarOpen}>
            {sidebarContent}
          </Drawer>
        )}
      </Box>

      {/* ── Main area ── */}
      <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', minHeight: '100vh', overflow: 'hidden' }}>

        {/* ── Top Header Bar ── */}
        <Box
          component="header"
          sx={{
            height: 72,
            backgroundColor: '#FFFFFF',
            borderBottom: '1px solid #E2E8F0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            px: { xs: 2, sm: 3 },
            position: 'sticky',
            top: 0,
            zIndex: 100,
            boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            {isMobile && (
              <IconButton onClick={() => setMobileOpen(true)} sx={{ color: '#475569' }}>
                <MenuIcon />
              </IconButton>
            )}
            <Box>
              {/* Breadcrumb */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <Typography
                  component={Link}
                  href="/"
                  sx={{ fontSize: '12px', color: '#64748B', textDecoration: 'none', '&:hover': { color: '#2563EB' }, cursor: 'pointer' }}
                >
                  Dashboard
                </Typography>
                <Typography sx={{ fontSize: '12px', color: '#94A3B8' }}>›</Typography>
                <Typography
                  component={Link}
                  href="/vehicles"
                  sx={{ fontSize: '12px', color: '#64748B', textDecoration: 'none', '&:hover': { color: '#2563EB' }, cursor: 'pointer' }}
                >
                  Vehicles
                </Typography>
                <Typography sx={{ fontSize: '12px', color: '#94A3B8' }}>›</Typography>
                <Typography sx={{ fontSize: '12px', color: '#2563EB', fontWeight: 600 }}>Add Vehicle</Typography>
              </Box>
              <Typography variant="h6" sx={{ fontWeight: 700, color: '#0F172A', fontSize: '18px', fontFamily: '"Plus Jakarta Sans","Inter",sans-serif', lineHeight: 1 }}>
                Vehicle Entry
              </Typography>
            </Box>
          </Box>

          {/* Header Right */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <IconButton onClick={(e) => setNotifAnchorEl(e.currentTarget)} sx={{ color: '#64748B' }}>
              <Badge badgeContent={notifications.length} color="error">
                <Notifications />
              </Badge>
            </IconButton>
            <Divider orientation="vertical" variant="middle" flexItem sx={{ my: 2 }} />
            <Box
              onClick={(e) => setAnchorEl(e.currentTarget)}
              sx={{ display: 'flex', alignItems: 'center', gap: 1.5, cursor: 'pointer', p: 0.5, borderRadius: '8px', '&:hover': { backgroundColor: '#F1F5F9' } }}
            >
              <Avatar sx={{ width: 38, height: 38, backgroundColor: '#2563EB', fontSize: '15px', fontWeight: 600 }}>
                {user ? user.firstName?.charAt(0) : 'U'}
              </Avatar>
              {!isMobile && user && (
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 600, color: '#0F172A', lineHeight: 1.2 }}>
                    {user.firstName} {user.lastName}
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#64748B' }}>{user.role}</Typography>
                </Box>
              )}
            </Box>
          </Box>
        </Box>

        {/* ── Content + Right Sidebar ── */}
        <Box sx={{ flexGrow: 1, display: 'flex', overflow: 'hidden', pb: '72px' /* sticky action bar height */ }}>

          {/* ── Scrollable Form Area ── */}
          <Box
            component="form"
            id="vehicle-add-form"
            onSubmit={handleSubmit}
            sx={{
              flexGrow: 1,
              overflowY: 'auto',
              p: { xs: 2, sm: 3 },
              '&::-webkit-scrollbar': { width: '6px' },
              '&::-webkit-scrollbar-track': { background: 'transparent' },
              '&::-webkit-scrollbar-thumb': { background: '#CBD5E1', borderRadius: '3px' },
            }}
          >
            {/* ─── Section 1: Core Vehicle Information ─── */}
            <SectionCard number={1} title="Core Vehicle Information" icon={<CarIcon sx={{ fontSize: 20 }} />}>
              <Grid container spacing={2.5}>
                <Grid item xs={12} sm={6} md={4}>
                  <TextField
                    id="add-vehicle-number"
                    label="Vehicle Number *"
                    value={vehicleNumber}
                    onChange={(e) => setVehicleNumber(e.target.value.toUpperCase())}
                    fullWidth
                    size="small"
                    placeholder="e.g. MH12AB1234"
                    sx={fieldSx}
                    inputProps={{ style: { textTransform: 'uppercase' } }}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                  <TextField
                    id="add-owner-name"
                    label="Owner Name *"
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    fullWidth
                    size="small"
                    sx={fieldSx}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                  <FormControl fullWidth size="small" sx={fieldSx}>
                    <InputLabel id="add-vehicle-type-label">Vehicle Type *</InputLabel>
                    <Select
                      labelId="add-vehicle-type-label"
                      id="add-vehicle-type"
                      value={vehicleType}
                      label="Vehicle Type *"
                      onChange={(e) => setVehicleType(e.target.value)}
                    >
                      {VEHICLE_TYPES.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                  <TextField
                    id="add-city"
                    label="City *"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    fullWidth
                    size="small"
                    sx={fieldSx}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                  <TextField
                    id="add-chassis-number"
                    label="Chassis Number"
                    value={chassisNumber}
                    onChange={(e) => setChassisNumber(e.target.value.toUpperCase())}
                    fullWidth
                    size="small"
                    sx={fieldSx}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                  <TextField
                    id="add-engine-number"
                    label="Engine Number"
                    value={engineNumber}
                    onChange={(e) => setEngineNumber(e.target.value.toUpperCase())}
                    fullWidth
                    size="small"
                    sx={fieldSx}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                  <TextField
                    id="add-registration-date"
                    label="Registration Date"
                    type="date"
                    value={registrationDate}
                    onChange={(e) => setRegistrationDate(e.target.value)}
                    fullWidth
                    size="small"
                    InputLabelProps={{ shrink: true }}
                    sx={fieldSx}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={8}>
                  <TextField
                    id="add-remarks"
                    label="Remarks"
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    fullWidth
                    size="small"
                    multiline
                    rows={1}
                    sx={fieldSx}
                  />
                </Grid>
              </Grid>
            </SectionCard>

            {/* ─── Section 2: General Vehicle Details ─── */}
            <SectionCard number={2} title="General Vehicle Details" icon={<Speed sx={{ fontSize: 20 }} />}>
              <Grid container spacing={2.5}>
                <Grid item xs={12} sm={6} md={4}>
                  <FormControl fullWidth size="small" sx={fieldSx}>
                    <InputLabel id="add-class-label">Class *</InputLabel>
                    <Select
                      labelId="add-class-label"
                      id="add-class"
                      value={vehicleClass}
                      label="Class *"
                      onChange={(e) => setVehicleClass(e.target.value)}
                    >
                      {VEHICLE_CLASSES.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                  <TextField
                    id="add-make"
                    label="Make *"
                    value={make}
                    onChange={(e) => setMake(e.target.value)}
                    fullWidth
                    size="small"
                    placeholder="e.g. Tata, Ashok Leyland"
                    sx={fieldSx}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                  <TextField
                    id="add-model-year"
                    label="Model Year"
                    type="number"
                    value={modelYear}
                    onChange={(e) => setModelYear(e.target.value)}
                    fullWidth
                    size="small"
                    placeholder="e.g. 2021"
                    sx={fieldSx}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <TextField
                    id="add-cylinder"
                    label="Cylinder"
                    type="number"
                    value={cylinder}
                    onChange={(e) => setCylinder(e.target.value)}
                    fullWidth
                    size="small"
                    sx={fieldSx}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <TextField
                    id="add-hp"
                    label="HP"
                    type="number"
                    value={hp}
                    onChange={(e) => setHp(e.target.value)}
                    fullWidth
                    size="small"
                    sx={fieldSx}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <TextField
                    id="add-rlw"
                    label="RLW (tonnes)"
                    type="number"
                    value={rlw}
                    onChange={(e) => setRlw(e.target.value)}
                    fullWidth
                    size="small"
                    sx={fieldSx}
                    inputProps={{ step: '0.01' }}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <TextField
                    id="add-uw"
                    label="UW (tonnes)"
                    type="number"
                    value={uw}
                    onChange={(e) => setUw(e.target.value)}
                    fullWidth
                    size="small"
                    sx={fieldSx}
                    inputProps={{ step: '0.01' }}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                  <TextField
                    id="add-plw"
                    label="PLW (tonnes)"
                    type="number"
                    value={plw}
                    onChange={(e) => setPlw(e.target.value)}
                    fullWidth
                    size="small"
                    sx={fieldSx}
                    inputProps={{ step: '0.01' }}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                  <TextField
                    id="add-sc-ind"
                    label="SC Ind"
                    value={scInd}
                    onChange={(e) => setScInd(e.target.value)}
                    fullWidth
                    size="small"
                    sx={fieldSx}
                  />
                </Grid>
              </Grid>
            </SectionCard>

            {/* ─── Section 3: Technical & Expiry Details ─── */}
            <SectionCard number={3} title="Technical & Expiry Details" icon={<CalendarToday sx={{ fontSize: 20 }} />}>
              <Grid container spacing={2.5}>
                <Grid item xs={12} sm={6} md={3}>
                  <TextField
                    id="add-tax-expiry"
                    label="Tax Expiry Date"
                    type="date"
                    value={taxExpiryDate}
                    onChange={(e) => setTaxExpiryDate(e.target.value)}
                    fullWidth
                    size="small"
                    InputLabelProps={{ shrink: true }}
                    sx={fieldSx}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <TextField
                    id="add-fitness-expiry"
                    label="Fitness Expiry Date"
                    type="date"
                    value={fitnessExpiryDate}
                    onChange={(e) => setFitnessExpiryDate(e.target.value)}
                    fullWidth
                    size="small"
                    InputLabelProps={{ shrink: true }}
                    sx={fieldSx}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <TextField
                    id="add-permit-expiry"
                    label="Permit Expiry Date"
                    type="date"
                    value={permitExpiryDate}
                    onChange={(e) => setPermitExpiryDate(e.target.value)}
                    fullWidth
                    size="small"
                    InputLabelProps={{ shrink: true }}
                    sx={fieldSx}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <TextField
                    id="add-np-expiry"
                    label="National Permit Expiry"
                    type="date"
                    value={npExpiryDate}
                    onChange={(e) => setNpExpiryDate(e.target.value)}
                    fullWidth
                    size="small"
                    InputLabelProps={{ shrink: true }}
                    sx={fieldSx}
                  />
                </Grid>
              </Grid>
            </SectionCard>

            {/* ─── Section 4: Tax Details ─── */}
            <SectionCard number={4} title="Tax Details" icon={<Assignment sx={{ fontSize: 20 }} />}>
              <Grid container spacing={2.5}>
                <Grid item xs={12} sm={6} md={4}>
                  <FormControl fullWidth size="small" sx={fieldSx}>
                    <InputLabel id="add-tax-type-label">Tax Type</InputLabel>
                    <Select
                      labelId="add-tax-type-label"
                      id="add-tax-type"
                      value={taxType}
                      label="Tax Type"
                      onChange={(e) => setTaxType(e.target.value)}
                    >
                      {TAX_TYPES.map((t) => <MenuItem key={t} value={t}>{t.replace(/_/g, ' ')}</MenuItem>)}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                  <TextField
                    id="add-tax-upto-date"
                    label="Tax Upto Date"
                    type="date"
                    value={taxUptoDate}
                    onChange={(e) => setTaxUptoDate(e.target.value)}
                    fullWidth
                    size="small"
                    InputLabelProps={{ shrink: true }}
                    sx={fieldSx}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                  <TextField
                    id="add-tax-paid-date"
                    label="Tax Paid Date"
                    type="date"
                    value={taxPaidDate}
                    onChange={(e) => setTaxPaidDate(e.target.value)}
                    fullWidth
                    size="small"
                    InputLabelProps={{ shrink: true }}
                    sx={fieldSx}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <TextField
                    id="add-tax-amount"
                    label="Tax Amount (₹)"
                    type="number"
                    value={taxAmount}
                    onChange={(e) => setTaxAmount(e.target.value)}
                    fullWidth
                    size="small"
                    sx={fieldSx}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <TextField
                    id="add-tax-receipt-no"
                    label="Tax Receipt No."
                    value={taxReceiptNo}
                    onChange={(e) => setTaxReceiptNo(e.target.value)}
                    fullWidth
                    size="small"
                    sx={fieldSx}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <TextField
                    id="add-tax-penalty"
                    label="Tax Penalty (₹)"
                    type="number"
                    value={taxPenalty}
                    onChange={(e) => setTaxPenalty(e.target.value)}
                    fullWidth
                    size="small"
                    sx={fieldSx}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <TextField
                    id="add-tax-interest"
                    label="Tax Interest (₹)"
                    type="number"
                    value={taxInterest}
                    onChange={(e) => setTaxInterest(e.target.value)}
                    fullWidth
                    size="small"
                    sx={fieldSx}
                  />
                </Grid>
              </Grid>
            </SectionCard>

            {/* ─── Section 5: Insurance Details ─── */}
            <SectionCard number={5} title="Insurance Details" icon={<Shield sx={{ fontSize: 20 }} />}>
              <Grid container spacing={2.5}>
                <Grid item xs={12} sm={6} md={4}>
                  <TextField
                    id="add-insurance-policy-num"
                    label="Policy Number"
                    value={insurancePolicyNum}
                    onChange={(e) => setInsurancePolicyNum(e.target.value)}
                    fullWidth
                    size="small"
                    sx={fieldSx}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                  <TextField
                    id="add-insurance-premium"
                    label="Premium Amount (₹)"
                    type="number"
                    value={insurancePremium}
                    onChange={(e) => setInsurancePremium(e.target.value)}
                    fullWidth
                    size="small"
                    sx={fieldSx}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                  <TextField
                    id="add-insurance-end"
                    label="Policy End Date"
                    type="date"
                    value={insuranceEnd}
                    onChange={(e) => setInsuranceEnd(e.target.value)}
                    fullWidth
                    size="small"
                    InputLabelProps={{ shrink: true }}
                    sx={fieldSx}
                  />
                </Grid>
              </Grid>
              <Box sx={{ mt: 2, p: 2, backgroundColor: '#F0F9FF', borderRadius: '8px', border: '1px solid #BAE6FD', display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                <Info sx={{ fontSize: 18, color: '#0284C7', mt: 0.2 }} />
                <Typography sx={{ fontSize: '13px', color: '#0369A1', lineHeight: 1.6 }}>
                  Insurance details are optional. If a policy number is provided, all insurance fields will be linked to this vehicle record.
                </Typography>
              </Box>
            </SectionCard>
          </Box>

          {/* ── Right Overview Sidebar ── */}
          <Box
            sx={{
              width: { xs: 0, lg: 300 },
              flexShrink: 0,
              overflowY: 'auto',
              borderLeft: '1px solid #E2E8F0',
              backgroundColor: '#FFFFFF',
              p: { xs: 0, lg: 2.5 },
              display: { xs: 'none', lg: 'flex' },
              flexDirection: 'column',
              gap: 2.5,
              '&::-webkit-scrollbar': { width: '4px' },
              '&::-webkit-scrollbar-thumb': { background: '#CBD5E1', borderRadius: '2px' },
            }}
          >
            {/* Vehicle Overview Card */}
            <Box sx={{ background: 'linear-gradient(135deg,#1E40AF 0%,#2563EB 60%,#3B82F6 100%)', borderRadius: '12px', p: 2.5, color: '#FFFFFF' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                <Box sx={{ width: 44, height: 44, borderRadius: '10px', backgroundColor: 'rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <CarIcon sx={{ fontSize: 24 }} />
                </Box>
                <Box>
                  <Typography sx={{ fontWeight: 700, fontSize: '15px', fontFamily: '"Plus Jakarta Sans","Inter",sans-serif' }}>
                    {vehicleNumber || 'New Vehicle'}
                  </Typography>
                  <Typography sx={{ fontSize: '12px', opacity: 0.8 }}>Vehicle Preview</Typography>
                </Box>
              </Box>
              <Chip
                label="Draft — Not Saved"
                size="small"
                sx={{ backgroundColor: 'rgba(255,255,255,0.2)', color: '#FFFFFF', fontSize: '11px', fontWeight: 600, height: 22, border: '1px solid rgba(255,255,255,0.3)' }}
              />
            </Box>

            {/* Quick Info */}
            <Box>
              <Typography sx={{ fontSize: '12px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em', mb: 1.5 }}>
                Quick Info
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                {overviewItems.map((item, idx) => (
                  <Box
                    key={idx}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1.5,
                      py: 1.5,
                      borderBottom: idx < overviewItems.length - 1 ? '1px solid #F1F5F9' : 'none',
                    }}
                  >
                    <Box sx={{ color: '#94A3B8', display: 'flex', alignItems: 'center', flexShrink: 0 }}>{item.icon}</Box>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography sx={{ fontSize: '11px', color: '#94A3B8', fontWeight: 500 }}>{item.label}</Typography>
                      <Typography sx={{ fontSize: '13px', color: '#1E293B', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {item.value}
                      </Typography>
                    </Box>
                  </Box>
                ))}
              </Box>
            </Box>

            <Divider sx={{ my: 0 }} />

            {/* Certificate Status */}
            <Box>
              <Typography sx={{ fontSize: '12px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em', mb: 1.5 }}>
                Certificate Status
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                {certStatuses.map((cert, idx) => (
                  <Box
                    key={idx}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      p: 1.5,
                      borderRadius: '8px',
                      backgroundColor: cert.status ? cert.status.bg : '#F8FAFC',
                      border: `1px solid ${cert.status ? cert.status.bg : '#F1F5F9'}`,
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {cert.status ? (
                        cert.status.color === '#059669' ? (
                          <CheckCircle sx={{ fontSize: 15, color: cert.status.color }} />
                        ) : (
                          <Warning sx={{ fontSize: 15, color: cert.status.color }} />
                        )
                      ) : (
                        <Info sx={{ fontSize: 15, color: '#94A3B8' }} />
                      )}
                      <Typography sx={{ fontSize: '12px', fontWeight: 600, color: cert.status ? cert.status.color : '#94A3B8' }}>
                        {cert.label}
                      </Typography>
                    </Box>
                    {cert.status ? (
                      <Typography sx={{ fontSize: '11px', fontWeight: 700, color: cert.status.color }}>
                        {cert.status.label}
                      </Typography>
                    ) : (
                      <Typography sx={{ fontSize: '11px', color: '#CBD5E1' }}>—</Typography>
                    )}
                  </Box>
                ))}
              </Box>
            </Box>

            <Divider />

            {/* Form Completion */}
            <Box>
              <Typography sx={{ fontSize: '12px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em', mb: 1.5 }}>
                Required Fields
              </Typography>
              {[
                { label: 'Vehicle Number', done: !!vehicleNumber.trim() },
                { label: 'Owner Name', done: !!ownerName.trim() },
                { label: 'City', done: !!city.trim() },
                { label: 'Class', done: !!vehicleClass },
                { label: 'Make', done: !!make.trim() },
              ].map((field, idx) => (
                <Box key={idx} sx={{ display: 'flex', alignItems: 'center', gap: 1, py: 0.75 }}>
                  <Box
                    sx={{
                      width: 18,
                      height: 18,
                      borderRadius: '50%',
                      backgroundColor: field.done ? '#ECFDF5' : '#F1F5F9',
                      border: `2px solid ${field.done ? '#059669' : '#CBD5E1'}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {field.done && <CheckCircle sx={{ fontSize: 12, color: '#059669' }} />}
                  </Box>
                  <Typography sx={{ fontSize: '12px', color: field.done ? '#059669' : '#94A3B8', fontWeight: field.done ? 600 : 400 }}>
                    {field.label}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Box>
        </Box>

        {/* ── Sticky Bottom Action Bar ── */}
        <Box
          component="footer"
          sx={{
            position: 'fixed',
            bottom: 0,
            left: isMobile ? 0 : sidebarWidth,
            right: 0,
            height: 72,
            backgroundColor: '#FFFFFF',
            borderTop: '1px solid #E2E8F0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            px: { xs: 2, sm: 3, md: 4 },
            zIndex: 100,
            boxShadow: '0 -2px 12px rgba(0,0,0,0.06)',
            transition: muiTheme.transitions.create('left', { easing: muiTheme.transitions.easing.sharp, duration: muiTheme.transitions.duration.enteringScreen }),
          }}
        >
          {/* Left: Back */}
          <Button
            variant="outlined"
            startIcon={<ArrowBack />}
            onClick={() => router.push('/vehicles')}
            sx={{
              borderColor: '#CBD5E1',
              color: '#475569',
              borderRadius: '8px',
              textTransform: 'none',
              fontWeight: 600,
              fontSize: '14px',
              px: 2.5,
              '&:hover': { borderColor: '#94A3B8', backgroundColor: '#F8FAFC' },
            }}
          >
            Back to Fleet
          </Button>

          {/* Right: Reset + Save */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Button
              variant="outlined"
              onClick={handleReset}
              sx={{
                borderColor: '#CBD5E1',
                color: '#64748B',
                borderRadius: '8px',
                textTransform: 'none',
                fontWeight: 600,
                fontSize: '14px',
                px: 2.5,
                '&:hover': { borderColor: '#94A3B8', backgroundColor: '#F8FAFC' },
              }}
            >
              Clear Form
            </Button>
            <Button
              type="submit"
              form="vehicle-add-form"
              variant="contained"
              startIcon={submitting ? <CircularProgress size={16} sx={{ color: '#FFFFFF' }} /> : <Save />}
              disabled={submitting}
              sx={{
                background: 'linear-gradient(135deg,#1D4ED8 0%,#2563EB 100%)',
                color: '#FFFFFF',
                borderRadius: '8px',
                textTransform: 'none',
                fontWeight: 700,
                fontSize: '14px',
                px: 3,
                boxShadow: '0 4px 12px rgba(37,99,235,0.35)',
                '&:hover': { background: 'linear-gradient(135deg,#1E40AF 0%,#1D4ED8 100%)', boxShadow: '0 6px 16px rgba(37,99,235,0.45)' },
                '&:disabled': { background: '#93C5FD', boxShadow: 'none' },
              }}
            >
              {submitting ? 'Saving…' : 'Register Vehicle'}
            </Button>
          </Box>
        </Box>
      </Box>

      {/* ── Profile Menu ── */}
      <Menu
        anchorEl={anchorEl}
        open={isMenuOpen}
        onClose={() => setAnchorEl(null)}
        onClick={() => setAnchorEl(null)}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        PaperProps={{ elevation: 0, sx: { overflow: 'visible', filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.15))', mt: 1.5, minWidth: 180, borderRadius: '10px', border: '1px solid #E2E8F0', '& .MuiMenuItem-root': { fontSize: '14px', py: 1.2 } } }}
      >
        <MenuItem disabled>
          <Box>
            <Typography variant="body2" sx={{ fontWeight: 600, color: '#0F172A' }}>{user ? `${user.firstName} ${user.lastName}` : 'User'}</Typography>
            <Typography variant="caption" sx={{ color: '#64748B' }}>{user?.email}</Typography>
          </Box>
        </MenuItem>
        <Divider />
        <MenuItem onClick={handleSignOut} sx={{ color: '#DC2626' }}>
          <ListItemIcon sx={{ minWidth: '32px', color: '#DC2626' }}><ExitToApp fontSize="small" /></ListItemIcon>
          Sign Out
        </MenuItem>
      </Menu>

      {/* ── Notifications Menu ── */}
      <Menu
        anchorEl={notifAnchorEl}
        open={isNotifOpen}
        onClose={() => setNotifAnchorEl(null)}
        onClick={() => setNotifAnchorEl(null)}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        PaperProps={{ elevation: 0, sx: { overflow: 'visible', filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.15))', mt: 1.5, width: 320, maxHeight: 400, borderRadius: '10px', border: '1px solid #E2E8F0' } }}
      >
        <Box sx={{ px: 2, py: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#0F172A' }}>System Alerts</Typography>
          {notifications.length > 0 && <Chip label={`${notifications.length} new`} size="small" color="error" sx={{ fontWeight: 700, height: 20 }} />}
        </Box>
        <Divider />
        {notifications.length === 0 ? (
          <MenuItem disabled sx={{ py: 3, justifyContent: 'center' }}>
            <Typography variant="body2" sx={{ color: '#64748B' }}>No new alerts</Typography>
          </MenuItem>
        ) : (
          notifications.map((notif) => (
            <MenuItem key={notif.id} onClick={() => handleMarkAsRead(notif.id)} sx={{ borderBottom: '1px solid #F1F5F9', flexDirection: 'column', alignItems: 'flex-start', gap: 0.5, whiteSpace: 'normal', py: 1.5, fontSize: '13px' }}>
              <Typography variant="body2" sx={{ fontWeight: 700, color: '#0F172A' }}>{notif.title}</Typography>
              <Typography variant="caption" sx={{ color: '#475569' }}>{notif.message}</Typography>
              <Typography variant="caption" sx={{ color: '#94A3B8', mt: 0.5 }}>Click to dismiss</Typography>
            </MenuItem>
          ))
        )}
      </Menu>

      {/* ── Toast ── */}
      <Snackbar open={toastOpen} autoHideDuration={4000} onClose={() => setToastOpen(false)} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert onClose={() => setToastOpen(false)} severity={toastSeverity} sx={{ borderRadius: '10px', fontWeight: 600 }} elevation={6} variant="filled">
          {toastMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
}
