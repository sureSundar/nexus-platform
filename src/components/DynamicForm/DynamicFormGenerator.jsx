/**
 * Dynamic Form Generator - Universal XSD to React Form Converter
 * Generates beautiful glassmorphic forms from any XSD schema
 */

import React, { useState, useEffect, useMemo } from 'react';
import { XSDParser } from '../../utils/xsdParser.js';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Stepper,
  Step,
  StepLabel,
  Button,
  Typography,
  Container,
  Grid,
  Paper,
  LinearProgress,
  Alert,
  AlertTitle,
  Chip
} from '@mui/material';
import {
  NavigateNext,
  NavigateBefore,
  CheckCircle,
  Send
} from '@mui/icons-material';
import {
  GlassContainer,
  GlassInput,
  GlassSelect,
  GlassRadioGroup,
  GlassCheckbox,
  GlassTextarea,
  GlassFieldset,
  GlassButton,
  GlassForm,
  GlassProgress,
  GlassArrayField,
  GlassTooltip
} from './GlassmorphicComponents.jsx';

export const DynamicFormGenerator = ({ 
  xsdContent, 
  onSubmit, 
  onValidationChange,
  initialData = {},
  title = 'Dynamic Form',
  description = 'Generated from XSD schema',
  showProgress = true,
  collapsibleSections = true
}) => {
  const [formData, setFormData] = useState(initialData);
  const [validationErrors, setValidationErrors] = useState({});
  const [isValid, setIsValid] = useState(false);
  const [completionProgress, setCompletionProgress] = useState(0);
  const [parsedSchema, setParsedSchema] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Wizard state
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState(new Set());
  const [formSteps, setFormSteps] = useState([]);

  // Parse XSD schema on mount or when xsdContent changes
  useEffect(() => {
    if (!xsdContent) {
      setError('No XSD content provided');
      setLoading(false);
      return;
    }

    try {
      const parser = new XSDParser();
      const schema = parser.parseSchema(xsdContent);
      setParsedSchema(schema);
      
      // Group elements into wizard steps
      if (schema.structure) {
        const steps = groupElementsIntoSteps(schema.structure);
        setFormSteps(steps);
      }
      
      setError(null);
    } catch (err) {
      setError(`Failed to parse XSD schema: ${err.message}`);
      console.error('XSD parsing error:', err);
    } finally {
      setLoading(false);
    }
  }, [xsdContent]);

  // Calculate form completion progress
  useEffect(() => {
    if (!parsedSchema) return;

    const totalFields = countTotalFields(parsedSchema.structure);
    const completedFields = countCompletedFields(parsedSchema.structure, formData);
    const progress = totalFields > 0 ? (completedFields / totalFields) * 100 : 0;
    
    setCompletionProgress(progress);
  }, [formData, parsedSchema]);

  // Validate form data
  useEffect(() => {
    if (!parsedSchema) return;

    const errors = validateFormData(parsedSchema.structure, formData);
    setValidationErrors(errors);
    
    const valid = Object.keys(errors).length === 0;
    setIsValid(valid);
    
    if (onValidationChange) {
      onValidationChange(valid, errors);
    }
  }, [formData, parsedSchema, onValidationChange]);

  // Handle form field changes
  const handleFieldChange = (fieldPath, value) => {
    setFormData(prev => {
      const newData = { ...prev };
      setNestedValue(newData, fieldPath, value);
      return newData;
    });
  };

  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!isValid) {
      console.warn('Form is not valid, cannot submit');
      return;
    }

    if (onSubmit) {
      onSubmit(formData, parsedSchema);
    }
  };

  // Wizard navigation functions
  const goToStep = (stepIndex) => {
    if (stepIndex >= 0 && stepIndex < formSteps.length) {
      setCurrentStep(stepIndex);
    }
  };

  const goToNextStep = () => {
    if (currentStep < formSteps.length - 1) {
      setCompletedSteps(prev => new Set([...prev, currentStep]));
      setCurrentStep(prev => prev + 1);
    }
  };

  const goToPreviousStep = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const isStepValid = (stepIndex) => {
    if (!formSteps[stepIndex]) return true;
    
    const stepFields = formSteps[stepIndex].fields;
    return stepFields.every(field => {
      const fieldPath = field.path || field.name;
      return !validationErrors[fieldPath];
    });
  };

  // Render loading state
  if (loading) {
    return (
      <GlassContainer className="dynamic-form-loading">
        <div className="loading-content">
          <div className="loading-spinner"></div>
          <p>Parsing XSD schema...</p>
        </div>
      </GlassContainer>
    );
  }

  // Render error state
  if (error) {
    return (
      <GlassContainer className="dynamic-form-error">
        <div className="error-content">
          <h3>Schema Parsing Error</h3>
          <p>{error}</p>
        </div>
      </GlassContainer>
    );
  }

  // Render Material-UI wizard form
  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header Card */}
      <Card sx={{ mb: 3 }}>
        <CardHeader
          title={
            <Typography variant="h4" component="h1" gutterBottom>
              {title}
            </Typography>
          }
          subheader={
            <Typography variant="body1" color="text.secondary">
              {description}
            </Typography>
          }
        />
      </Card>

      {/* Stepper */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Stepper activeStep={currentStep} alternativeLabel>
            {formSteps.map((step, index) => (
              <Step 
                key={index} 
                completed={completedSteps.has(index)}
                sx={{ cursor: 'pointer' }}
                onClick={() => goToStep(index)}
              >
                <StepLabel
                  StepIconComponent={completedSteps.has(index) ? CheckCircle : undefined}
                >
                  <Typography variant="caption">
                    {step.title}
                  </Typography>
                </StepLabel>
              </Step>
            ))}
          </Stepper>
          
          {showProgress && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Overall Progress: {Math.round(completionProgress)}%
              </Typography>
              <LinearProgress 
                variant="determinate" 
                value={completionProgress} 
                sx={{ height: 8, borderRadius: 4 }}
              />
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Step Content */}
      {formSteps.length > 0 && formSteps[currentStep] && (
        <Card sx={{ mb: 3 }}>
          <CardHeader
            title={formSteps[currentStep].title}
            subheader={formSteps[currentStep].description}
          />
          <CardContent>
            <Grid container spacing={3}>
              {formSteps[currentStep].fields.map((field, index) => (
                <Grid item xs={12} md={6} key={field.name || index}>
                  <Paper 
                    elevation={1} 
                    sx={{ 
                      p: 2, 
                      borderLeft: 4, 
                      borderLeftColor: index % 2 === 0 ? 'primary.main' : 'secondary.main' 
                    }}
                  >
                    {renderFormElement(
                      field,
                      '',
                      formData,
                      handleFieldChange,
                      validationErrors,
                      collapsibleSections
                    )}
                  </Paper>
                </Grid>
              ))}
            </Grid>
          </CardContent>
        </Card>
      )}

      {/* Navigation */}
      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Button
              variant="outlined"
              startIcon={<NavigateBefore />}
              onClick={goToPreviousStep}
              disabled={currentStep === 0}
            >
              Previous
            </Button>
            
            <Chip 
              label={`Step ${currentStep + 1} of ${formSteps.length}`}
              variant="outlined"
              color="primary"
            />
            
            {currentStep < formSteps.length - 1 ? (
              <Button
                variant="contained"
                endIcon={<NavigateNext />}
                onClick={goToNextStep}
                disabled={!isStepValid(currentStep)}
              >
                Next
              </Button>
            ) : (
              <Button
                variant="contained"
                color="success"
                endIcon={<Send />}
                onClick={handleSubmit}
                disabled={!isValid}
              >
                Submit Form
              </Button>
            )}
          </Box>
          
          {/* Validation Errors */}
          {Object.keys(validationErrors).length > 0 && (
            <Alert severity="error" sx={{ mt: 2 }}>
              <AlertTitle>Please fix the following errors:</AlertTitle>
              <Box component="ul" sx={{ m: 0, pl: 2 }}>
                {Object.entries(validationErrors).map(([field, error]) => (
                  <li key={field}>
                    <strong>{formatLabel(field)}:</strong> {error}
                  </li>
                ))}
              </Box>
            </Alert>
          )}
        </CardContent>
      </Card>
    </Container>
  );
};

