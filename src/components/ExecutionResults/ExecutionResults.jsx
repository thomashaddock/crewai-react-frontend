// Execution Results component - displays crew execution output
import React, { useState } from 'react';
import {
  Card,
  CardHeader,
  CardContent,
  Box,
  Typography,
  Paper,
  IconButton,
  Chip,
  Tabs,
  Tab,
  Divider,
} from '@mui/material';
import {
  Assignment,
  ContentCopy,
  CheckCircle,
  Error as ErrorIcon,
  HourglassEmpty,
  Article,
  Code,
} from '@mui/icons-material';
import { useCrewContext } from '../../contexts/CrewContext';
import { toast } from 'react-toastify';

const ExecutionResults = () => {
  const { executionResult, executionStatus, executionError } = useCrewContext();
  const [activeTab, setActiveTab] = useState(0); // 0 = Formatted, 1 = Raw Data

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard!');
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  // Function to parse and format the result into a polished report
  const formatResult = (result) => {
    // Extract just the result field - ignore all metadata
    let reportContent = '';
    
    if (typeof result === 'string') {
      reportContent = result;
    } else if (result && typeof result === 'object') {
      // Look for the actual result content
      reportContent = result.result || result.output || result.content || '';
      
      // If still an object, stringify it
      if (typeof reportContent === 'object') {
        reportContent = JSON.stringify(reportContent, null, 2);
      }
    }

    return reportContent;
  };

  const renderFormattedView = () => {
    if (!executionResult) return null;

    const reportContent = formatResult(executionResult);

    if (!reportContent) {
      return (
        <Box sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="body1" color="text.secondary">
            No result content available
          </Typography>
        </Box>
      );
    }

    // Parse the content to identify sections and format nicely
    const lines = reportContent.split('\n');
    const formattedSections = [];
    let currentSection = { title: '', content: [] };

    lines.forEach((line, index) => {
      const trimmedLine = line.trim();
      
      // Detect section headers (lines ending with : or numbered sections)
      if (trimmedLine.match(/^#+\s+/) || // Markdown headers
          trimmedLine.match(/^[0-9]+\.\s+[A-Z]/) || // Numbered sections
          (trimmedLine.endsWith(':') && trimmedLine.length < 80)) { // Short lines ending with :
        
        // Save previous section if it has content
        if (currentSection.content.length > 0) {
          formattedSections.push({ ...currentSection });
        }
        
        // Start new section
        currentSection = {
          title: trimmedLine.replace(/^#+\s+/, '').replace(/:$/, ''),
          content: []
        };
      } else if (trimmedLine) {
        currentSection.content.push(line);
      } else if (currentSection.content.length > 0) {
        // Empty line - add spacing
        currentSection.content.push('');
      }
    });

    // Add last section
    if (currentSection.content.length > 0) {
      formattedSections.push(currentSection);
    }

    // If no sections were detected, just show the content as one block
    if (formattedSections.length === 0) {
      return (
        <Box sx={{ p: 4 }}>
          <Typography 
            variant="body1" 
            component="div"
            sx={{ 
              whiteSpace: 'pre-wrap',
              lineHeight: 2,
              fontSize: '1rem',
              color: 'text.primary',
            }}
          >
            {reportContent}
          </Typography>
        </Box>
      );
    }

    return (
      <Box sx={{ p: 4 }}>
        {formattedSections.map((section, index) => (
          <Box key={index} sx={{ mb: 4 }}>
            {section.title && (
              <Typography 
                variant="h6" 
                sx={{ 
                  fontWeight: 700, 
                  color: 'primary.main',
                  mb: 2,
                  pb: 1,
                  borderBottom: '2px solid',
                  borderColor: 'primary.main',
                }}
              >
                {section.title}
              </Typography>
            )}
            <Typography 
              variant="body1" 
              component="div"
              sx={{ 
                whiteSpace: 'pre-wrap',
                lineHeight: 2,
                fontSize: '1rem',
                color: 'text.primary',
              }}
            >
              {section.content.join('\n')}
            </Typography>
          </Box>
        ))}
      </Box>
    );
  };

  const getStatusInfo = () => {
    switch (executionStatus) {
      case 'running':
        return {
      icon: <HourglassEmpty sx={{ fontSize: 28, color: 'white' }} />,
      gradient: 'linear-gradient(135deg, #FF6B35 0%, #E55A2B 100%)',
      shadow: '0 4px 12px rgba(255, 107, 53, 0.3)',
        };
      case 'completed':
        return {
      icon: <CheckCircle sx={{ fontSize: 28, color: 'white' }} />,
      gradient: 'linear-gradient(135deg, #2D2D2D 0%, #1A1A1A 100%)',
      shadow: '0 4px 12px rgba(45, 45, 45, 0.3)',
        };
      case 'failed':
        return {
          icon: <ErrorIcon sx={{ fontSize: 28, color: 'white' }} />,
          gradient: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
          shadow: '0 4px 12px rgba(239, 68, 68, 0.3)',
        };
      default:
        return {
          icon: <Assignment sx={{ fontSize: 28, color: 'white' }} />,
          gradient: 'linear-gradient(135deg, #9ca3af 0%, #6b7280 100%)',
          shadow: '0 2px 8px rgba(0,0,0,0.1)',
        };
    }
  };

  const statusInfo = getStatusInfo();

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardHeader
        avatar={
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: statusInfo.gradient,
              boxShadow: statusInfo.shadow,
            }}
          >
            {statusInfo.icon}
          </Box>
        }
        title={
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            Execution Results
          </Typography>
        }
        subheader={
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
            Live output from crew execution
          </Typography>
        }
        action={
          executionResult && (
            <IconButton
              onClick={() => copyToClipboard(typeof executionResult === 'string' ? executionResult : JSON.stringify(executionResult, null, 2))}
              sx={{
                color: 'primary.main',
                '&:hover': { bgcolor: 'primary.light' }
              }}
            >
              <ContentCopy />
            </IconButton>
          )
        }
      />

      <CardContent sx={{ flexGrow: 1, overflow: 'hidden', p: 0, display: 'flex', flexDirection: 'column' }}>
        {executionStatus === 'idle' ? (
          <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', px: 3 }}>
            <Box
              sx={{
                width: 100,
                height: 100,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)',
                mb: 4,
              }}
            >
              <Assignment sx={{ fontSize: 56, color: 'text.disabled' }} />
            </Box>
            <Typography variant="h4" sx={{ fontWeight: 700, color: 'text.secondary', mb: 2 }}>
              No Results Yet
            </Typography>
            <Typography variant="body1" color="text.disabled">
              Run a crew to see execution results here
            </Typography>
          </Box>
        ) : executionStatus === 'running' ? (
          <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', px: 3 }}>
            <Box
              sx={{
                width: 100,
                height: 100,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(135deg, #FFF3E0 0%, #FFE0B2 100%)',
                mb: 4,
                animation: 'pulse 2s ease-in-out infinite',
                '@keyframes pulse': {
                  '0%, 100%': { opacity: 1, transform: 'scale(1)' },
                  '50%': { opacity: 0.8, transform: 'scale(1.05)' },
                },
              }}
            >
              <HourglassEmpty sx={{ fontSize: 56, color: 'primary.main' }} />
            </Box>
            <Typography variant="h4" sx={{ fontWeight: 700, color: 'primary.main', mb: 2 }}>
              Processing...
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Crew is executing your request
            </Typography>
            <Chip 
              label="RUNNING" 
              sx={{ 
                mt: 3,
                bgcolor: 'primary.main',
                color: 'white',
                fontWeight: 700,
                fontSize: '0.875rem',
                px: 2,
                py: 2.5,
                height: 'auto',
              }}
            />
          </Box>
        ) : executionStatus === 'failed' ? (
          <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', p: 3 }}>
            <Paper
              elevation={0}
              sx={{
                background: 'linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)',
                border: '2px solid',
                borderColor: 'error.main',
                borderRadius: 3,
                p: 4,
                maxWidth: 600,
              }}
            >
              <Typography variant="h5" sx={{ fontWeight: 700, color: 'error.dark', mb: 2 }}>
                ❌ Execution Failed
              </Typography>
              <Typography variant="body1" sx={{ color: 'error.dark' }}>
                {executionError || 'An error occurred during execution'}
              </Typography>
            </Paper>
          </Box>
        ) : executionResult ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
            {/* Tabs */}
            <Box sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: 'grey.50', flexShrink: 0 }}>
              <Tabs 
                value={activeTab} 
                onChange={handleTabChange}
                sx={{
                  '& .MuiTab-root': {
                    textTransform: 'none',
                    fontWeight: 600,
                    minHeight: 48,
                  },
                  '& .Mui-selected': {
                    color: 'primary.main',
                  },
                }}
              >
                <Tab 
                  icon={<Article />} 
                  iconPosition="start" 
                  label="Formatted View" 
                />
                <Tab 
                  icon={<Code />} 
                  iconPosition="start" 
                  label="Raw Data" 
                />
              </Tabs>
            </Box>

            {/* Tab Content */}
            <Paper
              elevation={0}
              sx={{
                flex: 1,
                bgcolor: 'white',
                overflow: 'auto',
                border: '1px solid',
                borderColor: 'divider',
                borderTop: 'none',
                borderRadius: 0,
                '&::-webkit-scrollbar': {
                  width: '12px',
                },
                '&::-webkit-scrollbar-track': {
                  background: '#f5f5f5',
                },
                '&::-webkit-scrollbar-thumb': {
                  background: '#d1d5db',
                  borderRadius: '6px',
                  '&:hover': {
                    background: '#9ca3af',
                  },
                },
              }}
            >
              {activeTab === 0 ? (
                // Formatted View
                renderFormattedView()
              ) : (
                // Raw Data View
                <Box sx={{ p: 4 }}>
                  <Typography
                    component="pre"
                    sx={{
                      margin: 0,
                      fontFamily: '"Fira Code", "Monaco", "Courier New", monospace',
                      fontSize: '0.875rem',
                      lineHeight: 1.8,
                      whiteSpace: 'pre-wrap',
                      wordBreak: 'break-word',
                      color: 'text.primary',
                    }}
                  >
                    {typeof executionResult === 'string'
                      ? executionResult
                      : JSON.stringify(executionResult, null, 2)}
                  </Typography>
                </Box>
              )}
            </Paper>
          </Box>
        ) : null}
      </CardContent>
    </Card>
  );
};

export default ExecutionResults;

