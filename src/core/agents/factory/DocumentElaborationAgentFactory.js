/**
 * Document Elaboration Agent Factory
 * Creates and manages Document Elaboration Agents for progressive document generation
 * Integrates with the main NEXUS Agent Factory system
 */

import DocumentElaborationAgent from '../specialized/DocumentElaborationAgent.js';
import { AGENT_EVENTS } from '../events/AgentEventTypes.js';

export default class DocumentElaborationAgentFactory {
  constructor(container) {
    this.container = container;
    this.activeAgents = new Map();
    this.agentPool = [];
    this.maxPoolSize = 3; // Limited pool for resource management
    
    console.log('🏭 Document Elaboration Agent Factory initialized');
  }

  /**
   * Create a new Document Elaboration Agent
   * @param {Object} config - Agent configuration
   * @returns {Promise<DocumentElaborationAgent>} Created agent
   */
  async createAgent(config = {}) {
    try {
      // Resolve services with fallback
      let eventBus = null;
      let logger = null;
      
      try {
        eventBus = await this.container.resolve('eventBus');
        logger = await this.container.resolve('logger');
      } catch (error) {
        console.warn('⚠️ Could not resolve some services for agent creation:', error.message);
        // Agent can still be created without these services in fallback mode
      }
      
      const agentConfig = {
        ...config,
        container: this.container,
        factory: this,
        eventBus,
        logger
      };

      const agent = new DocumentElaborationAgent(agentConfig);
      
      // Initialize agent
      await agent.initialize();
      
      // Register with active agents
      this.activeAgents.set(agent.getId(), agent);
      
      // Emit creation event if event bus is available
      if (eventBus) {
        eventBus.publish(AGENT_EVENTS.AGENT_CREATED, {
          agentId: agent.getId(),
          agentType: 'DocumentElaborationAgent',
          timestamp: new Date().toISOString()
        });
      }

      console.log(`✅ Created Document Elaboration Agent: ${agent.getId()}`);
      
      return agent;
      
    } catch (error) {
      console.error('❌ Failed to create Document Elaboration Agent:', error);
      throw error;
    }
  }

  /**
   * Get or create an agent for elaboration
   * @param {Object} requirements - Elaboration requirements
   * @returns {Promise<DocumentElaborationAgent>} Agent instance
   */
  async getAgent(requirements = {}) {
    // Check if we have an available agent in pool
    if (this.agentPool.length > 0) {
      const agent = this.agentPool.pop();
      console.log(`🔄 Reusing pooled agent: ${agent.getId()}`);
      return agent;
    }

    // Create new agent if pool is empty
    return await this.createAgent(requirements);
  }

  /**
   * Release agent back to pool
   * @param {DocumentElaborationAgent} agent - Agent to release
   */
  releaseAgent(agent) {
    if (this.agentPool.length < this.maxPoolSize) {
      // Reset agent state before pooling
      agent.reset();
      this.agentPool.push(agent);
      console.log(`🔄 Agent returned to pool: ${agent.getId()}`);
    } else {
      // Shutdown agent if pool is full
      this.shutdownAgent(agent);
    }
  }

  /**
   * Shutdown an agent completely
   * @param {DocumentElaborationAgent} agent - Agent to shutdown
   */
  async shutdownAgent(agent) {
    try {
      await agent.shutdown();
      this.activeAgents.delete(agent.getId());
      
      try {
        const eventBus = await this.container.resolve('eventBus');
        eventBus.publish(AGENT_EVENTS.AGENT_SHUTDOWN, {
          agentId: agent.getId(),
          agentType: 'DocumentElaborationAgent',
          timestamp: new Date().toISOString()
        });
      } catch (eventError) {
        console.warn('⚠️ Could not publish agent shutdown event:', eventError.message);
      }
      
      console.log(`🛑 Shutdown agent: ${agent.getId()}`);
      
    } catch (error) {
      console.error(`❌ Error shutting down agent ${agent.getId()}:`, error);
    }
  }

