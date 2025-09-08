/**
 * Challenge Editor with Integrated Gate Review & Approval System
 * This is the enhanced version that integrates all gate management features
 * Replace your existing ChallengeEditor.jsx with this implementation
 */

import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Card, CardContent, Button, TextField,
  Accordion, AccordionSummary, AccordionDetails, Grid, LinearProgress,
  List, ListItem, ListItemText, ListItemIcon, IconButton, Tooltip,
  Divider, Avatar, Badge, CircularProgress, Chip, Paper, Tab, Tabs,
  Dialog, DialogTitle, DialogContent, DialogActions, Alert
} from '@mui/material';
import {
  ExpandMore, Edit, Save, Cancel, AutoAwesome, CheckCircle,
  Schedule, Assignment, Visibility, PlayArrow, Stop, Timeline,
  Description, OpenInNew, Add, Delete, Info, Group, Approval,
  Security, History, Notifications, Flag, Gavel
} from '@mui/icons-material';
import UniversalAIService from '../services/UniversalAIService';
import { getPhaseInfo, getStageColor, getPhaseProgress } from '../constants/lifecyclePhases';
import GateReviewPanel from './GateReviewPanel';
import StakeholderManager from './StakeholderManager';
import ApprovalWorkflowService from '../services/ApprovalWorkflowService';
import DigitalSignatureService from '../services/DigitalSignatureService';

