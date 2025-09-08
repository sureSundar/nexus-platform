/**
 * Agent Factory - Factory Pattern Implementation
 * Centralized agent creation, configuration, and lifecycle management
 * Follows Single Responsibility and Open/Closed Principles
 */

import BaseAgent from '../base/BaseAgent.js';

export default class AgentFactory {
  constructor() {
    // Registry of available agent types
    this.agentTypes = new Map();
    
    // Registry of active agent instances
    this.activeAgents = new Map();
    
    // Configuration templates for different agent types
    this.configurationTemplates = new Map();
    
    // Agent lifecycle hooks
    this.lifecycleHooks = {
      beforeCreate: [],
      afterCreate: [],
      beforeDestroy: [],
      afterDestroy: []
    };
    
    // Factory metrics
    this.metrics = {
      agentsCreated: 0,
      agentsDestroyed: 0,
      creationErrors: 0,
      activeCount: 0
    };

    // Initialize built-in agent types
    this.initializeBuiltInTypes();
    
    console.log('🏭 Agent Factory initialized');
  }

  /**
   * Register a new agent type
   * @param {string} type - Agent type identifier
   * @param {Class} agentClass - Agent class constructor
   * @param {Object} defaultConfig - Default configuration for this agent type
   */
  registerAgentType(type, agentClass, defaultConfig = {}) {
    // Validate agent class
    if (!this.isValidAgentClass(agentClass)) {
      throw new Error(`Invalid agent class for type: ${type}`);
    }

    this.agentTypes.set(type, {
      class: agentClass,
      defaultConfig,
      metadata: {
        registeredAt: new Date(),
        capabilities: defaultConfig.capabilities || [],
        version: defaultConfig.version || '1.0.0'
      }
    });

    // Store configuration template
    this.configurationTemplates.set(type, { ...defaultConfig });

    console.log(`✅ Registered agent type: ${type}`);
  }

  /**
   * Create a new agent instance
   * @param {string} type - Agent type to create
   * @param {Object} config - Agent configuration
   * @returns {Promise<BaseAgent>}
   */
  async createAgent(type, config = {}) {
    try {
      // Execute before-create hooks
      await this.executeHooks('beforeCreate', { type, config });

      // Validate agent type
      if (!this.agentTypes.has(type)) {
        throw new Error(`Unknown agent type: ${type}`);
      }

      const agentDefinition = this.agentTypes.get(type);
      
      // Merge configuration with defaults
      const mergedConfig = this.mergeConfiguration(type, config);
      
      // Generate unique ID if not provided
      if (!mergedConfig.id) {
        mergedConfig.id = this.generateAgentId(type);
      }

      // Validate configuration
      this.validateConfiguration(type, mergedConfig);

      // Create agent instance
      const AgentClass = agentDefinition.class;
      const agent = new AgentClass(mergedConfig);

      // Initialize agent
      await agent.initialize(mergedConfig);

      // Register agent as active
      this.activeAgents.set(agent.getId(), {
        agent,
        type,
        createdAt: new Date(),
        config: mergedConfig
      });

      // Update metrics
      this.metrics.agentsCreated++;
      this.metrics.activeCount++;

      // Execute after-create hooks
      await this.executeHooks('afterCreate', { agent, type, config: mergedConfig });

      console.log(`🤖 Created agent: ${agent.getId()} (${type})`);
      
      return agent;

    } catch (error) {
      this.metrics.creationErrors++;
      console.error(`❌ Failed to create agent of type ${type}:`, error);
      throw error;
    }
  }

  /**
   * Create multiple agents of the same type
   * @param {string} type - Agent type to create
   * @param {number} count - Number of agents to create
   * @param {Object} baseConfig - Base configuration for all agents
   * @returns {Promise<Array<BaseAgent>>}
   */
  async createAgentPool(type, count, baseConfig = {}) {
    const agents = [];
    
    for (let i = 0; i < count; i++) {
      const config = {
        ...baseConfig,
        id: baseConfig.id ? `${baseConfig.id}_${i}` : undefined,
        poolIndex: i,
        poolSize: count
      };
      
      const agent = await this.createAgent(type, config);
      agents.push(agent);
    }

    console.log(`🏊 Created agent pool: ${count} agents of type ${type}`);
    return agents;
  }

