/**
 * Document Elaboration Service
 * High-level service interface for progressive document elaboration
 * Integrates Document Elaboration Agent with NEXUS platform
 */

import DocumentElaborationAgentFactory from '../core/agents/factory/DocumentElaborationAgentFactory.js';
import { ELABORATION_EVENTS } from '../core/agents/specialized/DocumentElaborationAgent.js';

export default class DocumentElaborationService {
  constructor(container) {
    this.container = container;
    this.agentFactory = new DocumentElaborationAgentFactory(container);
    this.activeElaborations = new Map();
    this.elaborationHistory = new Map();
    this.initialized = false;
    this.eventBus = null;
    this.uiCallbacks = {
      onLog: null,
      onProgress: null,
      onDocument: null,
      onStatusChange: null
    };
    
    this.log('📚 Document Elaboration Service created (will initialize event handlers when needed)', 'info');
  }

  /**
   * Set UI callbacks for real-time updates
   * @param {Object} callbacks - UI callback functions
   */
  setUICallbacks(callbacks) {
    this.uiCallbacks = { ...this.uiCallbacks, ...callbacks };
  }

  /**
   * Log message with UI callback support
   * @param {string} message - Log message
   * @param {string} type - Log type (info, success, error, warning)
   */
  log(message, type = 'info') {
    const timestamp = new Date().toLocaleTimeString();
    const logEntry = { message, type, timestamp };
    
    // Call UI callback if available
    if (this.uiCallbacks.onLog) {
      this.uiCallbacks.onLog(message, type);
    } else {
      // Fallback to console
      console.log(`[${timestamp}] ${message}`);
    }
  }

  /**
   * Update progress with UI callback support
   * @param {Object} progressData - Progress information
   */
  updateProgress(progressData) {
    if (this.uiCallbacks.onProgress) {
      this.uiCallbacks.onProgress(progressData);
    }
  }

  /**
   * Update document with UI callback support
   * @param {Object} document - Document information
   */
  updateDocument(document) {
    if (this.uiCallbacks.onDocument) {
      this.uiCallbacks.onDocument(document);
    }
  }

  /**
   * Update status with UI callback support
   * @param {string} status - Status information
   * @param {Object} data - Additional status data
   */
  updateStatus(status, data = {}) {
    if (this.uiCallbacks.onStatusChange) {
      this.uiCallbacks.onStatusChange(status, data);
    }
  }

  /**
   * Initialize service with lazy dependency resolution
   * @private
   */
  async initialize() {
    if (this.initialized) {
      return;
    }

    try {
      // Restore elaboration history from localStorage
      this.restoreElaborationHistory();
      
      // Resolve event bus when it's available
      this.eventBus = await this.container.resolve('eventBus');
      
      // Initialize event subscriptions
      this.initializeEventHandlers();
      
      this.initialized = true;
      this.log('📚 Document Elaboration Service initialized', 'info');
    } catch (error) {
      console.warn('⚠️ Could not initialize Document Elaboration Service event handlers:', error.message);
      // Service can still work without event handlers in fallback mode
    }
  }

  /**
   * Ensure service is initialized before operations
   * @private
   */
  async ensureInitialized() {
    if (!this.initialized) {
      await this.initialize();
    }
  }

  /**
   * Initialize event handlers for elaboration tracking
   * @private
   */
  initializeEventHandlers() {
    if (!this.eventBus) {
      console.warn('⚠️ Event bus not available, skipping event handler setup');
      return;
    }
    
    this.eventBus.subscribe(ELABORATION_EVENTS.ELABORATION_STARTED, (event) => {
      this.log(`📈 Elaboration started: ${event.elaborationId}`, 'info');
      this.activeElaborations.set(event.elaborationId, {
        id: event.elaborationId,
        startTime: Date.now(),
        status: 'ACTIVE',
        targetGates: event.targetGates,
        progress: 0
      });
    });

    this.eventBus.subscribe(ELABORATION_EVENTS.ELABORATION_COMPLETED, (event) => {
      this.log(`🎉 Elaboration completed: ${event.elaborationId}`, 'success');
      const elaboration = this.activeElaborations.get(event.elaborationId);
      if (elaboration) {
        elaboration.status = 'COMPLETED';
        elaboration.endTime = Date.now();
        elaboration.duration = event.duration;
        elaboration.documentsGenerated = event.documentsGenerated;
        elaboration.traceabilityLinks = event.traceabilityLinks;
        
        // Move to history
        this.elaborationHistory.set(event.elaborationId, elaboration);
        this.activeElaborations.delete(event.elaborationId);
        
        // Persist to localStorage
        this.saveElaborationHistory();
      }
    });
  }

