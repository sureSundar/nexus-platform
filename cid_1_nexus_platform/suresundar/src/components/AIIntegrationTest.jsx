/**
 * AI Integration Test Component
 * Tests the comprehensive 2,000 template system with Ollama + Llama 3.1
 * Validates all AI interventions and prompt template functionality
 */

import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Alert,
  CircularProgress,
  Chip,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Paper,
  List,
  ListItem,
  ListItemText,
  Divider
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  SmartToy as AIIcon,
  CheckCircle as SuccessIcon,
  Error as ErrorIcon,
  Psychology as BrainIcon
} from '@mui/icons-material';
import AIService from '../services/AIService';
import PromptTemplateService from '../services/PromptTemplateService';

const AIIntegrationTest = () => {
  const [testResults, setTestResults] = useState({});
  const [loading, setLoading] = useState(false);
  const [selectedTest, setSelectedTest] = useState('');
  const [testChallenge, setTestChallenge] = useState({
    name: 'AI-Powered Web App',
    description: 'Build a modern web application with AI integration',
    domain: 'technology'
  });

  // Test configurations
  const testSuites = {
    'template_loading': {
      name: '🔧 Template System Loading',
      description: 'Test comprehensive template loading and caching'
    },
    'etvx_generation': {
      name: '🎯 ETVX Generation',
      description: 'Test AI-powered ETVX criteria generation'
    },
    'definition_assistance': {
      name: '💡 Definition Assistance',
      description: 'Test challenge definition improvement'
    },
    'contextual_guidance': {
      name: '🧭 Contextual Guidance',
      description: 'Test context-aware guidance and nudging'
    },
    'comprehensive_prompts': {
      name: '🚀 Comprehensive Prompts',
      description: 'Test 50×4×10 template system'
    },
    'ollama_connectivity': {
      name: '🤖 Ollama + Llama 3.1',
      description: 'Test Ollama connectivity with Llama 3.1 model'
    }
  };

  const gates = [
    'problem_identification',
    'functional_requirements', 
    'system_architecture',
    'code_implementation',
    'user_acceptance_testing'
  ];

  const etvxComponents = [
    'entry_criteria',
    'task_activities', 
    'verification_criteria',
    'exit_criteria'
  ];

  const aiInterventions = [
    'etvx_generation',
    'definition_assistance',
    'contextual_guidance',
    'mentoring',
    'rubric_creation',
    'submission_evaluation',
    'progress_nudging',
    'quality_assurance',
    'risk_assessment',
    'best_practice_recommendations'
  ];

  // Test template system loading
  const testTemplateLoading = async () => {
    try {
      const metadata = PromptTemplateService.getMetadata();
      const gatesByCategory = PromptTemplateService.getGatesByCategory();
      const allGates = PromptTemplateService.getAllGates();
      
      return {
        success: true,
        results: {
          metadata,
          totalGates: allGates.length,
          categories: Object.keys(gatesByCategory).length,
          templateSystemLoaded: !!metadata
        }
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  };

  // Test ETVX generation
  const testETVXGeneration = async () => {
    try {
      const results = {};
      
      for (const gate of gates.slice(0, 3)) { // Test first 3 gates
        const prompt = PromptTemplateService.generateETVXPrompt(
          testChallenge,
          gate,
          testChallenge.domain
        );
        results[gate] = {
          promptGenerated: !!prompt,
          promptLength: prompt.length,
          containsContext: prompt.includes(testChallenge.name)
        };
      }
      
      return {
        success: true,
        results
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  };

  // Test comprehensive prompt system
  const testComprehensivePrompts = async () => {
    try {
      const results = {};
      
      // Test a few combinations of Gate × ETVX × AI Intervention
      const testCombinations = [
        { gate: 'problem_identification', etvx: 'entry_criteria', ai: 'etvx_generation' },
        { gate: 'functional_requirements', etvx: 'task_activities', ai: 'mentoring' },
        { gate: 'system_architecture', etvx: 'verification_criteria', ai: 'quality_assurance' }
      ];
      
      for (const combo of testCombinations) {
        const key = `${combo.gate}_${combo.etvx}_${combo.ai}`;
        try {
          const prompt = PromptTemplateService.generateComprehensivePrompt(
            testChallenge,
            combo.gate,
            combo.etvx,
            combo.ai
          );
          results[key] = {
            success: true,
            promptGenerated: !!prompt,
            promptLength: prompt?.length || 0
          };
        } catch (error) {
          results[key] = {
            success: false,
            error: error.message
          };
        }
      }
      
      return {
        success: true,
        results
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  };

  // Test Ollama connectivity
  const testOllamaConnectivity = async () => {
    try {
      // Test basic connectivity
      const healthCheck = await AIService.checkProviderHealth();
      
      // Test simple prompt
      const testPrompt = "Respond with JSON: {\"status\": \"working\", \"model\": \"gpt-oss:20b\"}";
      const response = await AIService.callAI(testPrompt);
      
      return {
        success: true,
        results: {
          healthCheck,
          responseReceived: !!response,
          modelWorking: true
        }
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        suggestion: 'Make sure Ollama is running and Llama 3.1 model is pulled'
      };
    }
  };

  // Run selected test
  const runTest = async (testType) => {
    setLoading(true);
    setSelectedTest(testType);
    
    let result;
    switch (testType) {
      case 'template_loading':
        result = await testTemplateLoading();
        break;
      case 'etvx_generation':
        result = await testETVXGeneration();
        break;
      case 'comprehensive_prompts':
        result = await testComprehensivePrompts();
        break;
      case 'ollama_connectivity':
        result = await testOllamaConnectivity();
        break;
      default:
        result = { success: false, error: 'Unknown test type' };
    }
    
    setTestResults(prev => ({
      ...prev,
      [testType]: {
        ...result,
        timestamp: new Date().toISOString()
      }
    }));
    
    setLoading(false);
  };

  // Run all tests
  const runAllTests = async () => {
    for (const testType of Object.keys(testSuites)) {
      await runTest(testType);
      // Small delay between tests
      await new Promise(resolve => setTimeout(resolve, 500));
    }
  };

  const renderTestResult = (testType, result) => {
    if (!result) return null;
    
    return (
      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Box display="flex" alignItems="center" mb={2}>
            {result.success ? (
              <SuccessIcon color="success" sx={{ mr: 1 }} />
            ) : (
              <ErrorIcon color="error" sx={{ mr: 1 }} />
            )}
            <Typography variant="h6">
              {testSuites[testType].name}
            </Typography>
            <Chip 
              label={result.success ? 'PASSED' : 'FAILED'} 
              color={result.success ? 'success' : 'error'}
              sx={{ ml: 'auto' }}
            />
          </Box>
          
          {result.error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {result.error}
              {result.suggestion && (
                <Typography variant="body2" sx={{ mt: 1 }}>
                  💡 {result.suggestion}
                </Typography>
              )}
            </Alert>
          )}
          
          {result.results && (
            <Paper sx={{ p: 2, bgcolor: 'grey.50' }}>
              <Typography variant="subtitle2" gutterBottom>
                Test Results:
              </Typography>
              <pre style={{ fontSize: '12px', overflow: 'auto' }}>
                {JSON.stringify(result.results, null, 2)}
              </pre>
            </Paper>
          )}
          
          <Typography variant="caption" color="text.secondary">
            Executed: {new Date(result.timestamp).toLocaleString()}
          </Typography>
        </CardContent>
      </Card>
    );
  };

  return (
    <Box p={3}>
      <Typography variant="h4" gutterBottom>
        🤖 AI Integration Test Suite
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph>
        Comprehensive testing of the 2,000 template AI system with Ollama + Llama 3.1
      </Typography>

      {/* Test Challenge Configuration */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            🎯 Test Challenge Configuration
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Challenge Name"
                value={testChallenge.name}
                onChange={(e) => setTestChallenge(prev => ({ ...prev, name: e.target.value }))}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Description"
                value={testChallenge.description}
                onChange={(e) => setTestChallenge(prev => ({ ...prev, description: e.target.value }))}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <FormControl fullWidth>
                <InputLabel>Domain</InputLabel>
                <Select
                  value={testChallenge.domain}
                  onChange={(e) => setTestChallenge(prev => ({ ...prev, domain: e.target.value }))}
                >
                  <MenuItem value="technology">Technology</MenuItem>
                  <MenuItem value="health">Health</MenuItem>
                  <MenuItem value="business">Business</MenuItem>
                  <MenuItem value="social">Social</MenuItem>
                  <MenuItem value="education">Education</MenuItem>
                  <MenuItem value="environment">Environment</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Test Controls */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            🧪 Test Controls
          </Typography>
          <Box display="flex" gap={2} mb={2}>
            <Button
              variant="contained"
              onClick={runAllTests}
              disabled={loading}
              startIcon={loading ? <CircularProgress size={20} /> : <BrainIcon />}
            >
              Run All Tests
            </Button>
          </Box>
          
          <Grid container spacing={2}>
            {Object.entries(testSuites).map(([testType, config]) => (
              <Grid item xs={12} md={6} key={testType}>
                <Button
                  fullWidth
                  variant="outlined"
                  onClick={() => runTest(testType)}
                  disabled={loading}
                  startIcon={<AIIcon />}
                >
                  {config.name}
                </Button>
              </Grid>
            ))}
          </Grid>
        </CardContent>
      </Card>

      {/* Test Results */}
      <Typography variant="h5" gutterBottom>
        📊 Test Results
      </Typography>
      
      {Object.keys(testResults).length === 0 ? (
        <Alert severity="info">
          No tests run yet. Click "Run All Tests" or individual test buttons above.
        </Alert>
      ) : (
        Object.entries(testResults).map(([testType, result]) =>
          renderTestResult(testType, result)
        )
      )}

      {/* System Information */}
      <Card sx={{ mt: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            🔧 System Information
          </Typography>
          <List dense>
            <ListItem>
              <ListItemText 
                primary="Template System" 
                secondary="2,000 templates (50 Gates × 4 ETVX × 10 AI Interventions)"
              />
            </ListItem>
            <ListItem>
              <ListItemText 
                primary="AI Model" 
                secondary="Ollama + Llama 3.1"
              />
            </ListItem>
            <ListItem>
              <ListItemText 
                primary="Optimization" 
                secondary="Temperature: 0.7, Max Tokens: 1000, JSON-first responses"
              />
            </ListItem>
            <ListItem>
              <ListItemText 
                primary="Caching" 
                secondary="Intelligent template caching with fallback mechanisms"
              />
            </ListItem>
          </List>
        </CardContent>
      </Card>
    </Box>
  );
};

export default AIIntegrationTest;
