/**
 * Universal Challenge Quadruplet System Model
 * Implements CR-001: Universal Challenge Quadruplet System
 * Handles XSD→XML→XSL→React transformation pipeline
 */

export const ChallengeQuadrupletSchema = {
  // Core quadruplet components
  quadruplet: {
    xsd: {
      schema: { type: 'string', required: true }, // XSD schema content
      version: { type: 'string', required: true },
      universalCompliant: { type: 'boolean', default: true },
      domainExtensions: { type: 'array', items: 'object' }
    },
    xml: {
      instance: { type: 'string', required: true }, // XML challenge instance
      validatedAgainstXSD: { type: 'boolean', required: true },
      completeness: { type: 'number', min: 0, max: 100 }, // % complete
      lifecyclePhase: { type: 'string', enum: ['5.1', '5.2', '5.3', '5.4', '5.5', '5.6', '5.7', '5.8', '5.9', '5.10', '5.11', '5.12'] }
    },
    xsl: {
      transformations: { type: 'array', items: 'object' }, // XSL rules
      reactComponentMap: { type: 'object' }, // Component generation mapping
      jsonCompatibilityLayer: { type: 'object' }, // Fallback JSON config
      customizations: { type: 'object' } // Domain-specific UI customizations
    },
    react: {
      generatedComponents: { type: 'array', items: 'object' }, // Cached React components
      lastGenerated: { type: 'string', format: 'date-time' },
      generationMetrics: { type: 'object' }
    }
  },

  // Challenge metadata
  challenge: {
    id: { type: 'string', required: true },
    name: { type: 'string', required: true, maxLength: 200 },
    description: { type: 'string', maxLength: 2000 },
    domain: { type: 'string', required: true }, // healthcare, education, technology, etc.
    subdomain: { type: 'string' },
    type: { type: 'string', enum: ['idea', 'problem', 'solution', 'research', 'implementation'] },
    scope: { type: 'string', enum: ['individual', 'team', 'organization', 'community'] },
    
    // ETVX Gates (CR-001-002)
    gates: { type: 'array', items: 'object', required: true },
    deliverables: { type: 'array', items: 'object' },
    milestones: { type: 'array', items: 'object' },
    
    // Stakeholders and RBAC (CR-001-007)
    stakeholders: { type: 'array', items: 'object' },
    permissions: { type: 'object' },
    visibility: { type: 'string', enum: ['draft', 'review', 'published', 'archived'], default: 'draft' },
    
    // Timeline and dependencies
    timeline: {
      startDate: { type: 'string', format: 'date' },
      endDate: { type: 'string', format: 'date' },
      duration: { type: 'number' }, // days
      dependencies: { type: 'array', items: 'string' }
    },
    
    // Quality and metrics
    qualityMetrics: { type: 'object' },
    resourceRequirements: { type: 'object' },
    tags: { type: 'array', items: 'string' }
  },

  // System metadata
  metadata: {
    createdBy: { type: 'string', required: true },
    createdAt: { type: 'string', format: 'date-time', required: true },
    updatedBy: { type: 'string' },
    updatedAt: { type: 'string', format: 'date-time' },
    version: { type: 'number', default: 1 },
    
    // Lifecycle tracking (CR-001-005)
    lifecycle: {
      currentPhase: { type: 'string', enum: ['5.1', '5.2', '5.3', '5.4', '5.5', '5.6', '5.7', '5.8', '5.9', '5.10', '5.11', '5.12'] },
      phaseHistory: { type: 'array', items: 'object' },
      nextPhase: { type: 'string' },
      completionPercentage: { type: 'number', min: 0, max: 100 }
    },
    
    // Transformation tracking
    transformations: {
      lastXMLValidation: { type: 'string', format: 'date-time' },
      lastXSLTransform: { type: 'string', format: 'date-time' },
      lastReactGeneration: { type: 'string', format: 'date-time' },
      errors: { type: 'array', items: 'object' }
    }
  }
};

