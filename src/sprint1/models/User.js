/**
 * NEXUS Platform - User Model
 * Sprint 1: US-001 User Registration & US-002 User Authentication
 * 
 * Implements secure user registration and authentication with:
 * - Email verification
 * - Password strength requirements
 * - Optional 2FA support
 * - Account lockout protection
 * - Session management
 */

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import speakeasy from 'speakeasy';
import QRCode from 'qrcode';

class User {
  constructor() {
    this.users = new Map(); // In-memory storage for demo (replace with database)
    this.sessions = new Map();
    this.loginAttempts = new Map();
    this.emailVerificationTokens = new Map();
    this.passwordResetTokens = new Map();
  }

  /**
   * US-001: User Registration
   * Create new user account with email verification
   */
  async registerUser(userData) {
    const { email, username, password, acceptTerms } = userData;

    // Validation
    const validation = this.validateRegistrationData(userData);
    if (!validation.isValid) {
      throw new Error(`Registration validation failed: ${validation.errors.join(', ')}`);
    }

    // Check for duplicates
    if (this.findUserByEmail(email)) {
      throw new Error('Email already registered');
    }
    if (this.findUserByUsername(username)) {
      throw new Error('Username already taken');
    }

    // Hash password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Generate verification token
    const verificationToken = this.generateSecureToken();
    const verificationExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    // Create user
    const userId = this.generateUserId();
    const user = {
      id: userId,
      email: email.toLowerCase(),
      username,
      password: hashedPassword,
      isEmailVerified: false,
      emailVerificationToken: verificationToken,
      emailVerificationExpiry: verificationExpiry,
      acceptedTerms: acceptTerms,
      acceptedTermsDate: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
      profile: {
        name: '',
        bio: '',
        expertiseAreas: [],
        profilePicture: null,
        preferences: {
          notifications: {
            email: true,
            inApp: true,
            frequency: 'immediate'
          },
          privacy: {
            profileVisible: true,
            allowContact: true
          }
        }
      },
      security: {
        twoFactorEnabled: false,
        twoFactorSecret: null,
        lastLogin: null,
        loginCount: 0,
        accountLocked: false,
        lockoutExpiry: null,
        passwordResetToken: null,
        passwordResetExpiry: null
      },
      roles: ['user'], // Default role
      permissions: []
    };

    // Store user
    this.users.set(userId, user);
    this.emailVerificationTokens.set(verificationToken, userId);

    // Send verification email (simulated)
    await this.sendVerificationEmail(email, verificationToken);

    return {
      success: true,
      userId,
      message: 'Registration successful. Please check your email for verification.',
      verificationRequired: true
    };
  }

  /**
   * Email verification
   */
  async verifyEmail(token) {
    const userId = this.emailVerificationTokens.get(token);
    if (!userId) {
      throw new Error('Invalid or expired verification token');
    }

    const user = this.users.get(userId);
    if (!user) {
      throw new Error('User not found');
    }

    if (user.emailVerificationExpiry < new Date()) {
      throw new Error('Verification token expired');
    }

    // Verify email
    user.isEmailVerified = true;
    user.emailVerificationToken = null;
    user.emailVerificationExpiry = null;
    user.updatedAt = new Date();

    // Clean up token
    this.emailVerificationTokens.delete(token);

    return {
      success: true,
      message: 'Email verified successfully'
    };
  }

