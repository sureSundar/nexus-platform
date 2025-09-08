import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  CardActions,
  Button,
  Chip,
  LinearProgress,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Badge,
  Tooltip,
  Grid,
  Paper,
  IconButton,
  Divider,
  Avatar
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  CheckCircle as CheckCircleIcon,
  PlayCircle as PlayCircleIcon,
  Pause as PauseIcon,
  Assignment as AssignmentIcon,
  Assessment as AssessmentIcon,
  Visibility as VisibilityIcon,
  Edit as EditIcon,
  PlayArrow as PlayArrowIcon,
  Stop as StopIcon,
  Info as InfoIcon,
  Timeline as TimelineIcon,
  TrendingUp as TrendingUpIcon
} from '@mui/icons-material';

const ETVXGateManager = ({ challenge }) => {
  const [projectData, setProjectData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedGate, setSelectedGate] = useState(null);
  const [gateFilter, setGateFilter] = useState('all');

  useEffect(() => {
    // Load challenge-specific gate data from challenge's quadruplet (XSD→XML→XSL→JSON)
    const loadChallengeGateData = async () => {
      try {
        // For NEXUS Platform challenge, load from meta_gates.json for comprehensive gate data
        if (challenge?.id === 'cid_1_nexus_platform' || challenge?.name?.includes('NEXUS Platform')) {
          try {
            const response = await fetch('/cid_1_nexus_platform/suresundar/data/meta_gates.json');
            if (response.ok) {
              const metaData = await response.json();
              // Transform meta_gates.json format to project data format
              const projectData = {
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
              setProjectData(projectData);
              return;
            }
          } catch (error) {
            console.log('Failed to load meta_gates.json, falling back to project JSON');
          }
          
          // Fallback to project JSON
          try {
            const response = await fetch('/cid_1_nexus_platform/suresundar/data/nexus_platform_project.json');
            if (response.ok) {
              const data = await response.json();
              setProjectData(data);
              return;
            }
          } catch (error) {
            console.log('Failed to load project JSON');
          }
        }
        
        // For other challenges, load from their specific quadruplet
        const challengeId = challenge?.id || challenge?.challengeId || 'default';
        const challengePath = challenge?.owner || 'default';
        const gateDataPath = `/${challengeId}/${challengePath}/data/${challengeId}_gates.json`;
        
        try {
          const response = await fetch(gateDataPath);
          if (response.ok) {
            const data = await response.json();
            setProjectData(data);
            return;
          }
        } catch (error) {
          console.log(`Challenge-specific gates not found at ${gateDataPath}, using default`);
        }
        
        // Fallback: use sample data with challenge-specific configuration
        setProjectData(getSampleProjectData(challenge));
      } catch (error) {
        console.error('Error loading challenge gate data:', error);
        setProjectData(getSampleProjectData(challenge));
      } finally {
        setLoading(false);
      }
    };

    loadChallengeGateData();
  }, [challenge]);

  const getSampleProjectData = (challenge) => {
    // For NEXUS Platform challenge, show 7 completed out of 50 total gates
    const isNexusPlatform = challenge?.id === 'cid_1_nexus_platform' || challenge?.name?.includes('NEXUS Platform');
    
    return {
      projectId: challenge?.id || "cid_1_nexus_platform",
      metadata: {
        title: challenge?.name || "NEXUS Platform Development",
        description: challenge?.description || "Universal systematic methodology platform",
        status: "active"
      },
      totalGates: isNexusPlatform ? 50 : 20, // NEXUS Platform has 50 gates, others have 20
      completedGates: isNexusPlatform ? 7 : 3,
      gates: [
        // Sample gates with completion status
        {
          id: "GATE-PRD-001",
          sequence: 1,
          gateInfo: {
            name: "Product Requirements Definition",
            description: "Define comprehensive product requirements",
            phase: "Requirements Gathering",
            estimatedDuration: "P7D",
            difficultyLevel: "intermediate"
          },
          deliverables: [
            {
              id: "PRD-DOC",
              required: true,
              deliverableInfo: {
                name: "Product Requirements Document",
                description: "Comprehensive PRD with traceability"
              },
              submissionData: {
                score: 95,
                feedback: "Excellent comprehensive requirements document"
              }
            }
          ]
        },
        // Add more sample gates based on challenge type
        ...(isNexusPlatform ? getNexusPlatformSampleGates() : getGenericSampleGates())
      ]
    };
  };

  const getNexusPlatformSampleGates = () => [
    {
      id: "GATE-FRD-001",
      sequence: 2,
      gateInfo: {
        name: "Functional Requirements Definition",
        description: "Elaborate functional requirements with detailed specifications",
        phase: "Requirements Elaboration",
        estimatedDuration: "P5D",
        difficultyLevel: "intermediate"
      },
      deliverables: [
        {
          id: "FRD-DOC",
          required: true,
          deliverableInfo: {
            name: "Functional Requirements Document",
            description: "Detailed functional requirements"
          },
          submissionData: {
            score: 92,
            feedback: "Comprehensive functional requirements"
          }
        }
      ]
    },
    {
      id: "GATE-NFRD-001",
      sequence: 3,
      gateInfo: {
        name: "Non-Functional Requirements",
        description: "Define quality attributes and performance requirements",
        phase: "Requirements Elaboration",
        estimatedDuration: "P4D",
        difficultyLevel: "advanced"
      },
      deliverables: [
        {
          id: "NFRD-DOC",
          required: true,
          deliverableInfo: {
            name: "Non-Functional Requirements Document",
            description: "Quality attributes and performance requirements"
          },
          submissionData: {
            score: 90,
            feedback: "Good coverage of quality attributes"
          }
        }
      ]
    },
    // Add more completed gates (4-7) and pending gates (8-50)
    ...Array.from({ length: 47 }, (_, i) => ({
      id: `GATE-${String(i + 8).padStart(3, '0')}`,
      sequence: i + 8,
      gateInfo: {
        name: `Gate ${i + 8}`,
        description: `Pending gate ${i + 8} for NEXUS Platform`,
        phase: "Pending",
        estimatedDuration: "P5D",
        difficultyLevel: "intermediate"
      },
      deliverables: []
    }))
  ];

  const getGenericSampleGates = () => [
    {
      id: "GATE-002",
      sequence: 2,
      gateInfo: {
        name: "Design Phase",
        description: "System design and architecture",
        phase: "Design",
        estimatedDuration: "P10D",
        difficultyLevel: "advanced"
      },
      deliverables: []
    }
  ];

  const getGateStatusColor = (gate) => {
    // Handle both gate structures (from XML/JSON vs meta_gates.json)
    const deliverables = gate.deliverables || [];
    const hasSubmission = deliverables.some(d => 
      d.submissionData?.score >= 85 || (d.document_mapping && gate.sequence <= (projectData?.completedGates || 0))
    );
    
    if (hasSubmission || gate.sequence <= (projectData?.completedGates || 0)) {
      return 'success';
    }
    if (gate.sequence <= (projectData?.completedGates || 0) + 2) {
      return 'warning';
    }
    return 'default';
  };

  const getGateStatusIcon = (gate) => {
    // Handle both gate structures (from XML/JSON vs meta_gates.json)
    const deliverables = gate.deliverables || [];
    const hasSubmission = deliverables.some(d => d.submissionData);
    const isCompleted = gate.sequence <= (projectData?.completedGates || 0) || 
                       deliverables.some(d => d.submissionData?.score >= 85);
    
    if (isCompleted) {
      return <CheckCircleIcon color="success" />;
    }
    if (hasSubmission || gate.sequence <= (projectData?.completedGates || 0) + 2) {
      return <PlayCircleIcon color="warning" />;
    }
    return <PauseIcon color="disabled" />;
  };

  const calculateOverallProgress = () => {
    if (!projectData) return 0;
    // Use predefined totals if available, otherwise calculate from gates
    const totalGates = projectData.totalGates || projectData.gates?.length || 0;
    const completedGates = projectData.completedGates || 
      projectData.gates?.filter(gate => 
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
    // Parse ISO 8601 duration (e.g., P7D = 7 days)
    const match = duration.match(/P(\d+)D/);
    if (match) {
      return `${match[1]} day${match[1] !== '1' ? 's' : ''}`;
    }
    return duration;
  };

  const filteredGates = projectData?.gates?.filter(gate => {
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

  if (loading) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Typography variant="h6" gutterBottom>
          Loading ETVX Gate Management System...
        </Typography>
        <LinearProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3, maxWidth: 1400, margin: '0 auto' }}>
      {/* Project Header */}
      <Paper elevation={3} sx={{ p: 3, mb: 3, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={8}>
            <Typography variant="h4" gutterBottom>
              🎯 ETVX Gate Management System
            </Typography>
            <Typography variant="h6" gutterBottom>
              {projectData?.metadata?.title}
            </Typography>
            <Typography variant="body1" sx={{ opacity: 0.9 }}>
              {projectData?.metadata?.description}
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.8, mt: 1 }}>
              Progress: {projectData?.completedGates || 0} of {projectData?.totalGates || 0} gates completed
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
                sx={{ mt: 1, height: 8, borderRadius: 4 }}
              />
            </Box>
          </Grid>
        </Grid>
      </Paper>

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
        {filteredGates.map((gate, index) => (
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
                    icon={<TimelineIcon />}
                    label={gate.gateInfo?.phase || 'N/A'} 
                    size="small" 
                    variant="outlined" 
                  />
                  <Chip 
                    icon={<InfoIcon />}
                    label={formatDuration(gate.gateInfo?.estimatedDuration)} 
                    size="small" 
                    variant="outlined" 
                  />
                </Box>

                {/* Deliverables */}
                <Typography variant="subtitle2" gutterBottom>
                  📋 Deliverables ({gate.deliverables?.length || 0})
                </Typography>
                {gate.deliverables?.map((deliverable, idx) => (
                  <Box key={deliverable.id} sx={{ mb: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {deliverable.deliverableInfo?.name}
                      </Typography>
                      {deliverable.submissionData?.score && (
                        <Chip 
                          label={`${deliverable.submissionData.score}/100`}
                          size="small"
                          color={deliverable.submissionData.score >= 85 ? 'success' : 'warning'}
                        />
                      )}
                    </Box>
                    <Typography variant="caption" color="text.secondary">
                      {deliverable.deliverableInfo?.description}
                    </Typography>
                    {deliverable.submissionData?.feedback && (
                      <Typography variant="caption" display="block" sx={{ fontStyle: 'italic', mt: 0.5 }}>
                        "{deliverable.submissionData.feedback}"
                      </Typography>
                    )}
                  </Box>
                ))}

                {/* ETVX Criteria Summary */}
                {gate.etvxCriteria && (
                  <Accordion sx={{ mt: 2 }}>
                    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                      <Typography variant="subtitle2">
                        🎯 ETVX Criteria Details
                      </Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                      <Grid container spacing={2}>
                        <Grid item xs={6}>
                          <Typography variant="caption" color="primary" fontWeight="bold">
                            Entry Criteria ({gate.etvxCriteria.entryCriteria?.length || 0})
                          </Typography>
                          <List dense>
                            {gate.etvxCriteria.entryCriteria?.map((criterion, idx) => (
                              <ListItem key={idx} sx={{ py: 0 }}>
                                <ListItemIcon sx={{ minWidth: 20 }}>
                                  <CheckCircleIcon fontSize="small" color="success" />
                                </ListItemIcon>
                                <ListItemText 
                                  primary={criterion} 
                                  primaryTypographyProps={{ variant: 'caption' }}
                                />
                              </ListItem>
                            ))}
                          </List>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography variant="caption" color="error" fontWeight="bold">
                            Exit Criteria ({gate.etvxCriteria.exitCriteria?.length || 0})
                          </Typography>
                          <List dense>
                            {gate.etvxCriteria.exitCriteria?.map((criterion, idx) => (
                              <ListItem key={idx} sx={{ py: 0 }}>
                                <ListItemIcon sx={{ minWidth: 20 }}>
                                  <PlayArrowIcon fontSize="small" color="error" />
                                </ListItemIcon>
                                <ListItemText 
                                  primary={criterion} 
                                  primaryTypographyProps={{ variant: 'caption' }}
                                />
                              </ListItem>
                            ))}
                          </List>
                        </Grid>
                      </Grid>
                    </AccordionDetails>
                  </Accordion>
                )}
              </CardContent>

              <CardActions sx={{ justifyContent: 'space-between', p: 2 }}>
                <Button 
                  startIcon={<VisibilityIcon />}
                  onClick={() => setSelectedGate(gate)}
                  size="small"
                >
                  View Details
                </Button>
                <Box>
                  <Tooltip title="Edit Gate">
                    <IconButton size="small" color="primary">
                      <EditIcon />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="AI Assessment">
                    <IconButton size="small" color="secondary">
                      <AssessmentIcon />
                    </IconButton>
                  </Tooltip>
                </Box>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Project Statistics */}
      <Paper elevation={2} sx={{ mt: 4, p: 3 }}>
        <Typography variant="h6" gutterBottom>
          📊 Project Statistics
        </Typography>
        <Grid container spacing={3}>
          <Grid item xs={12} md={3}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="primary">
                {projectData?.totalGates || projectData?.gates?.length || 0}
              </Typography>
              <Typography variant="body2">Total Gates</Typography>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="success.main">
                {projectData?.completedGates || filteredGates.filter(gate => 
                  gate.deliverables?.some(d => d.submissionData?.score >= 85)
                ).length}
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
                {(projectData?.totalGates || projectData?.gates?.length || 0) - 
                 (projectData?.completedGates || 0) - 
                 filteredGates.filter(gate => 
                   gate.deliverables?.some(d => d.submissionData && d.submissionData.score < 85)
                 ).length}
              </Typography>
              <Typography variant="body2">Pending</Typography>
            </Box>
          </Grid>
        </Grid>
      </Paper>
    </Box>
  );
};

export default ETVXGateManager;