// Group form elements into logical wizard steps
const groupElementsIntoSteps = (rootElement) => {
  if (!rootElement || !rootElement.children) {
    return [{
      title: 'Form Fields',
      description: 'Complete the form fields below',
      fields: [rootElement].filter(Boolean)
    }];
  }

  const steps = [];
  const stepGroups = {
    metadata: { title: '📋 Project Metadata', description: 'Basic project information and details', fields: [] },
    domain: { title: '🎯 Domain & Challenge', description: 'Define your challenge domain and type', fields: [] },
    collaboration: { title: '👥 Team & Collaboration', description: 'Set up team members and collaboration settings', fields: [] },
    gates: { title: '🚪 Gates & Milestones', description: 'Configure project gates and milestones', fields: [] },
    participants: { title: '🤝 Participants & Roles', description: 'Manage project participants and their roles', fields: [] },
    resources: { title: '💰 Resources & Budget', description: 'Define resource requirements and budget', fields: [] },
    assessment: { title: '🤖 AI Assessment', description: 'Configure AI assessment and evaluation criteria', fields: [] },
    other: { title: '⚙️ Additional Settings', description: 'Other configuration options', fields: [] }
  };

  // Categorize fields into logical groups
  rootElement.children.forEach(child => {
    const fieldName = child.name.toLowerCase();
    
    if (['title', 'description', 'tags', 'version', 'created_date', 'updated_date', 'status'].includes(fieldName)) {
      stepGroups.metadata.fields.push(child);
    } else if (['domain', 'challenge_type', 'difficulty_level', 'category'].includes(fieldName)) {
      stepGroups.domain.fields.push(child);
    } else if (['collaboration_mode', 'team_size', 'communication_tools'].includes(fieldName)) {
      stepGroups.collaboration.fields.push(child);
    } else if (fieldName.includes('gate') || fieldName.includes('milestone') || fieldName.includes('deliverable')) {
      stepGroups.gates.fields.push(child);
    } else if (['participants', 'roles', 'permissions', 'stakeholders'].includes(fieldName)) {
      stepGroups.participants.fields.push(child);
    } else if (['resources', 'budget', 'timeline', 'requirements'].includes(fieldName)) {
      stepGroups.resources.fields.push(child);
    } else if (['ai_assessment', 'assessment', 'evaluation', 'scoring'].includes(fieldName)) {
      stepGroups.assessment.fields.push(child);
    } else {
      stepGroups.other.fields.push(child);
    }
  });

  // Add non-empty groups as steps
  Object.values(stepGroups).forEach(group => {
    if (group.fields.length > 0) {
      steps.push(group);
    }
  });

  // If no categorization worked, create a single step
  if (steps.length === 0) {
    steps.push({
      title: 'Form Fields',
      description: 'Complete all form fields',
      fields: rootElement.children
    });
  }

  return steps;
};

