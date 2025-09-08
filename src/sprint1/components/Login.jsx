/**
 * NEXUS Platform - User Login Component
 * Sprint 1: US-002 User Authentication
 * 
 * The Most Extensible System for ANY Domain, ANY Idea, ANY Problem
 * Professional Material-UI interface with 2FA support
 */

import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Alert,
  Link,
  CircularProgress,
  Divider,
  InputAdornment,
  IconButton,
  FormControlLabel,
  Checkbox,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Login as LoginIcon,
  Security,
  Email,
  Person,
  Lock
} from '@mui/icons-material';
import authService from '../services/AuthService';
import TraceabilityTooltip from './TraceabilityTooltip';

const Login = ({ onSuccess, onSwitchToRegister }) => {
  const [formData, setFormData] = useState({
    identifier: '',
    password: '',
    rememberMe: false
  });
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showTwoFactor, setShowTwoFactor] = useState(false);
  const [forgotPasswordOpen, setForgotPasswordOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetLoading, setResetLoading] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);

  const handleInputChange = (field) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear error when user starts typing
    if (error) {
      setError('');
    }
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    
    if (!formData.identifier || !formData.password) {
      setError('Please enter both email/username and password');
      return;
    }

    setLoading(true);
    setError('');

    try {
      console.log('🔐 Attempting login with:', {
        identifier: formData.identifier,
        rememberMe: formData.rememberMe,
        hasTwoFactor: !!twoFactorCode
      });

      const result = await authService.login({
        identifier: formData.identifier,
        password: formData.password,
        twoFactorCode: showTwoFactor ? twoFactorCode : null,
        rememberMe: formData.rememberMe
      });

      console.log('📊 Login result:', result);

      if (result.requiresTwoFactor) {
        setShowTwoFactor(true);
        setLoading(false);
        return;
      }

      if (result.success) {
        console.log('✅ Login successful, user:', result.user);
        alert(`Welcome back, ${result.user.username}! Login successful.`);
        if (onSuccess) {
          onSuccess(result.user);
        }
      }
    } catch (error) {
      console.error('❌ Login error:', error);
      setError(`Login failed: ${error.message}`);
      setShowTwoFactor(false);
      setTwoFactorCode('');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!resetEmail) {
      setError('Please enter your email address');
      return;
    }

    setResetLoading(true);
    try {
      await authService.requestPasswordReset(resetEmail);
      setResetSuccess(true);
    } catch (error) {
      setError(error.message);
    } finally {
      setResetLoading(false);
    }
  };

  const closeForgotPasswordDialog = () => {
    setForgotPasswordOpen(false);
    setResetEmail('');
    setResetSuccess(false);
    setError('');
  };

  return (
    <>
      <Card sx={{ maxWidth: 500, mx: 'auto', mt: 4 }}>
        <CardContent sx={{ p: 4 }}>
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <TraceabilityTooltip traceabilityKey="user-login-form">
              <Typography variant="h4" gutterBottom>
                Welcome Back
              </Typography>
            </TraceabilityTooltip>
            <Typography variant="body1" color="text.secondary">
              Sign in to NEXUS Platform - Navigate, Evaluate, Execute, Unify Ideations Systematically
            </Typography>
          </Box>

          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}

          {showTwoFactor && (
            <Alert severity="info" sx={{ mb: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Security />
                Please enter your two-factor authentication code
              </Box>
            </Alert>
          )}

          <Box component="form" onSubmit={handleLogin}>
            {!showTwoFactor ? (
              <>
                <TraceabilityTooltip traceabilityKey="login-identifier">
                  <TextField
                    fullWidth
                    label="Email or Username"
                    value={formData.identifier}
                    onChange={handleInputChange('identifier')}
                    margin="normal"
                    helperText="Enter your email address or username"
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          {formData.identifier.includes('@') ? <Email color="action" /> : <Person color="action" />}
                        </InputAdornment>
                      ),
                    }}
                  />
                </TraceabilityTooltip>

                <TextField
                  fullWidth
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={handleInputChange('password')}
                  margin="normal"
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Lock color="action" />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() => setShowPassword(!showPassword)}
                          edge="end"
                        >
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />

                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2, mb: 3 }}>
                  <TraceabilityTooltip traceabilityKey="remember-me">
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={formData.rememberMe}
                          onChange={handleInputChange('rememberMe')}
                          color="primary"
                        />
                      }
                      label="Remember me"
                    />
                  </TraceabilityTooltip>
                  <TraceabilityTooltip traceabilityKey="password-reset">
                    <Link
                      component="button"
                      type="button"
                      variant="body2"
                      onClick={() => setForgotPasswordOpen(true)}
                      sx={{ cursor: 'pointer' }}
                    >
                      Forgot password?
                    </Link>
                  </TraceabilityTooltip>
                </Box>
              </>
            ) : (
              <TextField
                fullWidth
                label="Two-Factor Authentication Code"
                value={twoFactorCode}
                onChange={(e) => setTwoFactorCode(e.target.value)}
                margin="normal"
                placeholder="Enter 6-digit code"
                inputProps={{ maxLength: 6 }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Security color="action" />
                    </InputAdornment>
                  ),
                }}
                sx={{ mb: 3 }}
              />
            )}

            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              disabled={loading}
              startIcon={loading ? <CircularProgress size={20} /> : <LoginIcon />}
              sx={{ mb: 2 }}
            >
              {loading ? 'Signing In...' : showTwoFactor ? 'Verify & Sign In' : 'Sign In'}
            </Button>

            {showTwoFactor && (
              <Button
                fullWidth
                variant="outlined"
                onClick={() => {
                  setShowTwoFactor(false);
                  setTwoFactorCode('');
                  setError('');
                }}
                sx={{ mb: 2 }}
              >
                Back to Login
              </Button>
            )}
          </Box>

          <Divider sx={{ my: 3 }} />

          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              Don't have an account?{' '}
              <Link
                component="button"
                variant="body2"
                onClick={onSwitchToRegister}
                sx={{ cursor: 'pointer' }}
              >
                Create one here
              </Link>
            </Typography>
          </Box>

          <Box sx={{ mt: 3, p: 2, bgcolor: 'grey.50', borderRadius: 1, textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              🌍 Universal • 🔧 Extensible • 🚀 Systematic
            </Typography>
            <Typography variant="caption" color="text.secondary">
              <strong>NEXUS:</strong> Navigate, Evaluate, Execute, Unify Ideations Systematically
            </Typography>
          </Box>
        </CardContent>
      </Card>

      {/* Forgot Password Dialog */}
      <Dialog open={forgotPasswordOpen} onClose={closeForgotPasswordDialog} maxWidth="sm" fullWidth>
        <DialogTitle>Reset Password</DialogTitle>
        <DialogContent>
          {resetSuccess ? (
            <Box sx={{ textAlign: 'center', py: 2 }}>
              <Typography variant="h6" color="success.main" gutterBottom>
                Reset Link Sent!
              </Typography>
              <Typography variant="body2" color="text.secondary">
                If an account with that email exists, we've sent a password reset link.
                Please check your inbox and follow the instructions.
              </Typography>
            </Box>
          ) : (
            <>
              <Typography variant="body2" color="text.secondary" paragraph>
                Enter your email address and we'll send you a link to reset your password.
              </Typography>
              <TextField
                fullWidth
                label="Email Address"
                type="email"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                margin="normal"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Email color="action" />
                    </InputAdornment>
                  ),
                }}
              />
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={closeForgotPasswordDialog}>
            {resetSuccess ? 'Close' : 'Cancel'}
          </Button>
          {!resetSuccess && (
            <Button
              onClick={handleForgotPassword}
              variant="contained"
              disabled={resetLoading}
              startIcon={resetLoading ? <CircularProgress size={20} /> : null}
            >
              {resetLoading ? 'Sending...' : 'Send Reset Link'}
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </>
  );
};

export default Login;
