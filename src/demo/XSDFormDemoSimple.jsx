import React from 'react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { 
  CssBaseline, 
  Container, 
  Card, 
  CardContent, 
  Typography 
} from '@mui/material';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1976d2',
    },
  },
});

const XSDFormDemoSimple = () => {
  console.log('XSDFormDemoSimple is rendering...');
  
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Card>
          <CardContent>
            <Typography variant="h3" component="h1" gutterBottom align="center">
              🚀 Universal XSD-to-React Form Generator
            </Typography>
            <Typography variant="h6" color="text.secondary" align="center">
              NEXUS Platform - Dynamic UI Generation Demo
            </Typography>
            <Typography variant="body1" sx={{ mt: 2 }}>
              This is a simplified version to test Material-UI integration.
              If you can see this, the basic setup is working.
            </Typography>
          </CardContent>
        </Card>
      </Container>
    </ThemeProvider>
  );
};

export default XSDFormDemoSimple;
