/**
 * Command Bus - Command Pattern Implementation
 * Handles all inter-agent communication using command objects
 * Provides loose coupling and extensible message handling
 */

import IAgentMessage from '../interfaces/IAgentMessage.js';
import EventEmitter from 'events';

export default class CommandBus extends EventEmitter {
  constructor() {
    super();
    
    // Command handlers registry
    this.commandHandlers = new Map();
    
    // Message routing table
    this.routingTable = new Map();
    
    // Message queue for async processing
    this.messageQueue = [];
    this.processing = false;
    
    // Command history for debugging and replay
    this.commandHistory = [];
    this.maxHistorySize = 1000;
    
    // Middleware functions
    this.middleware = [];
    
    // Metrics
    this.metrics = {
      messagesProcessed: 0,
      commandsExecuted: 0,
      errors: 0,
      averageProcessingTime: 0
    };

    // Start message processing
    this.startProcessing();
    
    console.log('📨 Command Bus initialized');
  }

  /**
   * Register a command handler
   * @param {string} commandType - Type of command to handle
   * @param {Function} handler - Handler function
   * @param {Object} options - Handler options
   */
  registerCommandHandler(commandType, handler, options = {}) {
    if (typeof handler !== 'function') {
      throw new Error('Handler must be a function');
    }

    this.commandHandlers.set(commandType, {
      handler,
      options: {
        async: options.async !== false, // Default to async
        timeout: options.timeout || 30000,
        retries: options.retries || 0,
        priority: options.priority || 'NORMAL'
      }
    });

    console.log(`📋 Registered command handler: ${commandType}`);
  }

  /**
   * Send a command message
   * @param {IAgentMessage} message - Command message to send
   * @returns {Promise<IAgentMessage|null>} Response message if any
   */
  async sendCommand(message) {
    if (!message || !message.isValid()) {
      throw new Error('Invalid message');
    }

    if (message.type !== IAgentMessage.MessageTypes.COMMAND) {
      throw new Error('Message must be of type COMMAND');
    }

    return this.processMessage(message);
  }

  /**
   * Send a query message
   * @param {IAgentMessage} message - Query message to send
   * @returns {Promise<IAgentMessage>} Response message
   */
  async sendQuery(message) {
    if (!message || !message.isValid()) {
      throw new Error('Invalid message');
    }

    if (message.type !== IAgentMessage.MessageTypes.QUERY) {
      throw new Error('Message must be of type QUERY');
    }

    return this.processMessage(message);
  }

  /**
   * Publish an event message
   * @param {IAgentMessage} message - Event message to publish
   */
  publishEvent(message) {
    if (!message || !message.isValid()) {
      throw new Error('Invalid message');
    }

    if (message.type !== IAgentMessage.MessageTypes.EVENT) {
      throw new Error('Message must be of type EVENT');
    }

    // Events are processed asynchronously
    this.queueMessage(message);
    
    // Also emit as EventEmitter event for subscribers
    this.emit('event', message);
  }

  /**
   * Register agent for message routing
   * @param {string} agentId - Agent ID
   * @param {Function} messageHandler - Agent's message handler
   * @param {Array<string>} messageTypes - Types of messages this agent handles
   */
  registerAgent(agentId, messageHandler, messageTypes = []) {
    this.routingTable.set(agentId, {
      handler: messageHandler,
      messageTypes,
      registeredAt: new Date()
    });

    console.log(`🎯 Registered agent for routing: ${agentId}`);
  }

  /**
   * Unregister agent from message routing
   * @param {string} agentId - Agent ID to unregister
   */
  unregisterAgent(agentId) {
    this.routingTable.delete(agentId);
    console.log(`🗑️ Unregistered agent: ${agentId}`);
  }

  /**
   * Add middleware function
   * @param {Function} middleware - Middleware function
   */
  addMiddleware(middleware) {
    if (typeof middleware !== 'function') {
      throw new Error('Middleware must be a function');
    }
    
    this.middleware.push(middleware);
    console.log('🔧 Added middleware to command bus');
  }

