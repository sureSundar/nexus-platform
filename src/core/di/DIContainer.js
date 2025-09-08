/**
 * Dependency Injection Container - IoC Container Implementation
 * Provides loose coupling and testability following SOLID principles
 * Supports singleton, transient, and scoped lifetimes
 */

export default class DIContainer {
  constructor() {
    // Service registry
    this.services = new Map();
    
    // Instance cache for singletons
    this.singletonInstances = new Map();
    
    // Scoped instances (per request/session)
    this.scopedInstances = new Map();
    
    // Current scope context
    this.currentScope = null;
    
    // Circular dependency detection
    this.resolutionStack = new Set();
    
    // Lifecycle hooks
    this.lifecycleHooks = {
      beforeCreate: [],
      afterCreate: [],
      beforeDestroy: []
    };
    
    // Container metadata
    this.metadata = {
      createdAt: new Date(),
      totalRegistrations: 0,
      totalResolutions: 0,
      errors: 0
    };

    console.log('📦 Dependency Injection Container initialized');
  }

  /**
   * Service lifetime enumeration
   */
  static Lifetime = {
    SINGLETON: 'singleton',   // One instance for entire application
    TRANSIENT: 'transient',   // New instance every time
    SCOPED: 'scoped'          // One instance per scope
  };

  /**
   * Register a service with the container
   * @param {string} key - Service identifier
   * @param {Function|Object} implementation - Service implementation
   * @param {Object} options - Registration options
   */
  register(key, implementation, options = {}) {
    const registration = {
      key,
      implementation,
      lifetime: options.lifetime || DIContainer.Lifetime.TRANSIENT,
      dependencies: options.dependencies || [],
      factory: options.factory || null,
      metadata: {
        name: options.name || key,
        description: options.description || '',
        tags: options.tags || [],
        version: options.version || '1.0.0',
        registeredAt: new Date()
      },
      configuration: options.configuration || {},
      singleton: options.lifetime === DIContainer.Lifetime.SINGLETON
    };

    this.services.set(key, registration);
    this.metadata.totalRegistrations++;

    console.log(`📋 Registered service: ${key} (${registration.lifetime})`);
  }

  /**
   * Register a singleton service
   * @param {string} key - Service identifier
   * @param {Function|Object} implementation - Service implementation
   * @param {Object} options - Registration options
   */
  registerSingleton(key, implementation, options = {}) {
    this.register(key, implementation, {
      ...options,
      lifetime: DIContainer.Lifetime.SINGLETON
    });
  }

  /**
   * Register a transient service
   * @param {string} key - Service identifier
   * @param {Function|Object} implementation - Service implementation
   * @param {Object} options - Registration options
   */
  registerTransient(key, implementation, options = {}) {
    this.register(key, implementation, {
      ...options,
      lifetime: DIContainer.Lifetime.TRANSIENT
    });
  }

  /**
   * Register a scoped service
   * @param {string} key - Service identifier
   * @param {Function|Object} implementation - Service implementation
   * @param {Object} options - Registration options
   */
  registerScoped(key, implementation, options = {}) {
    this.register(key, implementation, {
      ...options,
      lifetime: DIContainer.Lifetime.SCOPED
    });
  }

  /**
   * Register a factory function
   * @param {string} key - Service identifier
   * @param {Function} factory - Factory function
   * @param {Object} options - Registration options
   */
  registerFactory(key, factory, options = {}) {
    this.register(key, null, {
      ...options,
      factory
    });
  }

  /**
   * Register an instance (pre-created object)
   * @param {string} key - Service identifier
   * @param {Object} instance - Pre-created instance
   * @param {Object} options - Registration options
   */
  registerInstance(key, instance, options = {}) {
    this.singletonInstances.set(key, instance);
    this.register(key, null, {
      ...options,
      lifetime: DIContainer.Lifetime.SINGLETON
    });
  }

