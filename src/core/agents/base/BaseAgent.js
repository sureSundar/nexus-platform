/**
 * Base Agent Implementation - Foundation for all agents
 * Implements common functionality following SOLID principles
 */

import IAgent from '../interfaces/IAgent.js';
import IAgentMessage from '../interfaces/IAgentMessage.js';
import ITaskResult from '../interfaces/ITaskResult.js';
import EventEmitter from 'events';

export default class BaseAgent extends IAgent {
  constructor(config = {}) {
    super();
    
    // Core agent properties
    this.id = config.id || this.generateId();
    this.type = config.type || 'BaseAgent';
    this.name = config.name || this.type;
    this.version = config.version || '1.0.0';
    
    // Agent state
    this.status = 'IDLE';
    this.capabilities = config.capabilities || [];
    this.configuration = { ...config };
    this.metadata = config.metadata || {};
    
    // Communication
    this.eventBus = new EventEmitter();
    this.messageHandlers = new Map();
    this.taskHandlers = new Map();
    
    // Monitoring and metrics
    this.metrics = {
      tasksCompleted: 0,
      tasksSuccessful: 0,
      tasksFailed: 0,
      averageExecutionTime: 0,
      uptime: Date.now(),
      lastActivity: Date.now()
    };
    
    // Dependency injection container
    this.container = config.container || null;
    
    // Logging
    this.logger = config.logger || console;
    
    // Initialize event handlers
    this.initializeEventHandlers();
    
    this.log('info', `Agent ${this.id} (${this.type}) initialized`);
  }

  // Implementation of IAgent interface
  getId() {
    return this.id;
  }

  getType() {
    return this.type;
  }

  getCapabilities() {
    return [...this.capabilities];
  }

  getStatus() {
    return this.status;
  }

  async initialize(config = {}) {
    try {
      this.log('info', 'Initializing agent...');
      
      // Merge configuration
      Object.assign(this.configuration, config);
      
      // Initialize dependencies
      await this.initializeDependencies();
      
      // Perform agent-specific initialization
      await this.onInitialize();
      
      this.status = 'IDLE';
      this.log('info', 'Agent initialization completed');
      
      // Emit initialization event
      if (this.eventBus && this.eventBus.publish) {
        this.eventBus.publish('agent:initialized', { agentId: this.id });
      } else {
        this.eventBus.emit('agent:initialized', { agentId: this.id });
      }
      
    } catch (error) {
      this.status = 'ERROR';
      this.log('error', `Initialization failed: ${error.message}`);
      throw error;
    }
  }

  async executeTask(task) {
    if (this.status === 'BUSY') {
      throw new Error('Agent is busy with another task');
    }

    this.status = 'BUSY';
    this.updateLastActivity();
    
    const startTime = Date.now();
    let result;

    try {
      this.log('info', `Executing task ${task.id} of type ${task.type}`);
      
      // Validate task
      if (!task.isValid()) {
        throw new Error('Invalid task structure');
      }

      // Check if agent can handle this task type
      if (!this.canHandleTask(task)) {
        throw new Error(`Agent cannot handle task type: ${task.type}`);
      }

      // Start task
      task.start(this.id);
      
      // Emit task started event
      if (this.eventBus && this.eventBus.publish) {
        this.eventBus.publish('task:started', { agentId: this.id, taskId: task.id });
      } else {
        this.eventBus.emit('task:started', { agentId: this.id, taskId: task.id });
      }

      // Execute task-specific logic
      result = await this.executeTaskSpecific(task);
      
      // Validate result
      if (!result || !result.isValid()) {
        throw new Error('Invalid task result');
      }

      // Complete task
      task.complete(result);
      
      // Update metrics
      this.updateMetrics(true, Date.now() - startTime);
      
      this.log('info', `Task ${task.id} completed successfully`);
      
      // Emit task completed event
      if (this.eventBus && this.eventBus.publish) {
        this.eventBus.publish('task:completed', { 
          agentId: this.id, 
          taskId: task.id, 
          result: result.getSummary() 
        });
      } else {
        // Fallback to EventEmitter API if EventBus not available
        this.eventBus.emit('task:completed', { 
          agentId: this.id, 
          taskId: task.id, 
          result: result.getSummary() 
        });
      }

    } catch (error) {
      this.log('error', `Task ${task.id} failed: ${error.message}`);
      
      // Mark task as failed
      task.fail(error);
      
      // Create error result
      result = ITaskResult.failure(
        task.id,
        `Task execution failed: ${error.message}`,
        [error]
      );
      
      // Update metrics
      this.updateMetrics(false, Date.now() - startTime);
      
      // Emit task failed event
      if (this.eventBus && this.eventBus.publish) {
        this.eventBus.publish('task:failed', { 
          agentId: this.id, 
          taskId: task.id, 
          error: error.message 
        });
      } else {
        this.eventBus.emit('task:failed', { 
          agentId: this.id, 
          taskId: task.id, 
          error: error.message 
        });
      }
      
    } finally {
      this.status = 'IDLE';
    }

    return result;
  }

