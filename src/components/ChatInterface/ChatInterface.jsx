// Chat Interface component with message history
import React, { useEffect, useRef, useState } from 'react';
import {
  Card,
  CardHeader,
  CardContent,
  Box,
  TextField,
  IconButton,
  Avatar,
  Paper,
  Typography,
} from '@mui/material';
import {
  Send,
  Person,
  SmartToy,
  Error,
  CheckCircle,
} from '@mui/icons-material';
import { useCrewContext } from '../../contexts/CrewContext';

const ChatInterface = () => {
  const { messages, addMessage, executionStatus } = useCrewContext();
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    
    if (!inputValue.trim()) return;

    addMessage({
      type: 'user',
      content: inputValue,
    });

    setInputValue('');
  };

  const getMessageIcon = (type) => {
    switch (type) {
      case 'user':
        return <Person />;
      case 'crew':
      case 'system':
        return <SmartToy />;
      case 'error':
        return <Error />;
      case 'success':
        return <CheckCircle />;
      default:
        return <SmartToy />;
    }
  };

  const renderMessage = (message) => {
    const isUser = message.type === 'user';
    const isError = message.type === 'error';
    const isSuccess = message.type === 'success';

    return (
      <Box
        key={message.id}
        sx={{
          display: 'flex',
          gap: 2,
          flexDirection: isUser ? 'row-reverse' : 'row',
          mb: 2,
        }}
      >
        {/* Avatar */}
        <Avatar
          sx={{
            width: 40,
            height: 40,
            background: isUser
              ? 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)'
              : isError
              ? 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)'
              : isSuccess
              ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
              : 'linear-gradient(135deg, #6b7280 0%, #4b5563 100%)',
            boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
          }}
        >
          {getMessageIcon(message.type)}
        </Avatar>

        {/* Message Content */}
        <Paper
          elevation={0}
          sx={{
            maxWidth: '75%',
            p: 2.5,
            background: isUser
              ? 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)'
              : isError
              ? 'linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)'
              : isSuccess
              ? 'linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)'
              : 'white',
            color: isUser ? 'white' : 'text.primary',
            border: '1px solid',
            borderColor: isUser
              ? 'transparent'
              : isError
              ? 'error.light'
              : isSuccess
              ? 'primary.light'
              : 'grey.200',
            boxShadow: isUser 
              ? '0 4px 12px rgba(59, 130, 246, 0.3)'
              : '0 2px 8px rgba(0,0,0,0.08)',
            borderRadius: isUser ? '20px 20px 4px 20px' : '20px 20px 20px 4px',
          }}
        >
          <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
            {message.content}
          </Typography>

          {/* Display result if available */}
          {message.result && (
            <Box sx={{ mt: 2, pt: 2, borderTop: '2px solid', borderColor: isUser ? 'rgba(255,255,255,0.2)' : 'divider' }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                <span>📊</span> Result
              </Typography>
              <Paper
                elevation={0}
                sx={{
                  background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
                  color: '#f1f5f9',
                  p: 2.5,
                  maxHeight: 300,
                  overflow: 'auto',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: 2,
                  '&::-webkit-scrollbar': {
                    width: '6px',
                  },
                  '&::-webkit-scrollbar-track': {
                    background: 'rgba(255,255,255,0.05)',
                  },
                  '&::-webkit-scrollbar-thumb': {
                    background: 'rgba(255,255,255,0.2)',
                    borderRadius: '3px',
                  },
                }}
              >
                <Typography
                  component="pre"
                  sx={{
                    margin: 0,
                    fontFamily: '"Fira Code", "Monaco", monospace',
                    fontSize: '0.813rem',
                    lineHeight: 1.6,
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                    color: '#94a3b8',
                  }}
                >
                  {typeof message.result === 'string' 
                    ? message.result 
                    : JSON.stringify(message.result, null, 2)}
                </Typography>
              </Paper>
            </Box>
          )}

          {/* Timestamp */}
          <Typography
            variant="caption"
            sx={{
              mt: 1,
              display: 'block',
              color: isUser ? 'rgba(255,255,255,0.7)' : 'text.secondary',
            }}
          >
            {new Date(message.timestamp).toLocaleTimeString()}
          </Typography>
        </Paper>
      </Box>
    );
  };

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
              background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
              boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)',
            }}
          >
            <SmartToy sx={{ color: 'white', fontSize: 28 }} />
          </Box>
        }
        title={
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            Chat Interface
          </Typography>
        }
        subheader={
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
            Interact with the CrewAI system
          </Typography>
        }
      />

      {/* Messages Container */}
      <CardContent
        sx={{
          flexGrow: 1,
          overflow: 'auto',
          bgcolor: 'grey.50',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {messages.length === 0 ? (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              textAlign: 'center',
              px: 3,
            }}
          >
            <Box
              sx={{
                width: 80,
                height: 80,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)',
                mb: 3,
              }}
            >
              <SmartToy sx={{ fontSize: 48, color: 'info.main' }} />
            </Box>
            <Typography variant="h5" sx={{ fontWeight: 700, color: 'text.secondary', mb: 1 }}>
              No messages yet
            </Typography>
            <Typography variant="body2" color="text.disabled">
              Run a crew to see execution results here
            </Typography>
          </Box>
        ) : (
          <>
            {messages.map(renderMessage)}
            <div ref={messagesEndRef} />
          </>
        )}
      </CardContent>

      {/* Input Area */}
      <Box
        component="form"
        onSubmit={handleSendMessage}
        sx={{
          p: 2.5,
          borderTop: '2px solid',
          borderColor: 'divider',
          bgcolor: 'grey.50',
          display: 'flex',
          gap: 1.5,
        }}
      >
        <TextField
          fullWidth
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Type a message..."
          disabled={executionStatus === 'running'}
          sx={{
            '& .MuiOutlinedInput-root': {
              bgcolor: 'white',
              '&:hover': {
                '& fieldset': {
                  borderColor: 'primary.main',
                },
              },
            },
          }}
        />
        <IconButton
          type="submit"
          disabled={!inputValue.trim() || executionStatus === 'running'}
          sx={{
            width: 48,
            height: 48,
            background: inputValue.trim() && executionStatus !== 'running'
              ? 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)'
              : 'linear-gradient(135deg, #d1d5db 0%, #9ca3af 100%)',
            color: 'white',
            boxShadow: inputValue.trim() && executionStatus !== 'running'
              ? '0 4px 12px rgba(59, 130, 246, 0.3)'
              : 'none',
            '&:hover': {
              background: inputValue.trim() && executionStatus !== 'running'
                ? 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)'
                : 'linear-gradient(135deg, #d1d5db 0%, #9ca3af 100%)',
              boxShadow: inputValue.trim() && executionStatus !== 'running'
                ? '0 6px 16px rgba(59, 130, 246, 0.4)'
                : 'none',
            },
          }}
        >
          <Send />
        </IconButton>
      </Box>
    </Card>
  );
};

export default ChatInterface;
