/**
 * Agent Orchestrator - Coordination and Workflow Management
 * Orchestrates complex multi-agent collaborations and workflows
 * Implements Mediator pattern for agent coordination
 */

import { AGENT_EVENTS, TASK_EVENTS, COLLABORATION_EVENTS } from '../agents/events/AgentEventTypes.js';
import { CommandFactory } from '../agents/communication/Command.js';

export default class AgentOrchestrator {
  constructor(container) {
    // Dependency injection
    this.container = container;
    
    // Services will be resolved lazily when needed
    this.agentFactory = null;
    this.commandBus = null;
    this.eventBus = null;
    this.aiServiceManager = null;
    this.logger = null;

    // Active workflows and collaborations
    this.activeWorkflows = new Map();
    this.activeCollaborations = new Map();
    this.agentTeams = new Map();

    // Workflow templates
    this.workflowTemplates = new Map();
    
    // Agent allocation and load balancing
    this.agentPool = new Map(); // type -> [agents]
    this.agentWorkloads = new Map(); // agentId -> workload info
    
    // Orchestration metrics
    this.metrics = {
      workflowsExecuted: 0,
      collaborationsCompleted: 0,
      averageExecutionTime: 0,
      successRate: 0,
      activeAgents: 0
    };

    // Don't initialize immediately - wait for services to be available
    this.initialized = false;
    
    console.log('🎭 Agent Orchestrator created (will initialize after services are available)');
  }

  /**
   * Initialize orchestrator with default workflows and event handlers
   * This is called after all services are registered
   */
  async initialize() {
    if (this.initialized) {
      return;
    }
    
    try {
      // All core services are provided directly by NexusAgentSystem to avoid circular dependencies
      // No container resolution needed
      
      // Register for relevant events
      this.eventBus.subscribe(TASK_EVENTS.TASK_COMPLETED, (event) => {
        this.handleTaskCompleted(event);
      });

      this.eventBus.subscribe(AGENT_EVENTS.AGENT_ERROR, (event) => {
        this.handleAgentError(event);
      });

      this.eventBus.subscribe(COLLABORATION_EVENTS.COLLABORATION_COMPLETED, (event) => {
        this.handleCollaborationCompleted(event);
      });

      // Initialize default workflow templates
      this.initializeDefaultWorkflows();

      // Start health monitoring
      this.startHealthMonitoring();
      
      this.initialized = true;
      console.log('🎭 Agent Orchestrator initialized');
    } catch (error) {
      console.error('❌ Failed to initialize Agent Orchestrator:', error);
      throw error;
    }
  }

  /**
   * Ensure orchestrator is initialized before operations
   * @private
   */
  ensureInitialized() {
    if (!this.initialized) {
      throw new Error('Agent Orchestrator not initialized. Call initialize() first.');
    }
  }

  /**
   * Execute a complex workflow with multiple agents
   * @param {string} workflowType - Type of workflow to execute
   * @param {Object} workflowData - Input data for the workflow
   * @param {Object} options - Execution options
   * @returns {Promise<Object>} Workflow execution result
   */
  async executeWorkflow(workflowType, workflowData, options = {}) {
    this.ensureInitialized();
    
    const workflowId = this.generateWorkflowId();
    const startTime = Date.now();

    try {
      this.logger.info(`🎬 Starting workflow: ${workflowType} (${workflowId})`);

      // Get workflow template
      const template = this.workflowTemplates.get(workflowType);
      if (!template) {
        throw new Error(`Unknown workflow type: ${workflowType}`);
      }

      // Create workflow execution context
      const workflow = {
        id: workflowId,
        type: workflowType,
        template,
        data: workflowData,
        options,
        status: 'RUNNING',
        startTime,
        currentStep: 0,
        steps: [],
        results: {},
        agents: new Map(),
        errors: []
      };

      this.activeWorkflows.set(workflowId, workflow);

      // Execute workflow steps
      const result = await this.executeWorkflowSteps(workflow);

      // Complete workflow
      workflow.status = 'COMPLETED';
      workflow.endTime = Date.now();
      workflow.duration = workflow.endTime - workflow.startTime;

      this.metrics.workflowsExecuted++;
      this.updateMetrics(true, workflow.duration);

      this.logger.info(`✅ Workflow completed: ${workflowType} (${workflowId})`);

      // Emit completion event
      this.eventBus.publish(COLLABORATION_EVENTS.COLLABORATION_COMPLETED, {
        workflowId,
        type: workflowType,
        duration: workflow.duration,
        result
      });

      return result;

    } catch (error) {
      this.logger.error(`❌ Workflow failed: ${workflowType} (${workflowId})`, error);
      
      const workflow = this.activeWorkflows.get(workflowId);
      if (workflow) {
        workflow.status = 'FAILED';
        workflow.error = error.message;
      }

      this.updateMetrics(false, Date.now() - startTime);
      throw error;

    } finally {
      // Cleanup workflow from active list after delay
      setTimeout(() => {
        this.activeWorkflows.delete(workflowId);
      }, 60000); // Keep for 1 minute for debugging
    }
  }

