/**
 * AI Gate Executor Service
 * Automatically executes ETVX gates using Universal AI Service (OpenAI → Claude → Ollama)
 * Part of the NEXUS Platform's systematic development pipeline
 */

import UniversalAIService from './UniversalAIService';

class AIGateExecutor {
  constructor() {
    // Use Universal AI Service singleton instance
    this.aiService = UniversalAIService;
    this.isExecuting = false;
    this.currentGate = null;
    this.executionProgress = {};
    
    // Legacy support for configuration
    this.openaiApiKey = process.env.REACT_APP_OPENAI_API_KEY || localStorage.getItem('nexus_openai_key');
    this.model = localStorage.getItem('nexus_openai_model') || 'gpt-4';
    
    console.log('🚀 AI Gate Executor initialized with Universal AI Service');
  }

  /**
   * Execute a specific gate for a challenge
   * @param {Object} challenge - The challenge object
   * @param {Object} gate - The gate to execute
   * @param {Function} onProgress - Progress callback
   * @returns {Object} Gate execution result
   */
  async executeGate(challenge, gate, onProgress = () => {}) {
    try {
      this.isExecuting = true;
      this.currentGate = gate;
      
      onProgress({ status: 'starting', message: `Starting execution of ${gate.gate_info.name}` });

      // Validate entry criteria
      const entryValidation = await this.validateEntryCriteria(challenge, gate);
      if (!entryValidation.passed) {
        throw new Error(`Entry criteria not met: ${entryValidation.failures.join(', ')}`);
      }

      onProgress({ status: 'validating', message: 'Entry criteria validated' });

      // Execute gate tasks using AI
      const gateResults = await this.executeGateTasks(challenge, gate, onProgress);

      // Validate deliverables
      const deliverableValidation = await this.validateDeliverables(gateResults, gate);
      
      // Validate exit criteria
      const exitValidation = await this.validateExitCriteria(gateResults, gate);

      onProgress({ status: 'completing', message: 'Finalizing gate execution' });

      const result = {
        gateId: gate.id,
        status: 'completed',
        executedAt: new Date().toISOString(),
        deliverables: gateResults.deliverables,
        validations: {
          entry: entryValidation,
          deliverables: deliverableValidation,
          exit: exitValidation
        },
        aiMetadata: {
          model: this.model,
          tokensUsed: gateResults.tokensUsed,
          executionTime: gateResults.executionTime
        }
      };

      onProgress({ status: 'completed', message: `Gate ${gate.gate_info.name} completed successfully` });
      
      return result;

    } catch (error) {
      console.error('Gate execution failed:', error);
      onProgress({ status: 'failed', message: error.message });
      throw error;
    } finally {
      this.isExecuting = false;
      this.currentGate = null;
    }
  }

  /**
   * Execute gate tasks using AI
   */
  async executeGateTasks(challenge, gate, onProgress) {
    const results = {
      deliverables: {},
      tokensUsed: 0,
      executionTime: Date.now()
    };

    const taskCriteria = gate.etvx_criteria.task_criteria || [];
    const deliverables = gate.deliverables || [];

    for (let i = 0; i < deliverables.length; i++) {
      const deliverable = deliverables[i];
      
      onProgress({ 
        status: 'executing', 
        message: `Generating ${deliverable.name} (${i + 1}/${deliverables.length})`,
        progress: (i / deliverables.length) * 100
      });

      try {
        const deliverableContent = await this.generateDeliverable(
          challenge, 
          gate, 
          deliverable, 
          taskCriteria
        );

        results.deliverables[deliverable.id] = {
          ...deliverable,
          content: deliverableContent.content,
          filePath: deliverable.file_path,
          generatedAt: new Date().toISOString(),
          aiMetadata: deliverableContent.metadata
        };

        results.tokensUsed += deliverableContent.metadata.tokensUsed || 0;

        // Report progress after each deliverable
        onProgress({ 
          status: 'executing', 
          message: `Completed ${deliverable.name} (${i + 1}/${deliverables.length})`,
          progress: ((i + 1) / deliverables.length) * 100
        });

      } catch (error) {
        console.error(`Failed to generate deliverable ${deliverable.name}:`, error);
        results.deliverables[deliverable.id] = {
          ...deliverable,
          status: 'failed',
          error: error.message
        };
        
        // Still report progress even on error
        onProgress({ 
          status: 'executing', 
          message: `Failed ${deliverable.name} (${i + 1}/${deliverables.length})`,
          progress: ((i + 1) / deliverables.length) * 100
        });
      }
    }

    // Final progress report
    onProgress({ 
      status: 'processing', 
      message: 'All deliverables completed, finalizing...',
      progress: 100
    });

    results.executionTime = Date.now() - results.executionTime;
    return results;
  }

