/**
 * NEXUS Platform - Traceability Tooltip Component
 * Sprint 1: Complete Requirements Traceability System
 * 
 * Shows complete traceability info for every frontend element
 * Maps to User Stories, PRD, FRD, NFRD requirements
 */

import React, { useState } from 'react';
import {
  Tooltip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  Typography,
  Box,
  Chip,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  DialogActions,
  Button,
  Accordion,
  AccordionSummary,
  AccordionDetails
} from '@mui/material';
import {
  Info,
  Assignment,
  CheckCircle,
  Security,
  Speed,
  Accessibility,
  ExpandMore
} from '@mui/icons-material';
import { isFeatureEnabled } from '../../config/featureFlags';

// Complete traceability mapping
const TRACEABILITY_DATA = {
  // US-001: User Registration
  'user-registration-form': {
    userStory: 'US-001',
    title: 'User Registration',
    description: 'As a new user, I want to create an account so that I can access the NEXUS platform',
    acceptanceCriteria: [
      'User can enter email, username, password',
      'Password must meet strength requirements',
      'Email verification is required',
      'Terms of service acceptance required',
      'Account creation confirmation displayed'
    ],
    requirements: {
      PRD: ['TRC-006: User Management'],
      FRD: ['FR-UM-001: User Registration', 'FR-UM-002: Email Verification'],
      NFRD: ['NFR-SEC-001: Authentication Security', 'NFR-US-001: User Experience']
    },
    testCases: [
      'Valid registration with all fields',
      'Password strength validation',
      'Duplicate email/username handling',
      'Email verification flow'
    ],
    priority: 'P0 - Must Have',
    storyPoints: 8,
    status: '✅ Implemented'
  },

  'email-field': {
    userStory: 'US-001',
    title: 'Email Address Input',
    description: 'Email field with validation for user registration',
    acceptanceCriteria: [
      'Valid email format required',
      'Real-time validation feedback',
      'Duplicate email detection',
      'Clear error messages'
    ],
    requirements: {
      PRD: ['TRC-006: User Management'],
      FRD: ['FR-UM-001: User Registration'],
      NFRD: ['NFR-US-001: User Experience', 'NFR-SEC-001: Data Validation']
    },
    implementation: 'Material-UI TextField with email validation',
    status: '✅ Implemented'
  },

  'username-field': {
    userStory: 'US-001',
    title: 'Username Input',
    description: 'Username field with uniqueness validation',
    acceptanceCriteria: [
      '3-30 characters length',
      'Alphanumeric, hyphens, underscores only',
      'Uniqueness validation',
      'Real-time feedback'
    ],
    requirements: {
      PRD: ['TRC-006: User Management'],
      FRD: ['FR-UM-001: User Registration'],
      NFRD: ['NFR-US-001: User Experience']
    },
    implementation: 'Material-UI TextField with pattern validation',
    status: '✅ Implemented'
  },

  'password-field': {
    userStory: 'US-001',
    title: 'Password Input with Strength Requirements',
    description: 'Secure password field with strength validation',
    acceptanceCriteria: [
      'Minimum 8 characters',
      'Uppercase, lowercase, number, special char required',
      'Show/hide password toggle',
      'Strength indicator',
      'Confirmation field matching'
    ],
    requirements: {
      PRD: ['TRC-006: User Management'],
      FRD: ['FR-UM-001: User Registration'],
      NFRD: ['NFR-SEC-001: Password Security', 'NFR-US-001: User Experience']
    },
    implementation: 'Material-UI TextField with visibility toggle and validation',
    status: '✅ Implemented'
  },

  'terms-acceptance': {
    userStory: 'US-001',
    title: 'Terms of Service Acceptance',
    description: 'Legal compliance checkbox with accessible terms',
    acceptanceCriteria: [
      'Checkbox for terms acceptance',
      'Clickable links to full terms',
      'Privacy policy access',
      'Required for registration',
      'Clear legal language'
    ],
    requirements: {
      PRD: ['TRC-006: User Management'],
      FRD: ['FR-UM-001: User Registration'],
      NFRD: ['NFR-COMP-001: Legal Compliance', 'NFR-US-001: User Experience']
    },
    implementation: 'Material-UI Checkbox with modal dialogs for terms/privacy',
    status: '✅ Implemented'
  },

  // US-002: User Authentication
  'user-login-form': {
    userStory: 'US-002',
    title: 'User Authentication',
    description: 'As a registered user, I want to log in securely so that I can access my account',
    acceptanceCriteria: [
      'Login with email or username',
      'Secure password authentication',
      'Optional 2FA support',
      'Remember me functionality',
      'Account lockout protection',
      'Password reset capability'
    ],
    requirements: {
      PRD: ['TRC-006: User Management'],
      FRD: ['FR-UM-003: User Authentication', 'FR-UM-004: Two-Factor Authentication'],
      NFRD: ['NFR-SEC-001: Authentication Security', 'NFR-SEC-002: Session Management']
    },
    testCases: [
      'Valid email/username login',
      'Invalid credentials handling',
      '2FA flow',
      'Remember me persistence',
      'Account lockout after failed attempts'
    ],
    priority: 'P0 - Must Have',
    storyPoints: 5,
    status: '✅ Implemented'
  },

  'login-identifier': {
    userStory: 'US-002',
    title: 'Email/Username Login Field',
    description: 'Flexible login identifier supporting both email and username',
    acceptanceCriteria: [
      'Accept both email and username',
      'Auto-detect input type',
      'Clear field labeling',
      'Input validation'
    ],
    requirements: {
      PRD: ['TRC-006: User Management'],
      FRD: ['FR-UM-003: User Authentication'],
      NFRD: ['NFR-US-001: User Experience']
    },
    implementation: 'Material-UI TextField with dynamic icon based on input',
    status: '✅ Implemented'
  },

  'remember-me': {
    userStory: 'US-002',
    title: 'Remember Me Functionality',
    description: 'Persistent login session for user convenience',
    acceptanceCriteria: [
      'Checkbox for remember me',
      'Extended session duration (30 days)',
      'Secure token storage',
      'Clear session management'
    ],
    requirements: {
      PRD: ['TRC-006: User Management'],
      FRD: ['FR-UM-003: User Authentication'],
      NFRD: ['NFR-SEC-002: Session Management', 'NFR-US-001: User Experience']
    },
    implementation: 'JWT tokens with extended expiry, localStorage persistence',
    status: '✅ Implemented'
  },

  'password-reset': {
    userStory: 'US-002',
    title: 'Password Reset Flow',
    description: 'Secure password recovery mechanism',
    acceptanceCriteria: [
      'Email-based reset request',
      'Secure token generation',
      'Time-limited reset links',
      'New password validation',
      'Account security notification'
    ],
    requirements: {
      PRD: ['TRC-006: User Management'],
      FRD: ['FR-UM-005: Password Reset'],
      NFRD: ['NFR-SEC-001: Authentication Security']
    },
    implementation: 'Email-based reset with secure tokens and validation',
    status: '✅ Implemented'
  },

  // Universal System Features
  'universal-challenge-generator': {
    userStory: 'US-003',
    title: 'Universal Challenge Creation',
    description: 'As a user, I want to create challenges for ANY domain so that I can systematically solve any problem',
    acceptanceCriteria: [
      'Domain-agnostic challenge creation',
      'Universal pattern application',
      'Extensible framework generation',
      'Cross-domain compatibility',
      'Systematic execution planning'
    ],
    requirements: {
      PRD: ['TRC-007: Core Platform', 'TRC-008: AI Integration'],
      FRD: ['FR-UCF-001: Domain-Agnostic Challenge Creation', 'FR-UCF-002: Dynamic UI Generation'],
      NFRD: ['NFR-SCALE-001: System Scalability', 'NFR-EXT-001: Extensibility']
    },
    priority: 'P0 - Must Have',
    storyPoints: 13,
    status: '✅ Implemented'
  },

  // System Architecture
  'python-fastapi-backend': {
    userStory: 'ARCH-001',
    title: 'Python FastAPI Backend Architecture',
    description: 'Extensible backend architecture for AI integration and universal domain support',
    acceptanceCriteria: [
      'RESTful API design',
      'AI/ML ready architecture',
      'Scalable microservices approach',
      'Comprehensive authentication',
      'Universal domain support'
    ],
    requirements: {
      PRD: ['TRC-007: Core Platform', 'TRC-008: AI Integration'],
      FRD: ['FR-API-001: RESTful APIs', 'FR-AI-001: AI Assessment Engine'],
      NFRD: ['NFR-PERF-001: Performance', 'NFR-SCALE-001: Scalability']
    },
    implementation: 'Python FastAPI with JWT auth, async support, AI-ready',
    status: '✅ Implemented'
  },

  'react-material-ui-frontend': {
    userStory: 'ARCH-002',
    title: 'React Material-UI Frontend',
    description: 'Professional, accessible, responsive frontend architecture',
    acceptanceCriteria: [
      'Component-based architecture',
      'Material Design compliance',
      'Responsive design',
      'Accessibility support',
      'Professional UI/UX'
    ],
    requirements: {
      PRD: ['TRC-007: Core Platform'],
      FRD: ['FR-UI-001: User Interface', 'FR-UI-002: Responsive Design'],
      NFRD: ['NFR-US-001: User Experience', 'NFR-ACC-001: Accessibility']
    },
    implementation: 'React 18 + Material-UI v5 with responsive design',
    status: '✅ Implemented'
  },

  // NEXUS IDE Core Features
  'nexus-ide-explorer': {
    userStory: 'US-IDE-001',
    title: 'NEXUS IDE File Explorer',
    description: 'VSCode-like file explorer for managing challenges across domains',
    acceptanceCriteria: [
      'Hierarchical project/challenge structure',
      'Domain-specific icons and grouping',
      'Search and filter capabilities',
      'Context menu actions',
      'Drag-and-drop organization'
    ],
    requirements: {
      PRD: ['TRC-009: IDE Features'],
      FRD: ['FR-IDE-001: File Explorer', 'FR-IDE-002: Project Management'],
      NFRD: ['NFR-US-001: User Experience', 'NFR-PERF-002: Responsive UI']
    },
    implementation: 'Material-UI TreeView with custom domain icons and context menus',
    priority: 'P0 - Must Have',
    storyPoints: 8,
    status: '✅ Implemented'
  },

  'nexus-ide-tabs': {
    userStory: 'US-IDE-002', 
    title: 'Multi-Tab Challenge Editor',
    description: 'VSCode-like tabbed interface for multiple open challenges',
    acceptanceCriteria: [
      'Multiple challenges open simultaneously',
      'Tab switching with keyboard shortcuts',
      'Close tabs with X button or Ctrl+W',
      'Unsaved changes indicators',
      'Drag tabs to reorder'
    ],
    requirements: {
      PRD: ['TRC-009: IDE Features'],
      FRD: ['FR-IDE-003: Multi-Tab Interface'],
      NFRD: ['NFR-US-001: User Experience']
    },
    implementation: 'Material-UI Tabs with custom close buttons and keyboard shortcuts',
    priority: 'P0 - Must Have',
    storyPoints: 5,
    status: '✅ Implemented'
  },

  'ai-challenge-synthesizer': {
    userStory: 'US-AI-001',
    title: 'AI Challenge Synthesizer',
    description: 'AI-powered challenge generation across any domain',
    acceptanceCriteria: [
      'Generate challenges for any domain',
      'Comprehensive challenge structure',
      'Quality scoring and validation',
      'ETVX gate suggestions',
      'Domain-specific customization'
    ],
    requirements: {
      PRD: ['TRC-008: AI Integration'],
      FRD: ['FR-AI-002: Challenge Generation', 'FR-AI-003: Domain Intelligence'],
      NFRD: ['NFR-AI-001: AI Accuracy', 'NFR-PERF-003: AI Response Time']
    },
    implementation: 'Multi-AI provider integration (OpenAI, Claude, Ollama)',
    priority: 'P0 - Must Have',
    storyPoints: 13,
    status: '✅ Implemented'
  },

  'ai-edit-assist': {
    userStory: 'US-AI-002',
    title: 'AI Edit Assistance',
    description: 'AI-powered assistance for editing and improving challenges',
    acceptanceCriteria: [
      'Real-time editing suggestions',
      'Challenge quality improvement',
      'Context-aware recommendations',
      'Gate completion assistance',
      'Content validation'
    ],
    requirements: {
      PRD: ['TRC-008: AI Integration'],
      FRD: ['FR-AI-004: Edit Assistance', 'FR-AI-005: Quality Assessment'],
      NFRD: ['NFR-AI-001: AI Accuracy', 'NFR-US-001: User Experience']
    },
    implementation: 'Integrated AI chat panel with context awareness',
    priority: 'P1 - Should Have',
    storyPoints: 8,
    status: '🚧 In Progress'
  },

  'challenge-lifecycle-stages': {
    userStory: 'US-LIFECYCLE-001',
    title: 'Challenge Lifecycle Management (12 Stages)',
    description: 'Systematic 12-stage lifecycle management for challenges',
    acceptanceCriteria: [
      '12 distinct lifecycle stages',
      'Stage transition validation',
      'Progress tracking and visualization',
      'Stage-specific actions and requirements',
      'Automated stage progression'
    ],
    requirements: {
      PRD: ['TRC-010: Lifecycle Management'],
      FRD: ['FR-LIFECYCLE-001: Stage Management', 'FR-LIFECYCLE-002: Progress Tracking'],
      NFRD: ['NFR-WORKFLOW-001: Process Compliance']
    },
    implementation: 'State machine pattern with Material-UI stepper visualization',
    priority: 'P0 - Must Have',
    storyPoints: 21,
    status: '🚧 In Progress'
  },

  'event-management-system': {
    userStory: 'US-EVENT-001',
    title: 'Event Management System',
    description: 'Comprehensive event system for challenge coordination',
    acceptanceCriteria: [
      'Create and manage events',
      'Event-challenge associations',
      'Participant management',
      'Event scheduling and notifications',
      'Performance analytics'
    ],
    requirements: {
      PRD: ['TRC-011: Event Management'],
      FRD: ['FR-EVENT-001: Event Creation', 'FR-EVENT-002: Participant Management'],
      NFRD: ['NFR-SCALE-002: Event Scalability', 'NFR-PERF-004: Real-time Updates']
    },
    implementation: 'Event dashboard with real-time updates and participant tracking',
    priority: 'P1 - Should Have',
    storyPoints: 13,
    status: '✅ Implemented'
  },

  'nexuscoin-economy': {
    userStory: 'US-ECONOMY-001',
    title: 'NexusCoin Economy System',
    description: 'Gamified economy system with NexusCoin rewards',
    acceptanceCriteria: [
      'User wallet management',
      'NexusCoin earning mechanisms',
      'Reputation level system',
      'Economic incentive structures',
      'Transaction history and analytics'
    ],
    requirements: {
      PRD: ['TRC-012: Economy System'],
      FRD: ['FR-ECONOMY-001: Wallet Management', 'FR-ECONOMY-002: Reward System'],
      NFRD: ['NFR-SEC-003: Economic Security', 'NFR-SCALE-003: Transaction Scalability']
    },
    implementation: 'Local economy service with reputation and reward algorithms',
    priority: 'P1 - Should Have', 
    storyPoints: 13,
    status: '✅ Implemented'
  },

  'team-collaboration': {
    userStory: 'US-TEAM-001',
    title: 'Team Collaboration System',
    description: 'Real-time team collaboration for challenges',
    acceptanceCriteria: [
      'Team creation and management',
      'Real-time collaborative editing',
      'Team member role management',
      'Communication integration',
      'Shared workspace features'
    ],
    requirements: {
      PRD: ['TRC-013: Collaboration'],
      FRD: ['FR-TEAM-001: Team Management', 'FR-TEAM-002: Real-time Collaboration'],
      NFRD: ['NFR-COLLAB-001: Real-time Performance', 'NFR-SEC-004: Access Control']
    },
    implementation: 'Team panel with real-time updates and role-based access',
    priority: 'P1 - Should Have',
    storyPoints: 21,
    status: '🚧 In Progress'
  },

  'theme-system': {
    userStory: 'US-THEME-001',
    title: 'Multi-Theme System',
    description: 'Professional multi-theme system with glassmorphic effects',
    acceptanceCriteria: [
      'Multiple professional themes',
      'Glassmorphic visual effects',
      'Real-time theme switching',
      'Theme persistence',
      'Custom theme creation'
    ],
    requirements: {
      PRD: ['TRC-014: Customization'],
      FRD: ['FR-THEME-001: Theme Management', 'FR-THEME-002: Visual Effects'],
      NFRD: ['NFR-US-002: Visual Appeal', 'NFR-PERF-005: Rendering Performance']
    },
    implementation: 'CSS-in-JS theme system with Material-UI and custom glassmorphic effects',
    priority: 'P2 - Nice to Have',
    storyPoints: 8,
    status: '✅ Implemented'
  },

  'markdown-support': {
    userStory: 'US-DOC-001',
    title: 'Markdown Documentation Support',
    description: 'Native markdown editing and viewing within NEXUS IDE with AI assistance',
    acceptanceCriteria: [
      'Open and edit .md files in NEXUS IDE',
      'Split-view markdown editor (edit/preview)',
      'AI ASSIST for documentation writing',
      'AI IMPROVE for selected text enhancement',
      'Markdown formatting toolbar',
      'Auto-save functionality',
      'Syntax highlighting and preview'
    ],
    requirements: {
      PRD: ['TRC-015: Documentation'],
      FRD: ['FR-DOC-001: Markdown Support', 'FR-DOC-002: AI Documentation Assist'],
      NFRD: ['NFR-US-001: User Experience', 'NFR-AI-002: Documentation AI']
    },
    implementation: 'MarkdownViewer component with split-view editing, AI integration, and real-time preview',
    priority: 'P0 - Must Have',
    storyPoints: 13,
    status: '🚧 Just Implemented'
  }
};

