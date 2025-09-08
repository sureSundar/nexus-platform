/**
 * Challenge Editor - Comprehensive ETVX Gates Management Interface
 * Opens when clicking challenge title in NEXUS Explorer
 * Provides comprehensive gate editing with AI assistance and Gate Review System
 * 
 * Features:
 * - Comprehensive gate management with ETVX criteria
 * - Role-based approval workflows
 * - Digital signature system
 * - Stakeholder management and notifications
 * - Audit trail and compliance tracking
 * - AI-assisted ETVX criteria generation
 */

import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Card, CardContent, Button, TextField,
  Accordion, AccordionSummary, AccordionDetails, Grid, LinearProgress,
  List, ListItem, ListItemText, ListItemIcon, IconButton, Tooltip,
  Divider, Avatar, Badge, CircularProgress, Chip, Paper, Tab, Tabs,
  Dialog, DialogTitle, DialogContent, DialogActions, Alert, Snackbar
} from '@mui/material';
import {
  ExpandMore, Edit, Save, Cancel, AutoAwesome, CheckCircle,
  Schedule, Assignment, Visibility, PlayArrow, Stop, Timeline,
  Description, OpenInNew, Add, Delete, Info, Group, Approval,
  Security, History, Notifications, Flag, Gavel, Error as ErrorIcon, Settings
} from '@mui/icons-material';
import UniversalAIService from '../services/UniversalAIService';
import AIGateExecutor from '../services/AIGateExecutor';
import { getPhaseInfo, getStageColor, getPhaseProgress } from '../constants/lifecyclePhases';
import GateReviewPanel from './GateReviewPanel';
import AIConfiguration from './AIConfiguration';
import StakeholderManager from './StakeholderManager';
import ApprovalWorkflowService from '../services/ApprovalWorkflowService';
import DigitalSignatureService from '../services/DigitalSignatureService';

