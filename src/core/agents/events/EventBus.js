/**
 * Event Bus - Observer Pattern Implementation
 * Provides event-driven communication between agents
 * Supports pub/sub, event filtering, and async processing
 */

import EventEmitter from 'events';

export default class EventBus extends EventEmitter {
  constructor() {
    super();
    
    // Event subscriptions registry
    this.subscriptions = new Map();
    
    // Event handlers with metadata
    this.handlers = new Map();
    
    // Event filters
    this.filters = new Map();
    
    // Event history for debugging and replay
    this.eventHistory = [];
    this.maxHistorySize = 10000;
    
    // Event processing queue
    this.eventQueue = [];
    this.processing = false;
    
    // Metrics
    this.metrics = {
      eventsPublished: 0,
      eventsProcessed: 0,
      subscribersCount: 0,
      averageProcessingTime: 0,
      errors: 0
    };

    // Dead letter queue for failed events
    this.deadLetterQueue = [];
    
    // Event namespaces for organization
    this.namespaces = new Set();
    
    this.initializeEventBus();
    
    console.log('📡 Event Bus initialized');
  }

  /**
   * Subscribe to events
   * @param {string|Array<string>} eventPattern - Event name or pattern
   * @param {Function} handler - Event handler function
   * @param {Object} options - Subscription options
   * @returns {string} Subscription ID
   */
  subscribe(eventPattern, handler, options = {}) {
    const subscriptionId = this.generateSubscriptionId();
    
    const subscription = {
      id: subscriptionId,
      eventPattern: Array.isArray(eventPattern) ? eventPattern : [eventPattern],
      handler,
      options: {
        once: options.once || false,
        priority: options.priority || 'NORMAL',
        filter: options.filter || null,
        context: options.context || null,
        async: options.async !== false,
        timeout: options.timeout || 30000,
        retries: options.retries || 0
      },
      subscribedAt: new Date(),
      lastTriggered: null,
      triggerCount: 0
    };

    this.subscriptions.set(subscriptionId, subscription);
    
    // Register with EventEmitter for each pattern
    for (const pattern of subscription.eventPattern) {
      this.addNamespace(this.extractNamespace(pattern));
      
      const wrappedHandler = this.wrapHandler(subscription);
      this.handlers.set(`${subscriptionId}_${pattern}`, wrappedHandler);
      super.on(pattern, wrappedHandler);
    }

    this.metrics.subscribersCount++;
    
    console.log(`📥 Subscribed to events: ${subscription.eventPattern.join(', ')} (${subscriptionId})`);
    
    return subscriptionId;
  }

  /**
   * Unsubscribe from events
   * @param {string} subscriptionId - Subscription ID to remove
   * @returns {boolean} Success status
   */
  unsubscribe(subscriptionId) {
    const subscription = this.subscriptions.get(subscriptionId);
    if (!subscription) {
      console.warn(`Subscription not found: ${subscriptionId}`);
      return false;
    }

    // Remove EventEmitter listeners
    for (const pattern of subscription.eventPattern) {
      const handlerKey = `${subscriptionId}_${pattern}`;
      const handler = this.handlers.get(handlerKey);
      if (handler) {
        super.removeListener(pattern, handler);
        this.handlers.delete(handlerKey);
      }
    }

    this.subscriptions.delete(subscriptionId);
    this.metrics.subscribersCount--;
    
    console.log(`📤 Unsubscribed: ${subscriptionId}`);
    
    return true;
  }

  /**
   * Publish an event
   * @param {string} eventName - Name of the event
   * @param {any} data - Event data
   * @param {Object} metadata - Event metadata
   */
  publish(eventName, data = null, metadata = {}) {
    const event = {
      id: this.generateEventId(),
      name: eventName,
      data,
      metadata: {
        source: metadata.source || 'unknown',
        timestamp: new Date(),
        namespace: this.extractNamespace(eventName),
        tags: metadata.tags || [],
        priority: metadata.priority || 'NORMAL',
        ...metadata
      }
    };

    this.addToHistory(event);
    this.metrics.eventsPublished++;

    // Queue for async processing
    this.queueEvent(event);

    // Also emit synchronously for immediate subscribers
    super.emit(eventName, event);
    
    console.log(`📢 Published event: ${eventName} (${event.id})`);
  }

