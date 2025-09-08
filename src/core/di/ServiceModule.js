/**
 * Service Module - Modular Service Registration
 * Provides organized way to register related services
 */

export default class ServiceModule {
  constructor(name, version = '1.0.0') {
    this.name = name;
    this.version = version;
    this.services = [];
    this.dependencies = [];
    this.configuration = {};
    this.initialized = false;
  }

  /**
   * Add service registration to module
   * @param {string} key - Service key
   * @param {Function|Object} implementation - Service implementation
   * @param {Object} options - Registration options
   * @returns {ServiceModule} This module for chaining
   */
  addService(key, implementation, options = {}) {
    this.services.push({
      key,
      implementation,
      options: {
        ...options,
        module: this.name
      }
    });
    
    return this;
  }

  /**
   * Add singleton service
   * @param {string} key - Service key
   * @param {Function|Object} implementation - Service implementation
   * @param {Object} options - Registration options
   * @returns {ServiceModule} This module for chaining
   */
  addSingleton(key, implementation, options = {}) {
    return this.addService(key, implementation, {
      ...options,
      lifetime: 'singleton'
    });
  }

  /**
   * Add transient service
   * @param {string} key - Service key
   * @param {Function|Object} implementation - Service implementation
   * @param {Object} options - Registration options
   * @returns {ServiceModule} This module for chaining
   */
  addTransient(key, implementation, options = {}) {
    return this.addService(key, implementation, {
      ...options,
      lifetime: 'transient'
    });
  }

  /**
   * Add scoped service
   * @param {string} key - Service key
   * @param {Function|Object} implementation - Service implementation
   * @param {Object} options - Registration options
   * @returns {ServiceModule} This module for chaining
   */
  addScoped(key, implementation, options = {}) {
    return this.addService(key, implementation, {
      ...options,
      lifetime: 'scoped'
    });
  }

  /**
   * Add factory service
   * @param {string} key - Service key
   * @param {Function} factory - Factory function
   * @param {Object} options - Registration options
   * @returns {ServiceModule} This module for chaining
   */
  addFactory(key, factory, options = {}) {
    return this.addService(key, null, {
      ...options,
      factory
    });
  }

  /**
   * Add instance service
   * @param {string} key - Service key
   * @param {Object} instance - Pre-created instance
   * @param {Object} options - Registration options
   * @returns {ServiceModule} This module for chaining
   */
  addInstance(key, instance, options = {}) {
    return this.addService(key, instance, {
      ...options,
      lifetime: 'singleton',
      isInstance: true
    });
  }

  /**
   * Add module dependency
   * @param {string|ServiceModule} dependency - Module dependency
   * @returns {ServiceModule} This module for chaining
   */
  addDependency(dependency) {
    this.dependencies.push(dependency);
    return this;
  }

  /**
   * Set module configuration
   * @param {Object} config - Configuration object
   * @returns {ServiceModule} This module for chaining
   */
  setConfiguration(config) {
    this.configuration = { ...this.configuration, ...config };
    return this;
  }

  /**
   * Register all services in this module with a DI container
   * @param {DIContainer} container - DI container
   */
  register(container) {
    if (this.initialized) {
      console.warn(`Module ${this.name} already initialized`);
      return;
    }

    console.log(`📦 Registering module: ${this.name} v${this.version}`);

    // Register all services
    for (const service of this.services) {
      const { key, implementation, options } = service;
      
      if (options.isInstance) {
        container.registerInstance(key, implementation, options);
      } else if (options.factory) {
        container.registerFactory(key, options.factory, options);
      } else {
        container.register(key, implementation, options);
      }
    }

    this.initialized = true;
    console.log(`✅ Module ${this.name} registered with ${this.services.length} services`);
  }

  /**
   * Get module information
   * @returns {Object} Module info
   */
  getInfo() {
    return {
      name: this.name,
      version: this.version,
      serviceCount: this.services.length,
      dependencyCount: this.dependencies.length,
      initialized: this.initialized,
      services: this.services.map(s => ({
        key: s.key,
        lifetime: s.options.lifetime || 'transient',
        hasFactory: !!s.options.factory,
        isInstance: !!s.options.isInstance
      }))
    };
  }
}

/**
 * Core NEXUS Services Module
 */
export class CoreServicesModule extends ServiceModule {
  constructor() {
    super('CoreServices', '1.0.0');
    this.initializeServices();
  }

  initializeServices() {
    // Note: All core services (agentFactory, commandBus, eventBus, aiServiceManager) 
    // are initialized directly in NexusAgentSystem to avoid circular dependencies
    
    // This module is now empty but kept for future core services that don't have circular dependency issues
  }
}

/**
 * Agent Services Module
 */
export class AgentServicesModule extends ServiceModule {
  constructor() {
    super('AgentServices', '1.0.0');
    this.addDependency('CoreServices');
    this.initializeAgentServices();
  }

