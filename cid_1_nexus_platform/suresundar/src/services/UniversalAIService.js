/**
 * Universal AI Service - Multi-Provider AI Integration for NEXUS Platform
 * 
 * Supports OpenAI, Claude API, and Ollama+Llama3.1 with automatic fallback
 * Priority: OpenAI → Claude → Ollama for maximum reliability
 */

import SmartOllamaService from './SmartOllamaService';
import ClaudeAPIService from './ClaudeAPIService';
import OpenAIService from './OpenAIService';

class UniversalAIService {
  constructor() {
    this.providers = {
      claude: ClaudeAPIService,
      openai: OpenAIService,
      ollama: SmartOllamaService
    };
    
    // Priority order: OpenAI first, then Claude, then Ollama (local)
    this.providerPriority = ['openai', 'claude', 'ollama'];
    this.currentProvider = null;
    this.fallbackEnabled = true;
    
    // Configuration from environment
    this.preferredProvider = process.env.REACT_APP_AI_PROVIDER || 'openai';
    
    console.log('🤖 Universal AI Service initialized with provider preference:', this.preferredProvider);
    console.log('🔐 OpenAI API Key configured:', !!process.env.REACT_APP_OPENAI_API_KEY && process.env.REACT_APP_OPENAI_API_KEY !== 'your_openai_api_key_here');
    console.log('🔐 Claude API Key configured:', !!process.env.REACT_APP_ANTHROPIC_API_KEY);
    console.log('📊 Priority order:', this.providerPriority);
  }

  /**
   * Test provider connectivity and select best available
   */
  async initializeProvider() {
    if (this.currentProvider) return this.currentProvider;
    
    // First try preferred provider
    if (this.preferredProvider && await this.testProvider(this.preferredProvider)) {
      this.currentProvider = this.preferredProvider;
      console.log(`✅ Using preferred AI provider: ${this.currentProvider}`);
      return this.currentProvider;
    }
    
    // Fallback to priority order
    for (const provider of this.providerPriority) {
      if (await this.testProvider(provider)) {
        this.currentProvider = provider;
        console.log(`✅ Using fallback AI provider: ${this.currentProvider}`);
        return this.currentProvider;
      }
    }
    
    // No providers available
    console.error('❌ No AI providers available');
    this.currentProvider = 'fallback';
    return this.currentProvider;
  }

  /**
   * Test if a provider is available and working
   */
  async testProvider(providerName) {
    try {
      console.log(`🔍 Testing AI provider: ${providerName}`);
      
      const provider = this.providers[providerName];
      if (!provider) return false;
      
      if (providerName === 'claude') {
        // Test Claude via backend proxy (CORS issue resolved)
        const result = await provider.testConnection();
        return result.success;
      } else if (providerName === 'openai') {
        const result = await provider.testConnection();
        return result.success;
      } else if (providerName === 'ollama') {
        // Quick test with short timeout
        await provider.ensureModelLoaded();
        const response = await provider.callOllamaOptimized('Test', 'llama3.1:latest');
        return response && response.length > 0;
      }
      
      return false;
    } catch (error) {
      console.warn(`⚠️ Provider ${providerName} test failed:`, error.message);
      return false;
    }
  }

  /**
   * Execute AI request with automatic provider fallback
   */
  async executeWithFallback(operation, ...args) {
    const provider = await this.initializeProvider();
    
    // If we have a working provider, try it
    if (provider && provider !== 'fallback') {
      try {
        const service = this.providers[provider];
        const result = await service[operation](...args);
        
        console.log(`✅ ${operation} successful with ${provider}`);
        return result;
      } catch (error) {
        console.warn(`⚠️ ${operation} failed with ${provider}:`, error.message);
        
        // Try fallback provider if enabled
        if (this.fallbackEnabled) {
          const fallbackProvider = this.providerPriority.find(p => p !== provider);
          if (fallbackProvider && await this.testProvider(fallbackProvider)) {
            try {
              console.log(`🔄 Trying fallback provider: ${fallbackProvider}`);
              const fallbackService = this.providers[fallbackProvider];
              const result = await fallbackService[operation](...args);
              
              console.log(`✅ ${operation} successful with fallback ${fallbackProvider}`);
              return result;
            } catch (fallbackError) {
              console.warn(`⚠️ Fallback ${fallbackProvider} also failed:`, fallbackError.message);
            }
          }
        }
      }
    }
    
    // All providers failed, use local fallback
    console.log(`🚨 All AI providers failed, using local fallback for ${operation}`);
    return this.getLocalFallback(operation, ...args);
  }