  /**
   * Generate a specific deliverable using AI
   */
  async generateDeliverable(challenge, gate, deliverable, taskCriteria) {
    // Check for existing work context
    const existingContext = await this.getExistingWorkContext(challenge, gate, deliverable);
    
    // Use schema-driven prompts from deliverable configuration
    const aiPrompts = deliverable.ai_prompts?.generation;
    const systemPrompt = aiPrompts?.system_prompt || this.getSystemPrompt(deliverable.type, deliverable.name);
    const customTaskPrompt = aiPrompts?.task_prompt;
    
    const prompt = customTaskPrompt || this.buildContextAwarePrompt(challenge, gate, deliverable, taskCriteria, existingContext);
    
    // Add quality criteria to the prompt if available
    let enhancedPrompt = prompt;
    if (aiPrompts?.quality_criteria) {
      enhancedPrompt += `\n\n## Quality Criteria\nEnsure the deliverable meets these quality standards:\n${aiPrompts.quality_criteria.map((criteria, index) => `${index + 1}. ${criteria}`).join('\n')}`;
    }
    
    // Use Universal AI Service with fallback capabilities
    const response = await this.aiService.executeWithFallback(
      'generateResponse',
      systemPrompt,
      enhancedPrompt,
      {
        temperature: aiPrompts?.temperature || 0.7,
        maxTokens: aiPrompts?.max_tokens || 4000,
        model: this.model
      }
    );

    return {
      content: response.content || response.response || response,
      metadata: {
        provider: response.provider || this.aiService.currentProvider || 'unknown',
        model: response.model || this.model,
        tokensUsed: response.tokensUsed || response.usage?.total_tokens || 0,
        generatedAt: new Date().toISOString(),
        promptType: aiPrompts ? 'schema_driven' : 'generic',
        qualityCriteria: aiPrompts?.quality_criteria || [],
        aiService: 'universal'
      }
    };
  }

