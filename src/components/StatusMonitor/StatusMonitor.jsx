// Status Monitor component with progress visualization
import React, { useState, useEffect } from 'react';
import {
  Card,
  CardHeader,
  CardContent,
  Box,
  Chip,
  Typography,
  LinearProgress,
  IconButton,
  Paper,
} from '@mui/material';
import {
  CheckCircle,
  Error,
  AccessTime,
  Autorenew,
  ContentCopy,
} from '@mui/icons-material';
import { useCrewContext } from '../../contexts/CrewContext';
import { toast } from 'react-toastify';

const StatusMonitor = () => {
  const {
    currentKickoffId,
    executionStatus,
    executionError,
    executionStartTime,
  } = useCrewContext();
  
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  // Timer effect
  useEffect(() => {
    if (executionStatus === 'running' && executionStartTime) {
      const interval = setInterval(() => {
        const elapsed = Math.floor((Date.now() - executionStartTime) / 1000);
        setElapsedSeconds(elapsed);
      }, 1000);
      
      return () => clearInterval(interval);
    } else if (executionStatus !== 'running') {
      setElapsedSeconds(0);
    }
  }, [executionStatus, executionStartTime]);

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard!');
  };

  const getStatusIcon = () => {
    const iconStyle = { fontSize: 28, color: 'white' };
    const spinAnimation = {
      animation: 'spin 2s linear infinite',
      '@keyframes spin': {
        '0%': { transform: 'rotate(0deg)' },
        '100%': { transform: 'rotate(360deg)' }
      }
    };
    
    switch (executionStatus) {
      case 'running':
        return <Autorenew sx={{ ...iconStyle, ...spinAnimation }} />;
      case 'completed':
        return <CheckCircle sx={iconStyle} />;
      case 'failed':
        return <Error sx={iconStyle} />;
      default:
        return <AccessTime sx={iconStyle} />;
    }
  };

  const getStatusChip = () => {
    const chipStyles = {
      running: {
        label: 'RUNNING',
        sx: {
          bgcolor: 'primary.main',
          color: 'white',
          fontWeight: 700,
          boxShadow: '0 2px 8px rgba(16, 185, 129, 0.3)',
        }
      },
      completed: {
        label: 'COMPLETED',
        sx: {
          bgcolor: '#2D2D2D',
          color: 'white',
          fontWeight: 700,
          boxShadow: '0 2px 8px rgba(45, 45, 45, 0.3)',
        }
      },
      failed: {
        label: 'FAILED',
        sx: {
          bgcolor: 'error.main',
          color: 'white',
          fontWeight: 700,
          boxShadow: '0 2px 8px rgba(239, 68, 68, 0.3)',
        }
      },
      idle: {
        label: 'IDLE',
        sx: {
          bgcolor: 'grey.400',
          color: 'white',
          fontWeight: 700,
        }
      },
    };

    const status = chipStyles[executionStatus] || chipStyles.idle;
    return <Chip label={status.label} sx={status.sx} />;
  };

  const getBackgroundColor = () => {
    switch (executionStatus) {
      case 'running':
        return 'primary.light';
      case 'completed':
        return 'secondary.light';
      case 'failed':
        return 'error.light';
      default:
        return 'grey.100';
    }
  };

  return (
    <Card>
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
              background: executionStatus === 'running'
                ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
                : executionStatus === 'completed'
                ? 'linear-gradient(135deg, #2D2D2D 0%, #1A1A1A 100%)'
                : executionStatus === 'failed'
                ? 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)'
                : 'linear-gradient(135deg, #9ca3af 0%, #6b7280 100%)',
              boxShadow: executionStatus === 'running'
                ? '0 4px 12px rgba(255, 107, 53, 0.3)'
                : executionStatus === 'completed'
                ? '0 4px 12px rgba(45, 45, 45, 0.3)'
                : executionStatus === 'failed'
                ? '0 4px 12px rgba(239, 68, 68, 0.3)'
                : '0 2px 8px rgba(0,0,0,0.1)',
            }}
          >
            {getStatusIcon()}
          </Box>
        }
        title={
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            Status Monitor
          </Typography>
        }
        action={getStatusChip()}
      />
      
      <CardContent>
        {currentKickoffId && (
          <Box sx={{ mb: 2 }}>
            <Typography variant="caption" color="text.secondary">
              Kickoff ID
            </Typography>
            <Paper variant="outlined" sx={{ p: 1, mt: 0.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="body2" fontFamily="monospace" sx={{ fontSize: '0.75rem' }}>
                {currentKickoffId}
              </Typography>
              <IconButton size="small" onClick={() => copyToClipboard(currentKickoffId)}>
                <ContentCopy fontSize="small" />
              </IconButton>
            </Paper>
          </Box>
        )}

        {executionStatus === 'idle' ? (
          <Box sx={{ textAlign: 'center', py: 8, px: 3 }}>
            <Box
              sx={{
                width: 80,
                height: 80,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)',
                margin: '0 auto',
                mb: 3,
              }}
            >
              <AccessTime sx={{ fontSize: 48, color: 'text.disabled' }} />
            </Box>
            <Typography variant="h5" sx={{ fontWeight: 700, color: 'text.secondary', mb: 1 }}>
              No active execution
            </Typography>
            <Typography variant="body2" color="text.disabled">
              Run a crew to see execution status and results here
            </Typography>
          </Box>
        ) : (
          <Box>
            {/* Progress Section */}
            <Box sx={{ mb: 3 }}>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>
                Execution Progress
              </Typography>
              
              <Paper
                elevation={0}
                sx={{
                  p: 3,
                  background: executionStatus === 'running'
                    ? 'linear-gradient(135deg, #FFF3E0 0%, #FFE0B2 100%)'
                    : executionStatus === 'completed'
                    ? 'linear-gradient(135deg, #F5F5F5 0%, #E0E0E0 100%)'
                    : executionStatus === 'failed'
                    ? 'linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)'
                    : 'linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)',
                  border: '2px solid',
                  borderColor: executionStatus === 'running'
                    ? 'primary.main'
                    : executionStatus === 'completed'
                    ? '#2D2D2D'
                    : executionStatus === 'failed'
                    ? 'error.main'
                    : 'grey.300',
                  borderRadius: 3,
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                {executionStatus === 'running' && (
                  <Box
                    sx={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      height: 4,
                      background: 'linear-gradient(90deg, transparent, #10b981, transparent)',
                      animation: 'shimmer 2s infinite',
                      '@keyframes shimmer': {
                        '0%': { transform: 'translateX(-100%)' },
                        '100%': { transform: 'translateX(100%)' },
                      },
                    }}
                  />
                )}
                
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Box
                    sx={{
                      width: 56,
                      height: 56,
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      bgcolor: 'white',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                    }}
                  >
                    {getStatusIcon()}
                  </Box>
                  
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="h5" sx={{ fontWeight: 800, mb: 0.5 }}>
                      {executionStatus === 'running' && '🔄 RUNNING'}
                      {executionStatus === 'completed' && '✅ COMPLETED'}
                      {executionStatus === 'failed' && '❌ FAILED'}
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>
                      {executionStatus === 'running' && 'Crew is processing your request...'}
                      {executionStatus === 'completed' && 'Execution finished successfully!'}
                      {executionStatus === 'failed' && executionError}
                    </Typography>
                    
                {executionStatus === 'running' && (
                  <Box sx={{ mt: 2 }}>
                    <LinearProgress 
                      sx={{ 
                        height: 6, 
                        borderRadius: 3,
                        bgcolor: 'rgba(255,255,255,0.6)',
                        '& .MuiLinearProgress-bar': {
                          bgcolor: 'primary.main',
                        }
                      }} 
                    />
                    <Typography variant="caption" sx={{ mt: 1, display: 'block', fontWeight: 500, color: 'text.secondary' }}>
                      {elapsedSeconds}s
                    </Typography>
                  </Box>
                )}
                  </Box>
                </Box>
              </Paper>
            </Box>

            {/* Removed Debug and Execution Result - Now shown in ExecutionResults component */}
            {false && executionResult && (
              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6" sx={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 1 }}>
                    <span>📊</span> Execution Result
                  </Typography>
                  <Box>
                    <IconButton 
                      size="small" 
                      onClick={() => copyToClipboard(JSON.stringify(executionResult, null, 2))}
                      sx={{ 
                        color: 'primary.main',
                        '&:hover': { bgcolor: 'primary.light' }
                      }}
                    >
                      <ContentCopy fontSize="small" />
                    </IconButton>
                    <IconButton 
                      size="small" 
                      onClick={() => setShowResult(!showResult)}
                      sx={{ 
                        color: 'text.secondary',
                        '&:hover': { bgcolor: 'grey.100' }
                      }}
                    >
                      <ExpandMoreIcon 
                        sx={{ 
                          transform: showResult ? 'rotate(180deg)' : 'rotate(0deg)',
                          transition: '0.3s'
                        }} 
                      />
                    </IconButton>
                  </Box>
                </Box>
                <Collapse in={showResult}>
                  <Paper 
                    elevation={0}
                    sx={{ 
                      background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
                      color: '#f1f5f9',
                      p: 3,
                      maxHeight: 400,
                      overflow: 'auto',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: 3,
                      '&::-webkit-scrollbar': {
                        width: '8px',
                      },
                      '&::-webkit-scrollbar-track': {
                        background: 'rgba(255,255,255,0.05)',
                      },
                      '&::-webkit-scrollbar-thumb': {
                        background: 'rgba(255,255,255,0.2)',
                        borderRadius: '4px',
                      },
                    }}
                  >
                    <Typography 
                      component="pre" 
                      sx={{ 
                        margin: 0, 
                        fontFamily: '"Fira Code", "Monaco", monospace',
                        fontSize: '0.875rem',
                        lineHeight: 1.8,
                        whiteSpace: 'pre-wrap',
                        wordBreak: 'break-word',
                        color: '#94a3b8'
                      }}
                    >
                      {typeof executionResult === 'string' 
                        ? executionResult 
                        : JSON.stringify(executionResult, null, 2)}
                    </Typography>
                  </Paper>
                </Collapse>
              </Box>
            )}
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

export default StatusMonitor;