// Universal XSD Schema Template (CR-001-001)
export const universalXSDTemplate = `<?xml version="1.0" encoding="UTF-8"?>
<xs:schema xmlns:xs="http://www.w3.org/2001/XMLSchema"
           targetNamespace="http://nexus-platform.org/universal-challenge"
           xmlns:nexus="http://nexus-platform.org/universal-challenge"
           elementFormDefault="qualified">

  <!-- Universal Challenge Root Element -->
  <xs:element name="challenge" type="nexus:ChallengeType"/>
  
  <!-- Core Challenge Type -->
  <xs:complexType name="ChallengeType">
    <xs:sequence>
      <xs:element name="metadata" type="nexus:MetadataType"/>
      <xs:element name="domain" type="nexus:DomainType"/>
      <xs:element name="gates" type="nexus:GatesType"/>
      <xs:element name="deliverables" type="nexus:DeliverablesType" minOccurs="0"/>
      <xs:element name="stakeholders" type="nexus:StakeholdersType" minOccurs="0"/>
      <xs:element name="timeline" type="nexus:TimelineType" minOccurs="0"/>
      <xs:element name="resources" type="nexus:ResourcesType" minOccurs="0"/>
      <xs:element name="customizations" type="nexus:CustomizationsType" minOccurs="0"/>
    </xs:sequence>
    <xs:attribute name="id" type="xs:string" use="required"/>
    <xs:attribute name="version" type="xs:string" default="1.0"/>
  </xs:complexType>

  <!-- Domain Type - Universal for any domain -->
  <xs:complexType name="DomainType">
    <xs:sequence>
      <xs:element name="primary" type="nexus:DomainEnum"/>
      <xs:element name="secondary" type="xs:string" minOccurs="0" maxOccurs="unbounded"/>
      <xs:element name="tags" type="xs:string" minOccurs="0" maxOccurs="unbounded"/>
      <xs:element name="extensions" type="nexus:ExtensionsType" minOccurs="0"/>
    </xs:sequence>
  </xs:complexType>

  <!-- Domain Enumeration - Extensible -->
  <xs:simpleType name="DomainEnum">
    <xs:restriction base="xs:string">
      <xs:enumeration value="technology"/>
      <xs:enumeration value="healthcare"/>
      <xs:enumeration value="education"/>
      <xs:enumeration value="business"/>
      <xs:enumeration value="science"/>
      <xs:enumeration value="social"/>
      <xs:enumeration value="environmental"/>
      <xs:enumeration value="creative"/>
      <xs:enumeration value="research"/>
      <xs:enumeration value="other"/>
    </xs:restriction>
  </xs:simpleType>

  <!-- ETVX Gates Type -->
  <xs:complexType name="GatesType">
    <xs:sequence>
      <xs:element name="gate" type="nexus:GateType" maxOccurs="unbounded"/>
    </xs:sequence>
  </xs:complexType>

  <!-- Individual Gate Type with ETVX -->
  <xs:complexType name="GateType">
    <xs:sequence>
      <xs:element name="entry" type="nexus:CriteriaType"/>
      <xs:element name="tasks" type="nexus:TasksType"/>
      <xs:element name="verification" type="nexus:CriteriaType"/>
      <xs:element name="exit" type="nexus:CriteriaType"/>
      <xs:element name="approvals" type="nexus:ApprovalsType" minOccurs="0"/>
    </xs:sequence>
    <xs:attribute name="id" type="xs:string" use="required"/>
    <xs:attribute name="name" type="xs:string" use="required"/>
    <xs:attribute name="phase" type="nexus:LifecyclePhaseEnum" use="required"/>
    <xs:attribute name="status" type="nexus:GateStatusEnum" default="pending"/>
  </xs:complexType>

  <!-- Lifecycle Phase Enumeration (5.1 - 5.12) -->
  <xs:simpleType name="LifecyclePhaseEnum">
    <xs:restriction base="xs:string">
      <xs:enumeration value="5.1"/>
      <xs:enumeration value="5.2"/>
      <xs:enumeration value="5.3"/>
      <xs:enumeration value="5.4"/>
      <xs:enumeration value="5.5"/>
      <xs:enumeration value="5.6"/>
      <xs:enumeration value="5.7"/>
      <xs:enumeration value="5.8"/>
      <xs:enumeration value="5.9"/>
      <xs:enumeration value="5.10"/>
      <xs:enumeration value="5.11"/>
      <xs:enumeration value="5.12"/>
    </xs:restriction>
  </xs:simpleType>

  <!-- Gate Status Enumeration -->
  <xs:simpleType name="GateStatusEnum">
    <xs:restriction base="xs:string">
      <xs:enumeration value="pending"/>
      <xs:enumeration value="in_progress"/>
      <xs:enumeration value="under_review"/>
      <xs:enumeration value="approved"/>
      <xs:enumeration value="rejected"/>
      <xs:enumeration value="completed"/>
    </xs:restriction>
  </xs:simpleType>

  <!-- Additional Types -->
  <xs:complexType name="MetadataType">
    <xs:sequence>
      <xs:element name="title" type="xs:string"/>
      <xs:element name="description" type="xs:string"/>
      <xs:element name="created" type="xs:dateTime"/>
      <xs:element name="creator" type="xs:string"/>
      <xs:element name="version" type="xs:string" default="1.0"/>
    </xs:sequence>
  </xs:complexType>

  <xs:complexType name="CriteriaType">
    <xs:sequence>
      <xs:element name="criterion" type="xs:string" maxOccurs="unbounded"/>
    </xs:sequence>
  </xs:complexType>

  <xs:complexType name="TasksType">
    <xs:sequence>
      <xs:element name="task" type="nexus:TaskType" maxOccurs="unbounded"/>
    </xs:sequence>
  </xs:complexType>

  <xs:complexType name="TaskType">
    <xs:sequence>
      <xs:element name="name" type="xs:string"/>
      <xs:element name="description" type="xs:string"/>
      <xs:element name="duration" type="xs:duration" minOccurs="0"/>
      <xs:element name="dependencies" type="xs:string" minOccurs="0" maxOccurs="unbounded"/>
    </xs:sequence>
    <xs:attribute name="id" type="xs:string" use="required"/>
  </xs:complexType>

  <xs:complexType name="ApprovalsType">
    <xs:sequence>
      <xs:element name="approval" type="nexus:ApprovalType" maxOccurs="unbounded"/>
    </xs:sequence>
  </xs:complexType>

  <xs:complexType name="ApprovalType">
    <xs:sequence>
      <xs:element name="approver" type="xs:string"/>
      <xs:element name="role" type="xs:string"/>
      <xs:element name="status" type="nexus:ApprovalStatusEnum"/>
      <xs:element name="timestamp" type="xs:dateTime" minOccurs="0"/>
      <xs:element name="comments" type="xs:string" minOccurs="0"/>
    </xs:sequence>
  </xs:complexType>

  <xs:simpleType name="ApprovalStatusEnum">
    <xs:restriction base="xs:string">
      <xs:enumeration value="pending"/>
      <xs:enumeration value="approved"/>
      <xs:enumeration value="rejected"/>
      <xs:enumeration value="conditional"/>
    </xs:restriction>
  </xs:simpleType>

  <!-- Extensible types for domain-specific customizations -->
  <xs:complexType name="DeliverablesType">
    <xs:sequence>
      <xs:any processContents="lax" minOccurs="0" maxOccurs="unbounded"/>
    </xs:sequence>
  </xs:complexType>

  <xs:complexType name="StakeholdersType">
    <xs:sequence>
      <xs:any processContents="lax" minOccurs="0" maxOccurs="unbounded"/>
    </xs:sequence>
  </xs:complexType>

  <xs:complexType name="TimelineType">
    <xs:sequence>
      <xs:any processContents="lax" minOccurs="0" maxOccurs="unbounded"/>
    </xs:sequence>
  </xs:complexType>

  <xs:complexType name="ResourcesType">
    <xs:sequence>
      <xs:any processContents="lax" minOccurs="0" maxOccurs="unbounded"/>
    </xs:sequence>
  </xs:complexType>

  <xs:complexType name="CustomizationsType">
    <xs:sequence>
      <xs:any processContents="lax" minOccurs="0" maxOccurs="unbounded"/>
    </xs:sequence>
  </xs:complexType>

  <xs:complexType name="ExtensionsType">
    <xs:sequence>
      <xs:any processContents="lax" minOccurs="0" maxOccurs="unbounded"/>
    </xs:sequence>
  </xs:complexType>

</xs:schema>`;