const TraceabilityTooltip = ({ 
  traceabilityKey,
  userStory, 
  acceptanceCriteria = [], 
  requirements = [], 
  testCases = [], 
  implementation = '', 
  priority = 'P1', 
  storyPoints = 0, 
  status = 'In Progress',
  children 
}) => {
  const [open, setOpen] = useState(false);

  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  // Use traceabilityKey to get data from TRACEABILITY_DATA, or fallback to props
  const data = traceabilityKey ? TRACEABILITY_DATA[traceabilityKey] : {
    userStory,
    title: userStory,
    description: '',
    acceptanceCriteria,
    requirements,
    testCases,
    implementation,
    priority,
    storyPoints,
    status
  };

  // Only show traceability tooltips in development
  if (!isFeatureEnabled('TRACEABILITY_TOOLTIPS')) {
    return children;
  }

  // If no data found, return children without tooltip
  if (!data) {
    return children;
  }

  const getStatusColor = (status) => {
    if (status?.includes('✅')) return 'success';
    if (status?.includes('🚧')) return 'warning';
    if (status?.includes('❌')) return 'error';
    return 'default';
  };

  const getPriorityColor = (priority) => {
    if (priority?.includes('P0')) return 'error';
    if (priority?.includes('P1')) return 'warning';
    if (priority?.includes('P2')) return 'info';
    return 'default';
  };

  return (
    <>
      <Box sx={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
        {children}
        <Tooltip title="View Traceability Information" placement="top">
          <IconButton 
            size="small" 
            onClick={handleOpen}
            sx={{ 
              ml: 0.5, 
              color: 'info.main',
              '&:hover': { color: 'info.dark' }
            }}
          >
            <Info fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>

      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: { maxHeight: '80vh' }
        }}
      >
        <DialogTitle sx={{ pb: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Assignment color="primary" />
            <Box>
              <Typography variant="h6">{data.title}</Typography>
              <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                {data.userStory && (
                  <Chip 
                    label={data.userStory} 
                    size="small" 
                    color="primary" 
                    variant="outlined" 
                  />
                )}
                {data.priority && (
                  <Chip 
                    label={data.priority} 
                    size="small" 
                    color={getPriorityColor(data.priority)} 
                    variant="outlined" 
                  />
                )}
                {data.storyPoints && (
                  <Chip 
                    label={`${data.storyPoints} SP`} 
                    size="small" 
                    color="info" 
                    variant="outlined" 
                  />
                )}
                <Chip 
                  label={data.status} 
                  size="small" 
                  color={getStatusColor(data.status)} 
                />
              </Box>
            </Box>
          </Box>
        </DialogTitle>

        <DialogContent>
          <Typography variant="body1" paragraph>
            {data.description}
          </Typography>

          {data.acceptanceCriteria && Array.isArray(data.acceptanceCriteria) && data.acceptanceCriteria.length > 0 && (
            <Accordion defaultExpanded>
              <AccordionSummary expandIcon={<ExpandMore />}>
                <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <CheckCircle color="success" />
                  Acceptance Criteria
                </Typography>
              </AccordionSummary>
              <AccordionDetails>
                <List dense>
                  {data.acceptanceCriteria.map((criteria, index) => (
                    <ListItem key={index}>
                      <ListItemIcon>
                        <CheckCircle color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary={criteria} />
                    </ListItem>
                  ))}
                </List>
              </AccordionDetails>
            </Accordion>
          )}

          {data.requirements && (
            <Accordion>
              <AccordionSummary expandIcon={<ExpandMore />}>
                <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Assignment color="primary" />
                  Requirements Traceability
                </Typography>
              </AccordionSummary>
              <AccordionDetails>
                {Object.entries(data.requirements || {}).map(([type, reqs]) => (
                  <Box key={type} sx={{ mb: 2 }}>
                    <Typography variant="subtitle2" color="primary" gutterBottom>
                      {type} Requirements:
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {(Array.isArray(reqs) ? reqs : []).map((req, index) => (
                        <Chip 
                          key={index}
                          label={req} 
                          size="small" 
                          variant="outlined"
                          color={type === 'PRD' ? 'primary' : type === 'FRD' ? 'secondary' : 'info'}
                        />
                      ))}
                    </Box>
                  </Box>
                ))}
              </AccordionDetails>
            </Accordion>
          )}

          {data.testCases && Array.isArray(data.testCases) && data.testCases.length > 0 && (
            <Accordion>
              <AccordionSummary expandIcon={<ExpandMore />}>
                <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Security color="warning" />
                  Test Cases
                </Typography>
              </AccordionSummary>
              <AccordionDetails>
                <List dense>
                  {data.testCases.map((testCase, index) => (
                    <ListItem key={index}>
                      <ListItemIcon>
                        <Security color="warning" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary={testCase} />
                    </ListItem>
                  ))}
                </List>
              </AccordionDetails>
            </Accordion>
          )}

          {data.implementation && (
            <Box sx={{ mt: 2, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
              <Typography variant="subtitle2" color="primary" gutterBottom>
                Implementation Details:
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {data.implementation}
              </Typography>
            </Box>
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={handleClose} color="primary">
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default TraceabilityTooltip;
