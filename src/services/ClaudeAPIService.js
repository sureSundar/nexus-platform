/**
 * Claude API Service - Professional AI Integration for NEXUS Platform
 * 
 * Reliable, fast, and high-quality AI responses using Claude API
 * Replaces local Ollama setup with cloud-based Claude for better performance
 */

class ClaudeAPIService {
  constructor() {
    this.cache = new Map();
    this.cacheTimeout = 5 * 60 * 1000; // 5 minutes cache
    this.apiKey = process.env.REACT_APP_ANTHROPIC_API_KEY || '';
    this.proxyEndpoint = 'http://localhost:8000/api/ai/claude'; // Use backend proxy to bypass CORS
    this.model = 'claude-3-haiku-20240307'; // Fast and cost-effective for most tasks
  }

  /**
   * Make Claude API call through backend proxy (bypasses CORS)
   */
  async callClaude(prompt, systemPrompt = null, maxTokens = 1000) {
    if (!this.apiKey) {
      throw new Error('Claude API key not configured. Please add REACT_APP_ANTHROPIC_API_KEY to environment variables.');
    }

    try {
      const messages = [{ role: 'user', content: prompt }];
      
      // Add system prompt as a system message if provided
      if (systemPrompt) {
        messages.unshift({ role: 'system', content: systemPrompt });
      }

      const requestBody = {
        model: this.model,
        max_tokens: maxTokens,
        messages: messages,
        temperature: 0.7
      };

      // Get authentication token from localStorage
      const token = localStorage.getItem('nexus_token');
      if (!token) {
        throw new Error('Authentication required. Please log in to use Claude AI.');
      }

      const response = await fetch(this.proxyEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Claude proxy error: ${response.status} - ${errorData.error || errorData.detail || 'Unknown error'}`);
      }

      const data = await response.json();
      
      // Check if proxy request was successful
      if (!data.success) {
        throw new Error(`Claude API error: ${data.error || 'Unknown error from proxy'}`);
      }
      
      return data.content?.trim() || '';
    } catch (error) {
      console.error('Claude API call failed:', error);
      
      if (error.message.includes('API key')) {
        throw new Error('Claude API authentication failed. Please check your API key.');
      } else if (error.message.includes('fetch')) {
        throw new Error('Network error connecting to Claude API. Please check your internet connection.');
      }
      
      throw new Error(`Claude API error: ${error.message}`);
    }
  }

  /**
   * Test Claude API connection through backend proxy
   */
  async testConnection() {
    try {
      const testPrompt = 'Hello';
      await this.callClaude(testPrompt, null, 10);
      console.log('✅ Claude API connection test successful');
      return { success: true };
    } catch (error) {
      console.warn('⚠️ Claude API connection test failed:', error.message);
      return { success: false, error: error.message };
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
      console.log('🎯 Using cached Claude response');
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
   * Generate comprehensive challenge suggestions using Claude
   */
  async generateChallengeSuggestions(domain, challengeType, count = 3) {
    const cacheKey = this.getCacheKey(`challenges_${domain}_${challengeType}`, { count });
    
    return this.getCachedOrFetch(cacheKey, async () => {
      console.log(`🤖 Claude generating ${count} comprehensive ${challengeType} challenges for ${domain}`);

      const systemPrompt = `You are a professional challenge designer for the NEXUS platform. Generate real-world, actionable challenges that follow systematic execution methodology (ETVX).

Your challenges should be:
- Professional and enterprise-ready
- Specific and actionable
- Measurable with clear success criteria
- Realistic in scope and timeline
- Domain-appropriate with industry relevance`;

      const prompt = `Generate exactly ${count} ${challengeType} challenges for the ${domain} domain.

Return ONLY a valid JSON array with this exact structure:
[{
  "name": "Specific Challenge Title",
  "description": "Clear 1-2 sentence problem description",
  "businessValue": "Why this challenge matters to business outcomes",
  "successMetrics": ["Measurable outcome 1", "Measurable outcome 2", "Measurable outcome 3"],
  "stakeholders": ["Role 1", "Role 2", "Role 3"],
  "timeline": "Realistic timeframe (e.g., 2-4 weeks)",
  "requiredSkills": ["Skill 1", "Skill 2", "Skill 3"],
  "riskFactors": ["Potential risk 1", "Potential risk 2"],
  "suggestedGates": ["requirements", "design", "implement", "test", "deploy"],
  "entryCriteria": ["Prerequisites 1", "Prerequisites 2"],
  "keyDeliverables": ["Output 1", "Output 2"],
  "domain": "${domain}",
  "complexity": "medium",
  "type": "${challengeType}",
  "industry": "General"
}]

Make each challenge unique and valuable. Focus on real-world problems that teams actually face in ${domain}.`;

      const response = await this.callClaude(prompt, systemPrompt, 2000);
      
      try {
        const cleanResponse = response.replace(/```json\n?|\n?```/g, '').trim();
        const challenges = JSON.parse(cleanResponse);
        
        // Add quality scoring and IDs
        const baseTimestamp = Date.now();
        const enrichedChallenges = challenges.map((challenge, index) => ({
          ...challenge,
          id: `cid_${baseTimestamp + index}_claude_generated_${index}`,
          qualityScore: 95, // Claude generates high-quality content
          aiGenerated: true,
          generated_by: 'claude',
          created_at: new Date().toISOString()
        }));
        
        return Array.isArray(enrichedChallenges) ? enrichedChallenges : [enrichedChallenges];
      } catch (error) {
        console.warn('Claude challenge parsing failed:', error.message);
        console.log('Raw response:', response);
        return this.getFallbackChallenges(domain, challengeType, count);
      }
    });
  }

  /**
   * Generate ETVX criteria using Claude
   */
  async generateETVXCriteria(challengeContext, gate, criteriaType, domain) {
    const cacheKey = this.getCacheKey(`etvx_${criteriaType}_${gate}`, { domain, challenge: challengeContext.name });
    
    return this.getCachedOrFetch(cacheKey, async () => {
      console.log(`🤖 Claude generating ${criteriaType} criteria for ${gate}`);

      const systemPrompt = `You are an expert in systematic project execution using ETVX methodology. Generate professional, actionable criteria that enterprise teams can actually use.`;

      const criteriaFocus = {
        entry: 'prerequisites and readiness requirements',
        tasks: 'specific activities and deliverables to produce',
        verification: 'quality checks and validation methods',
        exit: 'completion criteria and next gate readiness'
      };

      const prompt = `Generate ${criteriaType.toUpperCase()} criteria for the "${gate}" gate in a ${domain} project.

Challenge Context:
- Name: ${challengeContext.name || 'Challenge'}
- Description: ${challengeContext.description || 'Professional challenge execution'}

Generate 3-4 specific, actionable criteria focused on ${criteriaFocus[criteriaType]}.

Return ONLY a JSON array of strings:
["Criterion 1", "Criterion 2", "Criterion 3"]

Each criterion should be:
- Specific and measurable
- Actionable by the team
- Appropriate for the ${gate} gate phase
- Professional enterprise quality`;

      const response = await this.callClaude(prompt, systemPrompt, 800);
      
      try {
        const cleanResponse = response.replace(/```json\n?|\n?```/g, '').trim();
        const criteria = JSON.parse(cleanResponse);
        return Array.isArray(criteria) ? criteria : [criteria];
      } catch (error) {
        console.warn(`Claude ${criteriaType} parsing failed, using fallback`);
        return this.getFallbackCriteria(criteriaType, gate, domain);
      }
    });
  }

  /**
   * Generate chat responses using Claude
   */
  async generateChatResponse(message, context = {}) {
    console.log('🤖 Claude chat response');

    const systemPrompt = `You are a professional AI assistant for the NEXUS platform - a systematic challenge execution environment.

You help teams execute challenges systematically using ETVX methodology (Entry, Task, Verification, eXit).

Context:
- Domain: ${context.domain || 'technology'}
- Current Challenge: ${context.challengeName || 'challenge'}
- Current Gate: ${context.currentGate || 'current phase'}

Provide helpful, professional responses focused on:
- Systematic execution methodology
- Domain-specific expertise  
- Actionable guidance
- Professional quality delivery

Keep responses concise and actionable.`;

    try {
      const response = await this.callClaude(message, systemPrompt, 500);
      return response.trim();
    } catch (error) {
      console.warn('Claude chat response failed');
      return `I'm here to help with your ${context.domain || 'challenge'} systematic execution. Could you provide more specific details about what you need assistance with?`;
    }
  }

  /**
   * Generate definition assistance using Claude
   */
  async generateDefinitionAssistance(challengeContext, domain) {
    const cacheKey = this.getCacheKey('definition_assist', { domain, name: challengeContext.name });
    
    return this.getCachedOrFetch(cacheKey, async () => {
      console.log('🤖 Claude definition assistance');

      const systemPrompt = `You are an expert challenge architect for systematic project execution. Help improve challenge definitions to be professional, actionable, and measurable using ETVX methodology.`;

      const prompt = `Improve this challenge definition for ${domain} domain:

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

      const response = await this.callClaude(prompt, systemPrompt, 600);
      
      try {
        const cleanResponse = response.replace(/```json\n?|\n?```/g, '').trim();
        return JSON.parse(cleanResponse);
      } catch (error) {
        console.warn('Claude definition assistance parsing failed');
        return this.getFallbackDefinitionAssistance(challengeContext, domain);
      }
    });
  }

  /**
   * Generate contextual guidance using Claude
   */
  async generateContextualGuidance(challengeContext, currentGate, progress = 0) {
    console.log('🤖 Claude contextual guidance');

    const systemPrompt = `You are an expert in systematic project execution using ETVX methodology. Provide specific, actionable guidance for teams executing challenges.`;

    const prompt = `Provide contextual guidance for ${currentGate} gate (${progress}% complete).

Challenge: ${challengeContext.name || 'Challenge'}
Domain: ${challengeContext.domain || 'technology'}
Current Progress: ${progress}%

Provide specific guidance:
- What should be focused on now?
- What are potential blockers?
- What's the next immediate action?

Keep response actionable and specific to ${currentGate} gate. 2-3 sentences maximum.`;

    try {
      const response = await this.callClaude(prompt, systemPrompt, 300);
      return response.trim();
    } catch (error) {
      console.warn('Claude contextual guidance failed');
      return `Focus on completing ${currentGate} gate activities. Review your current deliverables and ensure all entry criteria are met before proceeding.`;
    }
  }

  /**
   * Fallback definition assistance
   */
  getFallbackDefinitionAssistance(challengeContext, domain) {
    return {
      enhancedDescription: `Enhanced ${domain} challenge focusing on systematic execution and measurable outcomes using ETVX methodology.`,
      successCriteria: ["Clear deliverables achieved", "Quality standards met", "Stakeholder satisfaction"],
      keyStakeholders: ["Project team", "Domain experts", "End users"],
      riskConsiderations: ["Scope complexity", "Resource constraints", "Technical challenges"]
    };
  }

  /**
   * Test API connectivity
   */
  async testConnection() {
    try {
      const response = await this.callClaude('Test connection - respond with OK', null, 10);
      console.log('✅ Claude API connection successful:', response);
      return { success: true, response };
    } catch (error) {
      console.error('❌ Claude API connection failed:', error.message);
      return { success: false, error: error.message };
    }
  }

  /**
   * Fallback methods when parsing fails
   */
  getFallbackCriteria(criteriaType, gate, domain) {
    const fallbacks = {
      entry: [`${gate} prerequisites defined and documented`, "Team and resources allocated and ready", "Scope and objectives clearly defined and approved"],
      tasks: [`Execute ${gate} phase activities systematically`, `Document ${gate} progress and decisions`, "Review and validate deliverables against criteria"],
      verification: [`${gate} deliverables reviewed and validated`, "Quality criteria met and documented", "Stakeholder approval obtained and recorded"],
      exit: [`${gate} phase completed successfully`, "All deliverables finalized and approved", "Ready to proceed to next gate"]
    };
    return fallbacks[criteriaType] || [`${criteriaType} criteria for ${gate} gate`];
  }

  getFallbackChallenges(domain, challengeType, count) {
    const baseTimestamp = Date.now();
    return Array.from({ length: count }, (_, i) => ({
      id: `cid_${baseTimestamp + i}_claude_fallback_${i}`,
      name: `${domain.charAt(0).toUpperCase() + domain.slice(1)} ${challengeType} Challenge ${i + 1}`,
      description: `A professional ${challengeType.toLowerCase()} challenge in the ${domain} domain focusing on systematic execution methodology and measurable outcomes.`,
      businessValue: `Deliver measurable ${challengeType.toLowerCase()} value and improve systematic execution capabilities in ${domain} domain`,
      successMetrics: ["Challenge completion rate > 90%", "Quality deliverables delivered on time", "Team learning objectives achieved"],
      stakeholders: ["Project team", "Domain experts", "Business stakeholders"],
      timeline: "2-4 weeks",
      requiredSkills: ["Domain knowledge", "Systematic thinking", "Problem solving"],
      riskFactors: ["Scope complexity", "Resource constraints"],
      suggestedGates: ["requirements_analysis", "solution_design", "implementation", "validation", "deployment"],
      entryCriteria: ["Challenge scope clearly defined", "Team assembled and trained"],
      keyDeliverables: ["Solution implementation", "Documentation package", "Lessons learned report"],
      domain: domain,
      complexity: "medium",
      type: challengeType,
      industry: "General",
      qualityScore: 80,
      aiGenerated: true,
      generated_by: 'fallback'
    }));
  }

  /**
   * Generic response generation method for AIGateExecutor
   */
  async generateResponse(systemPrompt, userPrompt, options = {}) {
    try {
      const maxTokens = options.maxTokens || options.max_tokens || 4000;
      const messages = [
        { role: 'user', content: userPrompt }
      ];
      
      const response = await this.callClaude({
        model: 'claude-3-sonnet-20240229',
        max_tokens: maxTokens,
        temperature: options.temperature || 0.7,
        system: systemPrompt,
        messages: messages
      });
      
      return {
        content: response,
        provider: 'claude',
        model: 'claude-3-sonnet-20240229',
        success: true
      };
    } catch (error) {
      console.error('Claude generateResponse failed:', error);
      throw error;
    }
  }

  /**
   * Clear cache
   */
  clearCache() {
    this.cache.clear();
    console.log('🧹 Claude API cache cleared');
  }
}

export default new ClaudeAPIService();