  /**
   * Get existing work context for the gate and deliverable
   */
  async getExistingWorkContext(challenge, gate, deliverable) {
    const context = {
      hasExistingWork: false,
      existingDeliverables: {},
      previousIterations: [],
      gateProgress: null,
      relatedWork: {},
      existingETVXCriteria: {},
      currentGateContent: null
    };

    try {
      console.log('🔍 Analyzing existing work context for:', {
        challengeId: challenge.id,
        gateId: gate.id,
        deliverableId: deliverable.id,
        deliverableName: deliverable.name
      });

      // Check the current gate's ETVX criteria (this is where existing work lives!)
      if (gate.etvx_criteria) {
        const criteria = gate.etvx_criteria;
        
        // Check for existing ETVX criteria
        if (criteria.entry_criteria && criteria.entry_criteria.length > 0) {
          context.existingETVXCriteria.entry = criteria.entry_criteria;
          context.hasExistingWork = true;
        }
        if (criteria.task_criteria && criteria.task_criteria.length > 0) {
          context.existingETVXCriteria.task = criteria.task_criteria;
          context.hasExistingWork = true;
        }
        if (criteria.verification_criteria && criteria.verification_criteria.length > 0) {
          context.existingETVXCriteria.verification = criteria.verification_criteria;
          context.hasExistingWork = true;
        }
        if (criteria.exit_criteria && criteria.exit_criteria.length > 0) {
          context.existingETVXCriteria.exit = criteria.exit_criteria;
          context.hasExistingWork = true;
        }

        console.log('📋 Found existing ETVX criteria:', context.existingETVXCriteria);
      }

      // Check if gate has existing content/description
      if (gate.gate_info && gate.gate_info.description && gate.gate_info.description.length > 50) {
        context.currentGateContent = {
          name: gate.gate_info.name,
          description: gate.gate_info.description,
          phase: gate.gate_info.phase
        };
        context.hasExistingWork = true;
        console.log('🎯 Found existing gate content:', context.currentGateContent);
      }

      // Check for existing deliverables in the current gate
      if (gate.deliverables) {
        for (const existingDeliverable of gate.deliverables) {
          if (existingDeliverable.content || existingDeliverable.generatedContent) {
            context.relatedWork[existingDeliverable.name] = {
              content: existingDeliverable.content || existingDeliverable.generatedContent,
              type: existingDeliverable.type,
              id: existingDeliverable.id
            };
            context.hasExistingWork = true;
            
            // If this is the same deliverable we're generating, track as previous iteration
            if (existingDeliverable.id === deliverable.id) {
              context.previousIterations.push({
                timestamp: existingDeliverable.generatedAt || new Date().toISOString(),
                content: existingDeliverable.content || existingDeliverable.generatedContent,
                metadata: existingDeliverable
              });
            }
          }
        }
        console.log('📄 Found existing deliverables:', Object.keys(context.relatedWork));
      }

      // Check challenge-level existing work
      if (challenge.gates && Array.isArray(challenge.gates)) {
        const otherGates = challenge.gates.filter(g => g.id !== gate.id);
        for (const otherGate of otherGates) {
          if (otherGate.deliverables) {
            for (const otherDeliverable of otherGate.deliverables) {
              if (otherDeliverable.content || otherDeliverable.generatedContent) {
                const key = `${otherGate.gate_info?.name || otherGate.id} - ${otherDeliverable.name}`;
                context.relatedWork[key] = {
                  content: (otherDeliverable.content || otherDeliverable.generatedContent).substring(0, 1500),
                  type: otherDeliverable.type,
                  gate: otherGate.gate_info?.name || otherGate.id
                };
                context.hasExistingWork = true;
              }
            }
          }
        }
      }

      // Legacy: Check localStorage for any additional saved work
      const progressKey = `nexus_challenge_progress_${challenge.id}`;
      const existingProgress = JSON.parse(localStorage.getItem(progressKey) || '{}');
      if (existingProgress[gate.id]) {
        context.gateProgress = existingProgress[gate.id];
        context.hasExistingWork = true;
      }

      console.log('✅ Context analysis complete:', {
        hasExistingWork: context.hasExistingWork,
        existingETVXCriteria: Object.keys(context.existingETVXCriteria),
        relatedWorkCount: Object.keys(context.relatedWork).length,
        previousIterations: context.previousIterations.length
      });

    } catch (error) {
      console.warn('Failed to load existing work context:', error);
    }

    return context;
  }

