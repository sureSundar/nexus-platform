// Debug script to isolate container resolution issues
import { initializeNexusSystem } from './src/core/NexusAgentSystem.js';

async function testContainer() {
  console.log('🔍 Testing container initialization...');
  
  try {
    const system = await initializeNexusSystem();
    console.log('✅ System initialized successfully');
    
    // Test container methods
    console.log('📦 Testing container.resolve...');
    
    try {
      const eventBus = system.container.resolve('eventBus');
      console.log('✅ EventBus resolved:', typeof eventBus);
    } catch (err) {
      console.error('❌ EventBus resolution failed:', err.message);
    }
    
    try {
      const agentFactory = system.container.resolve('agentFactory');
      console.log('✅ AgentFactory resolved:', typeof agentFactory);
    } catch (err) {
      console.error('❌ AgentFactory resolution failed:', err.message);
    }
    
    try {
      const aiServiceManager = system.container.resolve('aiServiceManager');
      console.log('✅ AIServiceManager resolved:', typeof aiServiceManager);
    } catch (err) {
      console.error('❌ AIServiceManager resolution failed:', err.message);
    }
    
    console.log('🎯 Container type:', typeof system.container);
    console.log('🎯 Container resolve type:', typeof system.container.resolve);
    console.log('🎯 Container methods:', Object.getOwnPropertyNames(system.container));
    
  } catch (error) {
    console.error('❌ System initialization failed:', error);
    console.error('Stack trace:', error.stack);
  }
}

// Run the test
testContainer();