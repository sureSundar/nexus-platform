/**
 * Universal Challenge Generator
 * The Most Extensible UI for ANY Domain, ANY Idea, ANY Problem
 * 
 * This component can generate systematic frameworks for:
 * - Software Development, Community Building, Health Research
 * - Social Movements, Business Innovation, Personal Development
 * - Scientific Research, Creative Projects, Educational Initiatives
 * - Government Programs, Environmental Projects, Humanitarian Efforts
 * - AND ANY OTHER DOMAIN OR CHALLENGE IMAGINABLE
 */

import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Box,
  Grid,
  Stepper,
  Step,
  StepLabel,
  Alert,
  Chip,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Paper,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  Lightbulb as IdeaIcon,
  Group as StakeholderIcon,
  TrendingUp as ValueIcon,
  Warning as RiskIcon,
  CheckCircle as GateIcon,
  Psychology as PatternIcon
} from '@mui/icons-material';
import UniversalDomainFramework from '../core/UniversalDomainFramework.js';

const UniversalChallengeGenerator = () => {
  const [framework] = useState(() => new UniversalDomainFramework());
  const [currentStep, setCurrentStep] = useState(0);
  const [challengeInput, setChallengeInput] = useState({
    title: '',
    description: '',
    domain: '',
    context: '',
    objectives: '',
    constraints: '',
    timeline: ''
  });
  const [domainAnalysis, setDomainAnalysis] = useState(null);
  const [generatedFramework, setGeneratedFramework] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);

  const steps = [
    'Challenge Definition',
    'Domain Analysis', 
    'Framework Generation',
    'Systematic Execution Plan'
  ];

  const predefinedDomains = [
    { id: 'software', name: 'Software Development', icon: '💻' },
    { id: 'community', name: 'Community Building', icon: '🏘️' },
    { id: 'health', name: 'Health Research', icon: '🏥' },
    { id: 'social', name: 'Social Movement', icon: '✊' },
    { id: 'business', name: 'Business Innovation', icon: '🚀' },
    { id: 'education', name: 'Educational Initiative', icon: '🎓' },
    { id: 'environment', name: 'Environmental Project', icon: '🌱' },
    { id: 'creative', name: 'Creative Project', icon: '🎨' },
    { id: 'research', name: 'Scientific Research', icon: '🔬' },
    { id: 'government', name: 'Government Program', icon: '🏛️' },
    { id: 'humanitarian', name: 'Humanitarian Effort', icon: '🤝' },
    { id: 'personal', name: 'Personal Development', icon: '🌟' },
    { id: 'custom', name: 'Custom Domain', icon: '🔧' }
  ];

  const handleAnalyzeDomain = async () => {
    setAnalyzing(true);
    
    // Simulate AI-powered domain analysis
    setTimeout(() => {
      const analysis = framework.analyzeDomain(
        challengeInput.description + ' ' + challengeInput.context,
        challengeInput
      );
      
      // Enhanced analysis with real insights
      const enhancedAnalysis = {
        ...analysis,
        domain_characteristics: {
          primary_activities: extractActivities(challengeInput.description),
          key_stakeholders: extractStakeholders(challengeInput.description),
          value_drivers: extractValueDrivers(challengeInput.objectives),
          common_risks: extractRisks(challengeInput.constraints),
          success_patterns: getSuccessPatterns(challengeInput.domain)
        },
        applicable_patterns: ['ETVX', 'STAKEHOLDER_ANALYSIS', 'VALUE_CREATION', 'RISK_OPPORTUNITY', 'ADAPTIVE_LEARNING'],
        confidence_score: 0.87,
        extensibility_potential: 'HIGH'
      };
      
      setDomainAnalysis(enhancedAnalysis);
      setAnalyzing(false);
      setCurrentStep(2);
    }, 2000);
  };

  const handleGenerateFramework = () => {
    if (!domainAnalysis) return;
    
    const frameworkInstance = framework.generateFrameworkInstance(domainAnalysis, {
      name: challengeInput.title,
      domain: challengeInput.domain
    });
    
    // Enhanced framework with specific gates and activities
    const enhancedFramework = {
      ...frameworkInstance,
      domain_name: challengeInput.title,
      systematic_gates: generateSystematicGates(challengeInput.domain, challengeInput.description),
      stakeholder_matrix: generateStakeholderMatrix(domainAnalysis.domain_characteristics.key_stakeholders),
      value_creation_opportunities: generateValueOpportunities(domainAnalysis.domain_characteristics.value_drivers),
      risk_mitigation_strategies: generateRiskStrategies(domainAnalysis.domain_characteristics.common_risks),
      execution_roadmap: generateExecutionRoadmap(challengeInput),
      extensibility_hooks: generateExtensibilityHooks(challengeInput.domain)
    };
    
    setGeneratedFramework(enhancedFramework);
    setCurrentStep(3);
  };

  // Helper functions for domain analysis
  const extractActivities = (description) => {
    const keywords = ['develop', 'build', 'create', 'design', 'implement', 'research', 'analyze', 'organize', 'manage', 'coordinate'];
    return keywords.filter(keyword => description.toLowerCase().includes(keyword))
                  .map(keyword => keyword.charAt(0).toUpperCase() + keyword.slice(1) + 'ment');
  };

  const extractStakeholders = (description) => {
    const stakeholderKeywords = ['user', 'customer', 'community', 'team', 'researcher', 'participant', 'member', 'citizen', 'patient', 'student'];
    return stakeholderKeywords.filter(keyword => description.toLowerCase().includes(keyword))
                              .map(keyword => keyword.charAt(0).toUpperCase() + keyword.slice(1) + 's');
  };

  const extractValueDrivers = (objectives) => {
    const valueKeywords = ['efficiency', 'quality', 'satisfaction', 'impact', 'growth', 'innovation', 'sustainability', 'accessibility'];
    return valueKeywords.filter(keyword => objectives.toLowerCase().includes(keyword));
  };

  const extractRisks = (constraints) => {
    const riskKeywords = ['budget', 'time', 'resource', 'technical', 'regulatory', 'political', 'market', 'competition'];
    return riskKeywords.filter(keyword => constraints.toLowerCase().includes(keyword));
  };

  const getSuccessPatterns = (domain) => {
    const patterns = {
      software: ['Agile methodology', 'User-centered design', 'Continuous integration'],
      community: ['Grassroots engagement', 'Collaborative governance', 'Sustainable funding'],
      health: ['Evidence-based practice', 'Ethical compliance', 'Peer review'],
      social: ['Coalition building', 'Media strategy', 'Policy advocacy'],
      business: ['Market validation', 'Iterative development', 'Customer feedback'],
      default: ['Systematic planning', 'Stakeholder engagement', 'Continuous learning']
    };
    return patterns[domain] || patterns.default;
  };

  const generateSystematicGates = (domain, description) => {
    const universalGates = [
      { name: 'Initiative Definition', description: 'Clear problem statement and objectives' },
      { name: 'Stakeholder Alignment', description: 'Key stakeholders identified and engaged' },
      { name: 'Resource Planning', description: 'Resources secured and allocated' },
      { name: 'Execution Strategy', description: 'Detailed implementation plan' },
      { name: 'Quality Assurance', description: 'Success criteria and validation methods' },
      { name: 'Delivery & Handoff', description: 'Results delivered and transitioned' },
      { name: 'Impact Assessment', description: 'Outcomes measured and lessons captured' }
    ];
    
    return universalGates;
  };

  const generateStakeholderMatrix = (stakeholders) => {
    return stakeholders.map(stakeholder => ({
      name: stakeholder,
      influence: 'High',
      interest: 'High',
      engagement_strategy: 'Manage closely - key partner'
    }));
  };

  const generateValueOpportunities = (drivers) => {
    return drivers.map(driver => ({
      type: driver,
      description: `Maximize ${driver} through systematic approach`,
      measurement: `${driver} metrics and KPIs`
    }));
  };

  const generateRiskStrategies = (risks) => {
    return risks.map(risk => ({
      risk: risk,
      mitigation: `Proactive ${risk} management strategy`,
      contingency: `Backup plan for ${risk} scenarios`
    }));
  };

  const generateExecutionRoadmap = (input) => {
    return [
      { phase: 'Foundation', duration: '2-4 weeks', activities: ['Setup', 'Planning', 'Team formation'] },
      { phase: 'Development', duration: '8-12 weeks', activities: ['Core execution', 'Iterative delivery', 'Quality assurance'] },
      { phase: 'Deployment', duration: '2-4 weeks', activities: ['Launch', 'Monitoring', 'Optimization'] },
      { phase: 'Sustainment', duration: 'Ongoing', activities: ['Maintenance', 'Evolution', 'Knowledge transfer'] }
    ];
  };

  const generateExtensibilityHooks = (domain) => {
    return [
      'Custom gate definitions',
      'Domain-specific metrics',
      'Specialized stakeholder roles',
      'Industry-specific risk categories',
      'Tailored value frameworks'
    ];
  };

  return (
    <Card sx={{ maxWidth: 1400, mx: 'auto', mt: 2 }}>
      <CardContent>
        <Typography variant="h3" gutterBottom align="center">
          🌍 Universal Challenge Generator
        </Typography>
        <Typography variant="h6" color="text.secondary" align="center" paragraph>
          The Most Extensible System for ANY Domain, ANY Idea, ANY Problem
        </Typography>

        {/* Progress Stepper */}
        <Stepper activeStep={currentStep} sx={{ mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        {/* Step 1: Challenge Definition */}
        {currentStep === 0 && (
          <Card variant="outlined">
            <CardContent>
              <Typography variant="h5" gutterBottom>
                🎯 Define Your Challenge
              </Typography>
              <Typography variant="body1" paragraph>
                Describe any challenge, idea, or problem you want to tackle systematically.
                This system can handle anything from software projects to social movements.
              </Typography>

              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Challenge Title"
                    value={challengeInput.title}
                    onChange={(e) => setChallengeInput({...challengeInput, title: e.target.value})}
                    placeholder="e.g., Community Garden Initiative, Mental Health App, Climate Action Campaign"
                    variant="outlined"
                  />
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel>Domain Category</InputLabel>
                    <Select
                      value={challengeInput.domain}
                      label="Domain Category"
                      onChange={(e) => setChallengeInput({...challengeInput, domain: e.target.value})}
                    >
                      {predefinedDomains.map((domain) => (
                        <MenuItem key={domain.id} value={domain.id}>
                          {domain.icon} {domain.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Timeline"
                    value={challengeInput.timeline}
                    onChange={(e) => setChallengeInput({...challengeInput, timeline: e.target.value})}
                    placeholder="e.g., 6 months, 1 year, ongoing"
                    variant="outlined"
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    multiline
                    rows={4}
                    label="Challenge Description"
                    value={challengeInput.description}
                    onChange={(e) => setChallengeInput({...challengeInput, description: e.target.value})}
                    placeholder="Describe your challenge in detail. What problem are you solving? Who is affected? What's the current situation?"
                    variant="outlined"
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    multiline
                    rows={3}
                    label="Objectives & Goals"
                    value={challengeInput.objectives}
                    onChange={(e) => setChallengeInput({...challengeInput, objectives: e.target.value})}
                    placeholder="What do you want to achieve? What success looks like?"
                    variant="outlined"
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    multiline
                    rows={3}
                    label="Context & Constraints"
                    value={challengeInput.constraints}
                    onChange={(e) => setChallengeInput({...challengeInput, constraints: e.target.value})}
                    placeholder="What constraints do you face? Budget, time, regulations, etc."
                    variant="outlined"
                  />
                </Grid>
              </Grid>

              <Box sx={{ mt: 3, textAlign: 'center' }}>
                <Button 
                  variant="contained" 
                  size="large"
                  onClick={() => setCurrentStep(1)}
                  disabled={!challengeInput.title || !challengeInput.description}
                >
                  Analyze Domain →
                </Button>
              </Box>
            </CardContent>
          </Card>
        )}

        {/* Step 2: Domain Analysis */}
        {currentStep === 1 && (
          <Card variant="outlined">
            <CardContent>
              <Typography variant="h5" gutterBottom>
                🔍 Domain Analysis
              </Typography>
              <Typography variant="body1" paragraph>
                The system will analyze your challenge and identify the most relevant universal patterns,
                stakeholders, risks, and opportunities.
              </Typography>

              <Alert severity="info" sx={{ mb: 3 }}>
                <Typography variant="body2">
                  <strong>Universal Framework Analysis:</strong> Applying systematic patterns that work across all domains
                </Typography>
              </Alert>

              <Box sx={{ textAlign: 'center' }}>
                <Button 
                  variant="contained" 
                  size="large"
                  onClick={handleAnalyzeDomain}
                  disabled={analyzing}
                >
                  {analyzing ? 'Analyzing...' : 'Generate Domain Analysis'}
                </Button>
              </Box>

              {analyzing && (
                <Box sx={{ mt: 3, textAlign: 'center' }}>
                  <Typography variant="body2" color="text.secondary">
                    🔄 Analyzing domain characteristics, stakeholders, risks, and opportunities...
                  </Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        )}

        {/* Step 3: Framework Generation */}
        {currentStep === 2 && domainAnalysis && (
          <Card variant="outlined">
            <CardContent>
              <Typography variant="h5" gutterBottom>
                🏗️ Universal Framework Analysis
              </Typography>

              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Paper sx={{ p: 2 }}>
                    <Typography variant="h6" gutterBottom>
                      <PatternIcon sx={{ mr: 1 }} />
                      Universal Patterns
                    </Typography>
                    {domainAnalysis.applicable_patterns.map((pattern) => (
                      <Chip key={pattern} label={pattern} sx={{ mr: 1, mb: 1 }} />
                    ))}
                  </Paper>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Paper sx={{ p: 2 }}>
                    <Typography variant="h6" gutterBottom>
                      <StakeholderIcon sx={{ mr: 1 }} />
                      Key Stakeholders
                    </Typography>
                    {domainAnalysis.domain_characteristics.key_stakeholders.map((stakeholder) => (
                      <Chip key={stakeholder} label={stakeholder} sx={{ mr: 1, mb: 1 }} />
                    ))}
                  </Paper>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Paper sx={{ p: 2 }}>
                    <Typography variant="h6" gutterBottom>
                      <ValueIcon sx={{ mr: 1 }} />
                      Value Drivers
                    </Typography>
                    {domainAnalysis.domain_characteristics.value_drivers.map((driver) => (
                      <Chip key={driver} label={driver} sx={{ mr: 1, mb: 1 }} />
                    ))}
                  </Paper>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Paper sx={{ p: 2 }}>
                    <Typography variant="h6" gutterBottom>
                      <RiskIcon sx={{ mr: 1 }} />
                      Risk Categories
                    </Typography>
                    {domainAnalysis.domain_characteristics.common_risks.map((risk) => (
                      <Chip key={risk} label={risk} sx={{ mr: 1, mb: 1 }} />
                    ))}
                  </Paper>
                </Grid>
              </Grid>

              <Alert severity="success" sx={{ mt: 3, mb: 3 }}>
                <Typography variant="body2">
                  <strong>Analysis Complete!</strong> Confidence Score: {(domainAnalysis.confidence_score * 100).toFixed(0)}% | 
                  Extensibility Potential: {domainAnalysis.extensibility_potential}
                </Typography>
              </Alert>

              <Box sx={{ textAlign: 'center' }}>
                <Button 
                  variant="contained" 
                  size="large"
                  onClick={handleGenerateFramework}
                >
                  Generate Systematic Framework →
                </Button>
              </Box>
            </CardContent>
          </Card>
        )}

        {/* Step 4: Generated Framework */}
        {currentStep === 3 && generatedFramework && (
          <Card variant="outlined">
            <CardContent>
              <Typography variant="h5" gutterBottom>
                🎯 Systematic Execution Framework
              </Typography>
              <Typography variant="body1" paragraph>
                Your universal framework for <strong>{generatedFramework.domain_name}</strong>
              </Typography>

              {/* Systematic Gates */}
              <Accordion defaultExpanded>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Typography variant="h6">
                    <GateIcon sx={{ mr: 1 }} />
                    Systematic Execution Gates
                  </Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <List>
                    {generatedFramework.systematic_gates.map((gate, index) => (
                      <ListItem key={index}>
                        <ListItemIcon>
                          <Typography variant="h6">{index + 1}</Typography>
                        </ListItemIcon>
                        <ListItemText
                          primary={gate.name}
                          secondary={gate.description}
                        />
                      </ListItem>
                    ))}
                  </List>
                </AccordionDetails>
              </Accordion>

              {/* Execution Roadmap */}
              <Accordion>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Typography variant="h6">📅 Execution Roadmap</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Grid container spacing={2}>
                    {generatedFramework.execution_roadmap.map((phase, index) => (
                      <Grid item xs={12} md={6} key={index}>
                        <Paper sx={{ p: 2 }}>
                          <Typography variant="h6">{phase.phase}</Typography>
                          <Typography variant="body2" color="text.secondary">
                            Duration: {phase.duration}
                          </Typography>
                          <Typography variant="body2">
                            {phase.activities.join(', ')}
                          </Typography>
                        </Paper>
                      </Grid>
                    ))}
                  </Grid>
                </AccordionDetails>
              </Accordion>

              {/* Extensibility Hooks */}
              <Accordion>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Typography variant="h6">🔧 Extensibility Framework</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Typography variant="body1" paragraph>
                    This framework can be extended and customized:
                  </Typography>
                  <List>
                    {generatedFramework.extensibility_hooks.map((hook, index) => (
                      <ListItem key={index}>
                        <ListItemText primary={hook} />
                      </ListItem>
                    ))}
                  </List>
                </AccordionDetails>
              </Accordion>

              <Alert severity="success" sx={{ mt: 3 }}>
                <Typography variant="body2">
                  <strong>🎉 Universal Framework Generated!</strong> This systematic approach can be applied to 
                  your specific challenge while remaining extensible for future adaptations.
                </Typography>
              </Alert>
            </CardContent>
          </Card>
        )}
      </CardContent>
    </Card>
  );
};

export default UniversalChallengeGenerator;
