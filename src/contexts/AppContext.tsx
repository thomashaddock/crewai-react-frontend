// Simplified App Context for execution state
import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { useStatusPolling } from '../hooks/useStatusPolling';
import type { ExecutionStatus, AppContextValue, StatusResponse } from '../types';

const AppContext = createContext<AppContextValue | null>(null);

export const useAppContext = (): AppContextValue => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within AppContextProvider');
  }
  return context;
};

interface AppContextProviderProps {
  children: ReactNode;
}

export const AppContextProvider: React.FC<AppContextProviderProps> = ({ children }) => {
  // Execution state
  const [currentKickoffId, setCurrentKickoffId] = useState<string | null>(null);
  const [executionStatus, setExecutionStatus] = useState<ExecutionStatus>('idle');
  const [executionResult, setExecutionResult] = useState<string | Record<string, unknown> | null>(null);
  const [executionError, setExecutionError] = useState<string | null>(null);
  const [executionStartTime, setExecutionStartTime] = useState<number | null>(null);

  // Start new execution
  const startExecution = useCallback((kickoffId: string) => {
    setCurrentKickoffId(kickoffId);
    setExecutionStatus('running');
    setExecutionResult(null);
    setExecutionError(null);
    setExecutionStartTime(Date.now());
  }, []);

  // Handle status update from polling
  const handleStatusUpdate = useCallback((status: StatusResponse) => {
    console.log('📥 Raw status:', status);

    const state = status.state || status.status || '';
    console.log('🔹 State:', state);

    // Check if SUCCESS
    if (state === 'SUCCESS') {
      console.log('✅ SUCCESS!');
      setExecutionStatus('completed');
      const result = status.result || status.result_json || status;
      setExecutionResult(result as string | Record<string, unknown>);
      return;
    }

    // Check if FAILED
    if (state === 'FAILED') {
      console.log('❌ FAILED!');
      setExecutionStatus('failed');
      const errorMsg = status.error || 'Execution failed';
      setExecutionError(errorMsg);
      return;
    }

    // Otherwise - still running
    console.log('🔄 Still running...');
    setExecutionStatus('running');
  }, []);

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
    setExecutionStartTime(null);
  }, []);

  const value: AppContextValue = {
    currentKickoffId,
    executionStatus,
    executionResult,
    executionError,
    executionStartTime,
    startExecution,
    resetExecution,
    setExecutionStatus,
    setExecutionResult,
    setExecutionError,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};