// Render individual form elements based on XSD structure
const renderFormElement = (element, parentPath, formData, onChange, validationErrors, collapsibleSections) => {
  const fieldPath = parentPath ? `${parentPath}.${element.name}` : element.name;
  const fieldValue = getNestedValue(formData, fieldPath) || '';
  const fieldError = validationErrors[fieldPath];
  
  // Check if this is an array field (maxOccurs > 1 or "unbounded")
  const isArray = element.maxOccurs && (element.maxOccurs === 'unbounded' || parseInt(element.maxOccurs) > 1);
  
  // Check if this is a complex type that contains array elements (like TagList)
  const isArrayContainer = element.elementType === 'complex' && 
    element.children?.some(child => 
      child.maxOccurs && (child.maxOccurs === 'unbounded' || parseInt(child.maxOccurs) > 1)
    );
  
  // Debug logging for tags
  if (element.name === 'tags') {
    console.log('Tags element debug:', {
      element,
      isArray,
      isArrayContainer,
      children: element.children,
      fieldPath,
      fieldValue,
      arrayChild: element.children?.find(child => 
        child.maxOccurs && (child.maxOccurs === 'unbounded' || parseInt(child.maxOccurs) > 1)
      )
    });
  }
  
  if (isArrayContainer) {
    // Handle complex types that contain arrays (like TagList with tag elements)
    const arrayChild = element.children.find(child => 
      child.maxOccurs && (child.maxOccurs === 'unbounded' || parseInt(child.maxOccurs) > 1)
    );
    
    if (arrayChild) {
      const arrayFieldPath = `${fieldPath}.${arrayChild.name}`;
      const arrayValue = getNestedValue(formData, arrayFieldPath) || [];
      const arrayItems = Array.isArray(arrayValue) ? arrayValue : [];
      
      return (
        <GlassArrayField
          key={fieldPath}
          label={formatLabel(element.name)}
          items={arrayItems}
          onItemsChange={(newItems) => {
            // Directly update the nested array path
            onChange(arrayFieldPath, newItems);
          }}
          renderItem={(item, index, onItemChange) => {
            // For simple string arrays like tags, render a simple input
            if (arrayChild.elementType === 'primitive' || arrayChild.baseType === 'xs:string') {
              return (
                <GlassInput
                  key={`${arrayFieldPath}-${index}`}
                  type="text"
                  value={item || ''}
                  onChange={(e) => onItemChange(e.target.value)}
                  placeholder={`Enter ${formatLabel(arrayChild.name)}...`}
                />
              );
            }
            return renderSimpleArrayItem(arrayChild, item, onItemChange);
          }}
          addButtonLabel={`Add ${formatLabel(arrayChild.name)}`}
          required={element.required}
          documentation={element.documentation}
          minItems={parseInt(arrayChild.minOccurs) || 0}
          maxItems={arrayChild.maxOccurs === 'unbounded' ? null : parseInt(arrayChild.maxOccurs)}
        />
      );
    }
  }
  
  if (isArray) {
    // Handle array fields with CRUD operations
    const arrayValue = Array.isArray(fieldValue) ? fieldValue : [];
    const maxItems = element.maxOccurs === 'unbounded' ? null : parseInt(element.maxOccurs);
    const minItems = parseInt(element.minOccurs) || 0;
    
    return (
      <GlassArrayField
        key={fieldPath}
        label={formatLabel(element.name)}
        items={arrayValue}
        onItemsChange={(newItems) => onChange(fieldPath, newItems)}
        renderItem={(item, index, onItemChange) => {
          // Create a sub-path for array items
          const itemPath = `${fieldPath}[${index}]`;
          
          if (element.elementType === 'complex') {
            return (
              <div key={`${itemPath}-content`}>
                {element.children?.map(child => 
                  renderFormElement(child, itemPath, formData, onChange, validationErrors, false)
                )}
              </div>
            );
          } else {
            // For simple array items, render the appropriate field
            return renderSimpleArrayItem(element, item, onItemChange);
          }
        }}
        addButtonLabel={`Add ${formatLabel(element.name)}`}
        required={element.required}
        documentation={element.documentation}
        minItems={minItems}
        maxItems={maxItems}
      />
    );
  }

  switch (element.elementType) {
    case 'complex':
      return (
        <GlassTooltip key={fieldPath} content={element.documentation}>
          <GlassFieldset
            legend={formatLabel(element.name)}
            collapsible={collapsibleSections}
            defaultExpanded={true}
          >
            {element.children?.map(child => 
              renderFormElement(child, fieldPath, formData, onChange, validationErrors, collapsibleSections)
            )}
          </GlassFieldset>
        </GlassTooltip>
      );

    case 'simple':
      if (element.enumeration && element.enumeration.length > 0) {
        return element.enumeration.length <= 5 ? (
          <GlassRadioGroup
            key={fieldPath}
            label={formatLabel(element.name)}
            name={fieldPath}
            value={fieldValue}
            onChange={(e) => onChange(fieldPath, e.target.value)}
            options={element.enumeration}
            required={element.required}
            documentation={element.documentation}
          />
        ) : (
          <GlassSelect
            key={fieldPath}
            label={formatLabel(element.name)}
            value={fieldValue}
            onChange={(e) => onChange(fieldPath, e.target.value)}
            options={element.enumeration}
            required={element.required}
            documentation={element.documentation}
            placeholder={`Select ${formatLabel(element.name)}...`}
          />
        );
      }
      // Fall through to primitive handling

    case 'primitive':
    default:
      return renderPrimitiveField(element, fieldPath, fieldValue, onChange, fieldError);
  }
};