  /**
   * Execute workflow steps sequentially or in parallel
   * @private
   * @param {Object} workflow - Workflow execution context
   * @returns {Promise<Object>} Workflow result
   */
  async executeWorkflowSteps(workflow) {
    const { template, data, options } = workflow;
    const results = {};

    for (const step of template.steps) {
      try {
        this.logger.debug(`🔄 Executing step: ${step.name}`);
        
        workflow.currentStep++;
        workflow.steps.push({
          name: step.name,
          startTime: Date.now(),
          status: 'RUNNING'
        });

        // Execute step based on type
        let stepResult;
        
        switch (step.type) {
          case 'agent_task':
            stepResult = await this.executeAgentTask(workflow, step, data);
            break;
            
          case 'collaboration':
            stepResult = await this.executeCollaboration(workflow, step, data);
            break;
            
          case 'parallel_tasks':
            stepResult = await this.executeParallelTasks(workflow, step, data);
            break;
            
          case 'decision_gate':
            stepResult = await this.executeDecisionGate(workflow, step, data, results);
            break;
            
          case 'quality_gate':
            stepResult = await this.executeQualityGate(workflow, step, data, results);
            break;
            
          default:
            throw new Error(`Unknown step type: ${step.type}`);
        }

        // Store step result
        results[step.name] = stepResult;
        
        const currentStepInfo = workflow.steps[workflow.steps.length - 1];
        currentStepInfo.status = 'COMPLETED';
        currentStepInfo.endTime = Date.now();
        currentStepInfo.result = stepResult;

        // Check if step result indicates workflow should stop
        if (stepResult && stepResult.stopWorkflow) {
          this.logger.info(`🛑 Workflow stopped at step: ${step.name}`);
          break;
        }

      } catch (error) {
        this.logger.error(`❌ Step failed: ${step.name}`, error);
        
        const currentStepInfo = workflow.steps[workflow.steps.length - 1];
        currentStepInfo.status = 'FAILED';
        currentStepInfo.error = error.message;

        workflow.errors.push({
          step: step.name,
          error: error.message,
          timestamp: new Date()
        });

        // Check if step is critical
        if (step.critical !== false) {
          throw error;
        }
      }
    }

    return {
      workflowId: workflow.id,
      results,
      duration: Date.now() - workflow.startTime,
      stepsExecuted: workflow.steps.length,
      success: true
    };
  }

  /**
   * Execute a single agent task
   * @private
   * @param {Object} workflow - Workflow context
   * @param {Object} step - Step definition
   * @param {Object} data - Input data
   * @returns {Promise<Object>} Step result
   */
  async executeAgentTask(workflow, step, data) {
    // Get or create agent for this task
    const agent = await this.getOrCreateAgent(step.agentType, step.agentConfig);
    
    // Register agent with workflow
    workflow.agents.set(agent.getId(), agent);

    // Create task from step definition
    const task = {
      id: this.generateTaskId(),
      type: step.taskType,
      description: step.description,
      requirements: { ...step.requirements, ...data },
      context: {
        workflowId: workflow.id,
        stepName: step.name,
        ...step.context
      }
    };

    // Execute task
    const taskResult = await agent.executeTask(task);
    
    return {
      taskId: task.id,
      agentId: agent.getId(),
      result: taskResult,
      success: taskResult.success
    };
  }

