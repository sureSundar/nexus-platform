// Feature Flags Configuration
// Environment-based feature toggling for NEXUS Platform

const isDevelopment = process.env.NODE_ENV === 'development' || process.env.NODE_ENV === undefined;
const isProduction = process.env.NODE_ENV === 'production';
const isTest = process.env.NODE_ENV === 'test';

export const FEATURE_FLAGS = {
  // Authentication Features
  EMAIL_VERIFICATION: {
    enabled: isProduction,
    description: 'Email verification required for registration',
    environments: ['production']
  },

  // Development Features  
  TRACEABILITY_TOOLTIPS: {
    enabled: isDevelopment,
    description: 'Info tooltips showing traceability information',
    environments: ['development']
  },

  // Optional Features (can be toggled via env vars)
  TWO_FACTOR_AUTH: {
    enabled: process.env.REACT_APP_ENABLE_2FA === 'true' || isProduction,
    description: 'Two-factor authentication support',
    environments: ['production', 'staging']
  },

  DEBUG_LOGGING: {
    enabled: isDevelopment || process.env.REACT_APP_DEBUG === 'true',
    description: 'Detailed console logging and debugging',
    environments: ['development']
  },

  API_MOCKING: {
    enabled: process.env.REACT_APP_MOCK_API === 'true',
    description: 'Use mock API responses instead of real backend',
    environments: ['development', 'test']
  },

  PERFORMANCE_MONITORING: {
    enabled: isProduction,
    description: 'Performance monitoring and analytics',
    environments: ['production', 'staging']
  }
};

// Helper functions
export const isFeatureEnabled = (featureName) => {
  const feature = FEATURE_FLAGS[featureName];
  return feature ? feature.enabled : false;
};

export const getEnabledFeatures = () => {
  return Object.entries(FEATURE_FLAGS)
    .filter(([, config]) => config.enabled)
    .map(([name]) => name);
};

export const getEnvironmentInfo = () => {
  return {
    environment: process.env.NODE_ENV || 'development',
    isDevelopment,
    isProduction,
    isTest,
    enabledFeatures: getEnabledFeatures()
  };
};

// Development helper - log feature flags on startup
if (isDevelopment) {
  console.log('🚩 NEXUS Feature Flags:', {
    environment: process.env.NODE_ENV || 'development',
    enabledFeatures: getEnabledFeatures(),
    flags: FEATURE_FLAGS
  });
}