  initializeAgentServices() {
    // These would be imported from actual agent implementations
    
    // Business Analyst Agent
    this.addTransient('businessAnalystAgent', class BusinessAnalystAgent {
      constructor(config) {
        this.id = config.id || 'ba_agent';
        this.type = 'BusinessAnalyst';
        // Implementation would go here
      }
    }, {
      name: 'Business Analyst Agent',
      dependencies: ['aiServiceManager', 'eventBus']
    });

    // Developer Agent
    this.addTransient('developerAgent', class DeveloperAgent {
      constructor(config) {
        this.id = config.id || 'dev_agent';
        this.type = 'Developer';
        // Implementation would go here
      }
    }, {
      name: 'Developer Agent',
      dependencies: ['aiServiceManager', 'commandBus']
    });

    // QA Engineer Agent
    this.addTransient('qaEngineerAgent', class QAEngineerAgent {
      constructor(config) {
        this.id = config.id || 'qa_agent';
        this.type = 'QAEngineer';
        // Implementation would go here
      }
    }, {
      name: 'QA Engineer Agent',
      dependencies: ['aiServiceManager', 'eventBus']
    });

    // DevOps Agent
    this.addTransient('devOpsAgent', class DevOpsAgent {
      constructor(config) {
        this.id = config.id || 'devops_agent';
        this.type = 'DevOps';
        // Implementation would go here
      }
    }, {
      name: 'DevOps Agent',
      dependencies: ['aiServiceManager', 'commandBus']
    });

    // Project Manager Agent
    this.addTransient('projectManagerAgent', class ProjectManagerAgent {
      constructor(config) {
        this.id = config.id || 'pm_agent';
        this.type = 'ProjectManager';
        // Implementation would go here
      }
    }, {
      name: 'Project Manager Agent',
      dependencies: ['aiServiceManager', 'eventBus']
    });
  }
}

/**
 * Infrastructure Services Module
 */
export class InfrastructureServicesModule extends ServiceModule {
  constructor() {
    super('InfrastructureServices', '1.0.0');
    this.initializeInfrastructureServices();
  }

  initializeInfrastructureServices() {
    // Configuration Service
    this.addSingleton('configService', class ConfigurationService {
      constructor(config) {
        this.config = config || {};
      }
      
      get(key, defaultValue = null) {
        return this.config[key] || defaultValue;
      }
      
      set(key, value) {
        this.config[key] = value;
      }
    }, {
      name: 'Configuration Service',
      description: 'Manages application configuration'
    });

    // Logging Service
    this.addSingleton('logger', class LoggingService {
      constructor(config) {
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
    }, {
      name: 'Logging Service',
      description: 'Provides structured logging'
    });

    // Storage Service
    this.addSingleton('storageService', class StorageService {
      constructor(config) {
        this.storage = config.storage || localStorage;
      }
      
      get(key) {
        try {
          const value = this.storage.getItem(key);
          return value ? JSON.parse(value) : null;
        } catch (error) {
          console.error('Storage get error:', error);
          return null;
        }
      }
      
      set(key, value) {
        try {
          this.storage.setItem(key, JSON.stringify(value));
          return true;
        } catch (error) {
          console.error('Storage set error:', error);
          return false;
        }
      }
      
      remove(key) {
        try {
          this.storage.removeItem(key);
          return true;
        } catch (error) {
          console.error('Storage remove error:', error);
          return false;
        }
      }
    }, {
      name: 'Storage Service',
      description: 'Provides persistent storage'
    });

    // HTTP Client Service
    this.addSingleton('httpClient', class HttpClientService {
      constructor(config) {
        this.baseUrl = config.baseUrl || '';
        this.timeout = config.timeout || 30000;
        this.headers = config.headers || {};
      }
      
      async get(url, options = {}) {
        return this.request('GET', url, null, options);
      }
      
      async post(url, data, options = {}) {
        return this.request('POST', url, data, options);
      }
      
      async put(url, data, options = {}) {
        return this.request('PUT', url, data, options);
      }
      
      async delete(url, options = {}) {
        return this.request('DELETE', url, null, options);
      }
      
      async request(method, url, data, options) {
        const fullUrl = this.baseUrl + url;
        const config = {
          method,
          headers: { ...this.headers, ...options.headers },
          signal: AbortSignal.timeout(options.timeout || this.timeout)
        };
        
        if (data) {
          config.body = JSON.stringify(data);
          config.headers['Content-Type'] = 'application/json';
        }
        
        const response = await fetch(fullUrl, config);
        
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        return response.json();
      }
    }, {
      name: 'HTTP Client Service',
      description: 'Provides HTTP communication'
    });
  }
}

/**
 * Module Registry for managing multiple modules
 */
export class ModuleRegistry {
  constructor() {
    this.modules = new Map();
    this.loadOrder = [];
  }

  /**
   * Register a module
   * @param {ServiceModule} module - Module to register
   */
  register(module) {
    this.modules.set(module.name, module);
    this.loadOrder.push(module.name);
    
    console.log(`📋 Module registered: ${module.name}`);
  }

  /**
   * Install all modules to a DI container
   * @param {DIContainer} container - Target container
   */
  install(container) {
    // Sort modules by dependencies
    const sortedModules = this.topologicalSort();
    
    // Register modules in dependency order
    for (const moduleName of sortedModules) {
      const module = this.modules.get(moduleName);
      module.register(container);
    }
    
    console.log(`🚀 Installed ${sortedModules.length} modules`);
  }

  /**
   * Topological sort of modules based on dependencies
   * @private
   * @returns {Array<string>} Sorted module names
   */
  topologicalSort() {
    const visited = new Set();
    const sorted = [];
    
    const visit = (moduleName) => {
      if (visited.has(moduleName)) return;
      visited.add(moduleName);
      
      const module = this.modules.get(moduleName);
      if (module) {
        // Visit dependencies first
        for (const dep of module.dependencies) {
          const depName = typeof dep === 'string' ? dep : dep.name;
          visit(depName);
        }
        sorted.push(moduleName);
      }
    };
    
    for (const moduleName of this.loadOrder) {
      visit(moduleName);
    }
    
    return sorted;
  }

  /**
   * Get registry status
   * @returns {Object} Registry status
   */
  getStatus() {
    const moduleInfo = {};
    
    for (const [name, module] of this.modules) {
      moduleInfo[name] = module.getInfo();
    }
    
    return {
      moduleCount: this.modules.size,
      modules: moduleInfo,
      loadOrder: [...this.loadOrder]
    };
  }
}