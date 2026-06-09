'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { forgotPasswordSchema, ForgotPasswordInput } from '@chirag-auto-adviser/shared-validation';
import {
  Box,
  Button,
  Card,
  CardContent,
  TextField,
  Typography,
  Alert,
  CircularProgress,
  Container,
  Fade,
  Link,
} from '@mui/material';
import { DirectionsCar, Email, ArrowBack } from '@mui/icons-material';
import NextLink from 'next/link';

export default function ForgotPasswordPage() {
  const [requestError, setRequestError] = useState<string | null>(null);
  const [requestSuccess, setRequestSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: '',
    },
  });

  const onSubmit = async (data: ForgotPasswordInput) => {
    setRequestError(null);
    try {
      const response = await fetch('http://localhost:3001/api/v1/auth/forgot-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Unable to submit recovery request.');
      }

      setRequestSuccess(true);
    } catch (err: any) {
      setRequestError(err.message || 'Network error: Unable to connect to authentication services.');
    }
  };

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

            {/* Content Card */}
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
                  Reset password
                </Typography>
                <Typography
                  variant="body1"
                  sx={{
                    color: '#64748B',
                    mb: 4,
                  }}
                >
                  Enter your email address and we will generate a recovery token to reset your password.
                </Typography>

                {/* Notifications */}
                {requestError && (
                  <Alert severity="error" sx={{ mb: 3, borderRadius: '8px' }}>
                    {requestError}
                  </Alert>
                )}

                {requestSuccess ? (
                  <Box>
                    <Alert severity="success" sx={{ mb: 3, borderRadius: '8px' }}>
                      A secure recovery link has been generated. Since this is in development, please check your **NestJS server terminal console logs** for the link and token.
                    </Alert>
                    <Button
                      component={NextLink}
                      href="/login"
                      fullWidth
                      variant="outlined"
                      startIcon={<ArrowBack />}
                      sx={{
                        height: 48,
                        color: '#2563EB',
                        borderColor: '#2563EB',
                        '&:hover': {
                          backgroundColor: '#F1F5F9',
                        },
                      }}
                    >
                      Return to Sign In
                    </Button>
                  </Box>
                ) : (
                  /* Request Form */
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
                      disabled={isSubmitting}
                      error={!!errors.email}
                      helperText={errors.email?.message}
                      {...register('email')}
                      InputProps={{
                        startAdornment: (
                          <Email sx={{ color: '#94A3B8', fontSize: 20, mr: 1 }} />
                        ),
                      }}
                    />

                    <Button
                      type="submit"
                      variant="contained"
                      color="primary"
                      fullWidth
                      disabled={isSubmitting}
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
                        'Generate Reset Link'
                      )}
                    </Button>

                    <Box sx={{ display: 'flex', justifyContent: 'center', mt: 1 }}>
                      <Link
                        component={NextLink}
                        href="/login"
                        sx={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 0.5,
                          fontSize: '14px',
                          color: '#475569',
                          textDecoration: 'none',
                          fontWeight: 500,
                          '&:hover': {
                            color: '#2563EB',
                          },
                        }}
                      >
                        <ArrowBack sx={{ fontSize: 16 }} /> Back to Sign In
                      </Link>
                    </Box>
                  </Box>
                )}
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
