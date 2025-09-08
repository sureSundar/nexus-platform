/**
 * Document Elaboration Agent - Progressive Document Generation System
 * Handles all 50 NEXUS gates for systematic document elaboration
 * Problem Statement → PRD → FRD → NFRD → AD → HLD → LLD → Pseudo Code → Product Backlog → User Stories
 * Maintains perfect back-to-back traceability across all documents
 */

import BaseAgent from '../base/BaseAgent.js';
import { TASK_EVENTS, GATE_EVENTS, ELABORATION_EVENTS } from '../events/AgentEventTypes.js';

export default class DocumentElaborationAgent extends BaseAgent {
  constructor(config = {}) {
    super({
      ...config,
      type: 'DocumentElaborationAgent',
      capabilities: ['document_elaboration', 'progressive_generation', 'traceability_tracking'],
      specialization: 'document_elaboration'
    });

    // Override eventBus with the one from factory if provided
    if (config.eventBus) {
      this.eventBus = config.eventBus;
    }

    // Load gates from configuration file
    this.gates = new Map();
    this.gatesLoaded = false;
    // Start async loading but don't await - gates will be loaded in background
    this.loadGatesConfiguration().then(() => {
      this.gatesLoaded = true;
    });
    
    // Gate execution workflow - defines the progressive elaboration sequence
    this.elaborationSequence = [
      // Phase 1: Ideation & Discovery
      'problem_statement',
      'stakeholder_map', 
      'market_research',
      'competitive_benchmark',
      'ideation_canvas',
      
      // Phase 2: Requirements & Planning  
      'prd',
      'frd',
      'nfrd',
      'risk_assessment',
      'business_impact',
      'budget_plan',
      'roadmap',
      'acceptance_criteria',
      
      // Phase 3: Design & Architecture
      'arch_diagram',
      'hld',
      'lld',
      'dfd',
      'erd',
      'api_contract',
      'ui_mockups',
      'style_guide',
      'infra_plan',
      'threat_model',
      
      // Phase 4: Development & Delivery
      'pseudo_code',
      'code_submission',
      'code_review',
      'ci_cd_yaml',
      'docker_k8s',
      'automated_tests',
      'manual_tests',
      'static_analysis',
      'performance_report',
      'api_tests',
      
      // Phase 5: Demo & Validation
      'demo_video',
      'deployment_doc',
      'user_guide',
      'screencast',
      'feedback_summary',
      'poc_validation',
      'go_no_go',
      
      // Phase 6: Postmortem & Reporting
      'retrospective',
      'metrics_analysis',
      'roi_analysis',
      'technical_debt',
      'security_audit',
      'compliance_report',
      'knowledge_transfer',
      'handover_checklist',
      'maintenance_plan',
      'executive_summary',
      'stakeholder_feedback',
      'process_improvement',
      'tool_evaluation',
      'final_presentation'
    ];

    // Traceability matrix - tracks relationships between documents
    this.traceabilityMatrix = new Map();
    
    // Elaboration state
    this.currentElaborationId = null;
    this.elaborationHistory = new Map();
    this.documentVersions = new Map();

    // Gate dependencies mapping for perfect traceability
    this.gateDependencies = this.initializeGateDependencies();

    // Initialize document persistence service
    this.initializePersistenceService(config);

    // Register task handlers
    this.registerElaborationHandlers();
    
    console.log('📚 Document Elaboration Agent initialized with 50 gates');
  }

  /**
   * Generate proper challenge ID from problem statement
   * Format: cid_{sequence-no}_{problem-summary} (max 50 chars)
   * @param {string} problemStatement - The problem statement
   * @returns {Object} Challenge info with sequenceNo and summary
   * @private
   */
  generateChallengeId(problemStatement) {
    // Get existing challenge IDs to generate next sequence number
    const existingIds = this.getExistingChallengeIds();
    const nextSequenceNo = String(existingIds.length + 1).padStart(3, '0');
    
    // Create summary from problem statement (max 50 chars total)
    let summary = 'nexus_platform'; // Default fallback
    if (problemStatement && problemStatement.trim()) {
      summary = problemStatement
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, '') // Remove special chars
        .trim()
        .split(/\s+/)
        .slice(0, 8) // Take first 8 words max
        .join('_');
      
      // Ensure total length is <= 50 chars: "cid_" (4) + sequence (3) + "_" (1) + summary
      const maxSummaryLength = 50 - 4 - 3 - 1; // 42 chars max for summary
      if (summary.length > maxSummaryLength) {
        summary = summary.substring(0, maxSummaryLength);
      }
    }
    
