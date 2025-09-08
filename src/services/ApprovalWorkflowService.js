/**
 * NEXUS Approval Workflow Service - Role-Based Gate Approval Engine
 * 
 * Features:
 * - Role-based approval workflows
 * - Digital signature validation
 * - Audit trail management
 * - Stakeholder notification system
 * - Gate progression control
 */

class ApprovalWorkflowService {
  constructor() {
    this.workflows = new Map();
    this.auditTrail = new Map();
    this.notifications = [];
    this.digitalSignatures = new Map();
  }

  /**
   * Initialize approval workflow for a gate
   */
  initializeWorkflow(gateId, challengeId, requiredApprovals = ['reviewer']) {
    const workflow = {
      id: `workflow_${gateId}_${Date.now()}`,
      gateId,
      challengeId,
      status: 'pending',
      requiredApprovals,
      approvals: [],
      rejections: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    this.workflows.set(gateId, workflow);
    this.initializeAuditTrail(gateId);
    
    console.log('🚀 Approval workflow initialized:', workflow);
    return workflow;
  }

  /**
   * Initialize audit trail for gate
   */
  initializeAuditTrail(gateId) {
    this.auditTrail.set(gateId, []);
  }

  /**
   * Submit gate for review
   */
  async submitForReview(gateId, submitter, stakeholders = []) {
    const workflow = this.workflows.get(gateId);
    if (!workflow) {
      throw new Error('Workflow not found for gate');
    }

    // Update workflow status
    workflow.status = 'under_review';
    workflow.submittedBy = submitter.username;
    workflow.submittedAt = new Date().toISOString();
    workflow.reviewers = stakeholders;

    // Add to audit trail
    this.addAuditEntry(gateId, {
      action: 'submitted_for_review',
      user: submitter.username,
      role: submitter.role,
      timestamp: new Date().toISOString(),
      details: `Gate submitted for review by ${submitter.username}`
    });

    // Send notifications to stakeholders
    await this.sendReviewNotifications(gateId, stakeholders);

    console.log('📋 Gate submitted for review:', gateId);
    return workflow;
  }

  /**
   * Approve gate with digital signature
   */
  async approveGate(gateId, approver, digitalSignature, comments = '') {
    const workflow = this.workflows.get(gateId);
    if (!workflow) {
      throw new Error('Workflow not found for gate');
    }

    // Validate digital signature
    if (!this.validateDigitalSignature(approver.username, digitalSignature)) {
      throw new Error('Invalid digital signature');
    }

    // Check if user can approve
    if (!this.canUserApprove(approver.role)) {
      throw new Error('User does not have approval permissions');
    }

    // Add approval
    const approval = {
      id: `approval_${Date.now()}`,
      approver: approver.username,
      role: approver.role,
      timestamp: new Date().toISOString(),
      digitalSignature,
      comments,
      criteriaValidation: arguments[4] || {} // ETVX criteria validation results
    };

    workflow.approvals.push(approval);
    workflow.updatedAt = new Date().toISOString();

    // Store digital signature
    this.storeDigitalSignature(gateId, approver.username, digitalSignature);

    // Add to audit trail
    this.addAuditEntry(gateId, {
      action: 'approved',
      user: approver.username,
      role: approver.role,
      timestamp: approval.timestamp,
      details: comments || 'Gate approved',
      digitalSignature: digitalSignature
    });

    // Check if all required approvals are met
    if (this.areAllApprovalsReceived(workflow)) {
      workflow.status = 'approved';
      await this.finalizeGateApproval(gateId);
    }

    console.log('✅ Gate approved by:', approver.username);
    return approval;
  }

  /**
   * Reject gate with feedback
   */
  async rejectGate(gateId, reviewer, reason, suggestions = []) {
    const workflow = this.workflows.get(gateId);
    if (!workflow) {
      throw new Error('Workflow not found for gate');
    }

    // Check if user can reject
    if (!this.canUserReject(reviewer.role)) {
      throw new Error('User does not have rejection permissions');
    }

    // Add rejection
    const rejection = {
      id: `rejection_${Date.now()}`,
      reviewer: reviewer.username,
      role: reviewer.role,
      timestamp: new Date().toISOString(),
      reason,
      suggestions,
      requiresResubmission: true
    };

    workflow.rejections.push(rejection);
    workflow.status = 'rejected';
    workflow.updatedAt = new Date().toISOString();

    // Add to audit trail
    this.addAuditEntry(gateId, {
      action: 'rejected',
      user: reviewer.username,
      role: reviewer.role,
      timestamp: rejection.timestamp,
      details: reason,
      suggestions: suggestions
    });

    // Notify gate owner of rejection
    await this.sendRejectionNotification(gateId, rejection);

    console.log('❌ Gate rejected by:', reviewer.username);
    return rejection;
  }

  /**
   * Request changes to gate
   */
  async requestChanges(gateId, reviewer, changes, priority = 'medium') {
    const workflow = this.workflows.get(gateId);
    if (!workflow) {
      throw new Error('Workflow not found for gate');
    }

    const changeRequest = {
      id: `changes_${Date.now()}`,
      reviewer: reviewer.username,
      role: reviewer.role,
      timestamp: new Date().toISOString(),
      changes,
      priority,
      status: 'open'
    };

    workflow.changeRequests = workflow.changeRequests || [];
    workflow.changeRequests.push(changeRequest);
    workflow.status = 'changes_requested';
    workflow.updatedAt = new Date().toISOString();

    // Add to audit trail
    this.addAuditEntry(gateId, {
      action: 'changes_requested',
      user: reviewer.username,
      role: reviewer.role,
      timestamp: changeRequest.timestamp,
      details: `Changes requested: ${changes.length} items`,
      priority: priority
    });

    console.log('🔄 Changes requested for gate:', gateId);
    return changeRequest;
  }

  /**
   * Validate digital signature
   */
  validateDigitalSignature(username, signature) {
    // Simple validation - in production, use cryptographic validation
    return signature === username && signature.length > 0;
  }

  /**
   * Check if user can approve gates
   */
  canUserApprove(role) {
    return ['reviewer', 'admin', 'stakeholder'].includes(role);
  }

  /**
   * Check if user can reject gates
   */
  canUserReject(role) {
    return ['reviewer', 'admin'].includes(role);
  }

  /**
   * Check if all required approvals are received
   */
  areAllApprovalsReceived(workflow) {
    const requiredRoles = workflow.requiredApprovals;
    const approvedRoles = workflow.approvals.map(a => a.role);
    
    return requiredRoles.every(role => approvedRoles.includes(role));
  }

  /**
   * Finalize gate approval and enable progression
   */
  async finalizeGateApproval(gateId) {
    const workflow = this.workflows.get(gateId);
    
    // Add final audit entry
    this.addAuditEntry(gateId, {
      action: 'gate_approved_final',
      user: 'system',
      role: 'system',
      timestamp: new Date().toISOString(),
      details: 'All required approvals received. Gate progression enabled.'
    });

    // Send final approval notifications
    await this.sendFinalApprovalNotification(gateId);

    console.log('🎉 Gate fully approved and finalized:', gateId);
    return workflow;
  }

  /**
   * Add entry to audit trail
   */
  addAuditEntry(gateId, entry) {
    const trail = this.auditTrail.get(gateId) || [];
    trail.push({
      id: `audit_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      ...entry
    });
    this.auditTrail.set(gateId, trail);
  }

  /**
   * Get complete audit trail for gate
   */
  getAuditTrail(gateId) {
    return this.auditTrail.get(gateId) || [];
  }

  /**
   * Store digital signature securely
   */
  storeDigitalSignature(gateId, username, signature) {
    const key = `${gateId}_${username}`;
    this.digitalSignatures.set(key, {
      signature,
      timestamp: new Date().toISOString(),
      verified: true
    });
  }

  /**
   * Get workflow status
   */
  getWorkflowStatus(gateId) {
    const workflow = this.workflows.get(gateId);
    if (!workflow) return null;

    return {
      status: workflow.status,
      approvals: workflow.approvals.length,
      requiredApprovals: workflow.requiredApprovals.length,
      rejections: workflow.rejections.length,
      changeRequests: workflow.changeRequests?.length || 0,
      lastUpdated: workflow.updatedAt
    };
  }

  /**
   * Send review notifications to stakeholders
   */
  async sendReviewNotifications(gateId, stakeholders) {
    const notifications = stakeholders.map(stakeholder => ({
      id: `notification_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: 'review_request',
      recipient: stakeholder.username,
      gateId,
      message: `Gate ${gateId} is ready for your review`,
      timestamp: new Date().toISOString(),
      status: 'sent'
    }));

    this.notifications.push(...notifications);
    console.log('📧 Review notifications sent:', notifications.length);
    return notifications;
  }