  /**
   * Resolve a service from the container
   * @param {string} key - Service identifier
   * @param {Object} context - Resolution context
   * @returns {Promise<any>} Resolved service instance
   */
  async resolve(key, context = {}) {
    try {
      this.metadata.totalResolutions++;
      return await this.resolveInternal(key, context);
    } catch (error) {
      this.metadata.errors++;
      console.error(`❌ Failed to resolve service: ${key}`, error);
      throw error;
    }
  }

  /**
   * Internal resolve implementation
   * @private
   * @param {string} key - Service identifier
   * @param {Object} context - Resolution context
   * @returns {Promise<any>} Resolved service instance
   */
  async resolveInternal(key, context) {
    // Check for circular dependencies
    if (this.resolutionStack.has(key)) {
      const stack = Array.from(this.resolutionStack).join(' -> ');
      throw new Error(`Circular dependency detected: ${stack} -> ${key}`);
    }

    const registration = this.services.get(key);
    if (!registration) {
      throw new Error(`Service not registered: ${key}`);
    }

    // Add to resolution stack
    this.resolutionStack.add(key);

    try {
      let instance;

      switch (registration.lifetime) {
        case DIContainer.Lifetime.SINGLETON:
          instance = await this.resolveSingleton(key, registration, context);
          break;
          
        case DIContainer.Lifetime.SCOPED:
          instance = await this.resolveScoped(key, registration, context);
          break;
          
        case DIContainer.Lifetime.TRANSIENT:
        default:
          instance = await this.resolveTransient(key, registration, context);
          break;
      }

      return instance;

    } finally {
      // Remove from resolution stack
      this.resolutionStack.delete(key);
    }
  }

  /**
   * Resolve singleton instance
   * @private
   * @param {string} key - Service identifier
   * @param {Object} registration - Service registration
   * @param {Object} context - Resolution context
   * @returns {any} Singleton instance
   */
  async resolveSingleton(key, registration, context) {
    if (this.singletonInstances.has(key)) {
      return this.singletonInstances.get(key);
    }

    const instance = await this.createInstance(registration, context);
    this.singletonInstances.set(key, instance);
    
    return instance;
  }

  /**
   * Resolve scoped instance
   * @private
   * @param {string} key - Service identifier
   * @param {Object} registration - Service registration
   * @param {Object} context - Resolution context
   * @returns {any} Scoped instance
   */
  async resolveScoped(key, registration, context) {
    const scopeId = this.currentScope || 'default';
    const scopeKey = `${scopeId}:${key}`;

    if (this.scopedInstances.has(scopeKey)) {
      return this.scopedInstances.get(scopeKey);
    }

    const instance = await this.createInstance(registration, context);
    this.scopedInstances.set(scopeKey, instance);
    
    return instance;
  }

  /**
   * Resolve transient instance
   * @private
   * @param {string} key - Service identifier
   * @param {Object} registration - Service registration
   * @param {Object} context - Resolution context
   * @returns {any} New instance
   */
  async resolveTransient(key, registration, context) {
    return await this.createInstance(registration, context);
  }

  /**
   * Create service instance
   * @private
   * @param {Object} registration - Service registration
   * @param {Object} context - Resolution context
   * @returns {Promise<any>} Created instance
   */
  async createInstance(registration, context) {
    // Execute before-create hooks
    this.executeHooks('beforeCreate', { registration, context });

    let instance;

    try {
      if (registration.factory) {
        // Use factory function
        instance = await registration.factory(this, context);
      } else if (typeof registration.implementation === 'function') {
        // Constructor function
        instance = await this.createWithConstructor(registration, context);
      } else if (registration.implementation) {
        // Direct object/value
        instance = registration.implementation;
      } else {
        throw new Error(`Invalid registration for ${registration.key}`);
      }

      // Execute after-create hooks
      this.executeHooks('afterCreate', { registration, instance, context });

      return instance;

    } catch (error) {
      throw new Error(`Failed to create instance of ${registration.key}: ${error.message}`);
    }
  }

