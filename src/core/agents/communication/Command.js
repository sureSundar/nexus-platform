/**
 * Command Classes - Command Pattern Implementation
 * Encapsulates requests as objects for loose coupling and flexibility
 */

import IAgentMessage from '../interfaces/IAgentMessage.js';

/**
 * Base Command class - All commands extend this
 */
export class BaseCommand {
  constructor(name, payload = {}, options = {}) {
    this.name = name;
    this.payload = payload;
    this.options = {
      timeout: options.timeout || 30000,
      retries: options.retries || 0,
      priority: options.priority || 'NORMAL',
      async: options.async !== false,
      ...options
    };
    this.id = this.generateId();
    this.createdAt = new Date();
    this.executedAt = null;
    this.result = null;
    this.error = null;
  }

  /**
   * Convert command to agent message
   * @param {string} from - Sender agent ID
   * @param {string|Array<string>} to - Recipient agent ID(s)
   * @returns {IAgentMessage}
   */
  toMessage(from, to) {
    return new IAgentMessage({
      id: `${this.id}_msg`,
      type: IAgentMessage.MessageTypes.COMMAND,
      from,
      to,
      payload: {
        command: this.name,
        ...this.payload
      },
      priority: this.options.priority,
      ttl: this.options.timeout
    });
  }

  /**
   * Execute the command
   * @param {Object} context - Execution context
   * @returns {Promise<any>}
   */
  async execute(context = {}) {
    this.executedAt = new Date();
    
    try {
      this.result = await this.executeImplementation(context);
      return this.result;
    } catch (error) {
      this.error = error;
      throw error;
    }
  }

  /**
   * Command-specific execution logic - Override in subclasses
   * @protected
   * @param {Object} context - Execution context
   * @returns {Promise<any>}
   */
  async executeImplementation(context) {
    throw new Error('Command must implement executeImplementation()');
  }

  /**
   * Validate command before execution
   * @returns {boolean}
   */
  validate() {
    return !!(this.name && this.payload);
  }

