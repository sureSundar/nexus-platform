/**
 * XSD Form Demo - Showcase Dynamic UI Generation from Any XSD Schema
 * Demonstrates the universal XSD-to-React form generation capability
 */

import React, { useState, useEffect } from 'react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { 
  CssBaseline, 
  Container, 
  Card, 
  CardContent, 
  Typography, 
  Box, 
  FormControl, 
  InputLabel, 
  Select, 
  MenuItem, 
  CircularProgress,
  Alert,
  Button,
  Tabs,
  Tab,
  Paper
} from '@mui/material';
import XSLTransformer from '../utils/XSLTransformer.js';
import LiveComponentPreview from '../components/LiveComponentPreview.jsx';

// Create Material-UI theme
const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
  },
});

const XSDFormDemo = () => {
  const [selectedSchema, setSelectedSchema] = useState('');
  const [xsdContent, setXsdContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [generatedComponent, setGeneratedComponent] = useState('');
  const [transforming, setTransforming] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [transformer] = useState(() => new XSLTransformer());

  // Available XSD schemas for demonstration
  const availableSchemas = [
    {
      value: 'nexus',
      label: 'NEXUS Universal Schema',
      description: 'Universal project and challenge management schema',
      file: '/nexus_universal.xsd'
    },
    {
      value: 'simple',
      label: 'Simple Contact Form',
      description: 'Basic contact form schema for demonstration',
      file: null, // Will be generated inline
      content: `<?xml version="1.0" encoding="UTF-8"?>
<xs:schema xmlns:xs="http://www.w3.org/2001/XMLSchema"
           targetNamespace="http://example.com/contact"
           xmlns:contact="http://example.com/contact"
           elementFormDefault="qualified">

  <xs:annotation>
    <xs:documentation>
      Simple Contact Form Schema - Demonstrates basic XSD to React form generation
    </xs:documentation>
  </xs:annotation>

  <xs:element name="ContactForm" type="contact:ContactFormType"/>

  <xs:complexType name="ContactFormType">
    <xs:sequence>
      <xs:element name="personal_info" type="contact:PersonalInfo"/>
      <xs:element name="contact_details" type="contact:ContactDetails"/>
      <xs:element name="message_info" type="contact:MessageInfo"/>
      <xs:element name="preferences" type="contact:Preferences" minOccurs="0"/>
    </xs:sequence>
  </xs:complexType>

  <xs:complexType name="PersonalInfo">
    <xs:sequence>
      <xs:element name="first_name" type="xs:string">
        <xs:annotation>
          <xs:documentation>Your first name</xs:documentation>
        </xs:annotation>
      </xs:element>
      <xs:element name="last_name" type="xs:string">
        <xs:annotation>
          <xs:documentation>Your last name</xs:documentation>
        </xs:annotation>
      </xs:element>
      <xs:element name="age" type="xs:int" minOccurs="0">
        <xs:annotation>
          <xs:documentation>Your age (optional)</xs:documentation>
        </xs:annotation>
      </xs:element>
      <xs:element name="date_of_birth" type="xs:date" minOccurs="0">
        <xs:annotation>
          <xs:documentation>Your date of birth</xs:documentation>
        </xs:annotation>
      </xs:element>
    </xs:sequence>
  </xs:complexType>

  <xs:complexType name="ContactDetails">
    <xs:sequence>
      <xs:element name="email" type="xs:string">
        <xs:annotation>
          <xs:documentation>Your email address</xs:documentation>
        </xs:annotation>
      </xs:element>
      <xs:element name="phone" type="xs:string" minOccurs="0">
        <xs:annotation>
          <xs:documentation>Your phone number (optional)</xs:documentation>
        </xs:annotation>
      </xs:element>
      <xs:element name="website" type="xs:anyURI" minOccurs="0">
        <xs:annotation>
          <xs:documentation>Your website URL (optional)</xs:documentation>
        </xs:annotation>
      </xs:element>
      <xs:element name="preferred_contact" type="contact:ContactMethod">
        <xs:annotation>
          <xs:documentation>How would you prefer to be contacted?</xs:documentation>
        </xs:annotation>
      </xs:element>
    </xs:sequence>
  </xs:complexType>

  <xs:complexType name="MessageInfo">
    <xs:sequence>
      <xs:element name="subject" type="xs:string">
        <xs:annotation>
          <xs:documentation>Subject of your message</xs:documentation>
        </xs:annotation>
      </xs:element>
      <xs:element name="message" type="xs:string">
        <xs:annotation>
          <xs:documentation>Your message content</xs:documentation>
        </xs:annotation>
      </xs:element>
      <xs:element name="urgency" type="contact:UrgencyLevel">
        <xs:annotation>
          <xs:documentation>How urgent is your message?</xs:documentation>
        </xs:annotation>
      </xs:element>
      <xs:element name="subscribe_newsletter" type="xs:boolean" minOccurs="0">
        <xs:annotation>
          <xs:documentation>Would you like to subscribe to our newsletter?</xs:documentation>
        </xs:annotation>
      </xs:element>
    </xs:sequence>
  </xs:complexType>

  <xs:complexType name="Preferences">
    <xs:sequence>
      <xs:element name="language" type="contact:Language" minOccurs="0">
        <xs:annotation>
          <xs:documentation>Your preferred language</xs:documentation>
        </xs:annotation>
      </xs:element>
      <xs:element name="timezone" type="xs:string" minOccurs="0">
        <xs:annotation>
          <xs:documentation>Your timezone</xs:documentation>
        </xs:annotation>
      </xs:element>
      <xs:element name="marketing_emails" type="xs:boolean" minOccurs="0">
        <xs:annotation>
          <xs:documentation>Receive marketing emails?</xs:documentation>
        </xs:annotation>
      </xs:element>
    </xs:sequence>
  </xs:complexType>

  <xs:simpleType name="ContactMethod">
    <xs:restriction base="xs:string">
      <xs:enumeration value="email">
        <xs:annotation>
          <xs:documentation>Contact via email</xs:documentation>
        </xs:annotation>
      </xs:enumeration>
      <xs:enumeration value="phone">
        <xs:annotation>
          <xs:documentation>Contact via phone</xs:documentation>
        </xs:annotation>
      </xs:enumeration>
      <xs:enumeration value="text">
        <xs:annotation>
          <xs:documentation>Contact via text message</xs:documentation>
        </xs:annotation>
      </xs:enumeration>
      <xs:enumeration value="no_contact">
        <xs:annotation>
          <xs:documentation>Do not contact me</xs:documentation>
        </xs:annotation>
      </xs:enumeration>
    </xs:restriction>
  </xs:simpleType>

  <xs:simpleType name="UrgencyLevel">
    <xs:restriction base="xs:string">
      <xs:enumeration value="low">
        <xs:annotation>
          <xs:documentation>Low priority - no rush</xs:documentation>
        </xs:annotation>
      </xs:enumeration>
      <xs:enumeration value="medium">
        <xs:annotation>
          <xs:documentation>Medium priority - within a week</xs:documentation>
        </xs:annotation>
      </xs:enumeration>
      <xs:enumeration value="high">
        <xs:annotation>
          <xs:documentation>High priority - within 24 hours</xs:documentation>
        </xs:annotation>
      </xs:enumeration>
      <xs:enumeration value="urgent">
        <xs:annotation>
          <xs:documentation>Urgent - immediate response needed</xs:documentation>
        </xs:annotation>
      </xs:enumeration>
    </xs:restriction>
  </xs:simpleType>

  <xs:simpleType name="Language">
    <xs:restriction base="xs:string">
      <xs:enumeration value="en">
        <xs:annotation>
          <xs:documentation>English</xs:documentation>
        </xs:annotation>
      </xs:enumeration>
      <xs:enumeration value="es">
        <xs:annotation>
          <xs:documentation>Spanish</xs:documentation>
        </xs:annotation>
      </xs:enumeration>
      <xs:enumeration value="fr">
        <xs:annotation>
          <xs:documentation>French</xs:documentation>
        </xs:annotation>
      </xs:enumeration>
      <xs:enumeration value="de">
        <xs:annotation>
          <xs:documentation>German</xs:documentation>
        </xs:annotation>
      </xs:enumeration>
      <xs:enumeration value="zh">
        <xs:annotation>
          <xs:documentation>Chinese</xs:documentation>
        </xs:annotation>
      </xs:enumeration>
    </xs:restriction>
  </xs:simpleType>

</xs:schema>`
    },
    {
      value: 'ecommerce',
      label: 'E-commerce Product Schema',
      description: 'Product catalog and ordering schema',
      file: null,
      content: `<?xml version="1.0" encoding="UTF-8"?>
<xs:schema xmlns:xs="http://www.w3.org/2001/XMLSchema"
           targetNamespace="http://example.com/ecommerce"
           xmlns:ecom="http://example.com/ecommerce"
           elementFormDefault="qualified">

  <xs:annotation>
    <xs:documentation>
      E-commerce Product Schema - Demonstrates complex XSD structures
    </xs:documentation>
  </xs:annotation>

  <xs:element name="Product" type="ecom:ProductType"/>

  <xs:complexType name="ProductType">
    <xs:sequence>
      <xs:element name="basic_info" type="ecom:BasicInfo"/>
      <xs:element name="pricing" type="ecom:Pricing"/>
      <xs:element name="inventory" type="ecom:Inventory"/>
      <xs:element name="specifications" type="ecom:Specifications" minOccurs="0"/>
      <xs:element name="shipping" type="ecom:Shipping" minOccurs="0"/>
    </xs:sequence>
  </xs:complexType>

  <xs:complexType name="BasicInfo">
    <xs:sequence>
      <xs:element name="name" type="xs:string">
        <xs:annotation>
          <xs:documentation>Product name</xs:documentation>
        </xs:annotation>
      </xs:element>
      <xs:element name="description" type="xs:string">
        <xs:annotation>
          <xs:documentation>Product description</xs:documentation>
        </xs:annotation>
      </xs:element>
      <xs:element name="category" type="ecom:ProductCategory">
        <xs:annotation>
          <xs:documentation>Product category</xs:documentation>
        </xs:annotation>
      </xs:element>
      <xs:element name="brand" type="xs:string" minOccurs="0">
        <xs:annotation>
          <xs:documentation>Product brand</xs:documentation>
        </xs:annotation>
      </xs:element>
      <xs:element name="model" type="xs:string" minOccurs="0">
        <xs:annotation>
          <xs:documentation>Product model</xs:documentation>
        </xs:annotation>
      </xs:element>
    </xs:sequence>
  </xs:complexType>

  <xs:complexType name="Pricing">
    <xs:sequence>
      <xs:element name="base_price" type="xs:decimal">
        <xs:annotation>
          <xs:documentation>Base price in USD</xs:documentation>
        </xs:annotation>
      </xs:element>
      <xs:element name="sale_price" type="xs:decimal" minOccurs="0">
        <xs:annotation>
          <xs:documentation>Sale price (if on sale)</xs:documentation>
        </xs:annotation>
      </xs:element>
      <xs:element name="currency" type="ecom:Currency">
        <xs:annotation>
          <xs:documentation>Currency code</xs:documentation>
        </xs:annotation>
      </xs:element>
      <xs:element name="tax_inclusive" type="xs:boolean">
        <xs:annotation>
          <xs:documentation>Is tax included in the price?</xs:documentation>
        </xs:annotation>
      </xs:element>
    </xs:sequence>
  </xs:complexType>

  <xs:complexType name="Inventory">
    <xs:sequence>
      <xs:element name="stock_quantity" type="xs:int">
        <xs:annotation>
          <xs:documentation>Current stock quantity</xs:documentation>
        </xs:annotation>
      </xs:element>
      <xs:element name="low_stock_threshold" type="xs:int" minOccurs="0">
        <xs:annotation>
          <xs:documentation>Low stock alert threshold</xs:documentation>
        </xs:annotation>
      </xs:element>
      <xs:element name="availability_status" type="ecom:AvailabilityStatus">
        <xs:annotation>
          <xs:documentation>Current availability status</xs:documentation>
        </xs:annotation>
      </xs:element>
    </xs:sequence>
  </xs:complexType>

  <xs:complexType name="Specifications">
    <xs:sequence>
      <xs:element name="weight" type="xs:decimal" minOccurs="0">
        <xs:annotation>
          <xs:documentation>Product weight in kg</xs:documentation>
        </xs:annotation>
      </xs:element>
      <xs:element name="dimensions" type="xs:string" minOccurs="0">
        <xs:annotation>
          <xs:documentation>Product dimensions (L x W x H)</xs:documentation>
        </xs:annotation>
      </xs:element>
      <xs:element name="color" type="xs:string" minOccurs="0">
        <xs:annotation>
          <xs:documentation>Product color</xs:documentation>
        </xs:annotation>
      </xs:element>
      <xs:element name="material" type="xs:string" minOccurs="0">
        <xs:annotation>
          <xs:documentation>Primary material</xs:documentation>
        </xs:annotation>
      </xs:element>
    </xs:sequence>
  </xs:complexType>

  <xs:complexType name="Shipping">
    <xs:sequence>
      <xs:element name="free_shipping" type="xs:boolean">
        <xs:annotation>
          <xs:documentation>Eligible for free shipping?</xs:documentation>
        </xs:annotation>
      </xs:element>
      <xs:element name="shipping_cost" type="xs:decimal" minOccurs="0">
        <xs:annotation>
          <xs:documentation>Shipping cost if not free</xs:documentation>
        </xs:annotation>
      </xs:element>
      <xs:element name="processing_time" type="xs:string" minOccurs="0">
        <xs:annotation>
          <xs:documentation>Processing time before shipping</xs:documentation>
        </xs:annotation>
      </xs:element>
    </xs:sequence>
  </xs:complexType>

  <xs:simpleType name="ProductCategory">
    <xs:restriction base="xs:string">
      <xs:enumeration value="electronics"/>
      <xs:enumeration value="clothing"/>
      <xs:enumeration value="books"/>
      <xs:enumeration value="home_garden"/>
      <xs:enumeration value="sports"/>
      <xs:enumeration value="toys"/>
      <xs:enumeration value="automotive"/>
      <xs:enumeration value="health_beauty"/>
    </xs:restriction>
  </xs:simpleType>

  <xs:simpleType name="Currency">
    <xs:restriction base="xs:string">
      <xs:enumeration value="USD"/>
      <xs:enumeration value="EUR"/>
      <xs:enumeration value="GBP"/>
      <xs:enumeration value="JPY"/>
      <xs:enumeration value="CAD"/>
    </xs:restriction>
  </xs:simpleType>

  <xs:simpleType name="AvailabilityStatus">
    <xs:restriction base="xs:string">
      <xs:enumeration value="in_stock"/>
      <xs:enumeration value="low_stock"/>
      <xs:enumeration value="out_of_stock"/>
      <xs:enumeration value="discontinued"/>
      <xs:enumeration value="pre_order"/>
    </xs:restriction>
  </xs:simpleType>

</xs:schema>`
    }
  ];

  // Load XSD content when schema selection changes
  useEffect(() => {
    const loadSchema = async () => {
      if (!selectedSchema) return;
      
      setLoading(true);
      setGeneratedComponent('');
      
      const schema = availableSchemas.find(s => s.value === selectedSchema);
      
      try {
        let content = '';
        
        if (schema.content) {
          // Use inline content
          content = schema.content;
        } else if (schema.file) {
          // Load from file
          const response = await fetch(`/data/schemas${schema.file}`);
          if (response.ok) {
            content = await response.text();
          } else {
            throw new Error(`Failed to load schema file: ${schema.file}`);
          }
        }
        
        setXsdContent(content);
        
        // Transform XSD to React component
        if (content) {
          await transformToReact(content);
        }
        
      } catch (error) {
        console.error('Error loading schema:', error);
        setXsdContent('');
        setGeneratedComponent('');
      } finally {
        setLoading(false);
      }
    };

    loadSchema();
  }, [selectedSchema]);

  // Transform XSD to React component using XSL
  const transformToReact = async (xsdContent) => {
    setTransforming(true);
    
    try {
      console.log('🔄 Starting XSD-to-React transformation...');
      const reactCode = await transformer.transformXSDToReact(xsdContent);
      setGeneratedComponent(reactCode);
      console.log('✅ XSD-to-React transformation completed');
    } catch (error) {
      console.error('❌ XSD transformation failed:', error);
      setGeneratedComponent(`// Transformation Error: ${error.message}`);
    } finally {
      setTransforming(false);
    }
  };

  // Handle form submission
  const handleFormSubmit = (data, schema) => {
    console.log('Form submitted with data:', data);
    console.log('Schema metadata:', schema.metadata);
    
    // Here you would typically send the data to your backend
    alert('Form submitted successfully! Check the console for details.');
  };

  // Handle validation changes
  const handleValidationChange = (valid, errors) => {
    setIsValid(valid);
    setValidationErrors(errors);
  };

  const selectedSchemaInfo = availableSchemas.find(s => s.value === selectedSchema);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Container maxWidth="lg" sx={{ py: 4 }}>
        {/* Header */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h3" component="h1" gutterBottom align="center">
              🚀 Universal XSD-to-React Form Generator
            </Typography>
            <Typography variant="h6" color="text.secondary" align="center" paragraph>
              This demo showcases the NEXUS platform's ability to generate beautiful, 
              functional React forms from <strong>ANY</strong> XSD schema.
            </Typography>
            
            <Box sx={{ maxWidth: 400, mx: 'auto', mt: 3 }}>
              <FormControl fullWidth>
                <InputLabel>Choose XSD Schema</InputLabel>
                <Select
                  value={selectedSchema}
                  label="Choose XSD Schema"
                  onChange={(e) => setSelectedSchema(e.target.value)}
                >
                  {availableSchemas.map((schema) => (
                    <MenuItem key={schema.value} value={schema.value}>
                      {schema.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              
              {selectedSchemaInfo && (
                <Card sx={{ mt: 2 }}>
                  <CardContent>
                    <Typography variant="h6">{selectedSchemaInfo.label}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {selectedSchemaInfo.description}
                    </Typography>
                  </CardContent>
                </Card>
              )}
            </Box>
          </CardContent>
        </Card>

        {/* Content */}
        {loading ? (
          <Card>
            <CardContent sx={{ textAlign: 'center', py: 4 }}>
              <CircularProgress sx={{ mb: 2 }} />
              <Typography>Loading schema...</Typography>
            </CardContent>
          </Card>
        ) : xsdContent ? (
          <Card>
            <CardContent>
              <Typography variant="h5" gutterBottom>
                📋 {selectedSchemaInfo?.label} - XSD to React Generator
              </Typography>
              
              {/* Status Indicators */}
              <Box sx={{ mb: 3 }}>
                <Alert severity="success" sx={{ mb: 1 }}>
                  <Typography variant="body2">
                    <strong>✅ Schema loaded:</strong> {xsdContent.length} characters
                  </Typography>
                </Alert>
                
                {transforming && (
                  <Alert severity="info" sx={{ mb: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <CircularProgress size={16} />
                      <Typography variant="body2">
                        🔄 Transforming XSD to React component...
                      </Typography>
                    </Box>
                  </Alert>
                )}
                
                {generatedComponent && !transforming && (
                  <Alert severity="success">
                    <Typography variant="body2">
                      <strong>🎉 React component generated!</strong> {generatedComponent.length} characters of React code
                    </Typography>
                  </Alert>
                )}
              </Box>

              {/* Tabs for different views */}
              <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
                <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)}>
                  <Tab label="🎯 Live Preview" />
                  <Tab label="📋 Generated Code" />
                  <Tab label="📄 Original XSD" />
                  <Tab label="🔧 Implementation" />
                </Tabs>
              </Box>

              {/* Tab Content */}
              {activeTab === 0 && (
                <LiveComponentPreview
                  generatedCode={generatedComponent}
                  schemaInfo={selectedSchemaInfo}
                  onFormSubmit={(data) => {
                    console.log('📋 Form submitted from live preview:', data);
                    alert(`🎉 Form submitted successfully!\n\nSubmitted ${Object.keys(data).length} fields.\nCheck console for details.`);
                  }}
                />
              )}

              {activeTab === 1 && (
                <Box>
                  <Typography variant="h6" gutterBottom>
                    📋 Generated React Component Code
                  </Typography>
                  {generatedComponent ? (
                    <Paper sx={{ p: 2, bgcolor: 'grey.50', maxHeight: 600, overflow: 'auto' }}>
                      <Typography component="pre" sx={{ fontSize: '0.875rem', fontFamily: 'monospace', whiteSpace: 'pre-wrap' }}>
                        {generatedComponent}
                      </Typography>
                    </Paper>
                  ) : (
                    <Alert severity="info">
                      Select a schema to generate React component code using XSL transformation.
                    </Alert>
                  )}
                </Box>
              )}

              {activeTab === 2 && (
                <Box>
                  <Typography variant="h6" gutterBottom>
                    📄 Original XSD Schema
                  </Typography>
                  <Paper sx={{ p: 2, bgcolor: 'grey.50', maxHeight: 600, overflow: 'auto' }}>
                    <Typography component="pre" sx={{ fontSize: '0.875rem', fontFamily: 'monospace', whiteSpace: 'pre-wrap' }}>
                      {xsdContent}
                    </Typography>
                  </Paper>
                </Box>
              )}

              {activeTab === 3 && (
                <Box>
                  <Typography variant="h6" gutterBottom>
                    🎯 XSL Transformation Process
                  </Typography>
                  <Typography variant="body1" paragraph>
                    This demo uses <strong>XSL (XSLT)</strong> to transform XSD schemas into React components:
                  </Typography>
                  
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle1" gutterBottom><strong>🔧 How it Works:</strong></Typography>
                    <Typography variant="body2" component="div">
                      1. <strong>XSD Parsing:</strong> Parse the XML Schema structure<br/>
                      2. <strong>XSL Templates:</strong> Apply transformation templates<br/>
                      3. <strong>React Generation:</strong> Generate Material-UI components<br/>
                      4. <strong>Form Logic:</strong> Add state management and validation<br/>
                      5. <strong>Wizard UI:</strong> Create multi-step form navigation
                    </Typography>
                  </Box>

                  <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle1" gutterBottom><strong>✨ Generated Features:</strong></Typography>
                    <Typography variant="body2" component="div">
                      • <strong>Material-UI Components:</strong> Professional form fields<br/>
                      • <strong>Wizard Navigation:</strong> Multi-step form with stepper<br/>
                      • <strong>Type Mapping:</strong> XSD types → React input components<br/>
                      • <strong>Validation:</strong> Based on XSD constraints<br/>
                      • <strong>State Management:</strong> React hooks for form data<br/>
                      • <strong>Responsive Design:</strong> Grid-based layout
                    </Typography>
                  </Box>

                  <Alert severity="info">
                    <Typography variant="body2">
                      <strong>🎯 Universal Capability:</strong> This XSL transformation works with ANY valid XSD schema, 
                      making it truly universal for dynamic UI generation across all domains.
                    </Typography>
                  </Alert>
                </Box>
              )}
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent sx={{ textAlign: 'center', py: 4 }}>
              <Typography variant="h6" color="error" gutterBottom>
                Schema Loading Error
              </Typography>
              <Typography color="text.secondary">
                Failed to load the selected XSD schema. Please try again.
              </Typography>
            </CardContent>
          </Card>
        )}
      </Container>

      {/* Features Section */}
      <Card sx={{ mt: 3 }}>
        <CardContent>
          <Typography variant="h4" gutterBottom align="center">
            ✨ Key Features
          </Typography>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 2, mt: 2 }}>
            <Card variant="outlined">
              <CardContent>
                <Typography variant="h6" gutterBottom>🌍 Universal Schema Support</Typography>
                <Typography variant="body2">Works with any valid XSD schema - from simple forms to complex enterprise structures</Typography>
              </CardContent>
            </Card>
            <Card variant="outlined">
              <CardContent>
                <Typography variant="h6" gutterBottom>🎨 Beautiful UI</Typography>
                <Typography variant="body2">Modern Material Design with professional styling and responsive layout</Typography>
              </CardContent>
            </Card>
            <Card variant="outlined">
              <CardContent>
                <Typography variant="h6" gutterBottom>🔧 CRUD Operations</Typography>
                <Typography variant="body2">Full create, read, update, delete support for nested array elements</Typography>
              </CardContent>
            </Card>
            <Card variant="outlined">
              <CardContent>
                <Typography variant="h6" gutterBottom>✅ Real-time Validation</Typography>
                <Typography variant="body2">Client-side validation based on XSD constraints and custom rules</Typography>
              </CardContent>
            </Card>
          </Box>
        </CardContent>
      </Card>
    </ThemeProvider>
  );
};

export default XSDFormDemo;
