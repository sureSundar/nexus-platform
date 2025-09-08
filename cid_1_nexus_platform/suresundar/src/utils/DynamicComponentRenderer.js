/**
 * Dynamic Component Renderer - Renders React components from generated code
 * NEXUS Platform - Live XSD-to-React Component Execution
 */

import React, { useState, useEffect, useMemo } from 'react';
import {
  Card,
  CardContent,
  Typography,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Button,
  Box,
  Grid,
  Stepper,
  Step,
  StepLabel,
  Alert,
  Chip,
  IconButton,
  Accordion,
  AccordionSummary,
  AccordionDetails
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  ExpandMore as ExpandMoreIcon
} from '@mui/icons-material';

class DynamicComponentRenderer {
  constructor() {
    this.compiledComponents = new Map();
  }

  /**
   * Render a React component from generated code string
   * @param {string} componentCode - Generated React component code
   * @param {object} props - Props to pass to the component
   * @returns {React.Component} - Rendered React component
   */
  renderComponent(componentCode, props = {}) {
    try {
      // Extract component name from code
      const componentName = this.extractComponentName(componentCode);
      
      // Check if already compiled
      if (this.compiledComponents.has(componentCode)) {
        const Component = this.compiledComponents.get(componentCode);
        return React.createElement(Component, props);
      }

      // Create component from code string
      const Component = this.compileComponent(componentCode, componentName);
      
      // Cache compiled component
      this.compiledComponents.set(componentCode, Component);
      
      // Return rendered component
      return React.createElement(Component, props);
      
    } catch (error) {
      console.error('❌ Dynamic component rendering failed:', error);
      return this.renderErrorComponent(error);
    }
  }

  /**
   * Compile component code into executable React component
   */
  compileComponent(componentCode, componentName) {
    try {
      // Remove import statements (we'll provide the dependencies)
      const cleanCode = this.cleanComponentCode(componentCode);
      
      // Debug: Log the cleaned code
      console.log('🔍 Original code length:', componentCode.length);
      console.log('🔍 Cleaned code length:', cleanCode.length);
      console.log('🔍 Cleaned code preview:', cleanCode.substring(0, 500) + '...');
      
      // Create component factory function
      const componentFactory = new Function(
        'React',
        'useState',
        'useEffect',
        'Card',
        'CardContent', 
        'Typography',
        'TextField',
        'Select',
        'MenuItem',
        'FormControl',
        'InputLabel',
        'Button',
        'Box',
        'Grid',
        'Stepper',
        'Step',
        'StepLabel',
        'Alert',
        'Chip',
        'IconButton',
        'Accordion',
        'AccordionSummary',
        'AccordionDetails',
        'AddIcon',
        'DeleteIcon',
        'ExpandMoreIcon',
        `
        ${cleanCode}
        return ${componentName};
        `
      );

      // Execute factory with dependencies
      const Component = componentFactory(
        React,
        useState,
        useEffect,
        Card,
        CardContent,
        Typography,
        TextField,
        Select,
        MenuItem,
        FormControl,
        InputLabel,
        Button,
        Box,
        Grid,
        Stepper,
        Step,
        StepLabel,
        Alert,
        Chip,
        IconButton,
        Accordion,
        AccordionSummary,
        AccordionDetails,
        AddIcon,
        DeleteIcon,
        ExpandMoreIcon
      );

      console.log(`✅ Successfully compiled component: ${componentName}`);
      return Component;
      
    } catch (error) {
      console.error('❌ Component compilation failed:', error);
      console.log('🔄 Attempting fallback component creation...');
      
      // Try creating a simple fallback component
      try {
        return this.createFallbackComponent(componentCode, componentName);
      } catch (fallbackError) {
        console.error('❌ Fallback component creation also failed:', fallbackError);
        throw new Error(`Component compilation failed: ${error.message}`);
      }
    }
  }