  /**
   * Process a message through the command bus
   * @private
   * @param {IAgentMessage} message - Message to process
   * @returns {Promise<IAgentMessage|null>}
   */
  async processMessage(message) {
    const startTime = Date.now();
    
    try {
      // Apply middleware
      const processedMessage = await this.applyMiddleware(message);
      
      // Route message to appropriate handler
      const response = await this.routeMessage(processedMessage);
      
      // Update metrics
      this.updateMetrics(true, Date.now() - startTime);
      
      // Add to history
      this.addToHistory(processedMessage, response);
      
      return response;
      
    } catch (error) {
      this.metrics.errors++;
      console.error('❌ Command processing error:', error);
      
      // Create error response
      const errorResponse = message.createErrorResponse('CommandBus', error);
      this.addToHistory(message, errorResponse, error);
      
      throw error;
    }
  }

  /**
   * Route message to appropriate handler
   * @private
   * @param {IAgentMessage} message - Message to route
   * @returns {Promise<IAgentMessage|null>}
   */
  async routeMessage(message) {
    // Try specific agent routing first
    if (typeof message.to === 'string') {
      return this.routeToAgent(message);
    }
    
    // Try command handler routing
    if (message.type === IAgentMessage.MessageTypes.COMMAND) {
      return this.routeToCommandHandler(message);
    }
    
    // Broadcast to multiple agents
    if (Array.isArray(message.to)) {
      return this.routeToMultipleAgents(message);
    }
    
    throw new Error(`No routing found for message ${message.id}`);
  }

  /**
   * Route message to specific agent
   * @private
   * @param {IAgentMessage} message - Message to route
   * @returns {Promise<IAgentMessage|null>}
   */
  async routeToAgent(message) {
    const agentEntry = this.routingTable.get(message.to);
    if (!agentEntry) {
      throw new Error(`Agent not found: ${message.to}`);
    }

    return await agentEntry.handler(message);
  }

  /**
   * Route message to command handler
   * @private
   * @param {IAgentMessage} message - Command message
   * @returns {Promise<IAgentMessage|null>}
   */
  async routeToCommandHandler(message) {
    const { command } = message.payload;
    if (!command) {
      throw new Error('Command message must have command in payload');
    }

    const handlerEntry = this.commandHandlers.get(command);
    if (!handlerEntry) {
      throw new Error(`No handler registered for command: ${command}`);
    }

    const { handler, options } = handlerEntry;

    // Execute with timeout if specified
    if (options.timeout) {
      return this.executeWithTimeout(handler, message, options.timeout);
    }

    return await handler(message);
  }

  /**
   * Route message to multiple agents
   * @private
   * @param {IAgentMessage} message - Message to route
   * @returns {Promise<Array<IAgentMessage>>}
   */
  async routeToMultipleAgents(message) {
    const responses = [];
    const promises = [];

    for (const agentId of message.to) {
      const agentEntry = this.routingTable.get(agentId);
      if (agentEntry) {
        promises.push(
          agentEntry.handler(message)
            .then(response => ({ agentId, response, success: true }))
            .catch(error => ({ agentId, error: error.message, success: false }))
        );
      }
    }

    const results = await Promise.all(promises);
    
    // Collect successful responses
    for (const result of results) {
      if (result.success && result.response) {
        responses.push(result.response);
      }
    }

    return responses;
  }

