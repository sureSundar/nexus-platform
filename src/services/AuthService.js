/**
 * NEXUS Platform - React Authentication Service
 * Sprint 1: User Registration & Authentication
 * Sprint 2: Integrated with Profile Management
 * 
 * Connects React frontend to Python FastAPI backend
 * The Most Extensible System for ANY Domain, ANY Idea, ANY Problem
 */

import profileService from './ProfileService.js';

const API_BASE_URL = 'http://localhost:8000/api';

class AuthService {
  constructor() {
    this.token = localStorage.getItem('nexus_token');
    this.user = JSON.parse(localStorage.getItem('nexus_user') || 'null');
  }

  /**
   * US-001: User Registration
   */
  async register(userData) {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: userData.email,
          username: userData.username,
          password: userData.password,
          accept_terms: userData.acceptTerms
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Registration failed');
      }

      return {
        success: true,
        message: data.message,
        requiresVerification: true
      };
    } catch (error) {
      console.error('❌ Registration service error:', error);
      
      // Handle different error types
      if (error.message.includes('fetch')) {
        throw new Error('Unable to connect to server. Please check your connection.');
      }
      
      // Handle validation errors
      if (error.message.includes('validation')) {
        throw new Error('Please check your input and try again.');
      }
      
      throw new Error(error.message || 'Registration failed. Please try again.');
    }
  }

  /**
   * Email Verification
   */
  async verifyEmail(token) {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/verify-email?token=${token}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Email verification failed');
      }

      return {
        success: true,
        message: data.message
      };
    } catch (error) {
      throw new Error(error.message || 'Email verification failed');
    }
  }

  /**
   * US-002: User Authentication
   */
  async login(credentials) {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          identifier: credentials.identifier,
          password: credentials.password,
          two_factor_code: credentials.twoFactorCode,
          remember_me: credentials.rememberMe || false
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Login failed');
      }

      // Handle 2FA requirement
      if (data.requires_two_factor) {
        return {
          success: false,
          requiresTwoFactor: true,
          message: data.message
        };
      }

      // Store authentication data
      if (data.token) {
        this.token = data.token;
        this.user = data.user;
        
        // Store token and user data
        localStorage.setItem('nexus_token', data.token);
        localStorage.setItem('nexus_user', JSON.stringify(data.user));
        
        // Handle remember me functionality
        if (credentials.rememberMe) {
          localStorage.setItem('nexus_remember_me', 'true');
          console.log('✅ Remember me enabled - session will persist for 30 days');
        } else {
          localStorage.removeItem('nexus_remember_me');
          console.log('ℹ️ Session will expire in 24 hours');
        }
        
        // Sprint 2: Initialize/update user profile
        try {
          const profile = await profileService.getProfile(data.user.id || data.user.username);
          if (!profile.data.personalInfo.firstName) {
            // Set initial profile data from auth user
            await profileService.updateProfile(data.user.id || data.user.username, {
              personalInfo: {
                displayName: data.user.username,
                email: data.user.email || ''
              }
            });
          }
          
          // Record login session
          await profileService.recordLoginSession(data.user.id || data.user.username, {
            loginMethod: credentials.identifier.includes('@') ? 'email' : 'username'
          });
          
          console.log('✅ User profile initialized/updated');
        } catch (profileError) {
          console.warn('⚠️ Profile initialization failed:', profileError);
        }
        
        console.log('💾 Authentication data stored successfully');
      }

      return {
        success: true,
        user: data.user,
        token: data.token,
        message: data.message
      };
    } catch (error) {
      console.error('❌ Login service error:', error);
      
      // Handle different error types
      if (error.message.includes('fetch')) {
        throw new Error('Unable to connect to server. Please check your connection.');
      }
      
      throw new Error(error.message || 'Login failed. Please try again.');
    }
  }

  /**
   * Logout
   */
  logout() {
    console.log('🚪 Logging out user:', this.user?.username);
    
    this.token = null;
    this.user = null;
    
    // Clear all stored authentication data
    localStorage.removeItem('nexus_token');
    localStorage.removeItem('nexus_user');
    localStorage.removeItem('nexus_remember_me');
    
    console.log('🧹 Authentication data cleared');
    
    // Force page reload to reset app state
    window.location.reload();
  }

  /**
   * Get current user
   */
  async getCurrentUser() {
    if (!this.token) {
      return null;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/auth/me`, {
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json',
        }
      });

      if (!response.ok) {
        if (response.status === 401) {
          this.logout();
          return null;
        }
        throw new Error('Failed to get user info');
      }

      const user = await response.json();
      this.user = user;
      localStorage.setItem('nexus_user', JSON.stringify(user));
      
      return user;
    } catch (error) {
      console.error('Get current user error:', error);
      return null;
    }
  }

  /**
   * Setup Two-Factor Authentication
   */
  async setupTwoFactor() {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/setup-2fa`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json',
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Two-factor setup failed');
      }

      return {
        secret: data.secret,
        qrCode: data.qr_code,
        manualEntryKey: data.manual_entry_key
      };
    } catch (error) {
      throw new Error(error.message || 'Two-factor setup failed');
    }
  }

  /**
   * Enable Two-Factor Authentication
   */
  async enableTwoFactor(verificationCode) {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/enable-2fa`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          verification_code: verificationCode
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Two-factor enable failed');
      }

      return {
        success: true,
        message: data.message
      };
    } catch (error) {
      throw new Error(error.message || 'Two-factor enable failed');
    }
  }

  /**
   * Request Password Reset
   */
  async requestPasswordReset(email) {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/request-password-reset`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Password reset request failed');
      }

      return {
        success: true,
        message: data.message
      };
    } catch (error) {
      throw new Error(error.message || 'Password reset request failed');
    }
  }

  /**
   * Reset Password
   */
  async resetPassword(token, newPassword) {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/reset-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          token,
          new_password: newPassword
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Password reset failed');
      }

      return {
        success: true,
        message: data.message
      };
    } catch (error) {
      throw new Error(error.message || 'Password reset failed');
    }
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated() {
    return !!this.token && !!this.user;
  }

  /**
   * Get authentication token
   */
  getToken() {
    return this.token;
  }

  /**
   * Get current user data
   */
  getUser() {
    return this.user;
  }

  /**
   * Check if user has specific role
   */
  hasRole(role) {
    return this.user && this.user.roles && this.user.roles.includes(role);
  }

  /**
   * Check if user has specific permission
   */
  hasPermission(permission) {
    return this.user && this.user.permissions && this.user.permissions.includes(permission);
  }

  /**
   * Validate password for user
   */
  async validatePassword(userId, password) {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/validate-password`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: userId,
          password: password
        })
      });

      const data = await response.json();
      return response.ok && data.valid;
    } catch (error) {
      console.error('Password validation error:', error);
      return false;
    }
  }

  /**
   * Update password for user
   */
  async updatePassword(userId, newPassword) {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/update-password`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: userId,
          new_password: newPassword
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Password update failed');
      }

      return data;
    } catch (error) {
      throw new Error(error.message || 'Password update failed');
    }
  }

  /**
   * Get current user profile (Sprint 2 integration)
   */
  async getUserProfile() {
    if (!this.user) return null;
    
    try {
      return await profileService.getProfile(this.user.id || this.user.username);
    } catch (error) {
      console.error('Error getting user profile:', error);
      return null;
    }
  }

  /**
   * Update current user profile (Sprint 2 integration)
   */
  async updateUserProfile(updates) {
    if (!this.user) throw new Error('No authenticated user');
    
    try {
      return await profileService.updateProfile(this.user.id || this.user.username, updates);
    } catch (error) {
      console.error('Error updating user profile:', error);
      throw error;
    }
  }

  /**
   * Get user notification preferences (Sprint 2 integration)
   */
  async getNotificationPreferences() {
    const profile = await this.getUserProfile();
    return profile?.getNotificationPreferences() || {
      email: { enabled: true, frequency: 'daily' },
      inApp: { enabled: true }
    };
  }

  /**
   * Universal API request helper with authentication
   */
  async apiRequest(endpoint, options = {}) {
    const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`;
    
    const defaultOptions = {
      headers: {
        'Content-Type': 'application/json',
        ...(this.token && { 'Authorization': `Bearer ${this.token}` })
      }
    };

    const mergedOptions = {
      ...defaultOptions,
      ...options,
      headers: {
        ...defaultOptions.headers,
        ...options.headers
      }
    };

    try {
      const response = await fetch(url, mergedOptions);
      
      // Handle authentication errors
      if (response.status === 401) {
        this.logout();
        throw new Error('Authentication required');
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || data.message || 'Request failed');
      }

      return data;
    } catch (error) {
      throw error;
    }
  }
}

// Create singleton instance
const authService = new AuthService();

// Export both named and default
export { AuthService };
export default authService;