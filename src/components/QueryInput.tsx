// QueryInput - Mobile-optimized input with hardcoded "User Query" field
import React, { useState } from 'react';
import { Box, TextField, Button, Typography, CircularProgress } from '@mui/material';
import { Send } from '@mui/icons-material';

interface QueryInputProps {
  onSubmit: (query: string) => void;
  isLoading: boolean;
  disabled?: boolean;
}

const QueryInput: React.FC<QueryInputProps> = ({ onSubmit, isLoading, disabled = false }) => {
  const [query, setQuery] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim() && !isLoading && !disabled) {
      onSubmit(query.trim());
    }
  };

  const isDisabled = isLoading || disabled || !query.trim();

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      sx={{
        p: 2,
        bgcolor: 'background.paper',
        borderRadius: 3,
        border: '1px solid',
        borderColor: 'rgba(51, 65, 85, 0.5)',
      }}
    >
      {/* Label */}
      <Typography
        variant="h4"
        sx={{
          mb: 1,
          color: 'text.primary',
          fontWeight: 600,
        }}
      >
        User Query
      </Typography>

      {/* Hint text */}
      <Typography
        variant="body2"
        sx={{
          mb: 2,
          color: 'text.secondary',
        }}
      >
        Research an anime of your choice
      </Typography>

      {/* Input field */}
      <TextField
        fullWidth
        multiline
        rows={3}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="e.g., Tell me about Attack on Titan"
        disabled={isLoading || disabled}
        sx={{
          mb: 2,
          '& .MuiOutlinedInput-root': {
            fontSize: '1rem',
            lineHeight: 1.5,
          },
        }}
      />

      {/* Submit button - large touch target */}
      <Button
        type="submit"
        variant="contained"
        fullWidth
        disabled={isDisabled}
        startIcon={
          isLoading ? (
            <CircularProgress size={20} sx={{ color: 'white' }} />
          ) : (
            <Send />
          )
        }
        sx={{
          py: 1.5,
          fontSize: '1.1rem',
          fontWeight: 600,
          minHeight: 56, // Touch-friendly height
          background: isDisabled
            ? 'linear-gradient(135deg, #475569 0%, #334155 100%)'
            : 'linear-gradient(135deg, #0D9488 0%, #0F766E 100%)',
          '&:hover': {
            background: isDisabled
              ? 'linear-gradient(135deg, #475569 0%, #334155 100%)'
              : 'linear-gradient(135deg, #0F766E 0%, #115E59 100%)',
          },
          '&:disabled': {
            color: 'rgba(255,255,255,0.5)',
          },
        }}
      >
        {isLoading ? 'Processing...' : 'Run Query'}
      </Button>
    </Box>
  );
};

export default QueryInput;
