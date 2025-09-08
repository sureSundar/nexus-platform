/**
 * Agent Event Types - Standardized Event Definitions
 * Provides type safety and documentation for all agent events
 */

/**
 * Core agent lifecycle events
 */
export const AGENT_EVENTS = {
  // Agent lifecycle
  AGENT_CREATED: 'agent:created',
  AGENT_INITIALIZED: 'agent:initialized',
  AGENT_STARTED: 'agent:started',
  AGENT_STOPPED: 'agent:stopped',
  AGENT_DESTROYED: 'agent:destroyed',
  AGENT_ERROR: 'agent:error',
  
  // Agent status changes
  AGENT_STATUS_CHANGED: 'agent:status_changed',
  AGENT_HEALTH_CHECK: 'agent:health_check',
  AGENT_CONFIG_UPDATED: 'agent:config_updated',
  
  // Agent communication
  AGENT_MESSAGE_SENT: 'agent:message_sent',
  AGENT_MESSAGE_RECEIVED: 'agent:message_received',
  AGENT_COMMUNICATION_ERROR: 'agent:communication_error'
};

/**
 * Task execution events
 */
export const TASK_EVENTS = {
  // Task lifecycle
  TASK_CREATED: 'task:created',
  TASK_ASSIGNED: 'task:assigned',
  TASK_STARTED: 'task:started',
  TASK_PROGRESS_UPDATED: 'task:progress_updated',
  TASK_COMPLETED: 'task:completed',
  TASK_FAILED: 'task:failed',
  TASK_CANCELLED: 'task:cancelled',
  TASK_TIMEOUT: 'task:timeout',
  
  // Task dependencies
  TASK_DEPENDENCY_MET: 'task:dependency_met',
  TASK_DEPENDENCY_FAILED: 'task:dependency_failed',
  TASK_BLOCKED: 'task:blocked',
  TASK_UNBLOCKED: 'task:unblocked'
};

/**
 * Collaboration events
 */
export const COLLABORATION_EVENTS = {
  // Team formation
  TEAM_CREATED: 'collaboration:team_created',
  TEAM_MEMBER_ADDED: 'collaboration:member_added',
  TEAM_MEMBER_REMOVED: 'collaboration:member_removed',
  TEAM_DISBANDED: 'collaboration:team_disbanded',
  
  // Collaboration activities
  COLLABORATION_STARTED: 'collaboration:started',
  COLLABORATION_COMPLETED: 'collaboration:completed',
  COLLABORATION_FAILED: 'collaboration:failed',
  
  // Knowledge sharing
  KNOWLEDGE_SHARED: 'collaboration:knowledge_shared',
  EXPERTISE_REQUESTED: 'collaboration:expertise_requested',
  EXPERTISE_PROVIDED: 'collaboration:expertise_provided'
};

/**
 * System events
 */
export const SYSTEM_EVENTS = {
  // System lifecycle
  SYSTEM_STARTUP: 'system:startup',
  SYSTEM_SHUTDOWN: 'system:shutdown',
  SYSTEM_ERROR: 'system:error',
  SYSTEM_HEALTH_CHECK: 'system:health_check',
  
  // Resource management
  RESOURCE_ALLOCATED: 'system:resource_allocated',
  RESOURCE_RELEASED: 'system:resource_released',
  RESOURCE_EXHAUSTED: 'system:resource_exhausted',
  
  // Performance monitoring
  PERFORMANCE_THRESHOLD_EXCEEDED: 'system:performance_threshold_exceeded',
  PERFORMANCE_DEGRADATION: 'system:performance_degradation',
  PERFORMANCE_IMPROVEMENT: 'system:performance_improvement'
};

/**
 * User interaction events
 */
export const USER_EVENTS = {
  // User actions
  USER_REQUEST: 'user:request',
  USER_FEEDBACK: 'user:feedback',
  USER_APPROVAL: 'user:approval',
  USER_REJECTION: 'user:rejection',
  
  // User notifications
  NOTIFICATION_SENT: 'user:notification_sent',
  NOTIFICATION_READ: 'user:notification_read',
  ALERT_RAISED: 'user:alert_raised',
  ALERT_ACKNOWLEDGED: 'user:alert_acknowledged'
};

