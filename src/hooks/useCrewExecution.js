// Custom hook for managing crew execution lifecycle
import { useMutation, useQuery } from '@tanstack/react-query';
import { crewAIService } from '../services/crewai-api';

/**
 * Hook to manage crew execution
 */
export const useCrewExecution = () => {
  // Fetch crew inputs schema
  const {
    data: inputsSchema,
    isLoading: isLoadingInputs,
    error: inputsError,
    refetch: refetchInputs,
  } = useQuery({
    queryKey: ['crewInputs'],
    queryFn: () => crewAIService.getInputs(),
    retry: 1,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Kickoff crew mutation
  const kickoffMutation = useMutation({
    mutationFn: ({ inputs, taskWebhookUrl, crewWebhookUrl }) => 
      crewAIService.kickoffCrew(inputs, taskWebhookUrl, crewWebhookUrl),
    onSuccess: (data) => {
      console.log('Crew kickoff successful:', data);
    },
    onError: (error) => {
      console.error('Crew kickoff failed:', error);
    },
  });

  // Get status mutation (for one-time status check)
  const statusMutation = useMutation({
    mutationFn: (kickoffId) => crewAIService.getKickoffStatus(kickoffId),
  });

  // Resume crew mutation
  const resumeMutation = useMutation({
    mutationFn: ({ kickoffId, inputs }) =>
      crewAIService.resumeCrew(kickoffId, inputs),
  });

  return {
    // Inputs schema
    inputsSchema,
    isLoadingInputs,
    inputsError,
    refetchInputs,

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