// Render simple array items (strings, numbers, etc.)
const renderSimpleArrayItem = (element, item, onItemChange) => {
  const handleChange = (e) => {
    onItemChange(e.target.value);
  };

  switch (element.uiComponent) {
    case 'number':
      return (
        <GlassInput
          type="number"
          value={item || ''}
          onChange={handleChange}
          placeholder={`Enter ${formatLabel(element.name)}...`}
        />
      );
    case 'date':
      return (
        <GlassInput
          type="date"
          value={item || ''}
          onChange={handleChange}
        />
      );
    case 'url':
      return (
        <GlassInput
          type="url"
          value={item || ''}
          onChange={handleChange}
          placeholder="https://example.com"
        />
      );
    default:
      return (
        <GlassInput
          type="text"
          value={item || ''}
          onChange={handleChange}
          placeholder={`Enter ${formatLabel(element.name)}...`}
        />
      );
  }
};

// Render primitive field types
const renderPrimitiveField = (element, fieldPath, fieldValue, onChange, fieldError) => {
  const commonProps = {
    key: fieldPath,
    label: formatLabel(element.name),
    value: fieldValue,
    onChange: (e) => onChange(fieldPath, e.target.value),
    required: element.required,
    documentation: element.documentation,
    validation: element.validation || {}
  };

  switch (element.uiComponent) {
    case 'checkbox':
      return (
        <GlassCheckbox
          {...commonProps}
          checked={fieldValue === 'true' || fieldValue === true}
          onChange={(e) => onChange(fieldPath, e.target.checked)}
        />
      );

    case 'textarea':
      return (
        <GlassTextarea
          {...commonProps}
          rows={4}
          placeholder={`Enter ${formatLabel(element.name)}...`}
        />
      );

    case 'number':
      return (
        <GlassInput
          {...commonProps}
          type="number"
          placeholder={`Enter ${formatLabel(element.name)}...`}
        />
      );

    case 'date':
      return (
        <GlassInput
          {...commonProps}
          type="date"
        />
      );

    case 'datetime-local':
      return (
        <GlassInput
          {...commonProps}
          type="datetime-local"
        />
      );

    case 'time':
      return (
        <GlassInput
          {...commonProps}
          type="time"
        />
      );

    case 'url':
      return (
        <GlassInput
          {...commonProps}
          type="url"
          placeholder="https://example.com"
        />
      );

    case 'file':
      return (
        <GlassInput
          {...commonProps}
          type="file"
        />
      );

    default:
      return (
        <GlassInput
          {...commonProps}
          type="text"
          placeholder={`Enter ${formatLabel(element.name)}...`}
        />
      );
  }
};