  /**
   * US-002: User Authentication
   * Secure login with optional 2FA
   */
  async authenticateUser(credentials) {
    const { identifier, password, twoFactorCode, rememberMe } = credentials;

    // Find user by email or username
    const user = this.findUserByEmail(identifier) || this.findUserByUsername(identifier);
    if (!user) {
      await this.recordFailedLogin(identifier);
      throw new Error('Invalid credentials');
    }

    // Check account lockout
    if (user.security.accountLocked && user.security.lockoutExpiry > new Date()) {
      const remainingTime = Math.ceil((user.security.lockoutExpiry - new Date()) / (1000 * 60));
      throw new Error(`Account locked. Try again in ${remainingTime} minutes.`);
    }

    // Check email verification
    if (!user.isEmailVerified) {
      throw new Error('Please verify your email before logging in');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      await this.recordFailedLogin(identifier);
      throw new Error('Invalid credentials');
    }

    // Check 2FA if enabled
    if (user.security.twoFactorEnabled) {
      if (!twoFactorCode) {
        return {
          success: false,
          requiresTwoFactor: true,
          message: 'Two-factor authentication required'
        };
      }

      const isValidTwoFactor = speakeasy.totp.verify({
        secret: user.security.twoFactorSecret,
        encoding: 'base32',
        token: twoFactorCode,
        window: 2
      });

      if (!isValidTwoFactor) {
        await this.recordFailedLogin(identifier);
        throw new Error('Invalid two-factor authentication code');
      }
    }

    // Clear failed login attempts
    this.loginAttempts.delete(identifier);

    // Update user login info
    user.security.lastLogin = new Date();
    user.security.loginCount += 1;
    user.security.accountLocked = false;
    user.security.lockoutExpiry = null;
    user.updatedAt = new Date();

    // Generate session
    const sessionData = await this.createSession(user, rememberMe);

    return {
      success: true,
      user: this.sanitizeUser(user),
      session: sessionData,
      message: 'Login successful'
    };
  }

  /**
   * Create user session with JWT
   */
  async createSession(user, rememberMe = false) {
    const sessionId = this.generateSecureToken();
    const expiresIn = rememberMe ? '30d' : '24h';
    const expiryDate = new Date(Date.now() + (rememberMe ? 30 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000));

    // Generate JWT token
    const token = jwt.sign(
      {
        userId: user.id,
        sessionId,
        email: user.email,
        username: user.username,
        roles: user.roles
      },
      process.env.JWT_SECRET || 'nexus-platform-secret-key',
      { expiresIn }
    );

    // Store session
    const session = {
      id: sessionId,
      userId: user.id,
      token,
      createdAt: new Date(),
      expiresAt: expiryDate,
      lastActivity: new Date(),
      rememberMe,
      userAgent: null, // Would be set from request
      ipAddress: null  // Would be set from request
    };

    this.sessions.set(sessionId, session);

    return {
      sessionId,
      token,
      expiresAt: expiryDate,
      rememberMe
    };
  }

  /**
   * Setup Two-Factor Authentication
   */
  async setupTwoFactor(userId) {
    const user = this.users.get(userId);
    if (!user) {
      throw new Error('User not found');
    }

    // Generate secret
    const secret = speakeasy.generateSecret({
      name: `NEXUS Platform (${user.email})`,
      issuer: 'NEXUS Platform'
    });

    // Generate QR code
    const qrCodeUrl = await QRCode.toDataURL(secret.otpauth_url);

    // Store secret (not yet enabled)
    user.security.twoFactorSecret = secret.base32;

    return {
      secret: secret.base32,
      qrCode: qrCodeUrl,
      manualEntryKey: secret.base32
    };
  }

  /**
   * Enable Two-Factor Authentication
   */
  async enableTwoFactor(userId, verificationCode) {
    const user = this.users.get(userId);
    if (!user || !user.security.twoFactorSecret) {
      throw new Error('Two-factor setup not initiated');
    }

    // Verify the code
    const isValid = speakeasy.totp.verify({
      secret: user.security.twoFactorSecret,
      encoding: 'base32',
      token: verificationCode,
      window: 2
    });

    if (!isValid) {
      throw new Error('Invalid verification code');
    }

    // Enable 2FA
    user.security.twoFactorEnabled = true;
    user.updatedAt = new Date();

    return {
      success: true,
      message: 'Two-factor authentication enabled successfully'
    };
  }

  /**
   * Password Reset Request
   */
  async requestPasswordReset(email) {
    const user = this.findUserByEmail(email);
    if (!user) {
      // Don't reveal if email exists
      return {
        success: true,
        message: 'If the email exists, a reset link has been sent'
      };
    }

    const resetToken = this.generateSecureToken();
    const resetExpiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    user.security.passwordResetToken = resetToken;
    user.security.passwordResetExpiry = resetExpiry;
    user.updatedAt = new Date();

    this.passwordResetTokens.set(resetToken, user.id);

    // Send reset email (simulated)
    await this.sendPasswordResetEmail(email, resetToken);

    return {
      success: true,
      message: 'If the email exists, a reset link has been sent'
    };
  }

