/**
 * NEXUS Platform - User Service
 * Fetches real platform users for stakeholder management
 */

import authService from '../sprint1/services/AuthService.js';

class UserService {
  /**
   * Get all platform users
   */
  async getAllUsers() {
    try {
      const users = await authService.apiRequest('/users');
      return users.map(user => ({
        id: user.id,
        name: user.username || `${user.email.split('@')[0]}`,
        email: user.email,
        role: this.mapUserRole(user.roles || []),
        department: this.getDepartmentFromEmail(user.email),
        expertise: this.getExpertiseFromProfile(user),
        contactMethod: 'email',
        avatar: user.avatar_url || null,
        status: user.is_active ? 'active' : 'offline',
        lastSeen: user.last_login || user.created_at
      }));
    } catch (error) {
      console.warn('Failed to fetch real users, using fallback data:', error);
      return this.getFallbackUsers();
    }
  }

  /**
   * Get users for a specific challenge
   */
  async getUsersForChallenge(challengeId) {
    try {
      const users = await authService.apiRequest(`/challenges/${challengeId}/users`);
      return this.formatUsers(users);
    } catch (error) {
      console.warn('Failed to fetch challenge users, falling back to all users');
      return this.getAllUsers();
    }
  }

  /**
   * Map backend user roles to stakeholder roles
   */
  mapUserRole(backendRoles) {
    if (backendRoles.includes('admin')) return 'admin';
    if (backendRoles.includes('reviewer')) return 'reviewer';
    if (backendRoles.includes('approver')) return 'approver';
    if (backendRoles.includes('expert')) return 'expert';
    return 'stakeholder';
  }

  /**
   * Extract department from email domain
   */
  getDepartmentFromEmail(email) {
    if (!email) return 'Unknown';
    
    if (email.includes('eng') || email.includes('dev')) return 'Engineering';
    if (email.includes('product') || email.includes('pm')) return 'Product Management';
    if (email.includes('design') || email.includes('ux')) return 'Design';
    if (email.includes('research') || email.includes('sci')) return 'Research';
    if (email.includes('qa') || email.includes('test')) return 'Quality Assurance';
    
    return 'General';
  }

  /**
   * Extract expertise from user profile
   */
  getExpertiseFromProfile(user) {
    const expertise = [];
    
    if (user.skills) {
      expertise.push(...user.skills);
    }
    
    // Infer from email/username
    const identifier = (user.email + ' ' + (user.username || '')).toLowerCase();
    
    if (identifier.includes('architect')) expertise.push('System Architecture');
    if (identifier.includes('security') || identifier.includes('sec')) expertise.push('Security');
    if (identifier.includes('ui') || identifier.includes('ux')) expertise.push('User Experience');
    if (identifier.includes('data') || identifier.includes('analytics')) expertise.push('Data Science');
    if (identifier.includes('ai') || identifier.includes('ml')) expertise.push('AI/ML');
    if (identifier.includes('backend') || identifier.includes('api')) expertise.push('Backend Development');
    if (identifier.includes('frontend') || identifier.includes('react')) expertise.push('Frontend Development');
    
    return expertise.length > 0 ? expertise : ['General'];
  }

  /**
   * Format users from API response
   */
  formatUsers(users) {
    return users.map(user => ({
      id: user.id,
      name: user.username || user.email.split('@')[0],
      email: user.email,
      role: this.mapUserRole(user.roles || []),
      department: this.getDepartmentFromEmail(user.email),
      expertise: this.getExpertiseFromProfile(user),
      contactMethod: 'email',
      avatar: user.avatar_url || null,
      status: user.is_active ? 'active' : 'offline',
      lastSeen: user.last_login || user.created_at
    }));
  }

  /**
   * Fallback users when API is not available
   */
  getFallbackUsers() {
    return [
      {
        id: 'user_suresundar',
        name: 'suresundar',
        email: 'suresundar@nexusplatform.com',
        role: 'admin',
        department: 'Engineering',
        expertise: ['System Architecture', 'Platform Development', 'ETVX Methodology'],
        contactMethod: 'email',
        avatar: null,
        status: 'active',
        lastSeen: new Date().toISOString()
      },
      {
        id: 'user_tech_lead',
        name: 'Technical Lead',
        email: 'tech.lead@nexusplatform.com',
        role: 'reviewer',
        department: 'Engineering',
        expertise: ['Code Review', 'Technical Architecture', 'Mentoring'],
        contactMethod: 'slack',
        avatar: null,
        status: 'active',
        lastSeen: new Date(Date.now() - 60 * 60 * 1000).toISOString()
      },
      {
        id: 'user_product_manager',
        name: 'Product Manager',
        email: 'pm@nexusplatform.com',
        role: 'approver',
        department: 'Product Management',
        expertise: ['Requirements', 'User Stories', 'Business Analysis'],
        contactMethod: 'teams',
        avatar: null,
        status: 'active',
        lastSeen: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 'user_domain_expert',
        name: 'Domain Expert',
        email: 'expert@nexusplatform.com',
        role: 'expert',
        department: 'Research',
        expertise: ['Domain Knowledge', 'Best Practices', 'Standards Compliance'],
        contactMethod: 'email',
        avatar: null,
        status: 'busy',
        lastSeen: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
      }
    ];
  }

  /**
   * Add user to platform (if user has permission)
   */
  async addUser(userData) {
    try {
      const newUser = await authService.apiRequest('/users', {
        method: 'POST',
        body: JSON.stringify(userData)
      });
      return this.formatUsers([newUser])[0];
    } catch (error) {
      throw new Error(`Failed to add user: ${error.message}`);
    }
  }

  /**
   * Get current user's role and permissions
   */
  getCurrentUserInfo() {
    const currentUser = authService.getUser();
    if (!currentUser) return null;

    return {
      id: currentUser.id,
      name: currentUser.username || currentUser.email.split('@')[0],
      email: currentUser.email,
      role: this.mapUserRole(currentUser.roles || []),
      canManageStakeholders: currentUser.roles?.includes('admin') || currentUser.roles?.includes('manager')
    };
  }
}

// Create singleton instance
const userService = new UserService();

export default userService;