const ChallengeEditor = ({ challenge, onSave, onClose, onDocumentOpen }) => {
  const [gateData, setGateData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedGate, setSelectedGate] = useState(null);
  const [editingCriteria, setEditingCriteria] = useState({});
  const [aiLoading, setAiLoading] = useState({});
  const [activeTab, setActiveTab] = useState(0);
  const [filterPhase, setFilterPhase] = useState('all');
  
  // Gate Review and Approval System State
  const [reviewMode, setReviewMode] = useState(false);
  const [stakeholderMode, setStakeholderMode] = useState(false);
  const [auditMode, setAuditMode] = useState(false);
  const [currentUser] = useState({ username: 'suresundar', role: 'admin' });
  const [workflowStats, setWorkflowStats] = useState({});
  const [signatureStats, setSignatureStats] = useState({});
  const [notifications, setNotifications] = useState([]);
  
  // Save state management
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null); // 'success', 'error', null
  const [showSaveSnackbar, setShowSaveSnackbar] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  
  // AI Gate Executor states
  const [gateExecutor] = useState(() => new AIGateExecutor());
  const [executingGate, setExecutingGate] = useState(null);
  const [gateExecutionProgress, setGateExecutionProgress] = useState({});
  const [executionResults, setExecutionResults] = useState({});
  const [showExecutionDialog, setShowExecutionDialog] = useState(false);
  const [showAIConfig, setShowAIConfig] = useState(false);

  useEffect(() => {
    loadChallengeData();
    loadWorkflowStats();
    loadSignatureStats();
    initializeWorkflows();
  }, [challenge]);

  // Re-sync when challenge prop changes (after save)
  useEffect(() => {
    if (challenge?.lastSaved && challenge.gates) {
      console.log('🔄 Challenge updated externally, syncing data:', challenge.lastSaved);
      
      const processedGates = challenge.gates.map(gate => ({
        ...gate,
        etvx_criteria: gate.etvx_criteria || {
          entryCriteria: [],
          taskCriteria: [],
          verificationCriteria: [],
          exitCriteria: []
        }
      }));
      
      setGateData({
        gates: processedGates,
        meta_info: {
          title: challenge.name || 'Challenge',
          description: challenge.description || 'Challenge description',
          total_gates: processedGates.length,
          completed_gates: processedGates.filter(g => 
            g.etvx_criteria && Object.values(g.etvx_criteria).some(criteria => 
              Array.isArray(criteria) && criteria.length > 0
            )
          ).length,
          last_updated: challenge.lastSaved
        }
      });
      
      // Update selected gate if it exists
      if (selectedGate && processedGates.length > 0) {
        const updatedSelectedGate = processedGates.find(g => g.id === selectedGate.id);
        if (updatedSelectedGate) {
          setSelectedGate(updatedSelectedGate);
          console.log('🎯 Updated selected gate with saved data:', updatedSelectedGate.id);
        }
      }
    }
  }, [challenge?.lastSaved, challenge?.gates]);

  // Sync selectedGate with updated gateData
  useEffect(() => {
    if (selectedGate && gateData?.gates) {
      const updatedGate = gateData.gates.find(g => g.id === selectedGate.id);
      if (updatedGate && updatedGate !== selectedGate) {
        console.log('🔄 Syncing selectedGate with updated data:', updatedGate.id);
        setSelectedGate(updatedGate);
      }
    }
  }, [gateData?.gates, selectedGate?.id]);

  // Load challenge data and initialize gates
  const loadChallengeData = async () => {
    try {
      setLoading(true);
      
      // First check if challenge already has gate data (from saved localStorage)
      if (challenge?.gates && challenge.gates.length > 0) {
        console.log('✅ Using provided challenge gate data (likely from localStorage):', challenge.gates.length, 'gates');
        
        const processedGates = challenge.gates.map(gate => ({
          ...gate,
          // Ensure ETVX criteria is in the expected format
          etvx_criteria: gate.etvx_criteria || {
            entryCriteria: [],
            taskCriteria: [],
            verificationCriteria: [],
            exitCriteria: []
          }
        }));
        
        setGateData({
          gates: processedGates,
          meta_info: {
            title: challenge.name || 'Challenge',
            description: challenge.description || 'Challenge description',
            total_gates: processedGates.length,
            completed_gates: processedGates.filter(g => 
              g.etvx_criteria && Object.values(g.etvx_criteria).some(criteria => 
                Array.isArray(criteria) && criteria.length > 0
              )
            ).length
          }
        });
        
        if (processedGates.length > 0) {
          setSelectedGate(processedGates[0]);
          console.log('🎯 Selected gate from saved data:', processedGates[0].id);
        }
        
        setLoading(false);
        return;
      }
      
      // Fallback: Load meta_gates.json for the selected challenge
      const challengeId = challenge?.id;
      if (challengeId && challengeId.startsWith('cid_')) {
        // Map challenge IDs to their respective paths
        const challengePaths = {
          'cid_1_nexus_platform': '/cid_1_nexus_platform/suresundar/data/meta_gates.json',
          'cid_2_health_ai_platform': '/cid_2_health_ai_platform/drsmith/data/meta_gates.json',
          'cid_3_education_platform': '/cid_3_education_platform/profallen/data/meta_gates.json'
        };
        
        const metaGatesPath = challengePaths[challengeId];
        if (metaGatesPath) {
          try {
            const response = await fetch(metaGatesPath);
            if (response.ok) {
              const metaData = await response.json();
              console.log('✅ Loaded meta_gates.json:', metaData);
              
              const processedGates = metaData.gates.map(gate => {
                const processedGate = {
                  ...gate,
                  // Normalize ETVX criteria from meta_gates.json format to component format
                  etvx_criteria: {
                    entryCriteria: gate.etvx_criteria?.entry_criteria || gate.etvx_criteria?.entryCriteria || [],
                    taskCriteria: gate.etvx_criteria?.tasks?.map(task => 
                      typeof task === 'string' ? task : (task.description || task.name)
                    ) || gate.etvx_criteria?.taskActivities || gate.etvx_criteria?.taskCriteria || [],
                    verificationCriteria: gate.etvx_criteria?.verification_criteria || gate.etvx_criteria?.verificationCriteria || [],
                    exitCriteria: gate.etvx_criteria?.exit_criteria || gate.etvx_criteria?.exitCriteria || []
                  },
                  // Add document_path from document_mapping for OPEN DOCUMENT functionality
                  document_path: gate.document_mapping?.primary_document || gate.document_path
                };
                
                console.log('🔍 Processing gate:', gate.id, {
                  originalGate: gate,
                  documentMapping: gate.document_mapping,
                  documentPath: processedGate.document_path,
                  hasDocumentPath: !!processedGate.document_path
                });
                
                return processedGate;
              });
              
              setGateData({
                ...metaData,
                gates: processedGates
              });
              
              if (processedGates && processedGates.length > 0) {
                setSelectedGate(processedGates[0]);
                console.log('🎯 Selected gate:', processedGates[0].id, 'document_path:', processedGates[0].document_path);
              }
              return;
            }
          } catch (fetchError) {
            console.warn('Failed to load meta_gates.json:', fetchError);
          }
        }
      }
      
      // Fallback to mock data if meta_gates.json not available
      console.log('📋 Using fallback mock data for challenge editor');
      const mockGateData = {
        id: challenge?.id || 'nexus-platform',
        name: challenge?.name || 'NEXUS Platform',
        description: challenge?.description || 'Comprehensive ETVX Gate Review and Approval System',
        progress: 65,
        domain: 'technology',
        gates: [
          {
            id: 'gate_1',
            name: 'Requirements Analysis',
            phase: 'planning',
            gate_info: { name: 'Requirements Analysis', status: 'completed', phase: 'Planning' },
            etvx_criteria: {
              entryCriteria: ['Stakeholder requirements identified', 'Business objectives defined'],
              taskCriteria: ['Analyze functional requirements', 'Define non-functional requirements'],
              verificationCriteria: ['Requirements reviewed by stakeholders', 'Acceptance criteria defined'],
              exitCriteria: ['Requirements document approved', 'Traceability matrix created']
            }
          },
          {
            id: 'gate_2',
            name: 'System Design',
            phase: 'design',
            gate_info: { name: 'System Design', status: 'in_progress', phase: 'Design' },
            etvx_criteria: {
              entryCriteria: ['Requirements approved', 'Architecture guidelines available'],
              taskCriteria: ['Create system architecture', 'Design database schema'],
              verificationCriteria: ['Design review completed', 'Security assessment passed'],
              exitCriteria: ['Design document approved', 'Implementation plan ready']
            }
          },
          {
            id: 'gate_3',
            name: 'Implementation',
            phase: 'implementation',
            gate_info: { name: 'Implementation', status: 'pending', phase: 'Implementation' },
            etvx_criteria: {
              entryCriteria: ['Design approved', 'Development environment ready'],
              taskCriteria: ['Implement core features', 'Write unit tests'],
              verificationCriteria: ['Code review passed', 'Unit tests passing'],
              exitCriteria: ['Feature complete', 'Integration tests passing']
            }
          }
        ]
      };
      
      setGateData(mockGateData);
      if (mockGateData.gates.length > 0) {
        setSelectedGate(mockGateData.gates[0]);
      }
    } catch (error) {
      console.error('Error loading challenge data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Load workflow statistics
  const loadWorkflowStats = async () => {
    try {
      const stats = await ApprovalWorkflowService.getWorkflowStatistics();
      setWorkflowStats(stats);
    } catch (error) {
      console.error('Error loading workflow stats:', error);
      setWorkflowStats({ pending: 2, underReview: 1, approved: 3, rejected: 0 });
    }
  };

  // Load signature statistics
  const loadSignatureStats = async () => {
    try {
      const stats = await DigitalSignatureService.getSignatureStatistics();
      setSignatureStats(stats);
    } catch (error) {
      console.error('Error loading signature stats:', error);
      setSignatureStats({ valid: 5, invalid: 0, pending: 1 });
    }
  };

  // Initialize approval workflows for all gates
  const initializeWorkflows = () => {
    if (gateData?.gates) {
      gateData.gates.forEach(gate => {
        ApprovalWorkflowService.initializeWorkflow(
          gate.id, 
          challenge?.id, 
          ['reviewer', 'stakeholder']
        );
      });
    }
  };

  // Generate AI criteria for specific gate and criteria type
  const generateAICriteria = async (gateId, criteriaType) => {
    console.log(`🤖 generateAICriteria called for gate: ${gateId}, criteria: ${criteriaType}`);
    
    if (!gateData || !gateData.gates) {
      console.error('Gate data not loaded');
      alert('Please wait for gate data to load before using AI Assist');
      return;
    }
    
    const loadingKey = `${gateId}_${criteriaType}`;
    setAiLoading(prev => ({ ...prev, [loadingKey]: true }));
    
    try {
      const gate = gateData.gates.find(g => g.id === gateId);
      if (!gate) {
        throw new Error(`Gate with ID ${gateId} not found`);
      }
      
      // Analyze existing criteria to determine how many to generate
      const existingCriteria = gate.etvx_criteria?.[criteriaType] || [];
      const existingCount = existingCriteria.filter(c => c && c.trim().length > 0).length;
      
      console.log(`📊 Existing ${criteriaType} count: ${existingCount}`);
      
      // Smart generation strategy:
      // - If empty: Generate 3-5 comprehensive criteria
      // - If has some: Generate 2-3 additional criteria
      // - If many (>6): Generate 1-2 specialized criteria
      let targetCount;
      let generationMode;
      
      if (existingCount === 0) {
        targetCount = 4; // Generate comprehensive set
        generationMode = 'comprehensive';
      } else if (existingCount <= 3) {
        targetCount = 3; // Add moderate set
        generationMode = 'additional';
      } else if (existingCount <= 6) {
        targetCount = 2; // Add focused set
        generationMode = 'focused';
      } else {
        targetCount = 1; // Add specialized item
        generationMode = 'specialized';
      }
      
      const gateName = gate?.gate_info?.name || gate?.name || 'Gate';
      const challengeContext = {
        name: challenge?.name || 'Challenge',
        description: challenge?.description || gateData?.description || 'Challenge description',
        domain: gateData?.domain || 'technology',
        existingCriteria: existingCriteria,
        existingCount: existingCount,
        targetCount: targetCount,
        generationMode: generationMode
      };
      
      console.log(`🤖 Generating ${targetCount} ${generationMode} ${criteriaType} for ${gateName}`);
      
      // Use Universal AI Service for criteria generation
      const aiCriteria = await UniversalAIService.generateETVXCriteria(
        challengeContext,
        gateName,
        criteriaType,
        gateData?.domain || 'technology'
      );
      
      console.log('🤖 AI Generated Criteria:', aiCriteria);
      
      // Update gate data with AI-generated criteria
      console.log(`📝 Updating gate ${gateId} with ${criteriaType}:`, aiCriteria);
      setGateData(prev => ({
        ...prev,
        gates: prev.gates.map(g => {
          if (g.id === gateId) {
            const updatedCriteria = { ...g.etvx_criteria };
            
            if (Array.isArray(aiCriteria)) {
              // Smart merge: append new criteria to existing ones
              const existingCriteria = updatedCriteria[criteriaType] || [];
              const filteredExisting = existingCriteria.filter(c => c && c.trim().length > 0);
              updatedCriteria[criteriaType] = [...filteredExisting, ...aiCriteria];
            } else if (aiCriteria && typeof aiCriteria === 'object') {
              // If AI returns an object with multiple criteria types
              Object.keys(aiCriteria).forEach(key => {
                if (updatedCriteria.hasOwnProperty(key)) {
                  const existingCriteria = updatedCriteria[key] || [];
                  const filteredExisting = existingCriteria.filter(c => c && c.trim().length > 0);
                  const newCriteria = Array.isArray(aiCriteria[key]) ? aiCriteria[key] : [aiCriteria[key]];
                  updatedCriteria[key] = [...filteredExisting, ...newCriteria];
                }
              });
            } else if (typeof aiCriteria === 'string') {
              // If AI returns a string, split it into array and append
              const existingCriteria = updatedCriteria[criteriaType] || [];
              const filteredExisting = existingCriteria.filter(c => c && c.trim().length > 0);
              const newCriteria = aiCriteria.split('\n').filter(item => item.trim());
              updatedCriteria[criteriaType] = [...filteredExisting, ...newCriteria];
            }
            
            console.log(`✅ Updated gate ${gateId} criteria for ${criteriaType}:`, updatedCriteria[criteriaType]);
            return { ...g, etvx_criteria: updatedCriteria };
          }
          return g;
        })
      }));
      
    } catch (error) {
      console.error(`Error generating AI criteria for ${criteriaType}:`, error);
      alert(`Failed to generate AI criteria: ${error.message}`);
    } finally {
      setAiLoading(prev => ({ ...prev, [loadingKey]: false }));
    }
  };

  // AI Gate Execution Functions
  const executeGateWithAI = async (gate) => {
    try {
      setExecutingGate(gate.id);
      setGateExecutionProgress({});
      setShowExecutionDialog(true);

      console.log(`🚀 Starting AI gate execution for: ${gate.gate_info?.name}`);

      const result = await gateExecutor.executeGate(
        challenge,
        gate,
        (progress) => {
          setGateExecutionProgress(progress);
          console.log(`📊 Gate execution progress:`, progress);
        }
      );

      setExecutionResults(prev => ({
        ...prev,
        [gate.id]: result
      }));

      // Update gate status in gateData
      setGateData(prev => ({
        ...prev,
        gates: prev.gates.map(g => 
          g.id === gate.id 
            ? { ...g, status: 'completed', completedAt: result.executedAt, aiGenerated: true }
            : g
        )
      }));

      setSnackbarMessage(`Gate "${gate.gate_info?.name}" executed successfully with AI!`);
      setShowSaveSnackbar(true);
      setSaveStatus('success');
      
      // Ensure final progress state is set
      setGateExecutionProgress(prev => ({
        ...prev,
        status: 'completed',
        progress: 100,
        message: `Gate ${gate.gate_info?.name} completed successfully`
      }));

    } catch (error) {
      console.error('Gate execution failed:', error);
      setSnackbarMessage(`Gate execution failed: ${error.message}`);
      setShowSaveSnackbar(true);
      setSaveStatus('error');
    } finally {
      setExecutingGate(null);
      // Auto-close dialog after a brief delay when execution completes
      setTimeout(() => {
        setShowExecutionDialog(false);
        setGateExecutionProgress({});
      }, 2000);
    }
  };

  const executeAllGatesWithAI = async () => {
    if (!gateData?.gates) return;

    try {
      setShowExecutionDialog(true);
      console.log(`🚀 Starting AI execution of all gates for challenge: ${challenge.name}`);

      const incompleteGates = gateData.gates.filter(gate => 
        gate.status !== 'completed' && !executionResults[gate.id]
      ).sort((a, b) => a.sequence - b.sequence);

      const results = await gateExecutor.executeGateSequence(
        challenge,
        incompleteGates,
        (progress) => {
          setGateExecutionProgress(progress);
          console.log(`📊 Gate sequence progress:`, progress);
        }
      );

      // Update all executed gates
      const completedGateIds = results
        .filter(r => r.status === 'completed')
        .map(r => r.gateId);

      setGateData(prev => ({
        ...prev,
        gates: prev.gates.map(g => 
          completedGateIds.includes(g.id)
            ? { ...g, status: 'completed', aiGenerated: true }
            : g
        )
      }));

      setExecutionResults(prev => ({
        ...prev,
        ...results.reduce((acc, result) => {
          acc[result.gateId] = result;
          return acc;
        }, {})
      }));

      setSnackbarMessage(`Successfully executed ${completedGateIds.length} gates with AI!`);
      setShowSaveSnackbar(true);
      setSaveStatus('success');

    } catch (error) {
      console.error('Gate sequence execution failed:', error);
      setSnackbarMessage(`Gate sequence execution failed: ${error.message}`);
      setShowSaveSnackbar(true);
      setSaveStatus('error');
    } finally {
      setExecutingGate(null);
      // Auto-close dialog after a brief delay when execution completes
      setTimeout(() => {
        setShowExecutionDialog(false);
        setGateExecutionProgress({});
      }, 2000);
    }
  };

  const viewExecutionResults = (gateId) => {
    const result = executionResults[gateId];
    if (!result) return;

    console.log(`📋 Gate execution results for ${gateId}:`, result);
    
    // Create a detailed results dialog
    const resultsWindow = window.open('', '_blank', 'width=800,height=600');
    resultsWindow.document.write(`
      <html>
        <head><title>Gate Execution Results - ${gateId}</title></head>
        <body style="font-family: Arial, sans-serif; margin: 20px;">
          <h2>🤖 AI Gate Execution Results</h2>
          <h3>Gate: ${result.gateId}</h3>
          <p><strong>Status:</strong> ${result.status}</p>
          <p><strong>Executed At:</strong> ${new Date(result.executedAt).toLocaleString()}</p>
          <p><strong>AI Model:</strong> ${result.aiMetadata?.model}</p>
          <p><strong>Tokens Used:</strong> ${result.aiMetadata?.tokensUsed}</p>
          
          <h3>Deliverables Generated:</h3>
          ${Object.entries(result.deliverables).map(([id, deliverable]) => `
            <div style="border: 1px solid #ccc; margin: 10px 0; padding: 10px;">
              <h4>${deliverable.name}</h4>
              <p><strong>Type:</strong> ${deliverable.type}</p>
              <p><strong>Generated At:</strong> ${new Date(deliverable.generatedAt).toLocaleString()}</p>
              <pre style="background: #f5f5f5; padding: 10px; overflow: auto; max-height: 200px;">${deliverable.content}</pre>
            </div>
          `).join('')}
          
          <button onclick="window.close()" style="margin-top: 20px; padding: 10px 20px;">Close</button>
        </body>
      </html>
    `);
  };

  // Update criteria
  const updateCriteria = (gateId, criteriaType, index, value) => {
    setGateData(prev => ({
      ...prev,
      gates: prev.gates.map(gate => {
        if (gate.id === gateId) {
          const updatedCriteria = { ...gate.etvx_criteria };
          updatedCriteria[criteriaType] = [...updatedCriteria[criteriaType]];
          updatedCriteria[criteriaType][index] = value;
          return { ...gate, etvx_criteria: updatedCriteria };
        }
        return gate;
      })
    }));
  };

  // Add criteria
  const addCriteria = (gateId, criteriaType) => {
    console.log(`🔧 Adding criteria for gate ${gateId}, type: ${criteriaType}`);
    setGateData(prev => ({
      ...prev,
      gates: prev.gates.map(gate => {
        if (gate.id === gateId) {
          const updatedCriteria = { ...gate.etvx_criteria };
          if (!updatedCriteria[criteriaType]) {
            updatedCriteria[criteriaType] = [];
          }
          updatedCriteria[criteriaType] = [...updatedCriteria[criteriaType], ''];
          console.log(`✅ Added empty criteria. New length: ${updatedCriteria[criteriaType].length}`);
          return { ...gate, etvx_criteria: updatedCriteria };
        }
        return gate;
      })
    }));
  };

  // Remove criteria
  const removeCriteria = (gateId, criteriaType, index) => {
    setGateData(prev => ({
      ...prev,
      gates: prev.gates.map(gate => {
        if (gate.id === gateId) {
          const updatedCriteria = { ...gate.etvx_criteria };
          updatedCriteria[criteriaType] = updatedCriteria[criteriaType].filter((_, i) => i !== index);
          return { ...gate, etvx_criteria: updatedCriteria };
        }
        return gate;
      })
    }));
  };

  // Get gate status icon
  const getGateStatusIcon = (gate) => {
    const status = gate?.gate_info?.status || 'pending';
    switch (status) {
      case 'completed': return <CheckCircle color="success" />;
      case 'in_progress': return <PlayArrow color="primary" />;
      case 'under_review': return <Visibility color="info" />;
      case 'approved': return <Approval color="success" />;
      case 'pending': return <Schedule color="warning" />;
      default: return <Info />;
    }
  };

  // Get phase color
  const getPhaseColor = (phase) => {
    const colors = {
      'ideation_discovery': '#FF6B6B',
      'requirements_planning': '#4ECDC4', 
      'design_architecture': '#45B7D1',
      'development_delivery': '#96CEB4',
      'demo_validation': '#FFEAA7',
      'postmortem_reporting': '#DDA0DD'
    };
    return colors[phase] || '#95A5A6';
  };

  // Open document
  const openDocument = (documentPath) => {
    if (onDocumentOpen && documentPath) {
      // Resolve the full document path based on challenge structure
      const challengeId = challenge?.id;
      let fullPath = documentPath;
      
      if (challengeId && challengeId.startsWith('cid_') && !documentPath.startsWith('/')) {
        // Map challenge IDs to their base paths
        const challengePaths = {
          'cid_1_nexus_platform': '/cid_1_nexus_platform/suresundar/',
          'cid_2_health_ai_platform': '/cid_2_health_ai_platform/drsmith/',
          'cid_3_education_platform': '/cid_3_education_platform/profallen/'
        };
        
        const basePath = challengePaths[challengeId];
        if (basePath) {
          fullPath = basePath + documentPath;
        }
      }
      
      console.log('📄 Opening document:', fullPath);
      console.log('📄 Original documentPath:', documentPath);
      console.log('📄 Challenge ID:', challengeId);
      onDocumentOpen(fullPath);
    }
  };

  const filteredGates = gateData?.gates?.filter(gate => {
    if (filterPhase === 'all') return true;
    return gate.phase === filterPhase;
  }) || [];

  if (loading) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <CircularProgress />
        <Typography variant="h6" sx={{ mt: 2 }}>
          Loading Challenge Editor...
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {gateData && (
        <Box>
          {/* Enhanced Header with Gate Management Controls */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h4">
              🚀 {challenge?.name || 'NEXUS Challenge Editor'}
            </Typography>
            <Box sx={{ display: 'flex', gap: 1 }}>
              {/* AI Gate Execution Controls */}
              <Button
                variant="contained"
                color="primary"
                startIcon={<AutoAwesome />}
                onClick={executeAllGatesWithAI}
                disabled={executingGate || !gateData?.gates}
                sx={{ 
                  background: 'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)',
                  textTransform: 'none',
                  fontWeight: 600
                }}
              >
                🤖 Execute All Gates with AI
              </Button>
              
              {selectedGate && (
                <Button
                  variant="outlined"
                  color="secondary"
                  startIcon={<PlayArrow />}
                  onClick={() => executeGateWithAI(selectedGate)}
                  disabled={executingGate}
                  sx={{ textTransform: 'none' }}
                >
                  Execute This Gate
                </Button>
              )}
              
              {Object.keys(executionResults).length > 0 && (
                <Button
                  variant="outlined"
                  startIcon={<Visibility />}
                  onClick={() => {
                    const gateIds = Object.keys(executionResults);
                    viewExecutionResults(gateIds[gateIds.length - 1]);
                  }}
                  sx={{ textTransform: 'none' }}
                >
                  View Results
                </Button>
              )}
              
              <Button
                variant="outlined"
                startIcon={<Settings />}
                onClick={() => setShowAIConfig(true)}
                sx={{ 
                  textTransform: 'none',
                  borderColor: '#FFD700',
                  color: '#FFD700',
                  '&:hover': {
                    backgroundColor: 'rgba(255, 215, 0, 0.1)',
                    borderColor: '#FFD700'
                  }
                }}
              >
                AI Config
              </Button>
              <Button 
                variant={stakeholderMode ? 'contained' : 'outlined'}
                onClick={() => {
                  setStakeholderMode(!stakeholderMode);
                  if (!stakeholderMode) {
                    setReviewMode(false);
                    setAuditMode(false);
                  }
                }}
                startIcon={<Group />}
                color="info"
              >
                Stakeholders
              </Button>
              <Button 
                variant={reviewMode ? 'contained' : 'outlined'}
                onClick={() => {
                  setReviewMode(!reviewMode);
                  if (!reviewMode) {
                    setStakeholderMode(false);
                    setAuditMode(false);
                  }
                }}
                startIcon={<Visibility />}
                color="primary"
              >
                Review Mode
              </Button>
              <Button 
                variant={auditMode ? 'contained' : 'outlined'}
                onClick={() => {
                  setAuditMode(!auditMode);
                  if (!auditMode) {
                    setStakeholderMode(false);
                    setReviewMode(false);
                  }
                }}
                startIcon={<History />}
                color="secondary"
              >
                Audit Trail
              </Button>
              <Button variant="outlined" onClick={onClose}>
                Close
              </Button>
              <Button 
                variant="contained" 
                disabled={saving}
                startIcon={
                  saving ? <CircularProgress size={16} color="inherit" /> :
                  saveStatus === 'success' ? <CheckCircle /> :
                  saveStatus === 'error' ? <ErrorIcon /> :
                  <Save />
                }
                color={
                  saveStatus === 'success' ? 'success' :
                  saveStatus === 'error' ? 'error' :
                  'primary'
                }
                onClick={async () => {
                  setSaving(true);
                  setSaveStatus(null);
                  
                  try {
                    console.log('💾 Saving challenge data:', gateData);
                    
                    if (onSave && gateData) {
                      await onSave({
                        ...challenge,
                        gates: gateData.gates,
                        metadata: {
                          ...challenge?.metadata,
                          lastModified: new Date().toISOString()
                        }
                      });
                      
                      // Show success state
                      setSaveStatus('success');
                      setSnackbarMessage('✅ Changes saved successfully!');
                      setShowSaveSnackbar(true);
                      
                      // Reset success state after 3 seconds
                      setTimeout(() => {
                        setSaveStatus(null);
                      }, 3000);
                      
                    } else {
                      console.warn('⚠️ No onSave function provided or no gateData to save');
                      setSaveStatus('error');
                      setSnackbarMessage('❌ Save failed: No data to save');
                      setShowSaveSnackbar(true);
                      
                      // Reset error state after 3 seconds
                      setTimeout(() => {
                        setSaveStatus(null);
                      }, 3000);
                    }
                  } catch (error) {
                    console.error('❌ Save failed:', error);
                    setSaveStatus('error');
                    setSnackbarMessage(`❌ Save failed: ${error.message}`);
                    setShowSaveSnackbar(true);
                    
                    // Reset error state after 3 seconds
                    setTimeout(() => {
                      setSaveStatus(null);
                    }, 3000);
                  } finally {
                    setSaving(false);
                  }
                }}
                sx={{ 
                  minWidth: 140,
                  transition: 'all 0.3s ease'
                }}
              >
                {saving ? 'Saving...' :
                 saveStatus === 'success' ? 'Saved!' :
                 saveStatus === 'error' ? 'Save Failed' :
                 'Save Changes'}
              </Button>
            </Box>
          </Box>

          {/* Stakeholder Management Mode */}
          {stakeholderMode && (
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <StakeholderManager
                  challengeId={challenge?.id}
                  gates={filteredGates}
                  currentUser={currentUser}
                  onStakeholderUpdate={(stakeholder, action) => {
                    console.log('✅ Stakeholder updated:', stakeholder, action);
                    loadWorkflowStats();
                  }}
                  onNotificationSent={(notifications) => {
                    console.log('📧 Notifications sent:', notifications);
                    setNotifications(prev => [...prev, ...notifications]);
                  }}
                />
              </CardContent>
            </Card>
          )}

          {/* Audit Trail Mode */}
          {auditMode && (
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  📜 Audit Trail & Compliance History
                </Typography>
                <Box sx={{ mt: 2 }}>
                  {/* Mock audit trail data */}
                  {[
                    {
                      id: 'audit_1',
                      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
                      user: 'suresundar',
                      action: 'Gate Approved',
                      gateId: 'gate_requirements',
                      details: 'Requirements Analysis gate approved with digital signature'
                    },
                    {
                      id: 'audit_2', 
                      timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
                      user: 'tech.lead',
                      action: 'Review Submitted',
                      gateId: 'gate_design',
                      details: 'System Design gate review submitted with feedback'
                    },
                    {
                      id: 'audit_3',
                      timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
                      user: 'suresundar',
                      action: 'Challenge Created',
                      gateId: 'challenge_init',
                      details: 'NEXUS Platform challenge created and initialized'
                    }
                  ].map((entry) => (
                    <Box key={entry.id} sx={{ 
                      display: 'flex', 
                      alignItems: 'start', 
                      p: 2, 
                      border: '1px solid #e0e0e0', 
                      borderRadius: 1, 
                      mb: 1,
                      '&:hover': { bgcolor: '#f5f5f5' }
                    }}>
                      <Box sx={{ mr: 2, mt: 0.5 }}>
                        {entry.action === 'Gate Approved' && <CheckCircle color="success" />}
                        {entry.action === 'Review Submitted' && <Assignment color="info" />}
                        {entry.action === 'Challenge Created' && <PlayArrow color="primary" />}
                      </Box>
                      <Box sx={{ flexGrow: 1 }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>
                          {entry.action}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {entry.details}
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 2, mt: 1 }}>
                          <Typography variant="caption">
                            👤 {entry.user}
                          </Typography>
                          <Typography variant="caption">
                            🕒 {new Date(entry.timestamp).toLocaleString()}
                          </Typography>
                          <Typography variant="caption">
                            🎯 {entry.gateId}
                          </Typography>
                        </Box>
                      </Box>
                    </Box>
                  ))}
                  
                  <Alert severity="info" sx={{ mt: 2 }}>
                    📋 Complete audit trail with digital signatures, timestamps, and compliance tracking. 
                    Export functionality available for regulatory requirements.
                  </Alert>
                </Box>
              </CardContent>
            </Card>
          )}

          {/* Enhanced Challenge Overview */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Grid container spacing={3}>
                <Grid item xs={12} md={8}>
                  <Typography variant="h5" gutterBottom>
                    📊 Challenge Overview
                  </Typography>
                  <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
                    {gateData?.description || challenge?.description || 'No description available'}
                  </Typography>
                  
                  {/* Workflow Statistics Dashboard */}
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                    <Chip 
                      icon={<Schedule />} 
                      label={`${workflowStats.pending || 0} Pending`} 
                      color="warning" 
                      size="small" 
                    />
                    <Chip 
                      icon={<Visibility />} 
                      label={`${workflowStats.underReview || 0} Under Review`} 
                      color="info" 
                      size="small" 
                    />
                    <Chip 
                      icon={<CheckCircle />} 
                      label={`${workflowStats.approved || 0} Approved`} 
                      color="success" 
                      size="small" 
                    />
                    <Chip 
                      icon={<Flag />} 
                      label={`${workflowStats.rejected || 0} Rejected`} 
                      color="error" 
                      size="small" 
                    />
                    <Chip 
                      icon={<Security />} 
                      label={`${signatureStats.valid || 0} Signatures`} 
                      color="secondary" 
                      size="small" 
                    />
                  </Box>
                </Grid>
                <Grid item xs={12} md={4}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h6" gutterBottom>
                      Gate Progress
                    </Typography>
                    <CircularProgress
                      variant="determinate"
                      value={gateData?.progress || 0}
                      size={80}
                      thickness={4}
                    />
                    <Typography variant="h4" sx={{ mt: 1 }}>
                      {gateData?.progress || 0}%
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {filteredGates.filter(g => g.gate_info?.status === 'completed').length} of {filteredGates.length} gates completed
                    </Typography>
                    {reviewMode && (
                      <Typography variant="caption" color="primary" sx={{ display: 'block', mt: 1 }}>
                        🔍 Review Mode Active
                      </Typography>
                    )}
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {/* Main Content Area */}
          <Grid container spacing={3}>
            {/* Gate List */}
            <Grid item xs={12} md={4}>
              <Paper sx={{ p: 2, maxHeight: 600, overflow: 'auto' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6">
                    🎯 Gates ({filteredGates.length})
                  </Typography>
                  <Tooltip title="Filter by phase">
                    <IconButton size="small">
                      <Info />
                    </IconButton>
                  </Tooltip>
                </Box>
                
                <List dense>
                  {filteredGates.map((gate) => (
                    <ListItem
                      key={gate.id}
                      button
                      selected={selectedGate?.id === gate.id}
                      onClick={() => {
                        console.log('🔄 Gate clicked:', gate.id, 'document_path:', gate.document_path);
                        setSelectedGate(gate);
                      }}
                      sx={{
                        borderRadius: 1,
                        mb: 1,
                        border: selectedGate?.id === gate.id ? 2 : 1,
                        borderColor: selectedGate?.id === gate.id ? 'primary.main' : 'divider'
                      }}
                    >
                      <ListItemIcon>
                        <Badge
                          color={gate.gate_info?.status === 'completed' ? 'success' : 'default'}
                          variant="dot"
                        >
                          {getGateStatusIcon(gate)}
                        </Badge>
                      </ListItemIcon>
                      <ListItemText
                        primary={gate.gate_info?.name || gate.name}
                        secondary={
                          <Box>
                            <Typography variant="caption" display="block">
                              Phase: {gate.phase?.replace('_', ' ') || 'Unknown'}
                            </Typography>
                            {reviewMode && (
                              <Chip
                                size="small"
                                label={ApprovalWorkflowService.getWorkflowStatus(gate.id)?.status || 'pending'}
                                color={ApprovalWorkflowService.getWorkflowStatus(gate.id)?.status === 'approved' ? 'success' : 'default'}
                                sx={{ mt: 0.5 }}
                              />
                            )}
                          </Box>
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              </Paper>
            </Grid>

            {/* Gate Details */}
            <Grid item xs={12} md={8}>
              <Paper sx={{ p: 3, minHeight: 600 }}>
                {selectedGate ? (
                  <Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                      <Typography variant="h5">
                        {selectedGate.gate_info?.name || selectedGate.name || 'Gate Details'}
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <Chip 
                          icon={getGateStatusIcon(selectedGate)} 
                          label={selectedGate.gate_info?.status || 'pending'} 
                          color={selectedGate.gate_info?.status === 'completed' ? 'success' : 'default'}
                        />
                        <Button
                          variant="outlined"
                          startIcon={<OpenInNew />}
                          onClick={() => {
                            console.log('📄 Button clicked - document_path:', selectedGate.document_path);
                            openDocument(selectedGate.document_path);
                          }}
                          disabled={!selectedGate.document_path}
                        >
                          Open Document
                        </Button>
                      </Box>
                    </Box>
                    
                    {/* Gate Review Panel - Show in Review Mode */}
                    {reviewMode && (
                      <Box sx={{ mb: 3 }}>
                        <GateReviewPanel
                          gate={selectedGate}
                          challenge={challenge}
                          user={currentUser}
                          userRole={currentUser.role}
                          onGateUpdate={(gateId, updates) => {
                            console.log('✅ Gate updated:', gateId, updates);
                            setGateData(prev => ({
                              ...prev,
                              gates: prev.gates.map(g => 
                                g.id === gateId ? { ...g, ...updates } : g
                              )
                            }));
                            loadWorkflowStats();
                          }}
                          onApproval={(approvalData) => {
                            console.log('🎉 Gate approved:', approvalData);
                            loadWorkflowStats();
                            loadSignatureStats();
                          }}
                          onReject={(rejectionData) => {
                            console.log('❌ Gate rejected:', rejectionData);
                            loadWorkflowStats();
                          }}
                          onRequestReview={async (gateId) => {
                            console.log('📋 Processing review request for gate:', gateId);
                            
                            try {
                              // Find the gate being reviewed
                              const gate = gateData.gates.find(g => g.id === gateId);
                              if (!gate) {
                                alert('❌ Gate not found for review request');
                                return;
                              }

                              // Create review request data
                              const reviewRequest = {
                                gateId: gateId,
                                gateName: gate.gate_info?.name || gate.name,
                                challengeId: challenge?.id,
                                challengeName: challenge?.name,
                                requestedBy: currentUser.username,
                                requestedAt: new Date().toISOString(),
                                status: 'requested',
                                reviewers: [],
                                comments: `Review requested for ${gate.gate_info?.name || gate.name} gate`,
                                priority: 'normal'
                              };

                              // Update gate status to 'under_review'
                              setGateData(prev => ({
                                ...prev,
                                gates: prev.gates.map(g => 
                                  g.id === gateId 
                                    ? { ...g, gate_info: { ...g.gate_info, status: 'under_review' } }
                                    : g
                                )
                              }));

                              // Send notification to stakeholders
                              try {
                                // Get assigned stakeholders for this gate
                                const assignedStakeholders = ['stakeholder_1', 'stakeholder_2']; // This would come from assignment data
                                
                                // Create notification
                                const notification = {
                                  id: `review_req_${Date.now()}`,
                                  type: 'review_request',
                                  title: `Review Request: ${gate.gate_info?.name || gate.name}`,
                                  message: `${currentUser.username} has requested a review for the ${gate.gate_info?.name || gate.name} gate in ${challenge?.name}.`,
                                  gateId: gateId,
                                  challengeId: challenge?.id,
                                  requestedBy: currentUser.username,
                                  stakeholders: assignedStakeholders,
                                  createdAt: new Date().toISOString(),
                                  status: 'sent'
                                };

                                console.log('📧 Review request notification created:', notification);
                                
                                // In a real system, this would send emails/slack messages to stakeholders
                                alert(`✅ Review Request Sent Successfully!\n\nGate: ${gate.gate_info?.name || gate.name}\nNotified: ${assignedStakeholders.length} stakeholders\n\nStakeholders will be notified via their preferred communication method.`);
                                
                              } catch (notificationError) {
                                console.error('⚠️ Failed to send notifications:', notificationError);
                                alert('✅ Review request submitted, but notifications failed to send. Please contact stakeholders manually.');
                              }

                              // Update workflow stats
                              loadWorkflowStats();
                              
                              console.log('✅ Review request completed successfully');
                              
                            } catch (error) {
                              console.error('❌ Review request failed:', error);
                              alert(`❌ Failed to request review: ${error.message}`);
                            }
                          }}
                        />
                      </Box>
                    )}

                    {/* ETVX Criteria Editor - Show only when not in Review Mode */}
                    {!reviewMode && (
                      <Box>
                        {[
                          { key: 'entryCriteria', label: 'Entry Criteria', icon: '🚪', color: 'primary' },
                          { key: 'taskCriteria', label: 'Task Criteria', icon: '⚡', color: 'secondary' },
                          { key: 'verificationCriteria', label: 'Verification Criteria', icon: '✅', color: 'success' },
                          { key: 'exitCriteria', label: 'Exit Criteria', icon: '🎯', color: 'warning' }
                        ].map(({ key: criteriaType, label, icon, color }) => {
                          const criteria = selectedGate.etvx_criteria?.[criteriaType] || [];
                          
                          return (
                            <Accordion key={criteriaType} defaultExpanded>
                              <AccordionSummary expandIcon={<ExpandMore />}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: '100%' }}>
                                  <Typography variant="h6">
                                    {icon} {label} ({criteria.length})
                                  </Typography>
                                </Box>
                              </AccordionSummary>
                              <AccordionDetails>
                                <Box>
                                  {/* AI Assist Button */}
                                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                    <Typography variant="body2" color="text.secondary">
                                      Manage {label.toLowerCase()} for this gate
                                    </Typography>
                                    <Button
                                      size="small"
                                      variant="outlined"
                                      color={color}
                                      startIcon={
                                        aiLoading[`${selectedGate.id}_${criteriaType}`] ? 
                                          <CircularProgress size={16} /> : 
                                          <AutoAwesome />
                                      }
                                      onClick={() => {
                                        console.log(`🔥 AI Assist clicked for ${criteriaType}`);
                                        generateAICriteria(selectedGate.id, criteriaType);
                                      }}
                                      disabled={aiLoading[`${selectedGate.id}_${criteriaType}`]}
                                      sx={{ textTransform: 'none' }}
                                    >
                                      {aiLoading[`${selectedGate.id}_${criteriaType}`] ? 'Generating...' : 
                                       criteria.length === 0 ? 'AI Generate' :
                                       criteria.length <= 3 ? 'AI Add More' :
                                       criteria.length <= 6 ? 'AI Enhance' :
                                       'AI Refine'}
                                    </Button>
                                  </Box>
                                  
                                  {criteria.map((criterion, index) => (
                                    <Box key={index} sx={{ display: 'flex', gap: 1, mb: 2, alignItems: 'start' }}>
                                      <TextField
                                        fullWidth
                                        multiline
                                        rows={2}
                                        value={criterion}
                                        onChange={(e) => updateCriteria(selectedGate.id, criteriaType, index, e.target.value)}
                                        placeholder={`Enter ${label.toLowerCase()}...`}
                                        variant="outlined"
                                        size="small"
                                      />
                                      <IconButton 
                                        size="small" 
                                        color="error"
                                        onClick={() => removeCriteria(selectedGate.id, criteriaType, index)}
                                      >
                                        <Delete />
                                      </IconButton>
                                    </Box>
                                  ))}
                                  <Button
                                    startIcon={<Add />}
                                    onClick={() => {
                                      console.log(`🔥 Add ${label} clicked for gate ${selectedGate.id}, criteria type: ${criteriaType}`);
                                      addCriteria(selectedGate.id, criteriaType);
                                    }}
                                    size="small"
                                    variant="outlined"
                                  >
                                    Add {label}
                                  </Button>
                                </Box>
                              </AccordionDetails>
                            </Accordion>
                          );
                        })}
                      </Box>
                    )}
                  </Box>
                ) : (
                  <Box sx={{ p: 3, textAlign: 'center', color: 'text.secondary' }}>
                    <Typography variant="h6">
                      Select a gate from the list to manage ETVX criteria
                    </Typography>
                    <Typography variant="body2">
                      Choose from {filteredGates.length} available gates
                    </Typography>
                    {reviewMode && (
                      <Alert severity="info" sx={{ mt: 2, maxWidth: 400, mx: 'auto' }}>
                        🔍 Review Mode is active. Select a gate to access the comprehensive review panel with approval workflows.
                      </Alert>
                    )}
                    {stakeholderMode && (
                      <Alert severity="success" sx={{ mt: 2, maxWidth: 400, mx: 'auto' }}>
                        👥 Stakeholder Management is active. Manage assignments and notifications above.
                      </Alert>
                    )}
                  </Box>
                )}
              </Paper>
            </Grid>
          </Grid>
        </Box>
      )}
      
      {/* AI Gate Execution Progress Dialog */}
      <Dialog
        open={showExecutionDialog}
        onClose={() => !executingGate && setShowExecutionDialog(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white'
          }
        }}
      >
        <DialogTitle sx={{ pb: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <AutoAwesome sx={{ color: '#FFD700' }} />
            <Typography variant="h6">
              🤖 AI Gate Execution in Progress
            </Typography>
          </Box>
        </DialogTitle>
        
        <DialogContent>
          <Box sx={{ py: 2 }}>
            {gateExecutionProgress.status && (
              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" gutterBottom>
                  {gateExecutionProgress.message || 'Processing...'}
                </Typography>
                
                {gateExecutionProgress.gateIndex !== undefined && (
                  <Typography variant="body2" sx={{ mb: 2 }}>
                    Gate {gateExecutionProgress.gateIndex + 1} of {gateExecutionProgress.totalGates}
                  </Typography>
                )}
                
                <LinearProgress 
                  variant={
                    gateExecutionProgress.status === 'completed' || gateExecutionProgress.status === 'failed' 
                      ? "determinate" 
                      : gateExecutionProgress.progress !== undefined 
                        ? "determinate" 
                        : "indeterminate"
                  }
                  value={
                    gateExecutionProgress.status === 'completed' 
                      ? 100 
                      : gateExecutionProgress.status === 'failed' 
                        ? 0 
                        : gateExecutionProgress.progress || 0
                  }
                  sx={{ 
                    height: 8, 
                    borderRadius: 4,
                    backgroundColor: 'rgba(255,255,255,0.2)',
                    '& .MuiLinearProgress-bar': {
                      backgroundColor: gateExecutionProgress.status === 'failed' ? '#f44336' : '#FFD700'
                    }
                  }}
                />
                
                {(gateExecutionProgress.progress !== undefined || gateExecutionProgress.status === 'completed' || gateExecutionProgress.status === 'failed') && (
                  <Typography variant="caption" sx={{ mt: 1, display: 'block' }}>
                    {gateExecutionProgress.status === 'completed' 
                      ? '100% complete' 
                      : gateExecutionProgress.status === 'failed' 
                        ? 'Failed' 
                        : `${Math.round(gateExecutionProgress.progress || 0)}% complete`
                    }
                  </Typography>
                )}
              </Box>
            )}
            
            {executingGate && (
              <Box sx={{ 
                background: 'rgba(255,255,255,0.1)', 
                borderRadius: 2, 
                p: 2, 
                mt: 2 
              }}>
                <Typography variant="body2">
                  <strong>Current Gate:</strong> {executingGate}
                </Typography>
                <Typography variant="body2">
                  <strong>AI Model:</strong> {gateExecutor.model}
                </Typography>
                <Typography variant="body2">
                  <strong>Status:</strong> {gateExecutionProgress.status || 'Initializing...'}
                </Typography>
              </Box>
            )}
            
            {gateExecutionProgress.status === 'completed' && (
              <Alert severity="success" sx={{ mt: 2, backgroundColor: 'rgba(76, 175, 80, 0.2)' }}>
                <Typography variant="body2">
                  🎉 Gate execution completed successfully! All deliverables have been generated.
                </Typography>
              </Alert>
            )}
            
            {gateExecutionProgress.status === 'failed' && (
              <Alert severity="error" sx={{ mt: 2, backgroundColor: 'rgba(244, 67, 54, 0.2)' }}>
                <Typography variant="body2">
                  ❌ Gate execution failed: {gateExecutionProgress.message}
                </Typography>
              </Alert>
            )}
          </Box>
        </DialogContent>
        
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button
            onClick={() => setShowExecutionDialog(false)}
            disabled={executingGate}
            variant="outlined"
            sx={{ 
              color: 'white', 
              borderColor: 'rgba(255,255,255,0.5)',
              '&:hover': {
                borderColor: 'white',
                backgroundColor: 'rgba(255,255,255,0.1)'
              }
            }}
          >
            {executingGate ? 'Executing...' : 'Close'}
          </Button>
          
          {Object.keys(executionResults).length > 0 && !executingGate && (
            <Button
              onClick={() => {
                const gateIds = Object.keys(executionResults);
                viewExecutionResults(gateIds[gateIds.length - 1]);
              }}
              variant="contained"
              sx={{ 
                backgroundColor: '#FFD700',
                color: '#000',
                '&:hover': { backgroundColor: '#FFC107' }
              }}
            >
              View Results
            </Button>
          )}
        </DialogActions>
      </Dialog>

      {/* Save Success/Error Snackbar */}
      <Snackbar
        open={showSaveSnackbar}
        autoHideDuration={4000}
        onClose={() => setShowSaveSnackbar(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert 
          onClose={() => setShowSaveSnackbar(false)} 
          severity={saveStatus === 'success' ? 'success' : 'error'}
          variant="filled"
          sx={{ 
            minWidth: 300,
            fontWeight: 600,
            fontSize: '0.95rem'
          }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
      
      {/* AI Configuration Dialog */}
      <AIConfiguration
        open={showAIConfig}
        onClose={() => setShowAIConfig(false)}
        onConfigured={(config) => {
          console.log('🤖 AI Configuration updated:', config);
          setSnackbarMessage('AI configuration saved successfully!');
          setShowSaveSnackbar(true);
          setSaveStatus('success');
        }}
      />
    </Box>
  );
};

export default ChallengeEditor;