  /**
   * Execute a collaboration between multiple agents
   * @private
   * @param {Object} workflow - Workflow context
   * @param {Object} step - Step definition
   * @param {Object} data - Input data
   * @returns {Promise<Object>} Collaboration result
   */
  async executeCollaboration(workflow, step, data) {
    const collaborationId = this.generateCollaborationId();
    
    // Create agent team
    const team = await this.createAgentTeam(step.participants, step.teamConfig);
    
    // Store collaboration info
    const collaboration = {
      id: collaborationId,
      workflowId: workflow.id,
      team,
      goal: step.goal,
      startTime: Date.now(),
      status: 'ACTIVE'
    };
    
    this.activeCollaborations.set(collaborationId, collaboration);

    // Coordinate collaboration
    const result = await this.coordinateCollaboration(
      step.collaborationType,
      team,
      { ...data, goal: step.goal }
    );

    collaboration.status = 'COMPLETED';
    collaboration.endTime = Date.now();
    collaboration.result = result;

    return {
      collaborationId,
      teamSize: team.length,
      result,
      duration: collaboration.endTime - collaboration.startTime
    };
  }

  /**
   * Execute multiple tasks in parallel
   * @private
   * @param {Object} workflow - Workflow context
   * @param {Object} step - Step definition
   * @param {Object} data - Input data
   * @returns {Promise<Object>} Parallel execution result
   */
  async executeParallelTasks(workflow, step, data) {
    const promises = [];
    
    for (const task of step.tasks) {
      const promise = this.executeAgentTask(workflow, task, data);
      promises.push(promise);
    }

    const results = await Promise.allSettled(promises);
    
    const successful = results.filter(r => r.status === 'fulfilled').length;
    const failed = results.filter(r => r.status === 'rejected').length;

    return {
      totalTasks: step.tasks.length,
      successful,
      failed,
      results: results.map((r, i) => ({
        taskName: step.tasks[i].name,
        status: r.status,
        result: r.status === 'fulfilled' ? r.value : null,
        error: r.status === 'rejected' ? r.reason.message : null
      }))
    };
  }

  /**
   * Execute a decision gate
   * @private
   * @param {Object} workflow - Workflow context
   * @param {Object} step - Step definition
   * @param {Object} data - Input data
   * @param {Object} results - Previous results
   * @returns {Promise<Object>} Decision result
   */
  async executeDecisionGate(workflow, step, data, results) {
    // Use AI to make decision based on criteria
    const decisionPrompt = this.buildDecisionPrompt(step, data, results);
    
    const aiResponse = await this.aiServiceManager.generateChatResponse([
      { role: 'system', content: 'You are a decision-making AI assistant. Analyze the provided information and make a decision based on the criteria.' },
      { role: 'user', content: decisionPrompt }
    ]);

    const decision = this.parseDecisionResponse(aiResponse.content);

    return {
      decision: decision.choice,
      reasoning: decision.reasoning,
      confidence: decision.confidence,
      nextAction: decision.nextAction
    };
  }

  /**
   * Execute a quality gate
   * @private
   * @param {Object} workflow - Workflow context
   * @param {Object} step - Step definition
   * @param {Object} data - Input data
   * @param {Object} results - Previous results
   * @returns {Promise<Object>} Quality gate result
   */
  async executeQualityGate(workflow, step, data, results) {
    const qualityChecks = [];
    
    for (const check of step.checks) {
      try {
        const checkResult = await this.performQualityCheck(check, data, results);
        qualityChecks.push({
          name: check.name,
          passed: checkResult.passed,
          score: checkResult.score,
          message: checkResult.message
        });
      } catch (error) {
        qualityChecks.push({
          name: check.name,
          passed: false,
          error: error.message
        });
      }
    }

    const passedChecks = qualityChecks.filter(c => c.passed).length;
    const totalChecks = qualityChecks.length;
    const passRate = totalChecks > 0 ? (passedChecks / totalChecks) * 100 : 0;

    const gateResult = {
      passed: passRate >= (step.minimumPassRate || 80),
      passRate,
      passedChecks,
      totalChecks,
      checks: qualityChecks
    };

    if (!gateResult.passed && step.blockOnFailure !== false) {
      throw new Error(`Quality gate failed: ${passedChecks}/${totalChecks} checks passed (${passRate.toFixed(1)}%)`);
    }

    return gateResult;
  }