  /**
   * Send rejection notification
   */
  async sendRejectionNotification(gateId, rejection) {
    const notification = {
      id: `notification_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: 'gate_rejected',
      gateId,
      message: `Gate ${gateId} was rejected: ${rejection.reason}`,
      timestamp: new Date().toISOString(),
      status: 'sent',
      details: rejection
    };

    this.notifications.push(notification);
    console.log('📧 Rejection notification sent');
    return notification;
  }

  /**
   * Send final approval notification
   */
  async sendFinalApprovalNotification(gateId) {
    const notification = {
      id: `notification_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: 'gate_approved',
      gateId,
      message: `Gate ${gateId} has been fully approved and is ready for progression`,
      timestamp: new Date().toISOString(),
      status: 'sent'
    };

    this.notifications.push(notification);
    console.log('📧 Final approval notification sent');
    return notification;
  }

  /**
   * Get notifications for user
   */
  getNotifications(username) {
    return this.notifications.filter(n => n.recipient === username);
  }

  /**
   * Get workflow statistics
   */
  getWorkflowStats() {
    const workflows = Array.from(this.workflows.values());
    
    return {
      total: workflows.length,
      pending: workflows.filter(w => w.status === 'pending').length,
      underReview: workflows.filter(w => w.status === 'under_review').length,
      approved: workflows.filter(w => w.status === 'approved').length,
      rejected: workflows.filter(w => w.status === 'rejected').length,
      changesRequested: workflows.filter(w => w.status === 'changes_requested').length,
      totalApprovals: workflows.reduce((sum, w) => sum + w.approvals.length, 0),
      totalRejections: workflows.reduce((sum, w) => sum + w.rejections.length, 0)
    };
  }

  /**
   * Reset workflow (for testing/development)
   */
  resetWorkflow(gateId) {
    this.workflows.delete(gateId);
    this.auditTrail.delete(gateId);
    console.log('🔄 Workflow reset for gate:', gateId);
  }

  /**
   * Export audit trail for compliance
   */
  exportAuditTrail(gateId, format = 'json') {
    const trail = this.getAuditTrail(gateId);
    const workflow = this.workflows.get(gateId);
    
    const export_data = {
      gateId,
      workflow,
      auditTrail: trail,
      exportedAt: new Date().toISOString(),
      exportedBy: 'system'
    };

    if (format === 'json') {
      return JSON.stringify(export_data, null, 2);
    }
    
    return export_data;
  }
}

export default new ApprovalWorkflowService();