  /**
   * Reset Password
   */
  async resetPassword(token, newPassword) {
    const userId = this.passwordResetTokens.get(token);
    if (!userId) {
      throw new Error('Invalid or expired reset token');
    }

    const user = this.users.get(userId);
    if (!user || user.security.passwordResetExpiry < new Date()) {
      throw new Error('Invalid or expired reset token');
    }

    // Validate new password
    const validation = this.validatePassword(newPassword);
    if (!validation.isValid) {
      throw new Error(`Password validation failed: ${validation.errors.join(', ')}`);
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 12);

    // Update user
    user.password = hashedPassword;
    user.security.passwordResetToken = null;
    user.security.passwordResetExpiry = null;
    user.updatedAt = new Date();

    // Clean up token
    this.passwordResetTokens.delete(token);

    // Invalidate all sessions
    this.invalidateUserSessions(userId);

    return {
      success: true,
      message: 'Password reset successfully'
    };
  }

  /**
   * Validation Methods
   */
  validateRegistrationData(data) {
    const errors = [];
    const { email, username, password, acceptTerms } = data;

    // Email validation
    if (!email || !this.isValidEmail(email)) {
      errors.push('Valid email is required');
    }

    // Username validation
    if (!username || username.length < 3 || username.length > 30) {
      errors.push('Username must be 3-30 characters');
    }
    if (!/^[a-zA-Z0-9_-]+$/.test(username)) {
      errors.push('Username can only contain letters, numbers, hyphens, and underscores');
    }

    // Password validation
    const passwordValidation = this.validatePassword(password);
    if (!passwordValidation.isValid) {
      errors.push(...passwordValidation.errors);
    }

    // Terms acceptance
    if (!acceptTerms) {
      errors.push('Terms of service acceptance is required');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  validatePassword(password) {
    const errors = [];

    if (!password || password.length < 8) {
      errors.push('Password must be at least 8 characters');
    }
    if (!/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    }
    if (!/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    }
    if (!/\d/.test(password)) {
      errors.push('Password must contain at least one number');
    }
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
      errors.push('Password must contain at least one special character');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Helper Methods
   */
  isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  findUserByEmail(email) {
    return Array.from(this.users.values()).find(user => user.email === email.toLowerCase());
  }

  findUserByUsername(username) {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  generateUserId() {
    return `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  generateSecureToken() {
    return require('crypto').randomBytes(32).toString('hex');
  }

  sanitizeUser(user) {
    const { password, security, ...sanitized } = user;
    return {
      ...sanitized,
      security: {
        twoFactorEnabled: security.twoFactorEnabled,
        lastLogin: security.lastLogin,
        loginCount: security.loginCount
      }
    };
  }

  async recordFailedLogin(identifier) {
    const attempts = this.loginAttempts.get(identifier) || { count: 0, firstAttempt: new Date() };
    attempts.count += 1;
    attempts.lastAttempt = new Date();

    this.loginAttempts.set(identifier, attempts);

    // Lock account after 5 failed attempts
    if (attempts.count >= 5) {
      const user = this.findUserByEmail(identifier) || this.findUserByUsername(identifier);
      if (user) {
        user.security.accountLocked = true;
        user.security.lockoutExpiry = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
      }
    }
  }

  invalidateUserSessions(userId) {
    for (const [sessionId, session] of this.sessions.entries()) {
      if (session.userId === userId) {
        this.sessions.delete(sessionId);
      }
    }
  }

  async sendVerificationEmail(email, token) {
    // Simulate email sending
    console.log(`📧 Verification email sent to ${email}`);
    console.log(`🔗 Verification link: /verify-email?token=${token}`);
    return true;
  }

  async sendPasswordResetEmail(email, token) {
    // Simulate email sending
    console.log(`📧 Password reset email sent to ${email}`);
    console.log(`🔗 Reset link: /reset-password?token=${token}`);
    return true;
  }
}

export default User;
