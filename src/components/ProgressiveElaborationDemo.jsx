/**
 * Progressive Elaboration Demo Component
 * Demonstrates the complete 50-gate progressive document elaboration system
 * Shows Problem Statement → PRD → FRD → NFRD → ... → Executive Summary with perfect traceability
 */

import React, { useState, useEffect } from 'react';
import DocumentElaborationService from '../services/DocumentElaborationService.js';
import { initializeNexusSystem } from '../core/NexusAgentSystem.js';
import './ProgressiveElaborationDemo.css';

const ProgressiveElaborationDemo = () => {
  const [elaborationService, setElaborationService] = useState(null);
  const [elaborationId, setElaborationId] = useState(null);
  const [elaborationStatus, setElaborationStatus] = useState('idle');
  const [currentGate, setCurrentGate] = useState(null);
  const [progress, setProgress] = useState(0);
  const [documents, setDocuments] = useState([]);
  const [traceabilityMatrix, setTraceabilityMatrix] = useState(null);
  const [isAutoMode, setIsAutoMode] = useState(false);
  const [logs, setLogs] = useState([]);
  const [realTimeProgress, setRealTimeProgress] = useState(null);
  const [realTimeDocuments, setRealTimeDocuments] = useState([]);
  const [openTabs, setOpenTabs] = useState([]);
  const [activeTab, setActiveTab] = useState(null);
  const [editingDocuments, setEditingDocuments] = useState(new Map());

  // Demo input data
  const [problemStatement, setProblemStatement] = useState("");
  const [domain, setDomain] = useState('Technology');
  const [stakeholders, setStakeholders] = useState([
    'Product Manager',
    'Engineering Team',
    'Quality Assurance',
    'Business Stakeholders',
    'End Users'
  ]);

  // Gate categories for visualization
  const gateCategories = [
    { name: 'Ideation & Discovery', phase: 1, color: '#FF6B6B', gates: 5 },
    { name: 'Requirements & Planning', phase: 2, color: '#4ECDC4', gates: 8 },
    { name: 'Design & Architecture', phase: 3, color: '#45B7D1', gates: 10 },
    { name: 'Development & Delivery', phase: 4, color: '#96CEB4', gates: 10 },
    { name: 'Demo & Validation', phase: 5, color: '#FECA57', gates: 7 },
    { name: 'Postmortem & Reporting', phase: 6, color: '#FF9FF3', gates: 10 }
  ];

  // Initialize elaboration service
  useEffect(() => {
    const initService = async () => {
      try {
        addLog('🔄 Initializing NEXUS Agent System...', 'info');
        const system = await initializeNexusSystem();
        
        // Verify system and container
        if (!system) {
          throw new Error('Failed to initialize NEXUS system');
        }
        
        if (!system.container || typeof system.container.resolve !== 'function') {
          throw new Error('NEXUS system container is not properly initialized');
        }
        
        addLog('🔄 Creating Document Elaboration Service...', 'info');
        const service = new DocumentElaborationService(system.container);
        
        addLog('🔄 Initializing Document Elaboration Service...', 'info');
        await service.initialize();
        
        // Set up UI callbacks for real-time updates
        service.setUICallbacks({
          onLog: (message, type) => addLog(message, type),
          onProgress: (progressData) => {
            setRealTimeProgress(progressData);
            setProgress(progressData.percentage || 0);
            if (progressData.currentGate) {
              setCurrentGate(progressData.currentGate);
            }
          },
          onDocument: (document) => {
            setRealTimeDocuments(prev => [...prev, document]);
            setDocuments(prev => [...prev, document]);
          },
          onStatusChange: (status, data) => {
            setElaborationStatus(status);
            addLog(`🔄 Status: ${status}`, 'info');
          }
        });
        
        setElaborationService(service);
        addLog('✅ Progressive Elaboration System initialized successfully', 'success');
      } catch (error) {
        console.error('Progressive Elaboration initialization error:', error);
        addLog(`❌ Failed to initialize system: ${error.message}`, 'error');
        addLog('ℹ️ System is running in fallback mode without AI elaboration', 'warning');
      }
    };

    initService();
  }, []);

  // Add log entry
  const addLog = (message, type = 'info') => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs(prev => [...prev.slice(-50), { timestamp, message, type }]);
  };

  // Start progressive elaboration
  const startElaboration = async () => {
    if (!elaborationService) {
      addLog('❌ Service not initialized', 'error');
      return;
    }

    if (!problemStatement.trim()) {
      addLog('❌ Please enter a problem statement before starting elaboration', 'error');
      return;
    }

    try {
      setElaborationStatus('starting');
      setProgress(0);
      setDocuments([]);
      setTraceabilityMatrix(null);
      
      addLog('🚀 Starting progressive document elaboration...', 'info');

      const result = await elaborationService.startProgressiveElaboration({
        problemStatement,
        stakeholders,
        domain,
        context: {
          userId: 'demo_user',
          sessionId: 'demo_session',
          demoMode: true
        }
      });

      if (result.success) {
        setElaborationId(result.elaborationId);
        setElaborationStatus('active');
        setCurrentGate(result.nextGate);
        
        addLog(`✅ Elaboration started: ${result.elaborationId}`, 'success');
        addLog(`📋 Total gates: ${result.totalGates}`, 'info');
        addLog(`⏱️ Estimated duration: ${result.estimatedDuration.formatted}`, 'info');

        if (isAutoMode) {
          // Start automatic elaboration
          executeCompleteElaboration(result.elaborationId);
        }
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      setElaborationStatus('error');
      addLog(`❌ Failed to start elaboration: ${error.message}`, 'error');
    }
  };

  // Execute complete elaboration automatically
  const executeCompleteElaboration = async (elabId) => {
    try {
      addLog('🎯 Starting complete automatic elaboration...', 'info');
      
      const result = await elaborationService.executeCompleteElaboration({
        problemStatement,
        stakeholders,
        domain,
        elaborationId: elabId
      });

      if (result.success) {
        setElaborationStatus('completed');
        setProgress(100);
        setDocuments(result.documentsGenerated);
        setTraceabilityMatrix(result.traceabilityReport);
        
        addLog(`🎉 Complete elaboration finished!`, 'success');
        addLog(`📄 Documents generated: ${result.totalDocuments}`, 'success');
        addLog(`🔗 Traceability links: ${result.summary.traceabilityLinksCount}`, 'success');
        addLog(`⏱️ Duration: ${Math.round(result.duration / 1000)}s`, 'info');
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      setElaborationStatus('error');
      addLog(`❌ Complete elaboration failed: ${error.message}`, 'error');
    }
  };

  // Continue with next gate (manual mode)
  const continueElaboration = async () => {
    if (!elaborationService || !elaborationId) return;

    try {
      setElaborationStatus('processing');
      addLog(`🚪 Processing gate: ${currentGate}`, 'info');

      const result = await elaborationService.continueElaboration(elaborationId);

      if (result.success) {
        setProgress(result.progress.percentage);
        
        if (result.currentDocument) {
          setDocuments(prev => [...prev, result.currentDocument]);
          addLog(`📝 Generated: ${result.currentDocument.name}`, 'success');
        }

        if (result.completed) {
          setElaborationStatus('completed');
          setTraceabilityMatrix(result.traceabilityReport);
          addLog(`🎉 Elaboration completed!`, 'success');
        } else {
          setElaborationStatus('active');
          setCurrentGate(result.nextGate);
          addLog(`➡️ Next gate: ${result.nextGate}`, 'info');
        }
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      setElaborationStatus('error');
      addLog(`❌ Gate processing failed: ${error.message}`, 'error');
    }
  };

  // Get current phase info
  const getCurrentPhase = () => {
    if (!currentGate) return null;
    
    const gateIndexes = {
      // Phase 1: Ideation & Discovery (5 gates)
      'problem_statement': 0, 'stakeholder_map': 0, 'market_research': 0, 'competitive_benchmark': 0, 'ideation_canvas': 0,
      
      // Phase 2: Requirements & Planning (8 gates)  
      'prd': 1, 'frd': 1, 'nfrd': 1, 'risk_assessment': 1, 'business_impact': 1, 'budget_plan': 1, 'roadmap': 1, 'acceptance_criteria': 1,
      
      // Phase 3: Design & Architecture (10 gates)
      'arch_diagram': 2, 'hld': 2, 'lld': 2, 'dfd': 2, 'erd': 2, 'api_contract': 2, 'ui_mockups': 2, 'style_guide': 2, 'infra_plan': 2, 'threat_model': 2,
      
      // Phase 4: Development & Delivery (10 gates)
      'pseudo_code': 3, 'code_submission': 3, 'code_review': 3, 'ci_cd_yaml': 3, 'docker_k8s': 3, 'automated_tests': 3, 'manual_tests': 3, 'static_analysis': 3, 'performance_report': 3, 'api_tests': 3,
      
      // Phase 5: Demo & Validation (7 gates)
      'demo_video': 4, 'deployment_doc': 4, 'user_guide': 4, 'screencast': 4, 'feedback_summary': 4, 'poc_validation': 4, 'go_no_go': 4,
      
      // Phase 6: Postmortem & Reporting (10 gates)
      'retrospective': 5, 'metrics_analysis': 5, 'roi_analysis': 5, 'technical_debt': 5, 'security_audit': 5, 'compliance_report': 5, 'knowledge_transfer': 5, 'handover_checklist': 5, 'maintenance_plan': 5, 'executive_summary': 5
    };
    
    const phaseIndex = gateIndexes[currentGate] || 0;
    return gateCategories[phaseIndex];
  };

  // Tab management functions
  const openDocumentTab = (document) => {
    const tabId = document.id || document.name;
    
    // Check if tab is already open
    if (openTabs.find(tab => tab.id === tabId)) {
      setActiveTab(tabId);
      return;
    }
    
    // Add new tab
    const newTab = {
      id: tabId,
      document: document,
      name: document.name,
      modified: false
    };
    
    setOpenTabs(prev => [...prev, newTab]);
    setActiveTab(tabId);
    
    // Initialize editing content
    setEditingDocuments(prev => new Map(prev).set(tabId, document.content || ''));
  };
  
  const closeTab = (tabId) => {
    setOpenTabs(prev => prev.filter(tab => tab.id !== tabId));
    setEditingDocuments(prev => {
      const newMap = new Map(prev);
      newMap.delete(tabId);
      return newMap;
    });
    
    // Set active tab to the last remaining one
    const remainingTabs = openTabs.filter(tab => tab.id !== tabId);
    if (remainingTabs.length > 0) {
      setActiveTab(remainingTabs[remainingTabs.length - 1].id);
    } else {
      setActiveTab(null);
    }
  };
  
  const updateDocumentContent = (tabId, content) => {
    setEditingDocuments(prev => new Map(prev).set(tabId, content));
    
    // Mark tab as modified
    setOpenTabs(prev => prev.map(tab => 
      tab.id === tabId ? { ...tab, modified: true } : tab
    ));
  };
  
  const saveDocument = (tabId) => {
    const content = editingDocuments.get(tabId);
    if (!content) return;
    
    // Create download
    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const tab = openTabs.find(t => t.id === tabId);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `${tab?.name || 'document'}.md`;
    link.click();
    
    URL.revokeObjectURL(url);
    
    // Mark as saved
    setOpenTabs(prev => prev.map(tab => 
      tab.id === tabId ? { ...tab, modified: false } : tab
    ));
    
    addLog(`💾 Document saved: ${tab?.name}`, 'success');
  };
  
  const exportDocumentAsHTML = (tabId) => {
    const content = editingDocuments.get(tabId);
    if (!content) return;
    
    // Simple markdown to HTML conversion (basic)
    const htmlContent = content
      .replace(/^# (.+)$/gm, '<h1>$1</h1>')
      .replace(/^## (.+)$/gm, '<h2>$1</h2>')
      .replace(/^### (.+)$/gm, '<h3>$1</h3>')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/\n/g, '<br>')
      .replace(/^- (.+)$/gm, '<li>$1</li>');
    
    const fullHtml = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>${openTabs.find(t => t.id === tabId)?.name}</title>
    <style>
        body { font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; line-height: 1.6; }
        h1, h2, h3 { color: #333; }
        h1 { border-bottom: 2px solid #333; }
        h2 { border-bottom: 1px solid #666; }
        li { margin-bottom: 5px; }
    </style>
</head>
<body>
    ${htmlContent}
</body>
</html>`;
    
    const blob = new Blob([fullHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const tab = openTabs.find(t => t.id === tabId);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `${tab?.name || 'document'}.html`;
    link.click();
    
    URL.revokeObjectURL(url);
    addLog(`🌐 Document exported as HTML: ${tab?.name}`, 'success');
  };

  // Export results
  const exportResults = async () => {
    if (!elaborationService || !elaborationId) return;

    try {
      const result = await elaborationService.exportElaboration(elaborationId, 'json');
      
      if (result.success) {
        const dataStr = JSON.stringify(result.data, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
        
        const exportFileDefaultName = result.filename;
        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportFileDefaultName);
        linkElement.click();
        
        addLog('📥 Results exported successfully', 'success');
      }
    } catch (error) {
      addLog(`❌ Export failed: ${error.message}`, 'error');
    }
  };

  const currentPhase = getCurrentPhase();

  return (
    <div className="progressive-elaboration-demo">
      <div className="demo-header">
        <h1>🚀 Progressive Document Elaboration Demo</h1>
        <p className="demo-subtitle">
          Experience the power of AI-driven systematic document generation with perfect traceability
        </p>
      </div>

      <div className="demo-content">
        {/* Input Configuration */}
        <div className="config-section">
          <h2>📝 Configuration</h2>
          
          <div className="input-group">
            <label>Problem Statement:</label>
            <textarea
              value={problemStatement}
              onChange={(e) => setProblemStatement(e.target.value)}
              rows={3}
              disabled={elaborationStatus === 'active' || elaborationStatus === 'processing'}
            />
          </div>

          <div className="input-row">
            <div className="input-group">
              <label>Domain:</label>
              <select
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                disabled={elaborationStatus === 'active' || elaborationStatus === 'processing'}
              >
                <option value="Technology">Technology</option>
                <option value="Healthcare">Healthcare</option>
                <option value="Finance">Finance</option>
                <option value="Education">Education</option>
                <option value="Manufacturing">Manufacturing</option>
              </select>
            </div>

            <div className="input-group">
              <label>
                <input
                  type="checkbox"
                  checked={isAutoMode}
                  onChange={(e) => setIsAutoMode(e.target.checked)}
                  disabled={elaborationStatus === 'active' || elaborationStatus === 'processing'}
                />
                Auto Mode (All 50 Gates)
              </label>
            </div>
          </div>

          <div className="stakeholders-section">
            <label>Stakeholders:</label>
            <div className="stakeholder-tags">
              {stakeholders.map((stakeholder, index) => (
                <span key={index} className="stakeholder-tag">
                  {stakeholder}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Control Panel */}
        <div className="control-panel">
          <div className="control-buttons">
            <button
              className="btn btn-primary"
              onClick={startElaboration}
              disabled={elaborationStatus === 'active' || elaborationStatus === 'processing' || !elaborationService}
            >
              {elaborationStatus === 'starting' ? '🔄 Starting...' : '🚀 Start Elaboration'}
            </button>

            {!isAutoMode && elaborationStatus === 'active' && (
              <button
                className="btn btn-secondary"
                onClick={continueElaboration}
                disabled={elaborationStatus === 'processing'}
              >
                {elaborationStatus === 'processing' ? '🔄 Processing...' : `🚪 Continue (${currentGate})`}
              </button>
            )}

            {elaborationStatus === 'completed' && (
              <button
                className="btn btn-success"
                onClick={exportResults}
              >
                📥 Export Results
              </button>
            )}
          </div>

          <div className="status-display">
            <div className="status-item">
              <span className="status-label">Status:</span>
              <span className={`status-value status-${elaborationStatus}`}>
                {elaborationStatus.toUpperCase()}
              </span>
            </div>

            {currentPhase && (
              <div className="status-item">
                <span className="status-label">Current Phase:</span>
                <span className="status-value" style={{color: currentPhase.color}}>
                  {currentPhase.name}
                </span>
              </div>
            )}

            <div className="status-item">
              <span className="status-label">Progress:</span>
              <span className="status-value">{progress}%</span>
            </div>

            <div className="status-item">
              <span className="status-label">Documents:</span>
              <span className="status-value">{documents.length}/50</span>
            </div>
          </div>
        </div>

        {/* Progress Visualization */}
        <div className="progress-section">
          <h2>📊 Elaboration Progress</h2>
          
          <div className="progress-bar">
            <div 
              className="progress-fill" 
              style={{width: `${progress}%`}}
            ></div>
            <span className="progress-text">{progress}%</span>
          </div>

          <div className="phase-breakdown">
            {gateCategories.map((category, index) => {
              // Calculate category progress based on documents generated in that phase
              const categoryDocuments = documents.filter(doc => 
                doc.metadata?.category === category.name || doc.category === category.name
              );
              const categoryProgress = (categoryDocuments.length / category.gates) * 100;
              
              // Real-time progress if available
              const currentProgress = realTimeProgress?.percentage || progress;
              const estimatedCategoryProgress = Math.min(100, Math.max(0, 
                ((currentProgress / 100) * 50 - index * (50/6)) / (50/6) * 100
              ));
              
              // Use actual document count if available, otherwise use estimated
              const displayProgress = categoryDocuments.length > 0 ? categoryProgress : estimatedCategoryProgress;
              
              return (
                <div key={index} className="phase-item">
                  <div className="phase-header">
                    <span className="phase-name" style={{color: category.color}}>
                      {category.name}
                    </span>
                    <span className="phase-gates">
                      {categoryDocuments.length}/{category.gates} gates
                    </span>
                    <span className="phase-percentage">
                      {Math.round(displayProgress)}%
                    </span>
                  </div>
                  <div className="phase-progress">
                    <div 
                      className="phase-progress-fill"
                      style={{
                        width: `${displayProgress}%`,
                        backgroundColor: category.color,
                        transition: 'width 0.3s ease'
                      }}
                    ></div>
                  </div>
                  {categoryDocuments.length > 0 && (
                    <div className="phase-documents">
                      {categoryDocuments.slice(0, 3).map((doc, docIndex) => (
                        <span key={docIndex} className="phase-doc-badge" title={doc.name}>
                          {doc.name.substring(0, 20)}{doc.name.length > 20 ? '...' : ''}
                        </span>
                      ))}
                      {categoryDocuments.length > 3 && (
                        <span className="phase-doc-more">+{categoryDocuments.length - 3} more</span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Real-time Documents Preview */}
        {(elaborationStatus === 'active' || elaborationStatus === 'processing' || elaborationStatus === 'elaborating') && realTimeDocuments.length > 0 && (
          <div className="realtime-documents-section">
            <h2>🚀 Latest Generated Documents</h2>
            <div className="realtime-documents-grid">
              {realTimeDocuments.slice(-3).map((doc, index) => (
                <div key={index} className="realtime-document-card">
                  <div className="realtime-document-header">
                    <h4>{doc.name}</h4>
                    <span className="document-status">✅ Just Generated</span>
                  </div>
                  
                  <div className="realtime-document-meta">
                    <span className="meta-badge">{doc.category || doc.metadata?.category || 'General'}</span>
                    <span className="meta-words">{doc.wordCount || 0} words</span>
                  </div>
                  
                  <div className="realtime-document-preview">
                    {doc.content?.substring(0, 150)}...
                  </div>
                  
                  <div className="realtime-document-actions">
                    <button 
                      className="quick-view-btn"
                      onClick={() => openDocumentTab(doc)}
                    >
                      👁️ Quick View
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Generated Documents */}
        {documents.length > 0 && (
          <div className="documents-section">
            <h2>📄 All Generated Documents ({documents.length})</h2>
            
            <div className="documents-grid">
              {documents.slice().reverse().map((doc, index) => (
                <div key={index} className="document-card">
                  <div className="document-header">
                    <h3>{doc.name}</h3>
                    <span className="document-category">{doc.category}</span>
                  </div>
                  
                  <div className="document-meta">
                    <div className="meta-item">
                      <span className="meta-label">Phase:</span>
                      <span className="meta-value">{doc.phase}</span>
                    </div>
                    <div className="meta-item">
                      <span className="meta-label">Words:</span>
                      <span className="meta-value">{doc.wordCount?.toLocaleString()}</span>
                    </div>
                    <div className="meta-item">
                      <span className="meta-label">Dependencies:</span>
                      <span className="meta-value">{doc.dependencies?.length || 0}</span>
                    </div>
                  </div>
                  
                  <div className="document-preview">
                    {doc.content?.substring(0, 200)}...
                  </div>

                  {doc.traceabilityLinks && doc.traceabilityLinks.length > 0 && (
                    <div className="traceability-links">
                      <strong>🔗 Traces to:</strong>
                      {doc.traceabilityLinks.map((link, idx) => (
                        <span key={idx} className="trace-link">
                          {link.documentName}
                        </span>
                      ))}
                    </div>
                  )}
                  
                  <div className="document-actions">
                    <button 
                      className="view-document-btn"
                      onClick={() => openDocumentTab(doc)}
                    >
                      📖 View Document
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Document Viewer/Editor Tabs */}
        {openTabs.length > 0 && (
          <div className="document-tabs-section">
            <h2>📝 Document Editor ({openTabs.length} open)</h2>
            
            {/* Tab Bar */}
            <div className="tab-bar">
              {openTabs.map((tab) => (
                <div 
                  key={tab.id} 
                  className={`tab ${activeTab === tab.id ? 'active' : ''}`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  <span className="tab-name">
                    {tab.name}
                    {tab.modified && <span className="modified-indicator">•</span>}
                  </span>
                  <button 
                    className="close-tab-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      closeTab(tab.id);
                    }}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
            
            {/* Tab Content */}
            {activeTab && (
              <div className="tab-content">
                {(() => {
                  const currentTab = openTabs.find(tab => tab.id === activeTab);
                  const currentContent = editingDocuments.get(activeTab) || '';
                  
                  return (
                    <div className="document-editor">
                      <div className="editor-toolbar">
                        <div className="toolbar-left">
                          <h3>{currentTab?.name}</h3>
                          <span className="document-meta">
                            {currentTab?.document.category} • {currentTab?.document.wordCount || 0} words
                          </span>
                        </div>
                        <div className="toolbar-right">
                          <button 
                            className="toolbar-btn"
                            onClick={() => saveDocument(activeTab)}
                            title="Save as Markdown"
                          >
                            💾 Save MD
                          </button>
                          <button 
                            className="toolbar-btn"
                            onClick={() => exportDocumentAsHTML(activeTab)}
                            title="Export as HTML"
                          >
                            🌐 Export HTML
                          </button>
                        </div>
                      </div>
                      
                      <div className="editor-container">
                        <div className="editor-pane">
                          <h4>📝 Edit</h4>
                          <textarea
                            className="document-editor-textarea"
                            value={currentContent}
                            onChange={(e) => updateDocumentContent(activeTab, e.target.value)}
                            placeholder="Document content..."
                          />
                        </div>
                        
                        <div className="preview-pane">
                          <h4>👁️ Preview</h4>
                          <div 
                            className="document-preview-content"
                            dangerouslySetInnerHTML={{
                              __html: currentContent
                                .replace(/^# (.+)$/gm, '<h1>$1</h1>')
                                .replace(/^## (.+)$/gm, '<h2>$1</h2>')
                                .replace(/^### (.+)$/gm, '<h3>$1</h3>')
                                .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
                                .replace(/\*(.+?)\*/g, '<em>$1</em>')
                                .replace(/\n/g, '<br>')
                                .replace(/^- (.+)$/gm, '<li>$1</li>')
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}
          </div>
        )}

        {/* Traceability Matrix */}
        {traceabilityMatrix && (
          <div className="traceability-section">
            <h2>🔗 Traceability Report</h2>
            
            <div className="traceability-summary">
              <div className="summary-item">
                <span className="summary-label">Documents Generated:</span>
                <span className="summary-value">{traceabilityMatrix.summary.documentsGenerated}</span>
              </div>
              <div className="summary-item">
                <span className="summary-label">Traceability Links:</span>
                <span className="summary-value">{traceabilityMatrix.summary.traceabilityLinks}</span>
              </div>
              <div className="summary-item">
                <span className="summary-label">Average Words/Doc:</span>
                <span className="summary-value">{traceabilityMatrix.qualityMetrics?.averageWordsPerDocument}</span>
              </div>
              <div className="summary-item">
                <span className="summary-label">Traceability Coverage:</span>
                <span className="summary-value">{traceabilityMatrix.qualityMetrics?.traceabilityCoverage}%</span>
              </div>
            </div>

            <div className="phase-breakdown-report">
              {Object.entries(traceabilityMatrix.phaseBreakdown || {}).map(([phase, data]) => (
                <div key={phase} className="phase-report">
                  <h4>{phase}</h4>
                  <div className="phase-stats">
                    <span>Documents: {data.documents}</span>
                    <span>Total Words: {data.totalWords?.toLocaleString()}</span>
                    <span>Avg Words: {data.avgWordsPerDoc}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Activity Logs */}
        <div className="logs-section">
          <h2>📋 Activity Logs</h2>
          
          <div className="logs-container">
            {logs.slice().reverse().map((log, index) => (
              <div key={index} className={`log-entry log-${log.type}`}>
                <span className="log-timestamp">{log.timestamp}</span>
                <span className="log-message">{log.message}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProgressiveElaborationDemo;