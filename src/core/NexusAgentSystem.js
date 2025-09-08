/**
 * NEXUS Agent System - Main System Integration
 * Bootstraps and integrates all agent architecture components
 * Provides unified interface for the complete agent web system
 */

import DIContainer from './di/DIContainer.js';
import { CoreServicesModule, AgentServicesModule, InfrastructureServicesModule, ModuleRegistry } from './di/ServiceModule.js';
import AgentOrchestrator from './orchestration/AgentOrchestrator.js';
import { SYSTEM_EVENTS } from './agents/events/AgentEventTypes.js';

export default class NexusAgentSystem {
  constructor(config = {}) {
    this.config = {
      // System configuration
      environment: config.environment || 'development',
      logLevel: config.logLevel || 'info',
      
      // Agent configuration
      maxAgentsPerType: config.maxAgentsPerType || 10,
      agentIdleTimeout: config.agentIdleTimeout || 300000, // 5 minutes
      
      // AI service configuration
      aiServices: config.aiServices || {
        openai: { enabled: true },
        claude: { enabled: true },
        ollama: { enabled: true }
      },
      
      // Performance configuration
      enableMetrics: config.enableMetrics !== false,
      metricsInterval: config.metricsInterval || 60000,
      
      ...config
    };

    // Core system components
    this.container = null;
    this.orchestrator = null;
    this.moduleRegistry = null;
    
    // System state
    this.initialized = false;
    this.running = false;
    
    // System metrics
    this.metrics = {
      startTime: null,
      uptime: 0,
      requestsProcessed: 0,
      agentsCreated: 0,
      workflowsExecuted: 0,
      errors: 0
    };

    // Performance monitoring
    this.performanceMonitor = null;
    
    console.log('🚀 NEXUS Agent System created');
  }

  /**
   * Initialize the complete agent system
   * @returns {Promise<void>}
   */
  async initialize() {
    if (this.initialized) {
      console.warn('⚠️ System already initialized');
      return;
    }

    try {
      console.log('🔄 Initializing NEXUS Agent System...');
      
      // 1. Initialize Dependency Injection Container
      await this.initializeDIContainer();
      
      // 2. Initialize core services (agentFactory, etc.) - BEFORE service modules
      await this.initializeCoreServices();
      
      // 3. Register service modules
      await this.registerServiceModules();
      
      // 4. Initialize orchestrator
      await this.initializeOrchestrator();
      
      // 5. Setup system monitoring
      await this.setupSystemMonitoring();
      
      // 6. Perform system validation
      await this.validateSystem();
      
      this.initialized = true;
      this.metrics.startTime = Date.now();
      
      console.log('✅ NEXUS Agent System initialized successfully');
      
      // Emit system startup event using direct reference
      try {
        const eventBus = this.eventBus;
        eventBus.publish(SYSTEM_EVENTS.SYSTEM_STARTUP, {
          timestamp: new Date(),
          environment: this.config.environment,
          components: this.getSystemComponents()
        });
      } catch (error) {
        console.warn('⚠️ Could not emit system startup event:', error.message);
      }

    } catch (error) {
      console.error('❌ Failed to initialize NEXUS Agent System:', error);
      throw error;
    }
  }

  /**
   * Initialize the Dependency Injection Container
   * @private
   */
  async initializeDIContainer() {
    console.log('📦 Initializing DI Container...');
    
    this.container = new DIContainer();
    
    // Add lifecycle hooks for system-wide events
    this.container.addLifecycleHook('afterCreate', (context) => {
      console.log(`🆕 Service created: ${context.registration.key}`);
    });
    
    console.log('✅ DI Container initialized');
  }

