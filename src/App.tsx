// Brogan Automator - Mobile-First App
import React, { useEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { Box, Typography } from '@mui/material';
import { AppContextProvider, useAppContext } from './contexts/AppContext';
import { useExecution } from './hooks/useExecution';
import { validateConfig, config } from './utils/config';
import { theme } from './theme';
import QueryInput from './components/QueryInput';
import ResultsView from './components/ResultsView';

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

// Main content component (needs context)
const MainContent: React.FC = () => {
  const {
    executionStatus,
    executionResult,
    executionError,
    executionStartTime,
    startExecution,
    resetExecution,
  } = useAppContext();

  const { kickoffCrewAsync, isKickingOff } = useExecution();

  useEffect(() => {
    // Validate configuration on mount
    const isValid = validateConfig();
    if (!isValid) {
      console.warn('Please configure your environment variables in the .env file');
    }
  }, []);

  const handleSubmit = async (query: string) => {
    try {
      // Reset any previous execution
      resetExecution();

      const result = await kickoffCrewAsync({
        inputs: { anime_or_manga_query: query },
        taskWebhookUrl: config.crewAI.taskWebhookUrl,
        crewWebhookUrl: config.crewAI.crewWebhookUrl,
      });

      console.log('🎯 Kickoff response:', JSON.stringify(result, null, 2));

      if (result && result.kickoff_id) {
        startExecution(result.kickoff_id);
      } else {
        console.error('Failed to start execution - no kickoff_id returned');
      }
    } catch (error) {
      console.error('Error running query:', error);
    }
  };

  return (
    <Box
      sx={{
        height: '100dvh', // Use dynamic viewport height for mobile
        display: 'flex',
        flexDirection: 'column',
        bgcolor: 'background.default',
        overflow: 'hidden',
      }}
    >
      {/* Compact Header */}
      <Box
        sx={{
          px: 2,
          py: 1.5,
          borderBottom: '1px solid',
          borderColor: 'rgba(51, 65, 85, 0.5)',
          flexShrink: 0,
        }}
      >
        <Typography
          variant="h1"
          sx={{
            fontSize: '1.25rem',
            fontWeight: 700,
            color: 'text.primary',
            letterSpacing: '-0.02em',
          }}
        >
          Brogan Automator
        </Typography>
      </Box>

      {/* Query Input Section */}
      <Box
        sx={{
          p: 2,
          flexShrink: 0,
        }}
      >
        <QueryInput
          onSubmit={handleSubmit}
          isLoading={isKickingOff || executionStatus === 'running'}
          disabled={executionStatus === 'running'}
        />
      </Box>

      {/* Results Section - fills remaining space */}
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          mx: 2,
          mb: 2,
          bgcolor: 'background.paper',
          borderRadius: 3,
          border: '1px solid',
          borderColor: 'rgba(51, 65, 85, 0.5)',
        }}
      >
        <ResultsView
          status={executionStatus}
          result={executionResult}
          error={executionError}
          startTime={executionStartTime}
        />
      </Box>
    </Box>
  );
};

// App wrapper with providers
const App: React.FC = () => {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <QueryClientProvider client={queryClient}>
        <AppContextProvider>
          <MainContent />
        </AppContextProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
};

export default App;