  /**
   * Generate challenge suggestions using best available AI provider
   */
  async generateChallengeSuggestions(domain, challengeType, count = 3) {
    return this.executeWithFallback('generateChallengeSuggestions', domain, challengeType, count);
  }

  /**
   * Generate ETVX criteria using best available AI provider
   */
  async generateETVXCriteria(challengeContext, gate, criteriaType, domain) {
    // All providers now use the same method name
    return this.executeWithFallback('generateETVXCriteria', challengeContext, gate, criteriaType, domain);
  }

  /**
   * Generate chat responses using best available AI provider
   */
  async generateChatResponse(message, context = {}) {
    return this.executeWithFallback('generateChatResponse', message, context);
  }

  /**
   * Generate definition assistance using best available AI provider
   */
  async generateDefinitionAssistance(challengeContext, domain) {
    return this.executeWithFallback('generateDefinitionAssistance', challengeContext, domain);
  }

  /**
   * Generate contextual guidance using best available AI provider
   */
  async generateContextualGuidance(challengeContext, currentGate, progress = 0) {
    return this.executeWithFallback('generateContextualGuidance', challengeContext, currentGate, progress);
  }

  /**
   * Generate AI mentorship guidance
   */
  async generateMentorship(challengeContext, studentLevel = 'intermediate', mentorshipType = 'guidance') {
    return this.executeWithFallback('generateMentorship', challengeContext, studentLevel, mentorshipType);
  }

  /**
   * Generate evaluation rubrics
   */
  async generateRubric(challengeContext, rubricType = 'comprehensive', criteriaFocus = []) {
    return this.executeWithFallback('generateRubric', challengeContext, rubricType, criteriaFocus);
  }

  /**
   * Generate evaluation assessments
   */
  async generateEvaluation(submission, rubric, challengeContext) {
    return this.executeWithFallback('generateEvaluation', submission, rubric, challengeContext);
  }

  /**
   * Generate quality assurance feedback
   */
  async generateQualityFeedback(deliverable, qualityStandards, challengeContext) {
    return this.executeWithFallback('generateQualityFeedback', deliverable, qualityStandards, challengeContext);
  }

  /**
   * Get status of all providers
   */
  async getProviderStatus() {
    console.log('🔍 Testing AI provider availability...');
    const status = {};
    
    for (const [name, provider] of Object.entries(this.providers)) {
      console.log(`🧪 Testing ${name} provider...`);
      const isAvailable = await this.testProvider(name);
      console.log(`${isAvailable ? '✅' : '❌'} ${name}: ${isAvailable ? 'Available' : 'Not available'}`);
      
      status[name] = {
        available: isAvailable,
        current: this.currentProvider === name
      };
    }
    
    console.log(`🎯 Current provider: ${this.currentProvider}`);
    console.log(`⚙️ Preferred provider: ${this.preferredProvider}`);
    
    return {
      current: this.currentProvider,
      preferred: this.preferredProvider,
      providers: status
    };
  }

  /**
   * Force switch to specific provider
   */
  async switchProvider(providerName) {
    if (!this.providers[providerName]) {
      throw new Error(`Unknown provider: ${providerName}`);
    }
    
    if (await this.testProvider(providerName)) {
      this.currentProvider = providerName;
      console.log(`🔄 Switched to AI provider: ${providerName}`);
      return true;
    } else {
      throw new Error(`Provider ${providerName} is not available`);
    }
  }

