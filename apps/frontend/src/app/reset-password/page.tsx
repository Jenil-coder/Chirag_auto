'use client';

import React, { useState, Suspense } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSearchParams } from 'next/navigation';
import { resetPasswordSchema, ResetPasswordInput } from '@chirag-auto-adviser/shared-validation';
import {
  Box,
  Button,
  Card,
  CardContent,
  TextField,
  Typography,
  IconButton,
  InputAdornment,
  Alert,
  CircularProgress,
  Container,
  Fade,
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  DirectionsCar,
  Lock,
} from '@mui/icons-material';

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token') || '';

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);
  const [resetSuccess, setResetSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      token: token,
      password: '',
    },
  });

  // Since hook-form resolver runs on schema, we check confirm password manually or in schema
  const watchPassword = watch('password');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [confirmError, setConfirmError] = useState<string | null>(null);

  const onSubmit = async (data: ResetPasswordInput) => {
    setResetError(null);
    setConfirmError(null);

    if (data.password !== confirmPassword) {
      setConfirmError('Passwords do not match');
      return;
    }

    // Ensure token is set
    if (!data.token) {
      data.token = token;
    }

    if (!data.token) {
      setResetError('Reset token is missing. Please request a new link.');
      return;
    }

    try {
      const response = await fetch('http://localhost:3001/api/v1/auth/reset-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Unable to reset your password.');
      }

      setResetSuccess(true);
      setTimeout(() => {
        window.location.href = '/login';
      }, 2000);
    } catch (err: any) {
      setResetError(err.message || 'Network error: Unable to connect to authentication services.');
    }
  };

  return (
    <Card
      sx={{
        borderRadius: '16px',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.25), 0 10px 10px -5px rgba(0, 0, 0, 0.2)',
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(12px)',
      }}
    >
      <CardContent sx={{ p: { xs: 3, sm: 5 } }}>
        <Typography
          variant="h3"
          sx={{
            mb: 1,
            fontWeight: 700,
            color: '#0F172A',
          }}
        >
          Create new password
        </Typography>
        <Typography
          variant="body1"
          sx={{
            color: '#64748B',
            mb: 4,
          }}
        >
          Your password must be at least 8 characters long and contain uppercase, lowercase, numbers, and special symbols.
        </Typography>

        {/* Notifications */}
        {resetError && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: '8px' }}>
            {resetError}
          </Alert>
        )}

        {resetSuccess && (
          <Alert severity="success" sx={{ mb: 3, borderRadius: '8px' }}>
            Password reset successful! Redirecting to login...
          </Alert>
        )}

        {!token && (
          <Alert severity="warning" sx={{ mb: 3, borderRadius: '8px' }}>
            No password reset token was found in the URL. Please verify your recovery link.
          </Alert>
        )}

        {/* Reset Form */}
        <Box
          component="form"
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 3,
          }}
        >
          {/* Hidden token field populated from URL search param */}
          <input type="hidden" value={token} {...register('token')} />

          <TextField
            id="password"
            label="New Password"
            type={showPassword ? 'text' : 'password'}
            fullWidth
            disabled={isSubmitting || resetSuccess}
            error={!!errors.password}
            helperText={errors.password?.message}
            {...register('password')}
            InputProps={{
              startAdornment: (
                <Lock sx={{ color: '#94A3B8', fontSize: 20, mr: 1 }} />
              ),
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    aria-label="toggle password visibility"
                    onClick={() => setShowPassword(!showPassword)}
                    edge="end"
                    size="small"
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          <TextField
            id="confirm-password"
            label="Confirm New Password"
            type={showConfirmPassword ? 'text' : 'password'}
            fullWidth
            disabled={isSubmitting || resetSuccess}
            error={!!confirmError}
            helperText={confirmError}
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              if (confirmError) setConfirmError(null);
            }}
            InputProps={{
              startAdornment: (
                <Lock sx={{ color: '#94A3B8', fontSize: 20, mr: 1 }} />
              ),
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    aria-label="toggle password visibility"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    edge="end"
                    size="small"
                  >
                    {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          <Button
            type="submit"
            variant="contained"
            color="primary"
            fullWidth
            disabled={isSubmitting || resetSuccess}
            sx={{
              height: 48,
              fontSize: '15px',
              mt: 1,
              background: 'linear-gradient(90deg, #2563EB 0%, #1D4ED8 100%)',
              '&:hover': {
                background: 'linear-gradient(90deg, #1D4ED8 0%, #1E40AF 100%)',
              },
            }}
          >
            {isSubmitting ? (
              <CircularProgress size={24} sx={{ color: '#FFFFFF' }} />
            ) : (
              'Reset Password'
            )}
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
}

export default function ResetPasswordPage() {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 50%, #2563EB 100%)',
        position: 'relative',
        overflow: 'hidden',
        padding: 3,
        '&::before': {
          content: '""',
          position: 'absolute',
          width: '400px',
          height: '400px',
          borderRadius: '50%',
          background: 'rgba(37, 99, 235, 0.15)',
          top: '-10%',
          right: '-10%',
          filter: 'blur(80px)',
        },
        '&::after': {
          content: '""',
          position: 'absolute',
          width: '500px',
          height: '500px',
          borderRadius: '50%',
          background: 'rgba(20, 184, 166, 0.1)',
          bottom: '-15%',
          left: '-15%',
          filter: 'blur(100px)',
        },
      }}
    >
      <Container maxWidth="sm" sx={{ position: 'relative', zIndex: 1 }}>
        <Fade in={true} timeout={800}>
          <Box>
            {/* Branding Header */}
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                mb: 4,
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  backdropFilter: 'blur(8px)',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  borderRadius: '16px',
                  width: 60,
                  height: 60,
                  mb: 2,
                  boxShadow: '0 4px 30px rgba(0, 0, 0, 0.1)',
                }}
              >
                <DirectionsCar sx={{ fontSize: 32, color: '#3B82F6' }} />
              </Box>
              <Typography
                variant="h2"
                component="h1"
                sx={{
                  color: '#FFFFFF',
                  fontWeight: 700,
                  letterSpacing: '-0.025em',
                  textAlign: 'center',
                  fontFamily: '"Plus Jakarta Sans", "Inter", sans-serif',
                }}
              >
                Chirag Auto Adviser
              </Typography>
            </Box>

            {/* Suspense Wrapper to handle useSearchParams */}
            <Suspense
              fallback={
                <Card sx={{ p: 4, textAlign: 'center' }}>
                  <CircularProgress />
                </Card>
              }
            >
              <ResetPasswordForm />
            </Suspense>

            {/* Footer Credits */}
            <Typography
              variant="body2"
              sx={{
                textAlign: 'center',
                color: '#64748B',
                mt: 4,
              }}
            >
              &copy; {new Date().getFullYear()} Chirag Auto Adviser. All rights reserved.
            </Typography>
          </Box>
        </Fade>
      </Container>
    </Box>
  );
}
