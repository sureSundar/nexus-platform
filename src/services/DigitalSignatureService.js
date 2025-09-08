/**
 * Simple Digital Signature Service - Basic Username Validation
 * Lightweight signature system for gate approvals without heavy crypto
 */

class DigitalSignatureService {
  constructor() {
    this.signatures = new Map();
  }

  /**
   * Simple signature verification - just username matching
   */
  validateSignature(username, signature) {
    return signature === username && signature.length > 0;
  }

  /**
   * Store a simple signature record
   */
  storeSignature(gateId, username, action = 'approved') {
    const signatureKey = `${gateId}_${username}`;
    const signatureRecord = {
      gateId,
      username,
      action,
      timestamp: new Date().toISOString(),
      verified: true
    };
    
    this.signatures.set(signatureKey, signatureRecord);
    return signatureRecord;
  }

  /**
   * Get signature statistics
   */
  async getSignatureStatistics() {
    const signatures = Array.from(this.signatures.values());
    return {
      total: signatures.length,
      valid: signatures.filter(s => s.verified).length,
      invalid: signatures.filter(s => !s.verified).length,
      pending: 0
    };
  }

  /**
   * Get signatures for a gate
   */
  getGateSignatures(gateId) {
    return Array.from(this.signatures.values())
      .filter(sig => sig.gateId === gateId)
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }

}

export default new DigitalSignatureService();
