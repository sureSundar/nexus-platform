/**
 * Live Component Preview - Shows both generated code and live rendered component
 * NEXUS Platform - Dynamic XSD-to-React Live Preview
 */

import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Tabs,
  Tab,
  Paper,
  Alert,
  Button,
  Divider
} from '@mui/material';
import dynamicRenderer from '../utils/DynamicComponentRenderer.js';

const LiveComponentPreview = ({ 
  generatedCode, 
  schemaInfo, 
  onFormSubmit 
}) => {
  const [activeTab, setActiveTab] = useState(0);
  const [formData, setFormData] = useState({});
  const [renderError, setRenderError] = useState(null);
  const [DynamicComponent, setDynamicComponent] = useState(null);

  // Handle form submission from dynamic component
  const handleDynamicFormSubmit = (data) => {
    setFormData(data);
    console.log('📋 Form submitted from dynamic component:', data);
    
    if (onFormSubmit) {
      onFormSubmit(data);
    } else {
      // Default submission handler
      alert(`Form submitted successfully!\n\nData: ${JSON.stringify(data, null, 2)}`);
    }
  };

  // Create dynamic component when code changes
  useEffect(() => {
    if (!generatedCode) {
      setDynamicComponent(null);
      setRenderError(null);
      return;
    }

    try {
      console.log('🔄 Creating dynamic component from generated code...');
      
      // Create wrapper component that handles the dynamic rendering
      const ComponentWrapper = () => {
        try {
          return dynamicRenderer.renderComponent(generatedCode, {
            onSubmit: handleDynamicFormSubmit,
            initialData: {}
          });
        } catch (error) {
          setRenderError(error);
          return (
            <Alert severity="error" sx={{ m: 2 }}>
              <Typography variant="body2">
                <strong>Rendering Error:</strong> {error.message}
              </Typography>
            </Alert>
          );
        }
      };

      setDynamicComponent(() => ComponentWrapper);
      setRenderError(null);
      console.log('✅ Dynamic component created successfully');
      
    } catch (error) {
      console.error('❌ Failed to create dynamic component:', error);
      setRenderError(error);
      setDynamicComponent(null);
    }
  }, [generatedCode]);

  return (
    <Card sx={{ mt: 2 }}>
      <CardContent>
        <Typography variant="h5" gutterBottom>
          🎯 Live Component Preview - {schemaInfo?.label}
        </Typography>
        
        <Typography variant="body2" color="text.secondary" paragraph>
          Generated React component with live preview and interactive form
        </Typography>

        {/* Status Indicators */}
        <Box sx={{ mb: 3 }}>
          {generatedCode && (
            <Alert severity="success" sx={{ mb: 1 }}>
              <Typography variant="body2">
                <strong>✅ Component ready:</strong> {generatedCode.length} characters of React code
              </Typography>
            </Alert>
          )}
          
          {renderError && (
            <Alert severity="error" sx={{ mb: 1 }}>
              <Typography variant="body2">
                <strong>❌ Rendering failed:</strong> {renderError.message}
              </Typography>
            </Alert>
          )}
          
          {formData && Object.keys(formData).length > 0 && (
            <Alert severity="info" sx={{ mb: 1 }}>
              <Typography variant="body2">
                <strong>📋 Last submission:</strong> {Object.keys(formData).length} fields submitted
              </Typography>
            </Alert>
          )}
        </Box>

        {/* Tabs for different views */}
        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
          <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)}>
            <Tab label="🎯 Live Preview" />
            <Tab label="📋 Generated Code" />
            <Tab label="📊 Form Data" />
          </Tabs>
        </Box>

        {/* Tab Content */}
        {activeTab === 0 && (
          <Box>
            <Typography variant="h6" gutterBottom>
              🎯 Interactive Form Preview
            </Typography>
            
            {DynamicComponent ? (
              <Box sx={{ 
                border: '2px dashed', 
                borderColor: 'primary.main', 
                borderRadius: 2, 
                p: 2,
                bgcolor: 'background.paper'
              }}>
                <Typography variant="body2" color="primary" sx={{ mb: 2, fontWeight: 'bold' }}>
                  ⚡ LIVE RENDERED COMPONENT ⚡
                </Typography>
                <DynamicComponent />
              </Box>
            ) : generatedCode ? (
              <Alert severity="warning">
                <Typography variant="body2">
                  Component is being compiled... Please wait.
                </Typography>
              </Alert>
            ) : (
              <Alert severity="info">
                <Typography variant="body2">
                  Select a schema to generate and preview the React component.
                </Typography>
              </Alert>
            )}
          </Box>
        )}

        {activeTab === 1 && (
          <Box>
            <Typography variant="h6" gutterBottom>
              📋 Generated React Component Code
            </Typography>
            {generatedCode ? (
              <Paper sx={{ p: 2, bgcolor: 'grey.50', maxHeight: 600, overflow: 'auto' }}>
                <Typography 
                  component="pre" 
                  sx={{ 
                    fontSize: '0.875rem', 
                    fontFamily: 'monospace', 
                    whiteSpace: 'pre-wrap',
                    margin: 0
                  }}
                >
                  {generatedCode}
                </Typography>
              </Paper>
            ) : (
              <Alert severity="info">
                No component code generated yet. Select a schema to generate code.
              </Alert>
            )}
          </Box>
        )}

        {activeTab === 2 && (
          <Box>
            <Typography variant="h6" gutterBottom>
              📊 Form Submission Data
            </Typography>
            
            {formData && Object.keys(formData).length > 0 ? (
              <Box>
                <Paper sx={{ p: 2, bgcolor: 'grey.50', mb: 2 }}>
                  <Typography 
                    component="pre" 
                    sx={{ 
                      fontSize: '0.875rem', 
                      fontFamily: 'monospace',
                      margin: 0
                    }}
                  >
                    {JSON.stringify(formData, null, 2)}
                  </Typography>
                </Paper>
                
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button 
                    variant="outlined" 
                    size="small"
                    onClick={() => navigator.clipboard.writeText(JSON.stringify(formData, null, 2))}
                  >
                    📋 Copy JSON
                  </Button>
                  <Button 
                    variant="outlined" 
                    size="small"
                    onClick={() => setFormData({})}
                  >
                    🗑️ Clear Data
                  </Button>
                </Box>
              </Box>
            ) : (
              <Alert severity="info">
                <Typography variant="body2">
                  No form data submitted yet. Fill out and submit the form in the Live Preview tab.
                </Typography>
              </Alert>
            )}
          </Box>
        )}

        {/* Debug Actions */}
        <Divider sx={{ my: 2 }} />
        <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
          <Button 
            variant="outlined" 
            size="small"
            onClick={() => dynamicRenderer.clearCache()}
          >
            🗑️ Clear Cache
          </Button>
          <Button 
            variant="outlined" 
            size="small"
            onClick={() => setActiveTab(0)}
          >
            🎯 Show Preview
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};

export default LiveComponentPreview;
