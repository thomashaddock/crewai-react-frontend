// Joey Clanker - Mobile-First App
import React, { useEffect, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { Box, Typography, Paper, IconButton } from '@mui/material';
import { Edit } from '@mui/icons-material';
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
      staleTime: 5 * 60 * 1000,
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
  const [submittedQuery, setSubmittedQuery] = useState<string | null>(null);

  useEffect(() => {
    validateConfig();
  }, []);

  const handleSubmit = async (query: string) => {
    try {
      setSubmittedQuery(query);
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

  const handleNewQuery = () => {
    setSubmittedQuery(null);
    resetExecution();
  };

  const isQueryActive = submittedQuery !== null;

  return (
    <Box
      sx={{
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: 'background.default',
      }}
    >
      {/* Compact Header */}
      <Box
        sx={{
          px: 2,
          py: 1.5,
          borderBottom: '1px solid',
          borderColor: 'rgba(51, 65, 85, 0.5)',
          position: 'sticky',
          top: 0,
          bgcolor: 'background.default',
          zIndex: 10,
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
          Joey Clanker
        </Typography>
      </Box>

      {/* Main scrollable content */}
      <Box
        sx={{
          flex: 1,
          overflow: 'auto',
          p: 2,
        }}
      >
        {/* Query Section - Full form or collapsed */}
        {!isQueryActive ? (
          // Full query input form
          <QueryInput
            onSubmit={handleSubmit}
            isLoading={isKickingOff || executionStatus === 'running'}
            disabled={executionStatus === 'running'}
          />
        ) : (
          // Collapsed query display
          <Paper
            elevation={0}
            sx={{
              p: 2,
              mb: 2,
              bgcolor: 'background.paper',
              borderRadius: 3,
              border: '1px solid',
              borderColor: 'rgba(51, 65, 85, 0.5)',
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              gap: 2,
            }}
          >
            <Box sx={{ flex: 1 }}>
              <Typography
                variant="caption"
                sx={{ color: 'text.secondary', display: 'block', mb: 0.5 }}
              >
                Your Query
              </Typography>
              <Typography
                variant="body1"
                sx={{ color: 'text.primary', lineHeight: 1.5 }}
              >
                {submittedQuery}
              </Typography>
            </Box>
            <IconButton
              onClick={handleNewQuery}
              size="small"
              sx={{
                color: '#5EEAD4',
                '&:hover': { bgcolor: 'rgba(94, 234, 212, 0.1)' },
              }}
              title="New query"
            >
              <Edit fontSize="small" />
            </IconButton>
          </Paper>
        )}

        {/* Results Section - flows naturally in scroll */}
        {isQueryActive && (
          <Box
            sx={{
              bgcolor: 'background.paper',
              borderRadius: 3,
              border: '1px solid',
              borderColor: 'rgba(51, 65, 85, 0.5)',
              overflow: 'hidden',
            }}
          >
            <ResultsView
              status={executionStatus}
              result={executionResult}
              error={executionError}
              startTime={executionStartTime}
            />
          </Box>
        )}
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
