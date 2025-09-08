import React from 'react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { CssBaseline, Container, Typography, Card, CardContent, Button } from '@mui/material';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1976d2',
    },
  },
});

const TestComponent = () => {
  console.log('TestComponent is rendering...');
  
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Card>
          <CardContent>
            <Typography variant="h4" gutterBottom>
              Material-UI Test
            </Typography>
            <Typography variant="body1" paragraph>
              If you can see this text, Material-UI is working correctly.
            </Typography>
            <Button variant="contained" color="primary">
              Test Button
            </Button>
          </CardContent>
        </Card>
      </Container>
    </ThemeProvider>
  );
};

export default TestComponent;
