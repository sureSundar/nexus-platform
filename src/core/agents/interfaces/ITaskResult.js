/**
 * Task Result Interface - Standardized Task Output
 * Encapsulates all task execution results and artifacts
 */

export default class ITaskResult {
  constructor({
    taskId,
    success = false,
    message = '',
    artifacts = [],
    metrics = {},
    errors = [],
    warnings = [],
    recommendations = [],
    nextSteps = [],
    qualityScore = null,
    executionTime = null,
    resourcesUsed = {},
    metadata = {}
  }) {
    this.taskId = taskId;
    this.success = success;
    this.message = message;
    this.artifacts = artifacts;
    this.metrics = metrics;
    this.errors = errors;
    this.warnings = warnings;
    this.recommendations = recommendations;
    this.nextSteps = nextSteps;
    this.qualityScore = qualityScore;
    this.executionTime = executionTime;
    this.resourcesUsed = resourcesUsed;
    this.metadata = metadata;
    this.timestamp = new Date();
  }

  /**
   * Artifact types for standardized outputs
   */
  static ArtifactTypes = {
    // Documents
    REQUIREMENTS_DOCUMENT: 'REQUIREMENTS_DOCUMENT',
    ARCHITECTURE_DOCUMENT: 'ARCHITECTURE_DOCUMENT',
    API_SPECIFICATION: 'API_SPECIFICATION',
    TEST_PLAN: 'TEST_PLAN',
    USER_GUIDE: 'USER_GUIDE',
    
    // Code Artifacts
    SOURCE_CODE: 'SOURCE_CODE',
    TEST_CODE: 'TEST_CODE',
    CONFIGURATION: 'CONFIGURATION',
    SCRIPT: 'SCRIPT',
    
    // Data Artifacts
    DATASET: 'DATASET',
    REPORT: 'REPORT',
    ANALYSIS: 'ANALYSIS',
    METRICS: 'METRICS',
    
    // Visual Artifacts
    DIAGRAM: 'DIAGRAM',
    MOCKUP: 'MOCKUP',
    SCREENSHOT: 'SCREENSHOT',
    CHART: 'CHART'
  };

