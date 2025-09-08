/**
 * AI Configuration Component
 * Allows users to configure OpenAI API settings for gate execution
 */

import React, { useState, useEffect } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions, Button,
  TextField, Typography, Box, Alert, CircularProgress,
  FormControl, InputLabel, Select, MenuItem, Chip, Switch,
  FormControlLabel, Grid, Card, CardContent, Divider
} from '@mui/material';
import {
  Settings, AutoAwesome, CheckCircle, Error as ErrorIcon,
  Visibility, VisibilityOff, Save, Science
} from '@mui/icons-material';
import AIGateExecutor from '../services/AIGateExecutor';

const AIConfiguration = ({ open, onClose, onConfigured }) => {
  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState('gpt-4');
  const [showApiKey, setShowApiKey] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [autoExecute, setAutoExecute] = useState(false);
  const [maxTokens, setMaxTokens] = useState(4000);
  const [temperature, setTemperature] = useState(0.7);

  useEffect(() => {
    if (open) {
      loadSavedConfig();
    }
  }, [open]);

  const loadSavedConfig = () => {
    const savedKey = localStorage.getItem('nexus_openai_key');
    const savedModel = localStorage.getItem('nexus_openai_model');
    const savedAutoExecute = localStorage.getItem('nexus_auto_execute') === 'true';
    const savedMaxTokens = localStorage.getItem('nexus_max_tokens');
    const savedTemperature = localStorage.getItem('nexus_temperature');

    if (savedKey) setApiKey(savedKey);
    if (savedModel) setModel(savedModel);
    if (savedMaxTokens) setMaxTokens(parseInt(savedMaxTokens));
    if (savedTemperature) setTemperature(parseFloat(savedTemperature));
    setAutoExecute(savedAutoExecute);
  };

  const testConnection = async () => {
    if (!apiKey) {
      setTestResult({ success: false, message: 'Please enter an API key' });
      return;
    }

    setTesting(true);
    setTestResult(null);

    try {
      const executor = new AIGateExecutor();
      executor.configureOpenAI(apiKey, model);
      
      const result = await executor.testConnection();
      setTestResult(result);
      
      if (result.success) {
        console.log('✅ OpenAI connection successful');
      }
    } catch (error) {
      setTestResult({
        success: false,
        message: error.message
      });
    } finally {
      setTesting(false);
    }
  };

  const saveConfiguration = () => {
    // Save to localStorage
    localStorage.setItem('nexus_openai_key', apiKey);
    localStorage.setItem('nexus_openai_model', model);
    localStorage.setItem('nexus_auto_execute', autoExecute.toString());
    localStorage.setItem('nexus_max_tokens', maxTokens.toString());
    localStorage.setItem('nexus_temperature', temperature.toString());

    // Configure the global AI service
    const executor = new AIGateExecutor();
    executor.configureOpenAI(apiKey, model);

    // Callback to parent
    if (onConfigured) {
      onConfigured({
        apiKey,
        model,
        autoExecute,
        maxTokens,
        temperature
      });
    }

    onClose();
  };

  const models = [
    { value: 'gpt-4', label: 'GPT-4 (Recommended)', description: 'Most capable model for complex tasks' },
    { value: 'gpt-4-turbo', label: 'GPT-4 Turbo', description: 'Faster GPT-4 with lower cost' },
    { value: 'gpt-3.5-turbo', label: 'GPT-3.5 Turbo', description: 'Faster and cheaper, good for simple tasks' },
  ];

  const getApiKeyMask = (key) => {
    if (!key) return '';
    if (key.length <= 8) return '*'.repeat(key.length);
    return key.substring(0, 4) + '*'.repeat(key.length - 8) + key.substring(key.length - 4);
  };

  return (
    <Dialog 
      open={open} 
      onClose={onClose} 
      maxWidth="md" 
      fullWidth
      PaperProps={{
        sx: {
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white'
        }
      }}
    >
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Settings />
          <Typography variant="h6">
            🤖 AI Configuration
          </Typography>
        </Box>
      </DialogTitle>

      <DialogContent sx={{ pb: 1 }}>
        <Typography variant="body2" sx={{ mb: 3, opacity: 0.9 }}>
          Configure your OpenAI API settings to enable AI-powered gate execution
        </Typography>

        <Grid container spacing={3}>
          {/* API Key Configuration */}
          <Grid item xs={12}>
            <Card sx={{ backgroundColor: 'rgba(255,255,255,0.1)', color: 'white' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  🔑 API Configuration
                </Typography>
                
                <TextField
                  fullWidth
                  label="OpenAI API Key"
                  type={showApiKey ? 'text' : 'password'}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="sk-..."
                  sx={{ 
                    mb: 2,
                    '& .MuiOutlinedInput-root': {
                      color: 'white',
                      '& fieldset': { borderColor: 'rgba(255,255,255,0.3)' },
                      '&:hover fieldset': { borderColor: 'rgba(255,255,255,0.5)' },
                      '&.Mui-focused fieldset': { borderColor: 'white' }
                    },
                    '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.7)' }
                  }}
                  InputProps={{
                    endAdornment: (
                      <Button
                        onClick={() => setShowApiKey(!showApiKey)}
                        sx={{ color: 'white', minWidth: 'auto', p: 0.5 }}
                      >
                        {showApiKey ? <VisibilityOff /> : <Visibility />}
                      </Button>
                    )
                  }}
                  helperText={
                    <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)' }}>
                      Get your API key from: https://platform.openai.com/api-keys
                    </Typography>
                  }
                />

                <FormControl fullWidth sx={{ mb: 2 }}>
                  <InputLabel sx={{ color: 'rgba(255,255,255,0.7)' }}>AI Model</InputLabel>
                  <Select
                    value={model}
                    label="AI Model"
                    onChange={(e) => setModel(e.target.value)}
                    sx={{
                      color: 'white',
                      '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.3)' },
                      '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.5)' },
                      '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: 'white' }
                    }}
                  >
                    {models.map((m) => (
                      <MenuItem key={m.value} value={m.value}>
                        <Box>
                          <Typography variant="body2">{m.label}</Typography>
                          <Typography variant="caption" color="text.secondary">
                            {m.description}
                          </Typography>
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                  <Button
                    variant="outlined"
                    startIcon={testing ? <CircularProgress size={16} /> : <Science />}
                    onClick={testConnection}
                    disabled={testing || !apiKey}
                    sx={{ 
                      color: 'white', 
                      borderColor: 'rgba(255,255,255,0.5)',
                      '&:hover': { borderColor: 'white' }
                    }}
                  >
                    {testing ? 'Testing...' : 'Test Connection'}
                  </Button>

                  {testResult && (
                    <Chip
                      icon={testResult.success ? <CheckCircle /> : <ErrorIcon />}
                      label={testResult.success ? 'Connected' : 'Failed'}
                      color={testResult.success ? 'success' : 'error'}
                      variant="filled"
                    />
                  )}
                </Box>

                {testResult && !testResult.success && (
                  <Alert severity="error" sx={{ mt: 2, backgroundColor: 'rgba(244, 67, 54, 0.2)' }}>
                    {testResult.message}
                  </Alert>
                )}

                {testResult && testResult.success && (
                  <Alert severity="success" sx={{ mt: 2, backgroundColor: 'rgba(76, 175, 80, 0.2)' }}>
                    Connected successfully! Model: {testResult.model}
                  </Alert>
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* Advanced Settings */}
          <Grid item xs={12}>
            <Card sx={{ backgroundColor: 'rgba(255,255,255,0.1)', color: 'white' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  ⚙️ Advanced Settings
                </Typography>

                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      label="Max Tokens"
                      type="number"
                      value={maxTokens}
                      onChange={(e) => setMaxTokens(parseInt(e.target.value))}
                      inputProps={{ min: 100, max: 8000 }}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          color: 'white',
                          '& fieldset': { borderColor: 'rgba(255,255,255,0.3)' },
                          '&:hover fieldset': { borderColor: 'rgba(255,255,255,0.5)' },
                          '&.Mui-focused fieldset': { borderColor: 'white' }
                        },
                        '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.7)' }
                      }}
                      helperText={
                        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)' }}>
                          Maximum tokens per request
                        </Typography>
                      }
                    />
                  </Grid>

                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      label="Temperature"
                      type="number"
                      value={temperature}
                      onChange={(e) => setTemperature(parseFloat(e.target.value))}
                      inputProps={{ min: 0, max: 2, step: 0.1 }}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          color: 'white',
                          '& fieldset': { borderColor: 'rgba(255,255,255,0.3)' },
                          '&:hover fieldset': { borderColor: 'rgba(255,255,255,0.5)' },
                          '&.Mui-focused fieldset': { borderColor: 'white' }
                        },
                        '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.7)' }
                      }}
                      helperText={
                        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)' }}>
                          Creativity level (0.0 - 2.0)
                        </Typography>
                      }
                    />
                  </Grid>
                </Grid>

                <Divider sx={{ my: 2, borderColor: 'rgba(255,255,255,0.2)' }} />

                <FormControlLabel
                  control={
                    <Switch
                      checked={autoExecute}
                      onChange={(e) => setAutoExecute(e.target.checked)}
                      sx={{
                        '& .MuiSwitch-switchBase.Mui-checked': { color: '#FFD700' },
                        '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { 
                          backgroundColor: '#FFD700' 
                        }
                      }}
                    />
                  }
                  label={
                    <Box>
                      <Typography variant="body2">Auto-execute gates when created</Typography>
                      <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)' }}>
                        Automatically execute ETVX gates with AI when challenges are created
                      </Typography>
                    </Box>
                  }
                />
              </CardContent>
            </Card>
          </Grid>

          {/* Current Configuration Summary */}
          <Grid item xs={12}>
            <Card sx={{ backgroundColor: 'rgba(255,255,255,0.05)', color: 'white' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  📋 Current Configuration
                </Typography>
                
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  <Chip 
                    label={`API Key: ${apiKey ? getApiKeyMask(apiKey) : 'Not Set'}`} 
                    color={apiKey ? 'success' : 'error'}
                    variant="outlined"
                  />
                  <Chip 
                    label={`Model: ${model}`} 
                    color="info" 
                    variant="outlined"
                  />
                  <Chip 
                    label={`Max Tokens: ${maxTokens}`} 
                    color="default" 
                    variant="outlined"
                  />
                  <Chip 
                    label={`Temperature: ${temperature}`} 
                    color="default" 
                    variant="outlined"
                  />
                  <Chip 
                    label={`Auto-execute: ${autoExecute ? 'Enabled' : 'Disabled'}`} 
                    color={autoExecute ? 'success' : 'default'}
                    variant="outlined"
                  />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 3 }}>
        <Button 
          onClick={onClose}
          sx={{ 
            color: 'white', 
            borderColor: 'rgba(255,255,255,0.5)',
            '&:hover': { borderColor: 'white' }
          }}
        >
          Cancel
        </Button>
        <Button
          variant="contained"
          startIcon={<Save />}
          onClick={saveConfiguration}
          disabled={!apiKey}
          sx={{ 
            backgroundColor: '#FFD700',
            color: '#000',
            '&:hover': { backgroundColor: '#FFC107' },
            '&:disabled': { 
              backgroundColor: 'rgba(255,255,255,0.2)',
              color: 'rgba(255,255,255,0.5)'
            }
          }}
        >
          Save Configuration
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AIConfiguration;