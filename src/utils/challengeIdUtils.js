/**
 * Challenge ID Utilities - Standardized cid_* format for all challenges
 * Ensures consistent challenge identification across the platform
 */

/**
 * Generate a standardized challenge ID in cid_* format
 * @param {string} type - Optional type suffix (e.g., 'ai_generated', 'user_created')
 * @returns {string} Challenge ID in format: cid_<timestamp>_<type>_<random>
 */
export function generateChallengeId(type = 'standard') {
  const timestamp = Date.now();
  const randomSuffix = Math.random().toString(36).substr(2, 5);
  
  if (type === 'standard') {
    return `cid_${timestamp}_${randomSuffix}`;
  }
  
  return `cid_${timestamp}_${type}_${randomSuffix}`;
}

/**
 * Validate if a string is a valid cid format
 * @param {string} id - The ID to validate
 * @returns {boolean} True if valid cid format
 */
export function isValidChallengeId(id) {
  if (!id || typeof id !== 'string') return false;
  
  // Basic cid format: cid_<number>_<suffix>
  return /^cid_\d+_.+/.test(id);
}

/**
 * Extract metadata from a challenge ID
 * @param {string} challengeId - The challenge ID
 * @returns {object} Metadata extracted from the ID
 */
export function parseChallengeId(challengeId) {
  if (!isValidChallengeId(challengeId)) {
    return {
      isValid: false,
      timestamp: null,
      type: null,
      suffix: null
    };
  }
  
  const parts = challengeId.split('_');
  const timestamp = parseInt(parts[1]);
  const type = parts.length > 3 ? parts[2] : 'standard';
  const suffix = parts[parts.length - 1];
  
  return {
    isValid: true,
    timestamp,
    createdAt: new Date(timestamp).toISOString(),
    type,
    suffix,
    parts
  };
}

/**
 * Convert legacy challenge IDs to cid format
 * @param {string} legacyId - Legacy challenge ID
 * @returns {string} New cid format ID
 */
export function migrateLegacyId(legacyId) {
  if (isValidChallengeId(legacyId)) {
    return legacyId; // Already in correct format
  }
  
  // Handle various legacy formats
  if (legacyId.startsWith('challenge_')) {
    const parts = legacyId.split('_');
    if (parts.length >= 3) {
      return `cid_${parts[1]}_migrated_${parts[2]}`;
    }
  }
  
  if (legacyId.startsWith('fallback-')) {
    const timestamp = Date.now();
    const suffix = legacyId.split('-')[1] || Math.random().toString(36).substr(2, 5);
    return `cid_${timestamp}_migrated_fallback_${suffix}`;
  }
  
  // Generic migration for unknown formats
  const timestamp = Date.now();
  const cleanId = legacyId.replace(/[^a-zA-Z0-9]/g, '_');
  return `cid_${timestamp}_migrated_${cleanId}`;
}

/**
 * Generate project-specific challenge ID with user info
 * @param {string} projectName - Name of the project
 * @param {string} username - Username of creator
 * @returns {string} Challenge ID with project context
 */
export function generateProjectChallengeId(projectName, username) {
  const timestamp = Date.now();
  const cleanProject = projectName.toLowerCase().replace(/[^a-z0-9]/g, '_');
  const cleanUsername = username.toLowerCase().replace(/[^a-z0-9]/g, '_');
  const randomSuffix = Math.random().toString(36).substr(2, 3);
  
  return `cid_${timestamp}_${cleanProject}_${cleanUsername}_${randomSuffix}`;
}

/**
 * Get the expected file structure path for a challenge
 * @param {string} challengeId - The challenge ID
 * @param {string} username - Username for path structure
 * @returns {string} Expected base path for challenge files
 */
export function getChallengeBasePath(challengeId, username = 'user') {
  if (!isValidChallengeId(challengeId)) {
    throw new Error(`Invalid challenge ID format: ${challengeId}`);
  }
  
  return `/${challengeId}/${username}`;
}

/**
 * Get the expected data file path for a challenge
 * @param {string} challengeId - The challenge ID
 * @param {string} username - Username for path structure
 * @param {string} filename - The filename (e.g., 'project.json', 'meta_gates.json')
 * @returns {string} Full path to the data file
 */
export function getChallengeDataPath(challengeId, username = 'user', filename = 'project.json') {
  const basePath = getChallengeBasePath(challengeId, username);
  return `${basePath}/data/${filename}`;
}

/**
 * Get the expected docs path for a challenge
 * @param {string} challengeId - The challenge ID
 * @param {string} username - Username for path structure
 * @param {string} filename - Optional specific document filename
 * @returns {string} Path to the docs directory or specific file
 */
export function getChallengeDocsPath(challengeId, username = 'user', filename = '') {
  const basePath = getChallengeBasePath(challengeId, username);
  const docsPath = `${basePath}/docs`;
  return filename ? `${docsPath}/${filename}` : docsPath;
}

/**
 * Standardized localStorage key generation for challenges
 * @param {string} challengeId - The challenge ID
 * @param {string} dataType - Type of data (e.g., 'progress', 'settings', 'cache')
 * @returns {string} Standardized localStorage key
 */
export function getChallengeStorageKey(challengeId, dataType = 'data') {
  if (!isValidChallengeId(challengeId)) {
    throw new Error(`Invalid challenge ID format: ${challengeId}`);
  }
  
  return `nexus_challenge_${dataType}_${challengeId}`;
}

/**
 * Migrate all legacy localStorage keys to new format
 * @returns {number} Number of keys migrated
 */
export function migrateLocalStorageKeys() {
  let migrated = 0;
  const keys = Object.keys(localStorage);
  
  keys.forEach(key => {
    // Migrate old challenge progress keys
    if (key.startsWith('nexus_challenge_progress_challenge_')) {
      const legacyId = key.replace('nexus_challenge_progress_', '');
      const newId = migrateLegacyId(legacyId);
      const data = localStorage.getItem(key);
      const newKey = getChallengeStorageKey(newId, 'progress');
      
      localStorage.setItem(newKey, data);
      localStorage.removeItem(key);
      migrated++;
    }
    
    // Migrate old deliverable keys
    if (key.startsWith('nexus_deliverable_') && !key.includes('cid_')) {
      const data = localStorage.getItem(key);
      try {
        const parsed = JSON.parse(data);
        if (parsed.challenge) {
          const newChallengeId = migrateLegacyId(parsed.challenge);
          parsed.challenge = newChallengeId;
          localStorage.setItem(key, JSON.stringify(parsed));
          migrated++;
        }
      } catch (error) {
        console.warn('Failed to migrate deliverable key:', key);
      }
    }
  });
  
  return migrated;
}

export default {
  generateChallengeId,
  isValidChallengeId,
  parseChallengeId,
  migrateLegacyId,
  generateProjectChallengeId,
  getChallengeBasePath,
  getChallengeDataPath,
  getChallengeDocsPath,
  getChallengeStorageKey,
  migrateLocalStorageKeys
};