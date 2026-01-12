// Main App component
import React, { useEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { Container, Box, AppBar, Toolbar, Typography, Chip } from '@mui/material';
import { RocketLaunch } from '@mui/icons-material';
import { CrewContextProvider } from './contexts/CrewContext';
import { validateConfig } from './utils/config';
import { theme } from './theme';
import CrewRunner from './components/CrewRunner/CrewRunner';
import StatusMonitor from './components/StatusMonitor/StatusMonitor';
import ExecutionResults from './components/ExecutionResults/ExecutionResults';

// Create a query client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});

function App() {
  useEffect(() => {
    // Validate configuration on mount
    const isValid = validateConfig();
    if (!isValid) {
      toast.warning(
        'Please configure your environment variables in the .env file',
        {
          position: 'top-center',
          autoClose: 5000,
        }
      );
    }
  }, []);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <QueryClientProvider client={queryClient}>
        <CrewContextProvider>
          <Box 
            sx={{ 
              height: '100vh',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              bgcolor: 'background.default',
            }}
          >
            {/* Header with CrewAI Branding */}
            <AppBar 
              position="static" 
              elevation={0}
              sx={{ 
                background: 'linear-gradient(135deg, #FF6B35 0%, #E55A2B 100%)',
                boxShadow: '0 4px 12px rgba(255, 107, 53, 0.3)',
                flexShrink: 0,
                zIndex: 1,
              }}
            >
              <Toolbar sx={{ py: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  {/* CrewAI Logo */}
                  <img 
                    src="/crewai_logo.png" 
                    alt="CrewAI" 
                    style={{ height: '40px', width: 'auto' }}
                  />
                  {/* Project Title */}
                  <Box>
                    <Typography 
                      variant="h6" 
                      component="div" 
                      sx={{ 
                        fontWeight: 700,
                        color: 'white',
                        lineHeight: 1.2,
                      }}
                    >
                      AI Tech Scouting - Bellcorp
                    </Typography>
                    <Typography 
                      variant="caption" 
                      sx={{ 
                        color: 'rgba(255,255,255,0.9)',
                        display: 'block',
                      }}
                    >
                      CrewAI Flow-Based Multi-Agent System
                    </Typography>
                  </Box>
                </Box>
                <Box sx={{ flexGrow: 1 }} />
                <Chip 
                  label="POC" 
                  sx={{ 
                    bgcolor: 'white',
                    color: 'primary.main',
                    fontWeight: 700,
                  }} 
                />
              </Toolbar>
            </AppBar>

            {/* Main Content - Takes remaining space */}
            <Box sx={{ flex: 1, overflow: 'hidden' }}>
              <Container 
                maxWidth="xl" 
                sx={{ 
                  height: '100%',
                  py: 3,
                }}
              >
                <Box sx={{ 
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gridTemplateRows: '1fr 1fr',
                  gap: 3,
                  height: '100%',
                }}>
                  {/* Top Left - Crew Runner */}
                  <Box sx={{ overflow: 'auto' }}>
                    <CrewRunner />
                  </Box>

                  {/* Full Right - Execution Results (spans 2 rows) */}
                  <Box sx={{ gridRow: 'span 2', height: '100%' }}>
                    <ExecutionResults />
                  </Box>

                  {/* Bottom Left - Status Monitor */}
                  <Box sx={{ overflow: 'auto' }}>
                    <StatusMonitor />
                  </Box>
                </Box>
              </Container>
            </Box>

            {/* Toast Notifications */}
            <ToastContainer
              position="bottom-right"
              autoClose={3000}
              hideProgressBar={false}
              newestOnTop
              closeOnClick
              rtl={false}
              pauseOnFocusLoss
              draggable
              pauseOnHover
              theme="light"
            />
          </Box>
        </CrewContextProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
