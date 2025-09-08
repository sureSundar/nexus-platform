/**
 * AI Service Manager - Strategy Pattern Context
 * Manages multiple AI service strategies with automatic fallback
 * Implements load balancing, circuit breaker, and cost optimization
 */

import { OpenAIStrategy, ClaudeStrategy, ClaudeCodeStrategy, OllamaStrategy, FallbackStrategy } from './AIServiceStrategy.js';

export default class AIServiceManager {
  constructor(config = {}) {
    // Available strategies
    this.strategies = new Map();
    
    // Strategy priority and routing
    this.defaultStrategy = null;
    this.fallbackStrategy = new FallbackStrategy();
    this.strategyOrder = [];
    
    // Circuit breaker pattern
    this.circuitBreakers = new Map();
    
    // Load balancing
    this.loadBalancer = {
      enabled: config.loadBalancing || false,
      algorithm: config.balancingAlgorithm || 'round_robin', // round_robin, least_cost, least_latency
      currentIndex: 0
    };
    
    // Cost optimization
    this.costOptimization = {
      enabled: config.costOptimization || false,
      dailyBudget: config.dailyBudget || 100,
      currentSpend: 0,
      lastReset: new Date()
    };
    
    // Performance monitoring
    this.performance = {
      requests: 0,
      successful: 0,
      failed: 0,
      totalLatency: 0,
      totalCost: 0
    };
    
    // Request routing rules
    this.routingRules = [];
    
    this.initializeStrategies(config);
    this.initializeCircuitBreakers();
    
    // Test all connections
    this.testAllConnections();
    
    console.log('🧠 AI Service Manager initialized');
  }

  /**
   * Initialize AI service strategies
   * @private
   * @param {Object} config - Configuration object
   */
  initializeStrategies(config) {
    // Initialize OpenAI strategy
    if (config.openai !== false) {
      const openaiStrategy = new OpenAIStrategy(config.openai || {});
      this.strategies.set('openai', openaiStrategy);
      console.log('🤖 OpenAI strategy initialized with API key:', !!config.openai?.apiKey);
    }
    
    // Initialize Claude strategy
    if (config.claude !== false) {
      const claudeStrategy = new ClaudeStrategy(config.claude || {});
      this.strategies.set('claude', claudeStrategy);
    }
    
    // Initialize Claude Code strategy
    if (config.claudeCode !== false) {
      const claudeCodeStrategy = new ClaudeCodeStrategy(config.claudeCode || {});
      this.strategies.set('claude-code', claudeCodeStrategy);
      console.log('🔧 Claude Code strategy initialized with subscription access');
    }
    
    // Initialize Ollama strategy
    if (config.ollama !== false) {
      const ollamaStrategy = new OllamaStrategy(config.ollama || {});
      this.strategies.set('ollama', ollamaStrategy);
    }
    
    // Set default strategy priority
    this.strategyOrder = config.strategyOrder || ['claude-code', 'claude', 'openai', 'ollama'];
    this.defaultStrategy = this.strategyOrder[0];
    
    console.log(`🎯 Initialized ${this.strategies.size} AI strategies`);
  }

  /**
   * Initialize circuit breakers for each strategy
   * @private
   */
  initializeCircuitBreakers() {
    for (const [name, strategy] of this.strategies) {
      this.circuitBreakers.set(name, {
        state: 'CLOSED', // CLOSED, OPEN, HALF_OPEN
        failures: 0,
        lastFailure: null,
        threshold: 5, // Failures before opening
        timeout: 60000, // Time before retry (ms)
        successThreshold: 2 // Successes needed to close from half-open
      });
    }
  }

  /**
   * Test all AI service connections
   * @private
   */
  async testAllConnections() {
    console.log('🔍 Testing AI service connections...');
    
    for (const [name, strategy] of this.strategies) {
      try {
        const isConnected = await strategy.testConnection();
        const circuitBreaker = this.circuitBreakers.get(name);
        
        if (!isConnected && circuitBreaker) {
          circuitBreaker.state = 'OPEN';
          circuitBreaker.failures = circuitBreaker.threshold;
          circuitBreaker.lastFailure = Date.now();
          console.log(`❌ ${name} connection failed - circuit breaker opened`);
        } else {
          console.log(`✅ ${name} connection successful`);
        }
      } catch (error) {
        console.error(`❌ Error testing ${name} connection:`, error.message);
      }
    }
  }