  async handleMessage(message) {
    try {
      this.updateLastActivity();
      
      if (!message.isValid()) {
        throw new Error('Invalid message structure');
      }

      if (message.isExpired()) {
        this.log('warn', `Received expired message ${message.id}`);
        return null;
      }

      this.log('debug', `Handling message ${message.id} of type ${message.type}`);

      // Find appropriate handler
      const handler = this.messageHandlers.get(message.type);
      if (!handler) {
        throw new Error(`No handler for message type: ${message.type}`);
      }

      // Execute handler
      const response = await handler.call(this, message);
      
      this.log('debug', `Message ${message.id} handled successfully`);
      
      return response;

    } catch (error) {
      this.log('error', `Message handling failed: ${error.message}`);
      return message.createErrorResponse(this.id, error);
    }
  }

  async shutdown() {
    try {
      this.log('info', 'Shutting down agent...');
      
      this.status = 'OFFLINE';
      
      // Perform agent-specific cleanup
      await this.onShutdown();
      
      // Clean up resources
      this.eventBus.removeAllListeners();
      this.messageHandlers.clear();
      this.taskHandlers.clear();
      
      this.log('info', 'Agent shutdown completed');
      
    } catch (error) {
      this.log('error', `Shutdown failed: ${error.message}`);
      throw error;
    }
  }

  async healthCheck() {
    return {
      status: this.status,
      uptime: Date.now() - this.metrics.uptime,
      lastActivity: this.metrics.lastActivity,
      tasksCompleted: this.metrics.tasksCompleted,
      successRate: this.calculateSuccessRate(),
      memoryUsage: process.memoryUsage ? process.memoryUsage() : null,
      timestamp: new Date()
    };
  }

  // Protected methods for subclasses to override

  /**
   * Agent-specific initialization logic
   * @protected
   */
  async onInitialize() {
    // Override in subclasses
  }

  /**
   * Agent-specific shutdown logic
   * @protected
   */
  async onShutdown() {
    // Override in subclasses
  }

  /**
   * Execute task-specific logic
   * @protected
   * @param {ITask} task - Task to execute
   * @returns {Promise<ITaskResult>}
   */
  async executeTaskSpecific(task) {
    // Find task handler
    const handler = this.taskHandlers.get(task.type);
    if (!handler) {
      throw new Error(`No handler for task type: ${task.type}`);
    }

    return await handler.call(this, task);
  }

  /**
   * Initialize dependencies
   * @protected
   */
  async initializeDependencies() {
    // Override in subclasses to setup dependencies
  }

  // Utility methods

  /**
   * Check if agent can handle a specific task
   * @param {ITask} task - Task to check
   * @returns {boolean}
   */
  canHandleTask(task) {
    return this.taskHandlers.has(task.type);
  }

