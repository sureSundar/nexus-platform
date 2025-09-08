/**
 * Profile Management Service
 * Handles user profile operations including CRUD, preferences, and activity tracking
 */

import UserProfile from '../models/UserProfile.js';
import { AuthService } from './AuthService.js';

class ProfileService {
  constructor() {
    this.storageKey = 'nexus_user_profiles';
    this.sessionKey = 'nexus_user_sessions';
    this.profiles = this.loadProfiles();
    this.sessions = this.loadSessions();
  }

  // Storage operations
  loadProfiles() {
    try {
      const stored = localStorage.getItem(this.storageKey);
      return stored ? JSON.parse(stored) : {};
    } catch (error) {
      console.error('Error loading profiles:', error);
      return {};
    }
  }

  saveProfiles() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.profiles));
    } catch (error) {
      console.error('Error saving profiles:', error);
    }
  }

  loadSessions() {
    try {
      const stored = localStorage.getItem(this.sessionKey);
      return stored ? JSON.parse(stored) : {};
    } catch (error) {
      console.error('Error loading sessions:', error);
      return {};
    }
  }

  saveSessions() {
    try {
      localStorage.setItem(this.sessionKey, JSON.stringify(this.sessions));
    } catch (error) {
      console.error('Error saving sessions:', error);
    }
  }

  // Profile CRUD operations
  async createProfile(userId, initialData = {}) {
    try {
      if (this.profiles[userId]) {
        throw new Error('Profile already exists for this user');
      }

      const profileData = {
        userId,
        ...initialData,
        metadata: {
          ...initialData.metadata,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          version: 1
        }
      };

      const profile = new UserProfile(profileData);
      this.profiles[userId] = profile.data;
      this.saveProfiles();

      console.log('✅ Profile created for user:', userId);
      return profile;
    } catch (error) {
      console.error('Error creating profile:', error);
      throw error;
    }
  }

  async getProfile(userId) {
    try {
      if (!this.profiles[userId]) {
        // Auto-create profile if it doesn't exist
        return await this.createProfile(userId);
      }

      return new UserProfile(this.profiles[userId]);
    } catch (error) {
      console.error('Error getting profile:', error);
      throw error;
    }
  }

  async updateProfile(userId, updates) {
    try {
      const profile = await this.getProfile(userId);
      
      // Validate updates
      if (updates.personalInfo?.email && !profile.validateEmail(updates.personalInfo.email)) {
        throw new Error('Invalid email format');
      }

      // Update profile data
      if (updates.personalInfo) {
        profile.updatePersonalInfo(updates.personalInfo);
      }

      if (updates.preferences) {
        profile.updatePreferences(updates.preferences);
      }

      if (updates.profilePicture) {
        profile.updateProfilePicture(updates.profilePicture);
      }

      // Save updated profile
      this.profiles[userId] = profile.data;
      this.saveProfiles();

      console.log('✅ Profile updated for user:', userId);
      return profile;
    } catch (error) {
      console.error('Error updating profile:', error);
      throw error;
    }
  }

  async deleteProfile(userId) {
    try {
      if (!this.profiles[userId]) {
        throw new Error('Profile not found');
      }

      // Export data before deletion (GDPR compliance)
      const profile = new UserProfile(this.profiles[userId]);
      const exportData = profile.exportData();

      // Delete profile
      delete this.profiles[userId];
      this.saveProfiles();

      // Also delete sessions
      if (this.sessions[userId]) {
        delete this.sessions[userId];
        this.saveSessions();
      }

      console.log('✅ Profile deleted for user:', userId);
      return exportData;
    } catch (error) {
      console.error('Error deleting profile:', error);
      throw error;
    }
  }

  // Profile picture operations
  async uploadProfilePicture(userId, file) {
    try {
      const profile = await this.getProfile(userId);
      
      // Validate file
      const validation = profile.validateProfilePicture(file);
      if (!validation.isValid) {
        throw new Error(validation.errors.join(', '));
      }

      // In a real implementation, this would upload to a file server
      // For now, we'll create a data URL
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = async (e) => {
          try {
            const dataUrl = e.target.result;
            
            // Create a canvas to resize the image
            const img = new Image();
            img.onload = async () => {
              const canvas = document.createElement('canvas');
              const ctx = canvas.getContext('2d');
              
              // Resize to 200x200
              canvas.width = 200;
              canvas.height = 200;
              ctx.drawImage(img, 0, 0, 200, 200);
              
              const resizedDataUrl = canvas.toDataURL('image/jpeg', 0.8);
              
              // Update profile
              const pictureData = {
                url: resizedDataUrl,
                filename: file.name,
                uploadedAt: new Date().toISOString(),
                size: file.size
              };

              await this.updateProfile(userId, { profilePicture: pictureData });
              resolve(pictureData);
            };
            img.src = dataUrl;
          } catch (error) {
            reject(error);
          }
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
    } catch (error) {
      console.error('Error uploading profile picture:', error);
      throw error;
    }
  }

  // Password management
  async changePassword(userId, currentPassword, newPassword) {
    try {
      // Validate current password
      const isValid = await AuthService.validatePassword(userId, currentPassword);
      if (!isValid) {
        throw new Error('Current password is incorrect');
      }

      // Validate new password strength
      if (newPassword.length < 8) {
        throw new Error('Password must be at least 8 characters long');
      }

      // Update password in AuthService
      await AuthService.updatePassword(userId, newPassword);

      // Record password change in activity
      await this.recordActivity(userId, {
        type: 'password_change',
        timestamp: new Date().toISOString(),
        details: 'Password changed successfully'
      });

      console.log('✅ Password changed for user:', userId);
      return true;
    } catch (error) {
      console.error('Error changing password:', error);
      throw error;
    }
  }

  // Session management
  async recordLoginSession(userId, sessionData) {
    try {
      const profile = await this.getProfile(userId);
      
      const sessionInfo = {
        sessionId: this.generateSessionId(),
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent,
        ipAddress: 'localhost', // In production, get from server
        ...sessionData
      };

      profile.recordLoginSession(sessionInfo);
      
      // Also store in sessions for quick lookup
      if (!this.sessions[userId]) {
        this.sessions[userId] = [];
      }
      this.sessions[userId].unshift(sessionInfo);
      
      // Keep only last 50 sessions
      this.sessions[userId] = this.sessions[userId].slice(0, 50);

      // Update profile
      this.profiles[userId] = profile.data;
      this.saveProfiles();
      this.saveSessions();

      console.log('✅ Login session recorded for user:', userId);
      return sessionInfo;
    } catch (error) {
      console.error('Error recording login session:', error);
      throw error;
    }
  }

  async getLoginSessions(userId) {
    try {
      return this.sessions[userId] || [];
    } catch (error) {
      console.error('Error getting login sessions:', error);
      return [];
    }
  }

  // Activity tracking
  async recordActivity(userId, activity) {
    try {
      const profile = await this.getProfile(userId);
      
      // Update activity counters
      switch (activity.type) {
        case 'challenge_created':
          profile.data.activityHistory.challengesCreated += 1;
          break;
        case 'challenge_completed':
          profile.data.activityHistory.challengesCompleted += 1;
          break;
        case 'gate_approved':
          profile.data.activityHistory.gatesApproved += 1;
          break;
      }

      profile.data.activityHistory.lastActive = new Date().toISOString();
      
      // Update profile
      this.profiles[userId] = profile.data;
      this.saveProfiles();

      console.log('✅ Activity recorded for user:', userId, activity.type);
      return activity;
    } catch (error) {
      console.error('Error recording activity:', error);
      throw error;
    }
  }

  // Privacy and visibility
  async getPublicProfile(userId, requesterId) {
    try {
      const profile = await this.getProfile(userId);
      
      // Check if requester has permission to view
      const privacy = profile.getPrivacySettings();
      
      if (privacy.profileVisibility === 'private' && requesterId !== userId) {
        return null;
      }

      if (privacy.profileVisibility === 'team' && !this.areTeammates(userId, requesterId)) {
        return profile.sanitizeForPublic();
      }

      return profile.sanitizeForPublic();
    } catch (error) {
      console.error('Error getting public profile:', error);
      return null;
    }
  }

  areTeammates(userId1, userId2) {
    // In production, check if users are in same teams/challenges
    return true; // Simplified for now
  }

  // Preferences management
  async updateNotificationPreferences(userId, preferences) {
    try {
      return await this.updateProfile(userId, { 
        preferences: { notifications: preferences } 
      });
    } catch (error) {
      console.error('Error updating notification preferences:', error);
      throw error;
    }
  }

  async updatePrivacySettings(userId, privacySettings) {
    try {
      return await this.updateProfile(userId, { 
        preferences: { privacy: privacySettings } 
      });
    } catch (error) {
      console.error('Error updating privacy settings:', error);
      throw error;
    }
  }

  async updateUIPreferences(userId, uiPreferences) {
    try {
      return await this.updateProfile(userId, { 
        preferences: { ui: uiPreferences } 
      });
    } catch (error) {
      console.error('Error updating UI preferences:', error);
      throw error;
    }
  }

  // Data export (GDPR compliance)
  async exportUserData(userId) {
    try {
      const profile = await this.getProfile(userId);
      const sessions = await this.getLoginSessions(userId);
      
      return {
        profile: profile.exportData(),
        sessions: sessions,
        exportedAt: new Date().toISOString(),
        exportVersion: '1.0'
      };
    } catch (error) {
      console.error('Error exporting user data:', error);
      throw error;
    }
  }

  // Search and discovery
  async searchProfiles(query, requesterId) {
    try {
      const results = [];
      
      for (const [userId, profileData] of Object.entries(this.profiles)) {
        const profile = new UserProfile(profileData);
        const publicProfile = await this.getPublicProfile(userId, requesterId);
        
        if (publicProfile) {
          const displayName = profile.getDisplayName().toLowerCase();
          const expertiseAreas = (profileData.personalInfo.expertiseAreas || []).join(' ').toLowerCase();
          
          if (displayName.includes(query.toLowerCase()) || 
              expertiseAreas.includes(query.toLowerCase())) {
            results.push({
              userId,
              ...publicProfile
            });
          }
        }
      }
      
      return results;
    } catch (error) {
      console.error('Error searching profiles:', error);
      return [];
    }
  }

  // Utility methods
  generateSessionId() {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Statistics
  async getProfileStats() {
    try {
      const totalProfiles = Object.keys(this.profiles).length;
      const activeProfiles = Object.values(this.profiles).filter(
        profile => {
          const lastActive = new Date(profile.activityHistory?.lastActive || 0);
          const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
          return lastActive > weekAgo;
        }
      ).length;

      return {
        total: totalProfiles,
        active: activeProfiles,
        inactiveRate: ((totalProfiles - activeProfiles) / totalProfiles * 100).toFixed(1)
      };
    } catch (error) {
      console.error('Error getting profile stats:', error);
      return { total: 0, active: 0, inactiveRate: 0 };
    }
  }
}

// Create singleton instance
export const profileService = new ProfileService();
export default profileService;