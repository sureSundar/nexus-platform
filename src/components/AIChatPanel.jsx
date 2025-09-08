/**
 * NEXUS AI Chat Panel - Sleek Right-Side AI Assistant
 * Provides contextual AI assistance for systematic execution
 * Integrates with comprehensive 2,000 template system and Llama 3.1
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  IconButton,
  Avatar,
  Chip,
  Divider,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Button,
  Menu,
  MenuItem,
  Tooltip,
  CircularProgress,
  Alert,
  Collapse,
  Card,
  CardContent
} from '@mui/material';
import {
  Send as SendIcon,
  SmartToy as AIIcon,
  Person as UserIcon,
  MoreVert as MoreIcon,
  Clear as ClearIcon,
  Psychology as BrainIcon,
  AutoAwesome as MagicIcon,
  Lightbulb as IdeaIcon,
  Assessment as AnalysisIcon,
  School as MentorIcon,
  Security as QualityIcon,
  Warning as RiskIcon,
  TrendingUp as ProgressIcon,
  Close as CloseIcon,
  Minimize as MinimizeIcon,
  Fullscreen as ExpandIcon
} from '@mui/icons-material';
import UniversalAIService from '../services/UniversalAIService';
import PromptTemplateService from '../services/PromptTemplateService';

const AIChatPanel = ({ 
  open = true, 
  onClose, 
  currentChallenge = null,
  currentGate = null,
  contextData = {},
  width = 400 
}) => {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [aiStatus, setAiStatus] = useState('idle'); // idle, thinking, responding
  const [contextMenuAnchor, setContextMenuAnchor] = useState(null);
  const [panelMode, setPanelMode] = useState('chat'); // chat, suggestions, templates
  const [isMinimized, setIsMinimized] = useState(false);
  const [quickActions, setQuickActions] = useState([]);
  
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // AI Assistant Modes
  const assistantModes = {
    'general': { icon: <AIIcon />, name: 'General Assistant', color: 'primary' },
    'etvx': { icon: <MagicIcon />, name: 'ETVX Generation', color: 'secondary' },
    'mentor': { icon: <MentorIcon />, name: 'Systematic Mentor', color: 'info' },
    'quality': { icon: <QualityIcon />, name: 'Quality Assurance', color: 'success' },
    'risk': { icon: <RiskIcon />, name: 'Risk Assessment', color: 'warning' },
    'progress': { icon: <ProgressIcon />, name: 'Progress Coach', color: 'error' }
  };

  const [currentMode, setCurrentMode] = useState('general');

  // Initialize with welcome message
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([{
        id: Date.now(),
        type: 'ai',
        content: `🚀 **NEXUS AI Assistant Ready!**

I'm here to help you with systematic execution using the comprehensive ETVX methodology. I can assist with:

• **ETVX Generation** - Create Entry, Task, Verification, Exit criteria
• **Challenge Definition** - Improve and refine your challenges  
• **Contextual Guidance** - Get specific help for your current gate
• **Mentoring** - Learn systematic execution best practices
• **Quality Assurance** - Validate completeness and quality
• **Risk Assessment** - Identify potential blockers

${currentChallenge ? `\n🎯 **Current Challenge:** ${currentChallenge.name}` : ''}
${currentGate ? `\n📍 **Current Gate:** ${currentGate}` : ''}

How can I help you execute systematically today?`,
        timestamp: new Date(),
        mode: 'general'
      }]);
    }
  }, [currentChallenge, currentGate]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Generate quick actions based on context
  useEffect(() => {
    const actions = [];
    
    if (currentChallenge && currentGate) {
      actions.push(
        { label: 'Generate ETVX', action: 'etvx_generation', icon: <MagicIcon /> },
        { label: 'Get Guidance', action: 'contextual_guidance', icon: <IdeaIcon /> },
        { label: 'Quality Check', action: 'quality_assurance', icon: <QualityIcon /> }
      );
    } else if (currentChallenge) {
      actions.push(
        { label: 'Improve Definition', action: 'definition_assistance', icon: <BrainIcon /> },
        { label: 'Suggest Gates', action: 'gate_suggestions', icon: <AnalysisIcon /> }
      );
    } else {
      actions.push(
        { label: 'Create Challenge', action: 'challenge_creation', icon: <MagicIcon /> },
        { label: 'Learn ETVX', action: 'etvx_learning', icon: <MentorIcon /> }
      );
    }
    
    setQuickActions(actions);
  }, [currentChallenge, currentGate]);

  // Handle sending messages
  const handleSendMessage = async (message = inputMessage, actionType = null) => {
    if (!message.trim() && !actionType) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: message || `Requested: ${actionType}`,
      timestamp: new Date(),
      actionType
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);
    setAiStatus('thinking');

    try {
      let aiResponse;
      
      if (actionType) {
        aiResponse = await handleQuickAction(actionType);
      } else {
        // Simple direct chat with Llama 3.1 - no complex templates
        aiResponse = await getDirectAIResponse(message);
      }

      const aiMessage = {
        id: Date.now() + 1,
        type: 'ai',
        content: aiResponse,
        timestamp: new Date(),
        mode: currentMode,
        actionType
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error('AI response error:', error);
      const errorMessage = {
        id: Date.now() + 1,
        type: 'ai',
        content: `❌ **AI Assistant Temporarily Unavailable**

${error.message || 'Unknown error occurred'}

**Possible Solutions:**
• Check your OpenAI/Claude API keys or local Ollama setup
• Verify Llama 3.1 model is loaded
• Try again in a moment

**Fallback:** Continue with manual systematic execution using ETVX methodology.`,
        timestamp: new Date(),
        isError: true
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
      setAiStatus('idle');
    }
  };

  // Universal AI chat response with context awareness (OpenAI → Claude → Ollama)
  const getDirectAIResponse = async (message) => {
    try {
      console.log('🤖 Universal AI chat response for:', message.substring(0, 50) + '...');
      
      // Use Universal AI Service with your preferred provider order: OpenAI → Claude → Ollama
      const response = await UniversalAIService.generateChatResponse(message, {
        domain: currentChallenge?.domain || 'technology',
        challengeName: currentChallenge?.name || 'your challenge',
        currentGate: currentGate || 'current gate'
      });
      
      return response;
    } catch (error) {
      console.error('Universal AI chat response error:', error);
      return "I'm having trouble connecting to the AI services. Please check your API keys or local AI setup.";
    }
  };

  // Handle quick actions
  const handleQuickAction = async (actionType) => {
    switch (actionType) {
      case 'etvx_generation':
        if (currentChallenge && currentGate) {
          // Parallel execution for much faster response time
          const [entryCriteria, taskCriteria, verificationCriteria, exitCriteria] = await Promise.all([
            UniversalAIService.generateETVXCriteria(currentChallenge, currentGate, 'entry', currentChallenge.domain),
            UniversalAIService.generateETVXCriteria(currentChallenge, currentGate, 'tasks', currentChallenge.domain),
            UniversalAIService.generateETVXCriteria(currentChallenge, currentGate, 'verification', currentChallenge.domain),
            UniversalAIService.generateETVXCriteria(currentChallenge, currentGate, 'exit', currentChallenge.domain)
          ]);
          
          return `🎯 **ETVX Criteria for ${currentGate}**

**📍 Entry Criteria:**
${entryCriteria.map(c => `• ${c}`).join('\n')}

**⚡ Task Activities:**
${taskCriteria.map(c => `• ${c}`).join('\n')}

**✅ Verification Criteria:**
${verificationCriteria.map(c => `• ${c}`).join('\n')}

**🚪 Exit Criteria:**
${exitCriteria.map(c => `• ${c}`).join('\n')}

Ready to execute systematically!`;
        }
        return "Please select a challenge and gate first to generate ETVX criteria.";
        
      case 'definition_assistance':
        if (currentChallenge) {
          const assistance = await UniversalAIService.generateDefinitionAssistance(currentChallenge, currentChallenge.domain);
          return `🔍 **Challenge Definition Assistance**

**Enhanced Description:**
${assistance.enhancedDescription}

**Success Criteria:**
${assistance.successCriteria.map(c => `• ${c}`).join('\n')}

**Key Stakeholders:**
${assistance.keyStakeholders.map(s => `• ${s}`).join('\n')}

**Risk Considerations:**
${assistance.riskConsiderations.map(r => `• ${r}`).join('\n')}`;
        }
        return "Please select a challenge first to get definition assistance.";
        
      case 'contextual_guidance':
        if (currentChallenge && currentGate) {
          return await UniversalAIService.generateContextualGuidance(currentChallenge, currentGate, contextData.progress || 0);
        }
        return "Please select a challenge and gate to get contextual guidance.";
        
      case 'quality_assurance':
        return await PromptTemplateService.generateComprehensivePrompt(
          currentChallenge || { name: 'Current Challenge' },
          currentGate || 'current_gate',
          'verification_criteria',
          'quality_assurance'
        );
        
      default:
        return `I can help you with ${actionType}. What specific assistance do you need?`;
    }
  };

  // Determine AI intervention type based on message content
  const determineAIIntervention = (message) => {
    const lowerMessage = message.toLowerCase();
    
    if (lowerMessage.includes('etvx') || lowerMessage.includes('criteria')) return 'etvx_generation';
    if (lowerMessage.includes('improve') || lowerMessage.includes('better')) return 'definition_assistance';
    if (lowerMessage.includes('help') || lowerMessage.includes('guidance')) return 'contextual_guidance';
    if (lowerMessage.includes('mentor') || lowerMessage.includes('learn')) return 'mentoring';
    if (lowerMessage.includes('quality') || lowerMessage.includes('check')) return 'quality_assurance';
    if (lowerMessage.includes('risk') || lowerMessage.includes('problem')) return 'risk_assessment';
    if (lowerMessage.includes('progress') || lowerMessage.includes('stuck')) return 'progress_nudging';
    
    return 'contextual_guidance';
  };

  // Get contextual AI response
  const getContextualAIResponse = async (message, intervention) => {
    const context = {
      message,
      currentChallenge,
      currentGate,
      ...contextData
    };

    // Use Universal AI Service for contextual responses (OpenAI → Claude → Ollama)
    if (currentChallenge && currentGate) {
      return await UniversalAIService.generateContextualGuidance(
        currentChallenge,
        currentGate,
        contextData.progress || 0
      );
    }

    // Fallback to general chat response
    return await UniversalAIService.generateChatResponse(message, {
      domain: currentChallenge?.domain || 'general',
      challengeName: currentChallenge?.name || 'General Assistance',
      currentGate: 'general_guidance'
    });
  };

  // Handle keyboard shortcuts
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Clear chat history
  const clearChat = () => {
    setMessages([]);
    setContextMenuAnchor(null);
  };

  // Render message
  const renderMessage = (message) => (
    <ListItem key={message.id} sx={{ flexDirection: 'column', alignItems: 'flex-start', py: 1 }}>
      <Box display="flex" width="100%" mb={1}>
        <ListItemAvatar>
          <Avatar 
            sx={{ 
              width: 32, 
              height: 32,
              bgcolor: message.type === 'ai' ? 'primary.main' : 'grey.500'
            }}
          >
            {message.type === 'ai' ? <AIIcon /> : <UserIcon />}
          </Avatar>
        </ListItemAvatar>
        <Box flex={1} ml={1}>
          <Typography variant="caption" color="text.secondary">
            {message.type === 'ai' ? 'NEXUS AI' : 'You'} • {message.timestamp.toLocaleTimeString()}
            {message.mode && message.mode !== 'general' && (
              <Chip 
                label={assistantModes[message.mode]?.name || message.mode}
                size="small" 
                sx={{ ml: 1, height: 16 }}
              />
            )}
          </Typography>
        </Box>
      </Box>
      
      <Box 
        sx={{ 
          width: '100%',
          ml: 5,
          p: 2,
          bgcolor: message.type === 'ai' ? 'primary.50' : 'grey.100',
          borderRadius: 2,
          border: message.isError ? '1px solid' : 'none',
          borderColor: message.isError ? 'error.main' : 'transparent'
        }}
      >
        <Typography 
          variant="body2" 
          sx={{ whiteSpace: 'pre-wrap' }}
          color={message.isError ? 'error.main' : 'text.primary'}
        >
          {message.content}
        </Typography>
      </Box>
    </ListItem>
  );

  if (!open) return null;

  return (
    <Paper 
      elevation={8}
      sx={{ 
        width: width,
        height: 'calc(100vh - 48px)', // Account for toolbar height
        display: 'flex',
        flexDirection: 'column',
        position: 'fixed',
        right: 0,
        top: 48, // Start below the toolbar
        zIndex: 1200,
        bgcolor: 'background.paper',
        borderLeft: '1px solid',
        borderColor: 'divider'
      }}
    >
      {/* Header */}
      <Box 
        sx={{ 
          p: 2, 
          borderBottom: '1px solid',
          borderColor: 'divider',
          bgcolor: 'primary.main',
          color: 'primary.contrastText'
        }}
      >
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Box display="flex" alignItems="center">
            <BrainIcon sx={{ mr: 1 }} />
            <Typography variant="h6">
              NEXUS AI
            </Typography>
            <Chip 
              label={aiStatus === 'thinking' ? 'Thinking...' : 'Ready'}
              size="small"
              sx={{ ml: 2, bgcolor: 'rgba(255,255,255,0.2)' }}
            />
          </Box>
          
          <Box>
            <Tooltip title="More options">
              <IconButton 
                size="small" 
                sx={{ color: 'inherit' }}
                onClick={(e) => setContextMenuAnchor(e.currentTarget)}
              >
                <MoreIcon />
              </IconButton>
            </Tooltip>
            <Tooltip title={isMinimized ? "Expand" : "Minimize"}>
              <IconButton 
                size="small" 
                sx={{ color: 'inherit' }}
                onClick={() => setIsMinimized(!isMinimized)}
              >
                {isMinimized ? <ExpandIcon /> : <MinimizeIcon />}
              </IconButton>
            </Tooltip>
            <Tooltip title="Close">
              <IconButton 
                size="small" 
                sx={{ color: 'inherit' }}
                onClick={onClose}
              >
                <CloseIcon />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>

        {/* Context Info */}
        {(currentChallenge || currentGate) && !isMinimized && (
          <Box mt={1}>
            {currentChallenge && (
              <Typography variant="caption" display="block">
                🎯 Challenge: {currentChallenge.name}
              </Typography>
            )}
            {currentGate && (
              <Typography variant="caption" display="block">
                📍 Gate: {currentGate}
              </Typography>
            )}
          </Box>
        )}
      </Box>

      <Collapse in={!isMinimized}>
        {/* Quick Actions */}
        {quickActions.length > 0 && (
          <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider', flexShrink: 0 }}>
            <Typography variant="subtitle2" gutterBottom>
              Quick Actions:
            </Typography>
            <Box display="flex" gap={1} flexWrap="wrap">
              {quickActions.map((action, index) => (
                <Button
                  key={index}
                  size="small"
                  variant="outlined"
                  startIcon={action.icon}
                  onClick={() => handleSendMessage('', action.action)}
                  disabled={isLoading}
                >
                  {action.label}
                </Button>
              ))}
            </Box>
          </Box>
        )}

        {/* Messages */}
        <Box sx={{ flex: 1, overflow: 'auto', minHeight: 0 }}>
          <List sx={{ py: 0 }}>
            {messages.map(renderMessage)}
            {isLoading && (
              <ListItem>
                <ListItemAvatar>
                  <Avatar sx={{ bgcolor: 'primary.main' }}>
                    <CircularProgress size={20} sx={{ color: 'white' }} />
                  </Avatar>
                </ListItemAvatar>
                <ListItemText 
                  primary="NEXUS AI is thinking..."
                  secondary="Generating systematic execution guidance"
                />
              </ListItem>
            )}
            <div ref={messagesEndRef} />
          </List>
        </Box>

        {/* Input */}
        <Box sx={{ p: 2, borderTop: '1px solid', borderColor: 'divider', flexShrink: 0 }}>
          <Box display="flex" gap={1}>
            <TextField
              ref={inputRef}
              fullWidth
              size="small"
              placeholder="Ask about ETVX, challenges, or systematic execution..."
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={isLoading}
              multiline
              maxRows={3}
            />
            <IconButton 
              color="primary" 
              onClick={() => handleSendMessage()}
              disabled={isLoading || !inputMessage.trim()}
            >
              <SendIcon />
            </IconButton>
          </Box>
        </Box>
      </Collapse>

      {/* Context Menu */}
      <Menu
        anchorEl={contextMenuAnchor}
        open={Boolean(contextMenuAnchor)}
        onClose={() => setContextMenuAnchor(null)}
      >
        <MenuItem onClick={clearChat}>
          <ClearIcon sx={{ mr: 1 }} />
          Clear Chat
        </MenuItem>
        <MenuItem onClick={() => setContextMenuAnchor(null)}>
          <ExpandIcon sx={{ mr: 1 }} />
          Expand Panel
        </MenuItem>
      </Menu>
    </Paper>
  );
};

export default AIChatPanel;
