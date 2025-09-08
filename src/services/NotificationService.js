/**
 * NEXUS Platform - Notification Service
 * Sprint 2: User Profile Integration
 * 
 * Handles in-app notifications based on user preferences
 */

import authService from './AuthService.js';

class NotificationService {
  constructor() {
    this.notifications = [];
    this.listeners = [];
    this.maxNotifications = 50;
  }

  /**
   * Add a new notification
   */
  async addNotification(notification) {
    try {
      // Check user notification preferences
      const preferences = await authService.getNotificationPreferences();
      
      if (!preferences.inApp.enabled) {
        console.log('📵 In-app notifications disabled for user');
        return null;
      }

      const newNotification = {
        id: this.generateId(),
        timestamp: new Date().toISOString(),
        read: false,
        ...notification
      };

      this.notifications.unshift(newNotification);
      
      // Keep only recent notifications
      if (this.notifications.length > this.maxNotifications) {
        this.notifications = this.notifications.slice(0, this.maxNotifications);
      }

      // Persist to localStorage
      this.saveNotifications();

      // Notify listeners
      this.notifyListeners('notification_added', newNotification);

      console.log('📢 Notification added:', newNotification.title);
      return newNotification;
    } catch (error) {
      console.error('Error adding notification:', error);
      return null;
    }
  }

  /**
   * Mark notification as read
   */
  markAsRead(notificationId) {
    const notification = this.notifications.find(n => n.id === notificationId);
    if (notification) {
      notification.read = true;
      this.saveNotifications();
      this.notifyListeners('notification_read', notification);
    }
  }

  /**
   * Mark all notifications as read
   */
  markAllAsRead() {
    this.notifications.forEach(n => n.read = true);
    this.saveNotifications();
    this.notifyListeners('all_notifications_read');
  }

  /**
   * Get all notifications
   */
  getNotifications() {
    return this.notifications;
  }

  /**
   * Get unread notifications count
   */
  getUnreadCount() {
    return this.notifications.filter(n => !n.read).length;
  }

  /**
   * Clear old notifications
   */
  clearOldNotifications(daysOld = 7) {
    const cutoffDate = new Date(Date.now() - daysOld * 24 * 60 * 60 * 1000);
    const before = this.notifications.length;
    
    this.notifications = this.notifications.filter(n => 
      new Date(n.timestamp) > cutoffDate
    );
    
    if (this.notifications.length !== before) {
      this.saveNotifications();
      this.notifyListeners('notifications_cleared');
    }
  }

  /**
   * Challenge-specific notifications
   */
  async notifyGateCompleted(challengeName, gateName) {
    return await this.addNotification({
      type: 'gate_completed',
      title: 'Gate Completed',
      message: `Gate "${gateName}" completed in challenge "${challengeName}"`,
      icon: 'success',
      category: 'challenge'
    });
  }

  async notifyGateApprovalRequired(challengeName, gateName, approverRole) {
    return await this.addNotification({
      type: 'approval_required',
      title: 'Approval Required',
      message: `Gate "${gateName}" in "${challengeName}" requires ${approverRole} approval`,
      icon: 'warning',
      category: 'approval',
      actions: [
        { label: 'Review', action: 'open_challenge' }
      ]
    });
  }

  async notifyNewChallengeAssigned(challengeName, assignedBy) {
    return await this.addNotification({
      type: 'challenge_assigned',
      title: 'New Challenge Assigned',
      message: `You've been assigned to "${challengeName}" by ${assignedBy}`,
      icon: 'info',
      category: 'assignment'
    });
  }

  async notifySystemUpdate(title, message) {
    return await this.addNotification({
      type: 'system_update',
      title,
      message,
      icon: 'info',
      category: 'system'
    });
  }

  /**
   * Add listener for notification events
   */
  addListener(callback) {
    this.listeners.push(callback);
  }

  /**
   * Remove listener
   */
  removeListener(callback) {
    this.listeners = this.listeners.filter(l => l !== callback);
  }

  /**
   * Notify all listeners
   */
  notifyListeners(event, data) {
    this.listeners.forEach(callback => {
      try {
        callback(event, data);
      } catch (error) {
        console.error('Error in notification listener:', error);
      }
    });
  }

  /**
   * Load notifications from localStorage
   */
  loadNotifications() {
    try {
      const stored = localStorage.getItem('nexus_notifications');
      if (stored) {
        this.notifications = JSON.parse(stored);
      }
    } catch (error) {
      console.error('Error loading notifications:', error);
      this.notifications = [];
    }
  }

  /**
   * Save notifications to localStorage
   */
  saveNotifications() {
    try {
      localStorage.setItem('nexus_notifications', JSON.stringify(this.notifications));
    } catch (error) {
      console.error('Error saving notifications:', error);
    }
  }

  /**
   * Generate unique ID
   */
  generateId() {
    return `notification_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Initialize service
   */
  initialize() {
    this.loadNotifications();
    this.clearOldNotifications();
    
    // Cleanup old notifications daily
    setInterval(() => {
      this.clearOldNotifications();
    }, 24 * 60 * 60 * 1000);

    console.log('📢 Notification service initialized');
  }
}

// Create singleton instance
const notificationService = new NotificationService();
notificationService.initialize();

export default notificationService;