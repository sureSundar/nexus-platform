/**
 * NEXUS AI Service - Ollama + GPT-4 Integration
 * Provides AI-assisted ETVX criteria generation, mentoring, and evaluation
 * Uses comprehensive prompt template system for Gate+ETVX combinations
 * 
 * Core AI Capabilities:
 * 1. Generate ETVX criteria
 * 2. Assist Human in definition
 * 3. Probe & Nudge Human (context aware)
 * 4. Mentor throughout process
 * 5. Define detailed Rubrics based on evaluatable attributes
 * 6. Evaluate submissions
 */

import PromptTemplateService from './PromptTemplateService';

class AIService {
  constructor() {
    this.ollamaEndpoint = process.env.REACT_APP_OLLAMA_ENDPOINT || 'http://localhost:11434';
    this.openaiApiKey = process.env.REACT_APP_OPENAI_API_KEY;
    this.preferredProvider = process.env.REACT_APP_AI_PROVIDER || 'ollama';
    this.enableAI = process.env.REACT_APP_ENABLE_AI_ASSISTANCE === 'true';
    this.ollamaModel = process.env.REACT_APP_OLLAMA_MODEL || 'llama3.1';
    this.temperature = parseFloat(process.env.REACT_APP_AI_TEMPERATURE) || 0.7;
    this.maxTokens = parseInt(process.env.REACT_APP_AI_MAX_TOKENS) || 1000;
  }

  /**
   * Generate ETVX criteria for a given challenge and gate using prompt templates
   */
  async generateETVXCriteria(challengeContext, gate, domain) {
    const prompt = PromptTemplateService.generateETVXPrompt(challengeContext, gate, domain);
    
    try {
      if (this.preferredProvider === 'ollama') {
        return await this.callOllama(prompt, 'llama3.1:8b');
      } else {
        return await this.callOpenAI(prompt);
      }
    } catch (error) {
      console.error('AI ETVX generation failed:', error);
      // Fallback to alternative provider
      return await this.fallbackETVXGeneration(prompt);
    }
  }

  /**
   * AI-assisted challenge definition and refinement using prompt templates
   */
  async assistChallengeDefinition(challengeDraft, domain, selectedGates) {
    const prompt = PromptTemplateService.generateDefinitionAssistancePrompt(challengeDraft, domain, selectedGates);
    return await this.callAI(prompt);
  }

  /**
   * Context-aware probing and nudging during challenge execution using templates
   */
  async probeAndNudge(challengeContext, currentGate, progress, blockers = []) {
    const prompt = PromptTemplateService.generateContextualGuidancePrompt(challengeContext, currentGate, progress, blockers);
    return await this.callAI(prompt);
  }

  /**
   * Generate detailed evaluation rubrics
   */
  async generateRubrics(challengeContext, gates) {
    const prompt = `Create detailed evaluation rubrics for this challenge:
    
    Challenge: ${challengeContext.name}
    Domain: ${challengeContext.domain}
    Gates: ${gates.join(', ')}
    
    Generate rubrics with:
    1. Evaluation criteria for each gate
    2. Scoring scales (1-5)
    3. Quality indicators
    4. Domain-specific standards
    
    Return as structured JSON.`;

    return await this.callAI(prompt);
  }

  /**
   * Evaluate challenge submissions
   */
  async evaluateSubmission(submission, rubrics, challengeContext) {
    const prompt = `Evaluate this challenge submission against the provided rubrics:
    
    SUBMISSION: ${JSON.stringify(submission)}
    RUBRICS: ${JSON.stringify(rubrics)}
    CHALLENGE: ${challengeContext.name}
    
    Provide:
    1. Overall score
    2. Gate-by-gate evaluation
    3. Strengths and areas for improvement
    4. Specific recommendations`;

    return await this.callAI(prompt);
  }

  // Private helper methods