// Utility functions
const formatLabel = (name) => {
  return name
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

const getNestedValue = (obj, path) => {
  return path.split('.').reduce((current, key) => current?.[key], obj);
};

const setNestedValue = (obj, path, value) => {
  const keys = path.split('.');
  const lastKey = keys.pop();
  const target = keys.reduce((current, key) => {
    // Handle array notation like "tags[0]"
    if (key.includes('[') && key.includes(']')) {
      const arrayKey = key.substring(0, key.indexOf('['));
      const index = parseInt(key.substring(key.indexOf('[') + 1, key.indexOf(']')));
      if (!current[arrayKey]) current[arrayKey] = [];
      if (!current[arrayKey][index]) current[arrayKey][index] = {};
      return current[arrayKey][index];
    } else {
      if (!current[key]) current[key] = {};
      return current[key];
    }
  }, obj);
  
  // Handle array notation in the last key
  if (lastKey.includes('[') && lastKey.includes(']')) {
    const arrayKey = lastKey.substring(0, lastKey.indexOf('['));
    const index = parseInt(lastKey.substring(lastKey.indexOf('[') + 1, lastKey.indexOf(']')));
    if (!target[arrayKey]) target[arrayKey] = [];
    target[arrayKey][index] = value;
  } else {
    target[lastKey] = value;
  }
};

const countTotalFields = (element) => {
  if (element.elementType === 'complex') {
    return element.children?.reduce((total, child) => total + countTotalFields(child), 0) || 0;
  }
  return 1;
};

const countCompletedFields = (element, formData, parentPath = '') => {
  const fieldPath = parentPath ? `${parentPath}.${element.name}` : element.name;
  
  if (element.elementType === 'complex') {
    return element.children?.reduce((total, child) => 
      total + countCompletedFields(child, formData, fieldPath), 0) || 0;
  }
  
  const value = getNestedValue(formData, fieldPath);
  return value !== undefined && value !== '' && value !== null ? 1 : 0;
};

const validateFormData = (element, formData, parentPath = '', errors = {}) => {
  const fieldPath = parentPath ? `${parentPath}.${element.name}` : element.name;
  const fieldValue = getNestedValue(formData, fieldPath);

  if (element.elementType === 'complex') {
    element.children?.forEach(child => 
      validateFormData(child, formData, fieldPath, errors)
    );
  } else {
    // Validate primitive fields
    if (element.required && (fieldValue === undefined || fieldValue === '' || fieldValue === null)) {
      errors[fieldPath] = 'This field is required';
    }

    if (fieldValue && element.validation) {
      const validation = element.validation;
      
      if (validation.type === 'number' && isNaN(fieldValue)) {
        errors[fieldPath] = 'Must be a valid number';
      }
      
      if (validation.type === 'url' && fieldValue) {
        const urlPattern = /^https?:\/\/.+/;
        if (!urlPattern.test(fieldValue)) {
          errors[fieldPath] = 'Must be a valid URL';
        }
      }
      
      if (validation.enum && !validation.enum.includes(fieldValue)) {
        errors[fieldPath] = `Must be one of: ${validation.enum.join(', ')}`;
      }
    }
  }

  return errors;
};

export default DynamicFormGenerator;