  /**
   * Register all service modules
   * @private
   */
  async registerServiceModules() {
    console.log('📋 Registering service modules...');
    
    this.moduleRegistry = new ModuleRegistry();
    
    // Register core infrastructure services
    const infrastructureModule = new InfrastructureServicesModule();
    infrastructureModule.setConfiguration({
      logLevel: this.config.logLevel,
      storage: typeof window !== 'undefined' ? window.localStorage : null,
      httpClient: {
        timeout: 30000,
        retries: 3
      }
    });
    this.moduleRegistry.register(infrastructureModule);
    
    // Register core agent services
    const coreModule = new CoreServicesModule();
    coreModule.setConfiguration({
      aiServices: this.config.aiServices,
      maxAgentsPerType: this.config.maxAgentsPerType
    });
    this.moduleRegistry.register(coreModule);
    
    // Register domain agent services
    const agentModule = new AgentServicesModule();
    agentModule.setConfiguration({
      agentIdleTimeout: this.config.agentIdleTimeout
    });
    this.moduleRegistry.register(agentModule);
    
    // Install all modules
    this.moduleRegistry.install(this.container);
    
    console.log('✅ Service modules registered');
  }

  /**
   * Initialize core services that need special handling
   * @private
   */
  async initializeCoreServices() {
    console.log('🔧 Initializing core services...');
    
    // Create all services directly to avoid circular dependencies
    
    // === Infrastructure Services ===
    
    // 1. Logger
    class LoggingService {
      constructor(config = {}) {
        this.level = config.level || 'info';
      }
      
      debug(message, ...args) {
        if (this.shouldLog('debug')) console.debug('[DEBUG]', message, ...args);
      }
      
      info(message, ...args) {
        if (this.shouldLog('info')) console.info('[INFO]', message, ...args);
      }
      
      warn(message, ...args) {
        if (this.shouldLog('warn')) console.warn('[WARN]', message, ...args);
      }
      
      error(message, ...args) {
        if (this.shouldLog('error')) console.error('[ERROR]', message, ...args);
      }
      
      shouldLog(level) {
        const levels = ['debug', 'info', 'warn', 'error'];
        return levels.indexOf(level) >= levels.indexOf(this.level);
      }
    }
    
    this.logger = new LoggingService({ level: this.config.logLevel });
    this.container.registerInstance('logger', this.logger);
    
    // === Core Services ===
    
    // 2. AgentFactory
    const { default: AgentFactory } = await import('./agents/factory/AgentFactory.js');
    this.agentFactory = new AgentFactory();
    
    // 3. CommandBus
    const { default: CommandBus } = await import('./agents/communication/CommandBus.js');
    this.commandBus = new CommandBus();
    this.container.registerInstance('commandBus', this.commandBus);
    
    // 4. EventBus
    const { default: EventBus } = await import('./agents/events/EventBus.js');
    this.eventBus = new EventBus();
    this.container.registerInstance('eventBus', this.eventBus);
    
    // 5. AIServiceManager
    const { default: AIServiceManager } = await import('./agents/ai/AIServiceManager.js');
    const aiConfig = {
      openai: {
        apiKey: process.env.REACT_APP_OPENAI_API_KEY,
        model: process.env.REACT_APP_OPENAI_MODEL || 'gpt-4o'
      },
      claude: {
        apiKey: process.env.REACT_APP_ANTHROPIC_API_KEY,
        model: 'claude-3-5-sonnet-20241022'
      },
      claudeCode: {
        model: 'claude-3-5-sonnet-20241022',
        baseUrl: 'https://api.claude.ai/v1',
        sessionId: process.env.REACT_APP_CLAUDE_CODE_SESSION_ID,
        organizationId: process.env.REACT_APP_CLAUDE_CODE_ORG_ID
      },
      ollama: {
        baseUrl: process.env.REACT_APP_OLLAMA_ENDPOINT || 'http://localhost:11434',
        model: process.env.REACT_APP_OLLAMA_MODEL || 'llama3.1:latest'
      },
      strategyOrder: ['claude-code', 'claude', 'openai', 'ollama']
    };
    this.aiServiceManager = new AIServiceManager(aiConfig);
    this.container.registerInstance('aiServiceManager', this.aiServiceManager);
    
    console.log('✅ Core and infrastructure services initialized directly');
  }