  /**
   * Start progressive document elaboration from Problem Statement
   * @param {Object} request - Elaboration request
   * @returns {Promise<Object>} Elaboration result
   */
  async startProgressiveElaboration(request) {
    await this.ensureInitialized();
    
    try {
      const {
        problemStatement,
        stakeholders = [],
        domain = 'Technology',
        targetGates = null, // null = all 50 gates
        context = {}
      } = request;

      // Validate input
      if (!problemStatement || problemStatement.trim().length === 0) {
        throw new Error('Problem statement is required to start elaboration');
      }

      // Prepare input data
      const inputData = {
        problemStatement: problemStatement.trim(),
        stakeholders,
        domain,
        projectContext: context,
        initiatedAt: new Date().toISOString(),
        initiatedBy: context.userId || 'system'
      };

      console.log('🚀 Starting progressive document elaboration');
      console.log(`📝 Problem: ${problemStatement.substring(0, 100)}...`);
      console.log(`🏢 Domain: ${domain}`);
      console.log(`👥 Stakeholders: ${stakeholders.length}`);

      // Start elaboration using agent factory
      const result = await this.agentFactory.startElaboration({
        inputData,
        targetGates,
        context: {
          ...context,
          serviceLevel: true,
          elaborationType: 'progressive_full'
        }
      });

      if (!result.success) {
        throw new Error(`Failed to start elaboration: ${result.error}`);
      }

      // Track elaboration
      this.activeElaborations.set(result.elaborationId, {
        id: result.elaborationId,
        agent: result.agent,
        inputData,
        targetGates: result.targetGates,
        nextGate: result.nextGate,
        startTime: Date.now(),
        status: 'ACTIVE',
        progress: 0
      });

      return {
        success: true,
        elaborationId: result.elaborationId,
        totalGates: result.targetGates.length,
        nextGate: result.nextGate,
        status: 'STARTED',
        estimatedDuration: this.estimateElaborationDuration(result.targetGates.length),
        availableActions: [
          'continueElaboration',
          'pauseElaboration', 
          'getStatus',
          'getProgress'
        ]
      };

    } catch (error) {
      console.error('❌ Failed to start progressive elaboration:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Continue elaboration with next gate
   * @param {string} elaborationId - Elaboration ID
   * @param {Object} options - Continuation options
   * @returns {Promise<Object>} Continuation result
   */
  async continueElaboration(elaborationId, options = {}) {
    try {
      const elaboration = this.activeElaborations.get(elaborationId);
      if (!elaboration) {
        throw new Error(`No active elaboration found: ${elaborationId}`);
      }

      if (elaboration.status !== 'ACTIVE') {
        throw new Error(`Elaboration not active: ${elaboration.status}`);
      }

      const gateId = options.specificGate || elaboration.nextGate;
      
      console.log(`🔍 DEBUG: elaboration.nextGate = ${elaboration.nextGate}`);
      console.log(`🔍 DEBUG: options.specificGate = ${options.specificGate}`);
      console.log(`🔍 DEBUG: elaboration status = ${elaboration.status}`);
      console.log(`🔍 DEBUG: completed gates = ${elaboration.completedGates?.length || 0}`);
      console.log(`🔍 DEBUG: target gates = ${elaboration.targetGates?.length || 0}`);
      
      if (!gateId) {
        throw new Error(`No next gate available for elaboration: ${elaborationId}. Current elaboration state: nextGate=${elaboration.nextGate}, completed=${elaboration.completedGates?.length || 0}/${elaboration.targetGates?.length || 0}`);
      }
      
      console.log(`🚪 Continuing elaboration: ${gateId}`);

      // Elaborate next gate
      const result = await this.agentFactory.elaborateNextGate(
        elaborationId,
        gateId,
        options.customInput || {}
      );

      this.log(`🚪 Gate ${gateId} elaboration completed`, 'success');

      if (!result.success) {
        const errorMsg = result.error || result.errors?.join(', ') || 'Unknown gate elaboration error';
        throw new Error(`Gate elaboration failed: ${errorMsg}`);
      }

      // Update elaboration progress with null checks
      if (result.metadata && result.metadata.progress) {
        elaboration.progress = result.metadata.progress.percentage || 0;
      } else {
        console.warn('⚠️ No progress data in result, using default');
        elaboration.progress = 0;
      }
      elaboration.lastGate = gateId;
      elaboration.nextGate = result.metadata ? result.metadata.nextGate : null;
      elaboration.lastUpdate = Date.now();

      // Check if elaboration is complete
      if (result.final) {
        elaboration.status = 'COMPLETED';
        elaboration.endTime = Date.now();
        elaboration.duration = elaboration.endTime - elaboration.startTime;
        elaboration.traceabilityReport = result.traceabilityReport;

        // Move to history
        this.elaborationHistory.set(elaborationId, elaboration);
        this.activeElaborations.delete(elaborationId);
        
        // Persist to localStorage
        this.saveElaborationHistory();

        console.log(`🎉 Progressive elaboration completed: ${elaborationId}`);
        
        return {
          success: true,
          elaborationId,
          completed: true,
          finalDocument: result.metadata ? result.metadata.document : null,
          progress: result.metadata ? result.metadata.progress : { completed: 0, total: 0, percentage: 100 },
          traceabilityReport: result.traceabilityReport,
          duration: elaboration.duration,
          totalDocuments: result.traceabilityReport?.summary?.documentsGenerated || 0
        };
      }

      return {
        success: true,
        elaborationId,
        completed: false,
        currentDocument: result.metadata ? result.metadata.document : null,
        nextGate: result.metadata ? result.metadata.nextGate : null,
        progress: result.metadata ? result.metadata.progress : { completed: 0, total: 0, percentage: 0 },
        traceabilityLinks: result.metadata ? result.metadata.traceabilityLinks : [],
        recommendedActions: this.getRecommendedActions(result)
      };

    } catch (error) {
      console.error(`❌ Failed to continue elaboration: ${elaborationId}`, error);
      return {
        success: false,
        elaborationId,
        error: error.message
      };
    }
  }

  /**
   * Execute complete progressive elaboration automatically
   * @param {Object} request - Elaboration request
   * @returns {Promise<Object>} Complete elaboration result
   */
  async executeCompleteElaboration(request) {
    try {
      this.log('🎯 Starting complete progressive elaboration', 'info');
      this.updateStatus('starting', { totalGates: 50 });
      
      // Start elaboration
      const startResult = await this.startProgressiveElaboration(request);
      if (!startResult.success) {
        throw new Error(`Failed to start: ${startResult.error}`);
      }

      const elaborationId = startResult.elaborationId;
      let currentResult = startResult;
      const generatedDocuments = [];
      let gateCount = 0;
      
      this.updateStatus('elaborating', { elaborationId, totalGates: 50 });

      // Continue until completion
      while (!currentResult.completed && gateCount < 50) {
        const progressPercent = Math.round((gateCount / 50) * 100);
        this.log(`📄 Elaborating gate ${gateCount + 1}/50 (${progressPercent}%)`, 'info');
        
        // Update progress
        this.updateProgress({
          completed: gateCount,
          total: 50,
          percentage: progressPercent,
          currentGate: gateCount + 1,
          status: 'processing'
        });
        
        currentResult = await this.continueElaboration(elaborationId);
        
        if (!currentResult.success) {
          this.log(`❌ Gate elaboration failed: ${currentResult.error}`, 'error');
          throw new Error(`Gate elaboration failed: ${currentResult.error}`);
        }

        if (currentResult.currentDocument) {
          generatedDocuments.push(currentResult.currentDocument);
          this.updateDocument(currentResult.currentDocument);
          this.log(`📝 Generated: ${currentResult.currentDocument.name}`, 'success');
        }

        gateCount++;
        
        // Small delay to prevent overwhelming the AI service
        if (!currentResult.completed) {
          await new Promise(resolve => setTimeout(resolve, 100));
        }
      }

      this.log(`✅ Complete elaboration finished: ${gateCount} gates processed`, 'success');
      this.updateStatus('completed', { totalGatesProcessed: gateCount });

      return {
        success: true,
        elaborationId,
        totalGatesProcessed: gateCount,
        documentsGenerated: generatedDocuments,
        traceabilityReport: currentResult.traceabilityReport,
        duration: currentResult.duration,
        summary: {
          problemStatement: request.problemStatement?.substring(0, 200) + '...',
          domain: request.domain,
          documentsCount: generatedDocuments.length,
          traceabilityLinksCount: currentResult.traceabilityReport?.summary?.traceabilityLinks || 0,
          avgWordsPerDocument: currentResult.traceabilityReport?.qualityMetrics?.averageWordsPerDocument || 0
        }
      };

    } catch (error) {
      console.error('❌ Complete elaboration failed:', error);
      return {
        success: false,
        error: error.message,
        partialResults: {
          elaborationId: request.elaborationId
        }
      };
    }
  }

  /**
   * Get elaboration status and progress
   * @param {string} elaborationId - Elaboration ID
   * @returns {Object} Elaboration status
   */
  getElaborationStatus(elaborationId) {
    // Check active elaborations first
    const activeElaboration = this.activeElaborations.get(elaborationId);
    if (activeElaboration) {
      return {
        found: true,
        elaborationId,
        status: activeElaboration.status,
        progress: activeElaboration.progress,
        nextGate: activeElaboration.nextGate,
        lastGate: activeElaboration.lastGate,
        startTime: activeElaboration.startTime,
        lastUpdate: activeElaboration.lastUpdate,
        estimatedTimeRemaining: this.estimateTimeRemaining(activeElaboration)
      };
    }

    // Check elaboration history
    const historicalElaboration = this.elaborationHistory.get(elaborationId);
    if (historicalElaboration) {
      return {
        found: true,
        elaborationId,
        status: historicalElaboration.status,
        progress: 100,
        startTime: historicalElaboration.startTime,
        endTime: historicalElaboration.endTime,
        duration: historicalElaboration.duration,
        documentsGenerated: historicalElaboration.documentsGenerated,
        traceabilityLinks: historicalElaboration.traceabilityLinks
      };
    }

    return {
      found: false,
      elaborationId
    };
  }

  /**
   * Get traceability matrix for an elaboration
   * @param {string} elaborationId - Elaboration ID
   * @returns {Object} Traceability matrix
   */
  getTraceabilityMatrix(elaborationId) {
    const elaboration = this.activeElaborations.get(elaborationId) || 
                       this.elaborationHistory.get(elaborationId);

    if (!elaboration) {
      return {
        found: false,
        elaborationId
      };
    }

    return {
      found: true,
      elaborationId,
      traceabilityReport: elaboration.traceabilityReport,
      visualizationReady: true
    };
  }

  /**
   * Save elaboration history to localStorage
   * @private
   */
  saveElaborationHistory() {
    try {
      const historyData = {};
      for (const [id, elaboration] of this.elaborationHistory.entries()) {
        historyData[id] = elaboration;
      }
      localStorage.setItem('nexus_elaboration_history', JSON.stringify(historyData));
    } catch (error) {
      console.warn('⚠️ Failed to save elaboration history:', error.message);
    }
  }

  /**
   * Restore elaboration history from localStorage
   * @private
   */
  restoreElaborationHistory() {
    try {
      const historyData = localStorage.getItem('nexus_elaboration_history');
      if (historyData) {
        const parsedData = JSON.parse(historyData);
        this.elaborationHistory.clear();
        
        for (const [id, elaboration] of Object.entries(parsedData)) {
          this.elaborationHistory.set(id, elaboration);
        }
        
        const count = this.elaborationHistory.size;
        if (count > 0) {
          this.log(`📚 Restored ${count} elaboration(s) from previous sessions`, 'info');
        }
      }
    } catch (error) {
      console.warn('⚠️ Failed to restore elaboration history:', error.message);
      this.elaborationHistory.clear();
    }
  }

  /**
   * Export elaboration results
   * @param {string} elaborationId - Elaboration ID
   * @param {string} format - Export format ('json', 'markdown', 'zip')
   * @returns {Object} Export result
   */
  async exportElaboration(elaborationId, format = 'json') {
    try {
      const elaboration = this.elaborationHistory.get(elaborationId);
      if (!elaboration) {
        throw new Error(`Elaboration not found: ${elaborationId}`);
      }

      const exportData = {
        elaborationId,
        exportedAt: new Date().toISOString(),
        format,
        summary: {
          status: elaboration.status,
          duration: elaboration.duration,
          documentsGenerated: elaboration.documentsGenerated,
          traceabilityLinks: elaboration.traceabilityLinks
        },
        traceabilityReport: elaboration.traceabilityReport,
        inputData: elaboration.inputData
      };

      switch (format) {
        case 'json':
          return {
            success: true,
            format: 'json',
            data: exportData,
            filename: `elaboration_${elaborationId}.json`
          };

        case 'markdown':
          const markdownReport = this.generateMarkdownReport(exportData);
          return {
            success: true,
            format: 'markdown',
            content: markdownReport,
            filename: `elaboration_${elaborationId}.md`
          };

        default:
          throw new Error(`Unsupported export format: ${format}`);
      }

    } catch (error) {
      console.error(`❌ Export failed for ${elaborationId}:`, error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Helper methods

  /**
   * Estimate elaboration duration based on gate count
   * @private
   */
  estimateElaborationDuration(gateCount) {
    // Rough estimate: 30-60 seconds per gate depending on complexity
    const avgSecondsPerGate = 45;
    const totalSeconds = gateCount * avgSecondsPerGate;
    
    return {
      seconds: totalSeconds,
      minutes: Math.round(totalSeconds / 60),
      formatted: `${Math.floor(totalSeconds / 60)}m ${totalSeconds % 60}s`
    };
  }

  /**
   * Estimate time remaining for active elaboration
   * @private
   */
  estimateTimeRemaining(elaboration) {
    if (!elaboration.progress || elaboration.progress === 0) {
      return null;
    }

    const elapsed = Date.now() - elaboration.startTime;
    const totalEstimated = elapsed / (elaboration.progress / 100);
    const remaining = totalEstimated - elapsed;

    return {
      milliseconds: remaining,
      seconds: Math.round(remaining / 1000),
      formatted: `${Math.floor(remaining / 60000)}m ${Math.round((remaining % 60000) / 1000)}s`
    };
  }

  /**
   * Get recommended actions based on elaboration state
   * @private
   */
  getRecommendedActions(result) {
    const actions = ['continueElaboration'];
    
    const progress = result.metadata && result.metadata.progress ? result.metadata.progress : { percentage: 0 };
    
    if (progress.percentage > 25) {
      actions.push('exportPartialResults');
    }
    
    if (progress.percentage > 50) {
      actions.push('generateInterimReport');
    }
    
    return actions;
  }

  /**
   * Generate markdown report for export
   * @private
   */
  generateMarkdownReport(exportData) {
    const { summary, traceabilityReport, inputData } = exportData;
    
    let markdown = `# Progressive Document Elaboration Report\n\n`;
    markdown += `**Elaboration ID:** ${exportData.elaborationId}\n`;
    markdown += `**Generated:** ${exportData.exportedAt}\n`;
    markdown += `**Status:** ${summary.status}\n\n`;
    
    markdown += `## Summary\n\n`;
    markdown += `- **Duration:** ${Math.round(summary.duration / 1000)}s\n`;
    markdown += `- **Documents Generated:** ${summary.documentsGenerated}\n`;
    markdown += `- **Traceability Links:** ${summary.traceabilityLinks}\n\n`;
    
    if (inputData) {
      markdown += `## Input Data\n\n`;
      markdown += `**Problem Statement:** ${inputData.problemStatement}\n`;
      markdown += `**Domain:** ${inputData.domain}\n`;
      markdown += `**Stakeholders:** ${inputData.stakeholders?.length || 0}\n\n`;
    }
    
    if (traceabilityReport) {
      markdown += `## Documents Generated\n\n`;
      traceabilityReport.documents?.forEach(doc => {
        markdown += `### ${doc.name}\n`;
        markdown += `- **Category:** ${doc.category}\n`;
        markdown += `- **Phase:** ${doc.phase}\n`;
        markdown += `- **File:** ${doc.filePath}\n`;
        markdown += `- **Words:** ${doc.wordCount}\n`;
        markdown += `- **Dependencies:** ${doc.dependencies?.join(', ') || 'None'}\n\n`;
      });
    }
    
    return markdown;
  }

  /**
   * Get service status
   * @returns {Object} Service status
   */
  getStatus() {
    return {
      activeElaborations: this.activeElaborations.size,
      completedElaborations: this.elaborationHistory.size,
      totalElaborations: this.activeElaborations.size + this.elaborationHistory.size,
      agentFactory: this.agentFactory.getStatus()
    };
  }

  /**
   * Cleanup service resources
   */
  async cleanup() {
    this.log('🧹 Cleaning up Document Elaboration Service', 'info');
    
    await this.agentFactory.cleanup();
    
    this.activeElaborations.clear();
    this.elaborationHistory.clear();
    
    this.log('✅ Document Elaboration Service cleaned up', 'info');
  }
}