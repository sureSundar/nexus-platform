/**
 * Document Persistence Service
 * Handles storage of progressive elaboration documents using CID folder structure
 * Integrates with existing NEXUS platform file organization
 */

export default class DocumentPersistenceService {
  constructor(config = {}) {
    this.config = config;
    this.basePath = config.basePath || '/home/vboxuser/Documents/nexus-platform';
    this.storageMode = config.storageMode || 'localStorage'; // 'filesystem' | 'localStorage' | 'hybrid'
    this.userId = config.userId || 'demo_user';
    this.challengeId = config.challengeId || 'progressive_elaboration';
    this.challengeName = config.challengeName || 'nexus_platform';
    
    console.log('📁 Document Persistence Service initialized');
    console.log(`   Storage Mode: ${this.storageMode}`);
    console.log(`   Challenge: cid_${this.challengeId}_${this.challengeName}`);
  }

  /**
   * Save document with proper CID folder structure
   * @param {Object} document - Document object from DocumentElaborationAgent
   * @param {string} elaborationId - Elaboration ID for grouping
   * @returns {Promise<Object>} Persistence result
   */
  async saveDocument(document, elaborationId) {
    try {
      console.log(`💾 Saving document: ${document.name} (${document.id})`);
      
      // Generate proper file path using CID structure
      const filePath = this.generateFilePath(document, elaborationId);
      
      // Create document content with metadata
      const documentContent = this.formatDocumentContent(document, elaborationId);
      
      // Save using appropriate storage method
      const result = await this.persistDocument(filePath, documentContent, document);
      
      console.log(`✅ Document saved: ${filePath}`);
      
      return {
        success: true,
        filePath: result.filePath,
        document: {
          ...document,
          filePath: result.filePath,
          savedAt: new Date().toISOString(),
          savedBy: this.userId,
          elaborationId: elaborationId
        }
      };
      
    } catch (error) {
      console.error(`❌ Failed to save document ${document.id}:`, error);
      return {
        success: false,
        error: error.message,
        document: document
      };
    }
  }

  /**
   * Generate proper file path following CID structure
   * @private
   */
  generateFilePath(document, elaborationId) {
    // Format: docs/{category}/{filename}
    // Note: challengeId and userId are added by backend API, so we only include the relative path
    const docsFolder = 'docs';
    
    // Organize by category (ideation, requirements, design, etc.)
    const categoryFolder = document.metadata ? document.metadata.category : 'general';
    
    // Generate meaningful filename
    const gateNumber = this.getGateNumber(document.metadata?.gateId);
    const timestamp = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
    const fileName = `${gateNumber}_${document.metadata?.gateId || 'document'}_${timestamp}.md`;
    
    return `${docsFolder}/${categoryFolder}/${fileName}`;
  }

  /**
   * Get gate number for proper document ordering
   * @private
   */
  getGateNumber(gateId) {
    const gateOrder = {
      'problem_statement': '01',
      'stakeholder_map': '02',
      'market_research': '03',
      'competitive_benchmark': '04',
      'ideation_canvas': '05',
      'prd': '06',
      'frd': '07',
      'nfrd': '08',
      'risk_assessment': '09',
      'business_impact': '10',
      'budget_plan': '11',
      'roadmap': '12',
      'acceptance_criteria': '13',
      'arch_diagram': '14',
      'hld': '15',
      'lld': '16',
      'dfd': '17',
      'erd': '18',
      'api_contract': '19',
      'ui_mockups': '20',
      'style_guide': '21',
      'infra_plan': '22',
      'threat_model': '23',
      'pseudo_code': '24',
      'code_submission': '25',
      'code_review': '26',
      'ci_cd_yaml': '27',
      'docker_k8s': '28',
      'automated_tests': '29',
      'manual_tests': '30',
      'static_analysis': '31',
      'performance_report': '32',
      'api_tests': '33',
      'demo_video': '34',
      'deployment_doc': '35',
      'user_guide': '36',
      'screencast': '37',
      'feedback_summary': '38',
      'poc_validation': '39',
      'go_no_go': '40',
      'retrospective': '41',
      'metrics_analysis': '42',
      'roi_analysis': '43',
      'technical_debt': '44',
      'security_audit': '45',
      'compliance_report': '46',
      'knowledge_transfer': '47',
      'handover_checklist': '48',
      'maintenance_plan': '49',
      'executive_summary': '50'
    };
    
    return gateOrder[gateId] || '99';
  }

