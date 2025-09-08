/**
 * User Profile Data Model
 * Defines the structure for user profiles and preferences
 */

export const UserProfileSchema = {
  userId: { type: 'string', required: true },
  personalInfo: {
    firstName: { type: 'string', maxLength: 50 },
    lastName: { type: 'string', maxLength: 50 },
    displayName: { type: 'string', maxLength: 100 },
    bio: { type: 'string', maxLength: 500 },
    expertiseAreas: { type: 'array', items: 'string', maxItems: 10 },
    contactInfo: {
      email: { type: 'string', format: 'email' },
      phone: { type: 'string', pattern: '^[+]?[0-9\\s\\-()]+$' },
      website: { type: 'string', format: 'uri' },
      linkedin: { type: 'string' },
      github: { type: 'string' }
    }
  },
  profilePicture: {
    url: { type: 'string', format: 'uri' },
    filename: { type: 'string' },
    uploadedAt: { type: 'string', format: 'date-time' },
    size: { type: 'number', maximum: 5242880 } // 5MB max
  },
  preferences: {
    notifications: {
      email: {
        enabled: { type: 'boolean', default: true },
        frequency: { type: 'string', enum: ['immediate', 'daily', 'weekly'], default: 'daily' },
        types: {
          challengeUpdates: { type: 'boolean', default: true },
          teamInvitations: { type: 'boolean', default: true },
          gateApprovals: { type: 'boolean', default: true },
          systemAnnouncements: { type: 'boolean', default: true }
        }
      },
      inApp: {
        enabled: { type: 'boolean', default: true },
        types: {
          realTimeUpdates: { type: 'boolean', default: true },
          achievements: { type: 'boolean', default: true },
          mentions: { type: 'boolean', default: true }
        }
      }
    },
    privacy: {
      profileVisibility: { type: 'string', enum: ['public', 'team', 'private'], default: 'public' },
      contactPermissions: { type: 'string', enum: ['anyone', 'team', 'nobody'], default: 'team' },
      activityTracking: { type: 'boolean', default: true },
      dataSharing: { type: 'boolean', default: false }
    },
    ui: {
      theme: { type: 'string', enum: ['light', 'dark', 'auto'], default: 'auto' },
      language: { type: 'string', default: 'en' },
      timezone: { type: 'string', default: 'UTC' },
      dateFormat: { type: 'string', enum: ['MM/DD/YYYY', 'DD/MM/YYYY', 'YYYY-MM-DD'], default: 'MM/DD/YYYY' }
    }
  },
  activityHistory: {
    loginSessions: { type: 'array', items: 'object' },
    lastActive: { type: 'string', format: 'date-time' },
    challengesCreated: { type: 'number', default: 0 },
    challengesCompleted: { type: 'number', default: 0 },
    gatesApproved: { type: 'number', default: 0 }
  },
  metadata: {
    createdAt: { type: 'string', format: 'date-time' },
    updatedAt: { type: 'string', format: 'date-time' },
    version: { type: 'number', default: 1 }
  }
};

export const defaultUserProfile = {
  personalInfo: {
    firstName: '',
    lastName: '',
    displayName: '',
    bio: '',
    expertiseAreas: [],
    contactInfo: {
      email: '',
      phone: '',
      website: '',
      linkedin: '',
      github: ''
    }
  },
  profilePicture: {
    url: '/avatars/default-avatar.png',
    filename: 'default-avatar.png',
    uploadedAt: new Date().toISOString(),
    size: 0
  },
  preferences: {
    notifications: {
      email: {
        enabled: true,
        frequency: 'daily',
        types: {
          challengeUpdates: true,
          teamInvitations: true,
          gateApprovals: true,
          systemAnnouncements: true
        }
      },
      inApp: {
        enabled: true,
        types: {
          realTimeUpdates: true,
          achievements: true,
          mentions: true
        }
      }
    },
    privacy: {
      profileVisibility: 'public',
      contactPermissions: 'team',
      activityTracking: true,
      dataSharing: false
    },
    ui: {
      theme: 'auto',
      language: 'en',
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
      dateFormat: 'MM/DD/YYYY'
    }
  },
  activityHistory: {
    loginSessions: [],
    lastActive: new Date().toISOString(),
    challengesCreated: 0,
    challengesCompleted: 0,
    gatesApproved: 0
  },
  metadata: {
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    version: 1
  }
};

export class UserProfile {
  constructor(data = {}) {
    this.data = { ...defaultUserProfile, ...data };
  }

  // Validation methods
  validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  validateProfilePicture(file) {
    const maxSize = 5 * 1024 * 1024; // 5MB
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
    
    return {
      isValid: file.size <= maxSize && allowedTypes.includes(file.type),
      errors: [
        ...(file.size > maxSize ? ['File size must be less than 5MB'] : []),
        ...(!allowedTypes.includes(file.type) ? ['Only JPG and PNG files are allowed'] : [])
      ]
    };
  }

  // Data access methods
  getDisplayName() {
    const { firstName, lastName, displayName } = this.data.personalInfo;
    return displayName || `${firstName} ${lastName}`.trim() || 'Anonymous User';
  }

  getProfilePictureUrl() {
    return this.data.profilePicture.url || '/avatars/default-avatar.png';
  }

  getNotificationPreferences() {
    return this.data.preferences.notifications;
  }

  getPrivacySettings() {
    return this.data.preferences.privacy;
  }

  // Update methods
  updatePersonalInfo(updates) {
    this.data.personalInfo = { ...this.data.personalInfo, ...updates };
    this.data.metadata.updatedAt = new Date().toISOString();
    this.data.metadata.version += 1;
  }

  updateProfilePicture(pictureData) {
    this.data.profilePicture = { ...this.data.profilePicture, ...pictureData };
    this.data.metadata.updatedAt = new Date().toISOString();
  }

  updatePreferences(updates) {
    this.data.preferences = { ...this.data.preferences, ...updates };
    this.data.metadata.updatedAt = new Date().toISOString();
  }

  recordLoginSession(sessionData) {
    this.data.activityHistory.loginSessions.unshift({
      ...sessionData,
      timestamp: new Date().toISOString()
    });
    
    // Keep only last 50 sessions
    this.data.activityHistory.loginSessions = this.data.activityHistory.loginSessions.slice(0, 50);
    this.data.activityHistory.lastActive = new Date().toISOString();
  }

  // Export methods
  exportData() {
    return {
      ...this.data,
      exportedAt: new Date().toISOString(),
      exportVersion: '1.0'
    };
  }

  sanitizeForPublic() {
    const { privacy } = this.data.preferences;
    
    if (privacy.profileVisibility === 'private') {
      return {
        displayName: this.getDisplayName(),
        profilePicture: { url: this.getProfilePictureUrl() }
      };
    }
    
    if (privacy.profileVisibility === 'team') {
      return {
        ...this.data.personalInfo,
        profilePicture: this.data.profilePicture,
        metadata: {
          createdAt: this.data.metadata.createdAt
        }
      };
    }
    
    // Public visibility
    return {
      personalInfo: this.data.personalInfo,
      profilePicture: this.data.profilePicture,
      activityHistory: {
        challengesCreated: this.data.activityHistory.challengesCreated,
        challengesCompleted: this.data.activityHistory.challengesCompleted,
        gatesApproved: this.data.activityHistory.gatesApproved
      },
      metadata: {
        createdAt: this.data.metadata.createdAt
      }
    };
  }
}

export default UserProfile;