  /**
   * Publish multiple events at once
   * @param {Array<Object>} events - Array of event objects
   */
  publishBatch(events) {
    for (const eventData of events) {
      this.publish(eventData.name, eventData.data, eventData.metadata);
    }
    
    console.log(`📦 Published batch of ${events.length} events`);
  }

  /**
   * Create an event filter
   * @param {string} filterId - Filter identifier
   * @param {Function} filterFunction - Filter function
   * @param {Object} options - Filter options
   */
  addFilter(filterId, filterFunction, options = {}) {
    this.filters.set(filterId, {
      id: filterId,
      filter: filterFunction,
      options: {
        enabled: options.enabled !== false,
        description: options.description || '',
        priority: options.priority || 0
      },
      createdAt: new Date(),
      usageCount: 0
    });

    console.log(`🔍 Added event filter: ${filterId}`);
  }

  /**
   * Remove an event filter
   * @param {string} filterId - Filter identifier
   * @returns {boolean} Success status
   */
  removeFilter(filterId) {
    const removed = this.filters.delete(filterId);
    if (removed) {
      console.log(`🗑️ Removed event filter: ${filterId}`);
    }
    return removed;
  }

  /**
   * Subscribe to events with pattern matching
   * @param {RegExp|string} pattern - Event pattern (regex or glob)
   * @param {Function} handler - Event handler
   * @param {Object} options - Subscription options
   * @returns {string} Subscription ID
   */
  subscribeToPattern(pattern, handler, options = {}) {
    const subscriptionId = this.generateSubscriptionId();
    
    const subscription = {
      id: subscriptionId,
      pattern,
      handler,
      options,
      subscribedAt: new Date(),
      matchCount: 0
    };

    // Use a special pattern subscriber
    const patternHandler = (event) => {
      if (this.matchesPattern(event.name, pattern)) {
        subscription.matchCount++;
        subscription.lastTriggered = new Date();
        
        try {
          if (options.async !== false) {
            this.executeHandlerAsync(handler, event, options);
          } else {
            handler(event);
          }
        } catch (error) {
          this.handleEventError(error, event, subscriptionId);
        }
      }
    };

    // Listen to all events for pattern matching
    this.subscriptions.set(subscriptionId, subscription);
    this.handlers.set(subscriptionId, patternHandler);
    
    // Override the emit method to check patterns
    this.on('*', patternHandler);
    
    console.log(`🎯 Subscribed to pattern: ${pattern} (${subscriptionId})`);
    
    return subscriptionId;
  }

  /**
   * Get event history
   * @param {Object} filters - History filters
   * @returns {Array} Filtered event history
   */
  getHistory(filters = {}) {
    let history = [...this.eventHistory];

    if (filters.eventName) {
      history = history.filter(event => event.name === filters.eventName);
    }

    if (filters.namespace) {
      history = history.filter(event => event.metadata.namespace === filters.namespace);
    }

    if (filters.since) {
      const sinceDate = new Date(filters.since);
      history = history.filter(event => event.metadata.timestamp >= sinceDate);
    }

    if (filters.limit) {
      history = history.slice(-filters.limit);
    }

    return history;
  }

  /**
   * Replay events from history
   * @param {Object} filters - Events to replay
   * @param {Object} options - Replay options
   */
  replayEvents(filters = {}, options = {}) {
    const eventsToReplay = this.getHistory(filters);
    
    console.log(`🔄 Replaying ${eventsToReplay.length} events`);
    
    for (const event of eventsToReplay) {
      if (options.delay) {
        setTimeout(() => {
          super.emit(event.name, event);
        }, options.delay);
      } else {
        super.emit(event.name, event);
      }
    }
  }