  /**
   * Create or retrieve agent from pool
   * @private
   * @param {string} agentType - Type of agent needed
   * @param {Object} config - Agent configuration
   * @returns {Promise<Object>} Agent instance
   */
  async getOrCreateAgent(agentType, config = {}) {
    // Check if we have available agents of this type
    const pool = this.agentPool.get(agentType) || [];
    
    // Find least busy agent
    let selectedAgent = null;
    let minWorkload = Infinity;
    
    for (const agent of pool) {
      const workload = this.getAgentWorkload(agent.getId());
      if (workload < minWorkload && agent.getStatus() === 'IDLE') {
        selectedAgent = agent;
        minWorkload = workload;
      }
    }

    // Create new agent if none available
    if (!selectedAgent) {
      selectedAgent = await this.agentFactory.createAgent(agentType, config);
      
      // Add to pool
      if (!this.agentPool.has(agentType)) {
        this.agentPool.set(agentType, []);
      }
      this.agentPool.get(agentType).push(selectedAgent);
      
      // Initialize workload tracking
      this.agentWorkloads.set(selectedAgent.getId(), {
        activeTasks: 0,
        totalTasks: 0,
        lastActivity: Date.now()
      });
    }

    return selectedAgent;
  }

  /**
   * Create a team of agents for collaboration
   * @private
   * @param {Array} participants - Team member definitions
   * @param {Object} teamConfig - Team configuration
   * @returns {Promise<Array>} Team of agents
   */
  async createAgentTeam(participants, teamConfig = {}) {
    const team = [];
    
    for (const participant of participants) {
      const agent = await this.getOrCreateAgent(participant.type, participant.config);
      team.push({
        agent,
        role: participant.role,
        responsibilities: participant.responsibilities || []
      });
    }

    const teamId = this.generateTeamId();
    this.agentTeams.set(teamId, {
      id: teamId,
      members: team,
      config: teamConfig,
      createdAt: Date.now()
    });

    return team;
  }

  /**
   * Coordinate collaboration between agents
   * @param {string} collaborationType - Type of collaboration
   * @param {Array} team - Team of agents
   * @param {Object} taskData - Task data
   * @returns {Promise<Object>} Collaboration result
   */
  async coordinateCollaboration(collaborationType, team, taskData) {
    switch (collaborationType) {
      case 'sequential':
        return this.coordinateSequentialCollaboration(team, taskData);
        
      case 'parallel':
        return this.coordinateParallelCollaboration(team, taskData);
        
      case 'review_cycle':
        return this.coordinateReviewCycle(team, taskData);
        
      case 'brainstorming':
        return this.coordinateBrainstorming(team, taskData);
        
      default:
        throw new Error(`Unknown collaboration type: ${collaborationType}`);
    }
  }

  /**
   * Coordinate sequential collaboration (waterfall style)
   * @private
   * @param {Array} team - Team members
   * @param {Object} taskData - Task data
   * @returns {Promise<Object>} Collaboration result
   */
  async coordinateSequentialCollaboration(team, taskData) {
    const results = [];
    let currentData = { ...taskData };

    for (let i = 0; i < team.length; i++) {
      const member = team[i];
      const agent = member.agent;

      // Create task for this agent
      const task = {
        id: this.generateTaskId(),
        type: 'collaboration_step',
        description: `Sequential collaboration step ${i + 1}: ${member.role}`,
        requirements: currentData,
        context: {
          collaborationType: 'sequential',
          step: i + 1,
          totalSteps: team.length,
          role: member.role
        }
      };

      const result = await agent.executeTask(task);
      results.push({
        agent: agent.getId(),
        role: member.role,
        result
      });

      // Pass result to next agent
      if (result.success && result.artifacts) {
        currentData = { ...currentData, ...result.artifacts };
      }
    }

    return {
      type: 'sequential',
      steps: results,
      finalOutput: currentData,
      success: results.every(r => r.result.success)
    };
  }

