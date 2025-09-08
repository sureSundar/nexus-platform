/**
 * Claude Code API Setup Utilities
 * Helps users configure Claude Code subscription access
 */

/**
 * Store Claude Code session configuration
 * @param {Object} sessionConfig - Session configuration
 * @param {string} sessionConfig.sessionKey - Claude Code session key
 * @param {string} sessionConfig.organizationId - Organization ID (optional)
 * @param {string} sessionConfig.userId - User ID (optional)
 */
export function storeClaudeCodeSession(sessionConfig) {
  try {
    const config = {
      sessionKey: sessionConfig.sessionKey,
      organizationId: sessionConfig.organizationId || null,
      userId: sessionConfig.userId || null,
      timestamp: Date.now(),
      expiresAt: sessionConfig.expiresAt || (Date.now() + (7 * 24 * 60 * 60 * 1000)) // Default 7 days
    };

    // Store in localStorage for persistence
    localStorage.setItem('claude_code_session', JSON.stringify(config));
    
    // Also store in sessionStorage as backup
    sessionStorage.setItem('claude_code_session', JSON.stringify(config));
    
    console.log('✅ Claude Code session stored successfully');
    return true;
  } catch (error) {
    console.error('❌ Error storing Claude Code session:', error);
    return false;
  }
}

/**
 * Retrieve Claude Code session configuration
 * @returns {Object|null} Session configuration or null if not found
 */
export function getClaudeCodeSession() {
  try {
    // Try localStorage first
    const stored = localStorage.getItem('claude_code_session') || 
                   sessionStorage.getItem('claude_code_session');
    
    if (!stored) return null;
    
    const config = JSON.parse(stored);
    
    // Check if session is expired
    if (config.expiresAt && Date.now() > config.expiresAt) {
      console.warn('⚠️ Claude Code session expired');
      clearClaudeCodeSession();
      return null;
    }
    
    return config;
  } catch (error) {
    console.error('❌ Error retrieving Claude Code session:', error);
    return null;
  }
}

/**
 * Clear Claude Code session configuration
 */
export function clearClaudeCodeSession() {
  try {
    localStorage.removeItem('claude_code_session');
    sessionStorage.removeItem('claude_code_session');
    console.log('🗑️ Claude Code session cleared');
  } catch (error) {
    console.error('❌ Error clearing Claude Code session:', error);
  }
}

/**
 * Check if Claude Code session is valid and active
 * @returns {boolean} True if session is valid
 */
export function isClaudeCodeSessionValid() {
  const session = getClaudeCodeSession();
  return !!(session && session.sessionKey);
}

/**
 * Get setup instructions for Claude Code API
 * @returns {string} Setup instructions
 */
export function getSetupInstructions() {
  return `
# Claude Code API Setup Instructions

## Method 1: Environment Variables (Recommended for development)
Add to your .env file:
\`\`\`
REACT_APP_CLAUDE_CODE_SESSION_ID=your_session_id_here
REACT_APP_CLAUDE_CODE_ORG_ID=your_org_id_here
\`\`\`

## Method 2: Runtime Configuration (Recommended for production)
Use the browser console to set your session:
\`\`\`javascript
// Import the utility
import { storeClaudeCodeSession } from './src/utils/claudeCodeSetup.js';

// Store your session
storeClaudeCodeSession({
  sessionKey: 'your_claude_code_session_key',
  organizationId: 'your_org_id', // optional
  userId: 'your_user_id' // optional
});
\`\`\`

## How to get your Claude Code session:
1. Log in to Claude Code in your browser
2. Open Developer Tools (F12)
3. Go to Application/Storage → Local Storage or Session Storage
4. Look for Claude-related session data
5. Extract the session key and organization ID

## Security Note:
- Never commit session keys to version control
- Use environment variables for development
- Consider implementing secure session management for production

## Testing your setup:
The system will automatically attempt to use Claude Code API when available.
Check the browser console for connection status:
- ✅ "Claude Code strategy initialized with subscription access"
- 🧪 "Testing Claude Code API connection"
`;
}