/**
 * AI service events
 */
export const AI_EVENTS = {
  // AI processing
  AI_REQUEST_STARTED: 'ai:request_started',
  AI_REQUEST_COMPLETED: 'ai:request_completed',
  AI_REQUEST_FAILED: 'ai:request_failed',
  AI_FALLBACK_TRIGGERED: 'ai:fallback_triggered',
  
  // AI learning
  AI_MODEL_UPDATED: 'ai:model_updated',
  AI_LEARNING_ITERATION: 'ai:learning_iteration',
  AI_INSIGHT_GENERATED: 'ai:insight_generated'
};

/**
 * Quality and validation events
 */
export const QUALITY_EVENTS = {
  // Quality gates
  QUALITY_GATE_PASSED: 'quality:gate_passed',
  QUALITY_GATE_FAILED: 'quality:gate_failed',
  QUALITY_GATE_BYPASSED: 'quality:gate_bypassed',
  
  // Quality metrics
  QUALITY_SCORE_UPDATED: 'quality:score_updated',
  QUALITY_THRESHOLD_EXCEEDED: 'quality:threshold_exceeded',
  QUALITY_ISSUE_DETECTED: 'quality:issue_detected',
  QUALITY_ISSUE_RESOLVED: 'quality:issue_resolved'
};

/**
 * Workflow events
 */
export const WORKFLOW_EVENTS = {
  // Workflow execution
  WORKFLOW_STARTED: 'workflow:started',
  WORKFLOW_STEP_COMPLETED: 'workflow:step_completed',
  WORKFLOW_COMPLETED: 'workflow:completed',
  WORKFLOW_FAILED: 'workflow:failed',
  WORKFLOW_PAUSED: 'workflow:paused',
  WORKFLOW_RESUMED: 'workflow:resumed',
  
  // Workflow management
  WORKFLOW_CREATED: 'workflow:created',
  WORKFLOW_UPDATED: 'workflow:updated',
  WORKFLOW_DELETED: 'workflow:deleted'
};

/**
 * ETVX Gate events
 */
export const GATE_EVENTS = {
  GATE_STARTED: 'gate:started',
  GATE_COMPLETED: 'gate:completed',
  GATE_FAILED: 'gate:failed',
  GATE_CRITERIA_VERIFIED: 'gate:criteria_verified',
  GATE_DELIVERABLE_GENERATED: 'gate:deliverable_generated'
};

/**
 * Document elaboration events
 */
export const ELABORATION_EVENTS = {
  ELABORATION_STARTED: 'elaboration:started',
  ELABORATION_COMPLETED: 'elaboration:completed', 
  GATE_ELABORATED: 'gate:elaborated',
  DOCUMENT_GENERATED: 'document:generated',
  TRACEABILITY_UPDATED: 'traceability:updated'
};

/**
 * Event data structures
 */
export const EVENT_SCHEMAS = {
  AGENT_CREATED: {
    agentId: 'string',
    agentType: 'string',
    capabilities: 'array',
    config: 'object'
  },
  
  TASK_STARTED: {
    taskId: 'string',
    taskType: 'string',
    agentId: 'string',
    estimatedDuration: 'number',
    priority: 'string'
  },
  
  TASK_COMPLETED: {
    taskId: 'string',
    agentId: 'string',
    result: 'object',
    executionTime: 'number',
    qualityScore: 'number'
  },
  
  COLLABORATION_STARTED: {
    collaborationId: 'string',
    participants: 'array',
    goal: 'string',
    coordinator: 'string'
  },
  
  AI_REQUEST_COMPLETED: {
    requestId: 'string',
    provider: 'string',
    model: 'string',
    tokens: 'number',
    cost: 'number',
    latency: 'number'
  }
};

/**
 * Event priorities for processing order
 */
export const EVENT_PRIORITIES = {
  CRITICAL: 'CRITICAL',
  HIGH: 'HIGH',
  NORMAL: 'NORMAL',
  LOW: 'LOW'
};

/**
 * Event categories for filtering and routing
 */
export const EVENT_CATEGORIES = {
  LIFECYCLE: 'lifecycle',
  PERFORMANCE: 'performance',
  ERROR: 'error',
  NOTIFICATION: 'notification',
  METRIC: 'metric',
  SECURITY: 'security',
  AUDIT: 'audit'
};

