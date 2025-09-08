/**
 * NEXUS Platform - Challenge File Explorer Component
 * Displays files organized by Challenge ID structure:
 * cid_1_nexus_platform/suresundar/{docs,data,src,backend}
 */

import React, { useState, useEffect } from 'react';
import {
  Box,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Collapse,
  IconButton,
  Tooltip,
  Typography,
  Chip
} from '@mui/material';
import {
  ExpandMore,
  ChevronRight,
  AccountCircle,
  Assignment,
  Folder,
  Description,
  Code,
  Storage,
  Settings,
  FileCopy,
  FolderOpen
} from '@mui/icons-material';
import TraceabilityTooltip from '../sprint1/components/TraceabilityTooltip';
import { getPhaseInfo, getStageColor, getPhaseProgress } from '../constants/lifecyclePhases';

const ChallengeFileExplorer = ({ 
  user, 
  projects, 
  selectedChallenge, 
  onChallengeOpen, 
  onContextMenu,
  getDomainIcon,
  getStatusColor 
}) => {
  const [expandedNodes, setExpandedNodes] = useState({
    'cid_1_nexus_platform': true,
    [`cid_1_nexus_platform/${user?.username || 'suresundar'}`]: true
  });
  
  const [challengeFiles, setChallengeFiles] = useState({});

  // Load actual file structure from the challenge directory via API
  useEffect(() => {
    const loadFileStructure = async () => {
      try {
        // Extract challenge ID and user from challenge data
        const challengeId = selectedChallenge?.id;
        if (!challengeId) {
          console.warn('No challenge selected for file exploration');
          return;
        }
        
        // Extract username from challenge or use default
        let userId = user?.username;
        if (challengeId === 'cid_1_nexus_platform') {
          userId = 'suresundar';
        } else if (challengeId === 'cid_2_health_ai_platform') {
          userId = 'drsmith';
        } else if (challengeId === 'cid_3_education_platform') {
          userId = 'profallen';
        } else {
          userId = user?.username || 'user';
        }
        
        console.log(`📁 Loading file structure for ${challengeId}/${userId}...`);
        
        const response = await fetch(`http://localhost:8000/api/challenge-structure/${challengeId}/${userId}`);
        
        if (response.ok) {
          const data = await response.json();
          console.log('📁 File structure loaded:', data.structure);
          setChallengeFiles(data.structure);
        } else {
          console.error('❌ Failed to load file structure:', response.status);
          // Fallback to empty structure
          setChallengeFiles({
            docs: ['Error loading files'],
            data: ['Error loading files'],
            src: ['Error loading files'],
            backend: ['Error loading files']
          });
        }
      } catch (error) {
        console.error('❌ Error loading challenge file structure:', error);
        // Fallback to loading state
        setChallengeFiles({
          docs: ['Connection error - check backend'],
          data: ['Connection error - check backend'],
          src: ['Connection error - check backend'],
          backend: ['Connection error - check backend']
        });
      }
    };

    loadFileStructure();
  }, [user, selectedChallenge]);

  const handleToggleExpand = (nodeId) => {
    setExpandedNodes(prev => ({
      ...prev,
      [nodeId]: !prev[nodeId]
    }));
  };

  const handleFileOpen = async (fileName, fileType, filePath) => {
    // Create a file-like challenge object for opening
    let fileContent = '';
    
    try {
      const challengeId = 'cid_1_nexus_platform';
      const userId = user?.username || 'suresundar';
      
      console.log(`📄 Loading file content: ${fileName} from ${fileType}`);
      
      // Try to load actual file content from API
      const response = await fetch(`http://localhost:8000/api/challenge-file/${challengeId}/${userId}/${fileType}/${fileName}`);
      
      if (response.ok) {
        const data = await response.json();
        fileContent = data.content;
        console.log(`📄 File content loaded successfully: ${fileName}`);
      } else {
        console.error(`❌ Failed to load file content: ${response.status}`);
        fileContent = `# ${fileName}\n\n*Error loading file content from server*\n\nFile path: ${filePath}\nError: ${response.status} ${response.statusText}`;
      }
    } catch (error) {
      console.error('❌ Error loading file content:', error);
      
      // Fallback content based on file type
      if (fileName.endsWith('.md')) {
        fileContent = `# ${fileName.replace('.md', '').replace(/_/g, ' ')}\n\n*File exists but content could not be loaded*\n\nFile path: ${filePath}\nError: ${error.message}\n\n## Note\nThis file is part of the NEXUS Platform challenge structure. You can edit it using AI ASSIST and AI IMPROVE features once the connection is restored.`;
      } else {
        fileContent = `// ${fileName}\n// File type: ${fileType}\n// Path: ${filePath}\n// Error: ${error.message}\n\n// File content could not be loaded`;
      }
    }

    const fileChallenge = {
      id: `file-${Date.now()}`,
      name: fileName,
      type: fileName.endsWith('.md') ? 'markdown-document' : 'file',
      content: fileContent,
      domain: 'Challenge Files',
      status: 'file',
      filePath: filePath,
      fileType: fileType,
      challengeId: 'cid_1_nexus_platform',
      userId: user?.username || 'suresundar',
      created_at: new Date().toISOString(),
      created_by: user?.username || 'You'
    };
    
    onChallengeOpen(fileChallenge);
  };

  const getFileTypeIcon = (fileName, fileType) => {
    if (fileName.endsWith('.md')) return <Description fontSize="small" />;
    if (fileName.endsWith('.js') || fileName.endsWith('.jsx')) return <Code fontSize="small" />;
    if (fileName.endsWith('.py')) return <Code fontSize="small" />;
    if (fileName.endsWith('.db')) return <Storage fontSize="small" />;
    if (fileName.endsWith('.json')) return <Settings fontSize="small" />;
    if (fileName.includes('/') || !fileName.includes('.')) return <Folder fontSize="small" />;
    return <FileCopy fontSize="small" />;
  };

  const getFileTypeColor = (fileName, fileType) => {
    if (fileName.endsWith('.md')) return '#4caf50';
    if (fileName.endsWith('.js') || fileName.endsWith('.jsx')) return '#ffeb3b';
    if (fileName.endsWith('.py')) return '#2196f3';
    if (fileName.endsWith('.db')) return '#9c27b0';
    if (fileName.endsWith('.json')) return '#ff9800';
    return '#cccccc';
  };

  const challengeId = 'cid_1_nexus_platform';
  const userId = user?.username || 'suresundar';
  const isExpanded = (nodeId) => expandedNodes[nodeId];

  return (
    <TraceabilityTooltip traceabilityKey="nexus-ide-explorer">
      <Box>
        {/* Challenge Root Node */}
        <ListItem sx={{ py: 0.5, px: 1 }}>
          <ListItemIcon sx={{ minWidth: 32 }}>
            <IconButton 
              size="small" 
              onClick={() => handleToggleExpand(challengeId)}
              sx={{ color: '#cccccc' }}
            >
              {isExpanded(challengeId) ? <ExpandMore fontSize="small" /> : <ChevronRight fontSize="small" />}
            </IconButton>
          </ListItemIcon>
          <ListItemIcon sx={{ minWidth: 32, color: '#4caf50' }}>
            <Assignment fontSize="small" />
          </ListItemIcon>
          <ListItemText 
            primary={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography 
                  variant="body2" 
                  sx={{ 
                    fontWeight: 600, 
                    color: '#4caf50',
                    cursor: 'pointer',
                    '&:hover': { textDecoration: 'underline' }
                  }}
                  onClick={() => {
                    // Create challenge object and open in editor mode using selectedChallenge data
                    const challengeToEdit = {
                      id: challengeId,
                      name: selectedChallenge?.name || challengeId,
                      domain: selectedChallenge?.domain?.toLowerCase() || 'technology',
                      type: 'challenge',
                      lifecycle_phase: selectedChallenge?.lifecycle_phase
                    };
                    // Call the parent's challenge open handler with editor mode
                    onChallengeOpen && onChallengeOpen(challengeToEdit, 'editor');
                  }}
                  title={`Click to open ETVX Gates Editor for ${selectedChallenge?.name || challengeId}`}
                >
                  {challengeId}
                </Typography>
                <Chip 
                  label={`${selectedChallenge?.domain || 'Technology'} Challenge`} 
                  size="small" 
                  sx={{ bgcolor: 'rgba(76, 175, 80, 0.2)', color: '#4caf50', fontSize: '0.7rem', height: 18 }} 
                />
              </Box>
            }
            primaryTypographyProps={{ fontSize: '0.85rem' }} 
          />
        </ListItem>

        <Collapse in={isExpanded(challengeId)} timeout="auto" unmountOnExit>
          {/* User Node */}
          <ListItem sx={{ py: 0.5, px: 1, pl: 3 }}>
            <ListItemIcon sx={{ minWidth: 32 }}>
              <IconButton 
                size="small" 
                onClick={() => handleToggleExpand(`${challengeId}/${userId}`)}
                sx={{ color: '#cccccc' }}
              >
                {isExpanded(`${challengeId}/${userId}`) ? <ExpandMore fontSize="small" /> : <ChevronRight fontSize="small" />}
              </IconButton>
            </ListItemIcon>
            <ListItemIcon sx={{ minWidth: 32, color: '#2196f3' }}>
              <AccountCircle fontSize="small" />
            </ListItemIcon>
            <ListItemText 
              primary={userId}
              primaryTypographyProps={{ fontSize: '0.85rem', fontWeight: 500, color: '#2196f3' }} 
            />
          </ListItem>

          <Collapse in={isExpanded(`${challengeId}/${userId}`)} timeout="auto" unmountOnExit>
            {/* File Type Folders */}
            {Object.entries(challengeFiles).map(([folderType, files]) => {
              const folderNodeId = `${challengeId}/${userId}/${folderType}`;
              const folderIcons = {
                docs: <Description fontSize="small" />,
                data: <Storage fontSize="small" />,
                src: <Code fontSize="small" />,
                backend: <Settings fontSize="small" />
              };
              const folderColors = {
                docs: '#4caf50',
                data: '#9c27b0', 
                src: '#ffeb3b',
                backend: '#ff5722'
              };

              return (
                <Box key={folderType}>
                  <ListItem sx={{ py: 0.25, px: 1, pl: 5 }}>
                    <ListItemIcon sx={{ minWidth: 32 }}>
                      <IconButton 
                        size="small" 
                        onClick={() => handleToggleExpand(folderNodeId)}
                        sx={{ color: '#cccccc' }}
                      >
                        {isExpanded(folderNodeId) ? <ExpandMore fontSize="small" /> : <ChevronRight fontSize="small" />}
                      </IconButton>
                    </ListItemIcon>
                    <ListItemIcon sx={{ minWidth: 32, color: folderColors[folderType] }}>
                      {folderIcons[folderType]}
                    </ListItemIcon>
                    <ListItemText 
                      primary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography variant="body2" sx={{ fontWeight: 500, color: folderColors[folderType] }}>
                            {folderType}/
                          </Typography>
                          <Chip 
                            label={`${files.length} items`} 
                            size="small" 
                            sx={{ 
                              bgcolor: `${folderColors[folderType]}20`, 
                              color: folderColors[folderType], 
                              fontSize: '0.65rem', 
                              height: 16 
                            }} 
                          />
                        </Box>
                      }
                      primaryTypographyProps={{ fontSize: '0.8rem' }} 
                    />
                  </ListItem>

                  <Collapse in={isExpanded(folderNodeId)} timeout="auto" unmountOnExit>
                    {/* Files in folder */}
                    {files.map((fileName, index) => (
                      <Tooltip 
                        key={`${folderType}-${index}`}
                        title={
                          <Box sx={{ p: 1 }}>
                            <Box sx={{ fontWeight: 600, mb: 0.5 }}>{fileName}</Box>
                            <Box sx={{ fontSize: '0.75rem', color: '#bbb' }}>Type: {folderType}</Box>
                            <Box sx={{ fontSize: '0.75rem', color: '#bbb' }}>Challenge: {challengeId}</Box>
                            <Box sx={{ fontSize: '0.75rem', color: '#bbb' }}>Owner: {userId}</Box>
                          </Box>
                        }
                        arrow 
                        placement="right"
                      >
                        <ListItem 
                          component="button"
                          onClick={() => handleFileOpen(fileName, folderType, `${challengeId}/${userId}/${folderType}/${fileName}`)}
                          onContextMenu={(e) => onContextMenu(e, { 
                            name: fileName, 
                            type: 'file', 
                            fileType: folderType,
                            filePath: `${challengeId}/${userId}/${folderType}/${fileName}`
                          })}
                          sx={{ 
                            py: 0.25, 
                            px: 1, 
                            pl: 7,
                            '&:hover': { bgcolor: 'var(--nexus-surface, rgba(255,255,255,0.06))' },
                            bgcolor: selectedChallenge?.name === fileName ? '#094771' : 'transparent'
                          }}
                        >
                          <ListItemIcon sx={{ minWidth: 24, color: getFileTypeColor(fileName, folderType) }}>
                            {getFileTypeIcon(fileName, folderType)}
                          </ListItemIcon>
                          <ListItemText 
                            primary={
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, overflow: 'hidden' }}>
                                <Box component="span" sx={{ 
                                  whiteSpace: 'nowrap', 
                                  textOverflow: 'ellipsis', 
                                  overflow: 'hidden',
                                  fontSize: '0.75rem'
                                }}>
                                  {fileName}
                                </Box>
                                {fileName.endsWith('.md') && (
                                  <Chip 
                                    label="MD" 
                                    size="small" 
                                    sx={{ 
                                      bgcolor: 'rgba(76, 175, 80, 0.2)', 
                                      color: '#4caf50', 
                                      fontSize: '0.6rem', 
                                      height: 14,
                                      minWidth: 24
                                    }} 
                                  />
                                )}
                              </Box>
                            }
                            primaryTypographyProps={{ 
                              fontSize: '0.75rem', 
                              color: selectedChallenge?.name === fileName ? 'var(--nexus-text, #ffffff)' : 'var(--nexus-text-secondary, #cccccc)' 
                            }} 
                          />
                        </ListItem>
                      </Tooltip>
                    ))}
                  </Collapse>
                </Box>
              );
            })}
          </Collapse>
        </Collapse>

        {/* Regular challenges section */}
        <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          <Typography variant="caption" sx={{ px: 2, color: 'var(--nexus-text-secondary, #888)', fontWeight: 600 }}>
            ACTIVE CHALLENGES
          </Typography>
          
          {projects.flatMap(p => p.challenges).map((challenge, idx) => (
            <Tooltip 
              key={`challenge-${challenge.id || challenge.name || 'challenge'}-${idx}`} 
              arrow 
              placement="right" 
              title={
                <Box sx={{ p: 1 }}>
                  <Box sx={{ fontWeight: 600, mb: 0.5 }}>{challenge.name}</Box>
                  <Box sx={{ fontSize: '0.75rem', color: '#bbb' }}>Domain: {challenge.domain || 'Unknown'}</Box>
                  {challenge.status && (<Box sx={{ fontSize: '0.75rem', color: '#bbb' }}>Status: {challenge.status}</Box>)}
                  {challenge.lifecycle_phase && (
                    <Box sx={{ fontSize: '0.75rem', color: '#bbb', mt: 0.5 }}>
                      {(() => {
                        const phaseInfo = getPhaseInfo(challenge.lifecycle_phase);
                        return (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Chip 
                              size="small" 
                              label={`${phaseInfo.id} - ${phaseInfo.name}`}
                              sx={{ 
                                fontSize: '0.7rem',
                                height: 20,
                                bgcolor: phaseInfo.color,
                                color: '#333'
                              }}
                            />
                            <Typography variant="caption" sx={{ color: '#999' }}>
                              {phaseInfo.stage}
                            </Typography>
                          </Box>
                        );
                      })()}
                    </Box>
                  )}
                </Box>
              }
            >
              <ListItem 
                component="button" 
                onClick={() => onChallengeOpen(challenge)} 
                onContextMenu={(e) => onContextMenu(e, challenge)} 
                sx={{ 
                  py: 0.25, 
                  pl: 2, 
                  pr: 2, 
                  '&:hover': { bgcolor: 'var(--nexus-surface, rgba(255,255,255,0.06))' }, 
                  bgcolor: selectedChallenge?.id === challenge.id ? '#094771' : 'transparent' 
                }}
              >
                <ListItemIcon sx={{ minWidth: 24, color: '#cccccc' }}>
                  {getDomainIcon(challenge.domain)}
                </ListItemIcon>
                <ListItemText 
                  primary={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, overflow: 'hidden' }}>
                      <Box component="span" sx={{ 
                        display: 'inline-block', 
                        width: 6, 
                        height: 6, 
                        borderRadius: '50%', 
                        bgcolor: ({ success: '#4caf50', warning: '#ff9800', info: '#29b6f6', error: '#f44336', default: '#9e9e9e' })[getStatusColor(challenge.status)] || '#9e9e9e' 
                      }} />
                      <Box component="span" sx={{ whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                        {challenge.name}
                      </Box>
                    </Box>
                  } 
                  primaryTypographyProps={{ 
                    fontSize: '0.8rem', 
                    color: selectedChallenge?.id === challenge.id ? 'var(--nexus-text, #ffffff)' : 'var(--nexus-text-secondary, #cccccc)' 
                  }} 
                />
              </ListItem>
            </Tooltip>
          ))}
        </Box>
      </Box>
    </TraceabilityTooltip>
  );
};

export default ChallengeFileExplorer;