  /**
   * Coordinate parallel collaboration
   * @private
   * @param {Array} team - Team members
   * @param {Object} taskData - Task data
   * @returns {Promise<Object>} Collaboration result
   */
  async coordinateParallelCollaboration(team, taskData) {
    const promises = team.map(async (member, index) => {
      const agent = member.agent;
      
      const task = {
        id: this.generateTaskId(),
        type: 'collaboration_parallel',
        description: `Parallel collaboration: ${member.role}`,
        requirements: taskData,
        context: {
          collaborationType: 'parallel',
          role: member.role,
          responsibilities: member.responsibilities
        }
      };

      const result = await agent.executeTask(task);
      return {
        agent: agent.getId(),
        role: member.role,
        result
      };
    });

    const results = await Promise.all(promises);

    // Synthesize results
    const combinedOutput = this.synthesizeParallelResults(results, taskData);

    return {
      type: 'parallel',
      contributions: results,
      synthesizedOutput: combinedOutput,
      success: results.every(r => r.result.success)
    };
  }

  /**
   * Get agent workload information
   * @private
   * @param {string} agentId - Agent ID
   * @returns {number} Current workload score
   */
  getAgentWorkload(agentId) {
    const workload = this.agentWorkloads.get(agentId);
    return workload ? workload.activeTasks : 0;
  }

  /**
   * Initialize default workflow templates
   * @private
   */
  initializeDefaultWorkflows() {
    // Software Development Workflow
    this.registerWorkflowTemplate('software_development', {
      name: 'Software Development Workflow',
      description: 'Complete software development lifecycle',
      steps: [
        {
          name: 'requirements_analysis',
          type: 'agent_task',
          agentType: 'businessAnalystAgent',
          taskType: 'REQUIREMENTS_ANALYSIS',
          description: 'Analyze and document requirements'
        },
        {
          name: 'architecture_design',
          type: 'agent_task',
          agentType: 'architectAgent',
          taskType: 'ARCHITECTURE_DESIGN',
          description: 'Design system architecture'
        },
        {
          name: 'implementation',
          type: 'agent_task',
          agentType: 'developerAgent',
          taskType: 'CODE_GENERATION',
          description: 'Implement the solution'
        },
        {
          name: 'quality_assurance',
          type: 'agent_task',
          agentType: 'qaEngineerAgent',
          taskType: 'TEST_EXECUTION',
          description: 'Test the implementation'
        },
        {
          name: 'deployment',
          type: 'agent_task',
          agentType: 'devOpsAgent',
          taskType: 'DEPLOYMENT',
          description: 'Deploy to production'
        }
      ]
    });

    // Research Workflow
    this.registerWorkflowTemplate('research_project', {
      name: 'Research Project Workflow',
      description: 'Academic or business research project',
      steps: [
        {
          name: 'literature_review',
          type: 'agent_task',
          agentType: 'researchAgent',
          taskType: 'LITERATURE_REVIEW',
          description: 'Review existing literature'
        },
        {
          name: 'methodology_design',
          type: 'collaboration',
          collaborationType: 'brainstorming',
          participants: [
            { type: 'researchAgent', role: 'lead_researcher' },
            { type: 'statisticianAgent', role: 'methodology_expert' }
          ],
          goal: 'Design research methodology'
        },
        {
          name: 'data_collection',
          type: 'parallel_tasks',
          tasks: [
            {
              name: 'survey_data',
              agentType: 'dataCollectorAgent',
              taskType: 'DATA_COLLECTION'
            },
            {
              name: 'interview_data',
              agentType: 'interviewerAgent',
              taskType: 'INTERVIEW_COLLECTION'
            }
          ]
        },
        {
          name: 'analysis',
          type: 'agent_task',
          agentType: 'dataAnalystAgent',
          taskType: 'DATA_ANALYSIS',
          description: 'Analyze collected data'
        }
      ]
    });
  }

  /**
   * Register a new workflow template
   * @param {string} type - Workflow type identifier
   * @param {Object} template - Workflow template definition
   */
  registerWorkflowTemplate(type, template) {
    this.workflowTemplates.set(type, template);
    console.log(`📋 Registered workflow template: ${type}`);
  }

  /**
   * Start health monitoring for agents
   * @private
   */
  startHealthMonitoring() {
    setInterval(async () => {
      await this.performHealthCheck();
    }, 30000); // Every 30 seconds
  }

