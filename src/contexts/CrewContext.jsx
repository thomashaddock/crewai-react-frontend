// Global context for crew execution state
import React, { createContext, useContext, useState, useCallback } from 'react';
import { useStatusPolling } from '../hooks/useStatusPolling';

const CrewContext = createContext(null);

export const useCrewContext = () => {
  const context = useContext(CrewContext);
  if (!context) {
    throw new Error('useCrewContext must be used within CrewContextProvider');
  }
  return context;
};

export const CrewContextProvider = ({ children }) => {
  // Chat messages
  const [messages, setMessages] = useState([]);

  // Crew execution state
  const [currentKickoffId, setCurrentKickoffId] = useState(null);
  const [executionStatus, setExecutionStatus] = useState('idle'); // idle, running, completed, failed
  const [executionResult, setExecutionResult] = useState(null);
  const [executionError, setExecutionError] = useState(null);
  const [executionLogs, setExecutionLogs] = useState([]);
  const [lastStep, setLastStep] = useState(null); // Track the current step
  const [executionStartTime, setExecutionStartTime] = useState(null); // Track start time for timer

  // Add message to chat
  const addMessage = useCallback((message) => {
    setMessages((prev) => [
      ...prev,
      {
        id: Date.now(),
        timestamp: new Date().toISOString(),
        ...message,
      },
    ]);
  }, []);

  // Clear messages
  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  // Start new execution
  const startExecution = useCallback((kickoffId) => {
    setCurrentKickoffId(kickoffId);
    setExecutionStatus('running');
    setExecutionResult(null);
    setExecutionError(null);
    setExecutionLogs([]);
    setExecutionStartTime(Date.now()); // Set start time for timer

    // Add system message
    addMessage({
      type: 'system',
      content: 'Crew execution started...',
    });
  }, [addMessage]);

  // Handle status update from polling
  const handleStatusUpdate = useCallback((status) => {
    console.log('📥 Raw status:', status);

    const state = status.state || status.status || '';
    console.log('🔹 State:', state);

    // Check if SUCCESS (that's what the API returns!)
    if (state === 'SUCCESS') {
      console.log('✅ SUCCESS!');
      setExecutionStatus('completed');
      const result = status.result || status.result_json || status;
      setExecutionResult(result);
      
      addMessage({
        type: 'success',
        content: '✅ Crew execution completed successfully!',
        result: result,
      });
      return;
    }

    // Check if FAILED
    if (state === 'FAILED') {
      console.log('❌ FAILED!');
      setExecutionStatus('failed');
      const errorMsg = status.error || 'Execution failed';
      setExecutionError(errorMsg);
      
      addMessage({
        type: 'error',
        content: `❌ Execution failed: ${errorMsg}`,
      });
      return;
    }

    // Otherwise - still running, just update status
    console.log('🔄 Still running...');
    setExecutionStatus('running');
  }, [addMessage]);

  // Use polling hook
  useStatusPolling(
    currentKickoffId,
    executionStatus === 'running',
    handleStatusUpdate
  );

  // Reset execution
  const resetExecution = useCallback(() => {
    setCurrentKickoffId(null);
    setExecutionStatus('idle');
    setExecutionResult(null);
    setExecutionError(null);
    setExecutionLogs([]);
    setLastStep(null);
    setExecutionStartTime(null);
  }, []);

  const value = {
    // Messages
    messages,
    addMessage,
    clearMessages,

    // Execution state
    currentKickoffId,
    executionStatus,
    executionResult,
    executionError,
    executionLogs,
    lastStep,
    executionStartTime,

    // Actions
    startExecution,
    resetExecution,
  };

  return <CrewContext.Provider value={value}>{children}</CrewContext.Provider>;
};