/**
 * Utility functions for event handling
 */
export class EventUtils {
  /**
   * Create a standardized event object
   * @param {string} type - Event type
   * @param {Object} data - Event data
   * @param {Object} metadata - Additional metadata
   * @returns {Object} Formatted event
   */
  static createEvent(type, data = {}, metadata = {}) {
    return {
      id: this.generateEventId(),
      type,
      data,
      metadata: {
        timestamp: new Date(),
        source: metadata.source || 'unknown',
        category: metadata.category || 'general',
        priority: metadata.priority || EVENT_PRIORITIES.NORMAL,
        tags: metadata.tags || [],
        ...metadata
      }
    };
  }

  /**
   * Validate event against schema
   * @param {Object} event - Event to validate
   * @param {string} eventType - Event type for schema lookup
   * @returns {boolean} Validation result
   */
  static validateEvent(event, eventType) {
    const schema = EVENT_SCHEMAS[eventType];
    if (!schema) {
      return true; // No schema defined, assume valid
    }

    for (const [field, type] of Object.entries(schema)) {
      if (!(field in event.data)) {
        console.warn(`Missing required field: ${field} in event ${eventType}`);
        return false;
      }

      const actualType = Array.isArray(event.data[field]) ? 'array' : typeof event.data[field];
      if (actualType !== type) {
        console.warn(`Type mismatch for field ${field}: expected ${type}, got ${actualType}`);
        return false;
      }
    }

    return true;
  }

  /**
   * Extract event namespace from type
   * @param {string} eventType - Event type
   * @returns {string} Namespace
   */
  static getNamespace(eventType) {
    const parts = eventType.split(':');
    return parts.length > 1 ? parts[0] : 'default';
  }

  /**
   * Check if event matches pattern
   * @param {string} eventType - Event type
   * @param {string} pattern - Pattern to match
   * @returns {boolean} Match result
   */
  static matchesPattern(eventType, pattern) {
    if (pattern.includes('*')) {
      const regexPattern = pattern.replace(/\*/g, '.*');
      return new RegExp(`^${regexPattern}$`).test(eventType);
    }
    return eventType === pattern;
  }

  /**
   * Generate unique event ID
   * @returns {string} Event ID
   */
  static generateEventId() {
    return `evt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Create event filter for specific agent
   * @param {string} agentId - Agent ID to filter for
   * @returns {Function} Filter function
   */
  static createAgentFilter(agentId) {
    return (event) => {
      return event.data.agentId === agentId || 
             event.metadata.source === agentId;
    };
  }

  /**
   * Create event filter for specific category
   * @param {string} category - Category to filter for
   * @returns {Function} Filter function
   */
  static createCategoryFilter(category) {
    return (event) => {
      return event.metadata.category === category;
    };
  }

  /**
   * Create event filter for priority level
   * @param {string} minPriority - Minimum priority level
   * @returns {Function} Filter function
   */
  static createPriorityFilter(minPriority) {
    const priorities = ['LOW', 'NORMAL', 'HIGH', 'CRITICAL'];
    const minIndex = priorities.indexOf(minPriority);
    
    return (event) => {
      const eventIndex = priorities.indexOf(event.metadata.priority);
      return eventIndex >= minIndex;
    };
  }
}

/**
 * All event types combined for easy access
 */
export const ALL_EVENTS = {
  ...AGENT_EVENTS,
  ...TASK_EVENTS,
  ...COLLABORATION_EVENTS,
  ...SYSTEM_EVENTS,
  ...USER_EVENTS,
  ...AI_EVENTS,
  ...QUALITY_EVENTS,
  ...WORKFLOW_EVENTS
};

export default {
  AGENT_EVENTS,
  TASK_EVENTS,
  COLLABORATION_EVENTS,
  SYSTEM_EVENTS,
  USER_EVENTS,
  AI_EVENTS,
  QUALITY_EVENTS,
  WORKFLOW_EVENTS,
  EVENT_SCHEMAS,
  EVENT_PRIORITIES,
  EVENT_CATEGORIES,
  EventUtils,
  ALL_EVENTS
};