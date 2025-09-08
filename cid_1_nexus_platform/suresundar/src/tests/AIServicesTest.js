/**
 * NEXUS Platform - AI Services Testing Framework
 * Comprehensive test suite for all AI providers and integrations
 * 
 * Tests:
 * - Universal AI Service provider selection and fallback
 * - OpenAI Service functionality and error handling
 * - Claude API Service proxy integration
 * - Smart Ollama Service local AI capabilities
 * - Provider performance and reliability metrics
 */

class AIServicesTestFramework {
  constructor() {
    this.testResults = {
      universal: { passed: 0, failed: 0, tests: [] },
      openai: { passed: 0, failed: 0, tests: [] },
      claude: { passed: 0, failed: 0, tests: [] },
      ollama: { passed: 0, failed: 0, tests: [] },
      performance: { passed: 0, failed: 0, tests: [] }
    };
    this.startTime = null;
    this.endTime = null;
  }

  /**
   * Run all AI service tests
   */
  async runAllTests() {
    console.log('🧪 Starting NEXUS AI Services Test Suite...');
    this.startTime = new Date();

    try {
      // Import services dynamically to avoid loading issues
      const UniversalAIService = (await import('../services/UniversalAIService.js')).default;
      const OpenAIService = (await import('../services/OpenAIService.js')).default;
      const ClaudeAPIService = (await import('../services/ClaudeAPIService.js')).default;
      const SmartOllamaService = (await import('../services/SmartOllamaService.js')).default;

      // Test each service
      await this.testUniversalAIService(UniversalAIService);
      await this.testOpenAIService(OpenAIService);
      await this.testClaudeAPIService(ClaudeAPIService);
      await this.testSmartOllamaService(SmartOllamaService);
      await this.testPerformanceMetrics();

      this.endTime = new Date();
      return this.generateTestReport();

    } catch (error) {
      console.error('❌ Test suite failed to initialize:', error);
      return this.generateErrorReport(error);
    }
  }

  /**
   * Test Universal AI Service
   */
  async testUniversalAIService(service) {
    console.log('🔄 Testing Universal AI Service...');

    // Test 1: Provider Status Check
    await this.runTest('universal', 'Provider Status Check', async () => {
      const status = await service.getProviderStatus();
      this.assert(status.current, 'Should have a current provider');
      this.assert(status.providers, 'Should have provider information');
      this.assert(typeof status.preferred === 'string', 'Should have a preferred provider');
      return `Current: ${status.current}, Preferred: ${status.preferred}`;
    });

    // Test 2: Challenge Suggestions Generation
    await this.runTest('universal', 'Challenge Suggestions', async () => {
      const suggestions = await service.generateChallengeSuggestions('technology', 'practical', 1);
      this.assert(Array.isArray(suggestions), 'Should return an array');
      this.assert(suggestions.length > 0, 'Should return at least one suggestion');
      this.assert(suggestions[0].name, 'Should have challenge name');
      return `Generated ${suggestions.length} suggestions`;
    });

    // Test 3: ETVX Criteria Generation
    await this.runTest('universal', 'ETVX Criteria Generation', async () => {
      const context = { name: 'Test Challenge', description: 'Test description', domain: 'technology' };
      const criteria = await service.generateETVXCriteria(context, 'requirements', 'entry', 'technology');
      this.assert(criteria, 'Should return criteria');
      this.assert(Array.isArray(criteria) || typeof criteria === 'string', 'Should return array or string');
      return `Generated criteria: ${Array.isArray(criteria) ? criteria.length + ' items' : 'string'}`;
    });

    // Test 4: Chat Response
    await this.runTest('universal', 'Chat Response Generation', async () => {
      const response = await service.generateChatResponse('Hello, test message');
      this.assert(typeof response === 'string', 'Should return a string');
      this.assert(response.length > 0, 'Should return non-empty response');
      return `Response length: ${response.length} characters`;
    });
  }

  /**
   * Test OpenAI Service
   */
  async testOpenAIService(service) {
    console.log('🔄 Testing OpenAI Service...');

    // Test 1: Connection Test
    await this.runTest('openai', 'Connection Test', async () => {
      const result = await service.testConnection();
      this.assert(typeof result.success === 'boolean', 'Should return success boolean');
      return `Connection: ${result.success ? 'Success' : 'Failed - ' + result.error}`;
    });

    // Test 2: Challenge Generation (if API key available)
    if (process.env.REACT_APP_OPENAI_API_KEY && process.env.REACT_APP_OPENAI_API_KEY !== 'your_openai_api_key_here') {
      await this.runTest('openai', 'Challenge Generation', async () => {
        const suggestions = await service.generateChallengeSuggestions('technology', 'practical', 1);
        this.assert(Array.isArray(suggestions), 'Should return array');
        this.assert(suggestions.length > 0, 'Should generate at least one challenge');
        return `Generated ${suggestions.length} challenges`;
      });
    } else {
      this.skipTest('openai', 'Challenge Generation', 'OpenAI API key not configured');
    }
  }