  /**
   * Format document content with metadata and traceability
   * @private
   */
  formatDocumentContent(document, elaborationId) {
    const metadata = document.metadata || {};
    let content = '';
    
    // Add document header with metadata
    content += `---\n`;
    content += `title: "${document.name}"\n`;
    content += `gateId: "${metadata.gateId || 'unknown'}"\n`;
    content += `category: "${metadata.category || 'general'}"\n`;
    content += `phase: "${metadata.phase || 'unknown'}"\n`;
    content += `elaborationId: "${elaborationId}"\n`;
    content += `generatedAt: "${metadata.generatedAt || new Date().toISOString()}"\n`;
    content += `wordCount: ${document.wordCount || 0}\n`;
    content += `version: "${document.version || '1.0'}"\n`;
    content += `---\n\n`;
    
    // Add traceability information
    if (document.dependencies && document.dependencies.length > 0) {
      content += `## 🔗 Traceability\n\n`;
      content += `**Dependencies:** ${document.dependencies.join(', ')}\n\n`;
    }
    
    if (document.traceabilityLinks && document.traceabilityLinks.length > 0) {
      content += `**Related Documents:**\n`;
      document.traceabilityLinks.forEach(link => {
        content += `- [${link.targetDocument}](${link.targetPath}) - ${link.relationship}\n`;
      });
      content += `\n`;
    }
    
    // Add main document content
    content += document.content;
    
    // Add generation metadata footer
    content += `\n\n---\n`;
    content += `*Generated by NEXUS Progressive Elaboration System*  \n`;
    content += `*Elaboration ID: ${elaborationId}*  \n`;
    content += `*Generated: ${new Date().toLocaleString()}*\n`;
    
    return content;
  }

  /**
   * Persist document using configured storage method
   * @private
   */
  async persistDocument(filePath, content, document) {
    switch (this.storageMode) {
      case 'filesystem':
        return await this.saveToFileSystem(filePath, content, document);
        
      case 'localStorage':
        return await this.saveToLocalStorage(filePath, content, document);
        
      case 'hybrid':
        // Save to both for reliability
        const localResult = await this.saveToLocalStorage(filePath, content, document);
        try {
          await this.saveToFileSystem(filePath, content, document);
        } catch (error) {
          console.warn('⚠️ Filesystem save failed, using localStorage only:', error.message);
        }
        return localResult;
        
      default:
        throw new Error(`Unknown storage mode: ${this.storageMode}`);
    }
  }

  /**
   * Save to localStorage (for demo/development)
   * @private
   */
  async saveToLocalStorage(filePath, content, document) {
    const storageKey = `nexus_document_${filePath.replace(/[^a-zA-Z0-9]/g, '_')}`;
    
    const documentData = {
      filePath,
      content,
      metadata: document.metadata,
      savedAt: new Date().toISOString(),
      savedBy: this.userId,
      version: document.version || '1.0'
    };
    
    localStorage.setItem(storageKey, JSON.stringify(documentData));
    
    // Also maintain a document index
    const indexKey = 'nexus_document_index';
    const existingIndex = JSON.parse(localStorage.getItem(indexKey) || '[]');
    
    // Update or add document entry
    const existingEntryIndex = existingIndex.findIndex(entry => entry.filePath === filePath);
    const indexEntry = {
      filePath,
      documentId: document.id,
      name: document.name,
      gateId: document.metadata?.gateId,
      category: document.metadata?.category,
      savedAt: documentData.savedAt,
      wordCount: document.wordCount
    };
    
    if (existingEntryIndex >= 0) {
      existingIndex[existingEntryIndex] = indexEntry;
    } else {
      existingIndex.push(indexEntry);
    }
    
    localStorage.setItem(indexKey, JSON.stringify(existingIndex));
    
    return { filePath, storageKey };
  }