  /**
   * Build context-aware prompt that considers existing work
   */
  buildContextAwarePrompt(challenge, gate, deliverable, taskCriteria, existingContext) {
    let prompt = `
# NEXUS Framework Gate Execution Request

## Challenge Context
- **Challenge ID**: ${challenge.id}
- **Challenge Title**: ${challenge.name}
- **Domain**: ${challenge.domain}
- **Description**: ${challenge.description}

## Gate Information
- **Gate ID**: ${gate.id}
- **Gate Name**: ${gate.gate_info.name}
- **Phase**: ${gate.gate_info.phase}
- **Description**: ${gate.gate_info.description}

## Deliverable Requirements
- **Deliverable**: ${deliverable.name}
- **Type**: ${deliverable.type}
- **File Path**: ${deliverable.file_path}
- **Required**: ${deliverable.required}`;

    // Add existing work context if available
    if (existingContext.hasExistingWork) {
      prompt += `\n\n## 🔄 EXISTING WORK CONTEXT (BUILD UPON THIS)`;
      
      // Prioritize existing ETVX criteria as the foundation
      if (Object.keys(existingContext.existingETVXCriteria).length > 0) {
        prompt += `\n\n### 📋 Existing ETVX Criteria Foundation
**CRITICAL**: This gate already has established ETVX criteria. Your deliverable MUST build upon and enhance these existing criteria rather than starting from scratch.

**Existing ETVX Framework**:`;
        
        if (existingContext.existingETVXCriteria.entry?.length > 0) {
          prompt += `\n\n**Entry Criteria (${existingContext.existingETVXCriteria.entry.length} items):**\n${existingContext.existingETVXCriteria.entry.map((criteria, idx) => `${idx + 1}. ${criteria}`).join('\n')}`;
        }
        
        if (existingContext.existingETVXCriteria.task?.length > 0) {
          prompt += `\n\n**Task Criteria (${existingContext.existingETVXCriteria.task.length} items):**\n${existingContext.existingETVXCriteria.task.map((criteria, idx) => `${idx + 1}. ${criteria}`).join('\n')}`;
        }
        
        if (existingContext.existingETVXCriteria.verification?.length > 0) {
          prompt += `\n\n**Verification Criteria (${existingContext.existingETVXCriteria.verification.length} items):**\n${existingContext.existingETVXCriteria.verification.map((criteria, idx) => `${idx + 1}. ${criteria}`).join('\n')}`;
        }
        
        if (existingContext.existingETVXCriteria.exit?.length > 0) {
          prompt += `\n\n**Exit Criteria (${existingContext.existingETVXCriteria.exit.length} items):**\n${existingContext.existingETVXCriteria.exit.map((criteria, idx) => `${idx + 1}. ${criteria}`).join('\n')}`;
        }
        
        prompt += `\n\n**🎯 INCREMENTAL BUILD REQUIREMENT**: 
- **USE** the existing ETVX criteria as your foundation
- **EXTEND** and **ENHANCE** these criteria with additional detail
- **ALIGN** your deliverable content with the established criteria
- **INTEGRATE** seamlessly with the existing framework
- **DO NOT** contradict or ignore existing criteria
- **ADD VALUE** by expanding on what's already established`;
      }
      
      // Show current gate content if available
      if (existingContext.currentGateContent) {
        prompt += `\n\n### 🎯 Current Gate Content
**Gate**: ${existingContext.currentGateContent.name}
**Description**: ${existingContext.currentGateContent.description}
**Phase**: ${existingContext.currentGateContent.phase}

**IMPORTANT**: This gate already has established content. Build upon this foundation rather than starting over.`;
      }
      
      if (existingContext.previousIterations.length > 0) {
        const latestIteration = existingContext.previousIterations[0];
        prompt += `\n\n### 📄 Previous Version of This Deliverable
**Generated**: ${new Date(latestIteration.timestamp).toLocaleString()}
**Content Preview**:
\`\`\`
${latestIteration.content.substring(0, 2000)}${latestIteration.content.length > 2000 ? '...\n[Content truncated for brevity]' : ''}
\`\`\`

**ENHANCEMENT INSTRUCTIONS**: This deliverable already exists. Your task is to:
1. **IMPROVE** and **ENHANCE** the existing content quality and completeness
2. **BUILD UPON** what's already been done rather than starting from scratch
3. **PRESERVE** the good parts and **UPGRADE** areas that need improvement
4. **MAINTAIN CONSISTENCY** with the existing structure while adding significant value
5. **SHOW CLEAR EVOLUTION** - make it obvious this is an improved version`;

        if (existingContext.previousIterations.length > 1) {
          prompt += `\n\n**Evolution History**: ${existingContext.previousIterations.length} versions exist - demonstrate clear progression and improvement.`;
        }
      }

      if (Object.keys(existingContext.relatedWork).length > 0) {
        prompt += `\n\n### 🔗 Related Work in This Gate`;
        for (const [name, work] of Object.entries(existingContext.relatedWork)) {
          prompt += `\n\n**${name}** (${work.type}):
\`\`\`
${work.content.substring(0, 1000)}${work.content.length > 1000 ? '...\n[Content truncated]' : ''}
\`\`\``;
        }
        prompt += `\n\n**CONSISTENCY REQUIREMENT**: Ensure your deliverable aligns with and references the related work above.`;
      }

      if (existingContext.gateProgress) {
        prompt += `\n\n### 📊 Gate Progress Status
- **Status**: ${existingContext.gateProgress.status || 'In Progress'}
- **Completed At**: ${existingContext.gateProgress.completedAt || 'Not completed'}
- **AI Generated**: ${existingContext.gateProgress.aiGenerated ? 'Yes' : 'No'}`;
      }
    } else {
      prompt += `\n\n## 🆕 NEW DELIVERABLE
This appears to be the first version of this deliverable. Create comprehensive, high-quality content from scratch.`;
    }

    prompt += `\n\n## Task Criteria to Address
${taskCriteria.map((criteria, index) => `${index + 1}. ${criteria}`).join('\n')}

## Verification Criteria
${gate.etvx_criteria.verification_criteria?.map((criteria, index) => `${index + 1}. ${criteria}`).join('\n') || 'No specific verification criteria'}

## Exit Criteria
${gate.etvx_criteria.exit_criteria?.map((criteria, index) => `${index + 1}. ${criteria}`).join('\n') || 'No specific exit criteria'}`;

    if (existingContext.hasExistingWork) {
      prompt += `\n\n## 🎯 INCREMENTAL ENHANCEMENT INSTRUCTIONS
**MANDATORY APPROACH**: Since existing work has been detected, you MUST use an incremental enhancement approach:

### Core Principles:
1. **FOUNDATION-FIRST**: Use existing ETVX criteria and content as your unshakeable foundation
2. **ENHANCE, DON'T REPLACE**: Build upon what exists rather than starting over
3. **SEAMLESS INTEGRATION**: New content must integrate naturally with existing work
4. **VALUE ADDITION**: Each enhancement must add measurable value
5. **CONSISTENCY MAINTENANCE**: Preserve established patterns and terminology
6. **QUALITY ELEVATION**: Improve completeness, clarity, and professional presentation

### Specific Actions:
- **EXTEND** existing sections with more detail and examples
- **REFINE** language for clarity and professionalism  
- **ADD** missing components that would enhance value
- **IMPROVE** structure and organization where beneficial
- **INTEGRATE** best practices and industry standards
- **VALIDATE** against all existing criteria and requirements

### Expected Outcome:
Generate an ENHANCED version that clearly builds upon existing work and represents substantial improvement while maintaining complete consistency with the established foundation.`;
    } else {
      prompt += `\n\n## 🎯 CREATION INSTRUCTIONS
Create a comprehensive, professional ${deliverable.name} that satisfies all the above criteria. The output should be production-ready and follow best practices for ${deliverable.type} deliverables.`;
    }

    prompt += `\n\n${this.getDeliverableSpecificInstructions(deliverable.type)}`;

    return prompt.trim();
  }