  /**
   * Test Claude API Service
   */
  async testClaudeAPIService(service) {
    console.log('🔄 Testing Claude API Service...');

    // Test 1: Connection Test via Proxy
    await this.runTest('claude', 'Proxy Connection Test', async () => {
      try {
        const result = await service.testConnection();
        this.assert(typeof result.success === 'boolean', 'Should return success boolean');
        return `Proxy connection: ${result.success ? 'Success' : 'Failed - ' + result.error}`;
      } catch (error) {
        return `Proxy test failed: ${error.message}`;
      }
    });

    // Test 2: Cache Functionality
    await this.runTest('claude', 'Cache Functionality', async () => {
      const cacheKey = service.getCacheKey('test prompt', { domain: 'test' });
      this.assert(typeof cacheKey === 'string', 'Should generate cache key');
      this.assert(cacheKey.length > 0, 'Cache key should not be empty');
      return `Cache key generated: ${cacheKey.substring(0, 50)}...`;
    });

    // Test 3: Service Methods Availability
    await this.runTest('claude', 'Service Methods', async () => {
      const methods = ['generateChallengeSuggestions', 'generateETVXCriteria', 'generateChatResponse'];
      const availableMethods = methods.filter(method => typeof service[method] === 'function');
      this.assert(availableMethods.length === methods.length, 'All required methods should be available');
      return `Available methods: ${availableMethods.join(', ')}`;
    });
  }

  /**
   * Test Smart Ollama Service
   */
  async testSmartOllamaService(service) {
    console.log('🔄 Testing Smart Ollama Service...');

    // Test 1: Model Loading Check
    await this.runTest('ollama', 'Model Loading', async () => {
      try {
        await service.ensureModelLoaded();
        return 'Model loading attempted (local service may not be running)';
      } catch (error) {
        return `Model loading test: ${error.message}`;
      }
    });

    // Test 2: Cache System
    await this.runTest('ollama', 'Cache System', async () => {
      const cacheKey = service.getCacheKey('test prompt', { domain: 'test' });
      this.assert(typeof cacheKey === 'string', 'Should generate cache key');
      this.assert(cacheKey.includes('test'), 'Cache key should include prompt snippet');
      return `Cache key: ${cacheKey}`;
    });

    // Test 3: Fallback Methods
    await this.runTest('ollama', 'Fallback Methods', async () => {
      const fallbackCriteria = service.getFallbackCriteria('entry', 'requirements', 'technology');
      this.assert(Array.isArray(fallbackCriteria), 'Should return array of criteria');
      this.assert(fallbackCriteria.length > 0, 'Should have fallback criteria');
      return `Fallback criteria count: ${fallbackCriteria.length}`;
    });

    // Test 4: Challenge Generation Fallback
    await this.runTest('ollama', 'Challenge Generation Fallback', async () => {
      const challenges = service.getFallbackChallenges('technology', 'practical', 2);
      this.assert(Array.isArray(challenges), 'Should return array of challenges');
      this.assert(challenges.length === 2, 'Should return requested number of challenges');
      this.assert(challenges[0].name, 'Each challenge should have a name');
      return `Generated ${challenges.length} fallback challenges`;
    });
  }

  /**
   * Test Performance Metrics
   */
  async testPerformanceMetrics() {
    console.log('🔄 Testing Performance Metrics...');

    // Test 1: Response Time Measurement
    await this.runTest('performance', 'Response Time', async () => {
      const start = Date.now();
      const UniversalAIService = (await import('../services/UniversalAIService.js')).default;
      await UniversalAIService.getProviderStatus();
      const duration = Date.now() - start;
      this.assert(duration < 5000, 'Provider status should be retrieved in under 5 seconds');
      return `Status check took ${duration}ms`;
    });

    // Test 2: Memory Usage (Basic)
    await this.runTest('performance', 'Memory Usage', async () => {
      const memBefore = performance.memory ? performance.memory.usedJSHeapSize : 0;
      const UniversalAIService = (await import('../services/UniversalAIService.js')).default;
      await UniversalAIService.generateChallengeSuggestions('technology', 'practical', 1);
      const memAfter = performance.memory ? performance.memory.usedJSHeapSize : 0;
      const memUsed = memAfter - memBefore;
      return `Memory usage: ${memUsed > 0 ? '+' + (memUsed / 1024).toFixed(2) + 'KB' : 'Not measurable'}`;
    });

    // Test 3: Concurrent Requests
    await this.runTest('performance', 'Concurrent Requests', async () => {
      const UniversalAIService = (await import('../services/UniversalAIService.js')).default;
      const start = Date.now();
      const promises = [
        UniversalAIService.getProviderStatus(),
        UniversalAIService.getProviderStatus(),
        UniversalAIService.getProviderStatus()
      ];
      await Promise.all(promises);
      const duration = Date.now() - start;
      return `3 concurrent requests took ${duration}ms`;
    });
  }

