/**
 * Challenge Viewer - Intuitive UI/UX for XSD-driven challenges
 * Data Flow: XSD → XML → XSL → JSON → React.js Glassmorphic UI/UX
 * Users see beautiful forms, not raw XML/JSON
 */

import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Card, CardContent, Chip, Button, TextField,
  Accordion, AccordionSummary, AccordionDetails, Grid, LinearProgress,
  Stepper, Step, StepLabel, StepContent, IconButton, Tooltip, Divider,
  Avatar, Badge, CircularProgress, Dialog, DialogTitle, DialogContent,
  DialogActions, List, ListItem, ListItemText, ListItemSecondaryAction,
  Alert
} from '@mui/material';
import {
  ExpandMore, Edit, Save, Cancel, PlayArrow, CheckCircle,
  Schedule, Assignment, Visibility, ExitToApp, AutoAwesome,
  TrendingUp, Timeline, Category, CloudSync, Error as ErrorIcon,
  OpenInNew, Add, Delete
} from '@mui/icons-material';
import { xmlToJson, jsonToXml, GATE_CATEGORIES } from '../utils/challengeTransformers';
import UniversalAIService from '../services/UniversalAIService';
import NexusEconomyService from '../services/NexusEconomyService';
import EventManagementService from '../services/EventManagementService';
import TeamManagementService from '../services/TeamManagementService';
import authService from '../services/AuthService';
import notificationService from '../services/NotificationService';
import ChallengeQuadruplet from '../models/ChallengeQuadruplet';