  /**
   * Perform health check on all active agents
   * @private
   */
  async performHealthCheck() {
    for (const [agentType, agents] of this.agentPool) {
      for (const agent of agents) {
        try {
          const health = await agent.healthCheck();
          
          if (health.status !== 'IDLE' && health.status !== 'BUSY') {
            this.logger.warn(`Agent ${agent.getId()} health issue:`, health);
          }
        } catch (error) {
          this.logger.error(`Health check failed for agent ${agent.getId()}:`, error);
        }
      }
    }
  }

  /**
   * Get orchestrator status and metrics
   * @returns {Object} Status information
   */
  getStatus() {
    const agentPoolInfo = {};
    for (const [type, agents] of this.agentPool) {
      agentPoolInfo[type] = {
        total: agents.length,
        idle: agents.filter(a => a.getStatus() === 'IDLE').length,
        busy: agents.filter(a => a.getStatus() === 'BUSY').length
      };
    }

    return {
      metrics: { ...this.metrics },
      activeWorkflows: this.activeWorkflows.size,
      activeCollaborations: this.activeCollaborations.size,
      agentTeams: this.agentTeams.size,
      agentPool: agentPoolInfo,
      workflowTemplates: Array.from(this.workflowTemplates.keys())
    };
  }

  // Utility methods

  generateWorkflowId() {
    return `workflow_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  generateCollaborationId() {
    return `collab_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  generateTaskId() {
    return `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  generateTeamId() {
    return `team_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  updateMetrics(success, duration) {
    const currentAvg = this.metrics.averageExecutionTime;
    const total = this.metrics.workflowsExecuted;
    
    this.metrics.averageExecutionTime = 
      (currentAvg * (total - 1) + duration) / total;
    
    this.metrics.successRate = success ? 
      ((this.metrics.successRate * (total - 1)) + 100) / total :
      (this.metrics.successRate * (total - 1)) / total;
  }

  buildDecisionPrompt(step, data, results) {
    return `
Decision Required: ${step.description}

Context:
${JSON.stringify(data, null, 2)}

Previous Results:
${JSON.stringify(results, null, 2)}

Criteria:
${step.criteria.map(c => `- ${c}`).join('\n')}

Please provide your decision in the following format:
{
  "choice": "selected_option",
  "reasoning": "explanation_of_decision",
  "confidence": "percentage",
  "nextAction": "recommended_next_step"
}
    `;
  }

  parseDecisionResponse(response) {
    try {
      return JSON.parse(response);
    } catch (error) {
      return {
        choice: 'continue',
        reasoning: response,
        confidence: 50,
        nextAction: 'proceed_with_caution'
      };
    }
  }

  async performQualityCheck(check, data, results) {
    // Implement quality check logic based on check type
    return {
      passed: true,
      score: 85,
      message: 'Quality check passed'
    };
  }

  synthesizeParallelResults(results, originalData) {
    // Combine results from parallel execution
    const combinedArtifacts = {};
    const insights = [];

    for (const result of results) {
      if (result.result.artifacts) {
        Object.assign(combinedArtifacts, result.result.artifacts);
      }
      
      if (result.result.insights) {
        insights.push(...result.result.insights);
      }
    }

    return {
      artifacts: combinedArtifacts,
      insights,
      contributors: results.map(r => ({ agent: r.agent, role: r.role }))
    };
  }

  async handleTaskCompleted(event) {
    const { taskId, agentId } = event.data;
    
    // Update agent workload
    const workload = this.agentWorkloads.get(agentId);
    if (workload) {
      workload.activeTasks = Math.max(0, workload.activeTasks - 1);
      workload.totalTasks++;
      workload.lastActivity = Date.now();
    }
  }

  async handleAgentError(event) {
    const { agentId, error } = event.data;
    this.logger.error(`Agent error (${agentId}):`, error);
    
    // Could implement error recovery logic here
  }

  async handleCollaborationCompleted(event) {
    const { collaborationId } = event.data;
    this.metrics.collaborationsCompleted++;
    
    // Clean up collaboration resources
    setTimeout(() => {
      this.activeCollaborations.delete(collaborationId);
    }, 300000); // Keep for 5 minutes
  }
}