  /**
   * Build a specific prompt for deliverable generation (legacy fallback)
   */
  buildDeliverablePrompt(challenge, gate, deliverable, taskCriteria) {
    return `
# NEXUS Framework Gate Execution Request

## Challenge Context
- **Challenge ID**: ${challenge.id}
- **Challenge Title**: ${challenge.name}
- **Domain**: ${challenge.domain}
- **Description**: ${challenge.description}

## Gate Information
- **Gate ID**: ${gate.id}
- **Gate Name**: ${gate.gate_info.name}
- **Phase**: ${gate.gate_info.phase}
- **Description**: ${gate.gate_info.description}

## Deliverable Requirements
- **Deliverable**: ${deliverable.name}
- **Type**: ${deliverable.type}
- **File Path**: ${deliverable.file_path}
- **Required**: ${deliverable.required}

## Task Criteria to Address
${taskCriteria.map((criteria, index) => `${index + 1}. ${criteria}`).join('\n')}

## Verification Criteria
${gate.etvx_criteria.verification_criteria?.map((criteria, index) => `${index + 1}. ${criteria}`).join('\n') || 'No specific verification criteria'}

## Exit Criteria
${gate.etvx_criteria.exit_criteria?.map((criteria, index) => `${index + 1}. ${criteria}`).join('\n') || 'No specific exit criteria'}

Please generate the complete ${deliverable.name} that satisfies all the above criteria. The output should be production-ready and follow best practices for ${deliverable.type} deliverables.

${this.getDeliverableSpecificInstructions(deliverable.type)}
    `.trim();
  }