  /**
   * Add a custom AI strategy
   * @param {string} name - Strategy name
   * @param {IAIServiceStrategy} strategy - Strategy instance
   * @param {Object} options - Strategy options
   */
  addStrategy(name, strategy, options = {}) {
    this.strategies.set(name, strategy);
    
    // Initialize circuit breaker
    this.circuitBreakers.set(name, {
      state: 'CLOSED',
      failures: 0,
      lastFailure: null,
      threshold: options.failureThreshold || 5,
      timeout: options.timeout || 60000,
      successThreshold: options.successThreshold || 2
    });
    
    // Add to strategy order if requested
    if (options.priority !== undefined) {
      this.strategyOrder.splice(options.priority, 0, name);
    } else {
      this.strategyOrder.push(name);
    }
    
    console.log(`✅ Added AI strategy: ${name}`);
  }

  /**
   * Remove an AI strategy
   * @param {string} name - Strategy name
   * @returns {boolean} Success status
   */
  removeStrategy(name) {
    const removed = this.strategies.delete(name);
    this.circuitBreakers.delete(name);
    
    // Remove from strategy order
    const index = this.strategyOrder.indexOf(name);
    if (index !== -1) {
      this.strategyOrder.splice(index, 1);
    }
    
    // Update default if needed
    if (this.defaultStrategy === name && this.strategyOrder.length > 0) {
      this.defaultStrategy = this.strategyOrder[0];
    }
    
    if (removed) {
      console.log(`🗑️ Removed AI strategy: ${name}`);
    }
    
    return removed;
  }

  /**
   * Generate text completion using best available strategy
   * @param {string} prompt - Input prompt
   * @param {Object} options - Generation options
   * @returns {Promise<Object>}
   */
  async generateCompletion(prompt, options = {}) {
    return this.executeWithFallback('generateCompletion', [prompt, options], options);
  }

  /**
   * Generate chat response using best available strategy
   * @param {Array} messages - Chat messages
   * @param {Object} options - Generation options
   * @returns {Promise<Object>}
   */
  async generateChatResponse(messages, options = {}) {
    return this.executeWithFallback('generateChatResponse', [messages, options], options);
  }

  /**
   * Generate embeddings using best available strategy
   * @param {string|Array<string>} input - Text to embed
   * @param {Object} options - Embedding options
   * @returns {Promise<Array<number>|Array<Array<number>>>}
   */
  async generateEmbeddings(input, options = {}) {
    return this.executeWithFallback('generateEmbeddings', [input, options], options);
  }

