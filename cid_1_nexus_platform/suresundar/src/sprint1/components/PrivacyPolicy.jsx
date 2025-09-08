/**
 * NEXUS Platform - Privacy Policy
 * Sprint 1: Legal compliance for user registration
 */

import React from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  Divider,
  Button
} from '@mui/material';
import { ArrowBack } from '@mui/icons-material';

const PrivacyPolicy = ({ onBack }) => {
  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Paper sx={{ p: 4 }}>
        <Box sx={{ mb: 3 }}>
          <Button
            startIcon={<ArrowBack />}
            onClick={onBack}
            sx={{ mb: 2 }}
          >
            Back to Registration
          </Button>
          <Typography variant="h4" gutterBottom>
            Privacy Policy
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Last updated: August 13, 2025
          </Typography>
        </Box>

        <Divider sx={{ mb: 3 }} />

        <Typography variant="h6" gutterBottom>
          1. Information We Collect
        </Typography>
        <Typography variant="body1" paragraph>
          We collect information you provide directly to us, such as when you create an account, use our services, or contact us for support.
        </Typography>
        <Typography variant="body2" component="ul" sx={{ pl: 3 }}>
          <li>Account information (email, username, profile data)</li>
          <li>Challenge and project data you create</li>
          <li>Usage data and analytics</li>
          <li>Communication preferences</li>
        </Typography>

        <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
          2. How We Use Your Information
        </Typography>
        <Typography variant="body1" paragraph>
          We use the information we collect to provide, maintain, and improve our services:
        </Typography>
        <Typography variant="body2" component="ul" sx={{ pl: 3 }}>
          <li>Provide and operate the NEXUS Platform services</li>
          <li>Enable universal challenge creation and management</li>
          <li>Facilitate collaboration across any domain</li>
          <li>Send important service notifications</li>
          <li>Improve our AI assessment capabilities</li>
        </Typography>

        <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
          3. Universal Domain Privacy
        </Typography>
        <Typography variant="body1" paragraph>
          Since NEXUS Platform supports ANY domain and ANY type of challenge, we implement domain-agnostic privacy protections that scale across all use cases.
        </Typography>

        <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
          4. Information Sharing
        </Typography>
        <Typography variant="body1" paragraph>
          We do not sell, trade, or otherwise transfer your personal information to third parties without your consent, except as described in this policy.
        </Typography>

        <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
          5. Data Security
        </Typography>
        <Typography variant="body1" paragraph>
          We implement appropriate security measures to protect your personal information:
        </Typography>
        <Typography variant="body2" component="ul" sx={{ pl: 3 }}>
          <li>Encrypted data transmission (HTTPS)</li>
          <li>Secure password hashing</li>
          <li>Optional two-factor authentication</li>
          <li>Regular security audits</li>
        </Typography>

        <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
          6. Data Retention
        </Typography>
        <Typography variant="body1" paragraph>
          We retain your information for as long as your account is active or as needed to provide services. You may request deletion of your account and data at any time.
        </Typography>

        <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
          7. Your Rights
        </Typography>
        <Typography variant="body1" paragraph>
          You have the right to:
        </Typography>
        <Typography variant="body2" component="ul" sx={{ pl: 3 }}>
          <li>Access your personal data</li>
          <li>Correct inaccurate data</li>
          <li>Delete your account and data</li>
          <li>Export your data</li>
          <li>Opt-out of communications</li>
        </Typography>

        <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
          8. Cookies and Tracking
        </Typography>
        <Typography variant="body1" paragraph>
          We use cookies and similar technologies to enhance your experience and analyze usage patterns. You can control cookie preferences in your browser settings.
        </Typography>

        <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
          9. International Data Transfers
        </Typography>
        <Typography variant="body1" paragraph>
          As a universal platform, your data may be processed in different countries. We ensure appropriate safeguards are in place for international transfers.
        </Typography>

        <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
          10. Changes to Privacy Policy
        </Typography>
        <Typography variant="body1" paragraph>
          We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new policy on this page.
        </Typography>

        <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
          11. Contact Us
        </Typography>
        <Typography variant="body1" paragraph>
          If you have any questions about this Privacy Policy, please contact us at privacy@nexusplatform.com
        </Typography>

        <Divider sx={{ my: 3 }} />

        <Typography variant="body2" color="text.secondary" align="center">
          Your privacy is fundamental to our mission of creating the Most Extensible System for ANY Domain.
        </Typography>

        <Box sx={{ textAlign: 'center', mt: 3 }}>
          <Button
            variant="contained"
            onClick={onBack}
            size="large"
          >
            I Understand
          </Button>
        </Box>
      </Paper>
    </Container>
  );
};

export default PrivacyPolicy;
