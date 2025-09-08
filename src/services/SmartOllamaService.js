/**
 * Smart Ollama Service - Efficient LLM Usage Across All AI Touchpoints
 * 
 * This service optimizes Ollama usage with:
 * - Optimized prompts for faster responses
 * - Smart caching for repeated requests
 * - Efficient parsing and fallbacks
 * - Context-aware prompt engineering
 * - Professional systematic execution focus
 */


class SmartOllamaService {
  constructor() {
    this.cache = new Map();
    this.cacheTimeout = 5 * 60 * 1000; // 5 minutes cache
    this.ollamaEndpoint = process.env.REACT_APP_OLLAMA_ENDPOINT || 'http://localhost:11434';
    this.ollamaModel = process.env.REACT_APP_OLLAMA_MODEL || 'llama3.1:latest';
    this.modelLoaded = false;
  }

  /**
   * Ensure model is loaded and warm for faster responses
   */
  async ensureModelLoaded() {
    if (this.modelLoaded) return;
    
    try {
      console.log('🚀 Warming up Ollama model:', this.ollamaModel);
      
      const response = await fetch(`${this.ollamaEndpoint}/api/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: this.ollamaModel,
          prompt: '',
          stream: false,
          keep_alive: '10m' // Keep model loaded for 10 minutes
        })
      });
      
      if (response.ok) {
        this.modelLoaded = true;
        console.log('✅ Ollama model loaded and ready');
      }
    } catch (error) {
      console.warn('⚠️ Model preload failed:', error.message);
    }
  }

  /**
   * Optimized direct Ollama call - bypasses AIService for better performance
   */
  async callOllamaOptimized(prompt, model = null) {
    const modelToUse = model || this.ollamaModel;
    
    // Ensure model is loaded first
    await this.ensureModelLoaded();
    
    try {
      // Add timeout for failure detection
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 90000); // 90 second timeout for complex prompts
      
      const response = await fetch(`${this.ollamaEndpoint}/api/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        signal: controller.signal,
        body: JSON.stringify({
          model: modelToUse,
          prompt: prompt,
          stream: false,
          keep_alive: '10m', // Keep model in memory
          options: {
            temperature: 0.3,  // Lower for more focused responses
            top_p: 0.8,       // More focused
            top_k: 20,        // Reduced for faster generation
            num_predict: 1000, // Increased for complete JSON output
            num_ctx: 2048,    // Smaller context window for speed
            repeat_penalty: 1.1,
            stop: ["```\n", "\n\nHuman:", "\n\nUser:"]  // Stop tokens to prevent overgeneration
          }
        })
      });
      
      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`Ollama API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      return data.response?.trim() || '';
    } catch (error) {
      console.error('Optimized Ollama call failed:', error);
      
      if (error.name === 'AbortError') {
        throw new Error('Ollama request timed out - response taking too long');
      } else if (error.message.includes('fetch')) {
        throw new Error('Cannot connect to Ollama - check if service is running');
      }
      
      throw new Error(`Ollama connection failed: ${error.message}`);
    }
  }

  /**
   * Smart caching mechanism for repeated requests
   */
  getCacheKey(prompt, context = {}) {
    const contextStr = JSON.stringify(context);
    return `${prompt.substring(0, 100)}_${contextStr}`.replace(/\s+/g, '_');
  }

  async getCachedOrFetch(cacheKey, fetchFn) {
    const cached = this.cache.get(cacheKey);
    if (cached && (Date.now() - cached.timestamp) < this.cacheTimeout) {
      console.log('🎯 Using cached Ollama response');
      return cached.data;
    }

    const result = await fetchFn();
    this.cache.set(cacheKey, {
      data: result,
      timestamp: Date.now()
    });

    return result;
  }

  /**
   * Smart ETVX Criteria Generation - Optimized for individual criteria
   */
  // Universal method name to match OpenAI and Claude services
  async generateETVXCriteria(challengeContext, gate, criteriaType, domain) {
    const cacheKey = this.getCacheKey(`etvx_${criteriaType}_${gate}`, { domain, challenge: challengeContext.name });
    
    return this.getCachedOrFetch(cacheKey, async () => {
      console.log(`🤖 Smart Ollama generating ${criteriaType} criteria for ${gate}`);

      const smartPrompt = `Generate professional ${criteriaType.toUpperCase()} criteria for "${gate}" gate in ${domain} domain.

Challenge: ${challengeContext.name || 'Challenge'}
Context: ${challengeContext.description || 'Professional challenge execution'}

Requirements:
- Generate ONLY ${criteriaType} criteria (not all ETVX)
- 2-4 specific, actionable criteria
- Professional quality for enterprise teams
- Specific to ${gate} gate activities

Return ONLY a JSON array of strings:
["Criterion 1", "Criterion 2", "Criterion 3"]

Focus on ${criteriaType === 'entry' ? 'prerequisites and readiness' : 
           criteriaType === 'tasks' ? 'specific activities and deliverables' :
           criteriaType === 'verification' ? 'validation and quality checks' :
           'completion criteria and next gate readiness'}`;

      const response = await this.callOllamaOptimized(smartPrompt);
      
      try {
        const cleanResponse = response.replace(/```json\n?|\n?```/g, '').trim();
        const criteria = JSON.parse(cleanResponse);
        return Array.isArray(criteria) ? criteria : [criteria];
      } catch (error) {
        console.warn(`Ollama ${criteriaType} parsing failed, using smart fallback`);
        return this.getFallbackCriteria(criteriaType, gate, domain);
      }
    });
  }

  // Backward compatibility - alias for the old method name
  async generateSpecificETVXCriteria(challengeContext, gate, criteriaType, domain) {
    return this.generateETVXCriteria(challengeContext, gate, criteriaType, domain);
  }

  /**
   * Smart Challenge Generation - Comprehensive format for AI Challenge Synthesizer
   */
  async generateChallengeSuggestions(domain, challengeType, count = 5) {
    const cacheKey = this.getCacheKey(`challenges_${domain}_${challengeType}`, { count });
    
    return this.getCachedOrFetch(cacheKey, async () => {
      console.log(`🤖 Smart Ollama generating ${count} comprehensive ${challengeType} challenges for ${domain}`);

      const smartPrompt = `Generate ${count} ${challengeType} challenges for ${domain}. Return ONLY JSON:

[{
  "name": "Challenge Title",
  "description": "Brief problem description in 1-2 sentences",
  "businessValue": "Why this matters to business",
  "successMetrics": ["Metric 1", "Metric 2", "Metric 3"],
  "stakeholders": ["Role 1", "Role 2", "Role 3"],
  "timeline": "4-6 weeks",
  "requiredSkills": ["Skill 1", "Skill 2", "Skill 3"],
  "riskFactors": ["Risk 1", "Risk 2"],
  "suggestedGates": ["requirements", "design", "implement", "test", "deploy"],
  "entryCriteria": ["Ready 1", "Ready 2"],
  "keyDeliverables": ["Output 1", "Output 2"],
  "domain": "${domain}",
  "complexity": "medium",
  "type": "${challengeType}",
  "industry": "General"
}]`;

      const response = await this.callOllamaOptimized(smartPrompt);
      
      try {
        const cleanResponse = response.replace(/```json\n?|\n?```/g, '').trim();
        const challenges = JSON.parse(cleanResponse);
        return Array.isArray(challenges) ? challenges : [challenges];
      } catch (error) {
        console.warn('Ollama comprehensive challenge generation failed:', error.message);
        
        // Try fallback with single challenge if multiple failed
        if (count > 1) {
          console.log('🔄 Retrying with single challenge generation...');
          try {
            const singleChallenge = await this.generateChallengeSuggestions(domain, challengeType, 1);
            return Array.from({ length: count }, (_, i) => ({
              ...singleChallenge[0],
              name: `${singleChallenge[0].name} ${i + 1}`,
              id: `cid_${Date.now() + i}_ollama_retry_${i}`
            }));
          } catch (retryError) {
            console.warn('Single challenge retry also failed');
          }
        }
        
        return this.getFallbackChallenges(domain, challengeType, count);
      }
    });
  }

  /**
   * Smart Chat Response - Context-aware and efficient
   */
  async generateChatResponse(message, context = {}) {
    console.log('🤖 Smart Ollama chat response');

    const smartPrompt = `You are a professional AI assistant for systematic challenge execution in the NEXUS IDE.

Context:
- Domain: ${context.domain || 'technology'}
- Current Challenge: ${context.challengeName || 'challenge'}
- Current Gate: ${context.currentGate || 'current phase'}

User Message: "${message}"

Provide a helpful, professional response focused on:
- Systematic execution methodology (ETVX)
- Domain-specific expertise
- Actionable guidance
- Professional quality

Keep response concise (2-3 sentences) and actionable.`;

    try {
      const response = await this.callOllamaOptimized(smartPrompt);
      return response.trim();
    } catch (error) {
      console.warn('Ollama chat response failed');
      return `I'm here to help with your ${context.domain || 'challenge'} systematic execution. Could you provide more specific details about what you need assistance with?`;
    }
  }

  /**
   * Smart Definition Assistance
   */
  async generateDefinitionAssistance(challengeContext, domain) {
    const cacheKey = this.getCacheKey('definition_assist', { domain, name: challengeContext.name });
    
    return this.getCachedOrFetch(cacheKey, async () => {
      console.log('🤖 Smart Ollama definition assistance');

      const smartPrompt = `Improve this challenge definition for ${domain} domain:

Current Challenge:
Name: ${challengeContext.name || 'Challenge'}
Description: ${challengeContext.description || 'Description needed'}

Provide professional improvement suggestions:
1. Enhanced description (2-3 sentences)
2. Clear success criteria (2-3 items)
3. Key stakeholders (2-4 roles)
4. Risk considerations (2-3 items)

Return ONLY JSON:
{
  "enhancedDescription": "Improved description",
  "successCriteria": ["Criterion 1", "Criterion 2"],
  "keyStakeholders": ["Role 1", "Role 2"],
  "riskConsiderations": ["Risk 1", "Risk 2"]
}`;

      const response = await this.callOllamaOptimized(smartPrompt);
      
      try {
        const cleanResponse = response.replace(/```json\n?|\n?```/g, '').trim();
        return JSON.parse(cleanResponse);
      } catch (error) {
        console.warn('Ollama definition assistance parsing failed');
        return this.getFallbackDefinitionAssistance(challengeContext, domain);
      }
    });
  }

  /**
   * Smart Contextual Guidance (Probe & Nudge)
   */
  async generateContextualGuidance(challengeContext, currentGate, progress = 0) {
    console.log('🤖 Smart Ollama contextual guidance');

    const smartPrompt = `Provide contextual guidance for ${currentGate} gate (${progress}% complete).

Challenge: ${challengeContext.name || 'Challenge'}
Domain: ${challengeContext.domain || 'technology'}
Current Progress: ${progress}%

Provide specific guidance:
- What should be focused on now?
- What are potential blockers?
- What's the next immediate action?

Keep response actionable and specific to ${currentGate} gate. 2-3 sentences maximum.`;

    try {
      const response = await this.callOllamaOptimized(smartPrompt);
      return response.trim();
    } catch (error) {
      console.warn('Ollama contextual guidance failed');
      return `Focus on completing ${currentGate} gate activities. Review your current deliverables and ensure all entry criteria are met before proceeding.`;
    }
  }

  /**
   * Fallback methods for when Ollama parsing fails
   */
  getFallbackCriteria(criteriaType, gate, domain) {
    const fallbacks = {
      entry: [`${gate} prerequisites defined`, "Team and resources ready", "Scope and objectives clear"],
      tasks: [`Execute ${gate} activities`, `Document ${gate} progress`, "Review and validate deliverables"],
      verification: [`${gate} deliverables reviewed`, "Quality criteria met", "Stakeholder approval obtained"],
      exit: [`${gate} completed successfully`, "Documentation updated", "Ready for next gate"]
    };
    return fallbacks[criteriaType] || [`${criteriaType} criteria for ${gate}`];
  }

  getFallbackChallenges(domain, challengeType, count) {
    return Array.from({ length: count }, (_, i) => ({
      name: `${domain.charAt(0).toUpperCase() + domain.slice(1)} ${challengeType} Challenge ${i + 1}`,
      description: `A professional ${challengeType.toLowerCase()} challenge in the ${domain} domain focusing on systematic execution methodology and measurable outcomes.`,
      businessValue: `Deliver measurable ${challengeType.toLowerCase()} value and improve systematic execution capabilities in ${domain} domain`,
      successMetrics: ["Challenge completion", "Quality deliverables", "Team learning"],
      stakeholders: ["Project team", "Domain experts", "Stakeholders"],
      timeline: "2-4 weeks",
      requiredSkills: ["Domain knowledge", "Systematic thinking", "Problem solving"],
      riskFactors: ["Scope complexity", "Resource constraints"],
      suggestedGates: ["requirements_analysis", "solution_design", "implementation", "validation", "deployment"],
      entryCriteria: ["Challenge scope defined", "Team assembled"],
      keyDeliverables: ["Solution implementation", "Documentation", "Lessons learned"],
      domain: domain,
      complexity: "medium",
      type: challengeType,
      industry: "General"
    }));
  }

  getFallbackDefinitionAssistance(challengeContext, domain) {
    return {
      enhancedDescription: `Enhanced ${domain} challenge focusing on systematic execution and measurable outcomes.`,
      successCriteria: ["Clear deliverables achieved", "Quality standards met", "Stakeholder satisfaction"],
      keyStakeholders: ["Project team", "Domain experts", "End users"],
      riskConsiderations: ["Scope creep", "Resource constraints", "Technical complexity"]
    };
  }

  /**
   * Generic response generation method for AIGateExecutor
   */
  async generateResponse(systemPrompt, userPrompt, options = {}) {
    try {
      const combinedPrompt = `${systemPrompt}\n\nUser Request:\n${userPrompt}`;
      const model = options.model || 'llama3.1:latest';
      
      const response = await this.callOllamaOptimized(combinedPrompt, model);
      
      return {
        content: response,
        provider: 'ollama',
        model: model,
        success: true
      };
    } catch (error) {
      console.error('Ollama generateResponse failed:', error);
      throw error;
    }
  }

  /**
   * Clear cache when needed
   */
  clearCache() {
    this.cache.clear();
    console.log('🧹 Smart Ollama cache cleared');
  }
}

export default new SmartOllamaService();