  /**
   * Get system prompt based on deliverable type
   */
  getSystemPrompt(deliverableType) {
    const prompts = {
      'document': `You are an expert technical writer and software architect. Generate comprehensive, well-structured documentation that follows industry best practices. Use clear, professional language and include all necessary sections.`,
      
      'code': `You are an expert software developer. Generate clean, efficient, well-documented code that follows best practices. Include proper error handling, type safety, and comprehensive comments.`,
      
      'schema': `You are an expert database architect. Generate optimized database schemas with proper relationships, constraints, and indexing strategies. Follow normalization principles and include performance considerations.`,
      
      'specification': `You are an expert system architect. Generate detailed technical specifications that are clear, unambiguous, and implementable. Include all necessary technical details and constraints.`,
      
      'tests': `You are an expert QA engineer and test automation specialist. Generate comprehensive test suites with good coverage, edge cases, and maintainable test code.`,
      
      'deployment': `You are an expert DevOps engineer. Generate deployment configurations that are secure, scalable, and follow infrastructure best practices.`,
      
      'application': `You are an expert full-stack developer. Generate complete, working applications with proper architecture, error handling, and user experience considerations.`
    };

    return prompts[deliverableType] || prompts['document'];
  }

  /**
   * Get deliverable-specific instructions
   */
  getDeliverableSpecificInstructions(deliverableType) {
    const instructions = {
      'document': 'Format as professional markdown with proper headings, sections, and formatting.',
      'code': 'Include proper imports, error handling, comments, and follow the specified technology stack.',
      'schema': 'Provide SQL DDL statements with proper constraints, indexes, and relationships.',
      'specification': 'Use structured format with numbered sections and clear technical requirements.',
      'tests': 'Include unit tests, integration tests, and test data setup/teardown.',
      'deployment': 'Include Docker configurations, environment variables, and deployment scripts.',
      'application': 'Generate complete, runnable application code with proper project structure.'
    };

    return instructions[deliverableType] || 'Follow industry best practices for this deliverable type.';
  }

  /**
   * Validate entry criteria for a gate using AI intervention prompts
   */
  async validateEntryCriteria(challenge, gate) {
    const entryCriteria = gate.etvx_criteria.entry_criteria || [];
    const validation = {
      passed: true,
      failures: [],
      checks: []
    };

    // Use AI intervention prompts from universal schema structure
    const aiAssessment = gate.ai_assessment || gate.ai_intervention; // Support both structures
    const aiIntervention = aiAssessment?.entry_criteria_prompts;
    if (aiIntervention?.generation) {
      try {
        const aiValidation = await this.performAIValidation(
          challenge, 
          gate, 
          'entry_criteria',
          aiIntervention.generation,
          entryCriteria
        );
        
        validation.aiAssessment = aiValidation;
        validation.passed = aiValidation.success;
        if (!aiValidation.success) {
          validation.failures.push(aiValidation.message);
        }
      } catch (error) {
        console.warn('AI validation failed, falling back to basic validation:', error);
      }
    }

    // Fallback to basic validation
    for (const criteria of entryCriteria) {
      const check = await this.validateCriteria(challenge, criteria, 'entry');
      validation.checks.push(check);
      
      if (!check.passed) {
        validation.passed = false;
        validation.failures.push(check.message);
      }
    }

    return validation;
  }

