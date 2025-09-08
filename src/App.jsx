/**
 * NEXUS Platform - Main App Component
 * Universal XSD-to-React Dynamic Form Generation Demo
 */

import React, { useState, useEffect } from 'react';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import AuthContainer from './sprint1/components/AuthContainer';
import NexusIDE from './components/NexusIDE';

// Import Claude Code setup utilities (development only)
if (process.env.NODE_ENV === 'development') {
  import('./utils/claudeCodeSetup.js').then(module => {
    // Claude Code setup functions are now available globally as window.claudeCodeSetup
    console.log('🔧 Claude Code setup utilities loaded');
  }).catch(error => {
    console.warn('Failed to load Claude Code setup utilities:', error);
  });
}

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#0e639c',
    },
    secondary: {
      main: '#dc004e',
    },
    background: {
      default: '#1e1e1e',
      paper: '#252526',
    },
  },
});

function App() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check for existing session on app load
  useEffect(() => {
    const checkExistingSession = () => {
      try {
        const storedToken = localStorage.getItem('nexus_token');
        const storedUser = localStorage.getItem('nexus_user');
        
        if (storedToken && storedUser) {
          const userData = JSON.parse(storedUser);
          console.log('🔄 Restoring session for:', userData.username);
          setUser(userData);
        }
      } catch (error) {
        console.error('❌ Error restoring session:', error);
        // Clear corrupted data
        localStorage.removeItem('nexus_token');
        localStorage.removeItem('nexus_user');
      } finally {
        setIsLoading(false);
      }
    };

    checkExistingSession();
  }, []);

  const handleAuthSuccess = (userData) => {
    setUser(userData);
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('nexus_token');
    localStorage.removeItem('nexus_user');
  };

  // Show loading while checking session
  if (isLoading) {
    return (
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          height: '100vh',
          backgroundColor: '#1e1e1e',
          color: 'white'
        }}>
          <div>
            <h2>🚀 NEXUS Platform</h2>
            <p>Loading session...</p>
          </div>
        </div>
      </ThemeProvider>
    );
  }

  // Show authentication if no user
  if (!user) {
    return (
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <AuthContainer onAuthSuccess={handleAuthSuccess} />
      </ThemeProvider>
    );
  }

  // Show NEXUS IDE for authenticated users
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <NexusIDE user={user} onLogout={handleLogout} />
    </ThemeProvider>
  );
}

export default App;
