'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import NextLink from 'next/link';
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
  Tabs,
  Tab,
  TablePagination,
  Tooltip,
} from '@mui/material';
import {
  DirectionsCar,
  Edit,
  Search,
  ArrowBack,
  EventNote,
  Shield,
  Visibility,
  AttachFile,
  History,
  Person,
  Warning,
  Delete,
  Autorenew,
  AddCircle,
  CheckCircle,
  Info,
  Download,
  Print,
} from '@mui/icons-material';
import DashboardLayout from '../../components/DashboardLayout';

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

export default function VehiclesPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('All');
  const [selectedCity, setSelectedCity] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [citiesList, setCitiesList] = useState<string[]>([]);

  // Pagination States (MOTOR-007)
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Renew Modal States (MOTOR-009, MOTOR-010)
  const [renewOpen, setRenewOpen] = useState(false);
  const [renewVehicleId, setRenewVehicleId] = useState<string | null>(null);
  const [renewVehicleNumber, setRenewVehicleNumber] = useState('');
  const [renewType, setRenewType] = useState('Tax');
  const [renewExpiry, setRenewExpiry] = useState('');

  // Toast Notification States
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastSeverity, setToastSeverity] = useState<'success' | 'error' | 'info' | 'warning'>('success');

  // Edit Modal States
  const [editOpen, setEditOpen] = useState(false);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null);
  
  // Edit Form Fields
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [vehicleType, setVehicleType] = useState('Truck');
  const [city, setCity] = useState('');
  const [chassisNumber, setChassisNumber] = useState('');
  const [engineNumber, setEngineNumber] = useState('');
  const [registrationDate, setRegistrationDate] = useState('');
  const [taxExpiryDate, setTaxExpiryDate] = useState('');
  const [fitnessExpiryDate, setFitnessExpiryDate] = useState('');
  const [permitExpiryDate, setPermitExpiryDate] = useState('');
  const [npExpiryDate, setNpExpiryDate] = useState('');
  const [remarks, setRemarks] = useState('');

  // General Vehicle Details Edit States
  const [vehicleClass, setVehicleClass] = useState('Heavy Goods Vehicle');
  const [make, setMake] = useState('');
  const [modelYear, setModelYear] = useState('');
  const [cylinder, setCylinder] = useState('');
  const [hp, setHp] = useState('');
  const [rlw, setRlw] = useState('');
  const [uw, setUw] = useState('');
  const [plw, setPlw] = useState('');
  const [scInd, setScInd] = useState('');

  // Tax Details Edit States
  const [taxUptoDate, setTaxUptoDate] = useState('');
  const [taxPaidDate, setTaxPaidDate] = useState('');
  const [taxAmount, setTaxAmount] = useState('');
  const [taxReceiptNo, setTaxReceiptNo] = useState('');
  const [taxPenalty, setTaxPenalty] = useState('');
  const [taxInterest, setTaxInterest] = useState('');
  const [taxType, setTaxType] = useState('YEARLY');

  // Filter States
  const [selectedClass, setSelectedClass] = useState('All');
  const [selectedMake, setSelectedMake] = useState('');
  const [selectedTaxType, setSelectedTaxType] = useState('All');
  
  // Optional Insurance Form Fields
  const [insurancePolicyNum, setInsurancePolicyNum] = useState('');
  const [insurancePremium, setInsurancePremium] = useState('');
  const [insuranceEnd, setInsuranceEnd] = useState('');

  // Link Insurance Policy Form Fields (MOTOR-013)
  const [linkInsuranceOpen, setLinkInsuranceOpen] = useState(false);
  const [linkPolicyNum, setLinkPolicyNum] = useState('');
  const [linkPremium, setLinkPremium] = useState('');
  const [linkExpiry, setLinkExpiry] = useState('');
  const [uploading, setUploading] = useState(false);

  // Profile Modal States (MOTOR-003)
  const [profileOpen, setProfileOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [profileData, setProfileData] = useState<any>(null);
  const [profileLoading, setProfileLoading] = useState(false);

  // Delete Modal States (MOTOR-004)
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [vehicleToDelete, setVehicleToDelete] = useState<any>(null);

  const handleOpenDelete = (vehicle: any) => {
    setVehicleToDelete(vehicle);
    setDeleteConfirmOpen(true);
  };

  const handleDeleteVehicle = async () => {
    const token = localStorage.getItem('accessToken');
    if (!token || !vehicleToDelete) return;

    try {
      const res = await fetch(`http://localhost:3001/api/v1/dashboard/vehicles/${vehicleToDelete.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || 'Failed to delete vehicle');
      }

      triggerToast(`Vehicle ${vehicleToDelete.vehicle_number} deleted successfully!`, 'success');
      setDeleteConfirmOpen(false);
      setVehicleToDelete(null);
      fetchFilteredVehicles(token, searchQuery, selectedType, selectedCity, selectedStatus, selectedClass, selectedMake, selectedTaxType);
    } catch (err: any) {
      triggerToast(err.message || 'Error deleting vehicle', 'error');
    }
  };

  const handleOpenRenew = (vehicleId: string, vehicleNumber: string) => {
    setRenewVehicleId(vehicleId);
    setRenewVehicleNumber(vehicleNumber);
    setRenewType('Tax');
    setRenewExpiry('');
    setRenewOpen(true);
  };

  const handleRenewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('accessToken');
    if (!token || !renewVehicleId || !renewExpiry) {
      triggerToast('All fields are required.', 'error');
      return;
    }

    try {
      const res = await fetch(`http://localhost:3001/api/v1/dashboard/vehicles/${renewVehicleId}/renew`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: renewType,
          expiry_date: renewExpiry,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || 'Failed to renew certificate');
      }

      triggerToast(`Renewed ${renewType} certificate successfully!`, 'success');
      setRenewOpen(false);
      fetchFilteredVehicles(token, searchQuery, selectedType, selectedCity, selectedStatus, selectedClass, selectedMake, selectedTaxType);
    } catch (err: any) {
      triggerToast(err.message || 'Error renewing certificate', 'error');
    }
  };

  const triggerToast = (message: string, severity: 'success' | 'error' | 'info' | 'warning' = 'success') => {
    setToastMessage(message);
    setToastSeverity(severity);
    setToastOpen(true);
  };

  const fetchFilteredVehicles = async (
    token: string,
    search: string,
    type: string,
    city: string,
    status: string,
    vehicleClass: string,
    make: string,
    taxType: string,
    isInitial: boolean = false
  ) => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams();
      if (search.trim()) queryParams.append('search', search);
      if (type !== 'All') queryParams.append('type', type);
      if (city !== 'All') queryParams.append('city', city);
      if (status !== 'All') queryParams.append('status', status);
      if (vehicleClass !== 'All') queryParams.append('class', vehicleClass);
      if (make.trim()) queryParams.append('make', make);
      if (taxType !== 'All') queryParams.append('taxType', taxType);

      const url = `http://localhost:3001/api/v1/dashboard/vehicles?${queryParams.toString()}`;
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
        throw new Error('Failed to fetch fleet list');
      }

      const data = await res.json();
      setVehicles(data);

      if (isInitial) {
        const uniqueCities = Array.from(new Set(data.map((v: any) => v.city).filter(Boolean))) as string[];
        setCitiesList(uniqueCities.sort());
      }
    } catch (err: any) {
      console.error(err);
      triggerToast(err.message || 'Error fetching vehicle list', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      router.push('/login');
      return;
    }

    setPage(0);

    const isInitial = citiesList.length === 0;
    const handler = setTimeout(() => {
      fetchFilteredVehicles(token, searchQuery, selectedType, selectedCity, selectedStatus, selectedClass, selectedMake, selectedTaxType, isInitial);
    }, isInitial ? 0 : 300);

    return () => clearTimeout(handler);
  }, [searchQuery, selectedType, selectedCity, selectedStatus, selectedClass, selectedMake, selectedTaxType, router]);

  const handleOpenProfile = async (vehicleId: string) => {
    const token = localStorage.getItem('accessToken');
    if (!token) return;

    setProfileLoading(true);
    setActiveTab(0);
    setProfileOpen(true);
    try {
      const res = await fetch(`http://localhost:3001/api/v1/dashboard/vehicles/${vehicleId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!res.ok) throw new Error('Failed to fetch vehicle profile');

      const data = await res.json();
      setProfileData(data);
    } catch (err: any) {
      triggerToast(err.message || 'Error loading vehicle profile', 'error');
      setProfileOpen(false);
    } finally {
      setProfileLoading(false);
    }
  };

  const handleOpenEdit = async (vehicleId: string) => {
    const token = localStorage.getItem('accessToken');
    if (!token) return;

    try {
      const res = await fetch(`http://localhost:3001/api/v1/dashboard/vehicles/${vehicleId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!res.ok) throw new Error('Failed to fetch vehicle details');

      const data = await res.json();
      setSelectedVehicleId(vehicleId);
      
      // Populate fields
      setVehicleNumber(data.vehicle_number || '');
      setOwnerName(data.owner_name || '');
      setVehicleType(data.vehicle_type || 'Truck');
      setCity(data.city || '');
      setChassisNumber(data.chassis_number || '');
      setEngineNumber(data.engine_number || '');
      setRegistrationDate(data.registration_date ? data.registration_date.split('T')[0] : '');
      setRemarks(data.remarks || '');

      setVehicleClass(data.class || 'Heavy Goods Vehicle');
      setMake(data.make || '');
      setModelYear(data.model_year !== null && data.model_year !== undefined ? data.model_year.toString() : '');
      setCylinder(data.cylinder !== null && data.cylinder !== undefined ? data.cylinder.toString() : '');
      setHp(data.hp !== null && data.hp !== undefined ? data.hp.toString() : '');
      setRlw(data.rlw !== null && data.rlw !== undefined ? data.rlw.toString() : '');
      setUw(data.uw !== null && data.uw !== undefined ? data.uw.toString() : '');
      setPlw(data.plw !== null && data.plw !== undefined ? data.plw.toString() : '');
      setScInd(data.sc_ind !== null && data.sc_ind !== undefined ? data.sc_ind.toString() : '');

      setTaxUptoDate(data.tax_upto_date ? data.tax_upto_date.split('T')[0] : '');
      setTaxPaidDate(data.tax_paid_date ? data.tax_paid_date.split('T')[0] : '');
      setTaxAmount(data.tax_amount !== null && data.tax_amount !== undefined ? data.tax_amount.toString() : '');
      setTaxReceiptNo(data.tax_receipt_no || '');
      setTaxPenalty(data.tax_penalty !== null && data.tax_penalty !== undefined ? data.tax_penalty.toString() : '');
      setTaxInterest(data.tax_interest !== null && data.tax_interest !== undefined ? data.tax_interest.toString() : '');
      setTaxType(data.tax_type || 'YEARLY');
      
      // Renewals
      const tax = data.renewals?.find((r: any) => r.type === 'Tax');
      const fitness = data.renewals?.find((r: any) => r.type === 'Fitness');
      const permit = data.renewals?.find((r: any) => r.type === 'Permit');
      const np = data.renewals?.find((r: any) => r.type === 'National Permit');
      
      setTaxExpiryDate(tax ? tax.expiry_date.split('T')[0] : '');
      setFitnessExpiryDate(fitness ? fitness.expiry_date.split('T')[0] : '');
      setPermitExpiryDate(permit ? permit.expiry_date.split('T')[0] : '');
      setNpExpiryDate(np ? np.expiry_date.split('T')[0] : '');

      // Insurance Policy
      if (data.insurance) {
        setInsurancePolicyNum(data.insurance.policy_number || '');
        setInsurancePremium(data.insurance.premium_amount || '');
        setInsuranceEnd(data.insurance.policy_end ? data.insurance.policy_end.split('T')[0] : '');
      } else {
        setInsurancePolicyNum('');
        setInsurancePremium('');
        setInsuranceEnd('');
      }

      setEditOpen(true);
    } catch (err: any) {
      triggerToast(err.message || 'Error fetching vehicle details', 'error');
    }
  };

  const handleUpdateVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('accessToken');
    if (!token || !selectedVehicleId) return;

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
      const res = await fetch(`http://localhost:3001/api/v1/dashboard/vehicles/${selectedVehicleId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          vehicle_number: vehicleNumber,
          owner_name: ownerName,
          vehicle_type: vehicleType,
          city,
          chassis_number: chassisNumber,
          engine_number: engineNumber,
          registration_date: registrationDate,
          tax_expiry_date: taxExpiryDate || undefined,
          fitness_expiry_date: fitnessExpiryDate || undefined,
          permit_expiry_date: permitExpiryDate || undefined,
          np_expiry_date: npExpiryDate || undefined,
          remarks: remarks || undefined,
          policy_number: insurancePolicyNum || undefined,
          premium_amount: insurancePremium ? Number(insurancePremium) : undefined,
          policy_end: insurancePolicyNum ? insuranceEnd : undefined,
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
        throw new Error(errData.message || 'Failed to update vehicle');
      }

      triggerToast(`Vehicle ${vehicleNumber} updated successfully!`, 'success');
      setEditOpen(false);
      fetchFilteredVehicles(token, searchQuery, selectedType, selectedCity, selectedStatus, selectedClass, selectedMake, selectedTaxType);
    } catch (err: any) {
      triggerToast(err.message || 'Error updating vehicle', 'error');
    }
  };

  const handleLinkInsuranceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('accessToken');
    if (!token || !profileData?.id) return;

    if (!linkPolicyNum.trim() || !linkExpiry) {
      triggerToast('Policy Number and Expiry Date are required.', 'error');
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
          vehicle_id: profileData.id,
          policy_number: linkPolicyNum,
          premium_amount: linkPremium ? Number(linkPremium) : undefined,
          policy_end: linkExpiry,
        }),
      });

      if (!res.ok) {
        throw new Error('Failed to link insurance policy');
      }

      triggerToast(`Policy ${linkPolicyNum} linked successfully!`, 'success');
      setLinkInsuranceOpen(false);

      // Re-fetch vehicle details to refresh the detail modal
      handleOpenProfile(profileData.id);
      
      // Also refresh main vehicle list
      fetchFilteredVehicles(token, searchQuery, selectedType, selectedCity, selectedStatus, selectedClass, selectedMake, selectedTaxType);
    } catch (err: any) {
      triggerToast(err.message || 'Error linking policy', 'error');
    }
  };

  const handleUploadAttachment = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !profileData?.id) return;

    const token = localStorage.getItem('accessToken');
    if (!token) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch(`http://localhost:3001/api/v1/dashboard/vehicles/${profileData.id}/attachments`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      if (!res.ok) {
        throw new Error('Failed to upload attachment');
      }

      triggerToast(`File ${file.name} uploaded successfully!`, 'success');
      // Re-fetch vehicle details to refresh attachments list and history timeline
      handleOpenProfile(profileData.id);
    } catch (err: any) {
      triggerToast(err.message || 'Error uploading file', 'error');
    } finally {
      setUploading(false);
      // Reset input element
      e.target.value = '';
    }
  };

  const filteredVehicles = vehicles.filter((v) => {
    const matchesSearch = !searchQuery.trim() || 
      v.vehicle_number?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.owner_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.chassis_number?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.city?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesType = selectedType === 'All' || v.vehicle_type === selectedType;
    const matchesCity = selectedCity === 'All' || v.city === selectedCity;
    const matchesStatus = selectedStatus === 'All' || (v.status || 'active') === selectedStatus.toLowerCase();
    const matchesClass = selectedClass === 'All' || v.class === selectedClass;
    const matchesMake = !selectedMake.trim() || v.make?.toLowerCase().includes(selectedMake.toLowerCase());
    const matchesTaxType = selectedTaxType === 'All' || v.tax_type === selectedTaxType;

    return matchesSearch && matchesType && matchesCity && matchesStatus && matchesClass && matchesMake && matchesTaxType;
  });

  const getStatusChipColor = (status: string) => {
    if (status === 'expired') return { color: '#DC2626', bg: '#FEE2E2' };
    if (status === 'due') return { color: '#D97706', bg: '#FEF3C7' };
    return { color: '#059669', bg: '#D1FAE5' };
  };

  const getExportColumns = () => [
    { key: 'vehicle_number', label: 'Vehicle Number' },
    { key: 'owner_name', label: 'Owner Name' },
    { key: 'vehicle_type', label: 'Vehicle Type' },
    { key: 'city', label: 'City' },
    { key: 'registration_date', label: 'Registration Date' },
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
    { key: 'tax_receipt_no', label: 'Receipt Number' },
    { key: 'tax_penalty', label: 'Penalty' },
    { key: 'tax_interest', label: 'Interest' },
    { key: 'tax_type', label: 'Tax Type' },
    { key: 'status', label: 'Status' }
  ];

  const handleExportCSV = () => {
    if (filteredVehicles.length === 0) return;
    const columns = getExportColumns();
    const headers = columns.map(c => c.label).join(',');
    const rows = filteredVehicles.map(row =>
      columns.map(c => {
        let val = row[c.key] || '';
        if (c.key === 'registration_date' || c.key === 'tax_upto_date' || c.key === 'tax_paid_date') {
          val = val ? new Date(val).toLocaleDateString() : '';
        }
        return `"${val.toString().replace(/"/g, '""')}"`;
      }).join(',')
    );

    const csvContent = '\uFEFF' + [headers, ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Fleet_Export_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    triggerToast('Fleet list exported as CSV successfully!', 'success');
  };

  const handleExportExcel = () => {
    if (filteredVehicles.length === 0) return;
    const columns = getExportColumns();
    const headers = columns.map(c => c.label).join('\t');
    const rows = filteredVehicles.map(row =>
      columns.map(c => {
        let val = row[c.key] ?? '';
        if (c.key === 'registration_date' || c.key === 'tax_upto_date' || c.key === 'tax_paid_date') {
          val = val ? new Date(val).toLocaleDateString() : '';
        }
        return val.toString().replace(/\t/g, ' ').replace(/\n/g, ' ');
      }).join('\t')
    );

    const content = [headers, ...rows].join('\n');
    const blob = new Blob([content], { type: 'application/vnd.ms-excel;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Fleet_Export_${Date.now()}.xls`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    triggerToast('Fleet list exported as Excel successfully!', 'success');
  };

  return (
    <DashboardLayout title="Motor Management">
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
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Button
            variant="outlined"
            size="small"
            startIcon={<Print />}
            onClick={() => window.print()}
            sx={{ textTransform: 'none', borderRadius: '8px', borderColor: '#E2E8F0', color: '#475569' }}
          >
            Print/PDF
          </Button>
          <Button
            variant="contained"
            size="small"
            startIcon={<Download />}
            onClick={handleExportCSV}
            sx={{ textTransform: 'none', borderRadius: '8px', backgroundColor: '#10B981', '&:hover': { backgroundColor: '#059669' } }}
          >
            Export CSV
          </Button>
          <Button
            variant="contained"
            size="small"
            startIcon={<Download />}
            onClick={handleExportExcel}
            sx={{ textTransform: 'none', borderRadius: '8px', backgroundColor: '#3B82F6', '&:hover': { backgroundColor: '#2563EB' } }}
          >
            Export Excel
          </Button>
          <Button
            component={NextLink}
            href="/vehicles/add"
            variant="contained"
            size="small"
            startIcon={<AddCircle />}
            sx={{
              textTransform: 'none',
              borderRadius: '8px',
              background: 'linear-gradient(135deg,#1D4ED8 0%,#2563EB 100%)',
              boxShadow: '0 4px 12px rgba(37,99,235,0.35)',
              fontWeight: 700,
              '&:hover': { background: 'linear-gradient(135deg,#1E40AF 0%,#1D4ED8 100%)' },
            }}
          >
            Add Vehicle
          </Button>
          <Typography variant="h5" sx={{ fontWeight: 800, color: '#0F172A', fontFamily: '"Plus Jakarta Sans", sans-serif', ml: 2 }}>
            Fleet Control Center
          </Typography>
        </Box>
      </Box>

      {/* Filter Card Bar */}
      <Card className="no-print" sx={{ borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)', mb: 3, p: 2, backgroundColor: '#FFFFFF' }}>
        <Grid container spacing={2} alignItems="center">
          {/* Row 1: Search Field, Vehicle Type, City, Status */}
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              size="small"
              fullWidth
              placeholder="Search by number, owner, chassis..."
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

          <Grid item xs={6} sm={3} md={3}>
            <FormControl size="small" fullWidth>
              <InputLabel id="filter-type-label">Vehicle Type</InputLabel>
              <Select
                labelId="filter-type-label"
                value={selectedType}
                label="Vehicle Type"
                onChange={(e) => setSelectedType(e.target.value)}
                sx={{ borderRadius: '8px', backgroundColor: '#F8FAFC' }}
              >
                <MenuItem value="All">All Types</MenuItem>
                <MenuItem value="Truck">Truck</MenuItem>
                <MenuItem value="Trailer">Trailer</MenuItem>
                <MenuItem value="Tanker">Tanker</MenuItem>
                <MenuItem value="Tipper">Tipper</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={6} sm={3} md={3}>
            <FormControl size="small" fullWidth>
              <InputLabel id="filter-city-label">City/Location</InputLabel>
              <Select
                labelId="filter-city-label"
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

          <Grid item xs={6} sm={6} md={3}>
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
                <MenuItem value="Active">Active</MenuItem>
                <MenuItem value="Due">Due Soon</MenuItem>
                <MenuItem value="Expired">Expired</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          {/* Row 2: Class, Make, Tax Type, Clear Filters */}
          <Grid item xs={6} sm={6} md={3}>
            <FormControl size="small" fullWidth>
              <InputLabel id="filter-class-label">Vehicle Class</InputLabel>
              <Select
                labelId="filter-class-label"
                value={selectedClass}
                label="Vehicle Class"
                onChange={(e) => setSelectedClass(e.target.value)}
                sx={{ borderRadius: '8px', backgroundColor: '#F8FAFC' }}
              >
                <MenuItem value="All">All Classes</MenuItem>
                <MenuItem value="Heavy Goods Vehicle">Heavy Goods Vehicle</MenuItem>
                <MenuItem value="Medium Goods Vehicle">Medium Goods Vehicle</MenuItem>
                <MenuItem value="Light Goods Vehicle">Light Goods Vehicle</MenuItem>
                <MenuItem value="Heavy Passenger Vehicle">Heavy Passenger Vehicle</MenuItem>
                <MenuItem value="Light Passenger Vehicle">Light Passenger Vehicle</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={6} sm={6} md={3}>
            <TextField
              size="small"
              fullWidth
              label="Make"
              placeholder="e.g. TATA"
              value={selectedMake}
              onChange={(e) => setSelectedMake(e.target.value)}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: '8px',
                  backgroundColor: '#F8FAFC',
                },
              }}
            />
          </Grid>

          <Grid item xs={6} sm={6} md={3}>
            <FormControl size="small" fullWidth>
              <InputLabel id="filter-tax-type-label">Tax Type</InputLabel>
              <Select
                labelId="filter-tax-type-label"
                value={selectedTaxType}
                label="Tax Type"
                onChange={(e) => setSelectedTaxType(e.target.value)}
                sx={{ borderRadius: '8px', backgroundColor: '#F8FAFC' }}
              >
                <MenuItem value="All">All Tax Types</MenuItem>
                <MenuItem value="YEARLY">YEARLY</MenuItem>
                <MenuItem value="HALF_YEARLY">HALF_YEARLY</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={6} sm={6} md={3}>
            <Button
              variant="outlined"
              fullWidth
              onClick={() => {
                setSearchQuery('');
                setSelectedType('All');
                setSelectedCity('All');
                setSelectedStatus('All');
                setSelectedClass('All');
                setSelectedMake('');
                setSelectedTaxType('All');
              }}
              sx={{
                textTransform: 'none',
                borderRadius: '8px',
                borderColor: '#CBD5E1',
                color: '#64748B',
                height: '40px',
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

      {/* Main Vehicles Table */}
      <Card id="print-area" sx={{ borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)' }}>
        <CardContent sx={{ p: 0 }}>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
              <CircularProgress />
            </Box>
          ) : filteredVehicles.length === 0 ? (
            <Box sx={{ py: 8, textAlign: 'center' }}>
              <Typography variant="body1" sx={{ color: '#64748B' }}>
                No vehicles found matching search criteria.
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
                    <TableCell sx={{ fontWeight: 700, color: '#475569', fontSize: '13px' }}>City</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: '#475569', fontSize: '13px' }}>Reg Date</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: '#475569', fontSize: '13px', textAlign: 'center' }}>Status</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: '#475569', fontSize: '13px', textAlign: 'center' }}>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredVehicles.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((v) => (
                    <TableRow
                      key={v.id}
                      sx={{
                        '&:hover': {
                          backgroundColor: '#F8FAFC',
                        },
                        transition: 'background-color 0.2s ease',
                      }}
                    >
                      <TableCell>
                        <Button
                          onClick={() => handleOpenProfile(v.id)}
                          sx={{
                            fontWeight: 700,
                            color: '#2563EB',
                            fontFamily: 'monospace',
                            fontSize: '14px',
                            textTransform: 'none',
                            minWidth: 0,
                            p: 0,
                            '&:hover': {
                              textDecoration: 'underline',
                              backgroundColor: 'transparent',
                            },
                          }}
                        >
                          {v.vehicle_number}
                        </Button>
                      </TableCell>
                      <TableCell sx={{ color: '#334155', fontWeight: 500 }}>{v.owner_name}</TableCell>
                      <TableCell>
                        <Chip
                          label={v.vehicle_type}
                          size="small"
                          sx={{
                            fontWeight: 600,
                            fontSize: '11px',
                            color:
                              v.vehicle_type === 'Truck'
                                ? '#2563EB'
                                : v.vehicle_type === 'Trailer'
                                ? '#7C3AED'
                                : v.vehicle_type === 'Tanker'
                                ? '#D97706'
                                : '#059669',
                            backgroundColor:
                              v.vehicle_type === 'Truck'
                                ? '#EFF6FF'
                                : v.vehicle_type === 'Trailer'
                                ? '#F5F3FF'
                                : v.vehicle_type === 'Tanker'
                                ? '#FFFBEB'
                                : '#ECFDF5',
                            border: '1px solid currentColor',
                          }}
                        />
                      </TableCell>
                      <TableCell sx={{ color: '#475569' }}>{v.city}</TableCell>
                      <TableCell sx={{ color: '#475569', fontFamily: 'monospace' }}>
                        {v.registration_date ? new Date(v.registration_date).toLocaleDateString() : '-'}
                      </TableCell>
                      <TableCell sx={{ textAlign: 'center' }}>
                        {(() => {
                          const status = v.status || 'active';
                          const styles = getStatusChipColor(status);
                          return (
                            <Chip
                              label={status === 'due' ? 'DUE SOON' : status.toUpperCase()}
                              size="small"
                              sx={{
                                fontWeight: 700,
                                fontSize: '11px',
                                color: styles.color,
                                backgroundColor: styles.bg,
                                borderRadius: '6px',
                                border: '1px solid currentColor',
                              }}
                            />
                          );
                        })()}
                      </TableCell>
                      <TableCell sx={{ textAlign: 'center' }}>
                        <IconButton
                          onClick={() => handleOpenProfile(v.id)}
                          sx={{
                            color: '#64748B',
                            mr: 1,
                            '&:hover': {
                              backgroundColor: '#F1F5F9',
                            },
                          }}
                        >
                          <Visibility fontSize="small" />
                        </IconButton>
                        <Tooltip title="Edit Vehicle">
                          <IconButton
                            component={NextLink}
                            href={`/vehicles/edit/${v.id}`}
                            sx={{
                              color: '#2563EB',
                              mr: 1,
                              '&:hover': {
                                backgroundColor: '#EFF6FF',
                              },
                            }}
                          >
                            <Edit fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <IconButton
                          onClick={() => handleOpenRenew(v.id, v.vehicle_number)}
                          sx={{
                            color: '#059669',
                            mr: 1,
                            '&:hover': {
                              backgroundColor: '#ECFDF5',
                            },
                          }}
                        >
                          <Autorenew fontSize="small" />
                        </IconButton>
                        <IconButton
                          onClick={() => handleOpenDelete(v)}
                          sx={{
                            color: '#DC2626',
                            '&:hover': {
                              backgroundColor: '#FEE2E2',
                            },
                          }}
                        >
                          <Delete fontSize="small" />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
          {!loading && filteredVehicles.length > 0 && (
            <TablePagination
              className="no-print"
              rowsPerPageOptions={[5, 10, 25, 50]}
              component="div"
              count={filteredVehicles.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={(e, newPage) => setPage(newPage)}
              onRowsPerPageChange={(e) => {
                setRowsPerPage(parseInt(e.target.value, 10));
                setPage(0);
              }}
              sx={{
                borderTop: '1px solid #E2E8F0',
                backgroundColor: '#F8FAFC',
                '& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows': {
                  fontWeight: 600,
                  color: '#475569',
                },
              }}
            />
          )}
        </CardContent>
      </Card>

      {/* Dialog: Vehicle Profile Detail View (MOTOR-003) */}
      <Dialog open={profileOpen} onClose={() => setProfileOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, fontFamily: '"Plus Jakarta Sans", sans-serif', borderBottom: '1px solid #E2E8F0', pb: 1.5, display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <DirectionsCar sx={{ color: '#2563EB', fontSize: 26 }} />
          Vehicle Profile Details
        </DialogTitle>
        <DialogContent sx={{ pt: 2, pb: 3, minHeight: 400 }}>
          {profileLoading || !profileData ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 12 }}>
              <CircularProgress />
            </Box>
          ) : (
            <Box>
              {/* Header Info Banner */}
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, p: 2, borderRadius: '8px', backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0' }}>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 800, color: '#0F172A', fontFamily: 'monospace' }}>
                    {profileData.vehicle_number}
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#64748B', fontWeight: 500 }}>
                    Owner: <strong>{profileData.owner_name}</strong> &bull; Location: <strong>{profileData.city || 'N/A'}</strong>
                  </Typography>
                </Box>
                <Chip
                  label={profileData.vehicle_type}
                  sx={{
                    fontWeight: 700,
                    color: '#2563EB',
                    backgroundColor: '#EFF6FF',
                    border: '1.5px solid #2563EB',
                    px: 1,
                  }}
                />
              </Box>

              {/* Tabs selector */}
              <Tabs
                value={activeTab}
                onChange={(e, val) => setActiveTab(val)}
                sx={{
                  borderBottom: '1.5px solid #E2E8F0',
                  mb: 3,
                  '& .MuiTab-root': {
                    textTransform: 'none',
                    fontWeight: 600,
                    fontSize: '14px',
                  },
                }}
              >
                <Tab label="Overview" />
                <Tab label="Insurance" />
                <Tab label="Audit History" />
                <Tab label="Attachments" />
              </Tabs>

              {/* Tab Panel 0: Overview */}
              {activeTab === 0 && (
                <Grid container spacing={3}>
                  {/* Column 1: Technical Specifications & General Details */}
                  <Grid item xs={12} md={4}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#64748B', textTransform: 'uppercase', mb: 2 }}>
                      Technical Specifications
                    </Typography>
                    <Grid container spacing={2}>
                      <Grid item xs={12}>
                        <Typography variant="caption" sx={{ color: '#94A3B8', display: 'block' }}>Class</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: '#1E293B' }}>{profileData.class || 'N/A'}</Typography>
                      </Grid>
                      <Grid item xs={12}>
                        <Typography variant="caption" sx={{ color: '#94A3B8', display: 'block' }}>Make</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: '#1E293B' }}>{profileData.make || 'N/A'}</Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="caption" sx={{ color: '#94A3B8', display: 'block' }}>Model Year</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: '#1E293B' }}>{profileData.model_year || 'N/A'}</Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="caption" sx={{ color: '#94A3B8', display: 'block' }}>Cylinder</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: '#1E293B' }}>{profileData.cylinder || 'N/A'}</Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="caption" sx={{ color: '#94A3B8', display: 'block' }}>HP</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: '#1E293B' }}>{profileData.hp || 'N/A'}</Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="caption" sx={{ color: '#94A3B8', display: 'block' }}>S_C_Ind</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: '#1E293B' }}>{profileData.sc_ind !== null && profileData.sc_ind !== undefined ? profileData.sc_ind : 'N/A'}</Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="caption" sx={{ color: '#94A3B8', display: 'block' }}>RLW</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: '#1E293B' }}>{profileData.rlw || 'N/A'}</Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="caption" sx={{ color: '#94A3B8', display: 'block' }}>UW</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: '#1E293B' }}>{profileData.uw || 'N/A'}</Typography>
                      </Grid>
                      <Grid item xs={12}>
                        <Typography variant="caption" sx={{ color: '#94A3B8', display: 'block' }}>PLW</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: '#1E293B' }}>{profileData.plw || 'N/A'}</Typography>
                      </Grid>
                      <Grid item xs={12}>
                        <Typography variant="caption" sx={{ color: '#94A3B8', display: 'block' }}>Chassis Number</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: '#1E293B' }}>{profileData.chassis_number || 'N/A'}</Typography>
                      </Grid>
                      <Grid item xs={12}>
                        <Typography variant="caption" sx={{ color: '#94A3B8', display: 'block' }}>Engine Number</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: '#1E293B' }}>{profileData.engine_number || 'N/A'}</Typography>
                      </Grid>
                      <Grid item xs={12}>
                        <Typography variant="caption" sx={{ color: '#94A3B8', display: 'block' }}>Registration Date</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: '#1E293B', fontFamily: 'monospace' }}>
                          {profileData.registration_date ? new Date(profileData.registration_date).toLocaleDateString() : 'N/A'}
                        </Typography>
                      </Grid>
                      <Grid item xs={12}>
                        <Typography variant="caption" sx={{ color: '#94A3B8', display: 'block' }}>Remarks</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: '#1E293B', whiteSpace: 'pre-wrap' }}>
                          {profileData.remarks || 'No remarks added.'}
                        </Typography>
                      </Grid>
                    </Grid>
                  </Grid>

                  {/* Column 2: Tax Details */}
                  <Grid item xs={12} md={4}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#64748B', textTransform: 'uppercase', mb: 2 }}>
                      Tax Details
                    </Typography>
                    <Grid container spacing={2}>
                      <Grid item xs={12}>
                        <Typography variant="caption" sx={{ color: '#94A3B8', display: 'block' }}>Tax Up To Date</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: '#1E293B', fontFamily: 'monospace' }}>
                          {profileData.tax_upto_date ? new Date(profileData.tax_upto_date).toLocaleDateString() : 'N/A'}
                        </Typography>
                      </Grid>
                      <Grid item xs={12}>
                        <Typography variant="caption" sx={{ color: '#94A3B8', display: 'block' }}>Tax Paid Date</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: '#1E293B', fontFamily: 'monospace' }}>
                          {profileData.tax_paid_date ? new Date(profileData.tax_paid_date).toLocaleDateString() : 'N/A'}
                        </Typography>
                      </Grid>
                      <Grid item xs={12}>
                        <Typography variant="caption" sx={{ color: '#94A3B8', display: 'block' }}>Tax Amount</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: '#1E293B' }}>
                          {profileData.tax_amount !== null && profileData.tax_amount !== undefined ? `₹${Number(profileData.tax_amount).toLocaleString()}` : 'N/A'}
                        </Typography>
                      </Grid>
                      <Grid item xs={12}>
                        <Typography variant="caption" sx={{ color: '#94A3B8', display: 'block' }}>Receipt Number</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: '#1E293B' }}>{profileData.tax_receipt_no || 'N/A'}</Typography>
                      </Grid>
                      <Grid item xs={12}>
                        <Typography variant="caption" sx={{ color: '#94A3B8', display: 'block' }}>Penalty</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: '#1E293B' }}>
                          {profileData.tax_penalty !== null && profileData.tax_penalty !== undefined ? `₹${Number(profileData.tax_penalty).toLocaleString()}` : 'N/A'}
                        </Typography>
                      </Grid>
                      <Grid item xs={12}>
                        <Typography variant="caption" sx={{ color: '#94A3B8', display: 'block' }}>Interest</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: '#1E293B' }}>
                          {profileData.tax_interest !== null && profileData.tax_interest !== undefined ? `₹${Number(profileData.tax_interest).toLocaleString()}` : 'N/A'}
                        </Typography>
                      </Grid>
                      <Grid item xs={12}>
                        <Typography variant="caption" sx={{ color: '#94A3B8', display: 'block' }}>Tax Type</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: '#1E293B' }}>{profileData.tax_type || 'N/A'}</Typography>
                      </Grid>
                    </Grid>
                  </Grid>

                  {/* Column 3: Renewal Schedules */}
                  <Grid item xs={12} md={4}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#64748B', textTransform: 'uppercase', mb: 2 }}>
                      Renewal Schedules
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                      {['Tax', 'Fitness', 'Permit', 'National Permit'].map((type) => {
                        const renewal = profileData.renewals?.find((r: any) => r.type === type);
                        const expDate = renewal ? new Date(renewal.expiry_date).toLocaleDateString() : 'N/A';
                        const status = renewal ? renewal.status : 'expired';
                        const styles = getStatusChipColor(status);
                        return (
                          <Box key={type} sx={{ display: 'flex', flexDirection: 'column', p: 1.5, border: '1px solid #E2E8F0', borderRadius: '8px', gap: 1 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <EventNote sx={{ color: '#475569', fontSize: 18 }} />
                              <Typography variant="body2" sx={{ fontWeight: 600, color: '#334155' }}>
                                {type} Certificate
                              </Typography>
                            </Box>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <Typography variant="body2" sx={{ fontFamily: 'monospace', color: '#475569', fontSize: '13px' }}>
                                {expDate}
                              </Typography>
                              <Chip
                                label={status.toUpperCase()}
                                size="small"
                                sx={{
                                  fontSize: '10px',
                                  fontWeight: 700,
                                  color: styles.color,
                                  backgroundColor: styles.bg,
                                  borderRadius: '5px',
                                }}
                              />
                            </Box>
                          </Box>
                        );
                      })}
                    </Box>
                  </Grid>
                </Grid>
              )}

              {/* Tab Panel 1: Insurance */}
              {activeTab === 1 && (
                <Box>
                  {!profileData.insurance ? (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <Alert severity="warning" sx={{ borderRadius: '8px' }}>
                        No active insurance policy found linked to this vehicle.
                      </Alert>
                      <Button
                        variant="contained"
                        startIcon={<Shield />}
                        onClick={() => {
                          setLinkPolicyNum('');
                          setLinkPremium('');
                          setLinkExpiry(new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
                          setLinkInsuranceOpen(true);
                        }}
                        sx={{ alignSelf: 'flex-start', backgroundColor: '#2563EB', textTransform: 'none' }}
                      >
                        Link / Renew Insurance Policy
                      </Button>
                    </Box>
                  ) : (
                    <Card variant="outlined" sx={{ borderRadius: '8px', border: '1.5px solid #E2E8F0' }}>
                      <CardContent sx={{ p: 3 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <Avatar sx={{ bgcolor: '#FFFBEB', color: '#D97706', width: 44, height: 44, borderRadius: '8px' }}>
                              <Shield sx={{ fontSize: 24 }} />
                            </Avatar>
                            <Box>
                              <Typography variant="h6" sx={{ fontWeight: 700, color: '#0F172A' }}>
                                Policy Number: {profileData.insurance.policy_number}
                              </Typography>
                              <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 600 }}>
                                Active policy coverage details
                              </Typography>
                            </Box>
                          </Box>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <Chip
                              label={profileData.insurance.status.toUpperCase()}
                              sx={{
                                fontWeight: 700,
                                color: profileData.insurance.status === 'active' ? '#059669' : '#DC2626',
                                backgroundColor: profileData.insurance.status === 'active' ? '#D1FAE5' : '#FEE2E2',
                              }}
                            />
                            <Button
                              variant="outlined"
                              size="small"
                              startIcon={<Shield />}
                              onClick={() => {
                                setLinkPolicyNum('');
                                setLinkPremium('');
                                setLinkExpiry(new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
                                setLinkInsuranceOpen(true);
                              }}
                              sx={{ textTransform: 'none', borderRadius: '6px' }}
                            >
                              Renew / Link New Policy
                            </Button>
                          </Box>
                        </Box>

                        <Grid container spacing={3}>
                          <Grid item xs={6} sm={4}>
                            <Typography variant="caption" sx={{ color: '#94A3B8', display: 'block' }}>Premium Amount</Typography>
                            <Typography variant="body1" sx={{ fontWeight: 700, color: '#0F172A' }}>
                              ₹{Number(profileData.insurance.premium_amount).toLocaleString()}
                            </Typography>
                          </Grid>
                          <Grid item xs={6} sm={4}>
                            <Typography variant="caption" sx={{ color: '#94A3B8', display: 'block' }}>Policy Start Date</Typography>
                            <Typography variant="body1" sx={{ fontWeight: 600, color: '#334155', fontFamily: 'monospace' }}>
                              {profileData.insurance.policy_start ? new Date(profileData.insurance.policy_start).toLocaleDateString() : '-'}
                            </Typography>
                          </Grid>
                          <Grid item xs={6} sm={4}>
                            <Typography variant="caption" sx={{ color: '#94A3B8', display: 'block' }}>Policy Expiry Date</Typography>
                            <Typography variant="body1" sx={{ fontWeight: 600, color: '#334155', fontFamily: 'monospace' }}>
                              {profileData.insurance.policy_end ? new Date(profileData.insurance.policy_end).toLocaleDateString() : '-'}
                            </Typography>
                          </Grid>
                        </Grid>
                      </CardContent>
                    </Card>
                  )}
                </Box>
              )}

              {/* Tab Panel 2: History (MOTOR-003 Audit Logs) */}
              {activeTab === 2 && (
                <Box>
                  {!profileData.history || profileData.history.length === 0 ? (
                    <Typography variant="body2" sx={{ color: '#64748B', py: 4, textAlign: 'center' }}>
                      No history events logged for this vehicle.
                    </Typography>
                  ) : (
                    <Box sx={{ display: 'flex', flexDirection: 'column', pl: 1 }}>
                      {profileData.history.map((log: any, index: number) => {
                        const isLast = index === profileData.history.length - 1;
                        const getActionStyle = (actionName: string) => {
                          const actionLower = (actionName || '').toLowerCase();
                          if (actionLower.includes('created')) {
                            return { icon: <AddCircle sx={{ fontSize: 14 }} />, color: '#3B82F6', bg: '#EFF6FF' };
                          }
                          if (actionLower.includes('updated')) {
                            return { icon: <Edit sx={{ fontSize: 14 }} />, color: '#F59E0B', bg: '#FEF3C7' };
                          }
                          if (actionLower.includes('renewed') || actionLower.includes('renew')) {
                            return { icon: <Autorenew sx={{ fontSize: 14 }} />, color: '#10B981', bg: '#D1FAE5' };
                          }
                          if (actionLower.includes('deleted')) {
                            return { icon: <Delete sx={{ fontSize: 14 }} />, color: '#EF4444', bg: '#FEE2E2' };
                          }
                          if (actionLower.includes('policy') || actionLower.includes('insurance')) {
                            return { icon: <Shield sx={{ fontSize: 14 }} />, color: '#8B5CF6', bg: '#F5F3FF' };
                          }
                          return { icon: <Info sx={{ fontSize: 14 }} />, color: '#6B7280', bg: '#F3F4F6' };
                        };
                        const style = getActionStyle(log.action);

                        return (
                          <Box key={log.id} sx={{ display: 'flex', gap: 2, pb: isLast ? 0 : 2.5, position: 'relative' }}>
                            {!isLast && (
                              <Box
                                sx={{
                                  position: 'absolute',
                                  left: 11,
                                  top: 24,
                                  bottom: 0,
                                  width: '2px',
                                  backgroundColor: '#F1F5F9',
                                }}
                              />
                            )}

                            {/* Circle dot marker */}
                            <Box
                              sx={{
                                width: 24,
                                height: 24,
                                borderRadius: '50%',
                                backgroundColor: style.bg,
                                border: `2px solid ${style.color}`,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                zIndex: 1,
                                color: style.color,
                              }}
                            >
                              {style.icon}
                            </Box>

                            <Box sx={{ flex: 1 }}>
                              <Typography variant="body2" sx={{ color: '#1E293B', fontWeight: 600, lineHeight: 1.2 }}>
                                {log.details || log.action}
                              </Typography>
                              <Typography variant="caption" sx={{ color: '#64748B', display: 'block', mt: 0.5 }}>
                                Logged by: <strong>{log.role}</strong> &bull; {getRelativeTime(log.created_at)}
                              </Typography>
                            </Box>
                          </Box>
                        );
                      })}
                    </Box>
                  )}
                </Box>
              )}

              {/* Tab Panel 3: Attachments (MOTOR-003 Files) */}
              {activeTab === 3 && (
                <Box>
                  {/* Real Upload Bar */}
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, p: 2, border: '1.5px dashed #CBD5E1', borderRadius: '8px', backgroundColor: '#F8FAFC' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <AttachFile sx={{ color: '#64748B' }} />
                      <Typography variant="body2" sx={{ color: '#64748B', fontWeight: 500 }}>
                        Need to attach verification files or invoices?
                      </Typography>
                    </Box>
                    <input
                      type="file"
                      id="attachment-file-input"
                      style={{ display: 'none' }}
                      onChange={handleUploadAttachment}
                      accept="image/*,application/pdf"
                    />
                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={uploading ? <CircularProgress size={16} /> : <AttachFile />}
                      onClick={() => document.getElementById('attachment-file-input')?.click()}
                      sx={{ textTransform: 'none', borderRadius: '6px' }}
                      disabled={uploading}
                    >
                      {uploading ? 'Uploading...' : 'Upload File'}
                    </Button>
                  </Box>

                  {/* Attachment Items List */}
                  {!profileData.attachments || profileData.attachments.length === 0 ? (
                    // Render Mock verification files to represent "Attachments visible" beautifully
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase' }}>
                        System Mock Verification Files
                      </Typography>
                      {[
                        { name: 'Registration_Certificate_RC.pdf', size: '1.4 MB', type: 'PDF Document' },
                        { name: 'Vehicle_Tax_Receipt.pdf', size: '640 KB', type: 'PDF Document' },
                        { name: 'Pollution_Under_Control_PUC.jpg', size: '2.1 MB', type: 'Image File' }
                      ].map((item, idx) => (
                        <Box key={idx} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 1.5, border: '1px solid #E2E8F0', borderRadius: '8px', '&:hover': { backgroundColor: '#F8FAFC' } }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <Avatar sx={{ bgcolor: '#F1F5F9', color: '#64748B', width: 36, height: 36, borderRadius: '6px' }}>
                              <AttachFile sx={{ fontSize: 18 }} />
                            </Avatar>
                            <Box>
                              <Typography variant="body2" sx={{ fontWeight: 600, color: '#334155' }}>
                                {item.name}
                              </Typography>
                              <Typography variant="caption" sx={{ color: '#94A3B8' }}>
                                {item.type} &bull; {item.size}
                              </Typography>
                            </Box>
                          </Box>
                          <Button size="small" variant="text" sx={{ textTransform: 'none', fontWeight: 600 }} disabled>
                            Download
                          </Button>
                        </Box>
                      ))}
                    </Box>
                  ) : (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      {profileData.attachments.map((file: any) => (
                        <Box key={file.id} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 1.5, border: '1px solid #E2E8F0', borderRadius: '8px' }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <Avatar sx={{ bgcolor: '#EFF6FF', color: '#2563EB', width: 36, height: 36, borderRadius: '6px' }}>
                              <AttachFile sx={{ fontSize: 18 }} />
                            </Avatar>
                            <Box>
                              <Typography variant="body2" sx={{ fontWeight: 600, color: '#334155' }}>
                                {file.filename}
                              </Typography>
                              <Typography variant="caption" sx={{ color: '#94A3B8' }}>
                                {file.file_type}
                              </Typography>
                            </Box>
                          </Box>
                          <Button
                            size="small"
                            variant="text"
                            sx={{ textTransform: 'none', fontWeight: 600 }}
                            onClick={() => window.open(`http://localhost:3001${file.file_url}`, '_blank')}
                          >
                            Download
                          </Button>
                        </Box>
                      ))}
                    </Box>
                  )}
                </Box>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, borderTop: '1px solid #E2E8F0', pt: 1.5 }}>
          <Button onClick={() => setProfileOpen(false)} variant="contained" sx={{ backgroundColor: '#2563EB', textTransform: 'none', px: 3, borderRadius: '6px' }}>
            Close Profile
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog: Edit Vehicle */}
      <Dialog open={editOpen} onClose={() => setEditOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, fontFamily: '"Plus Jakarta Sans", sans-serif', borderBottom: '1px solid #E2E8F0', pb: 2 }}>
          Edit Vehicle Details
        </DialogTitle>
        <form onSubmit={handleUpdateVehicle}>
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
                  <InputLabel id="edit-vehicle-type-label">Vehicle Type</InputLabel>
                  <Select
                    labelId="edit-vehicle-type-label"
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
                  <InputLabel id="edit-vehicle-class-label">Class</InputLabel>
                  <Select
                    labelId="edit-vehicle-class-label"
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
                  <InputLabel id="edit-vehicle-tax-type-label">Tax Type</InputLabel>
                  <Select
                    labelId="edit-vehicle-tax-type-label"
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
                  value={insurancePolicyNum}
                  onChange={(e) => setInsurancePolicyNum(e.target.value)}
                  fullWidth
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  label="Premium Amount (₹)"
                  placeholder="e.g. 15000"
                  type="number"
                  value={insurancePremium}
                  onChange={(e) => setInsurancePremium(e.target.value)}
                  fullWidth
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  label="Policy Expiry Date"
                  type="date"
                  value={insuranceEnd}
                  onChange={(e) => setInsuranceEnd(e.target.value)}
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3, pt: 1, borderTop: '1px solid #E2E8F0' }}>
            <Button onClick={() => setEditOpen(false)} sx={{ color: '#64748B' }}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" sx={{ backgroundColor: '#2563EB' }}>
              Save Changes
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Dialog: Renew Certificate */}
      <Dialog open={renewOpen} onClose={() => setRenewOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, fontFamily: '"Plus Jakarta Sans", sans-serif', borderBottom: '1px solid #E2E8F0', pb: 2, display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Autorenew sx={{ color: '#059669', fontSize: 24 }} />
          Renew Vehicle Certificate
        </DialogTitle>
        <form onSubmit={handleRenewSubmit}>
          <DialogContent sx={{ pt: 3, pb: 3 }}>
            <Typography variant="subtitle2" sx={{ color: '#64748B', mb: 2 }}>
              Renewing certificate for vehicle: <strong style={{ color: '#0F172A', fontFamily: 'monospace' }}>{renewVehicleNumber}</strong>
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <FormControl fullWidth required>
                  <InputLabel id="renew-type-label">Certificate Type</InputLabel>
                  <Select
                    labelId="renew-type-label"
                    value={renewType}
                    label="Certificate Type"
                    onChange={(e) => setRenewType(e.target.value)}
                  >
                    <MenuItem value="Tax">Tax Certificate</MenuItem>
                    <MenuItem value="Fitness">Fitness Certificate</MenuItem>
                    <MenuItem value="Permit">Permit Certificate</MenuItem>
                    <MenuItem value="National Permit">National Permit Certificate</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  label="New Expiry Date"
                  type="date"
                  value={renewExpiry}
                  onChange={(e) => setRenewExpiry(e.target.value)}
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  required
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3, pt: 1, borderTop: '1px solid #E2E8F0' }}>
            <Button onClick={() => setRenewOpen(false)} sx={{ color: '#64748B' }}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" sx={{ backgroundColor: '#059669', '&:hover': { backgroundColor: '#047857' } }}>
              Renew Certificate
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Dialog: Delete Confirmation */}
      <Dialog open={deleteConfirmOpen} onClose={() => setDeleteConfirmOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 1.5, pb: 1 }}>
          <Warning sx={{ color: '#DC2626' }} />
          Delete Vehicle
        </DialogTitle>
        <DialogContent>
          <Typography variant="body1" sx={{ mb: 2 }}>
            Are you sure you want to delete vehicle <strong>{vehicleToDelete?.vehicle_number}</strong>?
          </Typography>
          <Typography variant="body2" sx={{ color: '#64748B' }}>
            This action is a soft delete. The vehicle will be hidden from all views, but its history remains preserved for auditing.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, pt: 1 }}>
          <Button onClick={() => setDeleteConfirmOpen(false)} sx={{ color: '#64748B' }}>
            Cancel
          </Button>
          <Button onClick={handleDeleteVehicle} variant="contained" color="error" sx={{ backgroundColor: '#DC2626' }}>
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog: Link Insurance Policy */}
      <Dialog open={linkInsuranceOpen} onClose={() => setLinkInsuranceOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, fontFamily: '"Plus Jakarta Sans", sans-serif', display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Shield sx={{ color: '#10B981', fontSize: 24 }} />
          Link / Renew Insurance Policy
        </DialogTitle>
        <form onSubmit={handleLinkInsuranceSubmit}>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 1 }}>
            <Typography variant="body2" sx={{ color: '#64748B' }}>
              Link a new insurance policy for vehicle: <strong style={{ color: '#0F172A', fontFamily: 'monospace' }}>{profileData?.vehicle_number}</strong>
            </Typography>
            <TextField
              label="Policy Number"
              placeholder="e.g. POL-999888"
              value={linkPolicyNum}
              onChange={(e) => setLinkPolicyNum(e.target.value)}
              fullWidth
              required
            />
            <TextField
              label="Premium Amount (₹)"
              type="number"
              placeholder="e.g. 15000"
              value={linkPremium}
              onChange={(e) => setLinkPremium(e.target.value)}
              fullWidth
            />
            <TextField
              label="Expiry Date"
              type="date"
              value={linkExpiry}
              onChange={(e) => setLinkExpiry(e.target.value)}
              fullWidth
              InputLabelProps={{ shrink: true }}
              required
            />
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button onClick={() => setLinkInsuranceOpen(false)} sx={{ color: '#64748B' }}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" sx={{ backgroundColor: '#2563EB' }}>
              Link Policy
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Toast notifications */}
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