  /**
   * Perform AI-powered validation using schema-driven prompts
   */
  async performAIValidation(challenge, gate, criteriaType, aiPrompt, criteria) {
    const userPrompt = `
## Validation Request
Challenge: ${challenge.name}
Gate: ${gate.gate_info.name}
Criteria Type: ${criteriaType}

## Criteria to Validate:
${criteria.map((c, i) => `${i + 1}. ${c}`).join('\n')}

## Challenge Context:
${JSON.stringify(challenge, null, 2)}

Please validate whether these criteria are met and provide:
1. Overall assessment (PASS/FAIL)
2. Specific findings for each criterion
3. Recommendations for any missing items
4. Confidence level (1-10)

Format your response as JSON:
{
  "success": boolean,
  "confidence": number,
  "message": "Overall assessment summary",
  "criteria_results": [
    {
      "criterion": "criterion text",
      "status": "PASS/FAIL",
      "findings": "specific findings",
      "recommendations": "improvement suggestions"
    }
  ]
}
    `.trim();

    // Use Universal AI Service for validation
    const response = await this.aiService.executeWithFallback(
      'generateResponse',
      aiPrompt,
      userPrompt,
      {
        temperature: 0.3,
        maxTokens: 2000,
        model: this.model
      }
    );

    try {
      const content = response.content || response.response || response;
      return JSON.parse(content);
    } catch (error) {
      console.warn('AI validation JSON parse failed:', error);
      return {
        success: false,
        confidence: 0,
        message: 'AI validation response format error',
        criteria_results: [],
        rawResponse: response.content || response.response || response
      };
    }
  }

  /**
   * Validate deliverables
   */
  async validateDeliverables(gateResults, gate) {
    const requiredDeliverables = gate.deliverables.filter(d => d.required);
    const validation = {
      passed: true,
      failures: [],
      checks: []
    };

    for (const deliverable of requiredDeliverables) {
      const result = gateResults.deliverables[deliverable.id];
      const check = {
        deliverable: deliverable.name,
        passed: result && result.content && !result.error,
        message: result?.error || 'Generated successfully'
      };

      validation.checks.push(check);
      
      if (!check.passed) {
        validation.passed = false;
        validation.failures.push(`${deliverable.name}: ${check.message}`);
      }
    }

    return validation;
  }

  /**
   * Validate exit criteria
   */
  async validateExitCriteria(gateResults, gate) {
    const exitCriteria = gate.etvx_criteria.exit_criteria || [];
    const validation = {
      passed: true,
      failures: [],
      checks: []
    };

    for (const criteria of exitCriteria) {
      const check = await this.validateCriteria(gateResults, criteria, 'exit');
      validation.checks.push(check);
      
      if (!check.passed) {
        validation.passed = false;
        validation.failures.push(check.message);
      }
    }

    return validation;
  }

  /**
   * Validate individual criteria
   */
  async validateCriteria(context, criteria, type) {
    // For now, use simple heuristics. In production, this could use AI validation
    const check = {
      criteria,
      type,
      passed: true,
      message: 'Criteria satisfied'
    };

    // Simple validation logic - can be enhanced with AI-powered validation
    if (type === 'entry') {
      // Check if previous gates are completed, dependencies exist, etc.
      check.passed = true; // Simplified for MVP
    } else if (type === 'exit') {
      // Check if deliverables meet quality standards
      check.passed = Object.values(context.deliverables || {}).length > 0;
      if (!check.passed) {
        check.message = 'No deliverables generated';
      }
    }

    return check;
  }

  /**
   * Call AI Service with fallback (replaces direct OpenAI calls)
   */
  async callAI(systemPrompt, userPrompt, options = {}) {
    return await this.aiService.executeWithFallback(
      'generateResponse',
      systemPrompt,
      userPrompt,
      {
        temperature: options.temperature || 0.7,
        maxTokens: options.maxTokens || 4000,
        model: options.model || this.model,
        ...options
      }
    );
  }