    return {
      sequenceNo: nextSequenceNo,
      summary: summary,
      fullId: `cid_${nextSequenceNo}_${summary}`
    };
  }

  /**
   * Get existing challenge IDs from file system (for sequence numbering)
   * @returns {Array} List of existing challenge IDs
   * @private
   */
  getExistingChallengeIds() {
    // For now, return a simple sequence. In production, this would scan the file system
    // or query a database to get existing challenge IDs
    return ['001', '002', '003']; // Mock data - would be dynamic in production
  }

  /**
   * Initialize document persistence service
   * @private
   */
  async initializePersistenceService(config) {
    try {
      // Initialize with default configuration - will be updated per elaboration
      this.persistenceConfig = {
        storageMode: config.storageMode || 'hybrid', // Save to both filesystem and localStorage
        userId: config.userId || 'suresundar', 
        challengeId: 'default', // Will be updated when elaboration starts
        challengeName: 'default', // Will be updated when elaboration starts
        basePath: config.basePath || '/home/vboxuser/Documents/nexus-platform'
      };

      // Don't create persistence service yet - will be created per elaboration
      console.log('💾 Document persistence configuration prepared (service will be created per elaboration)');
      
    } catch (error) {
      console.error('❌ Failed to initialize persistence service:', error);
      throw error;
    }
  }

  /**
   * Create or update persistence service for specific elaboration
   * @param {string} problemStatement - Problem statement for challenge ID generation
   * @private
   */  
  async setupPersistenceForElaboration(problemStatement) {
    try {
      const { default: DocumentPersistenceService } = await import('../../../services/DocumentPersistenceService.js');
      
      // Generate proper challenge ID based on problem statement
      const challengeInfo = this.generateChallengeId(problemStatement || '');
      
      const persistenceConfig = {
        ...this.persistenceConfig,
        challengeId: challengeInfo.fullId, // Use the complete challenge ID
        challengeName: '', // Not needed since challengeId is complete
        userId: this.persistenceConfig.userId
      };
      
      this.persistenceService = new DocumentPersistenceService(persistenceConfig);
      
      console.log(`💾 Document persistence service configured for: ${challengeInfo.fullId}`);
      console.log(`📁 Documents will be saved to: cid_${challengeInfo.sequenceNo}_${challengeInfo.summary}/suresundar/`);
      
      return challengeInfo;
      
    } catch (error) {
      console.error('❌ Failed to setup persistence for elaboration:', error);
      throw error;
    }
  }

  /**
   * Load gates configuration from JSON file (async for browser environment)
   * @private
   */
  async loadGatesConfiguration() {
    try {
      const configPath = '/meta_gates_50.json';
      
      console.log('📋 Loading gates configuration...');
      
      const response = await fetch(configPath);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const config = await response.json();
      
      console.log(`   Version: ${config.meta_info?.version}`);
      console.log(`   Total Gates: ${config.meta_info?.total_gates}`);
      
      // CRITICAL: Clear existing gates to prevent conflicts with hardcoded sequence
      this.gates.clear();
      
      // Load elaboration sequence from config FIRST
      if (config.elaboration_sequence) {
        this.elaborationSequence = [...config.elaboration_sequence]; // Create a copy
        console.log(`🔄 Updated elaboration sequence: ${this.elaborationSequence.length} gates`);
        console.log(`🔍 First 5 gates: ${this.elaborationSequence.slice(0, 5).join(', ')}`);
      }
      
      // Load gates into Map
      if (config.gates) {
        config.gates.forEach(gate => {
          this.gates.set(gate.name, {
            ...gate,
            type: gate.type || 'textarea',
            rubric: gate.rubric || {
              criteria: [
                { name: 'Quality', weight: 0.5 },
                { name: 'Completeness', weight: 0.5 }
              ]
            }
          });
        });
      }
      
      // Verify that all elaboration sequence gates exist in the gates map
      const missingGates = this.elaborationSequence.filter(gateName => !this.gates.has(gateName));
      if (missingGates.length > 0) {
        console.warn(`⚠️ Missing gates in sequence: ${missingGates.join(', ')}`);
        // Remove missing gates from sequence
        this.elaborationSequence = this.elaborationSequence.filter(gateName => this.gates.has(gateName));
        console.log(`🔧 Fixed elaboration sequence: ${this.elaborationSequence.length} gates`);
      }
      
      console.log(`✅ Loaded ${this.gates.size} gates from configuration`);
      
    } catch (error) {
      console.error('❌ Failed to load gates configuration:', error.message);
      console.log('🔄 Falling back to hardcoded gates...');
      this.loadFallbackGates();
    }
  }
  
  /**
   * Fallback method with minimal gates if JSON loading fails
   * @private
   */
  loadFallbackGates() {
    // Basic fallback gates for essential progressive elaboration
    const fallbackGates = [
      {
        name: 'problem_statement',
        label: 'Problem Statement',
        category: 'Ideation & Discovery',
        phase: 1,
        dependencies: [],
        default_prompt: 'Define the problem clearly with scope and impact.'
      },
      {
        name: 'stakeholder_map',
        label: 'Stakeholder Map',
        category: 'Ideation & Discovery',
        phase: 1,
        dependencies: ['problem_statement'],
        default_prompt: 'Identify and map all project stakeholders.'
      },
      {
        name: 'prd',
        label: 'Product Requirements Document',
        category: 'Requirements & Planning',
        phase: 2,
        dependencies: ['problem_statement', 'stakeholder_map'],
        default_prompt: 'Create comprehensive product requirements.'
      },
      {
        name: 'frd',
        label: 'Functional Requirements Document',
        category: 'Requirements & Planning', 
        phase: 2,
        dependencies: ['prd'],
        default_prompt: 'Define detailed functional requirements.'
      },
      {
        name: 'nfrd',
        label: 'Non-Functional Requirements Document',
        category: 'Requirements & Planning',
        phase: 2,
        dependencies: ['prd', 'frd'],
        default_prompt: 'Define non-functional requirements for performance, security, and scalability.'
      }
    ];
    
    // Load fallback gates
    fallbackGates.forEach(gate => {
      this.gates.set(gate.name, {
        ...gate,
        type: 'textarea',
        fileOutput: `docs/${gate.name.toUpperCase()}.md`,
        mentor_prompt: `Guide ${gate.label} development.`,
        rubric: {
          criteria: [
            { name: 'Clarity', weight: 0.5 },
            { name: 'Completeness', weight: 0.5 }
          ]
        }
      });
    });
    
    // Update elaboration sequence to match fallback gates
    this.elaborationSequence = fallbackGates.map(gate => gate.name);
    
    console.log(`⚠️ Using fallback gates: ${this.gates.size} gates loaded`);
    console.log(`⚠️ Fallback elaboration sequence: ${this.elaborationSequence.join(', ')}`);
  }
  
  /**
   * OLD METHOD - keeping for reference, replaced by JSON configuration
   * @private
   * @deprecated
   */
  initializeGates_OLD() {
    const gates = new Map();

    // Ideation & Discovery (5)
    gates.set('problem_statement', {
      name: 'problem_statement',
      label: 'Problem Statement',
      category: 'Ideation & Discovery',
      phase: 1,
      type: 'textarea',
      fileOutput: 'docs/01_Problem_Statement.md',
      default_prompt: 'Assess clarity, impact, and feasibility (0-100).',
      mentor_prompt: 'Help refine the problem scope.',
      rubric: {
        criteria: [
          { name: 'Clarity', weight: 0.4 },
          { name: 'Impact', weight: 0.4 },
          { name: 'Feasibility', weight: 0.2 }
        ]
      },
      dependencies: [],
      outputs: ['stakeholder_map', 'market_research']
    });

    gates.set('stakeholder_map', {
      name: 'stakeholder_map',
      label: 'Stakeholder Map',
      category: 'Ideation & Discovery',
      phase: 1,
      type: 'textarea',
      fileOutput: 'docs/02_Stakeholder_Map.md',
      default_prompt: 'Evaluate completeness and relevance (0-100).',
      mentor_prompt: 'Guide stakeholder analysis.',
      rubric: {
        criteria: [
          { name: 'Coverage', weight: 0.5 },
          { name: 'Relevance', weight: 0.5 }
        ]
      },
      dependencies: ['problem_statement'],
      outputs: ['prd', 'business_impact']
    });

    gates.set('market_research', {
      name: 'market_research',
      label: 'Market Research Summary',
      category: 'Ideation & Discovery',
      phase: 1,
      type: 'textarea',
      fileOutput: 'docs/03_Market_Research.md',
      default_prompt: 'Assess thoroughness and insights (0-100).',
      mentor_prompt: 'Help synthesize research findings.',
      rubric: {
        criteria: [
          { name: 'Depth', weight: 0.5 },
          { name: 'Actionability', weight: 0.5 }
        ]
      },
      dependencies: ['problem_statement'],
      outputs: ['competitive_benchmark', 'prd']
    });

    gates.set('competitive_benchmark', {
      name: 'competitive_benchmark',
      label: 'Competitive Benchmarking',
      category: 'Ideation & Discovery',
      phase: 1,
      type: 'textarea',
      fileOutput: 'docs/04_Competitive_Analysis.md',
      default_prompt: 'Evaluate depth and differentiation (0-100).',
      mentor_prompt: 'Guide competitive analysis.',
      rubric: {
        criteria: [
          { name: 'Completeness', weight: 0.5 },
          { name: 'Differentiation', weight: 0.5 }
        ]
      },
      dependencies: ['market_research'],
      outputs: ['ideation_canvas', 'prd']
    });

    gates.set('ideation_canvas', {
      name: 'ideation_canvas',
      label: 'Ideation Canvas',
      category: 'Ideation & Discovery',
      phase: 1,
      type: 'textarea',
      fileOutput: 'docs/05_Ideation_Canvas.md',
      default_prompt: 'Assess creativity and feasibility (0-100).',
      mentor_prompt: 'Brainstorm ideas effectively.',
      rubric: {
        criteria: [
          { name: 'Creativity', weight: 0.5 },
          { name: 'Feasibility', weight: 0.5 }
        ]
      },
      dependencies: ['competitive_benchmark'],
      outputs: ['prd']
    });

    // Requirements & Planning (8)
    gates.set('prd', {
      name: 'prd',
      label: 'Project Requirements Document',
      category: 'Requirements & Planning',
      phase: 2,
      type: 'textarea',
      fileOutput: 'docs/06_PRD_Product_Requirements.md',
      default_prompt: 'Assess clarity, completeness, and alignment (0-100).',
      mentor_prompt: 'Guide PRD refinement.',
      rubric: {
        criteria: [
          { name: 'Clarity', weight: 0.3 },
          { name: 'Completeness', weight: 0.4 },
          { name: 'Business Alignment', weight: 0.3 }
        ]
      },
      dependencies: ['problem_statement', 'stakeholder_map', 'market_research', 'competitive_benchmark', 'ideation_canvas'],
      outputs: ['frd', 'nfrd', 'business_impact']
    });

    gates.set('frd', {
      name: 'frd',
      label: 'Functional Requirements Document',
      category: 'Requirements & Planning',
      phase: 2,
      type: 'textarea',
      fileOutput: 'docs/07_FRD_Functional_Requirements.md',
      default_prompt: 'Assess completeness and testability (0-100).',
      mentor_prompt: 'Guide FRD authoring.',
      rubric: {
        criteria: [
          { name: 'Completeness', weight: 0.5 },
          { name: 'Testability', weight: 0.5 }
        ]
      },
      dependencies: ['prd'],
      outputs: ['nfrd', 'acceptance_criteria', 'hld']
    });

    gates.set('nfrd', {
      name: 'nfrd',
      label: 'Non-Functional Requirements Document',
      category: 'Requirements & Planning',
      phase: 2,
      type: 'textarea',
      fileOutput: 'docs/08_NFRD_Non_Functional_Requirements.md',
      default_prompt: 'Evaluate performance, scalability, and security focus (0-100).',
      mentor_prompt: 'Refine NFR specifications.',
      rubric: {
        criteria: [
          { name: 'Performance', weight: 0.4 },
          { name: 'Scalability', weight: 0.3 },
          { name: 'Security', weight: 0.3 }
        ]
      },
      dependencies: ['prd', 'frd'],
      outputs: ['arch_diagram', 'threat_model', 'infra_plan']
    });

    // Continue with remaining gates...
    // (I'll add the rest programmatically to keep this concise)

    // Design & Architecture gates (10)
    const designGates = [
      'arch_diagram', 'hld', 'lld', 'dfd', 'erd', 'api_contract', 
      'ui_mockups', 'style_guide', 'infra_plan', 'threat_model'
    ];

    // Development & Delivery gates (10) 
    const devGates = [
      'pseudo_code', 'code_submission', 'code_review', 'ci_cd_yaml', 'docker_k8s',
      'automated_tests', 'manual_tests', 'static_analysis', 'performance_report', 'api_tests'
    ];

    // Note: This method is deprecated - gates are now loaded from JSON configuration
    // The remaining gates would be loaded from meta_gates_50.json instead
    
    return gates;
  }

  /**
   * Add remaining gates (abbreviated for brevity)
   * @private
   */
  addRemainingGates(gates) {
    // High-Level Design
    gates.set('hld', {
      name: 'hld',
      label: 'High-Level Design',
      category: 'Design & Architecture',
      phase: 3,
      type: 'textarea',
      fileOutput: 'docs/09_HLD_High_Level_Design.md',
      dependencies: ['frd', 'nfrd'],
      outputs: ['lld', 'api_contract', 'dfd']
    });

    // Low-Level Design  
    gates.set('lld', {
      name: 'lld',
      label: 'Low-Level Design',
      category: 'Design & Architecture', 
      phase: 3,
      type: 'textarea',
      fileOutput: 'docs/10_LLD_Low_Level_Design.md',
      dependencies: ['hld'],
      outputs: ['pseudo_code', 'api_contract']
    });

    // Pseudo Code
    gates.set('pseudo_code', {
      name: 'pseudo_code',
      label: 'Pseudo Code',
      category: 'Development & Delivery',
      phase: 4,
      type: 'textarea', 
      fileOutput: 'docs/11_Pseudo_Code.md',
      dependencies: ['lld'],
      outputs: ['code_submission']
    });

    // Phase 2: Requirements & Planning (continued)
    gates.set('risk_assessment', {
      name: 'risk_assessment',
      label: 'Risk Assessment',
      category: 'Requirements & Planning',
      phase: 2,
      type: 'textarea',
      fileOutput: 'docs/04_Risk_Assessment.md',
      dependencies: ['prd', 'frd', 'nfrd'],
      default_prompt: 'Identify and assess project risks with mitigation strategies.',
      mentor_prompt: 'Consider technical, business, and operational risks.'
    });

    gates.set('business_impact', {
      name: 'business_impact',
      label: 'Business Impact Analysis',
      category: 'Requirements & Planning',
      phase: 2,
      type: 'textarea',
      fileOutput: 'docs/05_Business_Impact.md',
      dependencies: ['prd', 'risk_assessment'],
      default_prompt: 'Analyze business value and impact metrics.',
      mentor_prompt: 'Focus on ROI, KPIs, and success metrics.'
    });

    gates.set('budget_plan', {
      name: 'budget_plan',
      label: 'Budget Plan',
      category: 'Requirements & Planning',
      phase: 2,
      type: 'textarea',
      fileOutput: 'docs/06_Budget_Plan.md',
      dependencies: ['business_impact', 'risk_assessment'],
      default_prompt: 'Create detailed budget breakdown with cost estimates.',
      mentor_prompt: 'Include development, infrastructure, and operational costs.'
    });

    gates.set('roadmap', {
      name: 'roadmap',
      label: 'Project Roadmap',
      category: 'Requirements & Planning',
      phase: 2,
      type: 'textarea',
      fileOutput: 'docs/07_Roadmap.md',
      dependencies: ['budget_plan', 'risk_assessment'],
      default_prompt: 'Define project timeline with milestones and deliverables.',
      mentor_prompt: 'Consider dependencies, resource allocation, and critical path.'
    });

    gates.set('acceptance_criteria', {
      name: 'acceptance_criteria',
      label: 'Acceptance Criteria',
      category: 'Requirements & Planning',
      phase: 2,
      type: 'textarea',
      fileOutput: 'docs/08_Acceptance_Criteria.md',
      dependencies: ['prd', 'frd', 'nfrd'],
      default_prompt: 'Define clear acceptance criteria for all requirements.',
      mentor_prompt: 'Use GIVEN-WHEN-THEN format for behavioral criteria.'
    });

    // Phase 3: Design & Architecture (continued)
    gates.set('arch_diagram', {
      name: 'arch_diagram',
      label: 'Architecture Diagram',
      category: 'Design & Architecture',
      phase: 3,
      type: 'textarea',
      fileOutput: 'docs/09_Architecture_Diagram.md',
      dependencies: ['hld', 'nfrd'],
      default_prompt: 'Create system architecture diagrams with component interactions.',
      mentor_prompt: 'Show data flow, service boundaries, and integration points.'
    });

    gates.set('dfd', {
      name: 'dfd',
      label: 'Data Flow Diagram',
      category: 'Design & Architecture',
      phase: 3,
      type: 'textarea',
      fileOutput: 'docs/10_Data_Flow_Diagram.md',
      dependencies: ['arch_diagram', 'hld'],
      default_prompt: 'Design data flow diagrams showing information movement.',
      mentor_prompt: 'Include data stores, processes, and external entities.'
    });

    gates.set('erd', {
      name: 'erd',
      label: 'Entity Relationship Diagram',
      category: 'Design & Architecture',
      phase: 3,
      type: 'textarea',
      fileOutput: 'docs/11_ERD.md',
      dependencies: ['dfd', 'frd'],
      default_prompt: 'Create entity relationship diagrams for data modeling.',
      mentor_prompt: 'Define entities, attributes, and relationships clearly.'
    });

    gates.set('api_contract', {
      name: 'api_contract',
      label: 'API Contract',
      category: 'Design & Architecture',
      phase: 3,
      type: 'textarea',
      fileOutput: 'docs/12_API_Contract.md',
      dependencies: ['arch_diagram', 'frd'],
      default_prompt: 'Define API contracts with endpoints, request/response schemas.',
      mentor_prompt: 'Include authentication, error handling, and versioning.'
    });

    gates.set('ui_mockups', {
      name: 'ui_mockups',
      label: 'UI Mockups',
      category: 'Design & Architecture',
      phase: 3,
      type: 'textarea',
      fileOutput: 'docs/13_UI_Mockups.md',
      dependencies: ['frd', 'acceptance_criteria'],
      default_prompt: 'Create user interface mockups and wireframes.',
      mentor_prompt: 'Focus on user experience and accessibility.'
    });

    gates.set('style_guide', {
      name: 'style_guide',
      label: 'Style Guide',
      category: 'Design & Architecture',
      phase: 3,
      type: 'textarea',
      fileOutput: 'docs/14_Style_Guide.md',
      dependencies: ['ui_mockups'],
      default_prompt: 'Define visual design system and style guidelines.',
      mentor_prompt: 'Include colors, typography, spacing, and components.'
    });

    gates.set('infra_plan', {
      name: 'infra_plan',
      label: 'Infrastructure Plan',
      category: 'Design & Architecture',
      phase: 3,
      type: 'textarea',
      fileOutput: 'docs/15_Infrastructure_Plan.md',
      dependencies: ['arch_diagram', 'nfrd'],
      default_prompt: 'Plan infrastructure architecture and deployment strategy.',
      mentor_prompt: 'Consider scalability, reliability, and security requirements.'
    });

    gates.set('threat_model', {
      name: 'threat_model',
      label: 'Threat Model',
      category: 'Design & Architecture',
      phase: 3,
      type: 'textarea',
      fileOutput: 'docs/16_Threat_Model.md',
      dependencies: ['arch_diagram', 'infra_plan'],
      default_prompt: 'Identify security threats and mitigation strategies.',
      mentor_prompt: 'Use STRIDE methodology for comprehensive threat analysis.'
    });

    // Phase 4: Development & Delivery (continued)
    gates.set('code_submission', {
      name: 'code_submission',
      label: 'Code Submission',
      category: 'Development & Delivery',
      phase: 4,
      type: 'textarea',
      fileOutput: 'docs/17_Code_Submission.md',
      dependencies: ['pseudo_code', 'api_contract'],
      default_prompt: 'Submit and document implemented code components.',
      mentor_prompt: 'Include code structure, key algorithms, and implementation notes.'
    });

    gates.set('code_review', {
      name: 'code_review',
      label: 'Code Review',
      category: 'Development & Delivery',
      phase: 4,
      type: 'textarea',
      fileOutput: 'docs/18_Code_Review.md',
      dependencies: ['code_submission'],
      default_prompt: 'Conduct comprehensive code review with findings.',
      mentor_prompt: 'Check code quality, security, performance, and maintainability.'
    });

    gates.set('ci_cd_yaml', {
      name: 'ci_cd_yaml',
      label: 'CI/CD Configuration',
      category: 'Development & Delivery',
      phase: 4,
      type: 'textarea',
      fileOutput: 'docs/19_CICD_Config.md',
      dependencies: ['code_submission', 'infra_plan'],
      default_prompt: 'Configure CI/CD pipelines for automated deployment.',
      mentor_prompt: 'Include build, test, security scanning, and deployment stages.'
    });

    gates.set('docker_k8s', {
      name: 'docker_k8s',
      label: 'Docker & Kubernetes',
      category: 'Development & Delivery',
      phase: 4,
      type: 'textarea',
      fileOutput: 'docs/20_Docker_K8s.md',
      dependencies: ['infra_plan', 'ci_cd_yaml'],
      default_prompt: 'Create containerization and orchestration configurations.',
      mentor_prompt: 'Define containers, services, and scaling strategies.'
    });

    gates.set('automated_tests', {
      name: 'automated_tests',
      label: 'Automated Tests',
      category: 'Development & Delivery',
      phase: 4,
      type: 'textarea',
      fileOutput: 'docs/21_Automated_Tests.md',
      dependencies: ['code_submission', 'acceptance_criteria'],
      default_prompt: 'Implement comprehensive automated test suites.',
      mentor_prompt: 'Include unit, integration, and end-to-end tests.'
    });

    gates.set('manual_tests', {
      name: 'manual_tests',
      label: 'Manual Test Plans',
      category: 'Development & Delivery',
      phase: 4,
      type: 'textarea',
      fileOutput: 'docs/22_Manual_Tests.md',
      dependencies: ['acceptance_criteria', 'ui_mockups'],
      default_prompt: 'Create manual testing plans and test cases.',
      mentor_prompt: 'Focus on user scenarios and edge cases.'
    });

    gates.set('static_analysis', {
      name: 'static_analysis',
      label: 'Static Analysis',
      category: 'Development & Delivery',
      phase: 4,
      type: 'textarea',
      fileOutput: 'docs/23_Static_Analysis.md',
      dependencies: ['code_submission'],
      default_prompt: 'Perform static code analysis and security scanning.',
      mentor_prompt: 'Use tools like SonarQube, ESLint, and security scanners.'
    });

    gates.set('performance_report', {
      name: 'performance_report',
      label: 'Performance Report',
      category: 'Development & Delivery',
      phase: 4,
      type: 'textarea',
      fileOutput: 'docs/24_Performance_Report.md',
      dependencies: ['automated_tests', 'nfrd'],
      default_prompt: 'Conduct performance testing and optimization.',
      mentor_prompt: 'Include load testing, profiling, and bottleneck analysis.'
    });

    gates.set('api_tests', {
      name: 'api_tests',
      label: 'API Tests',
      category: 'Development & Delivery',
      phase: 4,
      type: 'textarea',
      fileOutput: 'docs/25_API_Tests.md',
      dependencies: ['api_contract', 'automated_tests'],
      default_prompt: 'Test API endpoints with comprehensive test coverage.',
      mentor_prompt: 'Include functional, security, and performance API tests.'
    });

    // Phase 5: Demo & Validation
    gates.set('demo_video', {
      name: 'demo_video',
      label: 'Demo Video',
      category: 'Demo & Validation',
      phase: 5,
      type: 'textarea',
      fileOutput: 'docs/26_Demo_Video.md',
      dependencies: ['code_submission', 'ui_mockups'],
      default_prompt: 'Create demonstration video showing key features.',
      mentor_prompt: 'Highlight user workflows and business value.'
    });

    gates.set('deployment_doc', {
      name: 'deployment_doc',
      label: 'Deployment Documentation',
      category: 'Demo & Validation',
      phase: 5,
      type: 'textarea',
      fileOutput: 'docs/27_Deployment_Doc.md',
      dependencies: ['docker_k8s', 'ci_cd_yaml'],
      default_prompt: 'Document deployment procedures and operations.',
      mentor_prompt: 'Include setup, configuration, and troubleshooting guides.'
    });

    gates.set('user_guide', {
      name: 'user_guide',
      label: 'User Guide',
      category: 'Demo & Validation',
      phase: 5,
      type: 'textarea',
      fileOutput: 'docs/28_User_Guide.md',
      dependencies: ['ui_mockups', 'acceptance_criteria'],
      default_prompt: 'Create comprehensive user documentation.',
      mentor_prompt: 'Include tutorials, feature descriptions, and FAQ.'
    });

    gates.set('screencast', {
      name: 'screencast',
      label: 'Screencast Tutorial',
      category: 'Demo & Validation',
      phase: 5,
      type: 'textarea',
      fileOutput: 'docs/29_Screencast.md',
      dependencies: ['user_guide', 'demo_video'],
      default_prompt: 'Record screencast tutorials for key user workflows.',
      mentor_prompt: 'Focus on common tasks and advanced features.'
    });

    gates.set('feedback_summary', {
      name: 'feedback_summary',
      label: 'Feedback Summary',
      category: 'Demo & Validation',
      phase: 5,
      type: 'textarea',
      fileOutput: 'docs/30_Feedback_Summary.md',
      dependencies: ['demo_video', 'user_guide'],
      default_prompt: 'Collect and analyze user feedback and testing results.',
      mentor_prompt: 'Include usability testing and stakeholder feedback.'
    });

    gates.set('poc_validation', {
      name: 'poc_validation',
      label: 'Proof of Concept Validation',
      category: 'Demo & Validation',
      phase: 5,
      type: 'textarea',
      fileOutput: 'docs/31_POC_Validation.md',
      dependencies: ['feedback_summary', 'performance_report'],
      default_prompt: 'Validate proof of concept against original objectives.',
      mentor_prompt: 'Compare results with acceptance criteria and business goals.'
    });

    gates.set('go_no_go', {
      name: 'go_no_go',
      label: 'Go/No-Go Decision',
      category: 'Demo & Validation',
      phase: 5,
      type: 'textarea',
      fileOutput: 'docs/32_Go_NoGo.md',
      dependencies: ['poc_validation', 'risk_assessment'],
      default_prompt: 'Make go/no-go decision for project continuation.',
      mentor_prompt: 'Consider technical feasibility, business value, and risks.'
    });

    // Phase 6: Postmortem & Reporting
    gates.set('retrospective', {
      name: 'retrospective',
      label: 'Project Retrospective',
      category: 'Postmortem & Reporting',
      phase: 6,
      type: 'textarea',
      fileOutput: 'docs/33_Retrospective.md',
      dependencies: ['go_no_go', 'feedback_summary'],
      default_prompt: 'Conduct project retrospective with lessons learned.',
      mentor_prompt: 'Include what worked well, what didnt, and improvements.'
    });

    gates.set('metrics_analysis', {
      name: 'metrics_analysis',
      label: 'Metrics Analysis',
      category: 'Postmortem & Reporting',
      phase: 6,
      type: 'textarea',
      fileOutput: 'docs/34_Metrics_Analysis.md',
      dependencies: ['performance_report', 'business_impact'],
      default_prompt: 'Analyze project metrics against initial targets.',
      mentor_prompt: 'Include technical, business, and process metrics.'
    });

    gates.set('roi_analysis', {
      name: 'roi_analysis',
      label: 'ROI Analysis',
      category: 'Postmortem & Reporting',
      phase: 6,
      type: 'textarea',
      fileOutput: 'docs/35_ROI_Analysis.md',
      dependencies: ['metrics_analysis', 'budget_plan'],
      default_prompt: 'Calculate return on investment and business value.',
      mentor_prompt: 'Compare actual costs and benefits with projections.'
    });

    gates.set('technical_debt', {
      name: 'technical_debt',
      label: 'Technical Debt Assessment',
      category: 'Postmortem & Reporting',
      phase: 6,
      type: 'textarea',
      fileOutput: 'docs/36_Technical_Debt.md',
      dependencies: ['code_review', 'static_analysis'],
      default_prompt: 'Assess and document technical debt and maintenance needs.',
      mentor_prompt: 'Prioritize debt by impact and effort to resolve.'
    });

    gates.set('security_audit', {
      name: 'security_audit',
      label: 'Security Audit',
      category: 'Postmortem & Reporting',
      phase: 6,
      type: 'textarea',
      fileOutput: 'docs/37_Security_Audit.md',
      dependencies: ['threat_model', 'static_analysis'],
      default_prompt: 'Conduct comprehensive security audit and penetration testing.',
      mentor_prompt: 'Include vulnerability assessment and compliance check.'
    });

    gates.set('compliance_report', {
      name: 'compliance_report',
      label: 'Compliance Report',
      category: 'Postmortem & Reporting',
      phase: 6,
      type: 'textarea',
      fileOutput: 'docs/38_Compliance_Report.md',
      dependencies: ['security_audit', 'nfrd'],
      default_prompt: 'Document compliance with regulations and standards.',
      mentor_prompt: 'Include GDPR, HIPAA, SOC 2, or other relevant standards.'
    });

    gates.set('knowledge_transfer', {
      name: 'knowledge_transfer',
      label: 'Knowledge Transfer',
      category: 'Postmortem & Reporting',
      phase: 6,
      type: 'textarea',
      fileOutput: 'docs/39_Knowledge_Transfer.md',
      dependencies: ['technical_debt', 'user_guide'],
      default_prompt: 'Create knowledge transfer documentation for operations team.',
      mentor_prompt: 'Include architecture decisions, troubleshooting, and maintenance.'
    });

    gates.set('handover_checklist', {
      name: 'handover_checklist',
      label: 'Handover Checklist',
      category: 'Postmortem & Reporting',
      phase: 6,
      type: 'textarea',
      fileOutput: 'docs/40_Handover_Checklist.md',
      dependencies: ['knowledge_transfer', 'deployment_doc'],
      default_prompt: 'Create comprehensive handover checklist for operations.',
      mentor_prompt: 'Include access, credentials, monitoring, and emergency procedures.'
    });

    gates.set('maintenance_plan', {
      name: 'maintenance_plan',
      label: 'Maintenance Plan',
      category: 'Postmortem & Reporting',
      phase: 6,
      type: 'textarea',
      fileOutput: 'docs/41_Maintenance_Plan.md',
      dependencies: ['technical_debt', 'handover_checklist'],
      default_prompt: 'Define ongoing maintenance and support procedures.',
      mentor_prompt: 'Include update schedules, monitoring, and support escalation.'
    });

    gates.set('executive_summary', {
      name: 'executive_summary',
      label: 'Executive Summary',
      category: 'Postmortem & Reporting',
      phase: 6,
      type: 'textarea',
      fileOutput: 'docs/42_Executive_Summary.md',
      dependencies: ['roi_analysis', 'retrospective'],
      default_prompt: 'Create executive summary of project outcomes and recommendations.',
      mentor_prompt: 'Focus on business impact, key achievements, and next steps.'
    });

    // Add remaining gates to reach 50 total
    const remainingGates = [
      'stakeholder_feedback', 'process_improvement', 'tool_evaluation', 
      'team_assessment', 'skill_gaps', 'training_plan', 'certification_prep', 'final_presentation'
    ];

    remainingGates.forEach((gateName, index) => {
      const gateNumber = 43 + index;
      gates.set(gateName, {
        name: gateName,
        label: gateName.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '),
        category: 'Postmortem & Reporting',
        phase: 6,
        type: 'textarea',
        fileOutput: `docs/${gateNumber.toString().padStart(2, '0')}_${gateName}.md`,
        dependencies: ['executive_summary'],
        default_prompt: `Complete ${gateName.replace('_', ' ')} analysis and documentation.`,
        mentor_prompt: `Focus on actionable insights and recommendations.`
      });
    });

    return gates;
  }

  /**
   * Initialize gate dependencies for traceability
   * @private
   */
  initializeGateDependencies() {
    return {
      // Forward traceability - what each gate produces
      forward: {
        'problem_statement': ['stakeholder_map', 'market_research', 'prd'],
        'prd': ['frd', 'nfrd', 'business_impact'],
        'frd': ['hld', 'lld', 'acceptance_criteria'],
        'nfrd': ['arch_diagram', 'threat_model', 'infra_plan'],
        'hld': ['lld', 'api_contract', 'dfd'],
        'lld': ['pseudo_code', 'detailed_design'],
        'pseudo_code': ['code_submission'],
        // ... continue for all gates
      },
      
      // Backward traceability - what each gate depends on
      backward: {
        'frd': ['prd'],
        'nfrd': ['prd', 'frd'], 
        'hld': ['frd', 'nfrd'],
        'lld': ['hld'],
        'pseudo_code': ['lld'],
        'code_submission': ['pseudo_code'],
        // ... continue for all gates
      }
    };
  }

  /**
   * Register elaboration-specific task handlers
   * @private
   */
  registerElaborationHandlers() {
    this.registerTaskHandler('START_ELABORATION', this.startElaboration.bind(this));
    this.registerTaskHandler('ELABORATE_GATE', this.elaborateGate.bind(this));
    this.registerTaskHandler('GENERATE_DOCUMENT', this.generateDocument.bind(this));
    this.registerTaskHandler('UPDATE_TRACEABILITY', this.updateTraceability.bind(this));
    this.registerTaskHandler('VALIDATE_SEQUENCE', this.validateSequence.bind(this));
    this.registerTaskHandler('GET_ELABORATION_STATUS', this.getElaborationStatus.bind(this));
  }

  /**
   * Start progressive document elaboration process
   * @param {Object} task - Elaboration task with input data
   * @returns {Promise<Object>} Elaboration initialization result
   */
  async startElaboration(task) {
    const { default: ITaskResult } = await import('../interfaces/ITaskResult.js');
    
    try {
      const { inputData, targetGates, context } = task.requirements;
      
      this.currentElaborationId = this.generateElaborationId();
      
      const targetGatesList = targetGates || this.elaborationSequence;
      
      // Validate that we have gates and that the first gate exists
      if (!targetGatesList || targetGatesList.length === 0) {
        throw new Error('No target gates available for elaboration');
      }
      
      const firstGate = targetGatesList[0];
      if (!this.gates.has(firstGate)) {
        console.log(`⚠️ First gate '${firstGate}' not found, loading fallback gates...`);
        this.loadFallbackGates();
        if (!this.gates.has(firstGate)) {
          throw new Error(`First gate '${firstGate}' not available even after fallback`);
        }
      }

      const elaboration = {
        id: this.currentElaborationId,
        startTime: Date.now(),
        inputData,
        targetGates: targetGatesList,
        context: context || {},
        currentGate: 0,
        completedGates: [],
        generatedDocuments: new Map(),
        traceabilityChain: new Map(),
        status: 'ACTIVE'
      };

      this.elaborationHistory.set(this.currentElaborationId, elaboration);

      console.log(`🔍 DEBUG: Elaboration stored with ID: ${this.currentElaborationId}`);
      console.log(`🔍 DEBUG: Elaboration stored successfully:`, elaboration.id);
      console.log(`🔍 DEBUG: Total stored elaborations:`, this.elaborationHistory.size);
      
      console.log(`🚀 Starting progressive elaboration: ${this.currentElaborationId}`);
      console.log(`📋 Target gates: ${elaboration.targetGates.length}`);

      // Emit elaboration started event
      if (this.eventBus) {
        this.eventBus.publish(ELABORATION_EVENTS.ELABORATION_STARTED, {
          elaborationId: this.currentElaborationId,
          targetGates: elaboration.targetGates.length,
          inputData: inputData
        });
      }

      return ITaskResult.success(task.id, 'Progressive elaboration started successfully', {
        metadata: {
          elaborationId: this.currentElaborationId,
          targetGates: targetGatesList,
          nextGate: targetGatesList[0],
          status: 'STARTED'
        }
      });

    } catch (error) {
      console.error('❌ Failed to start elaboration:', error);
      return ITaskResult.failure(task.id, 'Failed to start progressive elaboration', [error.message]);
    }
  }

  /**
   * Elaborate a specific gate with perfect traceability
   * @param {Object} task - Gate elaboration task
   * @returns {Promise<Object>} Gate elaboration result
   */
  async elaborateGate(task) {
    const { default: ITaskResult } = await import('../interfaces/ITaskResult.js');
    
    try {
      // Validate task structure
      if (!task || !task.requirements) {
        throw new Error('Invalid task: missing requirements');
      }
      
      console.log('🔍 DEBUG: elaborateGate called with task:', JSON.stringify(task.requirements, null, 2));
      const { gateId, elaborationId, customInput } = task.requirements;
      
      if (!gateId) {
        throw new Error('Invalid task: missing gateId in requirements');
      }
      
      console.log(`🔍 DEBUG: Looking for elaboration with ID: ${elaborationId || this.currentElaborationId}`);
      console.log(`🔍 DEBUG: Available elaborations:`, Array.from(this.elaborationHistory.keys()));
      
      const elaboration = this.elaborationHistory.get(elaborationId || this.currentElaborationId);
      if (!elaboration) {
        throw new Error('No active elaboration found');
      }

      // Setup persistence service with proper challenge ID (only once per elaboration)
      if (!elaboration.persistenceConfigured && elaboration.inputData?.problemStatement) {
        console.log('🔧 Setting up document persistence for elaboration...');
        await this.setupPersistenceForElaboration(elaboration.inputData.problemStatement);
        elaboration.persistenceConfigured = true; // Mark as configured
      }

      console.log(`🔍 DEBUG: Looking for gate: ${gateId}`);
      console.log(`🔍 DEBUG: Available gates:`, Array.from(this.gates.keys()).slice(0, 10));
      console.log(`🔍 DEBUG: Gates loaded: ${this.gatesLoaded}, Total gates: ${this.gates.size}`);
      
      // Gather input data from previous gates and custom input first
      const inputData = this.gatherInputData(gateId, elaboration, customInput);

      const gate = this.gates.get(gateId);
      if (!gate) {
        // If gates aren't loaded yet, try to load them synchronously using fallback
        if (!this.gatesLoaded && this.gates.size === 0) {
          console.log('⚠️ Gates not loaded yet, using fallback...');
          this.loadFallbackGates();
          const fallbackGate = this.gates.get(gateId);
          if (fallbackGate) {
            console.log('✅ Found gate in fallback configuration');
            return this.processGateWithFallback(task, fallbackGate, elaboration, inputData);
          }
        }
        throw new Error(`Unknown gate: ${gateId}`);
      }

      console.log(`🚪 Elaborating gate: ${gate.label} (${gateId})`);

      // Verify dependencies are met
      const dependencyCheck = await this.verifyGateDependencies(gateId, elaboration);
      if (!dependencyCheck.satisfied) {
        throw new Error(`Dependencies not satisfied: ${dependencyCheck.missing.join(', ')}`);
      }

      // Generate document for this gate
      const document = await this.generateDocumentInternal(
        gate,
        inputData,
        elaboration,
        Array.from(elaboration.generatedDocuments.values())
      );

      // Update elaboration state
      elaboration.generatedDocuments.set(gateId, document);
      elaboration.completedGates.push(gateId);
      elaboration.currentGate = elaboration.targetGates.indexOf(gateId) + 1;

      // Update traceability
      await this.updateTraceabilityInternal(
        gateId,
        document,
        elaboration,
        gate.dependencies
      );

      // Determine next gate
      const nextGateIndex = elaboration.targetGates.indexOf(gateId) + 1;
      const nextGate = nextGateIndex < elaboration.targetGates.length 
        ? elaboration.targetGates[nextGateIndex] 
        : null;

      // Check if elaboration is complete
      if (!nextGate) {
        elaboration.status = 'COMPLETED';
        elaboration.endTime = Date.now();
        elaboration.duration = elaboration.endTime - elaboration.startTime;

        // Generate consolidated document if persistence service is available
        if (this.persistenceService) {
          try {
            const allDocuments = Array.from(elaboration.generatedDocuments.values());
            const consolidatedResult = await this.persistenceService.generateConsolidatedDocument(
              elaboration.id, 
              allDocuments
            );
            
            if (consolidatedResult.success) {
              console.log(`📋 Consolidated document generated: ${consolidatedResult.filePath}`);
              elaboration.consolidatedDocument = consolidatedResult.consolidatedDocument;
            }
          } catch (error) {
            console.warn('⚠️ Failed to generate consolidated document:', error.message);
          }
        }

        this.eventBus?.publish(ELABORATION_EVENTS.ELABORATION_COMPLETED, {
          elaborationId: elaboration.id,
          duration: elaboration.duration,
          documentsGenerated: elaboration.generatedDocuments.size,
          traceabilityLinks: elaboration.traceabilityChain.size
        });
      }

      return ITaskResult.success(task.id, `Gate ${gateId} elaborated successfully`, {
        metadata: {
          gateId,
          document,
          nextGate,
          progress: {
            completed: elaboration.completedGates.length,
            total: elaboration.targetGates.length,
            percentage: Math.round((elaboration.completedGates.length / elaboration.targetGates.length) * 100)
          },
          traceabilityLinks: this.getTraceabilityForGate(gateId, elaboration),
          elaborationStatus: elaboration.status
        }
      });

    } catch (error) {
      const gateId = task?.requirements?.gateId || 'unknown';
      console.error(`❌ Gate elaboration failed: ${gateId}`, error);
      const errorMessage = error?.message || error?.toString() || 'Unknown error occurred';
      return ITaskResult.failure(task.id, `Gate elaboration failed: ${gateId}`, [errorMessage]);
    }
  }

  /**
   * Process gate using fallback configuration (simplified version)
   * @param {Object} task - The task to process
   * @param {Object} gate - Gate configuration from fallback
   * @param {Object} elaboration - Current elaboration
   * @param {Object} inputData - Input data for gate
   * @returns {Promise<ITaskResult>} Task result
   */
  async processGateWithFallback(task, gate, elaboration, inputData) {
    const { default: ITaskResult } = await import('../interfaces/ITaskResult.js');
    
    try {
      console.log(`🔄 Processing gate ${gate.name} with fallback configuration`);
      
      // Continue with the same logic as the main elaborateGate method
      const gateId = gate.name;
      
      // Verify dependencies (simplified)
      const dependencyCheck = await this.verifyGateDependencies(gateId, elaboration);
      if (!dependencyCheck.satisfied) {
        throw new Error(`Dependencies not satisfied: ${dependencyCheck.missing.join(', ')}`);
      }
      
      // Generate document using internal method
      const document = await this.generateDocumentInternal(
        gate,
        inputData,
        elaboration,
        Array.from(elaboration.generatedDocuments?.values() || [])
      );
      
      // Add to elaboration
      elaboration.generatedDocuments.set(gateId, document);
      elaboration.completedGates.push(gateId);
      elaboration.currentGate = elaboration.targetGates.indexOf(gateId) + 1;

      // Update traceability
      try {
        await this.updateTraceabilityInternal(
          gateId,
          document,
          elaboration,
          gate.dependencies || []
        );
      } catch (error) {
        console.warn(`⚠️ Traceability update failed for ${gateId}:`, error.message);
      }

      // Determine next gate
      const nextGateIndex = elaboration.targetGates.indexOf(gateId) + 1;
      const nextGate = nextGateIndex < elaboration.targetGates.length 
        ? elaboration.targetGates[nextGateIndex] 
        : null;
      
      return ITaskResult.success(task.id, `Gate ${gateId} elaborated successfully (fallback)`, {
        document: document,
        gateId: gateId,
        elaborationId: elaboration.id,
        nextGate: nextGate,
        completed: nextGate === null,
        progress: {
          completed: elaboration.completedGates.length,
          total: elaboration.targetGates.length,
          percentage: Math.round((elaboration.completedGates.length / elaboration.targetGates.length) * 100)
        }
      });
      
    } catch (error) {
      console.error(`❌ Fallback gate processing failed: ${gate.name}`, error);
      const errorMessage = error?.message || error?.toString() || 'Unknown error occurred';
      return ITaskResult.failure(task.id, `Fallback gate processing failed: ${gate.name}`, [errorMessage]);
    }
  }

  /**
   * Generate document for a specific gate using AI
   * @param {Object} task - Document generation task
   * @returns {Promise<Object>} Generated document
   */
  async generateDocument(task) {
    try {
      const { gate, inputData, elaboration, previousDocuments } = task.requirements;

      console.log(`📝 Generating document: ${gate.label}`);

      // Build comprehensive context for AI
      const context = this.buildDocumentContext(gate, inputData, previousDocuments, elaboration);
      
      // Get AI service
      const aiService = this.container?.resolve('aiServiceManager') || 
                       this.container?.resolve('universalAIService');

      if (!aiService) {
        throw new Error('AI service not available for document generation');
      }

      // Generate system and user prompts
      const systemPrompt = this.buildSystemPrompt(gate, elaboration);
      const userPrompt = this.buildUserPrompt(gate, context);

      // Generate document content
      const aiResponse = await aiService.generateResponse(systemPrompt, userPrompt, {
        gateId: gate.name,
        category: gate.category,
        phase: gate.phase
      });

      const content = aiResponse.content || aiResponse;

      // Post-process content for consistency and traceability
      const processedContent = await this.postProcessDocument(content, gate, context);

      // Create document object
      const document = {
        id: gate.name,
        name: gate.label,
        category: gate.category,
        phase: gate.phase,
        type: gate.type,
        filePath: gate.fileOutput,
        content: processedContent,
        generatedAt: new Date().toISOString(),
        aiProvider: aiResponse.provider || 'unknown',
        wordCount: processedContent.split(' ').length,
        dependencies: gate.dependencies || [],
        traceabilityLinks: this.extractTraceabilityLinks(processedContent, previousDocuments),
        version: this.getNextVersion(gate.name),
        metadata: {
          elaborationId: elaboration.id,
          inputDataHash: this.hashObject(inputData),
          rubric: gate.rubric
        }
      };

      // Store document version
      this.documentVersions.set(`${gate.name}_v${document.version}`, document);

      console.log(`✅ Generated document: ${gate.label} (${document.wordCount} words)`);

      return document;

    } catch (error) {
      console.error(`❌ Document generation failed: ${task.requirements.gate.name}`, error);
      throw error;
    }
  }

  /**
   * Update traceability matrix with new relationships
   * @param {Object} task - Traceability update task
   * @returns {Promise<Object>} Traceability update result
   */
  async updateTraceability(task) {
    const { default: ITaskResult } = await import('../interfaces/ITaskResult.js');
    
    try {
      const { gateId, document, elaboration, dependencies } = task.requirements;

      console.log(`🔗 Updating traceability for: ${gateId}`);

      // Create forward traceability links
      for (const depGateId of dependencies) {
        const sourceDoc = elaboration.generatedDocuments.get(depGateId);
        if (sourceDoc) {
          const linkId = `${depGateId}→${gateId}`;
          const link = {
            id: linkId,
            source: depGateId,
            target: gateId,
            relationship: 'elaborates',
            sourceDocument: sourceDoc.name,
            targetDocument: document.name,
            createdAt: new Date().toISOString(),
            elaborationId: elaboration.id
          };

          elaboration.traceabilityChain.set(linkId, link);
          this.traceabilityMatrix.set(linkId, link);
        }
      }

      // Create backward traceability links
      const backwardDeps = this.gateDependencies.backward[gateId] || [];
      for (const backGateId of backwardDeps) {
        const targetDoc = elaboration.generatedDocuments.get(backGateId);
        if (targetDoc) {
          const linkId = `${gateId}←${backGateId}`;
          const link = {
            id: linkId,
            source: gateId,
            target: backGateId,
            relationship: 'derived_from',
            sourceDocument: document.name,
            targetDocument: targetDoc.name,
            createdAt: new Date().toISOString(),
            elaborationId: elaboration.id
          };

          elaboration.traceabilityChain.set(linkId, link);
          this.traceabilityMatrix.set(linkId, link);
        }
      }

      return ITaskResult.success(task.id, 'Traceability updated successfully', {
        metadata: {
          linksCreated: dependencies.length,
          totalLinks: elaboration.traceabilityChain.size
        }
      });

    } catch (error) {
      console.error(`❌ Traceability update failed: ${task.requirements.gateId}`, error);
      return ITaskResult.failure(task.id, 'Traceability update failed', [error.message]);
    }
  }

  // Internal Methods (for internal calls, not task handlers)

  /**
   * Internal document generation (no task wrapper)
   */
  async generateDocumentInternal(gate, inputData, elaboration, previousDocuments) {
    try {
      console.log(`🔍 DEBUG: generateDocumentInternal called for gate: ${gate.label}`);
      console.log(`🔍 DEBUG: inputData:`, inputData);
      console.log(`🔍 DEBUG: previousDocuments count:`, previousDocuments?.length || 0);
      console.log(`📝 Generating document: ${gate.label}`);

      // Build comprehensive context for AI
      const context = this.buildDocumentContext(gate, inputData, previousDocuments, elaboration);
      
      // Get AI service (resolve from container as this is internal method)
      let aiService = null;
      try {
        aiService = await this.container?.resolve('aiServiceManager');
        console.log('✅ Successfully resolved aiServiceManager');
      } catch (error) {
        console.warn('⚠️ Failed to resolve aiServiceManager:', error.message);
        
        // Try fallback to universalAIService
        try {
          aiService = this.container?.resolve('universalAIService');
          console.log('✅ Using universalAIService fallback');
        } catch (fallbackError) {
          console.warn('⚠️ Failed to resolve universalAIService:', fallbackError.message);
          console.warn('⚠️ AI service not available, using mock response');
        }
      }

      if (!aiService) {
        // Create a mock document for development/testing
        const mockDocument = {
          id: `doc_${gate.name}_${Date.now()}`,
          name: `${gate.label} Document`,
          type: gate.category,
          content: `# ${gate.label}\n\nThis is a generated document for ${gate.label}.\n\n## Overview\n${gate.description}\n\n## Details\n[Document content would be generated here by AI service]`,
          metadata: {
            gateId: gate.name,
            category: gate.category,
            phase: gate.phase,
            generatedAt: new Date().toISOString(),
            wordCount: 50
          },
          wordCount: 50,
          version: '1.0'
        };
        return mockDocument;
      }

      // Generate system and user prompts
      const systemPrompt = this.buildSystemPrompt(gate, elaboration);
      const userPrompt = this.buildUserPrompt(gate, context);

      // Generate document content
      console.log('🤖 Generating document content with AI service for gate:', gate.name);
      console.log('📝 System prompt length:', systemPrompt.length);
      console.log('📝 User prompt length:', userPrompt.length);
      
      const aiResponse = await aiService.generateResponse(systemPrompt, userPrompt, {
        gateId: gate.name,
        category: gate.category,
        phase: gate.phase
      });
      
      console.log('✅ AI Response received:', aiResponse ? 'Success' : 'Failed');
      console.log('📄 Response length:', aiResponse?.content?.length || 0);

      // Process AI response into structured document
      const document = this.processAIResponse(aiResponse, gate, elaboration);

      // Store document version
      this.documentVersions.set(`${gate.name}_v${Date.now()}`, document);

      // Persist document using DocumentPersistenceService
      if (this.persistenceService) {
        try {
          const saveResult = await this.persistenceService.saveDocument(document, elaboration.id);
          if (saveResult.success) {
            console.log(`💾 Document persisted: ${saveResult.filePath}`);
            document.filePath = saveResult.filePath;
            document.savedAt = saveResult.document.savedAt;
          } else {
            console.warn(`⚠️ Document persistence failed: ${saveResult.error}`);
          }
        } catch (error) {
          console.warn(`⚠️ Document persistence error: ${error.message}`);
        }
      }

      console.log(`✅ Generated document: ${gate.label} (${document.wordCount} words)`);

      return document;

    } catch (error) {
      console.error(`❌ Document generation failed: ${gate.name}`, error);
      throw error;
    }
  }

  /**
   * Internal traceability update (no task wrapper)
   */
  async updateTraceabilityInternal(gateId, document, elaboration, dependencies) {
    try {
      console.log(`🔗 Updating traceability for: ${gateId}`);

      // Create forward traceability links
      for (const depGateId of dependencies) {
        const sourceDoc = elaboration.generatedDocuments.get(depGateId);
        if (sourceDoc) {
          const linkId = `${depGateId}→${gateId}`;
          const link = {
            id: linkId,
            source: depGateId,
            target: gateId,
            relationship: 'elaborates',
            sourceDocument: sourceDoc.name,
            targetDocument: document.name,
            createdAt: new Date().toISOString(),
            elaborationId: elaboration.id
          };

          elaboration.traceabilityChain.set(linkId, link);
          this.traceabilityMatrix.set(linkId, link);
        }
      }

      // Create backward traceability links
      const backwardDeps = this.gateDependencies.backward[gateId] || [];
      for (const backGateId of backwardDeps) {
        const targetDoc = elaboration.generatedDocuments.get(backGateId);
        if (targetDoc) {
          const linkId = `${gateId}→${backGateId}`;
          const link = {
            id: linkId,
            source: gateId,
            target: backGateId,
            relationship: 'validates',
            sourceDocument: document.name,
            targetDocument: targetDoc.name,
            createdAt: new Date().toISOString(),
            elaborationId: elaboration.id
          };

          elaboration.traceabilityChain.set(linkId, link);
          this.traceabilityMatrix.set(linkId, link);
        }
      }

    } catch (error) {
      console.error(`❌ Traceability update failed: ${gateId}`, error);
      throw error;
    }
  }

  // Helper Methods

  /**
   * Build comprehensive context for document generation
   * @private
   */
  buildDocumentContext(gate, inputData, previousDocuments, elaboration) {
    return {
      gate,
      inputData,
      previousDocuments: previousDocuments.filter(doc => 
        gate.dependencies.includes(doc.id)
      ),
      allDocuments: previousDocuments,
      elaborationContext: {
        id: elaboration.id,
        progress: elaboration.completedGates.length / elaboration.targetGates.length,
        phase: gate.phase
      },
      traceabilityRequirements: {
        mustReference: gate.dependencies,
        shouldInfluence: this.gateDependencies.forward[gate.name] || []
      }
    };
  }

  /**
   * Build system prompt for AI document generation
   * @private
   */
  buildSystemPrompt(gate, elaboration) {
    return `You are an expert ${gate.category} specialist working on progressive document elaboration for the NEXUS platform.

Your task is to generate a comprehensive ${gate.label} document that follows industry best practices and maintains perfect traceability.

Key Requirements:
1. Category: ${gate.category}
2. Phase: ${gate.phase}
3. Document Type: ${gate.type}
4. Output Path: ${gate.fileOutput}

Quality Criteria:
${gate.rubric.criteria.map(c => `- ${c.name} (${(c.weight * 100).toFixed(0)}% weight)`).join('\n')}

Generate professional, detailed, and technically accurate content that serves as the foundation for subsequent gates in the progressive elaboration chain.

CRITICAL: Ensure perfect traceability by explicitly referencing previous deliverables and maintaining clear relationships between requirements and solutions.

The document should be production-ready and follow industry standards for ${gate.category} documentation.`;
  }

  /**
   * Build user prompt for AI document generation
   * @private
   */
  buildUserPrompt(gate, context) {
    let prompt = `Generate the ${gate.label} document based on the following information:\n\n`;

    // Add input data
    if (context.inputData && Object.keys(context.inputData).length > 0) {
      prompt += `## Input Data\n${JSON.stringify(context.inputData, null, 2)}\n\n`;
    }

    // Add previous documents for traceability
    if (context.previousDocuments && context.previousDocuments.length > 0) {
      prompt += `## Previous Deliverables (MUST maintain traceability)\n`;
      context.previousDocuments.forEach(doc => {
        prompt += `\n### ${doc.name}\n`;
        prompt += `**File:** ${doc.filePath}\n`;
        prompt += `**Content Preview:** ${doc.content.substring(0, 500)}...\n`;
      });
      prompt += '\n';
    }

    // Add specific requirements
    prompt += `## Specific Requirements\n`;
    prompt += `- ${gate.default_prompt}\n`;
    if (gate.mentor_prompt) {
      prompt += `- Focus: ${gate.mentor_prompt}\n`;
    }
    
    // Add traceability requirements
    if (gate.dependencies && gate.dependencies.length > 0) {
      prompt += `\n**TRACEABILITY REQUIREMENTS:**\n`;
      prompt += `This document MUST elaborate on and reference: ${gate.dependencies.join(', ')}\n`;
      prompt += `Ensure every requirement/decision can be traced back to these source documents.\n`;
    }

    prompt += `\nGenerate a comprehensive, professional ${gate.label} that meets all quality criteria and maintains perfect traceability to previous deliverables.`;

    return prompt;
  }

  /**
   * Process AI response into structured document
   * @private
   */
  processAIResponse(aiResponse, gate, elaboration) {
    try {
      // Extract content from AI response
      const content = aiResponse.content || aiResponse.text || aiResponse.message || '';
      
      if (!content || content.trim().length === 0) {
        throw new Error('AI response is empty or invalid');
      }

      // Calculate word count
      const wordCount = content.split(/\s+/).filter(word => word.length > 0).length;

      // Create structured document
      const document = {
        id: `doc_${gate.name}_${Date.now()}`,
        name: `${gate.label} Document`,
        type: gate.category,
        content: content.trim(),
        metadata: {
          gateId: gate.name,
          category: gate.category,
          phase: gate.phase,
          generatedAt: new Date().toISOString(),
          wordCount: wordCount,
          aiModel: aiResponse.model || 'unknown',
          elaborationId: elaboration.id
        },
        filePath: `documents/${gate.category}/${gate.name}_v${Date.now()}.md`,
        wordCount: wordCount,
        version: '1.0',
        dependencies: gate.dependencies || [],
        traceabilityLinks: []
      };

      return document;

    } catch (error) {
      console.error(`❌ Failed to process AI response for ${gate.name}:`, error);
      
      // Return a fallback document structure
      return {
        id: `doc_${gate.name}_${Date.now()}`,
        name: `${gate.label} Document`,
        type: gate.category,
        content: `# ${gate.label}\n\nError processing AI response: ${error.message}\n\nFallback document content for ${gate.label}.`,
        metadata: {
          gateId: gate.name,
          category: gate.category,
          phase: gate.phase,
          generatedAt: new Date().toISOString(),
          wordCount: 20,
          error: error.message,
          elaborationId: elaboration.id
        },
        filePath: `documents/${gate.category}/${gate.name}_error_v${Date.now()}.md`,
        wordCount: 20,
        version: '1.0',
        dependencies: gate.dependencies || [],
        traceabilityLinks: []
      };
    }
  }

  /**
   * Post-process generated document for consistency
   * @private
   */
  async postProcessDocument(content, gate, context) {
    let processedContent = `# ${gate.label}\n\n`;
    
    // Add document metadata
    processedContent += `**Document ID:** ${gate.name}\n`;
    processedContent += `**Category:** ${gate.category}\n`;
    processedContent += `**Phase:** ${gate.phase}\n`;
    processedContent += `**Generated:** ${new Date().toISOString()}\n`;
    processedContent += `**File Path:** ${gate.fileOutput}\n\n`;
    
    // Add traceability section
    if (gate.dependencies && gate.dependencies.length > 0) {
      processedContent += `## Document Traceability\n\n`;
      processedContent += `This document elaborates on:\n`;
      gate.dependencies.forEach(depId => {
        const depDoc = context.previousDocuments.find(d => d.id === depId);
        if (depDoc) {
          processedContent += `- **${depDoc.name}** (${depDoc.filePath})\n`;
        } else {
          processedContent += `- **${depId}** (referenced)\n`;
        }
      });
      processedContent += '\n---\n\n';
    }

    // Add main content
    processedContent += content;

    // Add document footer
    processedContent += '\n\n---\n\n';
    processedContent += `## Document Information\n\n`;
    processedContent += `- **Quality Criteria:** ${gate.rubric.criteria.map(c => c.name).join(', ')}\n`;
    processedContent += `- **Dependencies:** ${gate.dependencies.join(', ') || 'None'}\n`;
    processedContent += `- **Elaboration ID:** ${context.elaborationContext.id}\n`;
    processedContent += `- **Phase Progress:** ${(context.elaborationContext.progress * 100).toFixed(1)}%\n`;

    return processedContent;
  }

  // Utility methods

  generateElaborationId() {
    return `elaboration_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  async verifyGateDependencies(gateId, elaboration) {
    const gate = this.gates.get(gateId);
    const dependencies = gate.dependencies || [];
    
    const missing = dependencies.filter(depId => 
      !elaboration.generatedDocuments.has(depId)
    );

    return {
      satisfied: missing.length === 0,
      missing,
      total: dependencies.length,
      satisfied_count: dependencies.length - missing.length
    };
  }

  gatherInputData(gateId, elaboration, customInput = {}) {
    const gate = this.gates.get(gateId);
    const inputData = {
      ...elaboration.inputData,
      ...customInput
    };

    // Add content from dependent documents if gate has dependencies
    if (gate && gate.dependencies) {
      for (const depId of gate.dependencies) {
        const depDoc = elaboration.generatedDocuments.get(depId);
        if (depDoc) {
          inputData[depId] = {
            content: depDoc.content,
            metadata: depDoc.metadata
          };
        }
      }
    }

    return inputData;
  }

  getTraceabilityForGate(gateId, elaboration) {
    const links = [];
    
    for (const [linkId, link] of elaboration.traceabilityChain) {
      if (link.source === gateId || link.target === gateId) {
        links.push(link);
      }
    }
    
    return links;
  }

  extractTraceabilityLinks(content, previousDocuments) {
    const links = [];
    
    for (const doc of previousDocuments) {
      // Simple pattern matching for document references
      const pattern = new RegExp(doc.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
      if (pattern.test(content)) {
        links.push({
          documentId: doc.id,
          documentName: doc.name,
          relationship: 'references',
          extractedAt: new Date().toISOString()
        });
      }
    }
    
    return links;
  }

  getNextVersion(gateId) {
    const versions = Array.from(this.documentVersions.keys())
      .filter(key => key.startsWith(`${gateId}_v`))
      .map(key => parseInt(key.split('_v')[1]))
      .filter(v => !isNaN(v));
    
    return versions.length > 0 ? Math.max(...versions) + 1 : 1;
  }

  hashObject(obj) {
    return JSON.stringify(obj).split('').reduce((hash, char) => {
      return ((hash << 5) - hash) + char.charCodeAt(0);
    }, 0);
  }

  /**
   * Get current elaboration status
   * @returns {Object} Elaboration status
   */
  getElaborationStatus() {
    if (!this.currentElaborationId) {
      return { status: 'NO_ACTIVE_ELABORATION' };
    }

    const elaboration = this.elaborationHistory.get(this.currentElaborationId);
    if (!elaboration) {
      return { status: 'ELABORATION_NOT_FOUND' };
    }

    return {
      elaborationId: elaboration.id,
      status: elaboration.status,
      progress: {
        completed: elaboration.completedGates.length,
        total: elaboration.targetGates.length,
        percentage: Math.round((elaboration.completedGates.length / elaboration.targetGates.length) * 100)
      },
      currentPhase: elaboration.currentGate < elaboration.targetGates.length 
        ? this.gates.get(elaboration.targetGates[elaboration.currentGate])?.category 
        : 'COMPLETED',
      documentsGenerated: elaboration.generatedDocuments.size,
      traceabilityLinks: elaboration.traceabilityChain.size,
      duration: elaboration.endTime 
        ? elaboration.endTime - elaboration.startTime 
        : Date.now() - elaboration.startTime
    };
  }

  /**
   * Get comprehensive system status
   * @returns {Object} Agent status with elaboration details
   */
  getStatus() {
    const baseStatus = super.getStatus();
    
    return {
      ...baseStatus,
      elaborationSpecific: {
        totalGates: this.gates.size,
        gatesByCategory: this.getGatesByCategory(),
        activeElaborations: this.elaborationHistory.size,
        currentElaborationId: this.currentElaborationId,
        currentElaborationStatus: this.getElaborationStatus(),
        totalDocumentsGenerated: this.documentVersions.size,
        traceabilityLinksTotal: this.traceabilityMatrix.size
      }
    };
  }

  /**
   * Validate elaboration sequence
   * @param {Object} task - Validation task
   * @returns {Promise<Object>} Validation result
   */
  async validateSequence(task) {
    const { default: ITaskResult } = await import('../interfaces/ITaskResult.js');
    
    try {
      const { elaborationId } = task.requirements;
      const elaboration = this.elaborationHistory.get(elaborationId);
      
      if (!elaboration) {
        throw new Error(`Elaboration not found: ${elaborationId}`);
      }

      const validation = {
        isValid: true,
        issues: [],
        completedGates: elaboration.completedGates.length,
        totalGates: elaboration.targetGates.length,
        missingDependencies: []
      };

      // Check if all dependencies are satisfied for completed gates
      for (const gateId of elaboration.completedGates) {
        const dependencies = this.gateDependencies.forward[gateId] || [];
        for (const depId of dependencies) {
          if (!elaboration.completedGates.includes(depId)) {
            validation.isValid = false;
            validation.issues.push(`Gate ${gateId} completed before dependency ${depId}`);
            validation.missingDependencies.push(depId);
          }
        }
      }

      return ITaskResult.success(task.id, 'Sequence validation completed', {
        metadata: { validation, elaborationId }
      });

    } catch (error) {
      console.error('❌ Sequence validation failed:', error);
      return ITaskResult.failure(task.id, 'Sequence validation failed', [error.message]);
    }
  }

  /**
   * Get elaboration status
   * @param {Object} task - Status request task
   * @returns {Promise<Object>} Elaboration status
   */
  async getElaborationStatus(task) {
    const { default: ITaskResult } = await import('../interfaces/ITaskResult.js');
    
    try {
      const { elaborationId } = task.requirements;
      const elaboration = this.elaborationHistory.get(elaborationId);
      
      if (!elaboration) {
        throw new Error(`Elaboration not found: ${elaborationId}`);
      }

      const status = {
        id: elaboration.id,
        status: elaboration.status,
        startTime: elaboration.startTime,
        currentGate: elaboration.currentGate,
        progress: {
          completed: elaboration.completedGates.length,
          total: elaboration.targetGates.length,
          percentage: Math.round((elaboration.completedGates.length / elaboration.targetGates.length) * 100)
        },
        documents: Array.from(elaboration.generatedDocuments.values()),
        traceabilityLinks: elaboration.traceabilityChain.size,
        nextGate: elaboration.targetGates[elaboration.currentGate] || null
      };

      return ITaskResult.success(task.id, 'Status retrieved successfully', {
        metadata: { status, elaborationId }
      });

    } catch (error) {
      console.error('❌ Failed to get elaboration status:', error);
      return ITaskResult.failure(task.id, 'Failed to get elaboration status', [error.message]);
    }
  }

  /**
   * Reset agent state for reuse
   */
  reset() {
    // Clear elaboration history
    this.elaborationHistory.clear();
    
    // Clear document versions
    this.documentVersions.clear();
    
    // Clear traceability matrix
    this.traceabilityMatrix.clear();
    
    // Reset current elaboration ID
    this.currentElaborationId = null;
    
    // Reset agent status
    this.status = 'IDLE';
    
    // Reset last activity
    this.updateLastActivity();
    
    console.log(`🔄 Agent ${this.getId()} reset and ready for reuse`);
  }

  getGatesByCategory() {
    const categories = {};
    for (const gate of this.gates.values()) {
      if (!categories[gate.category]) {
        categories[gate.category] = 0;
      }
      categories[gate.category]++;
    }
    return categories;
  }
}

// Export event types for elaboration
export { ELABORATION_EVENTS };