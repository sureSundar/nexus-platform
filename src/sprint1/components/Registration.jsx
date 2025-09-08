/**
 * NEXUS Platform - User Registration Component
 * Sprint 1: US-001 User Registration
 * 
 * The Most Extensible System for ANY Domain, ANY Idea, ANY Problem
 * Professional Material-UI interface for universal user registration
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
  Checkbox,
  FormControlLabel,
  Link,
  CircularProgress,
  Stepper,
  Step,
  StepLabel,
  Divider,
  InputAdornment,
  IconButton
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Email,
  Person,
  Lock,
  CheckCircle,
  Error
} from '@mui/icons-material';
import authService from '../services/AuthService';
import TermsOfService from './TermsOfService';
import PrivacyPolicy from './PrivacyPolicy';
import TraceabilityTooltip from './TraceabilityTooltip';

const Registration = ({ onSuccess, onSwitchToLogin }) => {
  const [activeStep, setActiveStep] = useState(0);
  const [formData, setFormData] = useState({
    email: '',
    username: '',
    password: '',
    confirmPassword: '',
    acceptTerms: false
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [registrationSuccess, setRegistrationSuccess] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);

  const steps = ['Account Details', 'Security', 'Terms & Verification'];

  const handleInputChange = (field) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  const validateStep = (step) => {
    const newErrors = {};

    switch (step) {
      case 0: // Account Details
        if (!formData.email) {
          newErrors.email = 'Email is required';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
          newErrors.email = 'Please enter a valid email address';
        }

        if (!formData.username) {
          newErrors.username = 'Username is required';
        } else if (formData.username.length < 3 || formData.username.length > 30) {
          newErrors.username = 'Username must be 3-30 characters';
        } else if (!/^[a-zA-Z0-9_-]+$/.test(formData.username)) {
          newErrors.username = 'Username can only contain letters, numbers, hyphens, and underscores';
        }
        break;

      case 1: // Security
        if (!formData.password) {
          newErrors.password = 'Password is required';
        } else {
          const passwordErrors = [];
          if (formData.password.length < 8) {
            passwordErrors.push('at least 8 characters');
          }
          if (!/[a-z]/.test(formData.password)) {
            passwordErrors.push('one lowercase letter');
          }
          if (!/[A-Z]/.test(formData.password)) {
            passwordErrors.push('one uppercase letter');
          }
          if (!/\d/.test(formData.password)) {
            passwordErrors.push('one number');
          }
          if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(formData.password)) {
            passwordErrors.push('one special character');
          }
          
          if (passwordErrors.length > 0) {
            newErrors.password = `Password must contain ${passwordErrors.join(', ')}`;
          }
        }

        if (!formData.confirmPassword) {
          newErrors.confirmPassword = 'Please confirm your password';
        } else if (formData.password !== formData.confirmPassword) {
          newErrors.confirmPassword = 'Passwords do not match';
        }
        break;

      case 2: // Terms
        if (!formData.acceptTerms) {
          newErrors.acceptTerms = 'You must accept the terms of service';
        }
        break;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(activeStep)) {
      setActiveStep(prev => prev + 1);
    }
  };

  const handleBack = () => {
    setActiveStep(prev => prev - 1);
  };

  const handleSubmit = async () => {
    if (!validateStep(2)) return;

    setLoading(true);
    try {
      const result = await authService.register({
        email: formData.email,
        username: formData.username,
        password: formData.password,
        acceptTerms: formData.acceptTerms
      });

      setRegistrationSuccess(true);
      console.log('✅ Registration successful:', result);
      // Show success message with email confirmation
      alert(`Registration successful! Please check ${formData.email} for verification email.`);
      if (onSuccess) {
        onSuccess(result);
      }
    } catch (error) {
      setErrors({ submit: error.message });
    } finally {
      setLoading(false);
    }
  };

  const renderStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <TraceabilityTooltip traceabilityKey="email-field">
              <TextField
                fullWidth
                label="Email Address"
                type="email"
                value={formData.email}
                onChange={handleInputChange('email')}
                error={!!errors.email}
                helperText={errors.email}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Email color="action" />
                    </InputAdornment>
                  ),
                }}
              />
            </TraceabilityTooltip>
            <TraceabilityTooltip traceabilityKey="username-field">
              <TextField
                fullWidth
                label="Username"
                value={formData.username}
                onChange={handleInputChange('username')}
                error={!!errors.username}
                helperText={errors.username || 'Choose a unique username (3-30 characters)'}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Person color="action" />
                    </InputAdornment>
                  ),
                }}
              />
            </TraceabilityTooltip>
          </Box>
        );

      case 1:
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <TraceabilityTooltip traceabilityKey="password-field">
              <TextField
                fullWidth
                label="Password"
                type={showPassword ? 'text' : 'password'}
                value={formData.password}
                onChange={handleInputChange('password')}
                error={!!errors.password}
                helperText={errors.password}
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
            </TraceabilityTooltip>
            <TextField
              fullWidth
              label="Confirm Password"
              type={showConfirmPassword ? 'text' : 'password'}
              value={formData.confirmPassword}
              onChange={handleInputChange('confirmPassword')}
              error={!!errors.confirmPassword}
              helperText={errors.confirmPassword}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Lock color="action" />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      edge="end"
                    >
                      {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            <Box sx={{ mt: 2, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
              <Typography variant="body2" color="text.secondary">
                Password Requirements:
              </Typography>
              <Typography variant="body2" color="text.secondary" component="ul" sx={{ mt: 1, pl: 2 }}>
                <li>At least 8 characters long</li>
                <li>One uppercase letter (A-Z)</li>
                <li>One lowercase letter (a-z)</li>
                <li>One number (0-9)</li>
                <li>One special character (!@#$%^&*)</li>
              </Typography>
            </Box>
          </Box>
        );

      case 2:
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <TraceabilityTooltip traceabilityKey="terms-acceptance">
              <FormControlLabel
                control={
                  <Checkbox
                    checked={formData.acceptTerms}
                    onChange={handleInputChange('acceptTerms')}
                    color="primary"
                  />
                }
                label={
                  <Typography variant="body2">
                    I accept the{' '}
                    <Link 
                      component="button" 
                      type="button"
                      onClick={(e) => { e.preventDefault(); setShowTerms(true); }}
                      color="primary"
                      sx={{ cursor: 'pointer' }}
                    >
                      Terms of Service
                    </Link>{' '}
                    and{' '}
                    <Link 
                      component="button" 
                      type="button"
                      onClick={(e) => { e.preventDefault(); setShowPrivacy(true); }}
                      color="primary"
                      sx={{ cursor: 'pointer' }}
                    >
                      Privacy Policy
                    </Link>
                  </Typography>
                }
              />
            </TraceabilityTooltip>
            {errors.acceptTerms && (
              <Alert severity="error" sx={{ mt: 1 }}>
                {errors.acceptTerms}
              </Alert>
            )}
            
            <Divider />
            
            <Box sx={{ p: 2, bgcolor: 'primary.50', borderRadius: 1 }}>
              <Typography variant="h6" gutterBottom>
                🌍 Welcome to NEXUS Platform
              </Typography>
              <Typography variant="body2" color="text.secondary">
                <strong>Navigate, Evaluate, Execute, Unify Ideations Systematically</strong><br/>
                Join our community and start creating systematic solutions for any challenge!
              </Typography>
            </Box>
          </Box>
        );

      default:
        return null;
    }
  };

  if (registrationSuccess) {
    return (
      <Card sx={{ maxWidth: 500, mx: 'auto', mt: 4 }}>
        <CardContent sx={{ textAlign: 'center', p: 4 }}>
          <CheckCircle color="success" sx={{ fontSize: 64, mb: 2 }} />
          <Typography variant="h5" gutterBottom>
            Registration Successful!
          </Typography>
          <Typography variant="body1" color="text.secondary" paragraph>
            ✅ Account created successfully!<br/>
            📧 Verification email sent to <strong>{formData.email}</strong><br/>
            📬 Check your inbox and click the verification link to activate your account.
          </Typography>
          <Typography variant="body2" color="warning.main" sx={{ mt: 2, p: 2, bgcolor: 'warning.50', borderRadius: 1 }}>
            💡 <strong>Demo Note:</strong> Email verification is simulated. Check the backend console for the verification link.
          </Typography>
          <Button
            variant="outlined"
            onClick={onSwitchToLogin}
            sx={{ mt: 2 }}
          >
            Go to Login
          </Button>
        </CardContent>
      </Card>
    );
  }

  // Show Terms of Service
  if (showTerms) {
    return (
      <TermsOfService onBack={() => setShowTerms(false)} />
    );
  }

  // Show Privacy Policy
  if (showPrivacy) {
    return (
      <PrivacyPolicy onBack={() => setShowPrivacy(false)} />
    );
  }

  return (
    <Card sx={{ maxWidth: 600, mx: 'auto', mt: 4 }}>
      <CardContent sx={{ p: 4 }}>
        <TraceabilityTooltip traceabilityKey="user-registration-form">
          <Typography variant="h4" align="center" gutterBottom>
            Join NEXUS Platform
          </Typography>
        </TraceabilityTooltip>
        <Typography variant="body1" align="center" color="text.secondary" paragraph>
          Create your account and start building systematic solutions for any challenge
        </Typography>

        <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        {errors.submit && (
          <Alert severity="error" sx={{ mb: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Error />
              {errors.submit}
            </Box>
          </Alert>
        )}

        {renderStepContent(activeStep)}

        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
          <Button
            disabled={activeStep === 0}
            onClick={handleBack}
            variant="outlined"
          >
            Back
          </Button>
          
          {activeStep === steps.length - 1 ? (
            <Button
              variant="contained"
              onClick={handleSubmit}
              disabled={loading}
              startIcon={loading ? <CircularProgress size={20} /> : null}
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </Button>
          ) : (
            <Button
              variant="contained"
              onClick={handleNext}
            >
              Next
            </Button>
          )}
        </Box>

        <Divider sx={{ my: 3 }} />

        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="body2" color="text.secondary">
            Already have an account?{' '}
            <Link
              component="button"
              variant="body2"
              onClick={onSwitchToLogin}
              sx={{ cursor: 'pointer' }}
            >
              Sign in here
            </Link>
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
};

export default Registration;
