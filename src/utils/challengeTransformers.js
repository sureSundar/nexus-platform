/**
 * Challenge Data Transformers
 * XSD → XML → XSL → JSON → React.js Glassmorphic UI/UX
 * 
 * This module handles the transformation pipeline:
 * 1. XSD defines the schema structure
 * 2. XML stores the raw challenge data
 * 3. XSL transforms XML for presentation
 * 4. JSON provides React-friendly data format
 * 5. React.js renders glassmorphic UI/UX
 */

// XSD-driven gate categories (from schema)
export const GATE_CATEGORIES = {
  'ideation_discovery': {
    name: 'Ideation & Discovery',
    icon: '💡',
    color: '#ff6b6b',
    gates: [
      'problem_identification',
      'market_research',
      'stakeholder_analysis',
      'opportunity_assessment',
      'initial_concept'
    ]
  },
  'requirements_planning': {
    name: 'Requirements & Planning',
    icon: '📋',
    color: '#4ecdc4',
    gates: [
      'requirements_gathering',
      'functional_requirements',
      'non_functional_requirements',
      'user_stories',
      'acceptance_criteria',
      'project_charter',
      'resource_planning',
      'timeline_estimation'
    ]
  },
  'design_architecture': {
    name: 'Design & Architecture',
    icon: '🏗️',
    color: '#45b7d1',
    gates: [
      'system_architecture',
      'ui_ux_design',
      'database_design',
      'api_design',
      'security_design',
      'integration_design',
      'component_design',
      'interface_design',
      'data_flow_design',
      'deployment_architecture'
    ]
  },
  'development_delivery': {
    name: 'Development & Delivery',
    icon: '⚡',
    color: '#96ceb4',
    gates: [
      'environment_setup',
      'core_development',
      'feature_implementation',
      'integration_development',
      'api_implementation',
      'database_implementation',
      'security_implementation',
      'performance_optimization',
      'code_review',
      'deployment_preparation'
    ]
  },
  'demo_validation': {
    name: 'Demo & Validation',
    icon: '✅',
    color: '#feca57',
    gates: [
      'unit_testing',
      'integration_testing',
      'user_acceptance_testing',
      'performance_testing',
      'security_testing',
      'demo_preparation',
      'stakeholder_demo'
    ]
  },
  'postmortem_reporting': {
    name: 'Postmortem & Reporting',
    icon: '📊',
    color: '#ff9ff3',
    gates: [
      'results_analysis',
      'performance_metrics',
      'lessons_learned',
      'best_practices',
      'documentation_update',
      'knowledge_transfer',
      'process_improvement',
      'final_report',
      'project_closure',
      'archive_preparation'
    ]
  }
};

/**
 * Transform XML challenge data to JSON format for React UI
 * @param {Object} xmlData - Raw XML challenge data
 * @returns {Object} JSON formatted for React components
 */
export const xmlToJson = (xmlData) => {
  // Safety check: handle undefined/null xmlData
  if (!xmlData || typeof xmlData !== 'object') {
    console.warn('xmlToJson received invalid data:', xmlData);
    xmlData = {}; // Use empty object as fallback
  }
  
  return {
    metadata: {
      id: xmlData.id || generateId(),
      title: xmlData.name || 'Untitled Challenge',
      description: xmlData.description || '',
      domain: xmlData.domain || 'Technology',
      status: xmlData.status || 'declared',
      lifecycle_phase: xmlData.lifecycle_phase || 'declared',
      created_at: xmlData.created_at || new Date().toISOString(),
      updated_at: xmlData.updated_at || new Date().toISOString(),
      priority: xmlData.priority || 'medium',
      tags: xmlData.tags || []
    },
    gates: {
      selected: Array.isArray(xmlData.gates) ? xmlData.gates : [],
      categories: Object.keys(GATE_CATEGORIES).reduce((acc, categoryId) => {
        const category = GATE_CATEGORIES[categoryId];
        const selectedGatesInCategory = (Array.isArray(xmlData.gates) ? xmlData.gates : []).filter(gateId => 
          category.gates.includes(gateId)
        );
        
        acc[categoryId] = {
          ...category,
          selectedGates: selectedGatesInCategory,
          progress: selectedGatesInCategory.length / category.gates.length
        };
        return acc;
      }, {})
    },
    etvx: transformEtvxToJson(xmlData.etvx || {}, Array.isArray(xmlData.gates) ? xmlData.gates : []),
    lifecycle: {
      current_phase: xmlData.lifecycle_phase || 'declared',
      phases: [
        { id: 'declared', name: '5.1 Declare', status: getPhaseStatus('declared', xmlData.lifecycle_phase) },
        { id: 'defined', name: '5.2 Define', status: getPhaseStatus('defined', xmlData.lifecycle_phase) },
        { id: 'instantiated', name: '5.3 Instantiate', status: getPhaseStatus('instantiated', xmlData.lifecycle_phase) },
        { id: 'published', name: '5.4 Publish', status: getPhaseStatus('published', xmlData.lifecycle_phase) },
        { id: 'competing', name: '5.5 Compete', status: getPhaseStatus('competing', xmlData.lifecycle_phase) },
        { id: 'collaborating', name: '5.6 Collaborate', status: getPhaseStatus('collaborating', xmlData.lifecycle_phase) },
        { id: 'submitted', name: '5.7 Submit', status: getPhaseStatus('submitted', xmlData.lifecycle_phase) },
        { id: 'evaluated', name: '5.8 Evaluate', status: getPhaseStatus('evaluated', xmlData.lifecycle_phase) },
        { id: 'resulted', name: '5.9 Result', status: getPhaseStatus('resulted', xmlData.lifecycle_phase) },
        { id: 'retrospective', name: '5.10 Retro', status: getPhaseStatus('retrospective', xmlData.lifecycle_phase) },
        { id: 'closed', name: '5.11 Close', status: getPhaseStatus('closed', xmlData.lifecycle_phase) },
        { id: 'archived', name: '5.12 Archive', status: getPhaseStatus('archived', xmlData.lifecycle_phase) }
      ],
      progress: calculateLifecycleProgress(xmlData.lifecycle_phase)
    },
    ui: {
      theme: {
        primaryColor: getDomainColor(xmlData.domain),
        glassmorphism: {
          background: 'rgba(255, 255, 255, 0.1)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          borderRadius: '12px'
        }
      },
      layout: {
        sections: ['metadata', 'lifecycle', 'gates', 'etvx'],
        activeSection: 'metadata'
      }
    }
  };
};