  /**
   * Create instance using constructor
   * @private
   * @param {Object} registration - Service registration
   * @param {Object} context - Resolution context
   * @returns {Promise<any>} Created instance
   */
  async createWithConstructor(registration, context) {
    const Constructor = registration.implementation;
    
    // Resolve dependencies
    const dependencies = await this.resolveDependencies(registration.dependencies, context);
    
    // Merge configuration with resolved dependencies
    const config = {
      ...registration.configuration,
      ...dependencies,
      ...context
    };

    // Create instance
    return new Constructor(config);
  }

  /**
   * Resolve service dependencies
   * @private
   * @param {Array} dependencies - Dependency identifiers
   * @param {Object} context - Resolution context
   * @returns {Promise<Object>} Resolved dependencies
   */
  async resolveDependencies(dependencies, context) {
    const resolved = {};

    for (const dep of dependencies) {
      if (typeof dep === 'string') {
        // Simple dependency
        resolved[dep] = await this.resolveInternal(dep, context);
      } else if (typeof dep === 'object') {
        // Complex dependency with options
        const key = dep.key || dep.name;
        const alias = dep.as || key;
        resolved[alias] = await this.resolveInternal(key, context);
      }
    }

    return resolved;
  }

  /**
   * Try to resolve a service (returns null if not found)
   * @param {string} key - Service identifier
   * @param {Object} context - Resolution context
   * @returns {Promise<any|null>} Resolved service or null
   */
  async tryResolve(key, context = {}) {
    try {
      return await this.resolve(key, context);
    } catch (error) {
      return null;
    }
  }

  /**
   * Check if service is registered
   * @param {string} key - Service identifier
   * @returns {boolean} Registration status
   */
  isRegistered(key) {
    return this.services.has(key);
  }

  /**
   * Unregister a service
   * @param {string} key - Service identifier
   * @returns {boolean} Success status
   */
  unregister(key) {
    const registration = this.services.get(key);
    if (!registration) {
      return false;
    }

    // Execute before-destroy hooks if instance exists
    if (this.singletonInstances.has(key)) {
      const instance = this.singletonInstances.get(key);
      this.executeHooks('beforeDestroy', { registration, instance });
      this.singletonInstances.delete(key);
    }

    // Remove scoped instances
    for (const [scopeKey] of this.scopedInstances) {
      if (scopeKey.endsWith(`:${key}`)) {
        this.scopedInstances.delete(scopeKey);
      }
    }

    this.services.delete(key);
    
    console.log(`🗑️ Unregistered service: ${key}`);
    
    return true;
  }

  /**
   * Create a new scope
   * @param {string} scopeId - Scope identifier
   * @returns {Object} Scope context
   */
  createScope(scopeId = null) {
    const scope = {
      id: scopeId || this.generateScopeId(),
      createdAt: new Date(),
      parentScope: this.currentScope
    };

    return {
      scope,
      dispose: () => this.disposeScope(scope.id)
    };
  }

  /**
   * Enter a scope
   * @param {string} scopeId - Scope identifier
   */
  enterScope(scopeId) {
    this.currentScope = scopeId;
  }

  /**
   * Exit current scope
   */
  exitScope() {
    this.currentScope = null;
  }

  /**
   * Dispose a scope and its instances
   * @param {string} scopeId - Scope identifier
   */
  disposeScope(scopeId) {
    // Remove all scoped instances for this scope
    for (const [scopeKey] of this.scopedInstances) {
      if (scopeKey.startsWith(`${scopeId}:`)) {
        this.scopedInstances.delete(scopeKey);
      }
    }

    console.log(`🧹 Disposed scope: ${scopeId}`);
  }

  /**
   * Add lifecycle hook
   * @param {'beforeCreate'|'afterCreate'|'beforeDestroy'} phase - Lifecycle phase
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
   * Execute lifecycle hooks
   * @private
   * @param {string} phase - Lifecycle phase
   * @param {Object} context - Hook context
   */
  executeHooks(phase, context) {
    const hooks = this.lifecycleHooks[phase] || [];
    
    for (const hook of hooks) {
      try {
        hook(context);
      } catch (error) {
        console.error(`❌ Lifecycle hook error in ${phase}:`, error);
      }
    }
  }

