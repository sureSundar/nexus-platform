/**
 * Core Agent Interface - Foundation of the Agent Web Architecture
 * Follows Interface Segregation Principle (SOLID)
 */

export default class IAgent {
  /**
   * Unique identifier for this agent instance
   * @returns {string}
   */
  getId() {
    throw new Error('Agent must implement getId()');
  }

  /**
   * Agent type/role (e.g., 'BusinessAnalyst', 'Developer', 'QAEngineer')
   * @returns {string}
   */
  getType() {
    throw new Error('Agent must implement getType()');
  }

  /**
   * Agent capabilities and skills
   * @returns {Array<string>}
   */
  getCapabilities() {
    throw new Error('Agent must implement getCapabilities()');
  }

  /**
   * Current agent status
   * @returns {'IDLE' | 'BUSY' | 'ERROR' | 'OFFLINE'}
   */
  getStatus() {
    throw new Error('Agent must implement getStatus()');
  }

  /**
   * Initialize agent with configuration
   * @param {Object} config - Agent configuration
   * @returns {Promise<void>}
   */
  async initialize(config) {
    throw new Error('Agent must implement initialize()');
  }

  /**
   * Execute a task assigned to this agent
   * @param {ITask} task - Task to execute
   * @returns {Promise<ITaskResult>}
   */
  async executeTask(task) {
    throw new Error('Agent must implement executeTask()');
  }

  /**
   * Handle incoming message from another agent
   * @param {IAgentMessage} message - Message to process
   * @returns {Promise<IAgentMessage|null>} - Optional response message
   */
  async handleMessage(message) {
    throw new Error('Agent must implement handleMessage()');
  }

  /**
   * Clean shutdown of agent
   * @returns {Promise<void>}
   */
  async shutdown() {
    throw new Error('Agent must implement shutdown()');
  }

  /**
   * Health check for monitoring
   * @returns {Promise<IHealthStatus>}
   */
  async healthCheck() {
    throw new Error('Agent must implement healthCheck()');
  }
}