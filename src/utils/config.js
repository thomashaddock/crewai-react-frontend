// Environment configuration and validation

export const config = {
  crewAI: {
    baseUrl: import.meta.env.VITE_CREWAI_BASE_URL,
    bearerToken: import.meta.env.VITE_CREWAI_BEARER_TOKEN,
    taskWebhookUrl: import.meta.env.VITE_CREWAI_TASK_WEBHOOK_URL || null,
    crewWebhookUrl: import.meta.env.VITE_CREWAI_CREW_WEBHOOK_URL || null,
  },
};

// Validate required environment variables
export const validateConfig = () => {
  const missingVars = [];

  if (!config.crewAI.baseUrl) {
    missingVars.push('VITE_CREWAI_BASE_URL');
  }

  if (!config.crewAI.bearerToken) {
    missingVars.push('VITE_CREWAI_BEARER_TOKEN');
  }

  if (missingVars.length > 0) {
    console.warn(
      `Missing environment variables: ${missingVars.join(', ')}. Please create a .env file with these values.`
    );
  }

  return missingVars.length === 0;
};

