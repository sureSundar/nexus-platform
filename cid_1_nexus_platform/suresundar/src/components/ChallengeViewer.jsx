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
  Avatar, Badge, CircularProgress
} from '@mui/material';
import {
  ExpandMore, Edit, Save, Cancel, PlayArrow, CheckCircle,
  Schedule, Assignment, Visibility, ExitToApp, AutoAwesome,
  TrendingUp, Timeline, Category, CloudSync, Error as ErrorIcon
} from '@mui/icons-material';
import { xmlToJson, jsonToXml, GATE_CATEGORIES } from '../utils/challengeTransformers';
import UniversalAIService from '../services/UniversalAIService';
import NexusEconomyService from '../services/NexusEconomyService';
import EventManagementService from '../services/EventManagementService';
import TeamManagementService from '../services/TeamManagementService';

const ChallengeViewer = ({ challenge, onSave, onUpdate }) => {
  const [editMode, setEditMode] = useState(false);
  const [activeGateStep, setActiveGateStep] = useState(0);
  const [activeSection, setActiveSection] = useState('metadata');
  const [aiLoadingGates, setAiLoadingGates] = useState({}); // Gate-specific AI loading state
  
  // Auto-save functionality
  const [autoSaveStatus, setAutoSaveStatus] = useState('saved'); // 'saving', 'saved', 'error'
  const [unsavedChanges, setUnsavedChanges] = useState(false);
  const [lastSaved, setLastSaved] = useState(new Date());

  // Transform XML to JSON for React-friendly UI/UX
  const [jsonData, setJsonData] = useState(() => xmlToJson(challenge));

  // Update JSON data when challenge prop changes
  useEffect(() => {
    setJsonData(xmlToJson(challenge));
    setLastSaved(new Date());
    setUnsavedChanges(false);
  }, [challenge]);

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

  // Handle challenge lifecycle advancement with economic transactions
  const advanceLifecyclePhase = async (nextPhaseId, userId) => {
    try {
      const currentPhase = lifecyclePhases.find(phase => 
        jsonData.lifecycle?.phases?.find(p => p.id === phase.id && p.status === 'active')
      );
      const nextPhase = lifecyclePhases.find(phase => phase.id === nextPhaseId);
      
      if (!nextPhase) {
        throw new Error('Invalid phase transition');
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

      console.log(`📊 Challenge advanced to ${nextPhase.name} (Cost: ${nextPhase.cost} NXC)`);
      return nextPhase;

    } catch (error) {
      console.error('❌ Lifecycle advancement failed:', error);
      alert(`Failed to advance to ${nextPhase?.name}: ${error.message}`);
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
      
      // Display guidance in an alert or update UI with the guidance
      alert(`🤖 AI Gate Transition Guidance for ${gateName}:\n\n${guidance}`);
      
    } catch (error) {
      console.error(`Error generating gate transition guidance for ${gateId}:`, error);
      
      // Fallback guidance
      const gateName = gateId.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
      const fallbackGuidance = `Focus on completing the ${gateName} gate systematically:\n\n• Ensure all entry criteria are met\n• Execute task activities thoroughly\n• Verify completion against criteria\n• Prepare for next gate transition`;
      
      alert(`⚠️ AI Guidance (Fallback) for ${gateName}:\n\n${fallbackGuidance}`);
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

  const renderGatesSection = () => (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        <Typography variant="h5" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          🎯 Challenge Gates
          <Chip label={`${jsonData.gates.selected.length} gates`} size="small" />
        </Typography>
        
        <Stepper activeStep={activeGateStep} orientation="vertical">
          {jsonData.gates.selected.map((gateId, index) => {
            const etvxData = jsonData.etvx[gateId] || {};
            
            return (
              <Step key={gateId}>
                <StepLabel>
                  <Typography variant="subtitle1">{gateId.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</Typography>
                </StepLabel>
                <StepContent>
                  <Grid container spacing={2}>
                    <Grid item xs={12} md={6}>
                      <Card variant="outlined" sx={{ p: 2, height: '100%' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                          <Typography variant="subtitle2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            🚪 Entry Criteria
                          </Typography>
                          {editMode && (
                            <Tooltip title="AI Assist for Entry Criteria">
                              <IconButton
                                size="small"
                                onClick={() => generateSpecificCriteria(gateId, 'entry_criteria')}
                                disabled={aiLoadingGates[`${gateId}_entry_criteria`]}
                                sx={{ 
                                  color: '#0e639c',
                                  '&:hover': { bgcolor: 'rgba(14, 99, 156, 0.1)' }
                                }}
                              >
                                {aiLoadingGates[`${gateId}_entry_criteria`] ? <CircularProgress size={16} /> : <AutoAwesome />}
                              </IconButton>
                            </Tooltip>
                          )}
                        </Box>
                        {editMode ? (
                          <TextField
                            fullWidth
                            multiline
                            rows={3}
                            value={etvxData.entry_criteria?.description || ''}
                            onChange={(e) => updateJsonData(`etvx.${gateId}.entry_criteria.description`, e.target.value)}
                            placeholder="What must be true before starting..."
                          />
                        ) : (
                          <Typography variant="body2" sx={{ opacity: 0.8 }}>
                            {etvxData.entry_criteria?.description || 'Not defined yet'}
                          </Typography>
                        )}
                      </Card>
                    </Grid>
                    
                    <Grid item xs={12} md={6}>
                      <Card variant="outlined" sx={{ p: 2, height: '100%' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                          <Typography variant="subtitle2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            ⚡ Task Activities
                          </Typography>
                          {editMode && (
                            <Tooltip title="AI Assist for Task Activities">
                              <IconButton
                                size="small"
                                onClick={() => generateSpecificCriteria(gateId, 'task_activities')}
                                disabled={aiLoadingGates[`${gateId}_task_activities`]}
                                sx={{ 
                                  color: '#0e639c',
                                  '&:hover': { bgcolor: 'rgba(14, 99, 156, 0.1)' }
                                }}
                              >
                                {aiLoadingGates[`${gateId}_task_activities`] ? <CircularProgress size={16} /> : <AutoAwesome />}
                              </IconButton>
                            </Tooltip>
                          )}
                        </Box>
                        {editMode ? (
                          <TextField
                            fullWidth
                            multiline
                            rows={3}
                            value={etvxData.task_activities?.description || ''}
                            onChange={(e) => updateJsonData(`etvx.${gateId}.task_activities.description`, e.target.value)}
                            placeholder="What activities will be performed..."
                          />
                        ) : (
                          <Typography variant="body2" sx={{ opacity: 0.8 }}>
                            {etvxData.task_activities?.description || 'Not defined yet'}
                          </Typography>
                        )}
                      </Card>
                    </Grid>
                    
                    <Grid item xs={12} md={6}>
                      <Card variant="outlined" sx={{ p: 2, height: '100%' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                          <Typography variant="subtitle2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            ✅ Verification Criteria
                          </Typography>
                          {editMode && (
                            <Tooltip title="AI Assist for Verification Criteria">
                              <IconButton
                                size="small"
                                onClick={() => generateSpecificCriteria(gateId, 'verification_criteria')}
                                disabled={aiLoadingGates[`${gateId}_verification_criteria`]}
                                sx={{ 
                                  color: '#0e639c',
                                  '&:hover': { bgcolor: 'rgba(14, 99, 156, 0.1)' }
                                }}
                              >
                                {aiLoadingGates[`${gateId}_verification_criteria`] ? <CircularProgress size={16} /> : <AutoAwesome />}
                              </IconButton>
                            </Tooltip>
                          )}
                        </Box>
                        {editMode ? (
                          <TextField
                            fullWidth
                            multiline
                            rows={3}
                            value={etvxData.verification_criteria?.description || ''}
                            onChange={(e) => updateJsonData(`etvx.${gateId}.verification_criteria.description`, e.target.value)}
                            placeholder="How will quality be validated..."
                          />
                        ) : (
                          <Typography variant="body2" sx={{ opacity: 0.8 }}>
                            {etvxData.verification_criteria?.description || 'Not defined yet'}
                          </Typography>
                        )}
                      </Card>
                    </Grid>
                    
                    <Grid item xs={12} md={6}>
                      <Card variant="outlined" sx={{ p: 2, height: '100%' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                          <Typography variant="subtitle2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            🎯 Exit Criteria
                          </Typography>
                          {editMode && (
                            <Tooltip title="AI Assist for Exit Criteria">
                              <IconButton
                                size="small"
                                onClick={() => generateSpecificCriteria(gateId, 'exit_criteria')}
                                disabled={aiLoadingGates[`${gateId}_exit_criteria`]}
                                sx={{ 
                                  color: '#0e639c',
                                  '&:hover': { bgcolor: 'rgba(14, 99, 156, 0.1)' }
                                }}
                              >
                                {aiLoadingGates[`${gateId}_exit_criteria`] ? <CircularProgress size={16} /> : <AutoAwesome />}
                              </IconButton>
                            </Tooltip>
                          )}
                        </Box>
                        {editMode ? (
                          <TextField
                            fullWidth
                            multiline
                            rows={3}
                            value={etvxData.exit_criteria?.description || ''}
                            onChange={(e) => updateJsonData(`etvx.${gateId}.exit_criteria.description`, e.target.value)}
                            placeholder="What must be completed to finish..."
                          />
                        ) : (
                          <Typography variant="body2" sx={{ opacity: 0.8 }}>
                            {etvxData.exit_criteria?.description || 'Not defined yet'}
                          </Typography>
                        )}
                      </Card>
                    </Grid>
                  </Grid>
                  
                  <Box sx={{ mt: 2, display: 'flex', gap: 1, justifyContent: 'space-between' }}>
                    <Button
                      size="small"
                      onClick={() => setActiveGateStep(index - 1)}
                      disabled={index === 0}
                      variant="outlined"
                      sx={{ 
                        color: 'rgba(255,255,255,0.8)',
                        borderColor: 'rgba(255,255,255,0.3)',
                        '&:hover': { 
                          borderColor: 'rgba(255,255,255,0.5)',
                          bgcolor: 'rgba(255,255,255,0.05)'
                        }
                      }}
                    >
                      ← Previous Gate
                    </Button>
                    
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Button
                        size="small"
                        startIcon={<AutoAwesome />}
                        variant="outlined"
                        onClick={() => generateGateTransitionGuidance(gateId, index)}
                        disabled={aiLoadingGates[`${gateId}_gate_guidance`]}
                        sx={{ 
                          color: jsonData.ui.theme.primaryColor,
                          borderColor: jsonData.ui.theme.primaryColor + '60',
                          '&:hover': { 
                            borderColor: jsonData.ui.theme.primaryColor,
                            bgcolor: jsonData.ui.theme.primaryColor + '10'
                          }
                        }}
                      >
                        {aiLoadingGates[`${gateId}_gate_guidance`] ? <CircularProgress size={16} /> : 'AI Assist'}
                      </Button>
                      
                      <Button
                        size="small"
                        onClick={() => setActiveGateStep(index + 1)}
                        disabled={index === jsonData.gates.selected.length - 1}
                        variant="contained"
                        sx={{ 
                          bgcolor: jsonData.ui.theme.primaryColor,
                          '&:hover': { bgcolor: jsonData.ui.theme.primaryColor + 'dd' }
                        }}
                      >
                        Next Gate →
                      </Button>
                    </Box>
                  </Box>
                </StepContent>
              </Step>
            );
          })}
        </Stepper>
      </CardContent>
    </Card>
  );

  return (
    <Box sx={{ p: 3, maxWidth: 1200, mx: 'auto' }}>
      {renderMetadataSection()}
      {jsonData.gates.selected.length > 0 && renderGatesSection()}
      <Box sx={{ mb: 3 }}>
        <Button variant="outlined" onClick={async () => {
          const teams = await TeamManagementService.getTeamsForChallenge(jsonData.metadata.id);
          console.log('Teams:', teams);
        }}>
          Manage Teams
        </Button>
      </Box>
      
    </Box>
  );
};

export default ChallengeViewer;
