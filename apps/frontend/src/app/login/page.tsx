'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, LoginInput } from '@chirag-auto-adviser/shared-validation';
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
  Link,
} from '@mui/material';
import NextLink from 'next/link';
import {
  Visibility,
  VisibilityOff,
  DirectionsCar,
  Email,
  Lock,
} from '@mui/icons-material';

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginSuccess, setLoginSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data: LoginInput) => {
    setLoginError(null);
    try {
      const response = await fetch('http://localhost:3001/api/v1/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Authentication failed. Please check your credentials.');
      }

      // Store tokens and details
      localStorage.setItem('accessToken', result.accessToken);
      if (result.refreshToken) {
        localStorage.setItem('refreshToken', result.refreshToken);
      }
      localStorage.setItem('user', JSON.stringify(result.user));
      
      setLoginSuccess(true);
      
      // Redirect to dashboard/home after brief success transition
      setTimeout(() => {
        window.location.href = '/';
      }, 1500);

    } catch (err: any) {
      setLoginError(err.message || 'Network error: Unable to connect to authentication services.');
    }
  };

  const handleClickShowPassword = () => setShowPassword((show) => !show);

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
                  transition: 'transform 0.3s ease',
                  '&:hover': {
                    transform: 'scale(1.05)',
                  },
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
              <Typography
                variant="body1"
                sx={{
                  color: '#94A3B8',
                  mt: 0.5,
                  textAlign: 'center',
                }}
              >
                Enterprise Vehicle & Insurance Management
              </Typography>
            </Box>

            {/* Login Card */}
            <Card
              sx={{
                borderRadius: '16px',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.25), 0 10px 10px -5px rgba(0, 0, 0, 0.2)',
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(12px)',
                overflow: 'visible',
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
                  Welcome back
                </Typography>
                <Typography
                  variant="body1"
                  sx={{
                    color: '#64748B',
                    mb: 4,
                  }}
                >
                  Sign in to manage your inventory and policies.
                </Typography>

                {/* Notifications */}
                {loginError && (
                  <Alert severity="error" sx={{ mb: 3, borderRadius: '8px' }}>
                    {loginError}
                  </Alert>
                )}

                {loginSuccess && (
                  <Alert severity="success" sx={{ mb: 3, borderRadius: '8px' }}>
                    Login successful! Redirecting to dashboard...
                  </Alert>
                )}

                {/* Login Form */}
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
                  <TextField
                    id="email"
                    label="Email Address"
                    type="email"
                    autoComplete="email"
                    fullWidth
                    disabled={isSubmitting || loginSuccess}
                    error={!!errors.email}
                    helperText={errors.email?.message}
                    {...register('email')}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Email sx={{ color: '#94A3B8', fontSize: 20 }} />
                        </InputAdornment>
                      ),
                    }}
                  />

                  <TextField
                    id="password"
                    label="Password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    fullWidth
                    disabled={isSubmitting || loginSuccess}
                    error={!!errors.password}
                    helperText={errors.password?.message}
                    {...register('password')}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Lock sx={{ color: '#94A3B8', fontSize: 20 }} />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            aria-label="toggle password visibility"
                            onClick={handleClickShowPassword}
                            edge="end"
                            size="small"
                          >
                            {showPassword ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />

                  <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: -1 }}>
                    <Link
                      component={NextLink}
                      href="/forgot-password"
                      sx={{
                        fontSize: '14px',
                        color: '#2563EB',
                        textDecoration: 'none',
                        fontWeight: 500,
                        '&:hover': {
                          textDecoration: 'underline',
                        },
                      }}
                    >
                      Forgot password?
                    </Link>
                  </Box>

                  <Button
                    type="submit"
                    variant="contained"
                    color="primary"
                    fullWidth
                    disabled={isSubmitting || loginSuccess}
                    sx={{
                      height: 48,
                      fontSize: '15px',
                      mt: 1,
                      position: 'relative',
                      background: 'linear-gradient(90deg, #2563EB 0%, #1D4ED8 100%)',
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        background: 'linear-gradient(90deg, #1D4ED8 0%, #1E40AF 100%)',
                        transform: 'translateY(-1px)',
                      },
                      '&:active': {
                        transform: 'translateY(0)',
                      },
                    }}
                  >
                    {isSubmitting ? (
                      <CircularProgress size={24} sx={{ color: '#FFFFFF' }} />
                    ) : (
                      'Sign In'
                    )}
                  </Button>
                </Box>
              </CardContent>
            </Card>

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