/**
 * Transform JSON back to XML for storage
 * @param {Object} jsonData - JSON challenge data
 * @returns {Object} XML-compatible data structure
 */
export const jsonToXml = (jsonData) => {
  return {
    id: jsonData.metadata.id,
    name: jsonData.metadata.title,
    description: jsonData.metadata.description,
    domain: jsonData.metadata.domain,
    status: jsonData.metadata.status,
    lifecycle_phase: jsonData.lifecycle.current_phase,
    created_at: jsonData.metadata.created_at,
    updated_at: new Date().toISOString(),
    priority: jsonData.metadata.priority,
    tags: jsonData.metadata.tags,
    gates: jsonData.gates.selected,
    etvx: transformEtvxToXml(jsonData.etvx)
  };
};

/**
 * Transform ETVX data to JSON format
 */
const transformEtvxToJson = (etvxData, selectedGates) => {
  return selectedGates.reduce((acc, gateId) => {
    const gateEtvx = etvxData[gateId] || {};
    acc[gateId] = {
      gate_name: formatGateName(gateId),
      category: findGateCategory(gateId),
      entry_criteria: {
        description: gateEtvx.entryCriteria || '',
        checklist: parseChecklist(gateEtvx.entryCriteria),
        status: 'pending'
      },
      task_activities: {
        description: gateEtvx.taskActivities || '',
        tasks: parseTasks(gateEtvx.taskActivities),
        progress: 0
      },
      verification_criteria: {
        description: gateEtvx.verificationCriteria || '',
        tests: parseTests(gateEtvx.verificationCriteria),
        passed: false
      },
      exit_criteria: {
        description: gateEtvx.exitCriteria || '',
        deliverables: parseDeliverables(gateEtvx.exitCriteria),
        completed: false
      }
    };
    return acc;
  }, {});
};

/**
 * Transform ETVX JSON back to XML format
 */
const transformEtvxToXml = (etvxJson) => {
  return Object.keys(etvxJson).reduce((acc, gateId) => {
    const gateData = etvxJson[gateId];
    acc[gateId] = {
      entryCriteria: gateData.entry_criteria.description,
      taskActivities: gateData.task_activities.description,
      verificationCriteria: gateData.verification_criteria.description,
      exitCriteria: gateData.exit_criteria.description
    };
    return acc;
  }, {});
};

// Helper functions
const generateId = () => `challenge_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

const getPhaseStatus = (phaseId, currentPhase) => {
  const phases = ['declared', 'defined', 'instantiated', 'published', 'competing', 'collaborating', 'submitted', 'evaluated', 'resulted', 'retrospective', 'closed', 'archived'];
  const currentIndex = phases.indexOf(currentPhase);
  const phaseIndex = phases.indexOf(phaseId);
  
  if (phaseIndex < currentIndex) return 'completed';
  if (phaseIndex === currentIndex) return 'active';
  return 'pending';
};

const calculateLifecycleProgress = (currentPhase) => {
  const phases = ['declared', 'defined', 'instantiated', 'published', 'competing', 'collaborating', 'submitted', 'evaluated', 'resulted', 'retrospective', 'closed', 'archived'];
  const currentIndex = phases.indexOf(currentPhase);
  return ((currentIndex + 1) / phases.length) * 100;
};

const getDomainColor = (domain) => {
  const colors = {
    'Technology': '#0e639c',
    'Business': '#2e7d32',
    'Research': '#7b1fa2',
    'Education': '#f57c00',
    'Healthcare': '#c62828',
    'Finance': '#1565c0'
  };
  return colors[domain] || '#0e639c';
};

const formatGateName = (gateId) => {
  return gateId.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
};

const findGateCategory = (gateId) => {
  for (const [categoryId, category] of Object.entries(GATE_CATEGORIES)) {
    if (category.gates.includes(gateId)) {
      return categoryId;
    }
  }
  return 'unknown';
};

const parseChecklist = (text) => {
  if (!text) return [];
  return text.split('\n').filter(line => line.trim()).map(item => ({
    id: generateId(),
    text: item.trim(),
    completed: false
  }));
};

const parseTasks = (text) => {
  if (!text) return [];
  return text.split('\n').filter(line => line.trim()).map(task => ({
    id: generateId(),
    name: task.trim(),
    progress: 0,
    status: 'pending'
  }));
};

const parseTests = (text) => {
  if (!text) return [];
  return text.split('\n').filter(line => line.trim()).map(test => ({
    id: generateId(),
    name: test.trim(),
    passed: false,
    result: null
  }));
};

const parseDeliverables = (text) => {
  if (!text) return [];
  return text.split('\n').filter(line => line.trim()).map(deliverable => ({
    id: generateId(),
    name: deliverable.trim(),
    completed: false,
    url: null
  }));
};

export default {
  xmlToJson,
  jsonToXml,
  GATE_CATEGORIES
};