  /**
   * Get an active agent by ID
   * @param {string} agentId - Agent ID
   * @returns {BaseAgent|null}
   */
  getAgent(agentId) {
    const entry = this.activeAgents.get(agentId);
    return entry ? entry.agent : null;
  }

  /**
   * Get all active agents of a specific type
   * @param {string} type - Agent type
   * @returns {Array<BaseAgent>}
   */
  getAgentsByType(type) {
    const agents = [];
    
    for (const [id, entry] of this.activeAgents) {
      if (entry.type === type) {
        agents.push(entry.agent);
      }
    }
    
    return agents;
  }

  /**
   * Get all active agents
   * @returns {Array<BaseAgent>}
   */
  getAllAgents() {
    const agents = [];
    
    for (const [id, entry] of this.activeAgents) {
      agents.push(entry.agent);
    }
    
    return agents;
  }

  /**
   * Destroy an agent
   * @param {string} agentId - Agent ID to destroy
   * @returns {Promise<boolean>}
   */
  async destroyAgent(agentId) {
    try {
      const entry = this.activeAgents.get(agentId);
      if (!entry) {
        console.warn(`Agent ${agentId} not found`);
        return false;
      }

      const { agent, type } = entry;

      // Execute before-destroy hooks
      await this.executeHooks('beforeDestroy', { agent, agentId, type });

      // Shutdown agent
      await agent.shutdown();

      // Remove from active registry
      this.activeAgents.delete(agentId);

      // Update metrics
      this.metrics.agentsDestroyed++;
      this.metrics.activeCount--;

      // Execute after-destroy hooks
      await this.executeHooks('afterDestroy', { agentId, type });

      console.log(`🗑️ Destroyed agent: ${agentId} (${type})`);
      
      return true;

    } catch (error) {
      console.error(`❌ Failed to destroy agent ${agentId}:`, error);
      throw error;
    }
  }

  /**
   * Destroy all agents of a specific type
   * @param {string} type - Agent type
   * @returns {Promise<number>} Number of agents destroyed
   */
  async destroyAgentsByType(type) {
    const agents = this.getAgentsByType(type);
    let destroyedCount = 0;

    for (const agent of agents) {
      if (await this.destroyAgent(agent.getId())) {
        destroyedCount++;
      }
    }

    console.log(`🧹 Destroyed ${destroyedCount} agents of type ${type}`);
    return destroyedCount;
  }

  /**
   * Destroy all active agents
   * @returns {Promise<number>} Number of agents destroyed
   */
  async destroyAllAgents() {
    const agentIds = Array.from(this.activeAgents.keys());
    let destroyedCount = 0;

    for (const agentId of agentIds) {
      if (await this.destroyAgent(agentId)) {
        destroyedCount++;
      }
    }

    console.log(`🧨 Destroyed all ${destroyedCount} active agents`);
    return destroyedCount;
  }

  /**
   * Get factory status and metrics
   * @returns {Object}
   */
  getStatus() {
    const agentsByType = {};
    
    // Count agents by type
    for (const [id, entry] of this.activeAgents) {
      const type = entry.type;
      agentsByType[type] = (agentsByType[type] || 0) + 1;
    }

    return {
      metrics: { ...this.metrics },
      registeredTypes: Array.from(this.agentTypes.keys()),
      agentsByType,
      totalActive: this.activeAgents.size,
      uptime: Date.now()
    };
  }

  /**
   * Add lifecycle hook
   * @param {'beforeCreate'|'afterCreate'|'beforeDestroy'|'afterDestroy'} phase
   * @param {Function} hook - Hook function
   */
  addLifecycleHook(phase, hook) {
    if (!this.lifecycleHooks[phase]) {
      throw new Error(`Invalid lifecycle phase: ${phase}`);
    }
    
    this.lifecycleHooks[phase].push(hook);
    console.log(`🪝 Added ${phase} hook`);
  }