  /**
   * Initialize the orchestrator
   * @private
   */
  async initializeOrchestrator() {
    console.log('🎭 Initializing Agent Orchestrator...');
    
    // Create orchestrator directly to avoid circular dependency
    this.orchestrator = new AgentOrchestrator(this.container);
    
    // Provide core services directly to orchestrator to avoid circular dependencies
    this.orchestrator.agentFactory = this.agentFactory;
    this.orchestrator.commandBus = this.commandBus;
    this.orchestrator.eventBus = this.eventBus;
    this.orchestrator.aiServiceManager = this.aiServiceManager;
    this.orchestrator.logger = this.logger;
    
    // Register orchestrator instance in container for other services to use
    this.container.registerInstance('orchestrator', this.orchestrator);
    
    // Initialize the orchestrator now that all services are available
    await this.orchestrator.initialize();
    
    console.log('✅ Agent Orchestrator initialized');
  }

  /**
   * Setup system monitoring and metrics collection
   * @private
   */
  async setupSystemMonitoring() {
    if (!this.config.enableMetrics) {
      return;
    }
    
    console.log('📊 Setting up system monitoring...');
    
    // Start metrics collection
    this.performanceMonitor = setInterval(() => {
      this.collectMetrics();
    }, this.config.metricsInterval);
    
    // Subscribe to system events for metrics using direct reference
    try {
      const eventBus = this.eventBus;
      
      eventBus.subscribe('agent:*', () => {
        this.metrics.agentsCreated++;
      });
      
      eventBus.subscribe('workflow:*', () => {
        this.metrics.workflowsExecuted++;
      });
      
      eventBus.subscribe('*:error', () => {
        this.metrics.errors++;
      });
    } catch (error) {
      console.warn('⚠️ Could not setup event-based metrics monitoring:', error.message);
    }
    
    console.log('✅ System monitoring enabled');
  }

  /**
   * Validate system initialization
   * @private
   */
  async validateSystem() {
    console.log('🔍 Validating system...');
    
    // Validate DI container
    const containerValidation = this.container.validate();
    if (!containerValidation.valid) {
      throw new Error(`Container validation failed: ${containerValidation.issues.join(', ')}`);
    }
    
    // Test core services - only check registration, not resolution to avoid circular dependencies
    const coreServices = ['commandBus', 'eventBus', 'aiServiceManager', 'logger'];
    for (const service of coreServices) {
      if (!this.container.isRegistered(service)) {
        throw new Error(`Core service not registered: ${service}`);
      }
      // Skip resolution test for services we manage directly to avoid circular dependencies
    }
    
    // Test AI service connectivity using direct reference
    const connectionStatus = await this.aiServiceManager.testAllConnections();
    
    const connectedServices = Object.values(connectionStatus).filter(s => s.connected).length;
    if (connectedServices === 0) {
      console.warn('⚠️ No AI services are connected - system will use fallback responses');
    } else {
      console.log(`✅ ${connectedServices} AI service(s) connected`);
    }
    
    console.log('✅ System validation completed');
  }

  /**
   * Start the agent system
   * @returns {Promise<void>}
   */
  async start() {
    if (!this.initialized) {
      throw new Error('System must be initialized before starting');
    }
    
    if (this.running) {
      console.warn('⚠️ System already running');
      return;
    }
    
    console.log('▶️ Starting NEXUS Agent System...');
    
    this.running = true;
    
    // Start background services
    await this.startBackgroundServices();
    
    console.log('✅ NEXUS Agent System started');
    
    // Emit system ready event using direct reference
    try {
      const eventBus = this.eventBus;
      eventBus.publish(SYSTEM_EVENTS.SYSTEM_STARTUP, {
        phase: 'started',
        timestamp: new Date()
      });
    } catch (error) {
      console.warn('⚠️ Could not emit system ready event:', error.message);
    }
  }

