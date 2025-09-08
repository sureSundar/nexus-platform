# NEXUS MarkdownViewer Component Documentation (NEXUS-MD-001)

## 1. Overview
**Document ID:** NEXUS-MD-001  
**Version:** 1.0  
**Date:** August 15, 2025  
**Component:** MarkdownViewer  
**Location:** src/components/MarkdownViewer.jsx  
**Traceability:** markdown-support, ai-edit-assist

## 2. Component Description
The MarkdownViewer component provides comprehensive markdown editing and rendering capabilities within the NEXUS IDE, featuring AI-powered assistance for documentation enhancement and split-view editing.

## 3. Key Features

### 3.1 Split-View Editing
- **Source View**: Raw markdown content with syntax highlighting
- **Preview View**: Real-time HTML rendering with dark theme styling
- **Split Mode**: Side-by-side markdown source and HTML preview
- **Dynamic Mode Switching**: Edit, Preview, Split modes

### 3.2 AI Integration
- **AI ASSIST**: General documentation assistance and content generation
- **AI IMPROVE**: Selected text enhancement with multiple improvement types:
  - General improvement for clarity and completeness
  - Clarity-focused enhancements
  - Technical detail additions
  - Structure and organization improvements
  - Grammar and formatting corrections

### 3.3 Auto-Save Functionality
- **Real-time Saving**: Auto-saves changes every 2 seconds
- **Status Indicators**: Visual feedback for save status (saving, saved, error)
- **Unsaved Changes Tracking**: Prevents data loss

### 3.4 Markdown Features Support
- **Headers**: H1-H4 with proper styling
- **Text Formatting**: Bold, italic, combined formatting
- **Code Blocks**: Syntax-highlighted code blocks and inline code
- **Tables**: Full table support with professional dark theme styling
- **Lists**: Ordered and unordered lists
- **Links and Images**: External links and embedded images
- **Blockquotes**: Styled quotations
- **Horizontal Rules**: Section dividers

### 3.5 Formatting Toolbar
Quick access buttons for:
- Bold (**text**)
- Italic (*text*)
- Inline code (`text`)
- Blockquotes (> text)
- Lists (- item)
- Links ([text](url))
- Images (![alt](url))
- Tables (with header structure)

## 4. Technical Implementation

### 4.1 File Structure
```
src/components/MarkdownViewer.jsx
├── React Hooks (useState, useEffect, useRef)
├── Material-UI Components
├── AI Service Integration
└── Traceability Integration
```

### 4.2 Key Functions
- `renderMarkdown()`: Enhanced markdown-to-HTML conversion with table support
- `handleAiAssist()`: AI-powered content assistance
- `handleAiImprove()`: AI-driven text enhancement
- `insertMarkdown()`: Toolbar formatting functions
- `handleTextSelection()`: Selected text capture for AI IMPROVE

### 4.3 Dependencies
- React 18+
- Material-UI (@mui/material, @mui/icons-material)
- UniversalAIService (AI integration)
- TraceabilityTooltip (traceability system)

## 5. Usage Examples

### 5.1 Basic Usage
```jsx
<MarkdownViewer 
  content="# Welcome\nThis is markdown content"
  filePath="/docs/example.md"
  onSave={handleSave}
  onUpdate={handleUpdate}
  readOnly={false}
/>
```

### 5.2 Read-Only Mode
```jsx
<MarkdownViewer 
  content={documentContent}
  filePath={filePath}
  readOnly={true}
/>
```

## 6. AI Enhancement Workflow

### 6.1 AI ASSIST Process
1. User clicks AI ASSIST button
2. Dialog opens with prompt input
3. AI analyzes current document context
4. Suggestions provided for content improvement
5. User can implement suggestions manually

### 6.2 AI IMPROVE Process
1. User selects text in editor
2. AI IMPROVE button becomes active
3. User chooses improvement type
4. AI processes selected text with context
5. Improved text automatically replaces selection

## 7. Integration Points

### 7.1 NEXUS IDE Integration
- Integrated into NexusIDE.jsx (lines 1725-1763)
- Supports challenge-based file structure
- Works with ChallengeFileExplorer for file navigation

### 7.2 Traceability System
- Full traceability support with hover tooltips
- Requirements mapping for markdown features
- Component-level traceability tracking

## 8. Styling and Theming

### 8.1 Dark Theme Support
- CSS variables for consistent theming
- Professional table styling with borders and alternating rows
- Syntax highlighting for code blocks
- Proper contrast ratios for accessibility

### 8.2 Responsive Design
- Flexible layout adapting to container size
- Split-view responsive behavior
- Mobile-friendly touch interactions

## 9. Performance Considerations
- Debounced auto-save (2-second delay)
- Efficient re-rendering with React hooks
- Optimized markdown parsing for large documents
- Memory-efficient text selection handling

## 10. Future Enhancements
- Live collaboration support
- Advanced syntax highlighting
- Plugin architecture for custom markdown extensions
- Version history and diff visualization
- Export to multiple formats (PDF, DOCX, etc.)

## 11. Traceability References
| Feature | Traceability Code | Implementation |
|---------|------------------|----------------|
| Markdown Support | markdown-support | Core component functionality |
| AI Edit Assist | ai-edit-assist | AI ASSIST and AI IMPROVE features |
| Split View Editing | N/A | Read-only and edit modes |
| Auto-save | N/A | Real-time content persistence |

## 12. Version History
| Version | Date | Author | Changes |
|---------|------|--------|------------|
| 1.0 | 2025-08-15 | NEXUS Team | Initial implementation with AI features |