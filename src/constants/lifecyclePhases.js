/**
 * NEXUS Platform Challenge Lifecycle Phases
 * Standard 12-phase lifecycle for project management
 */

export const LIFECYCLE_PHASES = {
  // Phase 5.1 - Initiation
  'declared': {
    id: '5.1',
    name: 'Declared',
    description: 'Challenge identified and declared',
    stage: 'Initiation',
    color: '#e3f2fd'
  },
  
  // Phase 5.2 - Planning
  'instantiated': {
    id: '5.2', 
    name: 'Instantiated',
    description: 'Challenge instantiated with initial structure',
    stage: 'Planning',
    color: '#f3e5f5'
  },
  
  // Phase 5.3 - Analysis
  'analyzed': {
    id: '5.3',
    name: 'Analyzed', 
    description: 'Requirements analyzed and defined',
    stage: 'Analysis',
    color: '#e8f5e8'
  },
  
  // Phase 5.4 - Design
  'designed': {
    id: '5.4',
    name: 'Designed',
    description: 'Solution architecture and design completed',
    stage: 'Design', 
    color: '#fff3e0'
  },
  
  // Phase 5.5 - Development
  'implemented': {
    id: '5.5',
    name: 'Implemented',
    description: 'Core implementation completed',
    stage: 'Development',
    color: '#e1f5fe'
  },
  
  // Phase 5.6 - Testing
  'tested': {
    id: '5.6',
    name: 'Tested',
    description: 'Comprehensive testing completed',
    stage: 'Testing',
    color: '#fce4ec'
  },
  
  // Phase 5.7 - Integration
  'integrated': {
    id: '5.7',
    name: 'Integrated', 
    description: 'System integration completed',
    stage: 'Integration',
    color: '#f1f8e9'
  },
  
  // Phase 5.8 - Validation
  'validated': {
    id: '5.8',
    name: 'Validated',
    description: 'Solution validated against requirements',
    stage: 'Validation',
    color: '#e8eaf6'
  },
  
  // Phase 5.9 - Deployment
  'deployed': {
    id: '5.9',
    name: 'Deployed',
    description: 'Solution deployed to production',
    stage: 'Deployment',
    color: '#e0f2f1'
  },
  
  // Phase 5.10 - Monitoring
  'monitored': {
    id: '5.10',
    name: 'Monitored',
    description: 'Solution monitoring and metrics collection',
    stage: 'Operations',
    color: '#fff8e1'
  },
  
  // Phase 5.11 - Optimization
  'optimized': {
    id: '5.11',
    name: 'Optimized',
    description: 'Performance optimization and refinement',
    stage: 'Operations',
    color: '#fafafa'
  },
  
  // Phase 5.12 - Completion
  'completed': {
    id: '5.12',
    name: 'Completed',
    description: 'Challenge successfully completed',
    stage: 'Closure',
    color: '#e8f5e8'
  }
};

export const LIFECYCLE_STAGES = {
  'Initiation': { color: '#2196f3', phases: ['5.1'] },
  'Planning': { color: '#9c27b0', phases: ['5.2'] },
  'Analysis': { color: '#4caf50', phases: ['5.3'] },
  'Design': { color: '#ff9800', phases: ['5.4'] },
  'Development': { color: '#00bcd4', phases: ['5.5'] },
  'Testing': { color: '#e91e63', phases: ['5.6'] },
  'Integration': { color: '#8bc34a', phases: ['5.7'] },
  'Validation': { color: '#673ab7', phases: ['5.8'] },
  'Deployment': { color: '#009688', phases: ['5.9'] },
  'Operations': { color: '#ffc107', phases: ['5.10', '5.11'] },
  'Closure': { color: '#4caf50', phases: ['5.12'] }
};

export const getPhaseInfo = (lifecyclePhase) => {
  return LIFECYCLE_PHASES[lifecyclePhase] || {
    id: '?',
    name: lifecyclePhase || 'Unknown',
    description: 'Custom or unknown phase',
    stage: 'Unknown',
    color: '#f5f5f5'
  };
};

export const getStageColor = (stage) => {
  return LIFECYCLE_STAGES[stage]?.color || '#607d8b';
};

export const getPhaseProgress = (lifecyclePhase) => {
  const phase = LIFECYCLE_PHASES[lifecyclePhase];
  if (!phase) return 0;
  
  const phaseNumber = parseFloat(phase.id);
  return Math.round(((phaseNumber - 5.0) / 1.2) * 100); // Convert 5.1-5.12 to 0-100%
};