const ChallengeViewer = ({ challenge, onSave, onUpdate, onDocumentOpen }) => {
  // Early return if no challenge data
  if (!challenge && process.env.NODE_ENV === 'development') {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Alert severity="warning">
          No challenge data provided to ChallengeViewer
        </Alert>
      </Box>
    );
  }
  const [editMode, setEditMode] = useState(false);
  const [activeGateStep, setActiveGateStep] = useState(0);
  const [activeSection, setActiveSection] = useState('metadata');
  const [aiLoadingGates, setAiLoadingGates] = useState({}); // Gate-specific AI loading state
  const [gateGuidance, setGateGuidance] = useState({}); // Store AI-generated guidance
  
  // ETVX Gate Management integration
  const [challengeGateData, setChallengeGateData] = useState(null);
  const [gateLoading, setGateLoading] = useState(true);
  const [selectedGate, setSelectedGate] = useState(null);
  const [gateFilter, setGateFilter] = useState('all');
  
  // Auto-save functionality
  const [autoSaveStatus, setAutoSaveStatus] = useState('saved'); // 'saving', 'saved', 'error'
  const [unsavedChanges, setUnsavedChanges] = useState(false);

  // Sprint 2: RBAC and Lifecycle Management
  const [currentUser, setCurrentUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [canEdit, setCanEdit] = useState(false);
  const [canApprove, setCanApprove] = useState(false);
  const [challengeQuadruplet, setChallengeQuadruplet] = useState(null);
  const [lifecyclePhase, setLifecyclePhase] = useState('5.1');
  const [visibilityState, setVisibilityState] = useState('draft');
  const [lastSaved, setLastSaved] = useState(new Date());
  const [etvxEditorOpen, setEtvxEditorOpen] = useState(false);
  const [editingGate, setEditingGate] = useState(null);
  const [etvxForm, setEtvxForm] = useState({
    entryCriteria: [],
    taskCriteria: [],
    verificationCriteria: [],
    exitCriteria: []
  });

  // Transform XML to JSON for React-friendly UI/UX
  const [jsonData, setJsonData] = useState(() => {
    // Safety check: ensure challenge exists before transforming
    if (!challenge) {
      console.warn('ChallengeViewer: challenge prop is undefined');
      return xmlToJson({}); // Create empty challenge structure
    }
    return xmlToJson(challenge);
  });

  // Update jsonData when challenge prop changes
  useEffect(() => {
    if (challenge) {
      setJsonData(xmlToJson(challenge));
      setLastSaved(new Date());
      setUnsavedChanges(false);
    }
  }, [challenge]);

  // Sprint 2: Initialize RBAC and lifecycle management
  useEffect(() => {
    const initializeRBACAndLifecycle = async () => {
      try {
        const user = authService.getUser();
        const profile = await authService.getUserProfile();
        
        setCurrentUser(user);
        setUserProfile(profile);

        // Initialize challenge quadruplet if available
        if (challenge?.quadruplet) {
          const quadruplet = new ChallengeQuadruplet(challenge.quadruplet);
          setChallengeQuadruplet(quadruplet);
          setLifecyclePhase(quadruplet.data.metadata.lifecycle.currentPhase);
          setVisibilityState(quadruplet.data.challenge.visibility);
        } else {
          // Legacy challenge - create minimal quadruplet
          const legacyQuadruplet = new ChallengeQuadruplet({
            challenge: {
              name: challenge?.name || 'Legacy Challenge',
              domain: challenge?.domain || 'technology',
              visibility: challenge?.rbac?.visibility || 'published'
            },
            metadata: {
              createdBy: challenge?.rbac?.creator || 'unknown'
            }
          });
          setChallengeQuadruplet(legacyQuadruplet);
          setVisibilityState(challenge?.rbac?.visibility || 'published');
        }

        // Check RBAC permissions
        if (user) {
          const userId = user.id || user.username;
          
          // Admin has full access
          if (user.username === 'suresundar') {
            setCanEdit(true);
            setCanApprove(true);
          }
          // Creator can edit their own challenges
          else if (challenge?.rbac?.creator === userId) {
            setCanEdit(true);
            setCanApprove(false);
          }
          // Others have read-only for published challenges
          else if (challenge?.rbac?.visibility === 'published') {
            setCanEdit(false);
            setCanApprove(false);
          }
          else {
            setCanEdit(false);
            setCanApprove(false);
          }
        }

        console.log('✅ RBAC and lifecycle initialized for challenge:', challenge?.name);
      } catch (error) {
        console.error('❌ RBAC/lifecycle initialization failed:', error);
      }
    };

    if (challenge) {
      initializeRBACAndLifecycle();
    }
  }, [challenge]);

  // Update JSON data when challenge prop changes (this is a duplicate - remove it since we already have one above)
  // useEffect(() => {
  //   setJsonData(xmlToJson(challenge));
  //   setLastSaved(new Date());
  //   setUnsavedChanges(false);
  // }, [challenge]);

  // Load challenge-specific ETVX gate data
  useEffect(() => {
    const loadChallengeGateData = async () => {
      try {
        setGateLoading(true);
        // For NEXUS Platform challenge, load from meta_gates.json for comprehensive gate data
        if (challenge?.id === 'cid_1_nexus_platform' || challenge?.name?.includes('NEXUS Platform')) {
          try {
            const response = await fetch('/cid_1_nexus_platform/suresundar/data/meta_gates.json');
            if (response.ok) {
              const metaData = await response.json();
              // Transform meta_gates.json format to project data format
              const gateData = {
                projectId: challenge?.id || 'cid_1_nexus_platform',
                metadata: {
                  title: challenge?.name || 'NEXUS Platform Development',
                  description: metaData.meta_info?.description || 'Universal systematic methodology platform',
                  status: 'active'
                },
                totalGates: metaData.meta_info?.total_gates || 30,
                completedGates: metaData.meta_info?.completed_gates || 7,
                gates: (metaData.gates || []).map(gate => ({
                  ...gate,
                  // Normalize gate_info to gateInfo for compatibility
                  gateInfo: gate.gate_info || gate.gateInfo,
                  // Normalize etvx_criteria to etvxCriteria for compatibility
                  etvxCriteria: gate.etvx_criteria || gate.etvxCriteria,
                  // Add mock submission data for completed gates
                  deliverables: (gate.deliverables || []).map(deliverable => ({
                    ...deliverable,
                    deliverableInfo: {
                      name: deliverable.name,
                      description: deliverable.file_path,
                      deliverableType: deliverable.type?.toLowerCase()
                    },
                    // Add submission data for completed gates (first 7 gates)
                    ...(gate.sequence <= 7 ? {
                      submissionData: {
                        score: 85 + Math.floor(Math.random() * 15), // Random score 85-100
                        feedback: `Gate ${gate.sequence} completed successfully`,
                        submittedDate: new Date(Date.now() - (8 - gate.sequence) * 24 * 60 * 60 * 1000).toISOString()
                      }
                    } : {})
                  }))
                }))
              };
              setChallengeGateData(gateData);
              return;
            }
          } catch (error) {
            console.log('Failed to load meta_gates.json, falling back to project JSON');
          }
        }
        
        // For other challenges, use their specific gate configuration
        const fallbackData = {
          projectId: challenge?.id || 'default',
          metadata: {
            title: challenge?.name || 'Challenge',
            description: challenge?.description || 'Challenge execution',
            status: 'active'
          },
          totalGates: 20,
          completedGates: 3,
          gates: jsonData.gates?.selected?.slice(0, 5).map((gateId, index) => ({
            id: gateId,
            sequence: index + 1,
            gateInfo: {
              name: gateId.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
              description: `Gate ${index + 1} for ${challenge?.name || 'Challenge'}`,
              phase: index < 3 ? 'Active' : 'Pending',
              estimatedDuration: 'P5D',
              difficultyLevel: 'intermediate'
            },
            deliverables: index < 3 ? [{
              id: `DEL-${index + 1}`,
              deliverableInfo: { name: `Deliverable ${index + 1}`, description: 'Completed deliverable' },
              submissionData: { score: 90, feedback: 'Good work' }
            }] : []
          })) || []
        };
        setChallengeGateData(fallbackData);
      } catch (error) {
        console.error('Error loading challenge gate data:', error);
      } finally {
        setGateLoading(false);
      }
    };

    if (challenge) {
      loadChallengeGateData();
    }
  }, [challenge, jsonData.gates?.selected]);

  // Auto-save effect with debouncing
  useEffect(() => {
    if (!editMode || !unsavedChanges) return;

    const autoSaveTimer = setTimeout(async () => {
      try {
        setAutoSaveStatus('saving');
        console.log('🔄 Auto-saving challenge...');
        
        // Convert JSON back to XML format for saving
        const updatedChallenge = jsonToXml(jsonData);
        
        if (onUpdate) {
          await onUpdate(updatedChallenge);
        }
        
        setAutoSaveStatus('saved');
        setUnsavedChanges(false);
        setLastSaved(new Date());
        console.log('✅ Auto-save completed');
        
      } catch (error) {
        console.error('❌ Auto-save failed:', error);
        setAutoSaveStatus('error');
      }
    }, 2000); // 2 second debounce

    return () => clearTimeout(autoSaveTimer);
  }, [jsonData, editMode, unsavedChanges, onUpdate]);

  // Complete 12-stage challenge lifecycle with economic integration
  const lifecyclePhases = [
    { id: '5.1', name: '5.1 Declare', icon: Assignment, color: '#2196f3', cost: 10, description: 'Announce challenge idea' },
    { id: '5.2', name: '5.2 Define', icon: Edit, color: '#ff9800', cost: 0, description: 'Define requirements and criteria' },
    { id: '5.3', name: '5.3 Design', icon: Category, color: '#9c27b0', cost: 0, description: 'Design challenge framework' },
    { id: '5.4', name: '5.4 Instantiate', icon: PlayArrow, color: '#4caf50', cost: 25, description: 'Set up challenge with bounty' },
    { id: '5.5', name: '5.5 Publish', icon: Visibility, color: '#2196f3', cost: 5, description: 'Make challenge public' },
    { id: '5.6', name: '5.6 Register', icon: TrendingUp, color: '#ff5722', cost: 15, description: 'Participants register' },
    { id: '5.7', name: '5.7 Execute', icon: Timeline, color: '#009688', cost: 0, description: 'Active solution development' },
    { id: '5.8', name: '5.8 Submit', icon: CloudSync, color: '#795548', cost: 5, description: 'Submit solutions' },
    { id: '5.9', name: '5.9 Evaluate', icon: AutoAwesome, color: '#3f51b5', cost: 20, description: 'AI and peer evaluation' },
    { id: '5.10', name: '5.10 Rank', icon: TrendingUp, color: '#e91e63', cost: 0, description: 'Rank and score solutions' },
    { id: '5.11', name: '5.11 Award', icon: CheckCircle, color: '#4caf50', cost: 0, description: 'Distribute rewards' },
    { id: '5.12', name: '5.12 Archive', icon: Schedule, color: '#607d8b', cost: 0, description: 'Complete and archive' }
  ];

  const handleSave = () => {
    // Convert JSON back to XML format (JSON → XML transformation)
    const updatedChallenge = jsonToXml(jsonData);
    onSave?.(updatedChallenge);
    setEditMode(false);
  };

  // Sprint 2: Enhanced lifecycle advancement with RBAC and notifications
  const advanceLifecyclePhase = async (nextPhaseId, userId) => {
    try {
      // Sprint 2: Check RBAC permissions
      if (!canEdit && !canApprove) {
        throw new Error('You do not have permission to advance this challenge lifecycle');
      }

      const currentPhase = lifecyclePhases.find(phase => 
        jsonData.lifecycle?.phases?.find(p => p.id === phase.id && p.status === 'active')
      );
      const nextPhase = lifecyclePhases.find(phase => phase.id === nextPhaseId);
      
      if (!nextPhase) {
        throw new Error('Invalid phase transition');
      }

      // Sprint 2: Update challenge quadruplet lifecycle
      if (challengeQuadruplet) {
        challengeQuadruplet.updateLifecyclePhase(nextPhaseId);
        setLifecyclePhase(nextPhaseId);
      }

      // Process economic transaction if there's a cost
      if (nextPhase.cost > 0) {
        await NexusEconomyService.processTransaction({
          fromUserId: userId,
          toUserId: 'platform',
          amount: nextPhase.cost,
          type: `challenge_${nextPhase.id.replace('.', '_')}`,
          description: `${nextPhase.name}: ${nextPhase.description}`,
          eventId: jsonData.eventId || null,
          challengeId: jsonData.metadata?.id || null,
          feeType: 'platform'
        });
      }

      // Update challenge lifecycle in jsonData
      const updatedPhases = jsonData.lifecycle?.phases?.map(phase => ({
        ...phase,
        status: phase.id === nextPhaseId ? 'active' : 
                lifecyclePhases.findIndex(p => p.id === phase.id) < 
                lifecyclePhases.findIndex(p => p.id === nextPhaseId) ? 'completed' : 'pending'
      })) || [];

      updateJsonData('lifecycle.currentPhase', nextPhaseId);
      updateJsonData('lifecycle.phases', updatedPhases);

      // Sprint 2: Record activity and send notification
      if (userProfile) {
        await authService.updateUserProfile({
          activityHistory: {
            gatesApproved: (userProfile.data.activityHistory?.gatesApproved || 0) + 1
          }
        });
      }

      await notificationService.addNotification({
        type: 'success',
        title: 'Lifecycle Advanced',
        message: `Challenge "${challenge?.name}" advanced to ${nextPhase.name}`,
        icon: 'success',
        category: 'challenge'
      });

      console.log(`📊 Challenge advanced to ${nextPhase.name} (Cost: ${nextPhase.cost} NXC)`);
      return nextPhase;

    } catch (error) {
      console.error('❌ Lifecycle advancement failed:', error);
      
      // Sprint 2: Send error notification
      await notificationService.addNotification({
        type: 'error',
        title: 'Lifecycle Advancement Failed',
        message: error.message || 'Failed to advance challenge lifecycle',
        icon: 'error'
      });
      
      throw error;
    }
  };

  const updateJsonData = (path, value) => {
    setJsonData(prev => {
      const newData = { ...prev };
      const keys = path.split('.');
      let current = newData;
      
      for (let i = 0; i < keys.length - 1; i++) {
        current = current[keys[i]];
      }
      current[keys[keys.length - 1]] = value;
      
      return newData;
    });
    
    // Mark as having unsaved changes for auto-save
    if (editMode) {
      setUnsavedChanges(true);
      setAutoSaveStatus('saving');
    }
  };

  const generateSpecificCriteria = async (gateId, criteriaType) => {
    // Set loading state for this specific gate and criteria type
    const loadingKey = `${gateId}_${criteriaType}`;
    setAiLoadingGates(prev => ({ ...prev, [loadingKey]: true }));
    
    try {
      console.log(`🤖 AI generating ${criteriaType} for gate:`, gateId);
      
      // Use Universal AI Service for actual AI generation (OpenAI → Claude → Ollama)
      const domain = jsonData.metadata?.domain || 'technology';
      const gateName = gateId.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
      
      const challengeContext = {
        name: jsonData.metadata?.title || 'Challenge',
        description: jsonData.metadata?.description || 'Challenge execution',
        domain: domain
      };

      // Generate actual AI-powered ETVX criteria using OpenAI → Claude → Ollama
      const specificCriteria = await UniversalAIService.generateETVXCriteria(
        challengeContext,
        gateName,
        criteriaType,
        domain
      );
      
      console.log(`🤖 AI-powered ${criteriaType} Generated:`, specificCriteria);
      
      // Format the criteria as a string
      const criteriaText = Array.isArray(specificCriteria) 
        ? specificCriteria.join('\n• ') 
        : specificCriteria;
      
      // Update JSON data with the specific criteria
      updateJsonData(`etvx.${gateId}.${criteriaType}.description`, criteriaText);
      
      // Update the ETVX form state if this gate is currently being edited
      if (editingGate && editingGate.id === gateId) {
        const criteriaArray = Array.isArray(specificCriteria) ? specificCriteria : [specificCriteria];
        
        setEtvxForm(prev => {
          const newForm = { ...prev };
          switch (criteriaType) {
            case 'entry_criteria':
              newForm.entryCriteria = criteriaArray;
              break;
            case 'task_criteria':
              newForm.taskCriteria = criteriaArray;
              break;
            case 'verification_criteria':
              newForm.verificationCriteria = criteriaArray;
              break;
            case 'exit_criteria':
              newForm.exitCriteria = criteriaArray;
              break;
            default:
              break;
          }
          return newForm;
        });
        
        console.log(`✅ Updated ${criteriaType} in form for gate ${gateId}:`, criteriaArray);
      }
      
    } catch (error) {
      console.error(`Error generating ${criteriaType} for gate ${gateId}:`, error);
      
      // Fallback with basic criteria
      const gateName = gateId.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
      const fallbackText = `${criteriaType.replace(/_/g, ' ')} for ${gateName}`;
      updateJsonData(`etvx.${gateId}.${criteriaType}.description`, fallbackText);
    } finally {
      // Clear loading state for this specific gate and criteria type
      setAiLoadingGates(prev => ({ ...prev, [loadingKey]: false }));
    }
  };

  const generateGateTransitionGuidance = async (gateId, gateIndex) => {
    // Set loading state for gate guidance
    const loadingKey = `${gateId}_gate_guidance`;
    setAiLoadingGates(prev => ({ ...prev, [loadingKey]: true }));
    
    try {
      console.log(`🤖 AI generating gate transition guidance for:`, gateId);
      
      const domain = jsonData.metadata?.domain || 'technology';
      const gateName = gateId.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
      const nextGateId = jsonData.gates.selected[gateIndex + 1];
      const nextGateName = nextGateId ? nextGateId.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) : null;
      
      const challengeContext = {
        name: jsonData.metadata?.title || 'Challenge',
        description: jsonData.metadata?.description || 'Challenge execution',
        domain: domain,
        currentGate: gateName,
        nextGate: nextGateName,
        progress: Math.round((gateIndex / jsonData.gates.selected.length) * 100)
      };

      // Generate contextual guidance for gate transition using Universal AI Service
      const guidance = await UniversalAIService.generateContextualGuidance(
        challengeContext,
        gateName,
        challengeContext.progress
      );
      
      console.log(`🤖 AI-powered gate guidance generated:`, guidance.substring(0, 100) + '...');
      
      // Store guidance in state to display in UI
      setGateGuidance(prev => ({
        ...prev,
        [gateId]: {
          content: guidance,
          gateName: gateName,
          timestamp: new Date().toISOString()
        }
      }));
      
      // Also show alert for immediate feedback
      alert(`🤖 AI Gate Transition Guidance for ${gateName}:\n\n${guidance.substring(0, 200)}...\n\n✅ Full guidance has been added to the gate interface.`);
      
    } catch (error) {
      console.error(`Error generating gate transition guidance for ${gateId}:`, error);
      
      // Fallback guidance
      const gateName = gateId.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
      const fallbackGuidance = `Focus on completing the ${gateName} gate systematically:\n\n• Ensure all entry criteria are met\n• Execute task activities thoroughly\n• Verify completion against criteria\n• Prepare for next gate transition`;
      
      // Store fallback guidance in state
      setGateGuidance(prev => ({
        ...prev,
        [gateId]: {
          content: fallbackGuidance,
          gateName: gateName,
          timestamp: new Date().toISOString(),
          fallback: true
        }
      }));
      
      alert(`⚠️ AI Guidance (Fallback) for ${gateName}:\n\n${fallbackGuidance}\n\n✅ Guidance has been added to the gate interface.`);
    } finally {
      // Clear loading state
      setAiLoadingGates(prev => ({ ...prev, [loadingKey]: false }));
    }
  };

  const renderMetadataSection = () => (
    <Card sx={{ 
      mb: 3, 
      ...jsonData.ui.theme.glassmorphism,
      background: `linear-gradient(135deg, ${jsonData.ui.theme.primaryColor}15, rgba(255,255,255,0.05))`
    }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Box sx={{ flex: 1 }}>
            {editMode ? (
              <TextField
                fullWidth
                variant="outlined"
                value={jsonData.metadata.title}
                onChange={(e) => updateJsonData('metadata.title', e.target.value)}
                sx={{ 
                  mb: 2,
                  '& .MuiOutlinedInput-root': {
                    color: 'white',
                    '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.3)' },
                    '&:hover fieldset': { borderColor: 'rgba(255, 255, 255, 0.5)' },
                    '&.Mui-focused fieldset': { borderColor: jsonData.ui.theme.primaryColor }
                  }
                }}
              />
            ) : (
              <Typography variant="h4" gutterBottom sx={{ color: jsonData.ui.theme.primaryColor, fontWeight: 600 }}>
                {jsonData.metadata.title}
              </Typography>
            )}
            
            {editMode ? (
              <TextField
                fullWidth
                multiline
                rows={3}
                value={jsonData.metadata.description}
                onChange={(e) => updateJsonData('metadata.description', e.target.value)}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    color: 'white',
                    '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.3)' },
                    '&:hover fieldset': { borderColor: 'rgba(255, 255, 255, 0.5)' },
                    '&.Mui-focused fieldset': { borderColor: jsonData.ui.theme.primaryColor }
                  }
                }}
              />
            ) : (
              <Typography variant="body1" sx={{ mb: 2, opacity: 0.8, color: 'white' }}>
                {jsonData.metadata.description}
              </Typography>
            )}
          </Box>
          
          <Box sx={{ ml: 2, display: 'flex', gap: 1, flexDirection: 'column' }}>
            <Chip 
              label={jsonData.metadata.domain} 
              sx={{ 
                bgcolor: jsonData.ui.theme.primaryColor + '40',
                color: 'white',
                border: `1px solid ${jsonData.ui.theme.primaryColor}60`
              }}
            />
            <Chip 
              label={jsonData.metadata.status} 
              sx={{ 
                bgcolor: 'rgba(255,255,255,0.1)',
                color: 'white',
                border: '1px solid rgba(255,255,255,0.3)'
              }}
            />
          </Box>
        </Box>

        {/* Enhanced Lifecycle Progress with Glassmorphism */}
        <Box sx={{ mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
            <Timeline sx={{ color: jsonData.ui.theme.primaryColor }} />
            <Typography variant="subtitle2" sx={{ color: 'white' }}>
              Challenge Lifecycle Progress
            </Typography>
            <Badge 
              badgeContent={`${Math.round(jsonData.lifecycle.progress)}%`} 
              sx={{ 
                '& .MuiBadge-badge': { 
                  bgcolor: jsonData.ui.theme.primaryColor,
                  color: 'white'
                }
              }}
            >
              <TrendingUp sx={{ color: 'rgba(255,255,255,0.7)' }} />
            </Badge>
          </Box>
          <LinearProgress 
            variant="determinate" 
            value={jsonData.lifecycle.progress} 
            sx={{ 
              height: 12, 
              borderRadius: 6, 
              mb: 1,
              bgcolor: 'rgba(255,255,255,0.1)',
              '& .MuiLinearProgress-bar': {
                bgcolor: `linear-gradient(90deg, ${jsonData.ui.theme.primaryColor}, ${jsonData.ui.theme.primaryColor}80)`,
                borderRadius: 6
              }
            }}
          />
          <Typography variant="caption" sx={{ opacity: 0.7, color: 'rgba(255,255,255,0.8)' }}>
            Current Phase: {jsonData.lifecycle.phases.find(p => p.status === 'active')?.name || 'Not Started'}
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', justifyContent: 'space-between' }}>
          {/* Auto-save status indicator */}
          {editMode && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              {autoSaveStatus === 'saving' && (
                <>
                  <CircularProgress size={16} />
                  <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)' }}>
                    Saving...
                  </Typography>
                </>
              )}
              {autoSaveStatus === 'saved' && (
                <>
                  <CloudSync sx={{ fontSize: 16, color: '#4caf50' }} />
                  <Typography variant="caption" sx={{ color: '#4caf50' }}>
                    Auto-saved {new Intl.DateTimeFormat('en', { 
                      hour: '2-digit', 
                      minute: '2-digit', 
                      second: '2-digit' 
                    }).format(lastSaved)}
                  </Typography>
                </>
              )}
              {autoSaveStatus === 'error' && (
                <>
                  <ErrorIcon sx={{ fontSize: 16, color: '#f44336' }} />
                  <Typography variant="caption" sx={{ color: '#f44336' }}>
                    Save error - click Save manually
                  </Typography>
                </>
              )}
            </Box>
          )}

          <Box sx={{ display: 'flex', gap: 1 }}>
            {editMode ? (
              <>
                <Button startIcon={<Save />} onClick={handleSave} variant="contained">
                  Save Changes
                </Button>
                <Button startIcon={<Cancel />} onClick={() => setEditMode(false)}>
                  Cancel
                </Button>
              </>
            ) : (
              <Button startIcon={<Edit />} onClick={() => setEditMode(true)} variant="outlined">
                Edit Challenge
              </Button>
            )}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );

  const getGateStatusColor = (gate) => {
    const deliverables = gate.deliverables || [];
    const hasSubmission = deliverables.some(d => 
      d.submissionData?.score >= 85 || (d.document_mapping && gate.sequence <= (challengeGateData?.completedGates || 0))
    );
    
    if (hasSubmission || gate.sequence <= (challengeGateData?.completedGates || 0)) {
      return 'success';
    }
    if (gate.sequence <= (challengeGateData?.completedGates || 0) + 2) {
      return 'warning';
    }
    return 'default';
  };

  const getGateStatusIcon = (gate) => {
    const deliverables = gate.deliverables || [];
    const hasSubmission = deliverables.some(d => d.submissionData);
    const isCompleted = gate.sequence <= (challengeGateData?.completedGates || 0) || 
                       deliverables.some(d => d.submissionData?.score >= 85);
    
    if (isCompleted) {
      return <CheckCircle color="success" />;
    }
    if (hasSubmission || gate.sequence <= (challengeGateData?.completedGates || 0) + 2) {
      return <PlayArrow color="warning" />;
    }
    return <Schedule color="disabled" />;
  };

  const calculateOverallProgress = () => {
    if (!challengeGateData) return 0;
    const totalGates = challengeGateData.totalGates || challengeGateData.gates?.length || 0;
    const completedGates = challengeGateData.completedGates || 
      challengeGateData.gates?.filter(gate => 
        gate.deliverables?.some(d => d.submissionData?.score >= 85)
      ).length || 0;
    
    return totalGates > 0 ? Math.round((completedGates / totalGates) * 100) : 0;
  };

  const getDifficultyColor = (level) => {
    switch (level?.toLowerCase()) {
      case 'beginner': return 'success';
      case 'intermediate': return 'warning';
      case 'advanced': return 'error';
      default: return 'default';
    }
  };

  const formatDuration = (duration) => {
    if (!duration) return 'Not specified';
    const match = duration.match(/P(\d+)D/);
    if (match) {
      return `${match[1]} day${match[1] !== '1' ? 's' : ''}`;
    }
    return duration;
  };

  const openDocument = (documentPath) => {
    // Use the parent's document opening function if available
    if (onDocumentOpen) {
      onDocumentOpen(documentPath);
    } else {
      // No fallback available - document opening requires parent handler
      console.warn('Document opening not available - no onDocumentOpen handler provided');
      alert('Document viewing is not available in this context. Please use the Challenge Editor.');
    }
  };

  const filteredGates = challengeGateData?.gates?.filter(gate => {
    if (gateFilter === 'all') return true;
    if (gateFilter === 'completed') {
      return gate.deliverables?.some(d => d.submissionData?.score >= 85);
    }
    if (gateFilter === 'in-progress') {
      return gate.deliverables?.some(d => d.submissionData && d.submissionData.score < 85);
    }
    if (gateFilter === 'pending') {
      return !gate.deliverables?.some(d => d.submissionData);
    }
    return true;
  }) || [];

  const renderGatesSection = () => {
    if (gateLoading) {
      return (
        <Card sx={{ mb: 3 }}>
          <CardContent sx={{ textAlign: 'center', py: 4 }}>
            <CircularProgress />
            <Typography variant="h6" sx={{ mt: 2 }}>
              Loading ETVX Gate Management System...
            </Typography>
          </CardContent>
        </Card>
      );
    }

    if (!challengeGateData) {
      return (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" color="text.secondary">
              No gate data available for this challenge
            </Typography>
          </CardContent>
        </Card>
      );
    }

    return (
      <Card sx={{ mb: 3 }}>
        <CardContent>
          {/* Project Header with Progress */}
          <Box sx={{ 
            p: 3, 
            mb: 3, 
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', 
            color: 'white',
            borderRadius: 2
          }}>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={8}>
                <Typography variant="h5" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  🎯 ETVX Gate Management System
                  <Chip 
                    label={`${challengeGateData.completedGates}/${challengeGateData.totalGates} gates`} 
                    size="small" 
                    sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white' }}
                  />
                </Typography>
                <Typography variant="h6" gutterBottom>
                  {challengeGateData.metadata?.title}
                </Typography>
                <Typography variant="body1" sx={{ opacity: 0.9 }}>
                  {challengeGateData.metadata?.description}
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.8, mt: 1 }}>
                  Progress: {challengeGateData.completedGates || 0} of {challengeGateData.totalGates || 0} gates completed
                </Typography>
              </Grid>
              <Grid item xs={12} md={4}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h2" component="div">
                    {calculateOverallProgress()}%
                  </Typography>
                  <Typography variant="body2">
                    Overall Progress
                  </Typography>
                  <LinearProgress 
                    variant="determinate" 
                    value={calculateOverallProgress()} 
                    sx={{ mt: 1, height: 8, borderRadius: 4, bgcolor: 'rgba(255,255,255,0.3)' }}
                  />
                </Box>
              </Grid>
            </Grid>
          </Box>

          {/* Filter Controls */}
          <Box sx={{ mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              Gate Status Filter:
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              {[
                { key: 'all', label: 'All Gates', icon: '📋' },
                { key: 'completed', label: 'Completed', icon: '✅' },
                { key: 'in-progress', label: 'In Progress', icon: '🔄' },
                { key: 'pending', label: 'Pending', icon: '⏳' }
              ].map(filter => (
                <Chip
                  key={filter.key}
                  label={`${filter.icon} ${filter.label}`}
                  variant={gateFilter === filter.key ? 'filled' : 'outlined'}
                  color={gateFilter === filter.key ? 'primary' : 'default'}
                  onClick={() => setGateFilter(filter.key)}
                  sx={{ fontSize: '0.9rem' }}
                />
              ))}
            </Box>
          </Box>

          {/* Gates Grid */}
          <Grid container spacing={3}>
            {filteredGates.slice(0, 12).map((gate, index) => (
              <Grid item xs={12} lg={6} key={gate.id}>
                <Card 
                  elevation={3} 
                  sx={{ 
                    height: '100%',
                    transition: 'transform 0.2s, box-shadow 0.2s',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: 6
                    }
                  }}
                >
                  <CardContent>
                    {/* Gate Header */}
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 2 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Avatar sx={{ bgcolor: 'primary.main', width: 32, height: 32, fontSize: '0.9rem' }}>
                          {gate.sequence}
                        </Avatar>
                        <Box>
                          <Typography variant="h6" component="div">
                            {gate.gateInfo?.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {gate.id}
                          </Typography>
                        </Box>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {getGateStatusIcon(gate)}
                        <Chip 
                          label={gate.gateInfo?.difficultyLevel || 'N/A'} 
                          size="small"
                          color={getDifficultyColor(gate.gateInfo?.difficultyLevel)}
                        />
                      </Box>
                    </Box>

                    {/* Gate Description */}
                    <Typography variant="body2" color="text.secondary" paragraph>
                      {gate.gateInfo?.description}
                    </Typography>

                    {/* Gate Metadata */}
                    <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap' }}>
                      <Chip 
                        icon={<Timeline />}
                        label={gate.gateInfo?.phase || 'N/A'} 
                        size="small" 
                        variant="outlined" 
                      />
                      <Chip 
                        label={formatDuration(gate.gateInfo?.estimatedDuration)} 
                        size="small" 
                        variant="outlined" 
                      />
                    </Box>

                    {/* Deliverables */}
                    <Typography variant="subtitle2" gutterBottom>
                      📋 Deliverables ({gate.deliverables?.length || 0})
                    </Typography>
                    {gate.deliverables?.slice(0, 2).map((deliverable, idx) => (
                      <Box key={deliverable.id} sx={{ mb: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <Box sx={{ flexGrow: 1 }}>
                            <Typography variant="body2" sx={{ fontWeight: 500 }}>
                              {deliverable.deliverableInfo?.name || deliverable.name}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {deliverable.deliverableInfo?.description || deliverable.file_path}
                            </Typography>
                          </Box>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            {deliverable.submissionData?.score && (
                              <Chip 
                                label={`${deliverable.submissionData.score}/100`}
                                size="small"
                                color={deliverable.submissionData.score >= 85 ? 'success' : 'warning'}
                              />
                            )}
                            {(deliverable.file_path || deliverable.deliverableInfo?.description) && (
                              <Tooltip title="Open in MD Editor">
                                <IconButton 
                                  size="small" 
                                  onClick={() => openDocument(deliverable.file_path || deliverable.deliverableInfo?.description)}
                                  sx={{ color: 'primary.main' }}
                                >
                                  <OpenInNew fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            )}
                          </Box>
                        </Box>
                        {deliverable.submissionData?.feedback && (
                          <Typography variant="caption" display="block" sx={{ fontStyle: 'italic', mt: 0.5 }}>
                            "{deliverable.submissionData.feedback}"
                          </Typography>
                        )}
                      </Box>
                    ))}

                    {/* AI-Generated Gate Guidance Display */}
                    {gateGuidance[gate.id] && (
                      <Box sx={{ 
                        mt: 2, 
                        p: 2, 
                        bgcolor: gateGuidance[gate.id].fallback ? 'rgba(255,193,7,0.1)' : 'rgba(25,118,210,0.1)', 
                        borderRadius: 2,
                        border: gateGuidance[gate.id].fallback ? '1px solid rgba(255,193,7,0.3)' : '1px solid rgba(25,118,210,0.3)'
                      }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                          <AutoAwesome sx={{ 
                            color: gateGuidance[gate.id].fallback ? 'warning.main' : 'primary.main', 
                            fontSize: '1rem' 
                          }} />
                          <Typography variant="subtitle2" sx={{ 
                            color: gateGuidance[gate.id].fallback ? 'warning.main' : 'primary.main',
                            fontWeight: 600 
                          }}>
                            {gateGuidance[gate.id].fallback ? '⚠️ AI Guidance (Basic)' : '🤖 AI Gate Transition Guidance'}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {new Date(gateGuidance[gate.id].timestamp).toLocaleString()}
                          </Typography>
                        </Box>
                        <Typography variant="body2" sx={{ 
                          whiteSpace: 'pre-line', 
                          opacity: 0.9,
                          lineHeight: 1.4
                        }}>
                          {gateGuidance[gate.id].content}
                        </Typography>
                      </Box>
                    )}

                    {/* Enhanced ETVX Criteria Editor */}
                    <Accordion sx={{ mt: 2 }}>
                      <AccordionSummary expandIcon={<ExpandMore />}>
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', mr: 2 }}>
                          <Typography variant="subtitle2">
                            🎯 ETVX Criteria Details
                          </Typography>
                          {canEdit && (
                            <Box sx={{ display: 'flex', gap: 1 }}>
                              <Button
                                size="small"
                                variant="outlined"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  // AI-generate criteria for this gate
                                  ['entry_criteria', 'task_criteria', 'verification_criteria', 'exit_criteria'].forEach(type => 
                                    generateSpecificCriteria(gate.id, type)
                                  );
                                }}
                                disabled={Object.keys(aiLoadingGates).some(key => key.includes(gate.id))}
                                startIcon={aiLoadingGates[`${gate.id}_criteria`] ? <CircularProgress size={12} /> : <AutoAwesome />}
                                sx={{ textTransform: 'none' }}
                              >
                                {aiLoadingGates[`${gate.id}_criteria`] ? 'Generating...' : 'AI Generate'}
                              </Button>
                              <Button
                                size="small"
                                variant="contained"
                                color="primary"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setEditingGate(gate);
                                  setEtvxForm({
                                    entryCriteria: gate.etvxCriteria?.entryCriteria || [],
                                    taskCriteria: gate.etvxCriteria?.taskCriteria || [],
                                    verificationCriteria: gate.etvxCriteria?.verificationCriteria || [],
                                    exitCriteria: gate.etvxCriteria?.exitCriteria || []
                                  });
                                  setEtvxEditorOpen(true);
                                }}
                                startIcon={<Add />}
                                sx={{ textTransform: 'none' }}
                              >
                                ADD ETVX CRITERIA
                              </Button>
                            </Box>
                          )}
                        </Box>
                      </AccordionSummary>
                      <AccordionDetails>
                        <Grid container spacing={3}>
                          {/* Entry Criteria */}
                          <Grid item xs={12} md={6}>
                            <Box sx={{ 
                              p: 2, 
                              border: '1px solid rgba(33, 150, 243, 0.3)', 
                              borderRadius: 2,
                              bgcolor: 'rgba(33, 150, 243, 0.05)'
                            }}>
                              <Typography variant="subtitle2" color="primary" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                📥 Entry Criteria ({gate.etvxCriteria?.entryCriteria?.length || 0})
                                {canEdit && (
                                  <Tooltip title="Generate Entry Criteria">
                                    <IconButton
                                      size="small"
                                      onClick={() => generateSpecificCriteria(gate.id, 'entry_criteria')}
                                      disabled={aiLoadingGates[`${gate.id}_entry_criteria`]}
                                    >
                                      {aiLoadingGates[`${gate.id}_entry_criteria`] ? 
                                        <CircularProgress size={16} /> : 
                                        <AutoAwesome fontSize="small" />
                                      }
                                    </IconButton>
                                  </Tooltip>
                                )}
                              </Typography>
                              {gate.etvxCriteria?.entryCriteria?.length > 0 ? (
                                gate.etvxCriteria.entryCriteria.map((criterion, idx) => (
                                  <Typography key={idx} variant="body2" sx={{ ml: 1, mb: 0.5, display: 'flex', alignItems: 'center' }}>
                                    • {criterion}
                                    {canEdit && (
                                      <IconButton size="small" onClick={() => {/* Remove criterion */}} sx={{ ml: 1 }}>
                                        <Cancel fontSize="small" />
                                      </IconButton>
                                    )}
                                  </Typography>
                                ))
                              ) : (
                                <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                                  No entry criteria defined. Click "ADD ETVX CRITERIA" or "AI Generate" to add.
                                </Typography>
                              )}
                            </Box>
                          </Grid>

                          {/* Task Criteria */}
                          <Grid item xs={12} md={6}>
                            <Box sx={{ 
                              p: 2, 
                              border: '1px solid rgba(255, 152, 0, 0.3)', 
                              borderRadius: 2,
                              bgcolor: 'rgba(255, 152, 0, 0.05)'
                            }}>
                              <Typography variant="subtitle2" color="warning.main" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                ⚙️ Task Criteria ({gate.etvxCriteria?.taskCriteria?.length || 0})
                                {canEdit && (
                                  <Tooltip title="Generate Task Criteria">
                                    <IconButton
                                      size="small"
                                      onClick={() => generateSpecificCriteria(gate.id, 'task_criteria')}
                                      disabled={aiLoadingGates[`${gate.id}_task_criteria`]}
                                    >
                                      {aiLoadingGates[`${gate.id}_task_criteria`] ? 
                                        <CircularProgress size={16} /> : 
                                        <AutoAwesome fontSize="small" />
                                      }
                                    </IconButton>
                                  </Tooltip>
                                )}
                              </Typography>
                              {gate.etvxCriteria?.taskCriteria?.length > 0 ? (
                                gate.etvxCriteria.taskCriteria.map((criterion, idx) => (
                                  <Typography key={idx} variant="body2" sx={{ ml: 1, mb: 0.5, display: 'flex', alignItems: 'center' }}>
                                    • {criterion}
                                    {canEdit && (
                                      <IconButton size="small" onClick={() => {/* Remove criterion */}} sx={{ ml: 1 }}>
                                        <Cancel fontSize="small" />
                                      </IconButton>
                                    )}
                                  </Typography>
                                ))
                              ) : (
                                <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                                  No task criteria defined. Click "ADD ETVX CRITERIA" or "AI Generate" to add.
                                </Typography>
                              )}
                            </Box>
                          </Grid>

                          {/* Verification Criteria */}
                          <Grid item xs={12} md={6}>
                            <Box sx={{ 
                              p: 2, 
                              border: '1px solid rgba(156, 39, 176, 0.3)', 
                              borderRadius: 2,
                              bgcolor: 'rgba(156, 39, 176, 0.05)'
                            }}>
                              <Typography variant="subtitle2" color="secondary" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                ✅ Verification Criteria ({gate.etvxCriteria?.verificationCriteria?.length || 0})
                                {canEdit && (
                                  <Tooltip title="Generate Verification Criteria">
                                    <IconButton
                                      size="small"
                                      onClick={() => generateSpecificCriteria(gate.id, 'verification_criteria')}
                                      disabled={aiLoadingGates[`${gate.id}_verification_criteria`]}
                                    >
                                      {aiLoadingGates[`${gate.id}_verification_criteria`] ? 
                                        <CircularProgress size={16} /> : 
                                        <AutoAwesome fontSize="small" />
                                      }
                                    </IconButton>
                                  </Tooltip>
                                )}
                              </Typography>
                              {gate.etvxCriteria?.verificationCriteria?.length > 0 ? (
                                gate.etvxCriteria.verificationCriteria.map((criterion, idx) => (
                                  <Typography key={idx} variant="body2" sx={{ ml: 1, mb: 0.5, display: 'flex', alignItems: 'center' }}>
                                    • {criterion}
                                    {canEdit && (
                                      <IconButton size="small" onClick={() => {/* Remove criterion */}} sx={{ ml: 1 }}>
                                        <Cancel fontSize="small" />
                                      </IconButton>
                                    )}
                                  </Typography>
                                ))
                              ) : (
                                <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                                  No verification criteria defined. Click "ADD ETVX CRITERIA" or "AI Generate" to add.
                                </Typography>
                              )}
                            </Box>
                          </Grid>

                          {/* Exit Criteria */}
                          <Grid item xs={12} md={6}>
                            <Box sx={{ 
                              p: 2, 
                              border: '1px solid rgba(244, 67, 54, 0.3)', 
                              borderRadius: 2,
                              bgcolor: 'rgba(244, 67, 54, 0.05)'
                            }}>
                              <Typography variant="subtitle2" color="error" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                📤 Exit Criteria ({gate.etvxCriteria?.exitCriteria?.length || 0})
                                {canEdit && (
                                  <Tooltip title="Generate Exit Criteria">
                                    <IconButton
                                      size="small"
                                      onClick={() => generateSpecificCriteria(gate.id, 'exit_criteria')}
                                      disabled={aiLoadingGates[`${gate.id}_exit_criteria`]}
                                    >
                                      {aiLoadingGates[`${gate.id}_exit_criteria`] ? 
                                        <CircularProgress size={16} /> : 
                                        <AutoAwesome fontSize="small" />
                                      }
                                    </IconButton>
                                  </Tooltip>
                                )}
                              </Typography>
                              {gate.etvxCriteria?.exitCriteria?.length > 0 ? (
                                gate.etvxCriteria.exitCriteria.map((criterion, idx) => (
                                  <Typography key={idx} variant="body2" sx={{ ml: 1, mb: 0.5, display: 'flex', alignItems: 'center' }}>
                                    • {criterion}
                                    {canEdit && (
                                      <IconButton size="small" onClick={() => {/* Remove criterion */}} sx={{ ml: 1 }}>
                                        <Cancel fontSize="small" />
                                      </IconButton>
                                    )}
                                  </Typography>
                                ))
                              ) : (
                                <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                                  No exit criteria defined. Click "ADD ETVX CRITERIA" or "AI Generate" to add.
                                </Typography>
                              )}
                            </Box>
                          </Grid>
                        </Grid>
                      </AccordionDetails>
                    </Accordion>
                  </CardContent>

                  <Box sx={{ p: 2, pt: 0, display: 'flex', justifyContent: 'space-between' }}>
                    <Button 
                      startIcon={<Visibility />}
                      onClick={() => setSelectedGate(gate)}
                      size="small"
                    >
                      View Details
                    </Button>
                    <Box>
                      <Tooltip title="Edit Gate">
                        <IconButton size="small" color="primary">
                          <Edit />
                        </IconButton>
                      </Tooltip>
                      {editMode && (
                        <Tooltip title="AI Assessment">
                          <IconButton 
                            size="small" 
                            color="secondary"
                            onClick={() => generateGateTransitionGuidance(gate.id, index)}
                          >
                            <AutoAwesome />
                          </IconButton>
                        </Tooltip>
                      )}
                    </Box>
                  </Box>
                </Card>
              </Grid>
            ))}
          </Grid>

          {/* Show more gates button */}
          {filteredGates.length > 12 && (
            <Box sx={{ textAlign: 'center', mt: 3 }}>
              <Button variant="outlined" onClick={() => console.log('Show all gates')}>
                View All {filteredGates.length} Gates
              </Button>
            </Box>
          )}

          {/* Project Statistics */}
          <Box sx={{ mt: 4, p: 3, bgcolor: 'rgba(0,0,0,0.02)', borderRadius: 2 }}>
            <Typography variant="h6" gutterBottom>
              📊 Gate Statistics
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} md={3}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" color="primary">
                    {challengeGateData.totalGates || 0}
                  </Typography>
                  <Typography variant="body2">Total Gates</Typography>
                </Box>
              </Grid>
              <Grid item xs={12} md={3}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" color="success.main">
                    {challengeGateData.completedGates || 0}
                  </Typography>
                  <Typography variant="body2">Completed</Typography>
                </Box>
              </Grid>
              <Grid item xs={12} md={3}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" color="warning.main">
                    {filteredGates.filter(gate => 
                      gate.deliverables?.some(d => d.submissionData && d.submissionData.score < 85)
                    ).length}
                  </Typography>
                  <Typography variant="body2">In Progress</Typography>
                </Box>
              </Grid>
              <Grid item xs={12} md={3}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" color="text.secondary">
                    {(challengeGateData.totalGates || 0) - (challengeGateData.completedGates || 0)}
                  </Typography>
                  <Typography variant="body2">Pending</Typography>
                </Box>
              </Grid>
            </Grid>
          </Box>
        </CardContent>
      </Card>
    );
  };

  return (
    <Box sx={{ p: 3, maxWidth: 1200, mx: 'auto' }}>
      {renderMetadataSection()}
      {renderGatesSection()}
      <Box sx={{ mb: 3 }}>
        <Button variant="outlined" onClick={async () => {
          const teams = await TeamManagementService.getTeamsForChallenge(jsonData.metadata.id);
          console.log('Teams:', teams);
        }}>
          Manage Teams
        </Button>
      </Box>
      
      {/* ETVX Criteria Editor Dialog */}
      <Dialog 
        open={etvxEditorOpen} 
        onClose={() => setEtvxEditorOpen(false)}
        maxWidth="md" 
        fullWidth
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar sx={{ bgcolor: 'primary.main' }}>
              🎯
            </Avatar>
            <Box>
              <Typography variant="h6">ETVX Criteria Editor</Typography>
              <Typography variant="body2" color="text.secondary">
                {editingGate?.gateInfo?.name} - Gate {editingGate?.sequence}
              </Typography>
            </Box>
          </Box>
        </DialogTitle>
        
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <Grid container spacing={3}>
              
              {/* Entry Criteria */}
              <Grid item xs={12} md={6}>
                <Box sx={{ 
                  p: 2, 
                  bgcolor: 'rgba(25,118,210,0.05)', 
                  borderRadius: 2,
                  border: '1px solid rgba(25,118,210,0.2)'
                }}>
                  <Typography variant="h6" sx={{ color: 'primary.main', mb: 2 }}>
                    🚪 Entry Criteria
                  </Typography>
                  <TextField
                    fullWidth
                    multiline
                    rows={4}
                    variant="outlined"
                    placeholder="Enter entry criteria (one per line)"
                    value={etvxForm.entryCriteria.join('\n')}
                    onChange={(e) => setEtvxForm(prev => ({
                      ...prev,
                      entryCriteria: e.target.value.split('\n').filter(line => line.trim())
                    }))}
                    helperText="Conditions that must be met before starting this gate"
                  />
                  <Box sx={{ mt: 1, display: 'flex', gap: 1 }}>
                    <Button
                      size="small"
                      startIcon={<AutoAwesome />}
                      onClick={() => generateSpecificCriteria(editingGate?.id, 'entry_criteria')}
                      disabled={aiLoadingGates[`${editingGate?.id}_entry_criteria`]}
                    >
                      {aiLoadingGates[`${editingGate?.id}_entry_criteria`] ? 'Generating...' : 'AI Generate'}
                    </Button>
                  </Box>
                </Box>
              </Grid>

              {/* Task Criteria */}
              <Grid item xs={12} md={6}>
                <Box sx={{ 
                  p: 2, 
                  bgcolor: 'rgba(255,152,0,0.05)', 
                  borderRadius: 2,
                  border: '1px solid rgba(255,152,0,0.2)'
                }}>
                  <Typography variant="h6" sx={{ color: 'warning.main', mb: 2 }}>
                    ⚙️ Task Criteria
                  </Typography>
                  <TextField
                    fullWidth
                    multiline
                    rows={4}
                    variant="outlined"
                    placeholder="Enter task criteria (one per line)"
                    value={etvxForm.taskCriteria.join('\n')}
                    onChange={(e) => setEtvxForm(prev => ({
                      ...prev,
                      taskCriteria: e.target.value.split('\n').filter(line => line.trim())
                    }))}
                    helperText="Activities and tasks to be performed in this gate"
                  />
                  <Box sx={{ mt: 1, display: 'flex', gap: 1 }}>
                    <Button
                      size="small"
                      startIcon={<AutoAwesome />}
                      onClick={() => generateSpecificCriteria(editingGate?.id, 'task_criteria')}
                      disabled={aiLoadingGates[`${editingGate?.id}_task_criteria`]}
                    >
                      {aiLoadingGates[`${editingGate?.id}_task_criteria`] ? 'Generating...' : 'AI Generate'}
                    </Button>
                  </Box>
                </Box>
              </Grid>

              {/* Verification Criteria */}
              <Grid item xs={12} md={6}>
                <Box sx={{ 
                  p: 2, 
                  bgcolor: 'rgba(76,175,80,0.05)', 
                  borderRadius: 2,
                  border: '1px solid rgba(76,175,80,0.2)'
                }}>
                  <Typography variant="h6" sx={{ color: 'success.main', mb: 2 }}>
                    ✅ Verification Criteria
                  </Typography>
                  <TextField
                    fullWidth
                    multiline
                    rows={4}
                    variant="outlined"
                    placeholder="Enter verification criteria (one per line)"
                    value={etvxForm.verificationCriteria.join('\n')}
                    onChange={(e) => setEtvxForm(prev => ({
                      ...prev,
                      verificationCriteria: e.target.value.split('\n').filter(line => line.trim())
                    }))}
                    helperText="Methods to verify completion and quality"
                  />
                  <Box sx={{ mt: 1, display: 'flex', gap: 1 }}>
                    <Button
                      size="small"
                      startIcon={<AutoAwesome />}
                      onClick={() => generateSpecificCriteria(editingGate?.id, 'verification_criteria')}
                      disabled={aiLoadingGates[`${editingGate?.id}_verification_criteria`]}
                    >
                      {aiLoadingGates[`${editingGate?.id}_verification_criteria`] ? 'Generating...' : 'AI Generate'}
                    </Button>
                  </Box>
                </Box>
              </Grid>

              {/* Exit Criteria */}
              <Grid item xs={12} md={6}>
                <Box sx={{ 
                  p: 2, 
                  bgcolor: 'rgba(244,67,54,0.05)', 
                  borderRadius: 2,
                  border: '1px solid rgba(244,67,54,0.2)'
                }}>
                  <Typography variant="h6" sx={{ color: 'error.main', mb: 2 }}>
                    🏁 Exit Criteria
                  </Typography>
                  <TextField
                    fullWidth
                    multiline
                    rows={4}
                    variant="outlined"
                    placeholder="Enter exit criteria (one per line)"
                    value={etvxForm.exitCriteria.join('\n')}
                    onChange={(e) => setEtvxForm(prev => ({
                      ...prev,
                      exitCriteria: e.target.value.split('\n').filter(line => line.trim())
                    }))}
                    helperText="Conditions that confirm gate completion"
                  />
                  <Box sx={{ mt: 1, display: 'flex', gap: 1 }}>
                    <Button
                      size="small"
                      startIcon={<AutoAwesome />}
                      onClick={() => generateSpecificCriteria(editingGate?.id, 'exit_criteria')}
                      disabled={aiLoadingGates[`${editingGate?.id}_exit_criteria`]}
                    >
                      {aiLoadingGates[`${editingGate?.id}_exit_criteria`] ? 'Generating...' : 'AI Generate'}
                    </Button>
                  </Box>
                </Box>
              </Grid>
            </Grid>

            <Alert severity="info" sx={{ mt: 3 }}>
              <Typography variant="body2">
                <strong>ETVX Methodology:</strong> Entry-Task-Verification-eXit criteria ensure systematic gate progression. 
                Use AI generation to create comprehensive criteria based on your challenge context.
              </Typography>
            </Alert>
          </Box>
        </DialogContent>
        
        <DialogActions sx={{ p: 3 }}>
          <Button 
            onClick={() => setEtvxEditorOpen(false)}
            disabled={Object.values(aiLoadingGates).some(loading => loading)}
          >
            Cancel
          </Button>
          <Button 
            variant="contained" 
            onClick={() => {
              // Save ETVX criteria to the gate
              if (editingGate) {
                const updatedGate = {
                  ...editingGate,
                  etvxCriteria: {
                    entryCriteria: etvxForm.entryCriteria,
                    taskCriteria: etvxForm.taskCriteria,
                    verificationCriteria: etvxForm.verificationCriteria,
                    exitCriteria: etvxForm.exitCriteria
                  }
                };
                
                // Update the gate in challengeGateData
                setChallengeGateData(prev => ({
                  ...prev,
                  gates: prev.gates.map(gate => 
                    gate.id === editingGate.id ? updatedGate : gate
                  )
                }));
                
                // Also update in JSON data if needed
                updateJsonData(`etvx.${editingGate.id}`, {
                  entry_criteria: { description: etvxForm.entryCriteria.join('\n') },
                  task_criteria: { description: etvxForm.taskCriteria.join('\n') },
                  verification_criteria: { description: etvxForm.verificationCriteria.join('\n') },
                  exit_criteria: { description: etvxForm.exitCriteria.join('\n') }
                });
                
                console.log('✅ ETVX criteria saved for gate:', editingGate.id);
              }
              
              setEtvxEditorOpen(false);
              setEditingGate(null);
            }}
            startIcon={<Save />}
            disabled={Object.values(aiLoadingGates).some(loading => loading)}
          >
            Save ETVX Criteria
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ChallengeViewer;
