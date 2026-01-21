// Custom hook for managing crew execution lifecycle
import { useMutation } from '@tanstack/react-query';
import { apiService } from '../services/api';
import type { KickoffResponse } from '../types';

/**
 * Hook to manage crew execution
 * Simplified - no input schema fetching, just kickoff and status
 */
export const useExecution = () => {
  // Kickoff crew mutation
  const kickoffMutation = useMutation({
    mutationFn: ({ 
      inputs, 
      taskWebhookUrl, 
      crewWebhookUrl 
    }: { 
      inputs: { anime_or_manga_query: string }; 
      taskWebhookUrl?: string | null; 
      crewWebhookUrl?: string | null;
    }) => apiService.kickoffCrew(inputs, taskWebhookUrl, crewWebhookUrl),
    onSuccess: (data: KickoffResponse) => {
      console.log('Crew kickoff successful:', data);
    },
    onError: (error: Error) => {
      console.error('Crew kickoff failed:', error);
    },
  });

  // Get status mutation (for one-time status check)
  const statusMutation = useMutation({
    mutationFn: (kickoffId: string) => apiService.getKickoffStatus(kickoffId),
  });

  // Resume crew mutation
  const resumeMutation = useMutation({
    mutationFn: ({ kickoffId, inputs }: { kickoffId: string; inputs: { anime_or_manga_query: string } }) =>
      apiService.resumeCrew(kickoffId, inputs),
  });

  return {
    // Kickoff
    kickoffCrew: kickoffMutation.mutate,
    kickoffCrewAsync: kickoffMutation.mutateAsync,
    isKickingOff: kickoffMutation.isPending,
    kickoffError: kickoffMutation.error,
    kickoffData: kickoffMutation.data,

    // Status
    checkStatus: statusMutation.mutate,
    checkStatusAsync: statusMutation.mutateAsync,
    isCheckingStatus: statusMutation.isPending,
    statusError: statusMutation.error,
    statusData: statusMutation.data,

    // Resume
    resumeCrew: resumeMutation.mutate,
    resumeCrewAsync: resumeMutation.mutateAsync,
    isResuming: resumeMutation.isPending,
    resumeError: resumeMutation.error,
    resumeData: resumeMutation.data,
  };
};