  /**
   * Local fallback responses when all AI providers fail
   */
  getLocalFallback(operation, ...args) {
    switch (operation) {
      case 'generateChallengeSuggestions':
        const [domain, challengeType, count] = args;
        return this.getFallbackChallenges(domain, challengeType, count || 3);
        
      case 'generateSpecificETVXCriteria':
      case 'generateETVXCriteria':
        const [, gate, criteriaType, domain2] = args;
        return this.getFallbackCriteria(criteriaType, gate, domain2);
        
      case 'generateChatResponse':
        const [message, context] = args;
        return `I apologize, but AI services are currently unavailable. However, I can help you with systematic challenge execution in ${context?.domain || 'your domain'}. Please try again shortly or provide more specific details about your ${context?.challengeName || 'challenge'}.`;
        
      default:
        return null;
    }
  }

  getFallbackChallenges(domain, challengeType, count) {
    return Array.from({ length: count }, (_, i) => ({
      id: `fallback-${Date.now()}-${i}`,
      name: `${domain.charAt(0).toUpperCase() + domain.slice(1)} ${challengeType} Challenge ${i + 1}`,
      description: `A systematic ${challengeType.toLowerCase()} challenge in the ${domain} domain designed for professional execution using ETVX methodology.`,
      businessValue: `Deliver measurable ${challengeType.toLowerCase()} outcomes and enhance team capabilities in ${domain}`,
      successMetrics: ["Successful challenge completion", "Quality deliverables delivered", "Team learning achieved"],
      stakeholders: ["Project Team", "Domain Experts", "Business Stakeholders"],
      timeline: "2-4 weeks",
      requiredSkills: ["Domain Knowledge", "Systematic Execution", "Team Collaboration"],
      riskFactors: ["Complexity Management", "Resource Availability"],
      suggestedGates: ["requirements", "design", "implementation", "validation", "deployment"],
      entryCriteria: ["Scope defined", "Resources allocated"],
      keyDeliverables: ["Solution", "Documentation", "Lessons Learned"],
      domain: domain,
      complexity: "medium",
      type: challengeType,
      industry: "General",
      qualityScore: 75,
      aiGenerated: true,
      generated_by: 'fallback',
      created_at: new Date().toISOString()
    }));
  }

  getFallbackCriteria(criteriaType, gate, domain) {
    const criteria = {
      entry: [
        `${gate} phase prerequisites documented and validated`,
        "Required resources and team members identified and allocated",
        "Success criteria and deliverables clearly defined",
        "Stakeholder approval obtained for phase execution"
      ],
      tasks: [
        `Execute systematic ${gate} phase activities`,
        "Document progress and key decisions made",
        "Produce required deliverables per specifications",
        "Conduct regular reviews with stakeholders"
      ],
      verification: [
        `${gate} deliverables reviewed against quality standards`,
        "Stakeholder feedback collected and addressed",
        "Success criteria validated and documented",
        "Phase completion criteria met and verified"
      ],
      exit: [
        `${gate} phase successfully completed`,
        "All deliverables approved and finalized",
        "Lessons learned documented for future phases",
        "Ready to proceed to next gate with clear handoff"
      ]
    };
    
    return criteria[criteriaType] || [`Professional ${criteriaType} criteria for ${gate} gate in ${domain} domain`];
  }

  /**
   * Clear all provider caches
   */
  clearAllCaches() {
    Object.values(this.providers).forEach(provider => {
      if (provider.clearCache) provider.clearCache();
    });
    console.log('🧹 All AI provider caches cleared');
  }

  /**
   * Get configuration info
   */
  getConfiguration() {
    return {
      preferredProvider: this.preferredProvider,
      currentProvider: this.currentProvider,
      fallbackEnabled: this.fallbackEnabled,
      availableProviders: Object.keys(this.providers)
    };
  }
}

export default new UniversalAIService();