// Custom hook for polling crew execution status
import { useEffect, useRef } from 'react';
import { apiService } from '../services/api';
import type { StatusResponse } from '../types';

/**
 * Hook to poll crew execution status
 * @param kickoffId - The kickoff ID to poll
 * @param isRunning - Whether the crew is currently running
 * @param onStatusUpdate - Callback when status is updated
 * @param pollInterval - Polling interval in ms (default: 5000)
 */
export const useStatusPolling = (
  kickoffId: string | null,
  isRunning: boolean,
  onStatusUpdate: (status: StatusResponse) => void,
  pollInterval: number = 5000
): void => {
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const retryCountRef = useRef<number>(0);

  useEffect(() => {
    // Only poll if we have a kickoff ID and the crew is running
    if (!kickoffId || !isRunning) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      retryCountRef.current = 0;
      return;
    }

    console.log('🚀 Starting status polling with 5 second initial delay...');

    const pollStatus = async () => {
      try {
        const status = await apiService.getKickoffStatus(kickoffId);
        retryCountRef.current = 0;
        
        onStatusUpdate(status);

        const state = status.state || status.status || '';
        
        // ONLY stop if SUCCESS or FAILED
        if (state === 'SUCCESS' || state === 'FAILED') {
          console.log(`⏹️ Stopping polling. Final state: ${state}`);
          if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
          }
        }
      } catch (error) {
        retryCountRef.current++;
        
        const apiError = error as { status?: number };
        if (apiError.status === 404 && retryCountRef.current <= 10) {
          console.warn(`⚠️ 404 (attempt ${retryCountRef.current}), retrying...`);
          return;
        }
        
        if (retryCountRef.current > 10) {
          console.error('❌ Too many retries, stopping.');
          if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
          }
        }
      }
    };

    // Wait 5 seconds before first poll to let the backend register the execution
    const initialTimeout = setTimeout(() => {
      console.log('⏰ Initial delay complete, starting polling...');
      pollStatus(); // First poll
      
      // Set up polling interval
      intervalRef.current = setInterval(pollStatus, pollInterval);
    }, 5000);

    // Cleanup on unmount or when dependencies change
    return () => {
      clearTimeout(initialTimeout);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      retryCountRef.current = 0;
    };
  }, [kickoffId, isRunning, pollInterval, onStatusUpdate]);
};