  /**
   * Add an artifact to the result
   * @param {Object} artifact - Artifact to add
   * @param {string} artifact.type - Type of artifact
   * @param {string} artifact.name - Artifact name
   * @param {any} artifact.content - Artifact content
   * @param {string} artifact.format - Content format (json, markdown, xml, etc.)
   * @param {Object} artifact.metadata - Additional metadata
   */
  addArtifact({ type, name, content, format = 'text', metadata = {} }) {
    this.artifacts.push({
      id: `artifact_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type,
      name,
      content,
      format,
      metadata,
      createdAt: new Date(),
      size: this.calculateSize(content)
    });
  }

  /**
   * Add a metric to the result
   * @param {string} name - Metric name
   * @param {any} value - Metric value
   * @param {string} unit - Metric unit (optional)
   */
  addMetric(name, value, unit = null) {
    this.metrics[name] = {
      value,
      unit,
      timestamp: new Date()
    };
  }

  /**
   * Add an error to the result
   * @param {Error|string} error - Error to add
   * @param {Object} context - Additional error context
   */
  addError(error, context = {}) {
    this.errors.push({
      message: error.message || error,
      stack: error.stack,
      context,
      timestamp: new Date()
    });
  }

  /**
   * Add a warning to the result
   * @param {string} message - Warning message
   * @param {Object} context - Additional warning context
   */
  addWarning(message, context = {}) {
    this.warnings.push({
      message,
      context,
      timestamp: new Date()
    });
  }

  /**
   * Add a recommendation to the result
   * @param {string} recommendation - Recommendation text
   * @param {string} priority - Priority level (HIGH, MEDIUM, LOW)
   * @param {string} category - Recommendation category
   */
  addRecommendation(recommendation, priority = 'MEDIUM', category = 'GENERAL') {
    this.recommendations.push({
      text: recommendation,
      priority,
      category,
      timestamp: new Date()
    });
  }

  /**
   * Add a next step to the result
   * @param {string} step - Next step description
   * @param {string} assignee - Suggested assignee (optional)
   * @param {Date} dueDate - Suggested due date (optional)
   */
  addNextStep(step, assignee = null, dueDate = null) {
    this.nextSteps.push({
      description: step,
      assignee,
      dueDate,
      timestamp: new Date()
    });
  }

  /**
   * Set quality score for the result
   * @param {number} score - Quality score (0-100)
   * @param {Object} breakdown - Detailed quality breakdown
   */
  setQualityScore(score, breakdown = {}) {
    this.qualityScore = {
      overall: Math.max(0, Math.min(100, score)),
      breakdown,
      timestamp: new Date()
    };
  }

  /**
   * Get artifact by type
   * @param {string} type - Artifact type
   * @returns {Array} Matching artifacts
   */
  getArtifactsByType(type) {
    return this.artifacts.filter(artifact => artifact.type === type);
  }

  /**
   * Get artifact by name
   * @param {string} name - Artifact name
   * @returns {Object|null} Matching artifact
   */
  getArtifactByName(name) {
    return this.artifacts.find(artifact => artifact.name === name) || null;
  }

  /**
   * Check if result has errors
   * @returns {boolean}
   */
  hasErrors() {
    return this.errors.length > 0;
  }

  /**
   * Check if result has warnings
   * @returns {boolean}
   */
  hasWarnings() {
    return this.warnings.length > 0;
  }

  /**
   * Get summary of the result
   * @returns {Object}
   */
  getSummary() {
    return {
      taskId: this.taskId,
      success: this.success,
      message: this.message,
      artifactCount: this.artifacts.length,
      errorCount: this.errors.length,
      warningCount: this.warnings.length,
      recommendationCount: this.recommendations.length,
      qualityScore: this.qualityScore?.overall || null,
      executionTime: this.executionTime,
      timestamp: this.timestamp
    };
  }

  /**
   * Calculate size of content
   * @param {any} content - Content to measure
   * @returns {number} Size in bytes
   */
  calculateSize(content) {
    if (typeof content === 'string') {
      return new Blob([content]).size;
    } else if (typeof content === 'object') {
      return new Blob([JSON.stringify(content)]).size;
    }
    return 0;
  }

  /**
   * Validate result structure
   * @returns {boolean}
   */
  isValid() {
    return !!(this.taskId && typeof this.success === 'boolean');
  }

  /**
   * Convert to JSON for serialization
   * @returns {Object}
   */
  toJSON() {
    return {
      taskId: this.taskId,
      success: this.success,
      message: this.message,
      artifacts: this.artifacts,
      metrics: this.metrics,
      errors: this.errors,
      warnings: this.warnings,
      recommendations: this.recommendations,
      nextSteps: this.nextSteps,
      qualityScore: this.qualityScore,
      executionTime: this.executionTime,
      resourcesUsed: this.resourcesUsed,
      metadata: this.metadata,
      timestamp: this.timestamp.toISOString()
    };
  }

  /**
   * Create from JSON
   * @param {Object} json - Serialized result data
   * @returns {ITaskResult}
   */
  static fromJSON(json) {
    return new ITaskResult({
      ...json,
      timestamp: new Date(json.timestamp)
    });
  }

  /**
   * Create a successful result
   * @param {string} taskId - Task ID
   * @param {string} message - Success message
   * @param {Object} options - Additional options
   * @returns {ITaskResult}
   */
  static success(taskId, message = 'Task completed successfully', options = {}) {
    return new ITaskResult({
      taskId,
      success: true,
      message,
      ...options
    });
  }

  /**
   * Create a failed result
   * @param {string} taskId - Task ID
   * @param {string} message - Failure message
   * @param {Array} errors - Error details
   * @param {Object} options - Additional options
   * @returns {ITaskResult}
   */
  static failure(taskId, message = 'Task failed', errors = [], options = {}) {
    return new ITaskResult({
      taskId,
      success: false,
      message,
      errors,
      ...options
    });
  }
}