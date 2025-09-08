/**
 * NEXUS AI Challenge Synthesizer
 * Generates real-world, high-quality challenges using Ollama + Llama 3.1
 * Creates comprehensive challenges with ETVX criteria for any domain
 */

import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Grid,
  Alert,
  CircularProgress,
  Collapse,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  TextField,
  Slider,
  Switch,
  FormControlLabel,
  Paper,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider
} from '@mui/material';
import {
  AutoAwesome as MagicIcon,
  Psychology as BrainIcon,
  Lightbulb as IdeaIcon,
  Refresh as RefreshIcon,
  Save as SaveIcon,
  Visibility as PreviewIcon,
  ExpandMore as ExpandMoreIcon,
  Engineering as TechIcon,
  LocalHospital as HealthIcon,
  Business as BusinessIcon,
  Public as SocialIcon,
  School as EducationIcon,
  Nature as EnvironmentIcon,
  Star as StarIcon,
  CheckCircle as CheckIcon,
  Error as ErrorIcon,
  Tune as TuneIcon
} from '@mui/icons-material';
import UniversalAIService from '../services/UniversalAIService';
import PromptTemplateService from '../services/PromptTemplateService';

const AIChallengesSynthesizer = ({ onChallengeGenerated, onClose }) => {
  // Utility function to safely extract string content from any data format
  const safeString = (value, fallback = '') => {
    if (typeof value === 'string') return value;
    if (typeof value === 'number') return value.toString();
    if (value && typeof value === 'object') {
      if (value.content) return safeString(value.content, fallback);
      if (value.toString && typeof value.toString === 'function') {
        const str = value.toString();
        return str === '[object Object]' ? fallback : str;
      }
    }
    return fallback || 'N/A';
  };

  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedChallenges, setGeneratedChallenges] = useState([]);
  const [selectedDomain, setSelectedDomain] = useState('technology');
  const [complexityLevel, setComplexityLevel] = useState(3);
  const [challengeType, setChallengeType] = useState('practical');
  const [industryFocus, setIndustryFocus] = useState('');
  const [includeETVX, setIncludeETVX] = useState(true);
  const [generateMultiple, setGenerateMultiple] = useState(true);
  const [previewChallenge, setPreviewChallenge] = useState(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [advancedSettingsOpen, setAdvancedSettingsOpen] = useState(false);
  const [aiProviderStatus, setAiProviderStatus] = useState(null);

  // Check AI provider status on component mount
  useEffect(() => {
    const checkProviderStatus = async () => {
      try {
        const status = await UniversalAIService.getProviderStatus();
        setAiProviderStatus(status);
        console.log('🤖 AI Provider Status:', status);
      } catch (error) {
        console.warn('Failed to get AI provider status:', error);
        setAiProviderStatus({ current: 'fallback', error: true });
      }
    };
    
    checkProviderStatus();
  }, []);

  // Domain configurations with real-world focus areas
  const domainConfigs = {
    technology: {
      name: 'Technology',
      icon: <TechIcon />,
      color: '#2196F3',
      focusAreas: [
        'Web Development', 'Mobile Apps', 'AI/ML', 'Cloud Computing', 
        'DevOps', 'Cybersecurity', 'IoT', 'Blockchain', 'Data Engineering'
      ],
      industries: [
        'FinTech', 'HealthTech', 'EdTech', 'E-commerce', 'Gaming', 
        'SaaS', 'Enterprise Software', 'Startups'
      ]
    },
    health: {
      name: 'Health & Medical',
      icon: <HealthIcon />,
      color: '#4CAF50',
      focusAreas: [
        'Patient Care', 'Medical Devices', 'Telemedicine', 'Clinical Research',
        'Health Analytics', 'Medical AI', 'Public Health', 'Mental Health'
      ],
      industries: [
        'Hospitals', 'Clinics', 'Pharmaceutical', 'Medical Devices',
        'Health Insurance', 'Research Institutions', 'Public Health'
      ]
    },
    business: {
      name: 'Business & Strategy',
      icon: <BusinessIcon />,
      color: '#FF9800',
      focusAreas: [
        'Market Expansion', 'Product Launch', 'Operations', 'Customer Experience',
        'Digital Transformation', 'Supply Chain', 'Innovation', 'Sustainability'
      ],
      industries: [
        'Retail', 'Manufacturing', 'Consulting', 'Financial Services',
        'Real Estate', 'Logistics', 'Energy', 'Automotive'
      ]
    },
    social: {
      name: 'Social Impact',
      icon: <SocialIcon />,
      color: '#9C27B0',
      focusAreas: [
        'Community Development', 'Social Justice', 'Accessibility', 'Diversity & Inclusion',
        'Poverty Reduction', 'Human Rights', 'Civic Engagement', 'Social Innovation'
      ],
      industries: [
        'Non-profits', 'Government', 'Social Enterprises', 'NGOs',
        'Community Organizations', 'Advocacy Groups', 'Foundations'
      ]
    },
    education: {
      name: 'Education & Learning',
      icon: <EducationIcon />,
      color: '#3F51B5',
      focusAreas: [
        'Curriculum Design', 'Online Learning', 'Student Engagement', 'Assessment',
        'Educational Technology', 'Teacher Training', 'Accessibility', 'Skills Development'
      ],
      industries: [
        'K-12 Schools', 'Universities', 'Corporate Training', 'EdTech Companies',
        'Online Platforms', 'Vocational Training', 'Adult Education'
      ]
    },
    environment: {
      name: 'Environment & Sustainability',
      icon: <EnvironmentIcon />,
      color: '#4CAF50',
      focusAreas: [
        'Climate Change', 'Renewable Energy', 'Waste Management', 'Conservation',
        'Sustainable Agriculture', 'Green Technology', 'Carbon Reduction', 'Biodiversity'
      ],
      industries: [
        'Clean Energy', 'Environmental Consulting', 'Agriculture', 'Manufacturing',
        'Government Agencies', 'Research Institutions', 'Green Startups'
      ]
    }
  };

  const complexityLevels = {
    1: { name: 'Beginner', description: 'Simple, well-defined challenges' },
    2: { name: 'Intermediate', description: 'Moderate complexity with some ambiguity' },
    3: { name: 'Advanced', description: 'Complex, multi-faceted challenges' },
    4: { name: 'Expert', description: 'Highly complex, strategic challenges' },
    5: { name: 'Visionary', description: 'Cutting-edge, transformational challenges' }
  };

  const challengeTypes = {
    practical: 'Practical Implementation',
    research: 'Research & Innovation',
    strategic: 'Strategic Planning',
    optimization: 'Process Optimization',
    transformation: 'Digital Transformation',
    startup: 'Startup/New Venture'
  };

  // Generate AI-powered challenges
  const generateChallenges = async () => {
    setIsGenerating(true);
    setGeneratedChallenges([]);

    try {
      const domainConfig = domainConfigs[selectedDomain];
      const complexityConfig = complexityLevels[complexityLevel];
      
      // Create comprehensive prompt for challenge generation
      const challengePrompt = `You are an expert challenge architect for the NEXUS platform, specializing in creating real-world, high-quality challenges for systematic execution.

CONTEXT:
- Domain: ${domainConfig.name}
- Complexity Level: ${complexityConfig.name} (${complexityConfig.description})
- Challenge Type: ${challengeTypes[challengeType]}
- Industry Focus: ${industryFocus || 'General'}
- Focus Areas: ${domainConfig.focusAreas.join(', ')}

TASK: Generate ${generateMultiple ? '3' : '1'} comprehensive, real-world challenge(s) that:

1. **REAL-WORLD RELEVANCE**: Address actual problems/opportunities in the ${selectedDomain} domain
2. **SYSTEMATIC EXECUTION**: Can be broken down using ETVX methodology
3. **MEASURABLE OUTCOMES**: Have clear success criteria and deliverables
4. **APPROPRIATE COMPLEXITY**: Match the ${complexityConfig.name} level
5. **INDUSTRY ALIGNMENT**: Relevant to ${industryFocus || domainConfig.industries.join(' or ')}

For each challenge, provide:
- **Name**: Compelling, specific challenge title
- **Description**: Detailed problem statement and context (2-3 paragraphs)
- **Business Value**: Why this challenge matters (ROI, impact, strategic importance)
- **Success Metrics**: Quantifiable measures of success
- **Key Stakeholders**: Who would be involved
- **Estimated Timeline**: Realistic timeframe for completion
- **Required Skills**: Technical and soft skills needed
- **Risk Factors**: Potential challenges and mitigation strategies

${includeETVX ? `
- **Suggested Gates**: 5-8 relevant ETVX gates for systematic execution
- **Entry Criteria**: What must be in place to start
- **Key Deliverables**: Major outputs and milestones
` : ''}

Return as JSON array:
[
  {
    "name": "Challenge Name",
    "description": "Detailed description...",
    "businessValue": "Why it matters...",
    "successMetrics": ["Metric 1", "Metric 2", "Metric 3"],
    "stakeholders": ["Stakeholder 1", "Stakeholder 2"],
    "timeline": "3-6 months",
    "requiredSkills": ["Skill 1", "Skill 2"],
    "riskFactors": ["Risk 1", "Risk 2"],
    "suggestedGates": ["gate1", "gate2", "gate3"],
    "entryCriteria": ["Criteria 1", "Criteria 2"],
    "keyDeliverables": ["Deliverable 1", "Deliverable 2"],
    "domain": "${selectedDomain}",
    "complexity": ${complexityLevel},
    "type": "${challengeType}",
    "industry": "${industryFocus || 'General'}"
  }
]

Focus on creating challenges that a professional team would actually tackle in the real world. Make them specific, actionable, and valuable.`;

      console.log('🤖 Smart Ollama challenge generation for:', { domain: selectedDomain, type: challengeType, industry: industryFocus });

      // Use Smart Ollama Service for efficient challenge generation
      const challengeCount = generateMultiple ? 3 : 1;
      console.log('🚀 Generating challenges with Universal AI Service...');
      let challenges = await UniversalAIService.generateChallengeSuggestions(
        selectedDomain.toLowerCase(),
        challengeType,
        challengeCount
      );

      // Deduplicate within this batch by normalized name
      const normalizeName = (s) => (s || '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, ' ')
        .trim()
        .replace(/\s+/g, ' ');

      const seen = new Set();
      challenges = challenges.filter(c => {
        const key = `${normalizeName(c.domain)}::${normalizeName(c.name)}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });

      // Add metadata and IDs
      const enhancedChallenges = challenges.map((challenge, index) => ({
        ...challenge,
        id: `ai-challenge-${Date.now()}-${index}`,
        generatedAt: new Date().toISOString(),
        aiGenerated: true,
        qualityScore: calculateQualityScore(challenge)
      }));

      setGeneratedChallenges(enhancedChallenges);
      
    } catch (error) {
      console.error('Challenge generation failed:', error);
      setGeneratedChallenges([{
        id: `fallback-${Date.now()}`,
        name: `${domainConfigs[selectedDomain].name} Challenge - AI Unavailable`,
        description: `A ${challengeTypes[challengeType].toLowerCase()} challenge in the ${selectedDomain} domain. The AI service is currently unavailable, but you can manually create a challenge using the NEXUS systematic execution framework.`,
        businessValue: "Practice systematic execution methodology",
        successMetrics: ["Challenge completion", "ETVX methodology application"],
        stakeholders: ["Project team"],
        timeline: "2-4 weeks",
        requiredSkills: ["Domain knowledge", "Systematic thinking"],
        riskFactors: ["Manual effort required"],
        suggestedGates: ["problem_identification", "requirements_analysis", "solution_design", "implementation", "validation"],
        entryCriteria: ["Challenge scope defined"],
        keyDeliverables: ["Solution", "Lessons learned"],
        domain: selectedDomain,
        complexity: complexityLevel,
        type: challengeType,
        industry: industryFocus || 'General',
        generatedAt: new Date().toISOString(),
        aiGenerated: false,
        qualityScore: 3,
        error: error.message
      }]);
    } finally {
      setIsGenerating(false);
    }
  };

  // Calculate quality score based on challenge completeness
  const calculateQualityScore = (challenge) => {
    let score = 0;
    if (challenge.name && challenge.name.length > 10) score += 1;
    if (challenge.description && challenge.description.length > 100) score += 1;
    if (challenge.businessValue && challenge.businessValue.length > 50) score += 1;
    if (challenge.successMetrics && challenge.successMetrics.length >= 2) score += 1;
    if (challenge.suggestedGates && challenge.suggestedGates.length >= 3) score += 1;
    return Math.min(5, score);
  };

  // Handle challenge preview
  const handlePreviewChallenge = (challenge) => {
    setPreviewChallenge(challenge);
    setPreviewOpen(true);
  };

  // Handle challenge selection and creation
  const handleCreateChallenge = (challenge) => {
    // Basic quality guard: prevent creation if name is too short or description missing
    const nameOk = (challenge?.name || '').trim().length >= 6;
    const descOk = (challenge?.description || '').trim().length >= 40;
    if (!nameOk || !descOk) {
      alert('Please select a higher-quality challenge (longer name/description). You can also regenerate for better options.');
      return;
    }
    if (onChallengeGenerated) {
      onChallengeGenerated(challenge);
    }
  };

  // Render challenge card
  const renderChallengeCard = (challenge, index) => (
    <Card key={challenge.id} sx={{ mb: 2, border: '1px solid', borderColor: 'divider' }}>
      <CardContent>
        <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
          <Box display="flex" alignItems="center" gap={1}>
            {domainConfigs[challenge.domain]?.icon}
            <Typography variant="h6" component="h3">
              {safeString(challenge.name, 'Untitled Challenge')}
            </Typography>
            <Chip 
              label={`Quality: ${challenge.qualityScore}/5`}
              color={challenge.qualityScore >= 4 ? 'success' : challenge.qualityScore >= 3 ? 'warning' : 'error'}
              size="small"
            />
          </Box>
          <Box display="flex" gap={1}>
            <Tooltip title="Preview Challenge">
              <IconButton size="small" onClick={() => handlePreviewChallenge(challenge)}>
                <PreviewIcon />
              </IconButton>
            </Tooltip>
            <Button
              variant="contained"
              size="small"
              startIcon={<SaveIcon />}
              onClick={() => handleCreateChallenge(challenge)}
              sx={{ bgcolor: domainConfigs[challenge.domain]?.color }}
            >
              Create
            </Button>
          </Box>
        </Box>

        <Typography variant="body2" color="text.secondary" paragraph>
          {safeString(challenge.description, 'No description available').substring(0, 200)}...
        </Typography>

        <Box display="flex" gap={1} mb={2} flexWrap="wrap">
          <Chip label={challengeTypes[challenge.type] || safeString(challenge.type, 'Unknown Type')} size="small" />
          <Chip label={`Level ${safeString(challenge.complexity, 'Unknown')}`} size="small" />
          <Chip label={safeString(challenge.timeline, 'Unknown Timeline')} size="small" />
          {challenge.industry && <Chip label={safeString(challenge.industry, 'Unknown Industry')} size="small" />}
        </Box>

        <Typography variant="body2" color="primary" sx={{ fontWeight: 500 }}>
          💰 Business Value: {safeString(challenge.businessValue, 'Generated by AI for systematic execution practice').substring(0, 100)}...
        </Typography>
      </CardContent>
    </Card>
  );

  return (
    <Box>
      <Typography variant="h5" gutterBottom display="flex" alignItems="center" gap={1}>
        <BrainIcon color="primary" />
        AI Challenge Synthesizer
        <Chip label="Llama 3.1 Powered" size="small" color="primary" />
      </Typography>
      
      <Typography variant="body2" color="text.secondary" paragraph>
        Generate real-world, high-quality challenges for systematic execution using AI
      </Typography>

      {/* Configuration Panel */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            🎯 Challenge Configuration
          </Typography>
          
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Domain</InputLabel>
                <Select
                  value={selectedDomain}
                  onChange={(e) => setSelectedDomain(e.target.value)}
                  label="Domain"
                >
                  {Object.entries(domainConfigs).map(([key, config]) => (
                    <MenuItem key={key} value={key}>
                      <Box display="flex" alignItems="center" gap={1}>
                        {config.icon}
                        {config.name}
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Challenge Type</InputLabel>
                <Select
                  value={challengeType}
                  onChange={(e) => setChallengeType(e.target.value)}
                  label="Challenge Type"
                >
                  {Object.entries(challengeTypes).map(([key, name]) => (
                    <MenuItem key={key} value={key}>{name}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Industry Focus (Optional)"
                value={industryFocus}
                onChange={(e) => setIndustryFocus(e.target.value)}
                placeholder="e.g., FinTech, Healthcare, E-commerce"
                helperText={`Suggestions: ${domainConfigs[selectedDomain]?.industries.slice(0, 3).join(', ')}`}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <Typography gutterBottom>
                Complexity Level: {complexityLevels[complexityLevel].name}
              </Typography>
              <Slider
                value={complexityLevel}
                onChange={(e, value) => setComplexityLevel(value)}
                min={1}
                max={5}
                step={1}
                marks
                valueLabelDisplay="auto"
                valueLabelFormat={(value) => complexityLevels[value].name}
              />
              <Typography variant="caption" color="text.secondary">
                {complexityLevels[complexityLevel].description}
              </Typography>
            </Grid>
          </Grid>

          <Box mt={2} display="flex" gap={2} alignItems="center">
            <FormControlLabel
              control={
                <Switch
                  checked={includeETVX}
                  onChange={(e) => setIncludeETVX(e.target.checked)}
                />
              }
              label="Include ETVX Gates"
            />
            <FormControlLabel
              control={
                <Switch
                  checked={generateMultiple}
                  onChange={(e) => setGenerateMultiple(e.target.checked)}
                />
              }
              label="Generate Multiple Options"
            />
            <Button
              variant="outlined"
              size="small"
              startIcon={<TuneIcon />}
              onClick={() => setAdvancedSettingsOpen(!advancedSettingsOpen)}
            >
              Advanced
            </Button>
          </Box>

          {/* Advanced Settings */}
          <Collapse in={advancedSettingsOpen}>
            <Box mt={2} p={2} bgcolor="grey.50" borderRadius={1}>
              <Typography variant="subtitle2" gutterBottom>
                Advanced AI Settings
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Model: Llama 3.1 via Ollama | Temperature: 0.7 | Max Tokens: 1000
              </Typography>
            </Box>
          </Collapse>
        </CardContent>
      </Card>

      {/* AI Provider Status */}
      {aiProviderStatus && (
        <Box mb={2}>
          <Alert 
            severity={aiProviderStatus.error ? 'warning' : 'info'} 
            sx={{ mb: 2 }}
            icon={<BrainIcon />}
          >
            <Typography variant="body2">
              <strong>AI Provider:</strong> {
                aiProviderStatus.current === 'claude' ? '🤖 Claude API (Anthropic)' :
                aiProviderStatus.current === 'openai' ? '🚀 OpenAI GPT (ChatGPT)' :
                aiProviderStatus.current === 'ollama' ? '🦙 Ollama + Llama 3.1 (Local)' :
                '⚠️ Fallback Mode'
              }
              {aiProviderStatus.error && ' - Using fallback responses'}
            </Typography>
          </Alert>
        </Box>
      )}

      {/* Generate Button */}
      <Box mb={3}>
        <Button
          variant="contained"
          size="large"
          startIcon={isGenerating ? <CircularProgress size={20} /> : <MagicIcon />}
          onClick={generateChallenges}
          disabled={isGenerating}
          sx={{ 
            bgcolor: domainConfigs[selectedDomain]?.color,
            '&:hover': { bgcolor: domainConfigs[selectedDomain]?.color }
          }}
        >
          {isGenerating ? 'Generating Challenges...' : 'Generate AI Challenges'}
        </Button>
      </Box>

      {/* Generated Challenges */}
      {generatedChallenges.length > 0 && (
        <Box>
          <Typography variant="h6" gutterBottom display="flex" alignItems="center" gap={1}>
            <StarIcon color="primary" />
            Generated Challenges ({generatedChallenges.length})
          </Typography>
          
          {generatedChallenges.map(renderChallengeCard)}
        </Box>
      )}

      {/* Challenge Preview Dialog */}
      <Dialog
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Challenge Preview: {safeString(previewChallenge?.name, 'Untitled Challenge')}
        </DialogTitle>
        <DialogContent>
          {previewChallenge && (
            <Box>
              <Typography variant="body1" paragraph>
                {safeString(previewChallenge.description, 'No description available')}
              </Typography>
              
              <Divider sx={{ my: 2 }} />
              
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" gutterBottom>
                    Success Metrics:
                  </Typography>
                  <List dense>
                    {previewChallenge.successMetrics?.map((metric, index) => (
                      <ListItem key={index}>
                        <ListItemIcon><CheckIcon color="success" /></ListItemIcon>
                        <ListItemText primary={safeString(metric, 'Success metric not available')} />
                      </ListItem>
                    ))}
                  </List>
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" gutterBottom>
                    Suggested Gates:
                  </Typography>
                  <List dense>
                    {previewChallenge.suggestedGates?.map((gate, index) => (
                      <ListItem key={index}>
                        <ListItemIcon><StarIcon color="primary" /></ListItemIcon>
                        <ListItemText primary={safeString(gate, 'Gate not available').replace('_', ' ').toUpperCase()} />
                      </ListItem>
                    ))}
                  </List>
                </Grid>
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPreviewOpen(false)}>Close</Button>
          <Button
            variant="contained"
            onClick={() => {
              handleCreateChallenge(previewChallenge);
              setPreviewOpen(false);
            }}
          >
            Create Challenge
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AIChallengesSynthesizer;