  /**
   * Start progressive document elaboration
   * @param {Object} request - Elaboration request
   * @returns {Promise<Object>} Elaboration result
   */
  async startElaboration(request) {
    try {
      const { inputData, targetGates, context } = request;
      
      console.log('🚀 Starting document elaboration process');
      console.log(`📋 Target gates: ${targetGates?.length || 'All 50 gates'}`);
      
      // Get agent for elaboration
      const agent = await this.getAgent();
      
      // Create proper task object
      const { default: ITask } = await import('../interfaces/ITask.js');
      
      const task = new ITask({
        id: `elaboration_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        type: 'START_ELABORATION',
        description: 'Start progressive document elaboration process',
        requirements: {
          inputData,
          targetGates,
          context
        },
        createdBy: 'DocumentElaborationAgentFactory',
        priority: 'HIGH',
        expectedOutputs: ['elaborationId', 'initialDocuments'],
        successCriteria: ['Elaboration process started successfully']
      });

      // Start elaboration process
      const result = await agent.executeTask(task);

      if (result.success) {
        const elaborationId = result.metadata.elaborationId;
        console.log(`✅ Elaboration started: ${elaborationId}`);
        
        // Keep agent active for this elaboration
        this.activeAgents.set(elaborationId, agent);
        
        return {
          success: true,
          elaborationId: elaborationId,
          agent: agent,
          targetGates: result.metadata.targetGates,
          nextGate: result.metadata.nextGate,
          message: result.message
        };
      } else {
        // Release agent if start failed
        this.releaseAgent(agent);
        throw new Error(`Elaboration start failed: ${result.message || 'Unknown error'}`);
      }
      
    } catch (error) {
      console.error('❌ Failed to start elaboration:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Continue elaboration with next gate
   * @param {string} elaborationId - Elaboration ID
   * @param {string} gateId - Gate to elaborate
   * @param {Object} customInput - Optional custom input
   * @returns {Promise<Object>} Gate elaboration result
   */
  async elaborateNextGate(elaborationId, gateId, customInput = {}) {
    try {
      const agent = this.activeAgents.get(elaborationId);
      if (!agent) {
        throw new Error(`No active agent found for elaboration: ${elaborationId}`);
      }

      console.log(`🚪 Elaborating gate: ${gateId}`);
      
      // Create proper task object
      const { default: ITask } = await import('../interfaces/ITask.js');
      
      const task = new ITask({
        id: `gate_${gateId}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        type: 'ELABORATE_GATE',
        description: `Elaborate gate: ${gateId}`,
        requirements: {
          gateId,
          elaborationId,
          customInput
        },
        createdBy: 'DocumentElaborationAgentFactory',
        priority: 'HIGH',
        expectedOutputs: ['document', 'traceabilityLinks'],
        successCriteria: [`Gate ${gateId} elaborated successfully`]
      });

      const result = await agent.executeTask(task);

      // Check if elaboration is complete
      if (result.elaborationStatus === 'COMPLETED') {
        console.log(`🎉 Elaboration completed: ${elaborationId}`);
        
        // Generate final traceability report
        const traceabilityReport = await this.generateTraceabilityReport(agent, elaborationId);
        
        // Release agent back to pool
        this.activeAgents.delete(elaborationId);
        this.releaseAgent(agent);
        
        return {
          ...result,
          final: true,
          traceabilityReport
        };
      }

      return result;
      
    } catch (error) {
      console.error(`❌ Gate elaboration failed: ${gateId}`, error);
      const errorMessage = error?.message || error?.toString() || 'Unknown error occurred during gate elaboration';
      return {
        success: false,
        gateId,
        error: errorMessage
      };
    }
  }