  /**
   * Save to actual file system (for production)
   * @private
   */
  async saveToFileSystem(filePath, content, document = {}) {
    try {
      // Use backend API to save to actual filesystem
      const response = await fetch('http://localhost:8000/api/documents/save', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          challengeId: this.challengeId, // Use challengeId directly (already contains full ID)
          userId: this.userId,
          filePath: filePath,
          content: content,
          metadata: document.metadata || {}
        })
      });

      if (!response.ok) {
        throw new Error(`Backend save failed: ${response.status} ${response.statusText}`);
      }

      const result = await response.json();
      console.log(`📂 Saved to filesystem: ${result.relativePath}`);
      
      return { 
        filePath: result.relativePath,
        fullPath: result.filePath,
        method: 'filesystem' 
      };
      
    } catch (error) {
      console.error('❌ Filesystem save failed:', error);
      throw error;
    }
  }

  /**
   * Retrieve document by file path
   * @param {string} filePath - Document file path
   * @returns {Promise<Object>} Document data
   */
  async getDocument(filePath) {
    try {
      if (this.storageMode === 'localStorage' || this.storageMode === 'hybrid') {
        const storageKey = `nexus_document_${filePath.replace(/[^a-zA-Z0-9]/g, '_')}`;
        const data = localStorage.getItem(storageKey);
        
        if (data) {
          return {
            success: true,
            document: JSON.parse(data)
          };
        }
      }
      
      // Try filesystem if configured
      if (this.storageMode === 'filesystem' || this.storageMode === 'hybrid') {
        // Would implement actual file reading here
        console.log(`📂 Would read from filesystem: ${this.basePath}/${filePath}`);
      }
      
      return {
        success: false,
        error: 'Document not found'
      };
      
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * List all documents for current challenge/user
   * @returns {Promise<Array>} Document list
   */
  async listDocuments() {
    try {
      const indexKey = 'nexus_document_index';
      const index = JSON.parse(localStorage.getItem(indexKey) || '[]');
      
      // Filter by current challenge/user if needed
      // Since filePath now only contains "docs/{category}/{filename}", we need to check storageKey pattern
      const challengePattern = `nexus_document_docs_`;
      const relevantDocs = index.filter(doc => {
        const storageKey = `nexus_document_${doc.filePath.replace(/[^a-zA-Z0-9]/g, '_')}`;
        return storageKey.includes(challengePattern);
      });
      
      return {
        success: true,
        documents: relevantDocs.sort((a, b) => new Date(b.savedAt) - new Date(a.savedAt))
      };
      
    } catch (error) {
      return {
        success: false,
        error: error.message,
        documents: []
      };
    }
  }

  /**
   * Generate consolidated document combining all gates
   * @param {string} elaborationId - Elaboration ID
   * @param {Array} documents - All elaboration documents
   * @returns {Promise<Object>} Consolidated document
   */
  async generateConsolidatedDocument(elaborationId, documents) {
    try {
      console.log(`📋 Generating consolidated document for elaboration: ${elaborationId}`);
      
      let consolidatedContent = '';
      
      // Add cover page
      consolidatedContent += `# Progressive Elaboration Report\n\n`;
      consolidatedContent += `**Elaboration ID:** ${elaborationId}\n`;
      consolidatedContent += `**Challenge:** cid_${this.challengeId}_${this.challengeName}\n`;
      consolidatedContent += `**Generated:** ${new Date().toLocaleString()}\n`;
      consolidatedContent += `**Total Documents:** ${documents.length}\n\n`;
      
      // Add table of contents
      consolidatedContent += `## Table of Contents\n\n`;
      documents.forEach((doc, index) => {
        const sectionNumber = index + 1;
        consolidatedContent += `${sectionNumber}. [${doc.name}](#section-${sectionNumber})\n`;
      });
      consolidatedContent += `\n`;
      
      // Add each document as a section
      documents.forEach((doc, index) => {
        const sectionNumber = index + 1;
        consolidatedContent += `## Section ${sectionNumber}: ${doc.name} {#section-${sectionNumber}}\n\n`;
        consolidatedContent += `**File:** \`${doc.filePath}\`\n`;
        consolidatedContent += `**Generated:** ${doc.metadata?.generatedAt || 'Unknown'}\n`;
        consolidatedContent += `**Word Count:** ${doc.wordCount || 0}\n\n`;
        consolidatedContent += doc.content;
        consolidatedContent += `\n\n---\n\n`;
      });
      
      // Save consolidated document
      const consolidatedDoc = {
        id: `consolidated_${elaborationId}`,
        name: `Progressive Elaboration Report - ${elaborationId}`,
        content: consolidatedContent,
        metadata: {
          gateId: 'consolidated_report',
          category: 'reports',
          phase: 'complete',
          elaborationId: elaborationId,
          generatedAt: new Date().toISOString()
        },
        wordCount: consolidatedContent.split(/\s+/).length,
        version: '1.0'
      };
      
      const saveResult = await this.saveDocument(consolidatedDoc, elaborationId);
      
      return {
        success: true,
        consolidatedDocument: saveResult.document,
        filePath: saveResult.filePath
      };
      
    } catch (error) {
      console.error('❌ Failed to generate consolidated document:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Get service configuration
   * @returns {Object} Current configuration
   */
  getConfiguration() {
    return {
      basePath: this.basePath,
      storageMode: this.storageMode,
      userId: this.userId,
      challengeId: this.challengeId,
      challengeName: this.challengeName,
      cidFolder: `cid_${this.challengeId}_${this.challengeName}`
    };
  }
}