  /**
   * Get event bus metrics
   * @returns {Object} Current metrics
   */
  getMetrics() {
    return {
      ...this.metrics,
      activeSubscriptions: this.subscriptions.size,
      totalHandlers: this.handlers.size,
      queueSize: this.eventQueue.length,
      deadLetterQueueSize: this.deadLetterQueue.length,
      namespacesCount: this.namespaces.size,
      filtersCount: this.filters.size,
      historySize: this.eventHistory.length
    };
  }

  /**
   * Get all active subscriptions
   * @returns {Array} Subscription details
   */
  getSubscriptions() {
    const subscriptions = [];
    
    for (const [id, sub] of this.subscriptions) {
      subscriptions.push({
        id,
        eventPattern: sub.eventPattern,
        subscribedAt: sub.subscribedAt,
        lastTriggered: sub.lastTriggered,
        triggerCount: sub.triggerCount,
        options: sub.options
      });
    }
    
    return subscriptions;
  }

  /**
   * Clear event history
   */
  clearHistory() {
    this.eventHistory.length = 0;
    console.log('🧹 Event history cleared');
  }

  /**
   * Stop event processing
   */
  stop() {
    this.processing = false;
    console.log('⏹️ Event Bus stopped');
  }

  // Private methods

  /**
   * Initialize event bus
   * @private
   */
  initializeEventBus() {
    this.processing = true;
    this.startEventProcessing();
    
    // Handle uncaught errors
    this.on('error', (error) => {
      console.error('❌ Event Bus error:', error);
      this.metrics.errors++;
    });
  }

  /**
   * Wrap handler with subscription logic
   * @private
   * @param {Object} subscription - Subscription object
   * @returns {Function} Wrapped handler
   */
  wrapHandler(subscription) {
    return (event) => {
      const startTime = Date.now();
      
      try {
        // Update subscription stats
        subscription.lastTriggered = new Date();
        subscription.triggerCount++;

        // Apply filters
        if (!this.passesFilters(event, subscription)) {
          return;
        }

        // Execute handler
        if (subscription.options.async) {
          this.executeHandlerAsync(subscription.handler, event, subscription.options);
        } else {
          subscription.handler(event);
        }

        // Remove if once-only subscription
        if (subscription.options.once) {
          this.unsubscribe(subscription.id);
        }

        // Update metrics
        this.updateMetrics(true, Date.now() - startTime);

      } catch (error) {
        this.handleEventError(error, event, subscription.id);
        this.updateMetrics(false, Date.now() - startTime);
      }
    };
  }

  /**
   * Execute handler asynchronously
   * @private
   * @param {Function} handler - Handler function
   * @param {Object} event - Event data
   * @param {Object} options - Execution options
   */
  async executeHandlerAsync(handler, event, options) {
    try {
      if (options.timeout) {
        await this.executeWithTimeout(handler, event, options.timeout);
      } else {
        await handler(event);
      }
    } catch (error) {
      if (options.retries > 0) {
        console.warn(`🔄 Retrying handler execution (${options.retries} attempts left)`);
        options.retries--;
        setTimeout(() => {
          this.executeHandlerAsync(handler, event, options);
        }, 1000);
      } else {
        throw error;
      }
    }
  }