export class ChallengeQuadruplet {
  constructor(data = {}) {
    this.data = this.initializeQuadruplet(data);
  }

  initializeQuadruplet(data) {
    return {
      quadruplet: {
        xsd: {
          schema: data.quadruplet?.xsd?.schema || universalXSDTemplate,
          version: data.quadruplet?.xsd?.version || '1.0',
          universalCompliant: true,
          domainExtensions: data.quadruplet?.xsd?.domainExtensions || []
        },
        xml: {
          instance: data.quadruplet?.xml?.instance || '',
          validatedAgainstXSD: false,
          completeness: 0,
          lifecyclePhase: '5.1'
        },
        xsl: {
          transformations: data.quadruplet?.xsl?.transformations || [],
          reactComponentMap: data.quadruplet?.xsl?.reactComponentMap || {},
          jsonCompatibilityLayer: data.quadruplet?.xsl?.jsonCompatibilityLayer || {},
          customizations: data.quadruplet?.xsl?.customizations || {}
        },
        react: {
          generatedComponents: [],
          lastGenerated: null,
          generationMetrics: {}
        }
      },
      challenge: {
        id: data.challenge?.id || this.generateId(),
        name: data.challenge?.name || '',
        description: data.challenge?.description || '',
        domain: data.challenge?.domain || 'technology',
        subdomain: data.challenge?.subdomain || '',
        type: data.challenge?.type || 'problem',
        scope: data.challenge?.scope || 'individual',
        gates: data.challenge?.gates || [],
        deliverables: data.challenge?.deliverables || [],
        milestones: data.challenge?.milestones || [],
        stakeholders: data.challenge?.stakeholders || [],
        permissions: data.challenge?.permissions || {},
        visibility: data.challenge?.visibility || 'draft',
        timeline: data.challenge?.timeline || {},
        qualityMetrics: data.challenge?.qualityMetrics || {},
        resourceRequirements: data.challenge?.resourceRequirements || {},
        tags: data.challenge?.tags || []
      },
      metadata: {
        createdBy: data.metadata?.createdBy || 'system',
        createdAt: data.metadata?.createdAt || new Date().toISOString(),
        updatedBy: data.metadata?.updatedBy || null,
        updatedAt: data.metadata?.updatedAt || new Date().toISOString(),
        version: data.metadata?.version || 1,
        lifecycle: {
          currentPhase: '5.1',
          phaseHistory: [],
          nextPhase: '5.2',
          completionPercentage: 0
        },
        transformations: {
          lastXMLValidation: null,
          lastXSLTransform: null,
          lastReactGeneration: null,
          errors: []
        }
      }
    };
  }

