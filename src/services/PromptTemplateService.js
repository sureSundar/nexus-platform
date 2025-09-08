/**
 * NEXUS Comprehensive Prompt Template Service
 * Manages 2,000+ AI prompt templates (50 Gates × 4 ETVX × 10 AI Interventions)
 * Optimized for Ollama + Llama 3.1 with intelligent caching and template inheritance
 */

import promptTemplates from '../config/aiPromptTemplates.json';

class PromptTemplateService {
  constructor() {
    this.templates = null;
    this.comprehensiveTemplates = null;
    this.cache = new Map();
    this.loadTemplates();
  }

  /**
   * Load comprehensive prompt templates from JSON configuration
   */
  async loadTemplates() {
    try {
      // Try to load comprehensive templates first (from public folder)
      const comprehensiveResponse = await fetch('/config/comprehensiveAIPrompts.json');
      if (comprehensiveResponse.ok) {
        this.comprehensiveTemplates = await comprehensiveResponse.json();
      }
      
      // Load fallback basic templates (from public folder)
      const basicResponse = await fetch('/config/aiPromptTemplates.json');
      if (basicResponse.ok) {
        this.templates = await basicResponse.json();
      }
      
      console.log('🤖 Comprehensive AI Templates loaded:', this.comprehensiveTemplates.metadata);
      console.log('📊 Total templates available:', this.comprehensiveTemplates.metadata.total_templates);
    } catch (error) {
      console.error('Failed to load AI prompt templates:', error);
      this.templates = this.getFallbackTemplates();
    }
  }

  /**
   * Generate comprehensive AI prompt using the 2,000 template system
   * @param {Object} challengeContext - Challenge context information
   * @param {string} gateName - Gate name (e.g., 'problem_identification')
   * @param {string} etvxComponent - ETVX component ('entry_criteria', 'task_activities', 'verification_criteria', 'exit_criteria')
   * @param {string} aiIntervention - AI intervention type ('etvx_generation', 'definition_assistance', etc.)
   * @param {Object} additionalContext - Additional context for specific interventions
   */
  generateComprehensivePrompt(challengeContext, gateName, etvxComponent, aiIntervention, additionalContext = {}) {
    const cacheKey = `${gateName}_${etvxComponent}_${aiIntervention}`;
    
    if (this.cache.has(cacheKey)) {
      return this.fillComprehensiveTemplate(this.cache.get(cacheKey), challengeContext, additionalContext);
    }

    // Try to get from comprehensive templates first
    if (this.comprehensiveTemplates && this.comprehensiveTemplates.prompt_templates[gateName]) {
      const gateTemplates = this.comprehensiveTemplates.prompt_templates[gateName];
      if (gateTemplates[etvxComponent] && gateTemplates[etvxComponent][aiIntervention]) {
        const template = gateTemplates[etvxComponent][aiIntervention];
        this.cache.set(cacheKey, template);
        return this.fillComprehensiveTemplate(template, challengeContext, additionalContext);
      }
    }

    // Fallback to basic template system
    return this.generateETVXPrompt(challengeContext, gateName, challengeContext.domain || 'general');
  }

  /**
   * Generate ETVX prompt for specific gate and domain (legacy method for backward compatibility)
   */
  generateETVXPrompt(challengeContext, gateName, domain, etvxComponent = 'entry_criteria') {
    // Use comprehensive system if available
    if (this.comprehensiveTemplates) {
      return this.generateComprehensivePrompt(challengeContext, gateName, etvxComponent, 'etvx_generation');
    }

    // Fallback to original implementation
    const cacheKey = `etvx_${gateName}_${domain}`;
    
    if (this.cache.has(cacheKey)) {
      return this.fillTemplate(this.cache.get(cacheKey), challengeContext, gateName, domain);
    }

    // Try to get template from comprehensive structure first, then fallback
    const gateTemplates = this.templates?.prompt_templates?.[gateName];
    const baseTemplate = gateTemplates?.entry_criteria?.etvx_generation || 
                        gateTemplates?.task_activities?.etvx_generation ||
                        this.templates?.prompt_templates?.etvx_generation?.base_template || 
                        this.getFallbackETVXTemplate();
    const gateSpecific = this.templates?.prompt_templates?.etvx_generation?.gate_specific_templates?.[gateName];
    
    let gateGuidance = '';
    if (gateSpecific) {
      gateGuidance = gateSpecific.guidance;
      
      // Add domain-specific guidance if available
      if (gateSpecific.domain_variations && gateSpecific.domain_variations[domain.toLowerCase()]) {
        gateGuidance += '\n\nDomain-Specific Focus: ' + gateSpecific.domain_variations[domain.toLowerCase()];
      }
    }

    const gateCategory = this.getGateCategory(gateName);
    
    const prompt = baseTemplate
      .replace(/{gate_specific_guidance}/g, gateGuidance)
      .replace(/{gate_category}/g, gateCategory);

    this.cache.set(cacheKey, prompt);
    return this.fillTemplate(prompt, challengeContext, gateName, domain);
  }

