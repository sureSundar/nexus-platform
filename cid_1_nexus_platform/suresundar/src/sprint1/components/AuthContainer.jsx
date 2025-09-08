/**
 * NEXUS Platform - Authentication Container
 * Sprint 1: Complete Authentication System
 * 
 * The Most Extensible System for ANY Domain, ANY Idea, ANY Problem
 * Manages authentication flow between login and registration
 */

import React, { useState, useEffect } from 'react';
import { Box, Container, ThemeProvider, CssBaseline } from '@mui/material';
import { createTheme } from '@mui/material/styles';
import Login from './Login';
import Registration from './Registration';
import authService from '../services/AuthService';

// NEXUS Platform Theme
const nexusTheme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
      light: '#42a5f5',
      dark: '#1565c0',
    },
    secondary: {
      main: '#dc004e',
      light: '#ff5983',
      dark: '#9a0036',
    },
    background: {
      default: '#f5f5f5',
      paper: '#ffffff',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h4: {
      fontWeight: 600,
    },
    h6: {
      fontWeight: 500,
    },
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
          borderRadius: 12,
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          textTransform: 'none',
          fontWeight: 500,
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 8,
          },
        },
      },
    },
  },
});

const AuthContainer = ({ onAuthSuccess }) => {
  const [currentView, setCurrentView] = useState('login'); // 'login' or 'register'
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is already authenticated
    const checkAuth = async () => {
      try {
        const currentUser = await authService.getCurrentUser();
        if (currentUser) {
          setUser(currentUser);
          if (onAuthSuccess) {
            onAuthSuccess(currentUser);
          }
        }
      } catch (error) {
        console.log('No authenticated user');
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [onAuthSuccess]);

  const handleLoginSuccess = (userData) => {
    setUser(userData);
    if (onAuthSuccess) {
      onAuthSuccess(userData);
    }
  };

  const handleRegistrationSuccess = (result) => {
    // Switch to login view after successful registration
    setCurrentView('login');
  };

  const switchToLogin = () => {
    setCurrentView('login');
  };

  const switchToRegister = () => {
    setCurrentView('register');
  };

  if (loading) {
    return (
      <ThemeProvider theme={nexusTheme}>
        <CssBaseline />
        <Container maxWidth="sm">
          <Box
            sx={{
              minHeight: '100vh',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Box sx={{ textAlign: 'center' }}>
              <div>Loading...</div>
            </Box>
          </Box>
        </Container>
      </ThemeProvider>
    );
  }

  // If user is authenticated, don't show auth forms
  if (user) {
    return null;
  }

  return (
    <ThemeProvider theme={nexusTheme}>
      <CssBaseline />
      <Box
        sx={{
          minHeight: '100vh',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          py: 4,
        }}
      >
        <Container maxWidth="md">
          {currentView === 'login' ? (
            <Login
              onSuccess={handleLoginSuccess}
              onSwitchToRegister={switchToRegister}
            />
          ) : (
            <Registration
              onSuccess={handleRegistrationSuccess}
              onSwitchToLogin={switchToLogin}
            />
          )}
        </Container>
      </Box>
    </ThemeProvider>
  );
};

export default AuthContainer;