  generateId() {
    // Use standardized challenge ID utilities
    return this.generateChallengeId();
  }

  generateChallengeId(type = 'standard') {
    // Generate standardized cid_* format for all challenges
    const timestamp = Date.now();
    const randomSuffix = Math.random().toString(36).substr(2, 5);
    
    if (type === 'standard') {
      return `cid_${timestamp}_${randomSuffix}`;
    }
    
    return `cid_${timestamp}_${type}_${randomSuffix}`;
  }

  // Create file structure for the challenge
  async createFileStructure(username = 'anonymous') {
    try {
      const response = await fetch('/api/challenges/create-structure', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          challengeId: this.data.challenge.id,
          username: username,
          projectData: {},
          xmlData: this.data.quadruplet.xml.instance || this.generateDefaultXML()
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      console.log('✅ Challenge file structure created:', result);
      
      // Update metadata to track file structure creation
      this.data.metadata.fileStructure = {
        created: true,
        createdAt: new Date().toISOString(),
        basePath: result.base_path,
        userPath: result.user_path,
        createdDirectories: result.created_directories
      };
      
      return result;
    } catch (error) {
      console.error('❌ Failed to create challenge file structure:', error);
      
      // Update metadata to track failure
      this.data.metadata.fileStructure = {
        created: false,
        error: error.message,
        attemptedAt: new Date().toISOString()
      };
      
      throw error;
    }
  }

  // Generate default XML if none exists
  generateDefaultXML() {
    return `<?xml version="1.0" encoding="UTF-8"?>
<challenge xmlns="http://nexus-platform.org/universal-challenge" 
           id="${this.data.challenge.id}" 
           version="1.0">
  <metadata>
    <title>${this.data.challenge.name}</title>
    <description>${this.data.challenge.description}</description>
    <created>${this.data.metadata.createdAt}</created>
    <creator>${this.data.metadata.createdBy}</creator>
    <version>1.0</version>
  </metadata>
  
  <domain>
    <primary>${this.data.challenge.domain}</primary>
    <tags>${this.data.challenge.tags.join(', ')}</tags>
  </domain>
  
  <gates>
    ${this.data.challenge.gates.map(gate => `
    <gate id="${gate.id || 'gate_' + Date.now()}" 
          name="${gate.name || 'Unnamed Gate'}" 
          phase="${gate.phase || '5.1'}" 
          status="pending">
      <entry>
        <criterion>${gate.entryCriteria || 'Entry criteria not defined'}</criterion>
      </entry>
      <tasks>
        <task id="task_${Date.now()}">
          <name>${gate.taskActivities || 'Task activities not defined'}</name>
          <description>${gate.taskActivities || 'Task activities not defined'}</description>
        </task>
      </tasks>
      <verification>
        <criterion>${gate.verificationCriteria || 'Verification criteria not defined'}</criterion>
      </verification>
      <exit>
        <criterion>${gate.exitCriteria || 'Exit criteria not defined'}</criterion>
      </exit>
    </gate>`).join('')}
  </gates>
</challenge>`;
  }

  // XSD Operations (CR-001-001)
  validateXSDCompliance() {
    // Implement XSD validation logic
    return {
      isValid: true,
      errors: [],
      universalCompliant: true
    };
  }

  addDomainExtension(extensionXSD) {
    this.data.quadruplet.xsd.domainExtensions.push({
      id: this.generateId(),
      content: extensionXSD,
      addedAt: new Date().toISOString()
    });
  }

  // XML Operations (CR-001-002)
  validateXMLInstance() {
    // Implement XML validation against XSD
    const validation = {
      isValid: false,
      errors: [],
      completeness: 0
    };

    // Update quadruplet
    this.data.quadruplet.xml.validatedAgainstXSD = validation.isValid;
    this.data.quadruplet.xml.completeness = validation.completeness;
    this.data.metadata.transformations.lastXMLValidation = new Date().toISOString();

    return validation;
  }

  updateLifecyclePhase(newPhase) {
    const oldPhase = this.data.metadata.lifecycle.currentPhase;
    this.data.metadata.lifecycle.phaseHistory.push({
      from: oldPhase,
      to: newPhase,
      timestamp: new Date().toISOString(),
      triggeredBy: 'system'
    });
    this.data.metadata.lifecycle.currentPhase = newPhase;
  }

  // XSL Operations (CR-001-003)
  generateReactComponents() {
    // Implement XSL to React transformation
    const components = [];
    
    this.data.quadruplet.react.generatedComponents = components;
    this.data.quadruplet.react.lastGenerated = new Date().toISOString();
    this.data.metadata.transformations.lastReactGeneration = new Date().toISOString();

    return components;
  }

  // RBAC Operations (CR-001-007, CR-001-008)
  checkPermission(userId, action) {
    const userRole = this.getUserRole(userId);
    const visibility = this.data.challenge.visibility;

    // Admin (suresundar) has full access
    if (userId === 'suresundar') return true;

    // Creator permissions
    if (this.data.metadata.createdBy === userId) {
      return ['read', 'update', 'delete'].includes(action);
    }

    // Visibility-based permissions
    switch (visibility) {
      case 'draft':
        return this.data.metadata.createdBy === userId || userId === 'suresundar';
      case 'review':
        return ['reviewer', 'admin'].includes(userRole) || this.data.metadata.createdBy === userId;
      case 'published':
        return action === 'read';
      case 'archived':
        return userId === 'suresundar';
      default:
        return false;
    }
  }

  getUserRole(userId) {
    // Implement role lookup
    return 'viewer';
  }

  updateVisibility(newVisibility, userId) {
    if (this.checkPermission(userId, 'update')) {
      this.data.challenge.visibility = newVisibility;
      this.data.metadata.updatedBy = userId;
      this.data.metadata.updatedAt = new Date().toISOString();
      return true;
    }
    return false;
  }

  // Export methods
  exportQuadruplet() {
    return {
      ...this.data,
      exportedAt: new Date().toISOString(),
      exportFormat: 'quadruplet_v1.0'
    };
  }

  exportForReact() {
    return {
      challenge: this.data.challenge,
      components: this.data.quadruplet.react.generatedComponents,
      lifecycle: this.data.metadata.lifecycle
    };
  }
}

export default ChallengeQuadruplet;