  /**
   * Generate unique command ID
   * @private
   * @returns {string}
   */
  generateId() {
    return `cmd_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Get command execution summary
   * @returns {Object}
   */
  getSummary() {
    return {
      id: this.id,
      name: this.name,
      createdAt: this.createdAt,
      executedAt: this.executedAt,
      success: !this.error,
      error: this.error?.message,
      executionTime: this.executedAt ? 
        this.executedAt.getTime() - this.createdAt.getTime() : null
    };
  }
}

/**
 * Task Command - Execute a task on an agent
 */
export class TaskCommand extends BaseCommand {
  constructor(task, options = {}) {
    super('EXECUTE_TASK', { task }, options);
    this.task = task;
  }

  async executeImplementation(context) {
    const { agent } = context;
    if (!agent) {
      throw new Error('Agent context required for TaskCommand');
    }

    return await agent.executeTask(this.task);
  }
}

/**
 * Query Command - Request information from an agent
 */
export class QueryCommand extends BaseCommand {
  constructor(query, parameters = {}, options = {}) {
    super('QUERY', { query, parameters }, options);
    this.query = query;
    this.parameters = parameters;
  }

  toMessage(from, to) {
    return new IAgentMessage({
      id: `${this.id}_msg`,
      type: IAgentMessage.MessageTypes.QUERY,
      from,
      to,
      payload: {
        query: this.query,
        parameters: this.parameters
      },
      priority: this.options.priority,
      ttl: this.options.timeout
    });
  }

  async executeImplementation(context) {
    const { agent } = context;
    if (!agent) {
      throw new Error('Agent context required for QueryCommand');
    }

    // Execute query on agent (would be handled by agent's query handler)
    return { query: this.query, parameters: this.parameters };
  }
}

/**
 * Collaboration Command - Multi-agent coordination
 */
export class CollaborationCommand extends BaseCommand {
  constructor(collaborationType, participants, taskData, options = {}) {
    super('COLLABORATE', { 
      collaborationType, 
      participants, 
      taskData 
    }, options);
    
    this.collaborationType = collaborationType;
    this.participants = participants;
    this.taskData = taskData;
  }

  async executeImplementation(context) {
    const { orchestrator } = context;
    if (!orchestrator) {
      throw new Error('Orchestrator context required for CollaborationCommand');
    }

    return await orchestrator.coordinateCollaboration(
      this.collaborationType,
      this.participants,
      this.taskData
    );
  }
}

/**
 * Configuration Command - Update agent configuration
 */
export class ConfigurationCommand extends BaseCommand {
  constructor(configUpdates, options = {}) {
    super('UPDATE_CONFIG', { configUpdates }, options);
    this.configUpdates = configUpdates;
  }

  async executeImplementation(context) {
    const { agent } = context;
    if (!agent) {
      throw new Error('Agent context required for ConfigurationCommand');
    }

    // Update agent configuration
    Object.assign(agent.configuration, this.configUpdates);
    
    return {
      success: true,
      updatedConfig: agent.configuration
    };
  }
}

/**
 * Health Check Command - Check agent health
 */
export class HealthCheckCommand extends BaseCommand {
  constructor(options = {}) {
    super('HEALTH_CHECK', {}, options);
  }

  async executeImplementation(context) {
    const { agent } = context;
    if (!agent) {
      throw new Error('Agent context required for HealthCheckCommand');
    }

    return await agent.healthCheck();
  }
}

/**
 * Batch Command - Execute multiple commands in sequence or parallel
 */
export class BatchCommand extends BaseCommand {
  constructor(commands, execution = 'parallel', options = {}) {
    super('BATCH', { commands, execution }, options);
    this.commands = commands;
    this.execution = execution; // 'parallel' or 'sequential'
  }

  async executeImplementation(context) {
    const results = [];
    
    if (this.execution === 'parallel') {
      // Execute all commands in parallel
      const promises = this.commands.map(cmd => 
        cmd.execute(context).catch(error => ({ error: error.message }))
      );
      
      return await Promise.all(promises);
      
    } else {
      // Execute commands sequentially
      for (const command of this.commands) {
        try {
          const result = await command.execute(context);
          results.push(result);
        } catch (error) {
          results.push({ error: error.message });
          
          // Stop on first error in sequential mode
          if (this.options.stopOnError !== false) {
            break;
          }
        }
      }
      
      return results;
    }
  }
}

/**
 * Workflow Command - Execute a predefined workflow
 */
export class WorkflowCommand extends BaseCommand {
  constructor(workflowId, workflowData = {}, options = {}) {
    super('EXECUTE_WORKFLOW', { workflowId, workflowData }, options);
    this.workflowId = workflowId;
    this.workflowData = workflowData;
  }

  async executeImplementation(context) {
    const { workflowEngine } = context;
    if (!workflowEngine) {
      throw new Error('WorkflowEngine context required for WorkflowCommand');
    }

    return await workflowEngine.executeWorkflow(
      this.workflowId,
      this.workflowData
    );
  }
}

/**
 * Command Factory - Create commands of different types
 */
export class CommandFactory {
  static createTaskCommand(task, options = {}) {
    return new TaskCommand(task, options);
  }

  static createQueryCommand(query, parameters = {}, options = {}) {
    return new QueryCommand(query, parameters, options);
  }

  static createCollaborationCommand(type, participants, taskData, options = {}) {
    return new CollaborationCommand(type, participants, taskData, options);
  }

  static createConfigurationCommand(configUpdates, options = {}) {
    return new ConfigurationCommand(configUpdates, options);
  }

  static createHealthCheckCommand(options = {}) {
    return new HealthCheckCommand(options);
  }

  static createBatchCommand(commands, execution = 'parallel', options = {}) {
    return new BatchCommand(commands, execution, options);
  }

  static createWorkflowCommand(workflowId, workflowData = {}, options = {}) {
    return new WorkflowCommand(workflowId, workflowData, options);
  }

  static createCustomCommand(name, payload = {}, options = {}) {
    return new BaseCommand(name, payload, options);
  }
}

/**
 * Command Builder - Fluent interface for building commands
 */
export class CommandBuilder {
  constructor() {
    this.reset();
  }

  reset() {
    this._name = null;
    this._payload = {};
    this._options = {};
    return this;
  }

  name(name) {
    this._name = name;
    return this;
  }

  payload(payload) {
    this._payload = { ...this._payload, ...payload };
    return this;
  }

  option(key, value) {
    this._options[key] = value;
    return this;
  }

  timeout(timeout) {
    this._options.timeout = timeout;
    return this;
  }

  priority(priority) {
    this._options.priority = priority;
    return this;
  }

  async(async = true) {
    this._options.async = async;
    return this;
  }

  retries(retries) {
    this._options.retries = retries;
    return this;
  }

  build() {
    if (!this._name) {
      throw new Error('Command name is required');
    }

    const command = new BaseCommand(this._name, this._payload, this._options);
    this.reset();
    return command;
  }
}

// Export commonly used command types
export const Commands = {
  Task: TaskCommand,
  Query: QueryCommand,
  Collaboration: CollaborationCommand,
  Configuration: ConfigurationCommand,
  HealthCheck: HealthCheckCommand,
  Batch: BatchCommand,
  Workflow: WorkflowCommand
};

export default {
  BaseCommand,
  TaskCommand,
  QueryCommand,
  CollaborationCommand,
  ConfigurationCommand,
  HealthCheckCommand,
  BatchCommand,
  WorkflowCommand,
  CommandFactory,
  CommandBuilder,
  Commands
};