  /**
   * Generate challenge definition assistance prompt
   */
  generateDefinitionAssistancePrompt(challengeContext, domain, selectedGates) {
    const baseTemplate = this.templates?.prompt_templates?.definition_assistance?.base_template || 
                        'You are helping refine challenge definition. Provide constructive feedback and suggestions.';
    const domainGuidance = this.templates?.prompt_templates?.definition_assistance?.domain_specific_guidance?.[domain.toLowerCase()] || '';
    
    return baseTemplate
      .replace(/{domain_specific_guidance}/g, domainGuidance)
      .replace(/{challenge_name}/g, challengeContext.name || 'Unnamed Challenge')
      .replace(/{challenge_description}/g, challengeContext.description || 'No description provided')
      .replace(/{domain}/g, domain)
      .replace(/{selected_gates}/g, selectedGates.join(', '))
      .replace(/{current_phase}/g, challengeContext.lifecycle_phase || 'declared');
  }

  /**
   * Generate contextual guidance prompt
   */
  generateContextualGuidancePrompt(challengeContext, domain, currentGate, progress, blockers) {
    const baseTemplate = this.templates?.prompt_templates?.contextual_guidance?.base_template || 
                        'You are providing contextual guidance for systematic execution. Provide specific next steps.';
    const gateGuidance = this.templates?.prompt_templates?.contextual_guidance?.gate_specific_guidance?.[currentGate] || 'Focus on systematic execution of this gate.';
    
    return baseTemplate
      .replace(/{gate_specific_guidance}/g, gateGuidance)
      .replace(/{challenge_name}/g, challengeContext.name || 'Current Challenge')
      .replace(/{domain}/g, domain || 'General')
      .replace(/{current_gate}/g, currentGate)
      .replace(/{progress}/g, progress || 0)
      .replace(/{current_phase}/g, challengeContext.lifecycle_phase || 'in-progress')
      .replace(/{time_spent}/g, challengeContext.time_spent || 'Unknown')
      .replace(/{current_blockers}/g, (blockers || []).join(', ') || 'None reported');
  }

  /**
   * Generate rubric creation prompt
   */
  generateRubricCreationPrompt(challengeContext, domain, selectedGates, evaluationFocus) {
    const baseTemplate = this.templates?.prompt_templates?.rubric_creation?.base_template || 
                        'You are creating evaluation rubrics. Define clear criteria and scoring scales.';
    const domainKey = (domain || challengeContext.domain)?.toLowerCase() || 'general';
    const domainStandards = this.templates?.prompt_templates?.rubric_creation?.domain_specific_standards?.[domainKey] || 'Apply general quality standards.';
    
    return baseTemplate
      .replace(/{domain_specific_standards}/g, domainStandards)
      .replace(/{challenge_name}/g, challengeContext.name || 'Challenge')
      .replace(/{domain}/g, challengeContext.domain || 'General')
      .replace(/{selected_gates}/g, selectedGates.join(', '))
      .replace(/{evaluation_focus}/g, evaluationFocus || 'comprehensive evaluation');
  }