  /**
   * Generate comprehensive traceability report
   * @param {DocumentElaborationAgent} agent - Agent instance
   * @param {string} elaborationId - Elaboration ID
   * @returns {Promise<Object>} Traceability report
   */
  async generateTraceabilityReport(agent, elaborationId) {
    try {
      const elaborationStatus = agent.getElaborationStatus();
      const elaboration = agent.elaborationHistory.get(elaborationId);
      
      if (!elaboration) {
        throw new Error('Elaboration not found');
      }

      const report = {
        elaborationId,
        generatedAt: new Date().toISOString(),
        summary: {
          totalGates: elaboration.targetGates.length,
          completedGates: elaboration.completedGates.length,
          documentsGenerated: elaboration.generatedDocuments.size,
          traceabilityLinks: elaboration.traceabilityChain.size,
          duration: elaboration.duration
        },
        documents: Array.from(elaboration.generatedDocuments.values()).map(doc => ({
          id: doc.id,
          name: doc.name,
          category: doc.category,
          phase: doc.phase,
          filePath: doc.filePath,
          wordCount: doc.wordCount,
          dependencies: doc.dependencies,
          version: doc.version
        })),
        traceabilityMatrix: Object.fromEntries(elaboration.traceabilityChain),
        phaseBreakdown: this.calculatePhaseBreakdown(elaboration),
        qualityMetrics: this.calculateQualityMetrics(elaboration)
      };

      console.log(`📊 Generated traceability report: ${elaborationId}`);
      console.log(`   - Documents: ${report.summary.documentsGenerated}`);
      console.log(`   - Traceability Links: ${report.summary.traceabilityLinks}`);
      console.log(`   - Duration: ${Math.round(report.summary.duration / 1000)}s`);

      return report;
      
    } catch (error) {
      console.error('❌ Failed to generate traceability report:', error);
      return {
        error: error.message,
        elaborationId
      };
    }
  }

  /**
   * Calculate phase breakdown metrics
   * @private
   */
  calculatePhaseBreakdown(elaboration) {
    const phases = {};
    
    for (const doc of elaboration.generatedDocuments.values()) {
      const phase = doc.category;
      if (!phases[phase]) {
        phases[phase] = {
          documents: 0,
          totalWords: 0,
          avgWordsPerDoc: 0
        };
      }
      
      phases[phase].documents++;
      phases[phase].totalWords += doc.wordCount;
      phases[phase].avgWordsPerDoc = Math.round(phases[phase].totalWords / phases[phase].documents);
    }
    
    return phases;
  }

  /**
   * Calculate quality metrics
   * @private
   */
  calculateQualityMetrics(elaboration) {
    let totalWords = 0;
    let documentsWithTraceability = 0;
    
    for (const doc of elaboration.generatedDocuments.values()) {
      totalWords += doc.wordCount;
      if (doc.traceabilityLinks && doc.traceabilityLinks.length > 0) {
        documentsWithTraceability++;
      }
    }
    
    return {
      totalWords,
      averageWordsPerDocument: Math.round(totalWords / elaboration.generatedDocuments.size),
      traceabilityCoverage: Math.round((documentsWithTraceability / elaboration.generatedDocuments.size) * 100),
      documentsPerHour: Math.round((elaboration.generatedDocuments.size / (elaboration.duration / 3600000)) * 100) / 100
    };
  }

  /**
   * Get factory status
   * @returns {Object} Factory status
   */
  getStatus() {
    return {
      activeAgents: this.activeAgents.size,
      pooledAgents: this.agentPool.length,
      maxPoolSize: this.maxPoolSize,
      totalAgentsCreated: this.activeAgents.size + this.agentPool.length,
      activeElaborations: Array.from(this.activeAgents.keys()).filter(key => 
        key.startsWith('elaboration_')
      ).length
    };
  }

  /**
   * Cleanup factory resources
   */
  async cleanup() {
    console.log('🧹 Cleaning up Document Elaboration Agent Factory');
    
    // Shutdown all active agents
    const shutdownPromises = [];
    for (const agent of this.activeAgents.values()) {
      shutdownPromises.push(this.shutdownAgent(agent));
    }
    
    // Shutdown all pooled agents
    for (const agent of this.agentPool) {
      shutdownPromises.push(this.shutdownAgent(agent));
    }
    
    await Promise.all(shutdownPromises);
    
    this.activeAgents.clear();
    this.agentPool = [];
    
    console.log('✅ Document Elaboration Agent Factory cleaned up');
  }
}