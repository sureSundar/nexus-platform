/**
 * NEXUS Platform - Terms of Service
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

const TermsOfService = ({ onBack }) => {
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
            Terms of Service
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Last updated: August 13, 2025
          </Typography>
        </Box>

        <Divider sx={{ mb: 3 }} />

        <Typography variant="h6" gutterBottom>
          1. Acceptance of Terms
        </Typography>
        <Typography variant="body1" paragraph>
          By accessing and using the NEXUS Platform ("Service"), you accept and agree to be bound by the terms and provision of this agreement.
        </Typography>

        <Typography variant="h6" gutterBottom>
          2. Description of Service
        </Typography>
        <Typography variant="body1" paragraph>
          NEXUS Platform is the Most Extensible System for ANY Domain, ANY Idea, ANY Problem. We provide a universal framework for systematic challenge management, collaboration, and execution across all domains.
        </Typography>

        <Typography variant="h6" gutterBottom>
          3. User Accounts
        </Typography>
        <Typography variant="body1" paragraph>
          You are responsible for maintaining the confidentiality of your account and password. You agree to accept responsibility for all activities that occur under your account.
        </Typography>

        <Typography variant="h6" gutterBottom>
          4. Universal Extensibility
        </Typography>
        <Typography variant="body1" paragraph>
          Our platform is designed to be universally applicable across any domain. Users may create challenges, projects, and systematic frameworks for any legitimate purpose.
        </Typography>

        <Typography variant="h6" gutterBottom>
          5. Prohibited Uses
        </Typography>
        <Typography variant="body1" paragraph>
          You may not use our service for any illegal or unauthorized purpose. You must not violate any laws in your jurisdiction when using our Service.
        </Typography>

        <Typography variant="h6" gutterBottom>
          6. Privacy and Data Protection
        </Typography>
        <Typography variant="body1" paragraph>
          Your privacy is important to us. Please review our Privacy Policy, which also governs your use of the Service.
        </Typography>

        <Typography variant="h6" gutterBottom>
          7. Intellectual Property
        </Typography>
        <Typography variant="body1" paragraph>
          The Service and its original content, features, and functionality are owned by NEXUS Platform and are protected by international copyright, trademark, patent, trade secret, and other intellectual property laws.
        </Typography>

        <Typography variant="h6" gutterBottom>
          8. Termination
        </Typography>
        <Typography variant="body1" paragraph>
          We may terminate or suspend your account and bar access to the Service immediately, without prior notice or liability, under our sole discretion, for any reason whatsoever.
        </Typography>

        <Typography variant="h6" gutterBottom>
          9. Disclaimer
        </Typography>
        <Typography variant="body1" paragraph>
          The information on this platform is provided on an "as is" basis. To the fullest extent permitted by law, we exclude all representations, warranties, and conditions relating to our platform.
        </Typography>

        <Typography variant="h6" gutterBottom>
          10. Changes to Terms
        </Typography>
        <Typography variant="body1" paragraph>
          We reserve the right to modify these terms at any time. We will notify users of any changes by posting the new Terms of Service on this page.
        </Typography>

        <Divider sx={{ my: 3 }} />

        <Typography variant="body2" color="text.secondary" align="center">
          By using NEXUS Platform, you acknowledge that you have read and understood these Terms of Service and agree to be bound by them.
        </Typography>

        <Box sx={{ textAlign: 'center', mt: 3 }}>
          <Button
            variant="contained"
            onClick={onBack}
            size="large"
          >
            I Understand and Accept
          </Button>
        </Box>
      </Paper>
    </Container>
  );
};

export default TermsOfService;
