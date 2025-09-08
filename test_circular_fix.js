// Test for circular dependency fix
import { initializeNexusSystem } from './src/core/NexusAgentSystem.js';

async function testCircularFix() {
  try {
    console.log('🧪 Testing circular dependency fix...');
    
    const system = await initializeNexusSystem();
    
    console.log('✅ NEXUS system initialized without circular dependency errors');
    console.log('🔧 Checking agentFactory availability...');
    
    const agentFactory = await system.container.resolve('agentFactory');
    console.log('✅ AgentFactory resolved successfully');
    
    console.log('🎉 Circular dependency issue is FIXED!');
    
  } catch (error) {
    if (error.message.includes('Circular dependency')) {
      console.error('❌ Circular dependency still exists:', error.message);
    } else {
      console.error('❌ Other error:', error.message);
    }
  }
}

testCircularFix();