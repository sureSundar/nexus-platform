/**
 * Task Interface - Unit of Work in Agent Web
 * Encapsulates all task-related data and requirements
 */

export default class ITask {
  constructor({
    id,
    type,
    description,
    requirements = {},
    priority = 'NORMAL',
    deadline = null,
    dependencies = [],
    assignedTo = null,
    createdBy,
    createdAt = new Date(),
    context = {},
    expectedOutputs = [],
    successCriteria = [],
    estimatedEffort = null
  }) {
    this.id = id;
    this.type = type;
    this.description = description;
    this.requirements = requirements;
    this.priority = priority;
    this.deadline = deadline;
    this.dependencies = dependencies;
    this.assignedTo = assignedTo;
    this.createdBy = createdBy;
    this.createdAt = createdAt;
    this.context = context;
    this.expectedOutputs = expectedOutputs;
    this.successCriteria = successCriteria;
    this.estimatedEffort = estimatedEffort;
    this.status = ITask.Status.PENDING;
    this.progress = 0;
    this.startedAt = null;
    this.completedAt = null;
    this.result = null;
    this.errors = [];
  }

  /**
   * Task types categorization
   */
  static TaskTypes = {
    // Analysis Tasks
    REQUIREMENTS_ANALYSIS: 'REQUIREMENTS_ANALYSIS',
    ARCHITECTURE_DESIGN: 'ARCHITECTURE_DESIGN',
    RISK_ASSESSMENT: 'RISK_ASSESSMENT',
    
    // Development Tasks
    CODE_GENERATION: 'CODE_GENERATION',
    CODE_REVIEW: 'CODE_REVIEW',
    REFACTORING: 'REFACTORING',
    
    // Testing Tasks
    TEST_PLANNING: 'TEST_PLANNING',
    TEST_EXECUTION: 'TEST_EXECUTION',
    PERFORMANCE_TESTING: 'PERFORMANCE_TESTING',
    
    // Documentation Tasks
    DOCUMENTATION: 'DOCUMENTATION',
    START_ELABORATION: 'START_ELABORATION',
    ELABORATE_GATE: 'ELABORATE_GATE',
    API_SPECIFICATION: 'API_SPECIFICATION',
    USER_GUIDE: 'USER_GUIDE',
    
    // Deployment Tasks
    BUILD: 'BUILD',
    DEPLOYMENT: 'DEPLOYMENT',
    MONITORING_SETUP: 'MONITORING_SETUP',
    
    // Management Tasks
    PROJECT_PLANNING: 'PROJECT_PLANNING',
    PROGRESS_TRACKING: 'PROGRESS_TRACKING',
    STAKEHOLDER_COMMUNICATION: 'STAKEHOLDER_COMMUNICATION'
  };

  /**
   * Task status enumeration
   */
  static Status = {
    PENDING: 'PENDING',
    ASSIGNED: 'ASSIGNED',
    IN_PROGRESS: 'IN_PROGRESS',
    BLOCKED: 'BLOCKED',
    COMPLETED: 'COMPLETED',
    FAILED: 'FAILED',
    CANCELLED: 'CANCELLED'
  };

  /**
   * Priority levels
   */
  static Priority = {
    CRITICAL: 'CRITICAL',
    HIGH: 'HIGH',
    NORMAL: 'NORMAL',
    LOW: 'LOW'
  };

  /**
   * Start task execution
   * @param {string} agentId - ID of agent starting the task
   */
  start(agentId) {
    this.status = ITask.Status.IN_PROGRESS;
    this.assignedTo = agentId;
    this.startedAt = new Date();
  }

  /**
   * Complete task with result
   * @param {ITaskResult} result - Task execution result
   */
  complete(result) {
    this.status = ITask.Status.COMPLETED;
    this.progress = 100;
    this.completedAt = new Date();
    this.result = result;
  }

  /**
   * Mark task as failed
   * @param {Error} error - Failure reason
   */
  fail(error) {
    this.status = ITask.Status.FAILED;
    this.errors.push({
      timestamp: new Date(),
      message: error.message,
      stack: error.stack
    });
  }

  /**
   * Block task with reason
   * @param {string} reason - Blocking reason
   */
  block(reason) {
    this.status = ITask.Status.BLOCKED;
    this.errors.push({
      timestamp: new Date(),
      message: `Task blocked: ${reason}`,
      type: 'BLOCKED'
    });
  }

  /**
   * Update task progress
   * @param {number} percentage - Progress percentage (0-100)
   */
  updateProgress(percentage) {
    this.progress = Math.max(0, Math.min(100, percentage));
  }

  /**
   * Check if task dependencies are satisfied
   * @param {Array<ITask>} availableTasks - All tasks in the system
   * @returns {boolean}
   */
  areDependenciesSatisfied(availableTasks) {
    if (!this.dependencies || this.dependencies.length === 0) {
      return true;
    }

    return this.dependencies.every(depId => {
      const depTask = availableTasks.find(t => t.id === depId);
      return depTask && depTask.status === ITask.Status.COMPLETED;
    });
  }

  /**
   * Check if task is overdue
   * @returns {boolean}
   */
  isOverdue() {
    if (!this.deadline) return false;
    return new Date() > this.deadline && this.status !== ITask.Status.COMPLETED;
  }

  /**
   * Get task execution duration
   * @returns {number|null} Duration in milliseconds
   */
  getExecutionDuration() {
    if (!this.startedAt) return null;
    const endTime = this.completedAt || new Date();
    return endTime.getTime() - this.startedAt.getTime();
  }

  /**
   * Validate task structure
   * @returns {boolean}
   */
  isValid() {
    return !!(
      this.id &&
      this.type &&
      this.description &&
      this.createdBy &&
      Object.values(ITask.TaskTypes).includes(this.type)
    );
  }

  /**
   * Create a clone of this task
   * @param {Object} overrides - Properties to override
   * @returns {ITask}
   */
  clone(overrides = {}) {
    return new ITask({
      ...this,
      ...overrides,
      id: overrides.id || `${this.id}_clone_${Date.now()}`
    });
  }

  /**
   * Serialize task for storage/transmission
   * @returns {Object}
   */
  toJSON() {
    return {
      id: this.id,
      type: this.type,
      description: this.description,
      requirements: this.requirements,
      priority: this.priority,
      deadline: this.deadline?.toISOString(),
      dependencies: this.dependencies,
      assignedTo: this.assignedTo,
      createdBy: this.createdBy,
      createdAt: this.createdAt.toISOString(),
      context: this.context,
      expectedOutputs: this.expectedOutputs,
      successCriteria: this.successCriteria,
      estimatedEffort: this.estimatedEffort,
      status: this.status,
      progress: this.progress,
      startedAt: this.startedAt?.toISOString(),
      completedAt: this.completedAt?.toISOString(),
      result: this.result,
      errors: this.errors
    };
  }

  /**
   * Create task from JSON
   * @param {Object} json - Serialized task data
   * @returns {ITask}
   */
  static fromJSON(json) {
    return new ITask({
      ...json,
      deadline: json.deadline ? new Date(json.deadline) : null,
      createdAt: new Date(json.createdAt),
      startedAt: json.startedAt ? new Date(json.startedAt) : null,
      completedAt: json.completedAt ? new Date(json.completedAt) : null
    });
  }
}