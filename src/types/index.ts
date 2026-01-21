// API Response Types
export interface KickoffResponse {
  kickoff_id: string;
  status?: string;
  message?: string;
}

export interface StatusResponse {
  state: 'PENDING' | 'RUNNING' | 'SUCCESS' | 'FAILED';
  status?: string;
  result?: string | Record<string, unknown>;
  result_json?: Record<string, unknown>;
  error?: string;
}

export interface KickoffPayload {
  inputs: {
    anime_or_manga_query: string;
  };
  taskWebhookUrl?: string | null;
  crewWebhookUrl?: string | null;
}

// Execution State Types
export type ExecutionStatus = 'idle' | 'running' | 'completed' | 'failed';

export interface ExecutionState {
  currentKickoffId: string | null;
  executionStatus: ExecutionStatus;
  executionResult: string | Record<string, unknown> | null;
  executionError: string | null;
  executionStartTime: number | null;
}

// App Context Types
export interface AppContextValue extends ExecutionState {
  startExecution: (kickoffId: string) => void;
  resetExecution: () => void;
  setExecutionStatus: (status: ExecutionStatus) => void;
  setExecutionResult: (result: string | Record<string, unknown> | null) => void;
  setExecutionError: (error: string | null) => void;
}

// Component Props Types
export interface QueryInputProps {
  onSubmit: (query: string) => void;
  isLoading: boolean;
  disabled?: boolean;
}

export interface ResultsViewProps {
  status: ExecutionStatus;
  result: string | Record<string, unknown> | null;
  error: string | null;
  startTime: number | null;
}

// API Error Type
export interface APIErrorData {
  message?: string;
  detail?: string;
  [key: string]: unknown;
}
