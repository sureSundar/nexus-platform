/**
 * Agent Message Interface - Command Pattern Implementation
 * Encapsulates all inter-agent communication
 */

export default class IAgentMessage {
  constructor({
    id,
    type,
    from,
    to,
    payload,
    timestamp = new Date(),
    correlationId = null,
    priority = 'NORMAL',
    ttl = null
  }) {
    this.id = id;
    this.type = type;
    this.from = from;
    this.to = to;
    this.payload = payload;
    this.timestamp = timestamp;
    this.correlationId = correlationId;
    this.priority = priority;
    this.ttl = ttl;
  }

  /**
   * Message types for type safety
   */
  static MessageTypes = {
    COMMAND: 'COMMAND',       // Request to execute an action
    QUERY: 'QUERY',          // Request for information
    EVENT: 'EVENT',          // Notification of state change
    RESPONSE: 'RESPONSE',    // Reply to a command or query
    ERROR: 'ERROR'           // Error notification
  };

  /**
   * Priority levels for message processing
   */
  static Priority = {
    CRITICAL: 'CRITICAL',
    HIGH: 'HIGH',
    NORMAL: 'NORMAL',
    LOW: 'LOW'
  };

  /**
   * Validate message structure
   * @returns {boolean}
   */
  isValid() {
    return !!(
      this.id &&
      this.type &&
      this.from &&
      this.to &&
      Object.values(IAgentMessage.MessageTypes).includes(this.type)
    );
  }

  /**
   * Check if message has expired
   * @returns {boolean}
   */
  isExpired() {
    if (!this.ttl) return false;
    return Date.now() - this.timestamp.getTime() > this.ttl;
  }

  /**
   * Create a response message to this message
   * @param {string} fromAgent - ID of responding agent
   * @param {any} responsePayload - Response data
   * @returns {IAgentMessage}
   */
  createResponse(fromAgent, responsePayload) {
    return new IAgentMessage({
      id: `${this.id}_response_${Date.now()}`,
      type: IAgentMessage.MessageTypes.RESPONSE,
      from: fromAgent,
      to: this.from,
      payload: responsePayload,
      correlationId: this.id,
      priority: this.priority
    });
  }

  /**
   * Create an error response to this message
   * @param {string} fromAgent - ID of responding agent
   * @param {Error} error - Error that occurred
   * @returns {IAgentMessage}
   */
  createErrorResponse(fromAgent, error) {
    return new IAgentMessage({
      id: `${this.id}_error_${Date.now()}`,
      type: IAgentMessage.MessageTypes.ERROR,
      from: fromAgent,
      to: this.from,
      payload: {
        error: error.message,
        stack: error.stack,
        originalMessage: this
      },
      correlationId: this.id,
      priority: IAgentMessage.Priority.HIGH
    });
  }

  /**
   * Serialize message for transmission
   * @returns {string}
   */
  serialize() {
    return JSON.stringify({
      id: this.id,
      type: this.type,
      from: this.from,
      to: this.to,
      payload: this.payload,
      timestamp: this.timestamp.toISOString(),
      correlationId: this.correlationId,
      priority: this.priority,
      ttl: this.ttl
    });
  }

  /**
   * Deserialize message from transmission
   * @param {string} data - Serialized message
   * @returns {IAgentMessage}
   */
  static deserialize(data) {
    const parsed = JSON.parse(data);
    return new IAgentMessage({
      ...parsed,
      timestamp: new Date(parsed.timestamp)
    });
  }
}