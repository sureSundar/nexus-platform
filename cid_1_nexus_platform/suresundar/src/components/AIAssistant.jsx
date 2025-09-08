/**
 * AI Assistant Component for NEXUS Platform
 * Provides AI-powered assistance for ETVX criteria generation and challenge guidance
 */

import React, { useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Chip,
  Alert,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  AutoAwesome,
  Psychology,
  ExpandMore,
  Refresh,
  CheckCircle,
  Warning
} from '@mui/icons-material';
import UniversalAIService from '../services/UniversalAIService';

const AIAssistant = ({ 
  challengeContext, 
  currentGate, 
  onETVXGenerated, 
  onSuggestionApplied,
  mode = 'etvx' // 'etvx', 'definition', 'mentoring', 'evaluation'
}) => {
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

  const [loading, setLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState(null);
  const [error, setError] = useState(null);
  const [providers, setProviders] = useState(null);

  // Check AI provider availability on mount
  React.useEffect(() => {
    checkProviders();
  }, []);

  const checkProviders = async () => {
    try {
      const available = await AIService.getAvailableProviders();
      setProviders(available);
    } catch (err) {
      console.error('Failed to check AI providers:', err);
    }
  };

  const generateETVXCriteria = async () => {
    if (!challengeContext || !currentGate) return;

    setLoading(true);
    setError(null);

    try {
      console.log('🤖 Smart Ollama ETVX generation for:', { gate: currentGate, domain: challengeContext.domain });
      
      // Optimized Ollama prompt for ETVX criteria
      const smartPrompt = `Generate professional ETVX criteria for "${currentGate}" gate in ${challengeContext.domain} domain.

Challenge: ${challengeContext.name || 'Challenge'}
Description: ${challengeContext.description || 'Challenge description'}

Generate ONLY JSON with this exact structure:
{
  "entry": ["Entry criterion 1", "Entry criterion 2"],
  "tasks": ["Task 1", "Task 2", "Task 3"],
  "verification": ["Verification method 1", "Verification method 2"],
  "exit": ["Exit criterion 1", "Exit criterion 2"]
}

Make criteria specific to ${currentGate} gate and ${challengeContext.domain} domain. Be professional and actionable.`;

      const result = await AIService.callOllama(smartPrompt);
      
      // Smart parsing with fallback
      let parsedResult;
      try {
        const cleanResult = result.replace(/```json\n?|\n?```/g, '').trim();
        parsedResult = JSON.parse(cleanResult);
      } catch (parseError) {
        console.warn('Ollama ETVX parsing failed, using smart fallback');
        parsedResult = {
          entry: [`${currentGate} prerequisites defined`, "Team and resources ready"],
          tasks: [`Execute ${currentGate} activities`, `Document ${currentGate} progress`, "Review and validate work"],
          verification: [`${currentGate} deliverables reviewed`, "Quality criteria met"],
          exit: [`${currentGate} completed successfully`, "Ready for next gate"]
        };
      }

      setAiResponse(parsedResult);
      
      // Notify parent component
      if (onETVXGenerated) {
        onETVXGenerated(currentGate, result);
      }
    } catch (err) {
      setError(err.message);
      console.error('AI ETVX generation failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const getChallengeDefinitionAssistance = async () => {
    if (!challengeContext) return;

    setLoading(true);
    setError(null);

    try {
      console.log('🤖 Smart Ollama definition assistance for:', { domain: challengeContext.domain, gates: challengeContext.selectedGates?.length });
      
      const result = await UniversalAIService.generateDefinitionAssistance(
        challengeContext,
        challengeContext.domain
      );

      setAiResponse(result);
    } catch (err) {
      setError(err.message);
      console.error('AI challenge assistance failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const getContextualGuidance = async () => {
    if (!challengeContext || !currentGate) return;

    setLoading(true);
    setError(null);

    try {
      console.log('🤖 Smart Ollama contextual guidance for:', { gate: currentGate, progress: challengeContext.progress });
      
      const result = await UniversalAIService.generateContextualGuidance(
        challengeContext,
        currentGate,
        challengeContext.progress || 0
      );

      setAiResponse(result);
    } catch (err) {
      setError(err.message);
      console.error('AI guidance failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const applySuggestion = (suggestion) => {
    if (onSuggestionApplied) {
      onSuggestionApplied(suggestion);
    }
  };

  const renderProviderStatus = () => {
    if (!providers) return null;

    return (
      <Box sx={{ mb: 2 }}>
        <Typography variant="caption" color="textSecondary" gutterBottom>
          AI Providers:
        </Typography>
        <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
          <Chip
            size="small"
            icon={providers.ollama.available ? <CheckCircle /> : <Warning />}
            label={`Ollama ${providers.ollama.available ? 'Ready' : 'Offline'}`}
            color={providers.ollama.available ? 'success' : 'default'}
            variant="outlined"
          />
          <Chip
            size="small"
            icon={providers.openai.available ? <CheckCircle /> : <Warning />}
            label={`GPT-4 ${providers.openai.available ? 'Ready' : 'Not Configured'}`}
            color={providers.openai.available ? 'success' : 'default'}
            variant="outlined"
          />
        </Box>
      </Box>
    );
  };

  const renderETVXMode = () => (
    <Card sx={{ 
      background: 'linear-gradient(135deg, rgba(138, 43, 226, 0.1) 0%, rgba(30, 144, 255, 0.1) 100%)',
      border: '1px solid rgba(138, 43, 226, 0.3)'
    }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <AutoAwesome sx={{ mr: 1, color: '#8a2be2' }} />
          <Typography variant="h6">AI-Assisted ETVX Generation</Typography>
          <Tooltip title="Refresh AI providers">
            <IconButton size="small" onClick={checkProviders} sx={{ ml: 'auto' }}>
              <Refresh />
            </IconButton>
          </Tooltip>
        </Box>

        {renderProviderStatus()}

        <Typography variant="body2" color="textSecondary" paragraph>
          Generate systematic Entry, Task, Verification, and eXit criteria for <strong>{currentGate}</strong>
        </Typography>

        <Button
          variant="contained"
          startIcon={loading ? <CircularProgress size={16} /> : <Psychology />}
          onClick={generateETVXCriteria}
          disabled={loading || (!providers?.ollama.available && !providers?.openai.available)}
          sx={{ 
            background: 'linear-gradient(45deg, #8a2be2 30%, #1e90ff 90%)',
            '&:hover': {
              background: 'linear-gradient(45deg, #9932cc 30%, #4169e1 90%)'
            }
          }}
        >
          {loading ? 'Generating...' : 'Generate ETVX Criteria'}
        </Button>

        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}

        {aiResponse && (
          <Box sx={{ mt: 3 }}>
            <Typography variant="subtitle2" gutterBottom>
              🤖 AI-Generated ETVX Criteria:
            </Typography>
            
            {aiResponse.entryCriteria && (
              <Accordion>
                <AccordionSummary expandIcon={<ExpandMore />}>
                  <Typography variant="subtitle2">Entry Criteria</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  {aiResponse.entryCriteria.map((criterion, idx) => (
                    <Typography key={idx} variant="body2" sx={{ mb: 1 }}>
                      • {safeString(criterion, 'Entry criterion not available')}
                    </Typography>
                  ))}
                </AccordionDetails>
              </Accordion>
            )}

            {aiResponse.taskActivities && (
              <Accordion>
                <AccordionSummary expandIcon={<ExpandMore />}>
                  <Typography variant="subtitle2">Task Activities</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  {aiResponse.taskActivities.map((activity, idx) => (
                    <Typography key={idx} variant="body2" sx={{ mb: 1 }}>
                      • {safeString(activity, 'Task activity not available')}
                    </Typography>
                  ))}
                </AccordionDetails>
              </Accordion>
            )}

            {aiResponse.verificationCriteria && (
              <Accordion>
                <AccordionSummary expandIcon={<ExpandMore />}>
                  <Typography variant="subtitle2">Verification Criteria</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  {aiResponse.verificationCriteria.map((criterion, idx) => (
                    <Typography key={idx} variant="body2" sx={{ mb: 1 }}>
                      • {safeString(criterion, 'Verification criterion not available')}
                    </Typography>
                  ))}
                </AccordionDetails>
              </Accordion>
            )}

            {aiResponse.exitCriteria && (
              <Accordion>
                <AccordionSummary expandIcon={<ExpandMore />}>
                  <Typography variant="subtitle2">Exit Criteria</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  {aiResponse.exitCriteria.map((criterion, idx) => (
                    <Typography key={idx} variant="body2" sx={{ mb: 1 }}>
                      • {safeString(criterion, 'Exit criterion not available')}
                    </Typography>
                  ))}
                </AccordionDetails>
              </Accordion>
            )}
          </Box>
        )}
      </CardContent>
    </Card>
  );

  const renderDefinitionMode = () => (
    <Card sx={{ 
      background: 'linear-gradient(135deg, rgba(255, 165, 0, 0.1) 0%, rgba(255, 69, 0, 0.1) 100%)',
      border: '1px solid rgba(255, 165, 0, 0.3)'
    }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Psychology sx={{ mr: 1, color: '#ff8c00' }} />
          <Typography variant="h6">Challenge Definition Assistant</Typography>
        </Box>

        <Typography variant="body2" color="textSecondary" paragraph>
          Get AI-powered feedback and suggestions to improve your challenge definition.
        </Typography>

        <Button
          variant="contained"
          startIcon={loading ? <CircularProgress size={16} /> : <AutoAwesome />}
          onClick={getChallengeDefinitionAssistance}
          disabled={loading}
          sx={{ 
            background: 'linear-gradient(45deg, #ff8c00 30%, #ff4500 90%)',
            '&:hover': {
              background: 'linear-gradient(45deg, #ffa500 30%, #ff6347 90%)'
            }
          }}
        >
          {loading ? 'Analyzing...' : 'Get AI Feedback'}
        </Button>

        {aiResponse && (
          <Box sx={{ mt: 3 }}>
            <Typography variant="subtitle2" gutterBottom>
              🤖 AI Feedback & Suggestions:
            </Typography>
            
            {aiResponse.feedback && (
              <Alert severity="info" sx={{ mb: 2 }}>
                {safeString(aiResponse.feedback, 'No feedback available')}
              </Alert>
            )}

            {aiResponse.suggestions && (
              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle2" gutterBottom>Suggestions:</Typography>
                {aiResponse.suggestions.map((suggestion, idx) => (
                  <Box key={idx} sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <Typography variant="body2" sx={{ flex: 1 }}>
                      • {safeString(suggestion, 'No suggestion available')}
                    </Typography>
                    <Button
                      size="small"
                      onClick={() => applySuggestion(suggestion)}
                      sx={{ ml: 1 }}
                    >
                      Apply
                    </Button>
                  </Box>
                ))}
              </Box>
            )}
          </Box>
        )}
      </CardContent>
    </Card>
  );

  const renderMentoringMode = () => (
    <Card sx={{ 
      background: 'linear-gradient(135deg, rgba(34, 139, 34, 0.1) 0%, rgba(0, 128, 0, 0.1) 100%)',
      border: '1px solid rgba(34, 139, 34, 0.3)'
    }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Psychology sx={{ mr: 1, color: '#228b22' }} />
          <Typography variant="h6">AI Mentor</Typography>
        </Box>

        <Typography variant="body2" color="textSecondary" paragraph>
          Get contextual guidance and nudges to keep your challenge execution on track.
        </Typography>

        <Button
          variant="contained"
          startIcon={loading ? <CircularProgress size={16} /> : <AutoAwesome />}
          onClick={getContextualGuidance}
          disabled={loading}
          sx={{ 
            background: 'linear-gradient(45deg, #228b22 30%, #008000 90%)',
            '&:hover': {
              background: 'linear-gradient(45deg, #32cd32 30%, #228b22 90%)'
            }
          }}
        >
          {loading ? 'Thinking...' : 'Get Guidance'}
        </Button>

        {aiResponse && (
          <Box sx={{ mt: 3 }}>
            <Alert severity="success">
              <Typography variant="subtitle2" gutterBottom>
                🤖 AI Mentor Says:
              </Typography>
              <Typography variant="body2">
                {safeString(aiResponse.content || aiResponse, 'AI response not available')}
              </Typography>
            </Alert>
          </Box>
        )}
      </CardContent>
    </Card>
  );

  // Render based on mode
  switch (mode) {
    case 'definition':
      return renderDefinitionMode();
    case 'mentoring':
      return renderMentoringMode();
    case 'etvx':
    default:
      return renderETVXMode();
  }
};

export default AIAssistant;