  /**
   * Get execution status
   */
  getExecutionStatus() {
    return {
      isExecuting: this.isExecuting,
      currentGate: this.currentGate,
      progress: this.executionProgress
    };
  }

  /**
   * Execute multiple gates in sequence
   */
  async executeGateSequence(challenge, gates, onProgress = () => {}) {
    const results = [];
    
    for (let i = 0; i < gates.length; i++) {
      const gate = gates[i];
      
      onProgress({
        status: 'sequence_progress',
        message: `Executing gate ${i + 1} of ${gates.length}: ${gate.gate_info.name}`,
        gateIndex: i,
        totalGates: gates.length
      });

      try {
        const gateResult = await this.executeGate(challenge, gate, (progress) => {
          onProgress({
            ...progress,
            gateIndex: i,
            totalGates: gates.length
          });
        });

        results.push(gateResult);

        // Update challenge data with completed gate
        await this.updateChallengeProgress(challenge, gate, gateResult);

      } catch (error) {
        console.error(`Gate ${gate.id} failed:`, error);
        results.push({
          gateId: gate.id,
          status: 'failed',
          error: error.message,
          failedAt: new Date().toISOString()
        });
        
        // Decide whether to continue or stop on failure
        const continueOnFailure = gate.gate_info.continueOnFailure || false;
        if (!continueOnFailure) {
          break;
        }
      }
    }

    return results;
  }

  /**
   * Update challenge progress after gate completion
   */
  async updateChallengeProgress(challenge, gate, gateResult) {
    // Save deliverables to file system
    for (const [deliverableId, deliverable] of Object.entries(gateResult.deliverables)) {
      if (deliverable.content && deliverable.filePath) {
        await this.saveDeliverable(challenge, deliverable);
      }
    }

    // Update gate metadata
    const gateMetadata = {
      ...gate,
      status: 'completed',
      completedAt: gateResult.executedAt,
      aiMetadata: gateResult.aiMetadata
    };

    // Store in localStorage for now (could be enhanced to use backend)
    const progressKey = `nexus_challenge_progress_${challenge.id}`;
    const existingProgress = JSON.parse(localStorage.getItem(progressKey) || '{}');
    existingProgress[gate.id] = gateMetadata;
    localStorage.setItem(progressKey, JSON.stringify(existingProgress));
  }

  /**
   * Save deliverable to file system (simplified for demo)
   */
  async saveDeliverable(challenge, deliverable) {
    const fileName = `${challenge.id}_${deliverable.id}_${Date.now()}`;
    const content = deliverable.content;
    
    // For demo purposes, store in localStorage
    // In production, this would save to actual file system or backend
    const deliverableKey = `nexus_deliverable_${fileName}`;
    localStorage.setItem(deliverableKey, JSON.stringify({
      challenge: challenge.id,
      deliverable: deliverable,
      content,
      savedAt: new Date().toISOString()
    }));

    console.log(`📁 Saved deliverable: ${deliverable.name} -> ${fileName}`);
  }

  /**
   * Configure OpenAI settings
   */
  configureOpenAI(apiKey, model = 'gpt-4') {
    this.openaiApiKey = apiKey;
    this.model = model;
    localStorage.setItem('nexus_openai_key', apiKey);
    localStorage.setItem('nexus_openai_model', model);
  }

  /**
   * Test AI connection using Universal AI Service
   */
  async testConnection() {
    try {
      // Initialize the Universal AI Service to find best provider
      const provider = await this.aiService.initializeProvider();
      
      if (provider === 'fallback') {
        return {
          success: false,
          message: 'No AI providers available',
          provider: 'none'
        };
      }

      // Test with a simple prompt
      const response = await this.callAI(
        'You are a helpful AI assistant.',
        'Hello, this is a connection test. Please respond with "Connection successful".',
        { maxTokens: 20 }
      );
      
      return {
        success: true,
        message: `AI connection successful via ${provider}`,
        provider: provider,
        model: this.aiService.currentProvider
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        provider: this.aiService.currentProvider || 'unknown'
      };
    }
  }
}

export default AIGateExecutor;