/**
 * NEXUS Platform - Markdown Viewer Component
 * Supports markdown editing with AI ASSIST and AI IMPROVE features
 * Traceability: Enables documentation within NEXUS IDE methodology
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Chip,
  Switch,
  FormControlLabel,
  Divider,
  LinearProgress,
  Alert
} from '@mui/material';
import {
  Edit,
  Save,
  Cancel,
  Preview,
  AutoAwesome,
  Psychology,
  Refresh,
  FindReplace,
  FormatQuote,
  Code,
  List,
  FormatBold,
  FormatItalic,
  Link,
  Image,
  TableChart
} from '@mui/icons-material';
import TraceabilityTooltip from '../sprint1/components/TraceabilityTooltip';
import UniversalAIService from '../services/UniversalAIService';

const MarkdownViewer = ({ 
  content = '', 
  filePath = '', 
  onSave, 
  onUpdate,
  readOnly = false 
}) => {
  const [editMode, setEditMode] = useState(false);
  const [markdownContent, setMarkdownContent] = useState(content);
  const [previewMode, setPreviewMode] = useState('split'); // 'edit', 'preview', 'split'
  const [aiAssistOpen, setAiAssistOpen] = useState(false);
  const [aiImproveDialog, setAiImproveDialog] = useState(false);
  const [selectedText, setSelectedText] = useState('');
  const [selectedRange, setSelectedRange] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState('');
  const [autoSaveStatus, setAutoSaveStatus] = useState('saved');
  const [unsavedChanges, setUnsavedChanges] = useState(false);
  
  const textareaRef = useRef(null);
  const previewRef = useRef(null);

  // Initialize content
  useEffect(() => {
    console.log('📝 MarkdownViewer received content:', {
      contentLength: content?.length || 0,
      contentPreview: content?.substring(0, 100) + '...',
      filePath: filePath
    });
    setMarkdownContent(content);
    setUnsavedChanges(false);
  }, [content]);

  // Auto-save functionality
  useEffect(() => {
    if (!editMode || !unsavedChanges) return;

    const autoSaveTimer = setTimeout(async () => {
      try {
        setAutoSaveStatus('saving');
        if (onUpdate) {
          await onUpdate(markdownContent);
        }
        setAutoSaveStatus('saved');
        setUnsavedChanges(false);
      } catch (error) {
        console.error('❌ Markdown auto-save failed:', error);
        setAutoSaveStatus('error');
      }
    }, 2000);

    return () => clearTimeout(autoSaveTimer);
  }, [markdownContent, editMode, unsavedChanges, onUpdate]);

  // Handle content changes
  const handleContentChange = (newContent) => {
    setMarkdownContent(newContent);
    setUnsavedChanges(true);
  };

  // Handle text selection for AI IMPROVE
  const handleTextSelection = () => {
    const textarea = textareaRef.current;
    if (!textarea || !textarea.value) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    
    // Ensure start and end are valid numbers
    if (typeof start !== 'number' || typeof end !== 'number' || start < 0 || end < 0) return;
    
    const text = textarea.value.substring(start, end);

    if (text && text.trim()) {
      setSelectedText(text);
      setSelectedRange({ start, end });
    }
  };

  // AI ASSIST for general help
  const handleAiAssist = async (prompt) => {
    setAiLoading(true);
    try {
      const context = {
        filePath,
        contentType: 'markdown',
        currentContent: markdownContent,
        task: 'documentation_assistance'
      };

      const response = await UniversalAIService.generateContent(
        `Help with markdown documentation: ${prompt}\n\nContext: ${filePath}\n\nCurrent content:\n${markdownContent}`,
        context
      );

      setAiSuggestion(response);
    } catch (error) {
      console.error('AI ASSIST failed:', error);
      setAiSuggestion('AI assistance temporarily unavailable. Please try again.');
    } finally {
      setAiLoading(false);
    }
  };

  // AI IMPROVE for selected text
  const handleAiImprove = async (improvementType = 'general') => {
    if (!selectedText) return;

    setAiLoading(true);
    try {
      const improvementPrompts = {
        general: 'Improve this text for clarity, accuracy, and completeness',
        clarity: 'Improve this text for better clarity and readability',
        technical: 'Enhance this technical documentation with more detail and examples',
        structure: 'Improve the structure and organization of this content',
        grammar: 'Fix grammar, spelling, and formatting issues'
      };

      const prompt = `${improvementPrompts[improvementType]}:\n\n"${selectedText}"\n\nContext: This is from ${filePath} documentation.`;
      
      const context = {
        filePath,
        contentType: 'markdown',
        selectedText,
        improvementType,
        task: 'content_improvement'
      };

      const improvedText = await UniversalAIService.generateContent(prompt, context);
      
      // Replace selected text with improved version
      const newContent = markdownContent.substring(0, selectedRange.start) + 
                        improvedText + 
                        markdownContent.substring(selectedRange.end);
      
      handleContentChange(newContent);
      setAiImproveDialog(false);
      setSelectedText('');
      
    } catch (error) {
      console.error('AI IMPROVE failed:', error);
    } finally {
      setAiLoading(false);
    }
  };

  // Insert markdown formatting
  const insertMarkdown = (before, after = '') => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = textarea.value.substring(start, end);
    
    const newText = before + selectedText + after;
    const newContent = markdownContent.substring(0, start) + newText + markdownContent.substring(end);
    
    handleContentChange(newContent);
    
    // Reset cursor position
    setTimeout(() => {
      textarea.selectionStart = start + before.length;
      textarea.selectionEnd = start + before.length + selectedText.length;
      textarea.focus();
    }, 0);
  };

  // Save changes
  const handleSave = () => {
    if (onSave) {
      onSave(markdownContent);
    }
    setEditMode(false);
    setUnsavedChanges(false);
  };

  // Enhanced markdown to HTML conversion with table support
  const renderMarkdown = (text) => {
    let html = text;
    
    // Process tables first (before line breaks)
    html = html.replace(/\n\|(.+)\|\n\|[-\s\|:]+\|\n((?:\|.+\|\n?)*)/gm, (match, headerRow, bodyRows) => {
      // Parse header
      const headers = headerRow.split('|').map(h => h.trim()).filter(h => h);
      const headerHtml = headers.map(h => `<th>${h}</th>`).join('');
      
      // Parse body rows
      const rows = bodyRows.trim().split('\n').map(row => {
        const cells = row.split('|').map(c => c.trim()).filter(c => c);
        return `<tr>${cells.map(c => `<td>${c}</td>`).join('')}</tr>`;
      }).join('');
      
      return `<table class="markdown-table"><thead><tr>${headerHtml}</tr></thead><tbody>${rows}</tbody></table>`;
    });
    
    // Code blocks (before inline code)
    html = html.replace(/```([a-zA-Z]*)\n([\s\S]*?)```/gm, '<pre><code class="language-$1">$2</code></pre>');
    
    // Inline code
    html = html.replace(/`([^`]+)`/gm, '<code>$1</code>');
    
    // Headers
    html = html.replace(/^#### (.*$)/gim, '<h4>$1</h4>');
    html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
    html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>');
    html = html.replace(/^# (.*$)/gim, '<h1>$1</h1>');
    
    // Bold and italic
    html = html.replace(/\*\*\*(.*?)\*\*\*/gm, '<strong><em>$1</em></strong>');
    html = html.replace(/\*\*(.*?)\*\*/gm, '<strong>$1</strong>');
    html = html.replace(/\*(.*?)\*/gm, '<em>$1</em>');
    
    // Links and images
    html = html.replace(/!\[([^\]]*)\]\(([^\)]*)\)/gm, '<img alt="$1" src="$2" style="max-width: 100%; height: auto;" />');
    html = html.replace(/\[([^\]]*)\]\(([^\)]*)\)/gm, '<a href="$2" target="_blank" rel="noopener">$1</a>');
    
    // Lists
    html = html.replace(/^\* (.+$)/gim, '<li>$1</li>');
    html = html.replace(/^- (.+$)/gim, '<li>$1</li>');
    html = html.replace(/^(\d+)\. (.+$)/gim, '<li>$2</li>');
    
    // Wrap consecutive list items
    html = html.replace(/(<li>.*<\/li>)/gs, (match) => {
      return `<ul>${match}</ul>`;
    });
    
    // Blockquotes
    html = html.replace(/^> (.+$)/gim, '<blockquote>$1</blockquote>');
    
    // Horizontal rules
    html = html.replace(/^---$/gim, '<hr>');
    html = html.replace(/^\* \* \*$/gim, '<hr>');
    
    // Line breaks and paragraphs
    html = html.replace(/\n\n/gm, '</p><p>');
    html = html.replace(/\n/gm, '<br>');
    
    // Wrap in paragraphs
    html = `<p>${html}</p>`;
    
    // Clean up empty paragraphs
    html = html.replace(/<p><\/p>/gm, '');
    html = html.replace(/<p>(<h[1-6]>)/gm, '$1');
    html = html.replace(/(<\/h[1-6]>)<\/p>/gm, '$1');
    html = html.replace(/<p>(<table)/gm, '$1');
    html = html.replace(/(<\/table>)<\/p>/gm, '$1');
    html = html.replace(/<p>(<ul>)/gm, '$1');
    html = html.replace(/(<\/ul>)<\/p>/gm, '$1');
    html = html.replace(/<p>(<blockquote>)/gm, '$1');
    html = html.replace(/(<\/blockquote>)<\/p>/gm, '$1');
    html = html.replace(/<p>(<hr>)<\/p>/gm, '$1');
    
    return html;
  };

  return (
    <TraceabilityTooltip traceabilityKey="markdown-support">
      <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        {/* Toolbar */}
        <Box sx={{ 
          p: 2, 
          borderBottom: '1px solid var(--nexus-border, #333)',
          bgcolor: 'var(--nexus-surface, #2d2d30)',
          display: 'flex',
          alignItems: 'center',
          gap: 1
        }}>
          <Typography variant="h6" sx={{ flexGrow: 1, color: 'var(--nexus-text, #fff)' }}>
            {filePath || 'Markdown Document'}
          </Typography>

          {/* Auto-save Status */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mr: 2 }}>
            {autoSaveStatus === 'saving' && (
              <>
                <LinearProgress sx={{ width: 40, height: 2 }} />
                <Typography variant="caption" sx={{ color: '#ff9800' }}>Saving...</Typography>
              </>
            )}
            {autoSaveStatus === 'saved' && (
              <Typography variant="caption" sx={{ color: '#4caf50' }}>Saved</Typography>
            )}
            {autoSaveStatus === 'error' && (
              <Typography variant="caption" sx={{ color: '#f44336' }}>Save Error</Typography>
            )}
          </Box>

          {/* View Mode Toggle */}
          {editMode && (
            <Box sx={{ display: 'flex', gap: 0.5 }}>
              <Chip 
                label="Edit" 
                size="small" 
                color={previewMode === 'edit' ? 'primary' : 'default'}
                onClick={() => setPreviewMode('edit')}
              />
              <Chip 
                label="Split" 
                size="small" 
                color={previewMode === 'split' ? 'primary' : 'default'}
                onClick={() => setPreviewMode('split')}
              />
              <Chip 
                label="Preview" 
                size="small" 
                color={previewMode === 'preview' ? 'primary' : 'default'}
                onClick={() => setPreviewMode('preview')}
              />
            </Box>
          )}

          {/* AI Features */}
          <TraceabilityTooltip traceabilityKey="ai-edit-assist">
            <Tooltip title="AI ASSIST">
              <IconButton 
                size="small" 
                onClick={() => setAiAssistOpen(true)}
                sx={{ color: 'var(--nexus-text, #fff)' }}
              >
                <Psychology />
              </IconButton>
            </Tooltip>
          </TraceabilityTooltip>

          <Tooltip title="AI IMPROVE Selected Text">
            <IconButton 
              size="small" 
              onClick={() => setAiImproveDialog(true)}
              disabled={!selectedText}
              sx={{ color: selectedText ? '#4caf50' : 'var(--nexus-text-secondary, #888)' }}
            >
              <AutoAwesome />
            </IconButton>
          </Tooltip>

          {/* Edit/Save Controls */}
          {!readOnly && (
            <>
              {!editMode ? (
                <Button
                  startIcon={<Edit />}
                  onClick={() => setEditMode(true)}
                  sx={{ color: 'var(--nexus-text, #fff)' }}
                >
                  Edit
                </Button>
              ) : (
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button
                    startIcon={<Save />}
                    onClick={handleSave}
                    variant="contained"
                    size="small"
                    sx={{ bgcolor: '#4caf50' }}
                  >
                    Save
                  </Button>
                  <Button
                    startIcon={<Cancel />}
                    onClick={() => {
                      setEditMode(false);
                      setMarkdownContent(content);
                      setUnsavedChanges(false);
                    }}
                    size="small"
                    sx={{ color: 'var(--nexus-text, #fff)' }}
                  >
                    Cancel
                  </Button>
                </Box>
              )}
            </>
          )}
        </Box>

        {/* Markdown Formatting Toolbar */}
        {editMode && (
          <Box sx={{ 
            p: 1, 
            borderBottom: '1px solid var(--nexus-border, #333)',
            bgcolor: 'var(--nexus-surface, #2d2d30)',
            display: 'flex',
            gap: 0.5,
            flexWrap: 'wrap'
          }}>
            <Tooltip title="Bold"><IconButton size="small" onClick={() => insertMarkdown('**', '**')}><FormatBold fontSize="small" /></IconButton></Tooltip>
            <Tooltip title="Italic"><IconButton size="small" onClick={() => insertMarkdown('*', '*')}><FormatItalic fontSize="small" /></IconButton></Tooltip>
            <Tooltip title="Code"><IconButton size="small" onClick={() => insertMarkdown('`', '`')}><Code fontSize="small" /></IconButton></Tooltip>
            <Tooltip title="Quote"><IconButton size="small" onClick={() => insertMarkdown('> ')}><FormatQuote fontSize="small" /></IconButton></Tooltip>
            <Tooltip title="List"><IconButton size="small" onClick={() => insertMarkdown('- ')}><List fontSize="small" /></IconButton></Tooltip>
            <Tooltip title="Link"><IconButton size="small" onClick={() => insertMarkdown('[', '](url)')}><Link fontSize="small" /></IconButton></Tooltip>
            <Tooltip title="Image"><IconButton size="small" onClick={() => insertMarkdown('![alt](', ')')}><Image fontSize="small" /></IconButton></Tooltip>
            <Tooltip title="Table"><IconButton size="small" onClick={() => insertMarkdown('| Header | Header |\n|--------|--------|\n| Cell | Cell |')}><TableChart fontSize="small" /></IconButton></Tooltip>
          </Box>
        )}

        {/* Content Area */}
        <Box sx={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
          {/* Editor */}
          {editMode && (previewMode === 'edit' || previewMode === 'split') && (
            <Box sx={{ 
              flex: previewMode === 'split' ? 1 : '100%', 
              borderRight: previewMode === 'split' ? '1px solid var(--nexus-border, #333)' : 'none'
            }}>
              <TextField
                ref={textareaRef}
                multiline
                fullWidth
                value={markdownContent}
                onChange={(e) => handleContentChange(e.target.value)}
                onSelect={handleTextSelection}
                placeholder="Write your markdown documentation here..."
                sx={{
                  height: '100%',
                  '& .MuiInputBase-root': {
                    height: '100%',
                    alignItems: 'flex-start',
                    fontFamily: 'monospace',
                    fontSize: '14px',
                    color: 'var(--nexus-text, #fff)',
                    bgcolor: 'var(--nexus-background, #1e1e1e)',
                  },
                  '& .MuiInputBase-input': {
                    height: '100% !important',
                    overflow: 'auto !important'
                  }
                }}
              />
            </Box>
          )}

          {/* Preview */}
          {(previewMode === 'preview' || previewMode === 'split') && (
            <Box 
              ref={previewRef}
              sx={{ 
                flex: previewMode === 'split' ? 1 : '100%',
                p: 2,
                overflow: 'auto',
                bgcolor: 'var(--nexus-background, #1e1e1e)',
                color: 'var(--nexus-text, #fff)',
                '& h1, & h2, & h3, & h4': { color: 'var(--nexus-text, #fff)', mb: 1 },
                '& p': { mb: 1 },
                '& code': { 
                  bgcolor: 'var(--nexus-surface, #2d2d30)', 
                  p: 0.5, 
                  borderRadius: 1,
                  fontFamily: 'monospace'
                },
                '& .markdown-table': {
                  width: '100%',
                  borderCollapse: 'collapse',
                  mb: 2,
                  border: '1px solid var(--nexus-border, #333)'
                },
                '& .markdown-table th': {
                  bgcolor: 'var(--nexus-surface, #2d2d30)',
                  color: 'var(--nexus-text, #fff)',
                  p: 1,
                  border: '1px solid var(--nexus-border, #333)',
                  fontWeight: 600,
                  fontSize: '0.9rem'
                },
                '& .markdown-table td': {
                  p: 1,
                  border: '1px solid var(--nexus-border, #333)',
                  color: 'var(--nexus-text, #fff)',
                  fontSize: '0.85rem'
                },
                '& .markdown-table tr:nth-of-type(even)': {
                  bgcolor: 'rgba(255, 255, 255, 0.02)'
                },
                '& pre': {
                  bgcolor: 'var(--nexus-surface, #2d2d30)',
                  p: 2,
                  borderRadius: 1,
                  overflow: 'auto',
                  fontFamily: 'monospace'
                },
                '& blockquote': {
                  borderLeft: '4px solid #4caf50',
                  pl: 2,
                  ml: 0,
                  color: 'var(--nexus-text-secondary, #cccccc)',
                  fontStyle: 'italic'
                },
                '& ul, & ol': {
                  pl: 3,
                  mb: 1
                },
                '& li': {
                  mb: 0.5
                },
                '& hr': {
                  border: 'none',
                  borderTop: '1px solid var(--nexus-border, #333)',
                  my: 2
                }
              }}
              dangerouslySetInnerHTML={{ __html: renderMarkdown(markdownContent) }}
            />
          )}

          {/* Read-only view */}
          {!editMode && (
            <Box sx={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
              {/* Raw Markdown (Read-only) */}
              <Box sx={{ 
                flex: 1, 
                borderRight: '1px solid var(--nexus-border, #333)',
                overflow: 'hidden'
              }}>
                <Box sx={{ 
                  p: 1, 
                  borderBottom: '1px solid var(--nexus-border, #333)',
                  bgcolor: 'var(--nexus-surface, #2d2d30)',
                  color: 'var(--nexus-text-secondary, #cccccc)',
                  fontSize: '0.8rem',
                  fontWeight: 600
                }}>
                  MARKDOWN SOURCE
                </Box>
                <Box sx={{
                  p: 2,
                  height: 'calc(100% - 40px)',
                  overflow: 'auto',
                  bgcolor: 'var(--nexus-background, #1e1e1e)',
                  color: 'var(--nexus-text, #fff)',
                  fontFamily: 'monospace',
                  fontSize: '14px',
                  whiteSpace: 'pre-wrap'
                }}>
                  {markdownContent}
                </Box>
              </Box>

              {/* HTML Preview */}
              <Box sx={{ 
                flex: 1,
                overflow: 'hidden'
              }}>
                <Box sx={{ 
                  p: 1, 
                  borderBottom: '1px solid var(--nexus-border, #333)',
                  bgcolor: 'var(--nexus-surface, #2d2d30)',
                  color: 'var(--nexus-text-secondary, #cccccc)',
                  fontSize: '0.8rem',
                  fontWeight: 600
                }}>
                  HTML PREVIEW
                </Box>
                <Box 
                  sx={{ 
                    p: 2,
                    height: 'calc(100% - 40px)',
                    overflow: 'auto',
                    bgcolor: 'var(--nexus-background, #1e1e1e)',
                    color: 'var(--nexus-text, #fff)',
                    '& h1, & h2, & h3, & h4': { color: 'var(--nexus-text, #fff)', mb: 1 },
                    '& p': { mb: 1 },
                    '& code': { 
                      bgcolor: 'var(--nexus-surface, #2d2d30)', 
                      p: 0.5, 
                      borderRadius: 1,
                      fontFamily: 'monospace'
                    },
                    '& .markdown-table': {
                      width: '100%',
                      borderCollapse: 'collapse',
                      mb: 2,
                      border: '1px solid var(--nexus-border, #333)'
                    },
                    '& .markdown-table th': {
                      bgcolor: 'var(--nexus-surface, #2d2d30)',
                      color: 'var(--nexus-text, #fff)',
                      p: 1,
                      border: '1px solid var(--nexus-border, #333)',
                      fontWeight: 600,
                      fontSize: '0.9rem'
                    },
                    '& .markdown-table td': {
                      p: 1,
                      border: '1px solid var(--nexus-border, #333)',
                      color: 'var(--nexus-text, #fff)',
                      fontSize: '0.85rem'
                    },
                    '& .markdown-table tr:nth-of-type(even)': {
                      bgcolor: 'rgba(255, 255, 255, 0.02)'
                    },
                    '& pre': {
                      bgcolor: 'var(--nexus-surface, #2d2d30)',
                      p: 2,
                      borderRadius: 1,
                      overflow: 'auto',
                      fontFamily: 'monospace'
                    },
                    '& blockquote': {
                      borderLeft: '4px solid #4caf50',
                      pl: 2,
                      ml: 0,
                      color: 'var(--nexus-text-secondary, #cccccc)',
                      fontStyle: 'italic'
                    },
                    '& ul, & ol': {
                      pl: 3,
                      mb: 1
                    },
                    '& li': {
                      mb: 0.5
                    },
                    '& hr': {
                      border: 'none',
                      borderTop: '1px solid var(--nexus-border, #333)',
                      my: 2
                    }
                  }}
                  dangerouslySetInnerHTML={{ __html: renderMarkdown(markdownContent) }}
                />
              </Box>
            </Box>
          )}
        </Box>

        {/* AI ASSIST Dialog */}
        <Dialog open={aiAssistOpen} onClose={() => setAiAssistOpen(false)} maxWidth="md" fullWidth>
          <DialogTitle>🤖 AI ASSIST - Markdown Documentation</DialogTitle>
          <DialogContent>
            <TextField
              fullWidth
              multiline
              rows={3}
              placeholder="How can AI help with your documentation? (e.g., 'Add examples for this API', 'Improve this section', 'Create a table of contents')"
              sx={{ mb: 2 }}
              onKeyPress={(e) => {
                if (e.key === 'Enter' && e.ctrlKey) {
                  handleAiAssist(e.target.value);
                }
              }}
            />
            {aiLoading && <LinearProgress sx={{ mb: 2 }} />}
            {aiSuggestion && (
              <Alert severity="info" sx={{ mb: 2 }}>
                <Typography variant="body2">{aiSuggestion}</Typography>
              </Alert>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setAiAssistOpen(false)}>Close</Button>
          </DialogActions>
        </Dialog>

        {/* AI IMPROVE Dialog */}
        <Dialog open={aiImproveDialog} onClose={() => setAiImproveDialog(false)} maxWidth="sm" fullWidth>
          <DialogTitle>✨ AI IMPROVE - Selected Text</DialogTitle>
          <DialogContent>
            <Typography variant="body2" sx={{ mb: 2, p: 1, bgcolor: '#f5f5f5', borderRadius: 1 }}>
              "{selectedText}"
            </Typography>
            <Typography variant="body2" sx={{ mb: 2 }}>
              How would you like to improve this text?
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              <Button onClick={() => handleAiImprove('general')} disabled={aiLoading}>General Improvement</Button>
              <Button onClick={() => handleAiImprove('clarity')} disabled={aiLoading}>Clarity</Button>
              <Button onClick={() => handleAiImprove('technical')} disabled={aiLoading}>Technical Detail</Button>
              <Button onClick={() => handleAiImprove('structure')} disabled={aiLoading}>Structure</Button>
              <Button onClick={() => handleAiImprove('grammar')} disabled={aiLoading}>Grammar</Button>
            </Box>
            {aiLoading && <LinearProgress sx={{ mt: 2 }} />}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setAiImproveDialog(false)}>Cancel</Button>
          </DialogActions>
        </Dialog>
      </Box>
    </TraceabilityTooltip>
  );
};

export default MarkdownViewer;