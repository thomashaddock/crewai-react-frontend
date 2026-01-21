// API Service Layer - EXACT same formatting as original crewai-api.js
import { config } from '../utils/config';
import type { KickoffResponse, StatusResponse, APIErrorData } from '../types';

const BASE_URL = config.crewAI.baseUrl;
const BEARER_TOKEN = config.crewAI.bearerToken;

// Custom error class for API errors
export class APIError extends Error {
  status: number;
  data: APIErrorData;

  constructor(message: string, status: number, data: APIErrorData) {
    super(message);
    this.name = 'APIError';
    this.status = status;
    this.data = data;
  }
}

// Helper function to handle API responses
const handleResponse = async <T>(response: Response): Promise<T> => {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({})) as APIErrorData;
    const url = response.url;
    
    switch (response.status) {
      case 400:
        throw new APIError(
          `Bad Request - Invalid input provided\nURL: ${url}`,
          400,
          errorData
        );
      case 401:
        throw new APIError(
          `Unauthorized - Check your bearer token\nURL: ${url}`,
          401,
          errorData
        );
      case 404:
        throw new APIError(
          `Not Found - Endpoint not found\nURL: ${url}\nCheck your BASE_URL configuration`,
          404,
          errorData
        );
      case 422:
        throw new APIError(
          `Validation Error - ${JSON.stringify(errorData)}\nURL: ${url}`,
          422,
          errorData
        );
      case 500:
        throw new APIError(
          `Server Error - ${errorData.message || 'Unknown error'}\nURL: ${url}`,
          500,
          errorData
        );
      default:
        throw new APIError(
          `API Error: ${response.status}\nURL: ${url}`,
          response.status,
          errorData
        );
    }
  }

  return response.json() as Promise<T>;
};

// API Service methods
export const apiService = {
  /**
   * Health check to verify API connectivity
   */
  async healthCheck(): Promise<boolean> {
    try {
      const response = await fetch(`${BASE_URL}/health`, {
        headers: {
          'Authorization': `Bearer ${BEARER_TOKEN}`,
        },
      });
      return response.ok;
    } catch (error) {
      console.error('Health check failed:', error);
      return false;
    }
  },

  /**
   * Start crew execution (kickoff)
   * POST /kickoff
   * @param inputs - The input data for the crew
   * @param taskWebhookUrl - Optional webhook URL for task updates
   * @param crewWebhookUrl - Optional webhook URL for crew updates
   */
  async kickoffCrew(
    inputs: { anime_or_manga_query: string },
    taskWebhookUrl: string | null = null,
    crewWebhookUrl: string | null = null
  ): Promise<KickoffResponse> {
    const payload: {
      inputs: { anime_or_manga_query: string };
      taskWebhookUrl?: string;
      crewWebhookUrl?: string;
    } = {
      inputs: inputs,
    };

    // Add webhook URLs if provided
    if (taskWebhookUrl) {
      payload.taskWebhookUrl = taskWebhookUrl;
    }
    if (crewWebhookUrl) {
      payload.crewWebhookUrl = crewWebhookUrl;
    }

    const response = await fetch(`${BASE_URL}/kickoff`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${BEARER_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    return handleResponse<KickoffResponse>(response);
  },

  /**
   * Get execution status - tries multiple endpoint patterns
   * Attempts various CrewAI endpoint formats
   */
  async getKickoffStatus(kickoffId: string): Promise<StatusResponse> {
    // Try different endpoint patterns that CrewAI might use
    const endpoints = [
      `${BASE_URL}/${kickoffId}/status`,              // Pattern 1: /{id}/status
      `${BASE_URL}/kickoffs/${kickoffId}/status`,     // Pattern 2: /kickoffs/{id}/status
      `${BASE_URL}/executions/${kickoffId}/status`,   // Pattern 3: /executions/{id}/status
      `${BASE_URL}/status/${kickoffId}`,              // Pattern 4: /status/{id}
    ];

    let lastError: Error | null = null;

    for (const url of endpoints) {
      try {
        console.log(`🔍 Trying status endpoint: ${url}`);
        
        const response = await fetch(url, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${BEARER_TOKEN}`,
            'Content-Type': 'application/json',
          },
        });

        // If we get a 200, we found the right endpoint!
        if (response.ok) {
          const result = await response.json() as StatusResponse;
          console.log(`✅ Found working endpoint: ${url}`);
          console.log('📦 Status response:', JSON.stringify(result, null, 2));
          return result;
        }

        // If 404, try next pattern
        if (response.status === 404) {
          console.log(`❌ 404 at ${url}, trying next pattern...`);
          continue;
        }

        // For other errors, still try to parse and continue
        const errorData = await response.json().catch(() => ({})) as APIErrorData;
        console.log(`⚠️ ${response.status} at ${url}:`, errorData);
        lastError = new APIError(
          `Status check failed at ${url}`,
          response.status,
          errorData
        );

      } catch (error) {
        console.log(`❌ Error at ${url}:`, (error as Error).message);
        lastError = error as Error;
      }
    }

    // If we tried all patterns and none worked, throw the last error
    console.error('❌ All status endpoint patterns failed');
    throw lastError || new APIError(
      'Status endpoint not found - tried all known patterns',
      404,
      { kickoffId, endpoints }
    );
  },

  /**
   * Resume crew execution if needed
   * POST /resume
   */
  async resumeCrew(kickoffId: string, inputs: { anime_or_manga_query: string }): Promise<KickoffResponse> {
    const response = await fetch(`${BASE_URL}/resume`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${BEARER_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        kickoff_id: kickoffId,
        inputs: inputs,
      }),
    });

    return handleResponse<KickoffResponse>(response);
  },
};
