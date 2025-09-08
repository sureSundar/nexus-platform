# Feature Flags Configuration for NEXUS Platform Backend
# Environment-based feature toggling

import os
from typing import Dict, Any, List

# Environment detection
ENVIRONMENT = os.getenv('ENVIRONMENT', 'development')
IS_DEVELOPMENT = ENVIRONMENT == 'development'
IS_PRODUCTION = ENVIRONMENT == 'production'
IS_STAGING = ENVIRONMENT == 'staging'
IS_TEST = ENVIRONMENT == 'test'

class FeatureFlags:
    """Feature flags configuration for NEXUS Platform"""
    
    # Authentication Features
    EMAIL_VERIFICATION = {
        'enabled': IS_PRODUCTION or os.getenv('ENABLE_EMAIL_VERIFICATION', 'false').lower() == 'true',
        'description': 'Email verification required for registration',
        'environments': ['production', 'staging']
    }
    
    # Development Features
    DEBUG_LOGGING = {
        'enabled': IS_DEVELOPMENT or os.getenv('DEBUG_LOGGING', 'false').lower() == 'true',
        'description': 'Detailed logging and debugging information',
        'environments': ['development']
    }
    
    # Security Features
    TWO_FACTOR_AUTH = {
        'enabled': IS_PRODUCTION or os.getenv('ENABLE_2FA', 'false').lower() == 'true',
        'description': 'Two-factor authentication support',
        'environments': ['production', 'staging']
    }
    
    ACCOUNT_LOCKOUT = {
        'enabled': IS_PRODUCTION or IS_STAGING,
        'description': 'Account lockout after failed login attempts',
        'environments': ['production', 'staging']
    }
    
    # API Features
    RATE_LIMITING = {
        'enabled': IS_PRODUCTION or IS_STAGING,
        'description': 'API rate limiting and throttling',
        'environments': ['production', 'staging']
    }
    
    CORS_STRICT = {
        'enabled': IS_PRODUCTION,
        'description': 'Strict CORS policy for production',
        'environments': ['production']
    }
    
    # Monitoring Features
    PERFORMANCE_MONITORING = {
        'enabled': IS_PRODUCTION or IS_STAGING,
        'description': 'Performance monitoring and metrics',
        'environments': ['production', 'staging']
    }

def is_feature_enabled(feature_name: str) -> bool:
    """Check if a feature is enabled"""
    feature = getattr(FeatureFlags, feature_name, None)
    if feature and isinstance(feature, dict):
        return feature.get('enabled', False)
    return False

def get_enabled_features() -> List[str]:
    """Get list of enabled features"""
    enabled = []
    for attr_name in dir(FeatureFlags):
        if not attr_name.startswith('_'):
            feature = getattr(FeatureFlags, attr_name)
            if isinstance(feature, dict) and feature.get('enabled', False):
                enabled.append(attr_name)
    return enabled

def get_environment_info() -> Dict[str, Any]:
    """Get environment and feature information"""
    return {
        'environment': ENVIRONMENT,
        'is_development': IS_DEVELOPMENT,
        'is_production': IS_PRODUCTION,
        'is_staging': IS_STAGING,
        'is_test': IS_TEST,
        'enabled_features': get_enabled_features()
    }

# Development logging
if IS_DEVELOPMENT:
    print("🚩 NEXUS Backend Feature Flags:")
    print(f"   Environment: {ENVIRONMENT}")
    print(f"   Enabled Features: {get_enabled_features()}")