  /**
   * Register a task handler
   * @param {string} taskType - Task type to handle
   * @param {Function} handler - Handler function
   */
  registerTaskHandler(taskType, handler) {
    this.taskHandlers.set(taskType, handler);
    this.log('debug', `Registered handler for task type: ${taskType}`);
  }

  /**
   * Register a message handler
   * @param {string} messageType - Message type to handle
   * @param {Function} handler - Handler function
   */
  registerMessageHandler(messageType, handler) {
    this.messageHandlers.set(messageType, handler);
    this.log('debug', `Registered handler for message type: ${messageType}`);
  }

  /**
   * Send a message to another agent
   * @param {IAgentMessage} message - Message to send
   */
  sendMessage(message) {
    this.eventBus.emit('message:send', message);
  }

  /**
   * Subscribe to events
   * @param {string} event - Event name
   * @param {Function} handler - Event handler
   */
  subscribe(event, handler) {
    this.eventBus.on(event, handler);
  }

  /**
   * Emit an event
   * @param {string} event - Event name
   * @param {any} data - Event data
   */
  emit(event, data) {
    this.eventBus.emit(event, data);
  }

  /**
   * Log a message
   * @param {string} level - Log level
   * @param {string} message - Log message
   */
  log(level, message) {
    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] [${this.type}:${this.id}] ${message}`;
    
    if (this.logger && this.logger[level]) {
      this.logger[level](logMessage);
    }
  }

  /**
   * Generate unique ID
   * @returns {string}
   */
  generateId() {
    return `${this.type}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Update last activity timestamp
   */
  updateLastActivity() {
    this.metrics.lastActivity = Date.now();
  }

  /**
   * Update agent metrics
   * @param {boolean} success - Whether task was successful
   * @param {number} executionTime - Task execution time
   */
  updateMetrics(success, executionTime) {
    this.metrics.tasksCompleted++;
    
    if (success) {
      this.metrics.tasksSuccessful++;
    } else {
      this.metrics.tasksFailed++;
    }

    // Update average execution time
    const currentAvg = this.metrics.averageExecutionTime;
    const totalTasks = this.metrics.tasksCompleted;
    this.metrics.averageExecutionTime = 
      (currentAvg * (totalTasks - 1) + executionTime) / totalTasks;
  }

  /**
   * Calculate success rate
   * @returns {number}
   */
  calculateSuccessRate() {
    if (this.metrics.tasksCompleted === 0) return 0;
    return (this.metrics.tasksSuccessful / this.metrics.tasksCompleted) * 100;
  }

  /**
   * Initialize default event handlers
   * @private
   */
  initializeEventHandlers() {
    // Register default message handlers
    this.registerMessageHandler(
      IAgentMessage.MessageTypes.QUERY, 
      this.handleQueryMessage
    );
    
    this.registerMessageHandler(
      IAgentMessage.MessageTypes.COMMAND, 
      this.handleCommandMessage
    );
  }

  /**
   * Default query message handler
   * @param {IAgentMessage} message - Query message
   * @returns {IAgentMessage} Response message
   */
  async handleQueryMessage(message) {
    const { query } = message.payload;
    
    switch (query) {
      case 'status':
        return message.createResponse(this.id, await this.healthCheck());
      
      case 'capabilities':
        return message.createResponse(this.id, this.getCapabilities());
      
      case 'metrics':
        return message.createResponse(this.id, this.metrics);
      
      default:
        throw new Error(`Unknown query: ${query}`);
    }
  }

  /**
   * Default command message handler
   * @param {IAgentMessage} message - Command message
   * @returns {IAgentMessage|null} Optional response message
   */
  async handleCommandMessage(message) {
    const { command } = message.payload;
    
    switch (command) {
      case 'ping':
        return message.createResponse(this.id, { 
          message: 'pong', 
          timestamp: new Date() 
        });
      
      default:
        throw new Error(`Unknown command: ${command}`);
    }
  }
}