  /**
   * Start background services
   * @private
   */
  async startBackgroundServices() {
    // Any background services would be started here
    // For now, services are started on-demand
  }

  /**
   * Stop the agent system
   * @returns {Promise<void>}
   */
  async stop() {
    if (!this.running) {
      console.warn('⚠️ System not running');
      return;
    }
    
    console.log('⏹️ Stopping NEXUS Agent System...');
    
    try {
      // Emit shutdown event using direct reference
      try {
        const eventBus = this.eventBus;
        eventBus.publish(SYSTEM_EVENTS.SYSTEM_SHUTDOWN, {
          timestamp: new Date(),
          graceful: true
        });
      } catch (error) {
        console.warn('⚠️ Could not emit system shutdown event:', error.message);
      }
      
      // Stop performance monitoring
      if (this.performanceMonitor) {
        clearInterval(this.performanceMonitor);
        this.performanceMonitor = null;
      }
      
      // Shutdown orchestrator (which will cleanup agents)
      if (this.orchestrator) {
        // Orchestrator cleanup would happen here
      }
      
      // Dispose DI container
      if (this.container) {
        this.container.dispose();
      }
      
      this.running = false;
      
      console.log('✅ NEXUS Agent System stopped');
      
    } catch (error) {
      console.error('❌ Error during system shutdown:', error);
      throw error;
    }
  }

  /**
   * Execute a workflow using the agent system
   * @param {string} workflowType - Type of workflow to execute
   * @param {Object} workflowData - Input data for the workflow
   * @param {Object} options - Execution options
   * @returns {Promise<Object>} Workflow result
   */
  async executeWorkflow(workflowType, workflowData, options = {}) {
    if (!this.running) {
      throw new Error('System must be running to execute workflows');
    }
    
    this.metrics.requestsProcessed++;
    
    try {
      const result = await this.orchestrator.executeWorkflow(workflowType, workflowData, options);
      
      this.metrics.workflowsExecuted++;
      
      return result;
      
    } catch (error) {
      this.metrics.errors++;
      console.error('❌ Workflow execution failed:', error);
      throw error;
    }
  }

  /**
   * Create and configure an agent
   * @param {string} agentType - Type of agent to create
   * @param {Object} config - Agent configuration
   * @returns {Promise<Object>} Created agent
   */
  async createAgent(agentType, config = {}) {
    if (!this.running) {
      throw new Error('System must be running to create agents');
    }
    
    const agentFactory = await this.container.resolve('agentFactory');
    const agent = await agentFactory.createAgent(agentType, config);
    
    this.metrics.agentsCreated++;
    
    return agent;
  }

  /**
   * Get system status and metrics
   * @returns {Promise<Object>} Comprehensive system status
   */
  async getSystemStatus() {
    const status = {
      system: {
        initialized: this.initialized,
        running: this.running,
        environment: this.config.environment,
        uptime: this.metrics.startTime ? Date.now() - this.metrics.startTime : 0
      },
      metrics: { ...this.metrics },
      components: {}
    };
    
    if (this.container) {
      status.components.container = this.container.getStatus();
    }
    
    if (this.orchestrator) {
      status.components.orchestrator = this.orchestrator.getStatus();
    }
    
    // Get service statuses using direct references
    if (this.initialized) {
      try {
        status.components.aiServices = this.aiServiceManager.getStatus();
      } catch (error) {
        status.components.aiServices = { error: error.message };
      }
      
      try {
        status.components.eventBus = this.eventBus.getMetrics();
      } catch (error) {
        status.components.eventBus = { error: error.message };
      }
    }
    
    return status;
  }

