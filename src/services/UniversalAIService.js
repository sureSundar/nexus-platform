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
   * Generic AI response generation with system and user prompts
   * Used by AIGateExecutor for deliverable generation
   */
  async generateResponse(systemPrompt, userPrompt, options = {}) {
    // Convert to chat format for all providers
    const messages = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ];

    // Use the chat response method which all providers support
    return this.executeWithFallback('generateChatResponse', userPrompt, {
      systemPrompt,
      messages,
      ...options
    });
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
        
      case 'generateResponse':
        const [systemPrompt, userPrompt, options] = args;
        return {
          content: this.generateFallbackResponse(systemPrompt, userPrompt, options),
          provider: 'fallback',
          model: 'local-fallback',
          success: true
        };
        
      default:
        return {
          content: 'AI services temporarily unavailable. Using local fallback response.',
          provider: 'fallback',
          model: 'local-fallback',
          success: false
        };
    }
  }

  getFallbackChallenges(domain, challengeType, count) {
    const baseTimestamp = Date.now();
    return Array.from({ length: count }, (_, i) => ({
      id: `cid_${baseTimestamp + i}_universal_fallback_${i}`,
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
   * Generate fallback response for deliverables
   */
  generateFallbackResponse(systemPrompt, userPrompt, options = {}) {
    // Extract key information from prompts to create a structured fallback
    const isRequirementsDoc = userPrompt.toLowerCase().includes('requirements') || userPrompt.toLowerCase().includes('prd');
    const isArchitectureDoc = userPrompt.toLowerCase().includes('architecture') || userPrompt.toLowerCase().includes('design');
    const isUserStories = userPrompt.toLowerCase().includes('user stories') || userPrompt.toLowerCase().includes('stories');
    const isAPI = userPrompt.toLowerCase().includes('api') || userPrompt.toLowerCase().includes('contract');
    
    if (isRequirementsDoc) {
      return this.getFallbackPRD();
    } else if (isArchitectureDoc) {
      return this.getFallbackArchitecture();
    } else if (isUserStories) {
      return this.getFallbackUserStories();
    } else if (isAPI) {
      return this.getFallbackAPIContract();
    } else {
      return `# Professional Deliverable Document

## Executive Summary
This document provides a structured approach to the requested deliverable, following industry best practices and NEXUS methodology.

## Key Components
- Systematic analysis and planning
- Quality-focused implementation
- Measurable outcomes and success criteria
- Risk mitigation strategies

## Implementation Framework
1. **Analysis Phase**: Comprehensive requirement gathering and stakeholder alignment
2. **Design Phase**: Structured solution architecture and component definition
3. **Development Phase**: Iterative implementation with continuous validation
4. **Validation Phase**: Quality assurance and acceptance testing
5. **Deployment Phase**: Production rollout with monitoring

## Quality Standards
- Industry best practices compliance
- Comprehensive documentation
- Stakeholder approval and sign-off
- Continuous improvement integration

## Next Steps
1. Review and validate this framework with stakeholders
2. Adapt specific requirements to your domain context
3. Execute systematic implementation following ETVX methodology
4. Monitor progress and adjust as needed

*Note: This is a fallback response generated when AI services are unavailable. For enhanced, domain-specific content, please ensure AI providers are properly configured.*`;
    }
  }

  getFallbackPRD() {
    return `# Product Requirements Document (PRD)

## 1. Executive Summary
This PRD outlines the comprehensive requirements for the product development initiative, ensuring systematic delivery of high-quality solutions.

## 2. Product Overview
### 2.1 Vision Statement
Deliver a robust, scalable solution that meets user needs and business objectives through systematic engineering practices.

### 2.2 Success Metrics
- User satisfaction: 90%+ positive feedback
- Performance: <2 second response times
- Reliability: 99.9% uptime
- Adoption: Target user engagement metrics

## 3. Functional Requirements
### 3.1 Core Features
- User authentication and authorization
- Data management and persistence
- Real-time updates and notifications
- Comprehensive reporting and analytics

### 3.2 User Stories
- As a user, I want to access the system securely
- As a user, I want to manage my data efficiently
- As an administrator, I want to monitor system performance

## 4. Non-Functional Requirements
### 4.1 Performance
- Response time: <2 seconds for 95% of requests
- Throughput: Support 1000+ concurrent users
- Scalability: Horizontal scaling capability

### 4.2 Security
- Data encryption in transit and at rest
- Role-based access control
- Audit logging and compliance

## 5. Technical Constraints
- Compatible with modern web browsers
- Mobile-responsive design
- API-first architecture
- Cloud-native deployment

*Note: This is a fallback PRD template. For customized, AI-generated content, please configure AI providers.*`;
  }

  getFallbackArchitecture() {
    return `# System Architecture Document

## 1. Architecture Overview
This document describes the system architecture following best practices for scalability, maintainability, and security.

## 2. Technology Stack
### 2.1 Frontend
- React 18+ with TypeScript
- Material-UI for consistent design
- State management with Context API
- Real-time updates via WebSockets

### 2.2 Backend
- Node.js with Express framework
- RESTful API design
- Authentication via JWT
- Database integration layer

### 2.3 Database
- PostgreSQL for relational data
- Redis for caching and sessions
- Database migrations and versioning

## 3. Component Architecture
### 3.1 Frontend Components
- Page-level components for routing
- Reusable UI components
- Custom hooks for business logic
- Service layer for API communication

### 3.2 Backend Services
- Authentication service
- Business logic services
- Data access layer
- External API integrations

## 4. Security Architecture
- HTTPS/TLS encryption
- JWT token-based authentication
- Input validation and sanitization
- SQL injection prevention

## 5. Deployment Architecture
- Containerized deployment with Docker
- Load balancing and auto-scaling
- Monitoring and logging
- Backup and disaster recovery

*Note: This is a fallback architecture template. For detailed, customized designs, please configure AI providers.*`;
  }

  getFallbackUserStories() {
    return `# User Stories

## Epic: Core System Functionality

### User Authentication
**As a** user  
**I want to** securely log into the system  
**So that** I can access my personalized content and data  

**Acceptance Criteria:**
- User can register with email and password
- User can log in with valid credentials
- User receives appropriate error messages for invalid login
- User session is maintained securely
- User can log out successfully

### Data Management
**As a** user  
**I want to** create, read, update, and delete my data  
**So that** I can manage my information effectively  

**Acceptance Criteria:**
- User can create new records
- User can view existing records
- User can edit record details
- User can delete records with confirmation
- Changes are saved immediately

### System Administration
**As an** administrator  
**I want to** monitor system performance and user activity  
**So that** I can ensure optimal system operation  

**Acceptance Criteria:**
- Administrator can view system metrics
- Administrator can access user management
- Administrator can generate reports
- Administrator receives alerts for issues

## Definition of Done
- [ ] Acceptance criteria met
- [ ] Code reviewed and approved
- [ ] Unit tests written and passing
- [ ] Integration tests completed
- [ ] Documentation updated
- [ ] Security review completed

*Note: These are template user stories. For project-specific stories, please configure AI providers.*`;
  }

  getFallbackAPIContract() {
    return `# API Contract Specification

## Base URL
\`https://api.example.com/v1\`

## Authentication
All endpoints require Bearer token authentication:
\`Authorization: Bearer <token>\`

## Endpoints

### Authentication
#### POST /auth/login
Login with email and password

**Request Body:**
\`\`\`json
{
  "email": "user@example.com",
  "password": "securepassword"
}
\`\`\`

**Response:**
\`\`\`json
{
  "token": "jwt_token_here",
  "user": {
    "id": "user_id",
    "email": "user@example.com",
    "name": "User Name"
  }
}
\`\`\`

### Data Management
#### GET /data
Retrieve user data with pagination

**Query Parameters:**
- \`page\`: Page number (default: 1)
- \`limit\`: Items per page (default: 10)
- \`sort\`: Sort field (default: created_at)

**Response:**
\`\`\`json
{
  "data": [...],
  "pagination": {
    "current_page": 1,
    "total_pages": 5,
    "total_items": 50
  }
}
\`\`\`

#### POST /data
Create new data record

**Request Body:**
\`\`\`json
{
  "title": "Record Title",
  "description": "Record Description",
  "category": "category_name"
}
\`\`\`

## Error Responses
\`\`\`json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable error message",
    "details": "Additional error details"
  }
}
\`\`\`

## Status Codes
- 200: Success
- 201: Created
- 400: Bad Request
- 401: Unauthorized
- 404: Not Found
- 500: Internal Server Error

*Note: This is a fallback API contract template. For detailed, project-specific APIs, please configure AI providers.*`;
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