  /**
   * Generate response using system and user prompts (convenience method)
   * Maps to generateChatResponse with proper message format
   * @param {string} systemPrompt - System prompt for context
   * @param {string} userPrompt - User prompt/request
   * @param {Object} options - Generation options
   * @returns {Promise<Object>}
   */
  async generateResponse(systemPrompt, userPrompt, options = {}) {
    const messages = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ];
    return this.generateChatResponse(messages, options);
  }

  /**
   * Execute request with automatic fallback
   * @private
   * @param {string} method - Method to call
   * @param {Array} args - Method arguments
   * @param {Object} options - Request options
   * @returns {Promise<any>}
   */
  async executeWithFallback(method, args, options = {}) {
    const startTime = Date.now();
    this.performance.requests++;
    
    try {
      // Check daily budget
      if (this.costOptimization.enabled && this.isOverBudget()) {
        console.warn('💰 Daily budget exceeded, using fallback strategy');
        return await this.fallbackStrategy[method](...args);
      }
      
      // Select strategy based on options or routing rules
      const strategy = this.selectStrategy(method, args, options);
      
      if (!strategy) {
        console.warn('⚠️ No available strategy, using fallback');
        return await this.fallbackStrategy[method](...args);
      }
      
      // Execute with selected strategy
      const result = await this.executeWithStrategy(strategy.name, method, args);
      
      // Update performance metrics
      this.updatePerformanceMetrics(true, Date.now() - startTime, result.latency, result.cost || 0);
      
      return result;
      
    } catch (error) {
      this.updatePerformanceMetrics(false, Date.now() - startTime, 0, 0);
      
      console.error(`❌ AI request failed: ${error.message}`);
      
      // Try fallback strategy
      try {
        const fallbackResult = await this.fallbackStrategy[method](...args);
        fallbackResult.usedFallback = true;
        return fallbackResult;
      } catch (fallbackError) {
        throw new Error(`All AI strategies failed: ${error.message}`);
      }
    }
  }

  /**
   * Execute request with specific strategy
   * @private
   * @param {string} strategyName - Strategy to use
   * @param {string} method - Method to call
   * @param {Array} args - Method arguments
   * @returns {Promise<any>}
   */
  async executeWithStrategy(strategyName, method, args) {
    const strategy = this.strategies.get(strategyName);
    const circuitBreaker = this.circuitBreakers.get(strategyName);
    
    // Check circuit breaker
    if (circuitBreaker.state === 'OPEN') {
      if (Date.now() - circuitBreaker.lastFailure < circuitBreaker.timeout) {
        throw new Error(`Circuit breaker OPEN for ${strategyName}`);
      } else {
        // Try to move to half-open state
        circuitBreaker.state = 'HALF_OPEN';
        console.log(`🔄 Circuit breaker HALF_OPEN for ${strategyName}`);
      }
    }
    
    try {
      const result = await strategy[method](...args);
      
      // Update circuit breaker on success
      if (circuitBreaker.state === 'HALF_OPEN') {
        circuitBreaker.successThreshold--;
        if (circuitBreaker.successThreshold <= 0) {
          circuitBreaker.state = 'CLOSED';
          circuitBreaker.failures = 0;
          console.log(`✅ Circuit breaker CLOSED for ${strategyName}`);
        }
      } else if (circuitBreaker.state === 'CLOSED') {
        circuitBreaker.failures = Math.max(0, circuitBreaker.failures - 1);
      }
      
      return result;
      
    } catch (error) {
      // Update circuit breaker on failure
      circuitBreaker.failures++;
      circuitBreaker.lastFailure = Date.now();
      
      if (circuitBreaker.failures >= circuitBreaker.threshold) {
        circuitBreaker.state = 'OPEN';
        console.warn(`🚨 Circuit breaker OPEN for ${strategyName} (${circuitBreaker.failures} failures)`);
      }
      
      throw error;
    }
  }

  /**
   * Select best strategy for request
   * @private
   * @param {string} method - Method to call
   * @param {Array} args - Method arguments
   * @param {Object} options - Request options
   * @returns {Object|null} Selected strategy info
   */
  selectStrategy(method, args, options) {
    // Check for explicit strategy preference
    if (options.preferredStrategy) {
      const strategy = this.strategies.get(options.preferredStrategy);
      const circuitBreaker = this.circuitBreakers.get(options.preferredStrategy);
      
      if (strategy && circuitBreaker.state !== 'OPEN') {
        return { name: options.preferredStrategy, strategy };
      }
    }
    
    // Apply routing rules
    for (const rule of this.routingRules) {
      if (rule.condition(method, args, options)) {
        const strategy = this.strategies.get(rule.strategy);
        const circuitBreaker = this.circuitBreakers.get(rule.strategy);
        
        if (strategy && circuitBreaker.state !== 'OPEN') {
          return { name: rule.strategy, strategy };
        }
      }
    }
    
    // Use load balancing if enabled
    if (this.loadBalancer.enabled) {
      return this.selectByLoadBalancing();
    }
    
    // Use default strategy order
    for (const strategyName of this.strategyOrder) {
      const strategy = this.strategies.get(strategyName);
      const circuitBreaker = this.circuitBreakers.get(strategyName);
      
      if (strategy && circuitBreaker.state !== 'OPEN') {
        console.log(`✅ Selected AI strategy: ${strategyName}`);
        return { name: strategyName, strategy };
      } else if (strategy && circuitBreaker.state === 'OPEN') {
        console.log(`⚠️ Skipping ${strategyName} - circuit breaker is OPEN`);
      } else {
        console.log(`⚠️ Strategy ${strategyName} not available`);
      }
    }
    
    return null;
  }

  /**
   * Select strategy using load balancing
   * @private
   * @returns {Object|null} Selected strategy info
   */
  selectByLoadBalancing() {
    const availableStrategies = this.getAvailableStrategies();
    
    if (availableStrategies.length === 0) {
      return null;
    }
    
    switch (this.loadBalancer.algorithm) {
      case 'round_robin':
        return this.selectRoundRobin(availableStrategies);
        
      case 'least_cost':
        return this.selectLeastCost(availableStrategies);
        
      case 'least_latency':
        return this.selectLeastLatency(availableStrategies);
        
      default:
        return availableStrategies[0];
    }
  }

  /**
   * Get available strategies (circuit breaker not OPEN)
   * @private
   * @returns {Array} Available strategies
   */
  getAvailableStrategies() {
    const available = [];
    
    for (const strategyName of this.strategyOrder) {
      const strategy = this.strategies.get(strategyName);
      const circuitBreaker = this.circuitBreakers.get(strategyName);
      
      if (strategy && circuitBreaker.state !== 'OPEN') {
        available.push({ name: strategyName, strategy });
      }
    }
    
    return available;
  }

  /**
   * Round robin strategy selection
   * @private
   * @param {Array} strategies - Available strategies
   * @returns {Object} Selected strategy
   */
  selectRoundRobin(strategies) {
    const selected = strategies[this.loadBalancer.currentIndex % strategies.length];
    this.loadBalancer.currentIndex++;
    return selected;
  }

  /**
   * Least cost strategy selection
   * @private
   * @param {Array} strategies - Available strategies
   * @returns {Object} Selected strategy
   */
  selectLeastCost(strategies) {
    return strategies.reduce((least, current) => {
      const leastStats = least.strategy.getUsageStats();
      const currentStats = current.strategy.getUsageStats();
      
      return currentStats.averageCostPerRequest < leastStats.averageCostPerRequest ? 
        current : least;
    });
  }

  /**
   * Least latency strategy selection
   * @private
   * @param {Array} strategies - Available strategies
   * @returns {Object} Selected strategy
   */
  selectLeastLatency(strategies) {
    return strategies.reduce((least, current) => {
      const leastStats = least.strategy.getUsageStats();
      const currentStats = current.strategy.getUsageStats();
      
      const leastLatency = leastStats.averageLatency || Infinity;
      const currentLatency = currentStats.averageLatency || Infinity;
      
      return currentLatency < leastLatency ? current : least;
    });
  }

  /**
   * Add routing rule
   * @param {Function} condition - Rule condition function
   * @param {string} strategy - Strategy to use when condition matches
   * @param {Object} metadata - Rule metadata
   */
  addRoutingRule(condition, strategy, metadata = {}) {
    this.routingRules.push({
      condition,
      strategy,
      metadata: {
        name: metadata.name || 'Custom Rule',
        description: metadata.description || '',
        priority: metadata.priority || 0,
        ...metadata
      }
    });
    
    // Sort by priority
    this.routingRules.sort((a, b) => b.metadata.priority - a.metadata.priority);
    
    console.log(`📋 Added routing rule: ${metadata.name || 'Custom Rule'}`);
  }

  /**
   * Test all strategy connections
   * @returns {Promise<Object>} Connection test results
   */
  async testAllConnections() {
    const results = {};
    
    for (const [name, strategy] of this.strategies) {
      try {
        const isConnected = await strategy.testConnection();
        results[name] = {
          connected: isConnected,
          circuitBreakerState: this.circuitBreakers.get(name).state
        };
      } catch (error) {
        results[name] = {
          connected: false,
          error: error.message,
          circuitBreakerState: this.circuitBreakers.get(name).state
        };
      }
    }
    
    return results;
  }

  /**
   * Get comprehensive status
   * @returns {Object} Status information
   */
  getStatus() {
    const strategyStats = {};
    
    for (const [name, strategy] of this.strategies) {
      strategyStats[name] = {
        ...strategy.getUsageStats(),
        circuitBreaker: { ...this.circuitBreakers.get(name) },
        configuration: strategy.getConfiguration()
      };
    }
    
    return {
      performance: { ...this.performance },
      strategies: strategyStats,
      loadBalancer: { ...this.loadBalancer },
      costOptimization: { ...this.costOptimization },
      routingRules: this.routingRules.length,
      defaultStrategy: this.defaultStrategy,
      strategyOrder: [...this.strategyOrder]
    };
  }

  /**
   * Reset all circuit breakers
   */
  resetCircuitBreakers() {
    for (const [name, circuitBreaker] of this.circuitBreakers) {
      circuitBreaker.state = 'CLOSED';
      circuitBreaker.failures = 0;
      circuitBreaker.lastFailure = null;
    }
    
    console.log('🔄 All circuit breakers reset');
  }

  /**
   * Update performance metrics
   * @private
   * @param {boolean} success - Whether request was successful
   * @param {number} totalTime - Total request time
   * @param {number} strategyLatency - Strategy-specific latency
   * @param {number} cost - Request cost
   */
  updatePerformanceMetrics(success, totalTime, strategyLatency, cost) {
    if (success) {
      this.performance.successful++;
    } else {
      this.performance.failed++;
    }
    
    this.performance.totalLatency += totalTime;
    this.performance.totalCost += cost;
    
    // Update daily cost tracking
    this.costOptimization.currentSpend += cost;
    
    // Reset daily spend if new day
    const now = new Date();
    if (now.toDateString() !== this.costOptimization.lastReset.toDateString()) {
      this.costOptimization.currentSpend = cost;
      this.costOptimization.lastReset = now;
    }
  }

  /**
   * Check if over daily budget
   * @private
   * @returns {boolean}
   */
  isOverBudget() {
    return this.costOptimization.currentSpend >= this.costOptimization.dailyBudget;
  }

  /**
   * Get average latency
   * @returns {number}
   */
  getAverageLatency() {
    return this.performance.requests > 0 ? 
      this.performance.totalLatency / this.performance.requests : 0;
  }

  /**
   * Get success rate
   * @returns {number}
   */
  getSuccessRate() {
    return this.performance.requests > 0 ? 
      (this.performance.successful / this.performance.requests) * 100 : 0;
  }
}