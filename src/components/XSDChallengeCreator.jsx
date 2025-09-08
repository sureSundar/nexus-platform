/**
 * XSD-Driven NEXUS Challenge Creator
 * Implements the TRUE NEXUS architecture:
 * - Challenge = Triplet (XSD, XML, XSL)
 * - AI-assisted ETVX criteria generation
 * - 12-phase challenge lifecycle
 */

import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Checkbox,
  FormControlLabel,
  IconButton,
  Tooltip,
  Chip,
  Grid,
  Divider,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  CircularProgress,
  Stepper,
  Step,
  StepLabel
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  SmartToy as AIIcon,
  Info as InfoIcon,
  AutoAwesome as MagicIcon,
  CheckCircle
} from '@mui/icons-material';
import UniversalAIService from '../services/UniversalAIService';
import PromptTemplateService from '../services/PromptTemplateService';
import authService from '../services/AuthService';
import ChallengeQuadruplet from '../models/ChallengeQuadruplet';
import notificationService from '../services/NotificationService';

const XSDChallengeCreator = ({ open, onClose, onChallengeCreated }) => {
  const [activeStep, setActiveStep] = useState(0);
  const [challengeData, setChallengeData] = useState({
    metadata: {
      title: '',
      description: '',
      domain_type: '',
      priority: 'medium',
      lifecycle_phase: 'declared',
      tags: []
    },
    selectedGates: [],
    etvxCriteria: {},
    aiAssistance: {
      suggestions: {}
    }
  });
  const [selectedGates, setSelectedGates] = useState([]);
  const [expandedCategory, setExpandedCategory] = useState(null);
  
  // Sprint 2: RBAC and User State
  const [currentUser, setCurrentUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [canCreateChallenge, setCanCreateChallenge] = useState(false);
  
  // AI Assistance State
  const [aiDialogOpen, setAiDialogOpen] = useState(false);
  const [aiLoadingGates, setAiLoadingGates] = useState({}); // Gate-specific loading state
  const [aiSuggestions, setAiSuggestions] = useState(null);
  const [currentAiContext, setCurrentAiContext] = useState(null);

  // Sprint 2: Initialize RBAC and user data
  useEffect(() => {
    const initializeRBAC = async () => {
      try {
        const user = authService.getUser();
        const profile = await authService.getUserProfile();
        
        setCurrentUser(user);
        setUserProfile(profile);
        
        // Check permissions: Admin (suresundar) or any authenticated user can create challenges
        const canCreate = user && (user.username === 'suresundar' || user.id);
        setCanCreateChallenge(canCreate);
        
        if (!canCreate) {
          console.warn('⚠️ User does not have permission to create challenges');
        }
      } catch (error) {
        console.error('❌ RBAC initialization failed:', error);
        setCanCreateChallenge(false);
      }
    };

    if (open) {
      initializeRBAC();
    }
  }, [open]);

  const lifecyclePhases = [
    '5.1 Declare', '5.2 Define', '5.3 Instantiate', '5.4 Publish',
    '5.5 Compete', '5.6 Collaborate', '5.7 Submit', '5.8 Evaluate',
    '5.9 Result', '5.10 Retro', '5.11 Close', '5.12 Archive'
  ];

  const steps = [
    'Challenge Metadata',
    'Gate Selection', 
    'ETVX Criteria'
  ];

  const gateCategories = {
    'ideation_discovery': {
      name: '🔍 Ideation & Discovery',
      gates: [
        { id: 'problem_statement', name: 'Problem Statement' },
        { id: 'stakeholder_map', name: 'Stakeholder Map' },
        { id: 'market_research', name: 'Market Research Summary' },
        { id: 'competitive_benchmark', name: 'Competitive Benchmarking' },
        { id: 'ideation_canvas', name: 'Ideation Canvas' }
      ]
    },
    'requirements_planning': {
      name: '📋 Requirements & Planning',
      gates: [
        { id: 'functional_requirements', name: 'Functional Requirements' },
        { id: 'non_functional_requirements', name: 'Non-Functional Requirements' },
        { id: 'user_stories', name: 'User Stories' },
        { id: 'acceptance_criteria', name: 'Acceptance Criteria' },
        { id: 'risk_assessment', name: 'Risk Assessment' },
        { id: 'project_plan', name: 'Project Plan' },
        { id: 'resource_allocation', name: 'Resource Allocation' },
        { id: 'timeline_milestones', name: 'Timeline & Milestones' }
      ]
    },
    'design_architecture': {
      name: '🏗️ Design & Architecture',
      gates: [
        { id: 'system_architecture', name: 'System Architecture' },
        { id: 'technical_design', name: 'Technical Design' },
        { id: 'ui_ux_mockups', name: 'UI/UX Mockups' },
        { id: 'database_design', name: 'Database Design' },
        { id: 'api_specifications', name: 'API Specifications' },
        { id: 'security_design', name: 'Security Design' },
        { id: 'performance_design', name: 'Performance Design' },
        { id: 'integration_design', name: 'Integration Design' },
        { id: 'deployment_architecture', name: 'Deployment Architecture' },
        { id: 'design_review', name: 'Design Review' }
      ]
    },
    'development_delivery': {
      name: '⚡ Development & Delivery',
      gates: [
        { id: 'code_implementation', name: 'Code Implementation' },
        { id: 'unit_testing', name: 'Unit Testing' },
        { id: 'integration_testing', name: 'Integration Testing' },
        { id: 'system_testing', name: 'System Testing' },
        { id: 'performance_testing', name: 'Performance Testing' },
        { id: 'security_testing', name: 'Security Testing' },
        { id: 'code_review', name: 'Code Review' },
        { id: 'ci_cd_pipeline', name: 'CI/CD Pipeline' },
        { id: 'documentation', name: 'Technical Documentation' },
        { id: 'deployment_package', name: 'Deployment Package' }
      ]
    },
    'demo_validation': {
      name: '🎯 Demo & Validation',
      gates: [
        { id: 'demo_preparation', name: 'Demo Preparation' },
        { id: 'user_acceptance_testing', name: 'User Acceptance Testing' },
        { id: 'stakeholder_demo', name: 'Stakeholder Demo' },
        { id: 'feedback_collection', name: 'Feedback Collection' },
        { id: 'validation_report', name: 'Validation Report' },
        { id: 'go_live_checklist', name: 'Go-Live Checklist' },
        { id: 'support_handover', name: 'Support Handover' }
      ]
    },
    'postmortem_reporting': {
      name: '📊 Postmortem & Reporting',
      gates: [
        { id: 'project_retrospective', name: 'Project Retrospective' },
        { id: 'lessons_learned', name: 'Lessons Learned' },
        { id: 'metrics_analysis', name: 'Metrics Analysis' },
        { id: 'roi_analysis', name: 'ROI Analysis' },
        { id: 'success_metrics', name: 'Success Metrics' },
        { id: 'improvement_recommendations', name: 'Improvement Recommendations' },
        { id: 'knowledge_transfer', name: 'Knowledge Transfer' },
        { id: 'project_closure', name: 'Project Closure' },
        { id: 'archive_documentation', name: 'Archive Documentation' },
        { id: 'final_report', name: 'Final Report' }
      ]
    }
  };

  const domainTypes = [
    'software_development', 'ai_machine_learning', 'data_science',
    'social_movement', 'community_building', 'health_wellness',
    'education_learning', 'business_entrepreneurship', 'creative_arts',
    'environmental_sustainability', 'research_innovation'
  ];

  // Domain-based gate presets for intuitive selection
  const domainPresets = {
    'software_development': {
      name: '💻 Software Development',
      gates: [
        'functional_requirements', 'non_functional_requirements', 'user_stories', 'acceptance_criteria',
        'system_architecture', 'technical_design', 'database_design', 'api_specifications', 'security_design',
        'code_implementation', 'unit_testing', 'integration_testing', 'system_testing', 'code_review', 'ci_cd_pipeline',
        'demo_preparation', 'user_acceptance_testing', 'stakeholder_demo',
        'project_retrospective', 'lessons_learned', 'final_report'
      ]
    },
    'ai_machine_learning': {
      name: '🤖 AI/ML Project',
      gates: [
        'problem_statement', 'market_research', 'functional_requirements', 'non_functional_requirements',
        'system_architecture', 'technical_design', 'performance_design',
        'code_implementation', 'unit_testing', 'performance_testing', 'documentation',
        'demo_preparation', 'validation_report', 'stakeholder_demo',
        'metrics_analysis', 'roi_analysis', 'improvement_recommendations'
      ]
    },
    'business_entrepreneurship': {
      name: '🚀 Business/Startup',
      gates: [
        'problem_statement', 'stakeholder_map', 'market_research', 'competitive_benchmark', 'ideation_canvas',
        'functional_requirements', 'risk_assessment', 'project_plan', 'resource_allocation',
        'ui_ux_mockups', 'technical_design',
        'demo_preparation', 'user_acceptance_testing', 'feedback_collection', 'go_live_checklist',
        'roi_analysis', 'success_metrics', 'final_report'
      ]
    },
    'research_innovation': {
      name: '🔬 Research Project',
      gates: [
        'problem_statement', 'stakeholder_map', 'market_research', 'competitive_benchmark',
        'functional_requirements', 'risk_assessment', 'timeline_milestones',
        'technical_design', 'performance_design',
        'code_implementation', 'system_testing', 'documentation',
        'validation_report', 'feedback_collection',
        'metrics_analysis', 'lessons_learned', 'knowledge_transfer', 'final_report'
      ]
    }
  };

  const generateSpecificCriteria = async (gateId, criteriaType, context) => {
    // Set loading state for this specific gate and criteria type
    const loadingKey = `${gateId}_${criteriaType}`;
    setAiLoadingGates(prev => ({ ...prev, [loadingKey]: true }));
    
    try {
      // Find the specific gate information for context
      const findGateInfo = (gateId) => {
        for (const [categoryId, category] of Object.entries(gateCategories)) {
          const gate = category.gates.find(g => g.id === gateId);
          if (gate) {
            return {
              gateName: gate.name,
              categoryName: category.name,
              gateId: gate.id,
              category: categoryId
            };
          }
        }
        return { gateName: gateId, categoryName: 'Unknown', gateId, category: 'unknown' };
      };
      
      const gateInfo = findGateInfo(gateId);
      const domain = context.domain_type || 'technology';
      
      console.log(`🤖 Smart Ollama generating ${criteriaType} for:`, {
        gate: gateInfo.gateName,
        domain: domain,
        criteriaType: criteriaType
      });
      
      // Use Smart Ollama Service for efficient LLM-generated criteria
      const challengeContext = {
        name: context.title || 'Challenge',
        description: context.description || 'Challenge description',
        domain: domain
      };
      
      // Use Smart Ollama Service for efficient LLM-generated criteria
      const criteria = await UniversalAIService.generateETVXCriteria(
        challengeContext,
        gateInfo.gateName,
        criteriaType,
        domain
      );
      
      console.log(`🤖 Smart Ollama ${criteriaType} Generated:`, criteria);
      
      // Format the criteria as a string
      const criteriaText = Array.isArray(criteria) 
        ? criteria.join('\n• ') 
        : criteria;
      
      // Update challenge data with the specific criteria
      setChallengeData(prev => ({
        ...prev,
        etvxCriteria: {
          ...prev.etvxCriteria,
          [gateId]: {
            ...prev.etvxCriteria[gateId],
            [criteriaType]: criteriaText
          }
        },
        aiAssistance: {
          ...prev.aiAssistance,
          suggestions: {
            ...prev.aiAssistance.suggestions,
            [gateId]: {
              ...prev.aiAssistance.suggestions[gateId],
              [criteriaType]: criteriaText
            }
          }
        }
      }));
      
    } catch (error) {
      console.error(`Error generating ${criteriaType} for gate ${gateId}:`, error);
      
      // Fallback with basic criteria
      const fallbackText = `${criteriaType.replace(/([A-Z])/g, ' $1').toLowerCase()} for ${gateId}`;
      setChallengeData(prev => ({
        ...prev,
        etvxCriteria: {
          ...prev.etvxCriteria,
          [gateId]: {
            ...prev.etvxCriteria[gateId],
            [criteriaType]: fallbackText
          }
        }
      }));
    } finally {
      // Clear loading state for this specific gate and criteria type
      setAiLoadingGates(prev => ({ ...prev, [loadingKey]: false }));
    }
  };

  const generateAISuggestions = async (gateId, context) => {
    // Set loading state for this specific gate only
    setAiLoadingGates(prev => ({ ...prev, [gateId]: true }));
    
    try {
      // Find the specific gate information for context
      const findGateInfo = (gateId) => {
        for (const [categoryId, category] of Object.entries(gateCategories)) {
          const gate = category.gates.find(g => g.id === gateId);
          if (gate) {
            return {
              gateName: gate.name,
              categoryName: category.name,
              gateId: gate.id,
              category: categoryId
            };
          }
        }
        return { gateName: gateId, categoryName: 'Unknown', gateId, category: 'unknown' };
      };
      
      const gateInfo = findGateInfo(gateId);
      const domain = context.domain_type || 'technology';
      
      console.log('⚡ Fast generating gate-specific ETVX for:', {
        gate: gateInfo.gateName,
        domain: domain,
        challenge: context.title || 'Challenge'
      });
      
      // FAST: Generate immediate gate-specific ETVX criteria (no AI delay)
      const getGateSpecificETVX = (gateName, domain) => {
        const gateTemplates = {
          'problem_statement': {
            entryCriteria: [
              `Stakeholder interviews scheduled for ${domain} domain`,
              `Market research data available for problem identification`,
              `Business context and constraints documented`
            ],
            taskActivities: [
              `Define specific problem scope in ${domain}`,
              `Identify root causes and pain points`,
              `Document clear problem statement with success criteria`,
              `Validate problem with stakeholders`
            ],
            verificationCriteria: [
              `Problem statement reviewed by domain experts`,
              `Success criteria are measurable and specific`,
              `Stakeholder alignment confirmed on problem scope`
            ],
            exitCriteria: [
              `Problem statement approved by stakeholders`,
              `Success criteria clearly defined and agreed`,
              `Problem scope boundaries established`
            ]
          },
          'database_design': {
            entryCriteria: [
              `Data requirements finalized for ${domain} application`,
              `Performance and scalability requirements defined`,
              `Data security and compliance requirements documented`
            ],
            taskActivities: [
              `Design normalized database schema for ${domain}`,
              `Define entity relationships and constraints`,
              `Plan indexing strategy for performance`,
              `Design data access patterns and APIs`
            ],
            verificationCriteria: [
              `Schema reviewed for normalization and efficiency`,
              `Performance requirements validated through testing`,
              `Security and compliance requirements met`
            ],
            exitCriteria: [
              `Database design approved by technical team`,
              `Implementation plan and scripts ready`,
              `Performance benchmarks established`
            ]
          },
          'user_stories': {
            entryCriteria: [
              `User personas defined for ${domain} application`,
              `User journey maps completed`,
              `Acceptance criteria template established`
            ],
            taskActivities: [
              `Write user stories following INVEST criteria`,
              `Define acceptance criteria for each story`,
              `Prioritize stories based on ${domain} value`,
              `Estimate story complexity and effort`
            ],
            verificationCriteria: [
              `Stories reviewed for clarity and completeness`,
              `Acceptance criteria are testable and specific`,
              `Product owner approval on story priorities`
            ],
            exitCriteria: [
              `User stories approved and ready for development`,
              `Sprint backlog prioritized and estimated`,
              `Definition of done established`
            ]
          }
        };
        
        // Get specific template or create dynamic one
        const template = gateTemplates[gateId] || {
          entryCriteria: [
            `Prerequisites and inputs ready for ${gateName}`,
            `Required resources and tools available for ${domain}`,
            `Stakeholder alignment on ${gateName} objectives`
          ],
          taskActivities: [
            `Execute ${gateName} systematic methodology`,
            `Apply ${domain}-specific best practices`,
            `Document deliverables and outcomes`,
            `Validate results with quality standards`
          ],
          verificationCriteria: [
            `${gateName} deliverables meet quality standards`,
            `${domain} compliance requirements satisfied`,
            `Stakeholder review and approval completed`
          ],
          exitCriteria: [
            `${gateName} objectives fully achieved`,
            `All deliverables approved and documented`,
            `Ready to proceed to next gate`
          ]
        };
        
        return template;
      };
      
      // Generate immediate gate-specific ETVX (no AI delay)
      const etvxCriteria = getGateSpecificETVX(gateInfo.gateName, domain);
      
      console.log('⚡ Fast ETVX Generated:', etvxCriteria);
      
      // Extract ETVX criteria from processed response
      const suggestions = {
        entryCriteria: Array.isArray(etvxCriteria.entryCriteria) 
          ? etvxCriteria.entryCriteria.join('\n• ') 
          : (etvxCriteria.entryCriteria || `Entry criteria for ${gateInfo.gateName}`),
        taskActivities: Array.isArray(etvxCriteria.taskActivities)
          ? etvxCriteria.taskActivities.join('\n• ')
          : (etvxCriteria.taskActivities || `Task activities for ${gateInfo.gateName}`),
        verificationCriteria: Array.isArray(etvxCriteria.verificationCriteria)
          ? etvxCriteria.verificationCriteria.join('\n• ')
          : (etvxCriteria.verificationCriteria || `Verification criteria for ${gateInfo.gateName}`),
        exitCriteria: Array.isArray(etvxCriteria.exitCriteria)
          ? etvxCriteria.exitCriteria.join('\n• ')
          : (etvxCriteria.exitCriteria || `Exit criteria for ${gateInfo.gateName}`)
      };
      
      // Update challenge data with AI-generated ETVX criteria
      setChallengeData(prev => ({
        ...prev,
        etvxCriteria: {
          ...prev.etvxCriteria,
          [gateId]: suggestions
        },
        aiAssistance: {
          ...prev.aiAssistance,
          suggestions: { ...prev.aiAssistance.suggestions, [gateId]: suggestions }
        }
      }));
      
    } catch (error) {
      console.error('AI ETVX generation error:', error);
      // Fallback to basic suggestions if AI fails
      const fallbackSuggestions = {
        entryCriteria: `Entry criteria for ${gateId} in ${context.domain_type || 'this domain'}`,
        taskActivities: `Task activities for systematic execution`,
        verificationCriteria: `Verification methods and quality checks`,
        exitCriteria: `Completion criteria and deliverables`
      };
      
      setChallengeData(prev => ({
        ...prev,
        etvxCriteria: {
          ...prev.etvxCriteria,
          [gateId]: fallbackSuggestions
        }
      }));
    } finally {
      // Clear loading state for this specific gate only
      setAiLoadingGates(prev => ({ ...prev, [gateId]: false }));
    }
  };

  const generateXMLFromData = () => {
    // Helper function to find gate name from categories
    const findGateName = (gateId) => {
      for (const [categoryId, category] of Object.entries(gateCategories)) {
        const gate = category.gates.find(g => g.id === gateId);
        if (gate) {
          return { name: gate.name, category: categoryId };
        }
      }
      return { name: gateId, category: 'unknown' };
    };

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<NexusProject xmlns="http://nexus.platform/universal" id="${Date.now()}" version="1.0">
  <metadata>
    <title>${challengeData.metadata.title}</title>
    <description>${challengeData.metadata.description}</description>
    <created_by>current_user</created_by>
    <created_date>${new Date().toISOString()}</created_date>
    <last_updated>${new Date().toISOString()}</last_updated>
    <status>declared</status>
    <tags>
      ${(challengeData.metadata.tags || []).map(tag => `<tag>${tag}</tag>`).join('\n      ')}
    </tags>
  </metadata>
  <domain>
    <domain_type>${challengeData.metadata.domain_type}</domain_type>
    <domain_name>${challengeData.metadata.title}</domain_name>
    <impact_scale>medium</impact_scale>
    <time_horizon>medium_term</time_horizon>
    <complexity_level>moderate</complexity_level>
  </domain>
  <gates>
    ${(challengeData.selectedGates || []).map(gateId => {
      const gateInfo = findGateName(gateId);
      return `
    <gate id="${gateId}" sequence="1">
      <gate_info>
        <name>${gateInfo.name}</name>
        <phase>${gateInfo.category}</phase>
      </gate_info>
      <etvx>
        <entry_criteria>
          <criterion>${challengeData.etvxCriteria[gateId]?.entryCriteria || ''}</criterion>
        </entry_criteria>
        <task_activities>
          <activity>${challengeData.etvxCriteria[gateId]?.taskActivities || ''}</activity>
        </task_activities>
        <verification_criteria>
          <criterion>${challengeData.etvxCriteria[gateId]?.verificationCriteria || ''}</criterion>
        </verification_criteria>
        <exit_criteria>
          <criterion>${challengeData.etvxCriteria[gateId]?.exitCriteria || ''}</criterion>
        </exit_criteria>
      </etvx>
    </gate>`;
    }).join('')}
  </gates>
</NexusProject>`;
    return xml;
  };

  const handleNext = async () => {
    if (activeStep === 2) {
      // Sprint 2: Check RBAC permissions before creating
      if (!canCreateChallenge) {
        notificationService.addNotification({
          type: 'error',
          title: 'Permission Denied',
          message: 'You do not have permission to create challenges',
          icon: 'error'
        });
        return;
      }

      try {
        // Generate final XML and create Universal Challenge Quadruplet
        const xml = generateXMLFromData();
        
        // Create challenge using Universal Challenge Quadruplet System
        const quadrupletData = {
          challenge: {
            name: challengeData.metadata.title,
            description: challengeData.metadata.description,
            domain: challengeData.metadata.domain_type,
            type: 'problem', // Default type
            scope: 'team', // Default scope
            gates: (challengeData.selectedGates || []).map(gateId => {
              const etvx = challengeData.etvxCriteria[gateId] || {};
              return {
                id: gateId,
                name: gateId.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
                phase: '5.1', // Default phase
                status: 'pending',
                etvx: {
                  entry: etvx.entry || [],
                  tasks: etvx.tasks || [],
                  verification: etvx.verification || [],
                  exit: etvx.exit || []
                }
              };
            }),
            timeline: {},
            tags: [challengeData.metadata.domain_type],
            visibility: 'draft' // Start as draft per RBAC rules
          },
          metadata: {
            createdBy: currentUser?.id || currentUser?.username || 'unknown'
          }
        };

        const challengeQuadruplet = new ChallengeQuadruplet(quadrupletData);

        // Legacy format for backward compatibility
        const legacyChallenge = {
          id: challengeQuadruplet.data.challenge.id,
          name: challengeData.metadata.title,
          domain: challengeData.metadata.domain_type,
          xml: xml,
          xsd: '/nexus_universal.xsd',
          lifecycle_phase: 'instantiated',
          gates: challengeData.selectedGates || [],
          etvx: challengeData.etvxCriteria || {},
          quadruplet: challengeQuadruplet.exportQuadruplet(), // Sprint 2: Add quadruplet data
          rbac: {
            creator: currentUser?.id || currentUser?.username,
            visibility: 'draft',
            permissions: {
              read: [currentUser?.id || currentUser?.username, 'suresundar'],
              write: [currentUser?.id || currentUser?.username, 'suresundar'],
              admin: ['suresundar']
            }
          }
        };

        // Record activity in user profile
        if (userProfile) {
          await authService.updateUserProfile({
            activityHistory: {
              challengesCreated: (userProfile.data.activityHistory?.challengesCreated || 0) + 1
            }
          });
        }

        // Send notification
        await notificationService.addNotification({
          type: 'success',
          title: 'Challenge Created',
          message: `Challenge "${challengeData.metadata.title}" created successfully`,
          icon: 'success',
          category: 'challenge'
        });

        console.log('✅ Challenge created with Universal Quadruplet System and RBAC');
        
        onChallengeCreated(legacyChallenge);
        onClose();
      } catch (error) {
        console.error('❌ Challenge creation failed:', error);
        await notificationService.addNotification({
          type: 'error',
          title: 'Challenge Creation Failed',
          message: error.message || 'Failed to create challenge',
          icon: 'error'
        });
      }
    } else {
      setActiveStep(prev => prev + 1);
    }
  };

  const renderStepContent = () => {
    switch (activeStep) {
      case 0: // 5.1 Declare
        return (
          <Box>
            <Typography variant="h6" gutterBottom>🎯 Declare Your Challenge</Typography>
            <Grid container spacing={3}>
              <Grid size={12}>
                <TextField
                  fullWidth
                  label="Challenge Title"
                  value={challengeData.metadata.title}
                  onChange={(e) => setChallengeData(prev => ({
                    ...prev,
                    metadata: { ...prev.metadata, title: e.target.value }
                  }))}
                />
              </Grid>
              <Grid size={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={4}
                  label="Challenge Description"
                  value={challengeData.metadata.description}
                  onChange={(e) => setChallengeData(prev => ({
                    ...prev,
                    metadata: { ...prev.metadata, description: e.target.value }
                  }))}
                />
              </Grid>
              <Grid size={12}>
                <FormControl fullWidth>
                  <InputLabel>Domain Type</InputLabel>
                  <Select
                    value={challengeData.metadata.domain_type}
                    onChange={(e) => setChallengeData(prev => ({
                      ...prev,
                      metadata: { 
                        ...prev.metadata, 
                        domain_type: e.target.value,
                        tags: [e.target.value] // Automatically add domain as tag
                      }
                    }))}
                  >
                    {domainTypes.map(domain => (
                      <MenuItem key={domain} value={domain}>
                        {domain.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </Box>
        );

      case 1: // 5.2 Define
        return (
          <Box>
            <Typography variant="h6" gutterBottom>📋 Define Applicable Gates</Typography>
            <Typography variant="body2" sx={{ mb: 2, opacity: 0.8 }}>
              Select from 50 gates across 6 categories - choose only what applies to your challenge
            </Typography>

            {/* Quick Selection Controls */}
            <Box sx={{ mb: 3, p: 2, bgcolor: 'rgba(14, 99, 156, 0.1)', borderRadius: 2 }}>
              <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>🚀 Quick Selection</Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => {
                    const allGates = Object.values(gateCategories).flatMap(cat => cat.gates.map(g => g.id));
                    setChallengeData(prev => ({ ...prev, selectedGates: allGates }));
                  }}
                >
                  Select All (50)
                </Button>
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => setChallengeData(prev => ({ ...prev, selectedGates: [] }))}
                >
                  Clear All
                </Button>
                {Object.entries(gateCategories).map(([catId, category]) => (
                  <Button
                    key={catId}
                    size="small"
                    variant="outlined"
                    onClick={() => {
                      const categoryGates = category.gates.map(g => g.id);
                      const newSelected = [...new Set([...challengeData.selectedGates, ...categoryGates])];
                      setChallengeData(prev => ({ ...prev, selectedGates: newSelected }));
                    }}
                  >
                    + {category.name.split(' ')[1]} ({category.gates.length})
                  </Button>
                ))}
              </Box>

              {/* Domain-Based Presets */}
              <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>🎯 Domain Presets</Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {Object.entries(domainPresets).map(([domainId, preset]) => (
                  <Button
                    key={domainId}
                    size="small"
                    variant={challengeData.metadata.domain_type === domainId ? 'contained' : 'outlined'}
                    onClick={() => {
                      setChallengeData(prev => ({ ...prev, selectedGates: preset.gates }));
                    }}
                    sx={{ 
                      bgcolor: challengeData.metadata.domain_type === domainId ? '#0e639c' : 'transparent',
                      '&:hover': { bgcolor: challengeData.metadata.domain_type === domainId ? '#1177bb' : 'rgba(14, 99, 156, 0.1)' }
                    }}
                  >
                    {preset.name} ({preset.gates.length})
                  </Button>
                ))}
              </Box>
            </Box>
            {Object.entries(gateCategories).map(([categoryId, category]) => (
              <Accordion key={categoryId} sx={{ mb: 2 }}>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Typography variant="h6">{category.name} ({category.gates.length} gates)</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Grid container spacing={2}>
                    {category.gates.map(gate => (
                      <Grid xs={12} sm={6} md={4} key={gate.id}>
                        <Box
                          sx={{
                            p: 2,
                            border: challengeData.selectedGates.includes(gate.id) 
                              ? '2px solid #0e639c' : '1px solid rgba(255,255,255,0.3)',
                            borderRadius: 2,
                            cursor: 'pointer',
                            bgcolor: challengeData.selectedGates.includes(gate.id) 
                              ? 'rgba(14, 99, 156, 0.1)' : 'transparent',
                            minHeight: 80,
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between'
                          }}
                          onClick={() => {
                            const newSelected = challengeData.selectedGates.includes(gate.id)
                              ? challengeData.selectedGates.filter(id => id !== gate.id)
                              : [...challengeData.selectedGates, gate.id];
                            setChallengeData(prev => ({ ...prev, selectedGates: newSelected }));
                          }}
                        >
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>{gate.name}</Typography>
                          {challengeData.selectedGates.includes(gate.id) && (
                            <CheckCircle sx={{ color: '#0e639c', alignSelf: 'flex-end' }} />
                          )}
                        </Box>
                      </Grid>
                    ))}
                  </Grid>
                </AccordionDetails>
              </Accordion>
            ))}
            <Typography variant="body2" sx={{ mt: 2, opacity: 0.7 }}>
              Selected: {challengeData.selectedGates.length} gates
            </Typography>
          </Box>
        );

      case 2: // 5.3 Instantiate
        return (
          <Box>
            <Typography variant="h6" gutterBottom>⚡ Instantiate ETVX Criteria</Typography>
            <Typography variant="body2" sx={{ mb: 2, opacity: 0.8 }}>
              Define ETVX criteria for your {challengeData.selectedGates.length} selected gates
            </Typography>
            {challengeData.selectedGates.map(gateId => {
              // Find gate name from all categories
              let gateName = gateId;
              let categoryName = '';
              Object.entries(gateCategories).forEach(([catId, category]) => {
                const gate = category.gates.find(g => g.id === gateId);
                if (gate) {
                  gateName = gate.name;
                  categoryName = category.name;
                }
              });
              
              return (
                <Accordion key={gateId} sx={{ mb: 2 }}>
                  <AccordionSummary 
                    expandIcon={<ExpandMoreIcon />}
                    sx={{ 
                      '& .MuiAccordionSummary-content': { 
                        alignItems: 'center',
                        justifyContent: 'space-between'
                      }
                    }}
                  >
                    <Box>
                      <Typography variant="subtitle1">{gateName}</Typography>
                      <Typography variant="caption" sx={{ opacity: 0.7 }}>{categoryName}</Typography>
                    </Box>
                    <Tooltip title="AI Assist for ETVX Criteria">
                      <IconButton
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          generateAISuggestions(gateId, challengeData.metadata);
                        }}
                        sx={{ 
                          ml: 'auto', 
                          mr: 2,
                          color: '#0e639c',
                          '&:hover': { bgcolor: 'rgba(14, 99, 156, 0.1)' }
                        }}
                      >
                        {aiLoadingGates[gateId] ? <CircularProgress size={20} /> : <MagicIcon />}
                      </IconButton>
                    </Tooltip>
                  </AccordionSummary>
                  <AccordionDetails>
                    <Grid container spacing={2}>
                      {[
                        { key: 'entryCriteria', label: 'Entry Criteria', icon: '🚪', tooltip: 'AI Assist for Entry Criteria' },
                        { key: 'taskActivities', label: 'Task Activities', icon: '⚡', tooltip: 'AI Assist for Task Activities' },
                        { key: 'verificationCriteria', label: 'Verification Criteria', icon: '✅', tooltip: 'AI Assist for Verification Criteria' },
                        { key: 'exitCriteria', label: 'Exit Criteria', icon: '🎯', tooltip: 'AI Assist for Exit Criteria' }
                      ].map(({ key: criterion, label, icon, tooltip }) => (
                        <Grid xs={12} md={6} key={criterion}>
                          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                            <Typography variant="subtitle2" sx={{ flexGrow: 1 }}>
                              {icon} {label}
                            </Typography>
                            <Tooltip title={tooltip}>
                              <IconButton
                                size="small"
                                onClick={() => generateSpecificCriteria(gateId, criterion, challengeData.metadata)}
                                sx={{ 
                                  color: '#0e639c',
                                  '&:hover': { bgcolor: 'rgba(14, 99, 156, 0.1)' }
                                }}
                              >
                                {aiLoadingGates[`${gateId}_${criterion}`] ? <CircularProgress size={16} /> : <MagicIcon />}
                              </IconButton>
                            </Tooltip>
                          </Box>
                          <TextField
                            fullWidth
                            multiline
                            rows={3}
                            value={challengeData.etvxCriteria[gateId]?.[criterion] || ''}
                            onChange={(e) => setChallengeData(prev => ({
                              ...prev,
                              etvxCriteria: {
                                ...prev.etvxCriteria,
                                [gateId]: {
                                  ...prev.etvxCriteria[gateId],
                                  [criterion]: e.target.value
                                }
                              }
                            }))}
                            placeholder={challengeData.aiAssistance.suggestions[gateId]?.[criterion] || `Define ${label.toLowerCase()} for ${gateName}...`}
                          />
                        </Grid>
                      ))}
                    </Grid>
                  </AccordionDetails>
                </Accordion>
              );
            })}
          </Box>
        );

      default:
        return null;
    }
  };

  // Sprint 2: RBAC Authorization Check
  if (open && !canCreateChallenge) {
    return (
      <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Typography variant="h5" color="error">🚫 Access Denied</Typography>
        </DialogTitle>
        <DialogContent>
          <Alert severity="error" sx={{ mb: 2 }}>
            <Typography variant="body1">
              You do not have permission to create challenges.
            </Typography>
            <Typography variant="body2" sx={{ mt: 1, opacity: 0.8 }}>
              {currentUser ? 
                `User: ${currentUser.username} - Role: Viewer` : 
                'Please log in to create challenges'
              }
            </Typography>
          </Alert>
          <Typography variant="body2" sx={{ mt: 2 }}>
            <strong>Available permissions:</strong>
            <br />• Admin (suresundar): Full access to create, edit, and manage all challenges
            <br />• Creator: Create and manage own challenges
            <br />• Reviewer: Review and approve challenges
            <br />• Viewer: Read-only access to published challenges
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} variant="contained">
            Close
          </Button>
        </DialogActions>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
      <DialogTitle>
        <Box>
          <Typography variant="h5">🚀 NEXUS Challenge Creator</Typography>
          <Typography variant="body2" sx={{ opacity: 0.8 }}>
            XSD-Driven Challenge Creation with AI-Assisted ETVX Methodology
          </Typography>
          {/* Sprint 2: Display user and permission info */}
          {currentUser && (
            <Chip
              label={`Creating as: ${currentUser.username} ${currentUser.username === 'suresundar' ? '(Admin)' : '(Creator)'}`}
              size="small"
              color="primary"
              sx={{ mt: 1 }}
            />
          )}
        </Box>
      </DialogTitle>
      <DialogContent>
        <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        {renderStepContent()}

        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
          <Button
            disabled={activeStep === 0}
            onClick={() => setActiveStep(prev => prev - 1)}
          >
            Back
          </Button>
          <Button
            variant="contained"
            onClick={handleNext}
            disabled={
              (activeStep === 0 && (!challengeData.metadata.title || !challengeData.metadata.domain_type)) ||
              (activeStep === 1 && challengeData.selectedGates.length === 0) ||
              (activeStep === 2 && challengeData.selectedGates.length === 0)
            }
          >
            {activeStep === 2 ? '🚀 Create Challenge' : 'Next'}
          </Button>
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default XSDChallengeCreator;