  /**
   * Remove lifecycle hook
   * @param {'beforeCreate'|'afterCreate'|'beforeDestroy'|'afterDestroy'} phase
   * @param {Function} hook - Hook function to remove
   */
  removeLifecycleHook(phase, hook) {
    if (!this.lifecycleHooks[phase]) {
      throw new Error(`Invalid lifecycle phase: ${phase}`);
    }
    
    const index = this.lifecycleHooks[phase].indexOf(hook);
    if (index !== -1) {
      this.lifecycleHooks[phase].splice(index, 1);
      console.log(`🔓 Removed ${phase} hook`);
    }
  }

  // Private methods

  /**
   * Initialize built-in agent types
   * @private
   */
  initializeBuiltInTypes() {
    // Register base agent type for testing
    this.registerAgentType('BaseAgent', BaseAgent, {
      capabilities: ['basic_operations'],
      version: '1.0.0'
    });
  }

  /**
   * Validate agent class
   * @private
   * @param {Class} agentClass - Class to validate
   * @returns {boolean}
   */
  isValidAgentClass(agentClass) {
    try {
      // Check if it's a constructor function
      if (typeof agentClass !== 'function') {
        return false;
      }

      // Check if it extends BaseAgent (basic check)
      const proto = agentClass.prototype;
      return proto && typeof proto.executeTask === 'function';
      
    } catch (error) {
      return false;
    }
  }

  /**
   * Merge configuration with defaults
   * @private
   * @param {string} type - Agent type
   * @param {Object} config - User configuration
   * @returns {Object} Merged configuration
   */
  mergeConfiguration(type, config) {
    const template = this.configurationTemplates.get(type) || {};
    const agentDefinition = this.agentTypes.get(type);
    
    return {
      ...agentDefinition.defaultConfig,
      ...template,
      ...config,
      type // Ensure type is always set
    };
  }

  /**
   * Validate agent configuration
   * @private
   * @param {string} type - Agent type
   * @param {Object} config - Configuration to validate
   */
  validateConfiguration(type, config) {
    // Basic validation
    if (!config.id) {
      throw new Error('Agent configuration must include an ID');
    }

    if (this.activeAgents.has(config.id)) {
      throw new Error(`Agent with ID ${config.id} already exists`);
    }

    // Type-specific validation could be added here
  }

  /**
   * Generate unique agent ID
   * @private
   * @param {string} type - Agent type
   * @returns {string}
   */
  generateAgentId(type) {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substr(2, 9);
    return `${type}_${timestamp}_${random}`;
  }

  /**
   * Execute lifecycle hooks
   * @private
   * @param {string} phase - Lifecycle phase
   * @param {Object} context - Hook context
   */
  async executeHooks(phase, context) {
    const hooks = this.lifecycleHooks[phase] || [];
    
    for (const hook of hooks) {
      try {
        await hook(context);
      } catch (error) {
        console.error(`❌ Lifecycle hook error in ${phase}:`, error);
        // Continue with other hooks
      }
    }
  }

  /**
   * Get configuration template for agent type
   * @param {string} type - Agent type
   * @returns {Object} Configuration template
   */
  getConfigurationTemplate(type) {
    return { ...this.configurationTemplates.get(type) };
  }

  /**
   * Update configuration template for agent type
   * @param {string} type - Agent type
   * @param {Object} template - New template
   */
  updateConfigurationTemplate(type, template) {
    if (!this.agentTypes.has(type)) {
      throw new Error(`Unknown agent type: ${type}`);
    }
    
    this.configurationTemplates.set(type, { ...template });
    console.log(`📝 Updated configuration template for ${type}`);
  }

  /**
   * Health check for all active agents
   * @returns {Promise<Object>} Health status summary
   */
  async healthCheckAll() {
    const results = {};
    const promises = [];

    for (const [id, entry] of this.activeAgents) {
      promises.push(
        entry.agent.healthCheck()
          .then(health => ({ id, health, success: true }))
          .catch(error => ({ id, error: error.message, success: false }))
      );
    }

    const healthChecks = await Promise.all(promises);
    
    let healthy = 0;
    let unhealthy = 0;

    for (const check of healthChecks) {
      results[check.id] = check.success ? check.health : { error: check.error };
      
      if (check.success) {
        healthy++;
      } else {
        unhealthy++;
      }
    }

    return {
      summary: { healthy, unhealthy, total: healthy + unhealthy },
      details: results,
      timestamp: new Date()
    };
  }
}