  /**
   * Get detailed system health information
   * @returns {Promise<Object>} Health status
   */
  async getHealthStatus() {
    const health = {
      status: 'healthy',
      timestamp: new Date(),
      checks: {}
    };
    
    try {
      // Check container health
      if (this.container) {
        const containerValidation = this.container.validate();
        health.checks.container = {
          status: containerValidation.valid ? 'healthy' : 'unhealthy',
          issues: containerValidation.issues,
          warnings: containerValidation.warnings
        };
      }
      
      // Check AI services using direct reference
      if (this.initialized) {
        try {
          const connections = await this.aiServiceManager.testAllConnections();
          
          const connectedCount = Object.values(connections).filter(c => c.connected).length;
          health.checks.aiServices = {
            status: connectedCount > 0 ? 'healthy' : 'degraded',
            connectedServices: connectedCount,
            totalServices: Object.keys(connections).length,
            details: connections
          };
        } catch (error) {
          health.checks.aiServices = {
            status: 'error',
            error: error.message
          };
        }
      }
      
      // Check orchestrator
      if (this.orchestrator) {
        const orchestratorStatus = this.orchestrator.getStatus();
        health.checks.orchestrator = {
          status: 'healthy',
          activeWorkflows: orchestratorStatus.activeWorkflows,
          agentPool: orchestratorStatus.agentPool
        };
      }
      
      // Determine overall health
      const healthyChecks = Object.values(health.checks).filter(c => c.status === 'healthy').length;
      const totalChecks = Object.keys(health.checks).length;
      
      if (healthyChecks === totalChecks) {
        health.status = 'healthy';
      } else if (healthyChecks > 0) {
        health.status = 'degraded';
      } else {
        health.status = 'unhealthy';
      }
      
    } catch (error) {
      health.status = 'error';
      health.error = error.message;
    }
    
    return health;
  }

  /**
   * Collect performance metrics
   * @private
   */
  collectMetrics() {
    if (this.metrics.startTime) {
      this.metrics.uptime = Date.now() - this.metrics.startTime;
    }
    
    // Collect memory usage if available
    if (typeof process !== 'undefined' && process.memoryUsage) {
      this.metrics.memoryUsage = process.memoryUsage();
    }
    
    // Additional metrics collection could be added here
  }

  /**
   * Get system components information
   * @private
   * @returns {Array} List of system components
   */
  getSystemComponents() {
    return [
      'DIContainer',
      'AgentFactory',
      'CommandBus',
      'EventBus',
      'AIServiceManager',
      'AgentOrchestrator'
    ];
  }

  /**
   * Register a custom workflow template
   * @param {string} type - Workflow type
   * @param {Object} template - Workflow template
   */
  registerWorkflow(type, template) {
    if (!this.orchestrator) {
      throw new Error('System must be initialized to register workflows');
    }
    
    this.orchestrator.registerWorkflowTemplate(type, template);
  }

  /**
   * Get available services from the container
   * @returns {Array} List of registered services
   */
  getAvailableServices() {
    if (!this.container) {
      return [];
    }
    
    return this.container.getRegistrations();
  }

  /**
   * Resolve a service from the container
   * @param {string} serviceName - Name of the service
   * @returns {Promise<any>} Resolved service instance
   */
  async getService(serviceName) {
    if (!this.container) {
      throw new Error('System not initialized');
    }
    
    return await this.container.resolve(serviceName);
  }
}

// Export singleton instance for global access
let globalInstance = null;

/**
 * Get or create the global NEXUS Agent System instance
 * @param {Object} config - System configuration
 * @returns {NexusAgentSystem} System instance
 */
export function getNexusSystem(config = {}) {
  if (!globalInstance) {
    globalInstance = new NexusAgentSystem(config);
  }
  return globalInstance;
}

/**
 * Initialize and start the global NEXUS system
 * @param {Object} config - System configuration
 * @returns {Promise<NexusAgentSystem>} Initialized system
 */
export async function initializeNexusSystem(config = {}) {
  const system = getNexusSystem(config);
  
  if (!system.initialized) {
    await system.initialize();
  }
  
  if (!system.running) {
    await system.start();
  }
  
  return system;
}

export { NexusAgentSystem };