  /**
   * Get container status and statistics
   * @returns {Object} Container status
   */
  getStatus() {
    const servicesByLifetime = {};
    
    for (const [key, registration] of this.services) {
      const lifetime = registration.lifetime;
      servicesByLifetime[lifetime] = (servicesByLifetime[lifetime] || 0) + 1;
    }

    return {
      metadata: { ...this.metadata },
      registeredServices: this.services.size,
      singletonInstances: this.singletonInstances.size,
      scopedInstances: this.scopedInstances.size,
      servicesByLifetime,
      currentScope: this.currentScope,
      hooksCount: Object.values(this.lifecycleHooks).reduce((sum, hooks) => sum + hooks.length, 0)
    };
  }

  /**
   * Get all registered services
   * @returns {Array} Service registrations
   */
  getRegistrations() {
    const registrations = [];
    
    for (const [key, registration] of this.services) {
      registrations.push({
        key,
        lifetime: registration.lifetime,
        metadata: registration.metadata,
        hasDependencies: registration.dependencies.length > 0,
        hasFactory: !!registration.factory,
        hasInstance: this.singletonInstances.has(key)
      });
    }
    
    return registrations;
  }

  /**
   * Validate container configuration
   * @returns {Object} Validation results
   */
  validate() {
    const issues = [];
    const warnings = [];

    // Check for missing dependencies
    for (const [key, registration] of this.services) {
      for (const dep of registration.dependencies) {
        const depKey = typeof dep === 'string' ? dep : dep.key;
        
        if (!this.services.has(depKey)) {
          issues.push(`Service '${key}' depends on unregistered service '${depKey}'`);
        }
      }
    }

    // Check for potential circular dependencies
    for (const [key] of this.services) {
      try {
        this.detectCircularDependencies(key, new Set());
      } catch (error) {
        issues.push(error.message);
      }
    }

    // Performance warnings
    if (this.services.size > 100) {
      warnings.push('Large number of services registered (>100). Consider modularization.');
    }

    return {
      valid: issues.length === 0,
      issues,
      warnings
    };
  }

  /**
   * Detect circular dependencies
   * @private
   * @param {string} key - Service key to check
   * @param {Set} visited - Visited services
   */
  detectCircularDependencies(key, visited) {
    if (visited.has(key)) {
      const cycle = Array.from(visited).join(' -> ');
      throw new Error(`Circular dependency: ${cycle} -> ${key}`);
    }

    const registration = this.services.get(key);
    if (!registration) return;

    visited.add(key);

    for (const dep of registration.dependencies) {
      const depKey = typeof dep === 'string' ? dep : dep.key;
      this.detectCircularDependencies(depKey, new Set(visited));
    }
  }

  /**
   * Clear all registrations and instances
   */
  clear() {
    this.services.clear();
    this.singletonInstances.clear();
    this.scopedInstances.clear();
    this.currentScope = null;
    
    console.log('🧹 Container cleared');
  }

  /**
   * Generate unique scope ID
   * @private
   * @returns {string} Scope ID
   */
  generateScopeId() {
    return `scope_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Create child container
   * @returns {DIContainer} Child container
   */
  createChild() {
    const child = new DIContainer();
    
    // Copy parent registrations
    for (const [key, registration] of this.services) {
      child.services.set(key, { ...registration });
    }
    
    console.log('👶 Created child container');
    
    return child;
  }

  /**
   * Dispose container and cleanup resources
   */
  dispose() {
    // Execute before-destroy hooks for all singletons
    for (const [key, instance] of this.singletonInstances) {
      const registration = this.services.get(key);
      if (registration) {
        this.executeHooks('beforeDestroy', { registration, instance });
      }
    }

    this.clear();
    
    console.log('♻️ Container disposed');
  }
}