const ChallengeEditorWithGateReview = ({ challenge, onSave, onClose, onDocumentOpen }) => {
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

  useEffect(() => {
    loadChallengeData();
    loadWorkflowStats();
    loadSignatureStats();
  }, [challenge]);

  useEffect(() => {
    if (gateData?.gates) {
      initializeWorkflows();
    }
  }, [gateData]);

  const loadChallengeData = async () => {
    try {
      setLoading(true);
      
      // Load meta_gates.json for the selected challenge
      const challengeId = challenge?.id;
      if (challengeId && challengeId.startsWith('cid_')) {
        // Map challenge IDs to their respective paths
        const challengePaths = {
          'cid_1_nexus_platform': '/cid_1_nexus_platform/suresundar/data/meta_gates.json',
          'cid_2_health_ai_platform': '/cid_2_health_ai_platform/drsmith/data/meta_gates.json',
          'cid_3_education_platform': '/cid_3_education_platform/profallen/data/meta_gates.json'
        };
        
        const metaGatesPath = challengePaths[challengeId];
        if (!metaGatesPath) {
          console.warn(`No meta_gates.json path configured for challenge: ${challengeId}`);
          return;
        }
        
        const response = await fetch(metaGatesPath);
        if (response.ok) {
          const metaData = await response.json();
          setGateData({
            ...metaData,
            gates: metaData.gates.map(gate => ({
              ...gate,
              // Normalize ETVX criteria from meta_gates.json format to component format
              etvx_criteria: {
                entryCriteria: gate.etvx_criteria?.entry_criteria || gate.etvx_criteria?.entryCriteria || [],
                taskActivities: gate.etvx_criteria?.tasks?.map(task => 
                  typeof task === 'string' ? task : (task.description || task.name)
                ) || gate.etvx_criteria?.taskActivities || [],
                verificationCriteria: gate.etvx_criteria?.verification_criteria || gate.etvx_criteria?.verificationCriteria || [],
                exitCriteria: gate.etvx_criteria?.exit_criteria || gate.etvx_criteria?.exitCriteria || []
              }
            }))
          });
        }
      }
    } catch (error) {
      console.error('Error loading challenge data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadWorkflowStats = () => {
    const stats = ApprovalWorkflowService.getWorkflowStats();
    setWorkflowStats(stats);
  };

  const loadSignatureStats = () => {
    const stats = DigitalSignatureService.getSignatureStats();
    setSignatureStats(stats);
  };

  const initializeWorkflows = () => {
    // Initialize approval workflows for all gates
    if (gateData?.gates) {
      gateData.gates.forEach(gate => {
        ApprovalWorkflowService.initializeWorkflow(
          gate.id, 
          challenge?.id, 
          ['reviewer', 'stakeholder']
        );
      });
      console.log('🚀 Initialized workflows for', gateData.gates.length, 'gates');
    }
  };

  const generateAICriteria = async (gateId, criteriaType) => {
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
      
      const gateName = gate?.gate_info?.name || gate?.name || 'Gate';
      const challengeContext = {
        name: challenge?.name || 'Challenge',
        description: challenge?.description || gateData?.description || 'Challenge description',
        domain: gateData?.domain || 'technology'
      };
      
      console.log(`🤖 Generating AI criteria for ${gateName} - ${criteriaType}`);
      
      // Use Universal AI Service for criteria generation
      const aiCriteria = await UniversalAIService.generateETVXCriteria(
        challengeContext,
        gateName,
        criteriaType,
        gateData?.domain || 'technology'
      );
      
      console.log('🤖 AI Generated Criteria:', aiCriteria);
      
      // Update gate data with AI-generated criteria
      setGateData(prev => ({
        ...prev,
        gates: prev.gates.map(g => {
          if (g.id === gateId) {
            const updatedCriteria = { ...g.etvx_criteria };
            
            if (Array.isArray(aiCriteria)) {
              updatedCriteria[criteriaType] = aiCriteria;
            } else if (aiCriteria && typeof aiCriteria === 'object') {
              // If AI returns an object with multiple criteria types
              Object.keys(aiCriteria).forEach(key => {
                if (updatedCriteria.hasOwnProperty(key)) {
                  updatedCriteria[key] = Array.isArray(aiCriteria[key]) ? aiCriteria[key] : [aiCriteria[key]];
                }
              });
            } else if (typeof aiCriteria === 'string') {
              // If AI returns a string, split it into array
              updatedCriteria[criteriaType] = aiCriteria.split('\n').filter(item => item.trim());
            }
            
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

  const addCriteria = (gateId, criteriaType) => {
    setGateData(prev => ({
      ...prev,
      gates: prev.gates.map(gate => {
        if (gate.id === gateId) {
          const updatedCriteria = { ...gate.etvx_criteria };
          updatedCriteria[criteriaType] = [...updatedCriteria[criteriaType], ''];
          return { ...gate, etvx_criteria: updatedCriteria };
        }
        return gate;
      })
    }));
  };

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

  const openDocument = (documentPath) => {
    if (onDocumentOpen && documentPath) {
      onDocumentOpen(documentPath);
    }
  };

  const getGateStatusIcon = (gate) => {
    const status = gate?.gate_info?.status || 'pending';
    switch (status) {
      case 'completed': return <CheckCircle />;
      case 'in_progress': return <PlayArrow />;
      case 'under_review': return <Visibility />;
      case 'approved': return <Approval />;
      default: return <Schedule />;
    }
  };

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

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
        <CircularProgress />
        <Typography sx={{ ml: 2 }}>Loading challenge data...</Typography>
      </Box>
    );
  }

  const filteredGates = gateData?.gates?.filter(gate => {
    if (filterPhase === 'all') return true;
    return gate.phase === filterPhase;
  }) || [];

  return (
    <Box sx={{ p: 3 }}>
      {gateData && (
        <Box>
          {/* Enhanced Header with Gate Management Controls */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h4">
              🚀 {challenge?.name || 'NEXUS Challenge Editor'}
            </Typography>
            <Box sx={{ display: 'flex', gap: 1 }}>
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
              <Button variant="contained" onClick={onSave}>
                Save Changes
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

          {/* Enhanced Challenge Overview with Workflow Statistics */}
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
                      icon={<Cancel />} 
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
                      onClick={() => setSelectedGate(gate)}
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
                          onClick={() => openDocument(selectedGate.document_path)}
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
                            // Update gate data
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
                          onRequestReview={(reviewData) => {
                            console.log('📋 Review requested:', reviewData);
                            loadWorkflowStats();
                          }}
                        />
                      </Box>
                    )}

                    {/* ETVX Criteria Editor - Show only when not in Review Mode */}
                    {!reviewMode && (
                      <Box>
                        {[
                          { key: 'entryCriteria', label: 'Entry Criteria', icon: '🚪', color: 'primary' },
                          { key: 'taskActivities', label: 'Task Activities', icon: '⚡', color: 'secondary' },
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
                                  <Box sx={{ flexGrow: 1 }} />
                                  <Tooltip title={`AI Assist for ${label}`}>
                                    <Box
                                      component="span"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        if (!aiLoading[`${selectedGate.id}_${criteriaType}`]) {
                                          generateAICriteria(selectedGate.id, criteriaType);
                                        }
                                      }}
                                      sx={{
                                        cursor: aiLoading[`${selectedGate.id}_${criteriaType}`] ? 'not-allowed' : 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        width: 32,
                                        height: 32,
                                        borderRadius: '50%',
                                        '&:hover': {
                                          bgcolor: 'rgba(255, 255, 255, 0.1)'
                                        }
                                      }}
                                    >
                                      {aiLoading[`${selectedGate.id}_${criteriaType}`] ? 
                                        <CircularProgress size={16} /> : 
                                        <AutoAwesome color={color} />
                                      }
                                    </Box>
                                  </Tooltip>
                                </Box>
                              </AccordionSummary>
                              <AccordionDetails>
                                <Box>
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
                                    onClick={() => addCriteria(selectedGate.id, criteriaType)}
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
    </Box>
  );
};

export default ChallengeEditorWithGateReview;