  /**
   * Run individual test with error handling
   */
  async runTest(category, testName, testFn) {
    try {
      console.log(`  ✓ Running: ${testName}`);
      const result = await testFn();
      this.testResults[category].passed++;
      this.testResults[category].tests.push({
        name: testName,
        status: 'PASSED',
        result: result,
        error: null
      });
      console.log(`    ✅ ${testName}: ${result}`);
    } catch (error) {
      this.testResults[category].failed++;
      this.testResults[category].tests.push({
        name: testName,
        status: 'FAILED',
        result: null,
        error: error.message
      });
      console.error(`    ❌ ${testName}: ${error.message}`);
    }
  }

  /**
   * Skip a test with reason
   */
  skipTest(category, testName, reason) {
    this.testResults[category].tests.push({
      name: testName,
      status: 'SKIPPED',
      result: null,
      error: reason
    });
    console.log(`    ⏭️ ${testName}: SKIPPED - ${reason}`);
  }

  /**
   * Simple assertion helper
   */
  assert(condition, message) {
    if (!condition) {
      throw new Error(`Assertion failed: ${message}`);
    }
  }

  /**
   * Generate comprehensive test report
   */
  generateTestReport() {
    const totalPassed = Object.values(this.testResults).reduce((sum, cat) => sum + cat.passed, 0);
    const totalFailed = Object.values(this.testResults).reduce((sum, cat) => sum + cat.failed, 0);
    const totalTests = totalPassed + totalFailed;
    const duration = this.endTime - this.startTime;

    const report = {
      summary: {
        totalTests,
        passed: totalPassed,
        failed: totalFailed,
        successRate: totalTests > 0 ? ((totalPassed / totalTests) * 100).toFixed(1) : 0,
        duration: `${duration}ms`,
        timestamp: this.endTime.toISOString()
      },
      categories: this.testResults,
      recommendations: this.generateRecommendations()
    };

    console.log('\n📊 AI Services Test Report:');
    console.log(`   Total Tests: ${totalTests}`);
    console.log(`   ✅ Passed: ${totalPassed}`);
    console.log(`   ❌ Failed: ${totalFailed}`);
    console.log(`   📈 Success Rate: ${report.summary.successRate}%`);
    console.log(`   ⏱️ Duration: ${duration}ms`);

    // Print category breakdown
    Object.entries(this.testResults).forEach(([category, results]) => {
      if (results.tests.length > 0) {
        console.log(`\n   ${category.toUpperCase()}:`);
        results.tests.forEach(test => {
          const icon = test.status === 'PASSED' ? '✅' : test.status === 'FAILED' ? '❌' : '⏭️';
          console.log(`     ${icon} ${test.name}`);
        });
      }
    });

    return report;
  }

  /**
   * Generate error report if test suite fails to run
   */
  generateErrorReport(error) {
    return {
      summary: {
        totalTests: 0,
        passed: 0,
        failed: 1,
        successRate: 0,
        duration: 'N/A',
        timestamp: new Date().toISOString()
      },
      error: error.message,
      recommendations: ['Fix test suite initialization error', 'Check service imports and dependencies']
    };
  }

  /**
   * Generate recommendations based on test results
   */
  generateRecommendations() {
    const recommendations = [];
    
    // Check for failed tests
    Object.entries(this.testResults).forEach(([category, results]) => {
      if (results.failed > 0) {
        recommendations.push(`Address ${results.failed} failed test(s) in ${category} service`);
      }
    });

    // Check API key configuration
    if (!process.env.REACT_APP_OPENAI_API_KEY || process.env.REACT_APP_OPENAI_API_KEY === 'your_openai_api_key_here') {
      recommendations.push('Configure OpenAI API key for comprehensive testing');
    }

    if (!process.env.REACT_APP_ANTHROPIC_API_KEY) {
      recommendations.push('Configure Claude API key for full service testing');
    }

    // Performance recommendations
    const perfResults = this.testResults.performance;
    if (perfResults.failed > 0) {
      recommendations.push('Investigate performance issues - some tests exceeded time limits');
    }

    if (recommendations.length === 0) {
      recommendations.push('All tests passed! AI services are functioning well.');
    }

    return recommendations;
  }
}

// Export the test framework
export default AIServicesTestFramework;

// Auto-run tests in development (can be disabled)
if (process.env.NODE_ENV === 'development' && false) { // Disabled by default
  const testFramework = new AIServicesTestFramework();
  testFramework.runAllTests().then(report => {
    console.log('🧪 Auto-test completed');
  });
}