  /**
   * Execute handler with timeout
   * @private
   * @param {Function} handler - Handler function
   * @param {IAgentMessage} message - Message to handle
   * @param {number} timeout - Timeout in milliseconds
   * @returns {Promise<IAgentMessage|null>}
   */
  async executeWithTimeout(handler, message, timeout) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        reject(new Error(`Command handler timeout after ${timeout}ms`));
      }, timeout);

      handler(message)
        .then(result => {
          clearTimeout(timer);
          resolve(result);
        })
        .catch(error => {
          clearTimeout(timer);
          reject(error);
        });
    });
  }

  /**
   * Apply middleware to message
   * @private
   * @param {IAgentMessage} message - Message to process
   * @returns {Promise<IAgentMessage>}
   */
  async applyMiddleware(message) {
    let processedMessage = message;

    for (const middleware of this.middleware) {
      try {
        processedMessage = await middleware(processedMessage) || processedMessage;
      } catch (error) {
        console.error('❌ Middleware error:', error);
        throw error;
      }
    }

    return processedMessage;
  }

  /**
   * Queue message for async processing
   * @private
   * @param {IAgentMessage} message - Message to queue
   */
  queueMessage(message) {
    this.messageQueue.push({
      message,
      queuedAt: new Date()
    });
  }

  /**
   * Start message processing loop
   * @private
   */
  startProcessing() {
    this.processing = true;
    
    const processQueue = async () => {
      while (this.processing) {
        if (this.messageQueue.length > 0) {
          const { message } = this.messageQueue.shift();
          
          try {
            await this.processMessage(message);
          } catch (error) {
            console.error('❌ Queued message processing error:', error);
          }
        } else {
          // Wait a bit before checking queue again
          await new Promise(resolve => setTimeout(resolve, 10));
        }
      }
    };

    // Start processing in background
    processQueue().catch(error => {
      console.error('❌ Message processing loop error:', error);
    });
  }

  /**
   * Stop message processing
   */
  stopProcessing() {
    this.processing = false;
    console.log('⏹️ Command Bus processing stopped');
  }

  /**
   * Add message to history
   * @private
   * @param {IAgentMessage} message - Original message
   * @param {IAgentMessage|null} response - Response message
   * @param {Error} error - Error if any
   */
  addToHistory(message, response, error = null) {
    this.commandHistory.push({
      id: message.id,
      timestamp: new Date(),
      message: {
        type: message.type,
        from: message.from,
        to: message.to,
        correlationId: message.correlationId
      },
      response: response ? {
        type: response.type,
        from: response.from,
        success: !error
      } : null,
      error: error ? error.message : null
    });

    // Trim history if too large
    if (this.commandHistory.length > this.maxHistorySize) {
      this.commandHistory.shift();
    }
  }

  /**
   * Update metrics
   * @private
   * @param {boolean} success - Whether processing was successful
   * @param {number} processingTime - Processing time in milliseconds
   */
  updateMetrics(success, processingTime) {
    this.metrics.messagesProcessed++;
    
    if (success) {
      this.metrics.commandsExecuted++;
    }

    // Update average processing time
    const currentAvg = this.metrics.averageProcessingTime;
    const totalMessages = this.metrics.messagesProcessed;
    this.metrics.averageProcessingTime = 
      (currentAvg * (totalMessages - 1) + processingTime) / totalMessages;
  }

  /**
   * Get command bus status
   * @returns {Object}
   */
  getStatus() {
    return {
      processing: this.processing,
      queueSize: this.messageQueue.length,
      registeredAgents: this.routingTable.size,
      registeredCommands: this.commandHandlers.size,
      middlewareCount: this.middleware.length,
      historySize: this.commandHistory.length,
      metrics: { ...this.metrics }
    };
  }

  /**
   * Get command history
   * @param {number} limit - Maximum number of entries to return
   * @returns {Array}
   */
  getHistory(limit = 100) {
    return this.commandHistory.slice(-limit);
  }

  /**
   * Clear command history
   */
  clearHistory() {
    this.commandHistory.length = 0;
    console.log('🧹 Command history cleared');
  }

  /**
   * Reset metrics
   */
  resetMetrics() {
    this.metrics = {
      messagesProcessed: 0,
      commandsExecuted: 0,
      errors: 0,
      averageProcessingTime: 0
    };
    console.log('📊 Metrics reset');
  }
}