  /**
   * Execute handler with timeout
   * @private
   * @param {Function} handler - Handler function
   * @param {Object} event - Event data
   * @param {number} timeout - Timeout in milliseconds
   * @returns {Promise}
   */
  executeWithTimeout(handler, event, timeout) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        reject(new Error(`Handler timeout after ${timeout}ms`));
      }, timeout);

      Promise.resolve(handler(event))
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
   * Check if event passes filters
   * @private
   * @param {Object} event - Event data
   * @param {Object} subscription - Subscription object
   * @returns {boolean}
   */
  passesFilters(event, subscription) {
    // Check subscription-specific filter
    if (subscription.options.filter) {
      try {
        if (!subscription.options.filter(event)) {
          return false;
        }
      } catch (error) {
        console.error('❌ Subscription filter error:', error);
        return false;
      }
    }

    // Check global filters
    for (const [filterId, filterData] of this.filters) {
      if (filterData.options.enabled) {
        try {
          filterData.usageCount++;
          if (!filterData.filter(event)) {
            return false;
          }
        } catch (error) {
          console.error(`❌ Global filter error (${filterId}):`, error);
          return false;
        }
      }
    }

    return true;
  }

  /**
   * Handle event processing errors
   * @private
   * @param {Error} error - Error that occurred
   * @param {Object} event - Event being processed
   * @param {string} subscriptionId - Subscription that failed
   */
  handleEventError(error, event, subscriptionId) {
    console.error(`❌ Event handler error (${subscriptionId}):`, error);
    
    this.metrics.errors++;
    
    // Add to dead letter queue
    this.deadLetterQueue.push({
      error: error.message,
      event,
      subscriptionId,
      timestamp: new Date()
    });

    // Emit error event
    this.emit('event:error', {
      error,
      event,
      subscriptionId
    });
  }

  /**
   * Add event to history
   * @private
   * @param {Object} event - Event to add
   */
  addToHistory(event) {
    this.eventHistory.push(event);
    
    // Trim history if too large
    if (this.eventHistory.length > this.maxHistorySize) {
      this.eventHistory.shift();
    }
  }

  /**
   * Queue event for async processing
   * @private
   * @param {Object} event - Event to queue
   */
  queueEvent(event) {
    this.eventQueue.push({
      event,
      queuedAt: new Date()
    });
  }

  /**
   * Start event processing loop
   * @private
   */
  startEventProcessing() {
    const processQueue = async () => {
      while (this.processing) {
        if (this.eventQueue.length > 0) {
          const { event } = this.eventQueue.shift();
          this.metrics.eventsProcessed++;
          
          // Process any queued async operations here
          // For now, just track the metric
        } else {
          await new Promise(resolve => setTimeout(resolve, 10));
        }
      }
    };

    processQueue().catch(error => {
      console.error('❌ Event processing loop error:', error);
    });
  }

  /**
   * Update metrics
   * @private
   * @param {boolean} success - Whether processing was successful
   * @param {number} processingTime - Processing time in milliseconds
   */
  updateMetrics(success, processingTime) {
    // Update average processing time
    const currentAvg = this.metrics.averageProcessingTime;
    const totalEvents = this.metrics.eventsProcessed + 1;
    this.metrics.averageProcessingTime = 
      (currentAvg * (totalEvents - 1) + processingTime) / totalEvents;
  }

  /**
   * Extract namespace from event name
   * @private
   * @param {string} eventName - Event name
   * @returns {string} Namespace
   */
  extractNamespace(eventName) {
    const parts = eventName.split(':');
    return parts.length > 1 ? parts[0] : 'default';
  }

  /**
   * Add namespace to registry
   * @private
   * @param {string} namespace - Namespace to add
   */
  addNamespace(namespace) {
    this.namespaces.add(namespace);
  }

  /**
   * Check if event name matches pattern
   * @private
   * @param {string} eventName - Event name
   * @param {RegExp|string} pattern - Pattern to match
   * @returns {boolean}
   */
  matchesPattern(eventName, pattern) {
    if (pattern instanceof RegExp) {
      return pattern.test(eventName);
    }
    
    if (typeof pattern === 'string') {
      // Simple glob-style matching
      const regexPattern = pattern
        .replace(/\*/g, '.*')
        .replace(/\?/g, '.');
      return new RegExp(`^${regexPattern}$`).test(eventName);
    }
    
    return false;
  }

  /**
   * Generate unique subscription ID
   * @private
   * @returns {string}
   */
  generateSubscriptionId() {
    return `sub_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Generate unique event ID
   * @private
   * @returns {string}
   */
  generateEventId() {
    return `evt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}