  /**
   * Generate submission evaluation prompt
   */
  generateSubmissionEvaluationPrompt(challengeContext, domain, rubrics, submissionContent) {
    const baseTemplate = this.templates?.prompt_templates?.submission_evaluation?.base_template || 
                        'You are evaluating a challenge submission. Provide detailed feedback and scoring.';
    const domainKey = (domain || challengeContext.domain)?.toLowerCase() || 'general';
    const evaluationGuidelines = this.templates?.prompt_templates?.submission_evaluation?.evaluation_guidelines?.[domainKey] || 'Apply general evaluation criteria.';
    
    return baseTemplate
      .replace(/{evaluation_guidelines}/g, evaluationGuidelines)
      .replace(/{challenge_name}/g, challengeContext.name || 'Challenge')
      .replace(/{domain}/g, challengeContext.domain || 'General')
      .replace(/{submission_type}/g, 'general')
      .replace(/{rubrics}/g, JSON.stringify(rubrics, null, 2))
      .replace(/{submission_content}/g, JSON.stringify(submissionContent, null, 2));
  }

  /**
   * Generate progress nudging prompt
   */
  generateProgressNudgingPrompt(challengeContext, domain, currentGate, progress, daysInactive, blockers) {
    const baseTemplate = this.templates?.prompt_templates?.progress_nudging?.base_template || 
                        'You are providing motivational guidance. Encourage progress and suggest next actions.';
    const domainKey = (domain || challengeContext.domain)?.toLowerCase() || 'general';
    const motivationalApproach = this.templates?.prompt_templates?.progress_nudging?.motivational_approach?.[domainKey] || 'Focus on systematic execution and continuous improvement.';
    
    return baseTemplate
      .replace(/{motivational_approach}/g, motivationalApproach)
      .replace(/{challenge_name}/g, challengeContext.name || 'Your Challenge')
      .replace(/{domain}/g, challengeContext.domain || 'General')
      .replace(/{current_gate}/g, currentGate)
      .replace(/{progress}/g, progress || 0)
      .replace(/{days_inactive}/g, daysInactive || 0)
      .replace(/{target_date}/g, challengeContext.target_date || 'Not set')
      .replace(/{blockers}/g, (blockers || []).join(', ') || 'None reported');
  }

  /**
   * Get all available gates by category
   */
  getGatesByCategory() {
    return this.templates.gate_categories;
  }

  /**
   * Get category for a specific gate
   */
  getGateCategory(gateName) {
    for (const [categoryKey, categoryData] of Object.entries(this.templates.gate_categories)) {
      if (categoryData.gates.includes(gateName)) {
        return categoryData.name;
      }
    }
    return 'General';
  }

  /**
   * Get all gates as flat array
   */
  getAllGates() {
    const allGates = [];
    Object.values(this.templates.gate_categories).forEach(category => {
      allGates.push(...category.gates);
    });
    return allGates;
  }

  /**
   * Check if gate has specific template configuration
   */
  hasGateSpecificTemplate(gateName, templateType = 'etvx_generation') {
    return !!(this.templates.prompt_templates[templateType]?.gate_specific_templates?.[gateName]);
  }

  /**
   * Get domain-specific variations for a gate
   */
  getDomainVariations(gateName, templateType = 'etvx_generation') {
    const gateTemplate = this.templates.prompt_templates[templateType]?.gate_specific_templates?.[gateName];
    return gateTemplate?.domain_variations || {};
  }

