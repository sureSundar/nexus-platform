# NEXUS ChallengeFileExplorer Component Documentation (NEXUS-CFE-001)

## 1. Overview
**Document ID:** NEXUS-CFE-001  
**Version:** 1.0  
**Date:** August 15, 2025  
**Component:** ChallengeFileExplorer  
**Location:** src/components/ChallengeFileExplorer.jsx  
**Traceability:** nexus-ide-explorer

## 2. Component Description
The ChallengeFileExplorer component provides a hierarchical file tree view organized by challenge ID structure, enabling users to navigate and access files within the NEXUS Platform's challenge-based organization system.

## 3. File Structure Organization

### 3.1 Challenge-Based Hierarchy
```
cid_1_nexus_platform/
└── [user_id]/
    ├── docs/        # Documentation files
    ├── data/        # Data files and datasets
    ├── src/         # Source code files
    └── backend/     # Backend/server files
```

### 3.2 Supported File Types
- **Markdown**: .md files with special MD chip indicator
- **JavaScript/JSX**: .js, .jsx files with yellow color coding
- **Python**: .py files with blue color coding
- **Database**: .db files with purple color coding
- **JSON**: .json files with orange color coding
- **Directories**: Folder structures with expansion capability

## 4. Key Features

### 4.1 Dynamic File Loading
- **Real-time API Integration**: Fetches actual file structure from backend
- **Error Handling**: Graceful fallback when backend is unavailable
- **Connection Status**: Visual indicators for loading errors
- **Auto-refresh**: Reloads structure when user context changes

### 4.2 Interactive Navigation
- **Expandable Tree**: Collapsible folder hierarchy
- **File Selection**: Click to open files in NEXUS IDE
- **Context Menu**: Right-click for file operations
- **Visual Feedback**: Hover states and selection highlighting

### 4.3 File Type Recognition
- **Icon Mapping**: Type-specific icons for different file categories
- **Color Coding**: Visual distinction between file types
- **Special Indicators**: Markdown files get special "MD" chip
- **File Count Display**: Shows number of items in each folder

### 4.4 Tooltip Information
Comprehensive tooltips showing:
- Full file name
- File type and category
- Challenge ID association
- Owner/user information
- File path details

## 5. Technical Implementation

### 5.1 API Integration
```javascript
// Backend Endpoints
GET /api/challenge-structure/{challenge_id}/{user_id}
GET /api/challenge-file/{challenge_id}/{user_id}/{file_type}/{file_name}
```

### 5.2 State Management
- `expandedNodes`: Tracks which folders are expanded
- `challengeFiles`: Stores the loaded file structure
- Dynamic loading with useEffect hooks

### 5.3 File Opening Process
1. User clicks on file
2. Component fetches file content via API
3. Creates file-like challenge object
4. Passes to parent onChallengeOpen handler
5. File opens in appropriate viewer (MarkdownViewer for .md files)

## 6. Component Props

### 6.1 Required Props
```javascript
{
  user: Object,                    // Current user context
  projects: Array,                 // Active projects list
  selectedChallenge: Object,       // Currently selected item
  onChallengeOpen: Function,       // File opening handler
  onContextMenu: Function,         // Right-click handler
  getDomainIcon: Function,         // Icon resolver
  getStatusColor: Function         // Color resolver
}
```

### 6.2 File Object Structure
```javascript
{
  id: "file-[timestamp]",
  name: "filename.ext",
  type: "markdown-document" | "file",
  content: "file content",
  domain: "Challenge Files",
  status: "file",
  filePath: "full/path/to/file",
  fileType: "docs|data|src|backend",
  challengeId: "cid_1_nexus_platform",
  userId: "username",
  created_at: "ISO timestamp",
  created_by: "username"
}
```

## 7. Visual Design

### 7.1 Folder Type Colors
- **docs/**: Green (#4caf50) - Documentation
- **data/**: Purple (#9c27b0) - Data files
- **src/**: Yellow (#ffeb3b) - Source code
- **backend/**: Red-orange (#ff5722) - Backend files

### 7.2 File Type Colors
- **Markdown**: Green (#4caf50)
- **JavaScript**: Yellow (#ffeb3b)
- **Python**: Blue (#2196f3)
- **Database**: Purple (#9c27b0)
- **JSON**: Orange (#ff9800)
- **Default**: Light gray (#cccccc)

### 7.3 Visual States
- **Normal**: Default appearance
- **Hover**: Subtle background highlight
- **Selected**: Blue background (#094771)
- **Expanded**: ExpandMore icon rotation

## 8. Integration Points

### 8.1 NEXUS IDE Integration
- Integrated into NexusIDE main component
- Works alongside traditional challenge explorer
- Provides file-based navigation complementing challenge-based workflow

### 8.2 Backend API Integration
- FastAPI endpoints for file structure and content
- Proper error handling and fallback mechanisms
- Base64 encoding support for binary files

### 8.3 MarkdownViewer Integration
- Automatically opens .md files in MarkdownViewer
- Passes file content and metadata
- Supports AI ASSIST/IMPROVE features for documentation

## 9. Error Handling

### 9.1 Network Errors
- Connection timeout handling
- Graceful degradation when backend unavailable
- User-friendly error messages

### 9.2 File System Errors
- Missing file/directory handling
- Permission error management
- Invalid file type handling

### 9.3 Fallback Mechanisms
- Mock data when API fails
- Informative error states
- Retry capabilities

## 10. Performance Considerations

### 10.1 Lazy Loading
- Files loaded only when requested
- Structure cached after initial load
- Minimal API calls for navigation

### 10.2 Memory Management
- Efficient component re-rendering
- Proper cleanup of event listeners
- Optimized state updates

## 11. Accessibility Features
- Keyboard navigation support
- Screen reader compatible
- High contrast color schemes
- Focus management

## 12. Usage Examples

### 12.1 Basic Integration
```jsx
<ChallengeFileExplorer
  user={currentUser}
  projects={userProjects}
  selectedChallenge={activeChallenge}
  onChallengeOpen={handleFileOpen}
  onContextMenu={handleContextMenu}
  getDomainIcon={getDomainIcon}
  getStatusColor={getStatusColor}
/>
```

### 12.2 File Opening Handler
```javascript
const handleFileOpen = (fileChallenge) => {
  if (fileChallenge.type === 'markdown-document') {
    // Opens in MarkdownViewer
    setActiveMarkdownFile(fileChallenge);
  } else {
    // Opens in appropriate viewer
    setActiveFile(fileChallenge);
  }
};
```

## 13. Future Enhancements
- Drag and drop file operations
- Multi-file selection
- Advanced search and filtering
- File versioning and history
- Real-time collaboration indicators
- Custom file type plugins

## 14. Traceability References
| Feature | Traceability Code | Implementation |
|---------|------------------|----------------|
| File Explorer | nexus-ide-explorer | Core navigation functionality |
| Challenge Structure | N/A | Hierarchical organization |
| Dynamic Loading | N/A | API-based file system integration |

## 15. Version History
| Version | Date | Author | Changes |
|---------|------|--------|------------|
| 1.0 | 2025-08-15 | NEXUS Team | Initial implementation with API integration |