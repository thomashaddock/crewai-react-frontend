// Crew Runner component with dynamic form generation
import React, { useState, useEffect } from 'react';
import {
  Card,
  CardHeader,
  CardContent,
  TextField,
  Button,
  Box,
  Chip,
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  CircularProgress,
  Alert,
} from '@mui/material';
import {
  PlayArrow,
  Refresh,
  ExpandMore,
  Storage,
} from '@mui/icons-material';
import { useCrewExecution } from '../../hooks/useCrewExecution';
import { useCrewContext } from '../../contexts/CrewContext';
import { config } from '../../utils/config';
import { toast } from 'react-toastify';

const CrewRunner = () => {
  const {
    inputsSchema,
    isLoadingInputs,
    inputsError,
    refetchInputs,
    kickoffCrewAsync,
    isKickingOff,
    kickoffError,
  } = useCrewExecution();

  const { startExecution, executionStatus, addMessage } = useCrewContext();

  const [formData, setFormData] = useState({});
  const [validationErrors, setValidationErrors] = useState({});
  const [expandedOptional, setExpandedOptional] = useState(false);

  // Initialize form data when inputs schema is loaded
  useEffect(() => {
    if (inputsSchema) {
      const initialData = {};
      const fields = Array.isArray(inputsSchema?.inputs) 
        ? inputsSchema.inputs 
        : Array.isArray(inputsSchema)
          ? inputsSchema
          : Object.keys(inputsSchema);
      
      fields.forEach((key) => {
        initialData[key] = '';
      });
      setFormData(initialData);
    }
  }, [inputsSchema]);

  const handleInputChange = (key, value) => {
    setFormData((prev) => ({
      ...prev,
      [key]: value,
    }));

    if (validationErrors[key]) {
      setValidationErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[key];
        return newErrors;
      });
    }
  };

  const validateForm = () => {
    const errors = {};

    if (inputsSchema) {
      const fields = Array.isArray(inputsSchema?.inputs) 
        ? inputsSchema.inputs 
        : Array.isArray(inputsSchema)
          ? inputsSchema
          : Object.keys(inputsSchema);

      fields.forEach((key) => {
        const value = formData[key];
        const schema = typeof inputsSchema === 'object' && !Array.isArray(inputsSchema) 
          ? inputsSchema[key] 
          : {};

        const isRequired = schema?.required || key === 'user_query';

        if (isRequired && !value) {
          errors[key] = 'This field is required';
        }

        if (value && schema?.minLength && value.length < schema.minLength) {
          errors[key] = `Minimum length is ${schema.minLength}`;
        }

        if (value && schema?.maxLength && value.length > schema.maxLength) {
          errors[key] = `Maximum length is ${schema.maxLength}`;
        }
      });
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleRunCrew = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error('Please fix validation errors');
      return;
    }

    try {
      const filteredInputs = Object.entries(formData).reduce((acc, [key, value]) => {
        if (key === 'user_query') {
          acc[key] = value;
        } else if (value && value.trim() !== '') {
          acc[key] = value;
        }
        return acc;
      }, {});

      addMessage({
        type: 'user',
        content: `Running crew with inputs: ${JSON.stringify(filteredInputs, null, 2)}`,
      });

      const result = await kickoffCrewAsync({
        inputs: filteredInputs,
        taskWebhookUrl: config.crewAI.taskWebhookUrl,
        crewWebhookUrl: config.crewAI.crewWebhookUrl,
      });

      console.log('🎯 Kickoff response:', JSON.stringify(result, null, 2));

      if (result && result.kickoff_id) {
        startExecution(result.kickoff_id);
        toast.success('Crew execution started!');
      } else {
        toast.error('Failed to start crew execution');
      }
    } catch (error) {
      console.error('Error running crew:', error);
      toast.error(error.message || 'Failed to start crew');
      addMessage({
        type: 'error',
        content: `Error: ${error.message}`,
      });
    }
  };

  if (isLoadingInputs) {
    return (
      <Card>
        <CardContent sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 8 }}>
          <Box sx={{ textAlign: 'center' }}>
            <CircularProgress />
            <Typography sx={{ mt: 2 }} color="text.secondary">Loading crew inputs...</Typography>
          </Box>
        </CardContent>
      </Card>
    );
  }

  if (inputsError) {
    return (
      <Card>
        <CardContent>
          <Alert 
            severity="error" 
            action={
              <Button size="small" onClick={() => refetchInputs()} startIcon={<Refresh />}>
                Retry
              </Button>
            }
          >
            Failed to load crew inputs
          </Alert>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card sx={{ overflow: 'visible' }}>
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
              background: 'linear-gradient(135deg, #FF6B35 0%, #E55A2B 100%)',
              boxShadow: '0 4px 12px rgba(255, 107, 53, 0.3)',
            }}
          >
            <Storage sx={{ color: 'white', fontSize: 28 }} />
          </Box>
        }
        title={
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            Crew Runner
          </Typography>
        }
        subheader={
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
            Configure and execute the Bellcorp POC crew
          </Typography>
        }
        action={
          <Chip 
            label="POC" 
            sx={{
              bgcolor: 'primary.main',
              color: 'white',
              fontWeight: 700,
              boxShadow: '0 2px 8px rgba(16, 185, 129, 0.3)',
            }}
          />
        }
      />
      
      <CardContent>
        <Box component="form" onSubmit={handleRunCrew} noValidate>
          {inputsSchema && (() => {
            const fields = Array.isArray(inputsSchema?.inputs) 
              ? inputsSchema.inputs 
              : Array.isArray(inputsSchema)
                ? inputsSchema
                : Object.keys(inputsSchema);

            const requiredFields = fields.filter(key => key === 'user_query');
            const optionalFields = fields.filter(key => key !== 'user_query');

            const renderField = (key) => {
              const schema = typeof inputsSchema === 'object' && !Array.isArray(inputsSchema) 
                ? inputsSchema[key] 
                : {};
              
              const isRequired = schema?.required || key === 'user_query';
              const useTextarea = schema?.type === 'textarea' || 
                                 schema?.description?.includes('long') ||
                                 key === 'user_query';

              return (
                <TextField
                  key={key}
                  fullWidth
                  required={isRequired}
                  label={schema?.title || key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  placeholder={schema?.description || `Enter ${key.replace(/_/g, ' ')}`}
                  value={formData[key] || ''}
                  onChange={(e) => handleInputChange(key, e.target.value)}
                  error={!!validationErrors[key]}
                  helperText={validationErrors[key] || schema?.description}
                  multiline={useTextarea}
                  rows={useTextarea ? 4 : 1}
                  disabled={executionStatus === 'running'}
                  sx={{ mb: 2 }}
                />
              );
            };

            return (
              <Box>
                {/* Required Fields */}
                <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
                  Required Fields ({requiredFields.length})
                </Typography>
                <Box sx={{ mb: 2 }}>
                  {requiredFields.map(renderField)}
                </Box>

                {/* Optional Fields */}
                {optionalFields.length > 0 && (
                  <Accordion 
                    expanded={expandedOptional} 
                    onChange={() => setExpandedOptional(!expandedOptional)}
                    elevation={0}
                    sx={{ 
                      border: '2px solid',
                      borderColor: expandedOptional ? 'primary.main' : 'divider',
                      borderRadius: '12px !important',
                      '&:before': { display: 'none' },
                      transition: 'all 0.3s ease',
                      bgcolor: expandedOptional ? 'primary.light' : 'transparent',
                    }}
                  >
                    <AccordionSummary 
                      expandIcon={<ExpandMore sx={{ color: expandedOptional ? 'primary.main' : 'text.secondary' }} />}
                      sx={{
                        borderRadius: '12px',
                        '&:hover': {
                          bgcolor: 'grey.50',
                        },
                      }}
                    >
                      <Typography variant="subtitle2" sx={{ fontWeight: 700, color: expandedOptional ? 'primary.main' : 'text.primary' }}>
                        Optional Fields ({optionalFields.length})
                      </Typography>
                    </AccordionSummary>
                    <AccordionDetails sx={{ pt: 1 }}>
                      <Box>
                        {optionalFields.map(renderField)}
                      </Box>
                    </AccordionDetails>
                  </Accordion>
                )}
              </Box>
            );
          })()}

          {/* Status and Action */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 3, pt: 3, borderTop: '2px solid', borderColor: 'divider' }}>
            <Box>
              {executionStatus === 'running' && (
                <Chip 
                  icon={<CircularProgress size={16} sx={{ color: 'primary.main' }} />} 
                  label="Crew is running..." 
                  sx={{
                    bgcolor: 'primary.light',
                    color: 'primary.dark',
                    fontWeight: 600,
                    border: '2px solid',
                    borderColor: 'primary.main',
                  }}
                />
              )}
              {executionStatus === 'completed' && (
                <Chip 
                  label="✓ Completed" 
                  sx={{
                    bgcolor: 'secondary.light',
                    color: 'secondary.dark',
                    fontWeight: 600,
                    border: '2px solid',
                    borderColor: 'secondary.main',
                  }}
                />
              )}
              {executionStatus === 'failed' && (
                <Chip 
                  label="✗ Failed" 
                  sx={{
                    bgcolor: 'error.light',
                    color: 'error.dark',
                    fontWeight: 600,
                    border: '2px solid',
                    borderColor: 'error.main',
                  }}
                />
              )}
            </Box>

            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={isKickingOff || executionStatus === 'running'}
              startIcon={isKickingOff ? <CircularProgress size={20} sx={{ color: 'white' }} /> : <PlayArrow />}
              sx={{
                background: 'linear-gradient(135deg, #FF6B35 0%, #E55A2B 100%)',
                color: 'white',
                px: 4,
                py: 1.5,
                fontSize: '1rem',
                fontWeight: 700,
                boxShadow: '0 4px 14px rgba(255, 107, 53, 0.4)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #E55A2B 0%, #CC4D1F 100%)',
                  boxShadow: '0 6px 20px rgba(255, 107, 53, 0.5)',
                },
                '&:disabled': {
                  background: 'linear-gradient(135deg, #d1d5db 0%, #9ca3af 100%)',
                  boxShadow: 'none',
                },
              }}
            >
              {isKickingOff ? 'Starting...' : 'Run Crew'}
            </Button>
          </Box>

          {kickoffError && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {kickoffError.message}
            </Alert>
          )}
        </Box>
      </CardContent>
    </Card>
  );
};

export default CrewRunner;