  /**
   * Fill comprehensive template with actual values and additional context
   */
  fillComprehensiveTemplate(template, challengeContext, additionalContext = {}) {
    let filledTemplate = template
      .replace(/{challenge_name}/g, challengeContext.name || 'Unnamed Challenge')
      .replace(/{challenge_description}/g, challengeContext.description || 'No description provided')
      .replace(/{domain}/g, challengeContext.domain || 'General')
      .replace(/{gate_name}/g, additionalContext.gateName || 'current_gate')
      .replace(/{current_gate}/g, additionalContext.currentGate || additionalContext.gateName || 'current_gate')
      .replace(/{progress}/g, additionalContext.progress || '0')
      .replace(/{current_status}/g, additionalContext.currentStatus || 'in_progress')
      .replace(/{blockers}/g, (additionalContext.blockers || []).join(', ') || 'None reported')
      .replace(/{user_experience_level}/g, additionalContext.userExperience || 'intermediate')
      .replace(/{industry}/g, additionalContext.industry || challengeContext.domain || 'General')
      .replace(/{days_inactive}/g, additionalContext.daysInactive || '0')
      .replace(/{target_date}/g, challengeContext.target_date || 'Not set')
      .replace(/{current_activity}/g, additionalContext.currentActivity || 'Not specified')
      .replace(/{verification_status}/g, additionalContext.verificationStatus || 'pending')
      .replace(/{exit_status}/g, additionalContext.exitStatus || 'not_ready')
      .replace(/{submission_content}/g, additionalContext.submissionContent || 'No submission provided')
      .replace(/{evaluation_rubric}/g, additionalContext.evaluationRubric || 'Standard rubric')
      .replace(/{current_criteria}/g, additionalContext.currentCriteria || 'No criteria defined')
      .replace(/{current_activities}/g, additionalContext.currentActivities || 'No activities defined')
      .replace(/{verification_evidence}/g, additionalContext.verificationEvidence || 'No evidence provided')
      .replace(/{exit_deliverables}/g, additionalContext.exitDeliverables || 'No deliverables specified')
      .replace(/{selected_gates}/g, (additionalContext.selectedGates || []).join(', ') || 'None selected');

    return filledTemplate;
  }

  /**
   * Fill template with actual values (legacy method)
   */
  fillTemplate(template, challengeContext, gateName, domain) {
    return template
      .replace(/{challenge_name}/g, challengeContext.name || 'Unnamed Challenge')
      .replace(/{challenge_description}/g, challengeContext.description || 'No description provided')
      .replace(/{domain}/g, domain || 'General')
      .replace(/{gate_name}/g, gateName || 'current_gate')
      .replace(/{gate_category}/g, this.getGateCategory(gateName));
  }

  /**
   * Get fallback ETVX template for error cases
   */
  getFallbackETVXTemplate() {
    return `You are an expert systematic execution mentor for the NEXUS platform.

CONTEXT:
- Challenge: {challenge_name}
- Domain: {domain}
- Gate: {gate_name}

Generate specific, actionable ETVX criteria for this gate. Focus on systematic execution principles.

Return JSON format: {"criteria": ["criterion1", "criterion2", "criterion3"]}`;
  }

  /**
   * Get fallback templates for error cases
   */
  getFallbackTemplates() {
    return {
      metadata: {
        version: "1.0.0-fallback",
        description: "Fallback templates for error cases"
      },
      prompt_templates: {
        etvx_generation: {
          base_template: this.getFallbackETVXTemplate()
        }
      },
      gate_categories: {
        general: {
          name: "General",
          gates: ["problem_identification", "requirements_analysis", "solution_design", "implementation", "validation"]
        }
      }
    };
  }

  /**
   * Get template metadata
   */
  getMetadata() {
    return this.templates.metadata;
  }

  /**
   * Get integration configuration
   */
  getIntegrationConfig() {
    return this.templates.integration_config;
  }

  /**
   * Validate template completeness
   */
  validateTemplates() {
    const validation = {
      valid: true,
      issues: [],
      stats: {
        total_gates: this.getAllGates().length,
        gates_with_specific_templates: 0,
        domains_supported: Object.keys(this.templates.prompt_templates.definition_assistance.domain_specific_guidance).length
      }
    };

    // Check gate-specific templates
    const allGates = this.getAllGates();
    const gateSpecificTemplates = this.templates.prompt_templates.etvx_generation.gate_specific_templates;
    
    validation.stats.gates_with_specific_templates = Object.keys(gateSpecificTemplates).length;

    // Check for missing critical templates
    const criticalGates = ['problem_identification', 'functional_requirements', 'system_architecture', 'code_implementation', 'user_acceptance_testing'];
    criticalGates.forEach(gate => {
      if (!gateSpecificTemplates[gate]) {
        validation.issues.push(`Missing template for critical gate: ${gate}`);
        validation.valid = false;
      }
    });

    return validation;
  }

  /**
   * Clear template cache
   */
  clearCache() {
    this.cache.clear();
  }
}

export default new PromptTemplateService();