/**
 * Initialize Claude Code setup UI helper
 * Creates a temporary setup interface for easy configuration
 */
export function createSetupUI() {
  // Only create UI in development
  if (process.env.NODE_ENV !== 'development') {
    console.log('Claude Code setup UI only available in development mode');
    return;
  }

  // Check if UI already exists
  if (document.getElementById('claude-code-setup')) {
    console.log('Claude Code setup UI already exists');
    return;
  }

  const setupDiv = document.createElement('div');
  setupDiv.id = 'claude-code-setup';
  setupDiv.style.cssText = `
    position: fixed;
    top: 10px;
    right: 10px;
    background: #f0f0f0;
    border: 1px solid #ccc;
    padding: 15px;
    border-radius: 8px;
    font-family: monospace;
    font-size: 12px;
    max-width: 300px;
    z-index: 10000;
    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  `;

  setupDiv.innerHTML = `
    <h4 style="margin: 0 0 10px 0;">Claude Code Setup</h4>
    <div style="margin-bottom: 10px;">
      <label>Session Key:</label><br>
      <input id="claude-session-key" type="password" style="width: 100%; margin-top: 2px;">
    </div>
    <div style="margin-bottom: 10px;">
      <label>Organization ID (optional):</label><br>
      <input id="claude-org-id" type="text" style="width: 100%; margin-top: 2px;">
    </div>
    <div style="display: flex; gap: 5px; margin-bottom: 10px;">
      <button id="save-claude-session" style="flex: 1; padding: 5px;">Save</button>
      <button id="clear-claude-session" style="flex: 1; padding: 5px;">Clear</button>
    </div>
    <div style="font-size: 10px; color: #666;">
      Current Status: <span id="claude-status">Not configured</span>
    </div>
    <button id="close-setup" style="position: absolute; top: 5px; right: 5px; border: none; background: none; cursor: pointer;">×</button>
  `;

  // Update status
  const statusElement = setupDiv.querySelector('#claude-status');
  if (isClaudeCodeSessionValid()) {
    statusElement.textContent = 'Configured ✅';
    statusElement.style.color = 'green';
  } else {
    statusElement.textContent = 'Not configured ❌';
    statusElement.style.color = 'red';
  }

  // Add event listeners
  setupDiv.querySelector('#save-claude-session').addEventListener('click', () => {
    const sessionKey = setupDiv.querySelector('#claude-session-key').value;
    const orgId = setupDiv.querySelector('#claude-org-id').value;

    if (!sessionKey) {
      alert('Please enter a session key');
      return;
    }

    const success = storeClaudeCodeSession({
      sessionKey,
      organizationId: orgId || null
    });

    if (success) {
      alert('Claude Code session saved! The page will reload to apply changes.');
      window.location.reload();
    } else {
      alert('Failed to save session. Check console for details.');
    }
  });

  setupDiv.querySelector('#clear-claude-session').addEventListener('click', () => {
    clearClaudeCodeSession();
    alert('Claude Code session cleared! The page will reload to apply changes.');
    window.location.reload();
  });

  setupDiv.querySelector('#close-setup').addEventListener('click', () => {
    document.body.removeChild(setupDiv);
  });

  document.body.appendChild(setupDiv);
  console.log('🔧 Claude Code setup UI created. Configure your session in the top-right panel.');
}

// Automatically show setup instructions in console during development
if (process.env.NODE_ENV === 'development') {
  console.log(getSetupInstructions());
  
  // Offer to create setup UI
  console.log('💡 Run createSetupUI() to show a setup interface, or use storeClaudeCodeSession() to configure programmatically.');
  
  // Make functions available globally for easy console access
  window.claudeCodeSetup = {
    storeClaudeCodeSession,
    getClaudeCodeSession,
    clearClaudeCodeSession,
    isClaudeCodeSessionValid,
    createSetupUI,
    getSetupInstructions
  };
}