  /**
   * Clean component code for execution
   */
  cleanComponentCode(code) {
    return code
      // Remove all import statements (including multiline)
      .replace(/import\s+[\s\S]*?from\s+['"].*?['"];?\s*/g, '')
      // Remove React import specifically
      .replace(/import\s+React.*?;?\s*/g, '')
      // Remove useState, useEffect imports
      .replace(/import\s*\{[^}]*\}\s*from\s*['"]react['"];?\s*/g, '')
      // Remove Material-UI imports
      .replace(/import\s*\{[\s\S]*?\}\s*from\s*['"]@mui\/.*?['"];?\s*/g, '')
      // Remove export statements
      .replace(/export\s+default\s+\w+;?\s*$/gm, '')
      // Remove any remaining export statements
      .replace(/export\s+\{[^}]*\};?\s*/g, '')
      // Clean up extra whitespace and newlines
      .replace(/^\s*\n/gm, '')
      .trim();
  }

  /**
   * Extract component name from code
   */
  extractComponentName(code) {
    // Look for component declaration patterns
    const patterns = [
      /const\s+(\w+)\s*=\s*\(/,
      /function\s+(\w+)\s*\(/,
      /export\s+default\s+(\w+)/
    ];

    for (const pattern of patterns) {
      const match = code.match(pattern);
      if (match) {
        return match[1];
      }
    }

    return 'DynamicComponent';
  }

  /**
   * Create a simple fallback component when compilation fails
   */
  createFallbackComponent(componentCode, componentName) {
    console.log('🔧 Creating fallback component...');
    
    // Extract basic form structure from the code
    const hasFormFields = componentCode.includes('TextField') || componentCode.includes('Select');
    
    const FallbackComponent = ({ onSubmit, initialData = {} }) => {
      const [formData, setFormData] = useState(initialData || {});
      
      const handleSubmit = (e) => {
        e.preventDefault();
        if (onSubmit) {
          onSubmit(formData);
        }
      };
      
      const updateFormData = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
      };
      
      return (
        <Card sx={{ maxWidth: 800, mx: 'auto', mt: 2 }}>
          <CardContent>
            <Typography variant="h5" gutterBottom>
              📋 {componentName} (Fallback Mode)
            </Typography>
            
            <Alert severity="warning" sx={{ mb: 3 }}>
              <Typography variant="body2">
                <strong>⚠️ Fallback Mode:</strong> The generated component couldn't be compiled dynamically. 
                This is a simplified version showing the basic structure.
              </Typography>
            </Alert>
            
            <form onSubmit={handleSubmit}>
              <Grid container spacing={3}>
                {hasFormFields ? (
                  <>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label="Sample Field 1"
                        value={formData.field1 || ''}
                        onChange={(e) => updateFormData('field1', e.target.value)}
                        variant="outlined"
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label="Sample Field 2"
                        value={formData.field2 || ''}
                        onChange={(e) => updateFormData('field2', e.target.value)}
                        variant="outlined"
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        multiline
                        rows={3}
                        label="Comments"
                        value={formData.comments || ''}
                        onChange={(e) => updateFormData('comments', e.target.value)}
                        variant="outlined"
                      />
                    </Grid>
                  </>
                ) : (
                  <Grid item xs={12}>
                    <Typography variant="body1">
                      Generated component structure detected but couldn't be rendered dynamically.
                    </Typography>
                  </Grid>
                )}
                
                <Grid item xs={12}>
                  <Button type="submit" variant="contained" size="large">
                    Submit Form
                  </Button>
                </Grid>
              </Grid>
            </form>
            
            <Box sx={{ mt: 3, p: 2, bgcolor: 'grey.100', borderRadius: 1 }}>
              <Typography variant="body2" color="text.secondary">
                <strong>Debug Info:</strong> Component name: {componentName}, 
                Code length: {componentCode.length} characters
              </Typography>
            </Box>
          </CardContent>
        </Card>
      );
    };
    
    return FallbackComponent;
  }

  /**
   * Render error component when compilation fails
   */
  renderErrorComponent(error) {
    const ErrorComponent = ({ error }) => (
      <Card sx={{ border: '2px solid', borderColor: 'error.main' }}>
        <CardContent>
          <Typography variant="h6" color="error" gutterBottom>
            ⚠️ Component Rendering Error
          </Typography>
          <Typography variant="body2" color="text.secondary" paragraph>
            Failed to render the generated React component dynamically.
          </Typography>
          <Alert severity="error" sx={{ mt: 2 }}>
            <Typography variant="body2" component="pre" sx={{ fontFamily: 'monospace' }}>
              {error.message}
            </Typography>
          </Alert>
          <Typography variant="body2" sx={{ mt: 2 }}>
            <strong>Troubleshooting:</strong><br/>
            • Check the generated component syntax<br/>
            • Verify all imports are available<br/>
            • Ensure component follows React patterns
          </Typography>
        </CardContent>
      </Card>
    );

    return React.createElement(ErrorComponent, { error });
  }

  /**
   * Create a wrapper component that handles dynamic rendering
   */
  createDynamicWrapper(componentCode) {
    const DynamicWrapper = (props) => {
      const [renderError, setRenderError] = useState(null);

      const renderedComponent = useMemo(() => {
        try {
          setRenderError(null);
          return this.renderComponent(componentCode, props);
        } catch (error) {
          setRenderError(error);
          return this.renderErrorComponent(error);
        }
      }, [componentCode, props]);

      if (renderError) {
        return this.renderErrorComponent(renderError);
      }

      return renderedComponent;
    };

    return DynamicWrapper;
  }

  /**
   * Clear compiled component cache
   */
  clearCache() {
    this.compiledComponents.clear();
    console.log('🗑️ Dynamic component cache cleared');
  }
}

// Create singleton instance
const dynamicRenderer = new DynamicComponentRenderer();

export default dynamicRenderer;