  buildETVXPrompt(challengeContext, gate, domain) {
    return `You are an expert in systematic execution methodology for the NEXUS platform.

CONTEXT:
- Challenge: ${challengeContext.name}
- Description: ${challengeContext.description}
- Domain: ${domain}
- Gate: ${gate}

TASK: Generate comprehensive ETVX criteria for this gate:

Entry Criteria: What must be true/available before starting this gate?
Task Activities: What specific activities/work must be performed?
Verification Criteria: How do we verify the work is done correctly?
Exit Criteria: What must be completed/delivered to exit this gate?

Make criteria:
- Specific and measurable
- Domain-appropriate
- Systematic and thorough
- Actionable for practitioners

Return as JSON:
{
  "entryCriteria": ["criterion 1", "criterion 2"],
  "taskActivities": ["activity 1", "activity 2"],
  "verificationCriteria": ["verification 1", "verification 2"],
  "exitCriteria": ["exit criterion 1", "exit criterion 2"]
}`;
  }

  /**
   * Call Ollama API with Llama 3.1 optimization
   */
  async callOllama(prompt, model = null) {
    const modelToUse = model || this.ollamaModel;
    
    try {
      const response = await fetch(`${this.ollamaEndpoint}/api/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: modelToUse,
          prompt: prompt,
          stream: false,
          options: {
            temperature: this.temperature,
            top_p: 0.9,
            num_predict: this.maxTokens,
            stop: ["\n\n", "Human:", "Assistant:"]
          }
        }),
      });

      if (!response.ok) {
        throw new Error(`Ollama API error: ${response.status} - ${response.statusText}`);
      }

      const data = await response.json();
      return this.parseAIResponse(data.response);
    } catch (error) {
      console.error('Ollama API call failed:', error);
      throw error;
    }
  }

  async callOpenAI(prompt) {
    if (!this.openaiApiKey) {
      throw new Error('OpenAI API key not configured');
    }

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.openaiApiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: 'You are an expert systematic execution mentor for the NEXUS platform. Provide structured, actionable guidance.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 1500
      })
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const data = await response.json();
    return this.parseAIResponse(data.choices[0].message.content);
  }

  async callAI(prompt) {
    try {
      if (this.preferredProvider === 'ollama') {
        return await this.callOllama(prompt);
      } else {
        return await this.callOpenAI(prompt);
      }
    } catch (error) {
      console.error(`${this.preferredProvider} failed, trying fallback:`, error);
      return await this.fallbackETVXGeneration(prompt);
    }
  }

  async fallbackETVXGeneration(prompt) {
    // Try alternative provider
    try {
      if (this.preferredProvider === 'ollama') {
        return await this.callOpenAI(prompt);
      } else {
        return await this.callOllama(prompt);
      }
    } catch (error) {
      console.error('Both AI providers failed, using fallback template');
      return this.getFallbackETVXTemplate();
    }
  }

  parseAIResponse(response) {
    try {
      // Try to parse as JSON first
      return JSON.parse(response);
    } catch {
      // If not JSON, return as text
      return { content: response };
    }
  }

  getFallbackETVXTemplate() {
    return {
      entryCriteria: [
        "Requirements and objectives clearly defined",
        "Necessary resources and tools available",
        "Stakeholder approval obtained"
      ],
      taskActivities: [
        "Execute planned activities systematically",
        "Document progress and decisions",
        "Collaborate with relevant stakeholders"
      ],
      verificationCriteria: [
        "Deliverables meet quality standards",
        "Requirements have been satisfied",
        "Stakeholder review completed"
      ],
      exitCriteria: [
        "All deliverables completed and approved",
        "Documentation updated",
        "Ready to proceed to next gate"
      ]
    };
  }

  // Health check methods
  async checkOllamaHealth() {
    try {
      const response = await fetch(`${this.ollamaEndpoint}/api/tags`);
      return response.ok;
    } catch {
      return false;
    }
  }

  async checkOpenAIHealth() {
    return !!this.openaiApiKey;
  }

  async getAvailableProviders() {
    const ollama = await this.checkOllamaHealth();
    const openai = await this.checkOpenAIHealth();
    
    return {
      ollama: { available: ollama, endpoint: this.ollamaEndpoint },
      openai: { available: openai, configured: !!this.openaiApiKey }
    };
  }
}

export default new AIService();
