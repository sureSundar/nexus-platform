/**
 * NEXUS IDE - Universal Challenge Development Environment
 * Like VSCode, but for ANY domain, ANY idea, ANY problem
 * 
 * Challenge = File
 * Domain = Project
 * ETVX Gates = Build Pipeline
 */

import React, { useState, useEffect } from 'react';
import XSDChallengeCreator from './XSDChallengeCreator';
import ChallengeViewer from './ChallengeViewer';
import ChallengeEditor from './ChallengeEditor';
import ThemeSelector from './ThemeSelector';
import AIChatPanel from './AIChatPanel';
import AIChallengesSynthesizer from './AIChallengesSynthesizer';
import EventDashboard from './EventDashboard';
import NexusEconomyService from '../services/NexusEconomyService';
import { getTheme, applyThemeToElement } from '../themes/nexusThemes';
import challengeIdUtils from '../utils/challengeIdUtils';
import {
  Box,
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Tabs,
  Tab,
  Paper,
  Tooltip,
  Modal,
  Card,
  CardContent,
  Button,
  Divider,
  Chip,
  Avatar,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControlLabel,
  Switch,
  Badge
} from '@mui/material';
import {
  Menu as MenuIcon,
  Folder as FolderIcon,
  Description as FileIcon,
  Add as AddIcon,
  Settings as SettingsIcon,
  Palette as PaletteIcon,
  CalendarToday as CalendarIcon,
  Close as CloseIcon,
  SmartToy as AIIcon,
  Psychology as BrainIcon
} from '@mui/icons-material';
import {
  AccountCircle,
  PlayArrow, Search, Settings, Close, ExpandMore, Dashboard, Logout,
  Add, FilterList, DateRange, LocalOffer, Palette, CalendarToday,
  FolderOpen, Groups, Refresh,
  Engineering,
  Science,
  Business,
  Psychology,
  LocalHospital,
  School,
  Gavel,
  Public,
  Agriculture,
  Edit,
  Delete,
  FileCopy,
  Launch,
  CheckCircle,
  Code,
  Description,
  Folder,
  Timeline,
  Save,
  Event as EventIcon
} from '@mui/icons-material';
import TraceabilityTooltip from '../sprint1/components/TraceabilityTooltip';
import TeamPanel from './TeamPanel';
import MarkdownViewer from './MarkdownViewer';
import ChallengeFileExplorer from './ChallengeFileExplorer';
import ETVXGateManager from './ETVXGateManager';
import Sprint2Demo from './Sprint2Demo';
import ProgressiveElaborationDemo from './ProgressiveElaborationDemo';
import NotificationPanel from './NotificationPanel';
import UserProfileManager from './UserProfileManager';

const MIN_DRAWER_WIDTH = 200;
const MAX_DRAWER_WIDTH = 600;
const DEFAULT_DRAWER_WIDTH = 280;

// Status color mapping
const getStatusColor = (status) => {
  switch (status) {
    case 'Completed': return 'success';
    case 'In Progress': return 'warning';
    case 'Not Started': return 'default';
    case 'Blocked': return 'error';
    case 'Under Review': return 'info';
    default: return 'default';
  }
};

const getStatusIcon = (status) => {
  switch (status) {
    case 'Completed': return '✅';
    case 'In Progress': return '🔄';
    case 'Not Started': return '⭕';
    case 'Blocked': return '🚫';
    case 'Under Review': return '👀';
    default: return '⭕';
  }
};

// Domain icons mapping
const DOMAIN_ICONS = {
  'Technology': Engineering,
  'Social': Public,
  'Health': LocalHospital,
  'Education': School,
  'Business': Business,
  'Personal': Psychology,
  'Environment': Science,
  'Creative': Palette,
  'Research': Science,
  'Governance': Gavel,
  'AI': BrainIcon
};

const NexusIDE = ({ user, onLogout }) => {
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [drawerWidth, setDrawerWidth] = useState(DEFAULT_DRAWER_WIDTH);
  const [isResizing, setIsResizing] = useState(false);
  const [selectedChallenge, setSelectedChallenge] = useState(null);
  const [openChallenges, setOpenChallenges] = useState([]);
  const [activeTab, setActiveTab] = useState(0);
  const [userMenuAnchor, setUserMenuAnchor] = useState(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [themesOpen, setThemesOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [profileManagerOpen, setProfileManagerOpen] = useState(false);
  const [explorerFilter, setExplorerFilter] = useState('');
  const [explorerGrouping, setExplorerGrouping] = useState('challenge-structure'); // 'user-domain' | 'user-challenges'
  const [autoSaveStatus, setAutoSaveStatus] = useState('saved'); // 'saving', 'saved', 'error'
  const [challengeContent, setChallengeContent] = useState({});
  
  // AI Chat Panel State
  const [aiChatOpen, setAiChatOpen] = useState(false);
  const [aiChatWidth, setAiChatWidth] = useState(400);
  
  // AI Challenge Synthesizer as Tab (no modal state)
  const [contextMenu, setContextMenu] = useState(null);
  const [contextMenuTarget, setContextMenuTarget] = useState(null);
  const [createChallengeOpen, setCreateChallengeOpen] = useState(false);
  const [xsdChallengeCreatorOpen, setXsdChallengeCreatorOpen] = useState(false);
  
  // Challenge metadata editor state
  const [challengePropertiesOpen, setChallengePropertiesOpen] = useState(false);
  const [editingChallenge, setEditingChallenge] = useState(null);
  
  // Economy and Event Integration
  const [userWallet, setUserWallet] = useState(null);
  const [eventDashboardOpen, setEventDashboardOpen] = useState(false);
  const [notificationBadgeCount, setNotificationBadgeCount] = useState(0);
  const [currentTheme, setCurrentTheme] = useState(() => {
    return localStorage.getItem('nexus_theme') || 'glassmorphic-blue';
  });
  const [activeDrawerPane, setActiveDrawerPane] = useState('explorer'); // 'explorer' | 'teams'
  const [teamsCount, setTeamsCount] = useState(0);

  // File system sync functionality
  const syncChallengesFromFileSystem = async () => {
    try {
      console.log('🔄 Syncing challenges from file system...');
      
      // Get list of all cid_* directories from backend
      const response = await fetch('http://localhost:8000/api/challenges/list');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      const fileSystemChallenges = data.challenges || [];
      
      console.log('📁 Found challenges in file system:', fileSystemChallenges);
      
      // Merge with existing projects, avoiding duplicates
      setProjects(prevProjects => {
        // Get existing challenge IDs
        const existingChallengeIds = new Set();
        prevProjects.forEach(project => {
          project.challenges.forEach(challenge => {
            existingChallengeIds.add(challenge.id);
          });
        });
        
        // Filter out challenges that already exist
        const newChallenges = fileSystemChallenges.filter(fsChallenge => 
          !existingChallengeIds.has(fsChallenge.id)
        ).map(fsChallenge => ({
          id: fsChallenge.id,
          name: fsChallenge.name,
          domain: fsChallenge.domain || 'Technology',
          status: 'active',
          lifecycle_phase: fsChallenge.lifecycle_phase || 'instantiated',
          type: 'file_system',
          path: fsChallenge.path,
          users: fsChallenge.users || [user?.username || 'anonymous']
        }));
        
        if (newChallenges.length === 0) {
          console.log('📋 No new challenges to add from file system');
          return prevProjects;
        }
        
        console.log('✨ Adding new challenges from file system:', newChallenges);
        
        // Find or create "File System Challenges" project
        const fileSystemProjectIndex = prevProjects.findIndex(p => p.name === 'File System Challenges');
        
        if (fileSystemProjectIndex >= 0) {
          // Add to existing project
          const updatedProjects = [...prevProjects];
          updatedProjects[fileSystemProjectIndex] = {
            ...updatedProjects[fileSystemProjectIndex],
            challenges: [...updatedProjects[fileSystemProjectIndex].challenges, ...newChallenges]
          };
          return updatedProjects;
        } else {
          // Create new project
          const newProject = {
            id: 'file-system-challenges',
            name: 'File System Challenges',
            domain: 'Technology',
            challenges: newChallenges
          };
          return [...prevProjects, newProject];
        }
      });
      
      console.log('✅ File system sync completed successfully');
    } catch (error) {
      console.error('❌ Failed to sync challenges from file system:', error);
    }
  };

  // Manual refresh function
  const refreshChallenges = () => {
    console.log('🔄 Manual refresh triggered');
    syncChallengesFromFileSystem();
  };

  // Sync challenges from file system on component mount
  useEffect(() => {
    syncChallengesFromFileSystem();
  }, []); // Run once on mount

  // Apply theme on component mount and theme change
  React.useEffect(() => {
    const theme = getTheme(currentTheme);
    const root = document.documentElement;
    applyThemeToElement(root, theme);
    // Apply glassmorphic effects
    const gm = theme.glassmorphism || theme.glassmorphic;
    if (gm) {
      root.style.setProperty('--nexus-glass-bg', gm.background);
      root.style.setProperty('--nexus-glass-border', gm.border);
      root.style.setProperty('--nexus-glass-blur', gm.backdropFilter);
    }
    
    console.log('🎨 Theme applied:', currentTheme, theme);
  }, [currentTheme]);

  // Initialize user wallet on login
  useEffect(() => {
    const initializeUserWallet = async () => {
      if (user) {
        try {
          let wallet = NexusEconomyService.getUserWallet(user.id);
          if (!wallet) {
            // Create new wallet for first-time user
            wallet = await NexusEconomyService.createWallet(user.id, 'participant');
            console.log('💰 New wallet created for user:', user.id);
          }
          setUserWallet(wallet);
        } catch (error) {
          console.error('Failed to initialize user wallet:', error);
        }
      }
    };

    initializeUserWallet();
  }, [user]);

  // Keep a lightweight teams count for the badge on the left strip
  useEffect(() => {
    let aborted = false;
    const loadTeamsCount = async () => {
      try {
        if (!selectedChallenge?.id) {
          if (!aborted) setTeamsCount(0);
          return;
        }
        const res = await fetch(`/api/teams?challenge_id=${encodeURIComponent(selectedChallenge.id)}`);
        const data = await res.json();
        if (!aborted) setTeamsCount((data.teams || []).length);
      } catch (e) {
        if (!aborted) setTeamsCount(0);
      }
    };
    loadTeamsCount();
    return () => { aborted = true; };
  }, [selectedChallenge?.id]);

  const [newChallenge, setNewChallenge] = useState({
    name: '',
    description: '',
    domain: '',
    priority: 'medium',
    status: 'not_started',
    tags: [],
    gatePhase: '',
    etvxCriteria: {
      entryCriteria: '',
      taskActivities: '',
      verificationCriteria: '',
      exitCriteria: ''
    }
  });
  const [projects, setProjects] = useState(() => {
    // Load projects from localStorage or use default
    const savedProjects = localStorage.getItem('nexus_projects');
    if (savedProjects) {
      try {
        return JSON.parse(savedProjects);
      } catch (e) {
        console.warn('Failed to parse saved projects, using defaults');
      }
    }
    return [
      {
        id: 'technology-projects',
        name: 'Technology',
        domain: 'Technology',
        challenges: [
          { 
            id: 'cid_1_nexus_platform', 
            name: 'NEXUS Platform Development', 
            status: 'In Progress', 
            domain: 'Technology',
            lifecycle_phase: 'implemented',
            created_by: 'suresundar',
            description: 'Universal systematic methodology platform using ETVX gates',
            progress: '7/50 gates'
          }
        ]
      },
      {
        id: 'healthcare-projects',
        name: 'Healthcare',
        domain: 'Healthcare',
        challenges: [
          { 
            id: 'cid_2_health_ai_platform', 
            name: 'Health AI Platform', 
            status: 'In Progress', 
            domain: 'Healthcare',
            lifecycle_phase: 'analyzed',
            created_by: 'Dr. Sarah Smith (drsmith)',
            description: 'AI-powered healthcare platform for diagnostic assistance and personalized treatment',
            progress: '3/25 gates'
          }
        ]
      },
      {
        id: 'education-projects',
        name: 'Education',
        domain: 'Education',
        challenges: [
          { 
            id: 'cid_3_education_platform', 
            name: 'Adaptive Learning Platform', 
            status: 'In Progress', 
            domain: 'Education',
            lifecycle_phase: 'analyzed',
            created_by: 'Prof. Michael Allen (profallen)',
            description: 'AI-powered adaptive learning platform for personalized education',
            progress: '2/22 gates'
          }
        ]
      },
      {
        id: 'productivity-projects',
        name: 'Productivity',
        domain: 'Productivity',
        challenges: [
          { 
            id: 'cid_2_task_management', 
            name: 'Personal Task Management System', 
            status: 'In Progress', 
            domain: 'Productivity',
            lifecycle_phase: 'requirements_gathering',
            created_by: 'taskowner',
            description: 'Full-stack task management application following NEXUS methodology',
            progress: '1/8 gates (Gate 1: Requirements Analysis - Complete)'
          }
        ]
      }
    ];
  });

  const handleDrawerToggle = () => {
    setDrawerOpen(!drawerOpen);
  };

  // Handle resize functionality
  const handleMouseDown = (e) => {
    setIsResizing(true);
    e.preventDefault();
  };

  const handleMouseMove = (e) => {
    if (!isResizing) return;
    
    const newWidth = e.clientX;
    if (newWidth >= MIN_DRAWER_WIDTH && newWidth <= MAX_DRAWER_WIDTH) {
      setDrawerWidth(newWidth);
    }
  };

  const handleMouseUp = () => {
    setIsResizing(false);
  };

  // Add reset function to window for console access and migrate legacy IDs
  React.useEffect(() => {
    // Migrate legacy challenge IDs to cid_* format on startup
    const migratedCount = challengeIdUtils.migrateLocalStorageKeys();
    if (migratedCount > 0) {
      console.log(`🔄 Migrated ${migratedCount} legacy challenge storage keys to cid_* format`);
    }
    
    window.resetToProperChallenges = () => {
      localStorage.removeItem('nexus_projects');
      
      // Clear any old challenge data
      const keys = Object.keys(localStorage);
      keys.forEach(key => {
        if (key.startsWith('nexus_challenge_') && !key.includes('cid_')) {
          localStorage.removeItem(key);
        }
      });
      
      console.log('✅ Cleared old challenge data. Refreshing page...');
      window.location.reload();
    };
    
    // Add utility functions to window for debugging
    window.challengeIdUtils = challengeIdUtils;
    
    return () => {
      delete window.resetToProperChallenges;
      delete window.challengeIdUtils;
    };
  }, []);

  // Add global mouse event listeners
  React.useEffect(() => {
    if (isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
    } else {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [isResizing]);

  // Persist projects to localStorage whenever projects state changes
  React.useEffect(() => {
    try {
      localStorage.setItem('nexus_projects', JSON.stringify(projects));
      console.log('💾 Projects saved to localStorage');
    } catch (error) {
      console.error('❌ Failed to save projects to localStorage:', error);
    }
  }, [projects]);

  // Auto-save functionality
  React.useEffect(() => {
    if (selectedChallenge && challengeContent[selectedChallenge.id]) {
      setAutoSaveStatus('saving');
      
      const autoSaveTimer = setTimeout(() => {
        // Simulate auto-save
        console.log('💾 Auto-saving challenge:', selectedChallenge.name);
        setAutoSaveStatus('saved');
      }, 2000);

      return () => clearTimeout(autoSaveTimer);
    }
  }, [challengeContent, selectedChallenge]);

  // Handle content changes
  const handleContentChange = (challengeId, content) => {
    setChallengeContent(prev => ({
      ...prev,
      [challengeId]: content
    }));
  };

  // Manual save function
  const handleSave = () => {
    if (selectedChallenge) {
      setAutoSaveStatus('saving');
      console.log('💾 Manual save triggered for:', selectedChallenge.name);
      setTimeout(() => setAutoSaveStatus('saved'), 1000);
    }
  };

  // Context menu handlers
  const handleContextMenu = (event, target) => {
    event.preventDefault();
    event.stopPropagation();
    console.log('🖱️ Context menu triggered for:', target?.name || target?.id || 'unknown target', target);
    console.log('🖱️ Event details:', { clientX: event.clientX, clientY: event.clientY, type: event.type });
    setContextMenu(
      contextMenu === null
        ? { mouseX: event.clientX + 2, mouseY: event.clientY - 6 }
        : null
    );
    setContextMenuTarget(target);
    console.log('🖱️ Context menu state set:', { mouseX: event.clientX + 2, mouseY: event.clientY - 6 });
  };

  const handleContextMenuClose = () => {
    setContextMenu(null);
    setContextMenuTarget(null);
  };

  const handleContextMenuAction = (action) => {
    if (contextMenuTarget && action === 'open') {
      handleChallengeOpen(contextMenuTarget);
    } else if (contextMenuTarget && action === 'edit-gates') {
      handleChallengeOpen(contextMenuTarget, 'editor');
    } else if (contextMenuTarget && action === 'duplicate') {
      handleChallengeDuplicate(contextMenuTarget);
    } else if (contextMenuTarget && action === 'delete') {
      handleChallengeDelete(contextMenuTarget);
    } else if (contextMenuTarget && action === 'rename') {
      handleChallengeRename(contextMenuTarget);
    } else if (contextMenuTarget && action === 'properties') {
      handleChallengeProperties(contextMenuTarget);
    }
    handleContextMenuClose();
  };

  // CRUD Operations Implementation
  const handleChallengeDelete = (challenge) => {
    if (!challenge) return;
    
    const confirmed = window.confirm(
      `⚠️ Are you sure you want to delete "${challenge.name}"?\n\n` +
      `This action cannot be undone and will remove:\n` +
      `• All gate data and ETVX criteria\n` +
      `• Challenge documents and files\n` +
      `• Associated settings and preferences\n\n` +
      `Type "DELETE" to confirm this action.`
    );
    
    if (confirmed) {
      const confirmDelete = window.prompt(
        `To permanently delete "${challenge.name}", please type "DELETE" (case-sensitive):`
      );
      
      if (confirmDelete === 'DELETE') {
        try {
          console.log('🗑️ Deleting challenge:', challenge.name);
          
          // Remove from projects data
          setProjects(prev => prev.map(project => ({
            ...project,
            challenges: project.challenges.filter(c => c.id !== challenge.id)
          })));
          
          // Remove from open challenges
          setOpenChallenges(prev => prev.filter(c => c.id !== challenge.id));
          
          // Clear selectedChallenge if it's the deleted one
          if (selectedChallenge?.id === challenge.id) {
            setSelectedChallenge(null);
          }
          
          // Remove from localStorage
          const storageKeys = [
            `nexus_challenge_${challenge.id}`,
            `nexus_gate_data_${challenge.id}_suresundar`
          ];
          storageKeys.forEach(key => localStorage.removeItem(key));
          
          // Remove from in-memory storage
          setChallengeStorage(prev => {
            const newMap = new Map(prev);
            newMap.delete(challenge.id);
            return newMap;
          });
          
          console.log('✅ Challenge deleted successfully:', challenge.name);
          setNotificationBadgeCount(prev => prev + 1);
          
        } catch (error) {
          console.error('❌ Error deleting challenge:', error);
          alert(`Failed to delete challenge: ${error.message}`);
        }
      } else {
        alert('❌ Deletion cancelled - confirmation text did not match');
      }
    }
  };

  const handleChallengeDuplicate = (challenge) => {
    try {
      console.log('🔄 Duplicating challenge:', challenge.name);
      
      const duplicatedChallenge = {
        ...challenge,
        id: `${challenge.id}_copy_${Date.now()}`,
        name: `${challenge.name} (Copy)`,
        status: 'draft',
        lifecycle_phase: 'declared',
        created: new Date().toISOString(),
        lastModified: new Date().toISOString()
      };
      
      // Add to projects
      setProjects(prev => prev.map(project => {
        if (project.challenges.some(c => c.id === challenge.id)) {
          return {
            ...project,
            challenges: [...project.challenges, duplicatedChallenge]
          };
        }
        return project;
      }));
      
      // Store challenge data if available
      const originalData = challengeStorage.get(challenge.id);
      if (originalData) {
        storeChallengeData(duplicatedChallenge.id, originalData);
      }
      
      console.log('✅ Challenge duplicated successfully:', duplicatedChallenge.name);
      setNotificationBadgeCount(prev => prev + 1);
      
      // Open the duplicated challenge
      handleChallengeOpen(duplicatedChallenge);
      
    } catch (error) {
      console.error('❌ Error duplicating challenge:', error);
      alert(`Failed to duplicate challenge: ${error.message}`);
    }
  };

  const handleChallengeRename = (challenge) => {
    const newName = window.prompt(
      `Rename challenge "${challenge.name}":`,
      challenge.name
    );
    
    if (newName && newName.trim() && newName !== challenge.name) {
      try {
        console.log('✏️ Renaming challenge from:', challenge.name, 'to:', newName);
        
        const updatedChallenge = {
          ...challenge,
          name: newName.trim(),
          lastModified: new Date().toISOString()
        };
        
        // Update in projects
        setProjects(prev => prev.map(project => ({
          ...project,
          challenges: project.challenges.map(c => 
            c.id === challenge.id ? updatedChallenge : c
          )
        })));
        
        // Update in open challenges
        setOpenChallenges(prev => prev.map(c => 
          c.id === challenge.id ? { ...c, name: newName.trim() } : c
        ));
        
        // Update selected challenge if it's the renamed one
        if (selectedChallenge?.id === challenge.id) {
          setSelectedChallenge(prev => ({ ...prev, name: newName.trim() }));
        }
        
        console.log('✅ Challenge renamed successfully to:', newName);
        setNotificationBadgeCount(prev => prev + 1);
        
      } catch (error) {
        console.error('❌ Error renaming challenge:', error);
        alert(`Failed to rename challenge: ${error.message}`);
      }
    }
  };

  const handleChallengeProperties = (challenge) => {
    setEditingChallenge(challenge);
    setChallengePropertiesOpen(true);
  };

  // Challenge Creation handlers
  const handleCreateChallenge = () => {
    setXsdChallengeCreatorOpen(true);
  };

  // AI Challenge Synthesizer handler
  const handleAIGeneratedChallenge = (aiChallenge) => {
    const normalizeName = (s) => (s || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .trim()
      .replace(/\s+/g, ' ');

    // Check for duplicate by name (normalized) within same domain
    const incomingNameNorm = normalizeName(aiChallenge.name);
    const incomingDomainNorm = normalizeName(aiChallenge.domain || 'Technology');

    for (const project of projects) {
      const projectDomainNorm = normalizeName(project.domain || project.name || '');
      if (projectDomainNorm === incomingDomainNorm) {
        const dup = project.challenges.find(c => normalizeName(c.name) === incomingNameNorm);
        if (dup) {
          console.log('⚠️ Duplicate challenge detected. Focusing existing challenge:', dup.name);
          handleChallengeOpen(dup);
          return; // Do not create a duplicate
        }
      }
    }

    // Convert AI-generated challenge to NEXUS format
    const nexusChallenge = {
      id: aiChallenge.id || `ai-challenge-${Date.now()}`,
      name: aiChallenge.name,
      description: aiChallenge.description,
      domain: aiChallenge.domain,
      type: 'ai-generated',
      lifecycle_phase: 'declared',
      status: 'declared',
      businessValue: aiChallenge.businessValue,
      successMetrics: aiChallenge.successMetrics,
      stakeholders: aiChallenge.stakeholders,
      timeline: aiChallenge.timeline,
      requiredSkills: aiChallenge.requiredSkills,
      riskFactors: aiChallenge.riskFactors,
      suggestedGates: aiChallenge.suggestedGates || [],
      entryCriteria: aiChallenge.entryCriteria || [],
      keyDeliverables: aiChallenge.keyDeliverables || [],
      aiGenerated: true,
      qualityScore: aiChallenge.qualityScore,
      created_at: new Date().toISOString(),
      created_by: user?.username || 'You'
    };

    // Store challenge data
    const challengeData = {
      ...nexusChallenge,
      gates: aiChallenge.suggestedGates || [],
      etvx: {
        entryCriteria: aiChallenge.entryCriteria?.join('\n') || '',
        taskActivities: aiChallenge.keyDeliverables?.join('\n') || '',
        verificationCriteria: aiChallenge.successMetrics?.join('\n') || '',
        exitCriteria: 'Challenge completed successfully'
      }
    };
    
    storeChallengeData(nexusChallenge.id, challengeData);
    
    // Add to projects structure
    const domainOriginal = nexusChallenge.domain || 'Technology';
    const domainDisplay = domainOriginal.charAt(0).toUpperCase() + domainOriginal.slice(1);
    const challengeRef = {
      id: nexusChallenge.id,
      name: nexusChallenge.name,
      status: 'declared',
      lifecycle_phase: 'declared',
      domain: domainDisplay,
      type: 'ai-generated',
      aiGenerated: true,
      qualityScore: nexusChallenge.qualityScore,
      created_by: nexusChallenge.created_by
    };
    
    // Update projects state
    setProjects(prevProjects => {
      const existingProject = prevProjects.find(p => p.name === domainDisplay);
      
      let updatedProjects;
      if (existingProject) {
        updatedProjects = prevProjects.map(p => 
          p.name === domainDisplay 
            ? { ...p, challenges: [...p.challenges, challengeRef] }
            : p
        );
      } else {
        const newProject = {
          id: `project-${domainOriginal}-${Date.now()}`,
          name: domainDisplay,
          domain: domainDisplay,
          challenges: [challengeRef],
          icon: DOMAIN_ICONS[domainDisplay] || Engineering
        };
        updatedProjects = [...prevProjects, newProject];
      }
      
      // Persist to localStorage
      localStorage.setItem('nexus_projects', JSON.stringify(updatedProjects));
      return updatedProjects;
    });

    // Open the challenge immediately
    handleChallengeOpen(challengeRef);
    
    console.log('🤖 AI-generated challenge created:', nexusChallenge.name);
  };

  const handleXSDChallengeCreated = (challenge) => {
    // Store challenge data in storage system
    const challengeData = {
      xml: challenge.xml,
      xsd: challenge.xsd,
      gates: challenge.gates,
      etvx: challenge.etvx,
      lifecycle_phase: challenge.lifecycle_phase,
      domain: challenge.domain,
      created_at: new Date().toISOString()
    };
    
    storeChallengeData(challenge.id, challengeData);
    
    // Add challenge to projects structure (lightweight reference)
    const domain = challenge.domain || 'Technology';
    
    const challengeRef = {
      id: challenge.id,
      name: challenge.name,
      status: 'declared',
      lifecycle_phase: challenge.lifecycle_phase,
      domain: domain,
      type: 'xsd-challenge',
      created_by: user?.username || 'You'
    };
    
    // Update projects state properly
    setProjects(prevProjects => {
      const existingProject = prevProjects.find(p => p.name === domain);
      
      let updatedProjects;
      if (existingProject) {
        // Add to existing project
        updatedProjects = prevProjects.map(p => 
          p.name === domain 
            ? { ...p, challenges: [...p.challenges, challengeRef] }
            : p
        );
      } else {
        // Create new project
        updatedProjects = [...prevProjects, {
          id: `project-${Date.now()}`,
          name: domain,
          domain: domain,
          challenges: [challengeRef]
        }];
      }
      
      // Persist to localStorage
      localStorage.setItem('nexus_projects', JSON.stringify(updatedProjects));
      console.log('💾 Challenge saved to projects:', challengeRef.name, 'in domain:', domain);
      
      return updatedProjects;
    });
    
    // Open the challenge in a new tab with full data
    const newChallenge = {
      id: challenge.id,
      name: challenge.name,
      type: 'xsd-challenge',
      content: challenge.xml,
      xml: challenge.xml,
      gates: challenge.gates,
      etvx: challenge.etvx,
      unsaved: false,
      domain: domain,
      lifecycle_phase: challenge.lifecycle_phase,
      status: 'declared'
    };
    
    setOpenChallenges([...openChallenges, newChallenge]);
    setSelectedChallenge(newChallenge);
    setActiveTab(openChallenges.length); // Set to the new tab index
  };

  const handleChallengeFormChange = (field, value) => {
    setNewChallenge(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleEtvxGateChange = (gate, field, value) => {
    setNewChallenge(prev => ({
      ...prev,
      etvxGates: {
        ...prev.etvxGates,
        [gate]: {
          ...prev.etvxGates[gate],
          [field]: value
        }
      }
    }));
  };

  const handleCreateChallengeSubmit = () => {
    // Generate unique ID
    const challengeId = `challenge-${Date.now()}`;
    const challenge = {
      ...newChallenge,
      id: challengeId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // Add to appropriate project or create new project
    const targetProject = projects.find(p => p.domain === challenge.domain);
    if (targetProject) {
      setProjects(prev => prev.map(p => 
        p.domain === challenge.domain 
          ? { ...p, challenges: [...p.challenges, challenge] }
          : p
      ));
    } else {
      // Create new project for this domain
      const newProject = {
        id: `project-${challenge.domain.toLowerCase()}-${Date.now()}`,
        name: `${challenge.domain} Challenges`,
        domain: challenge.domain,
        challenges: [challenge]
      };
      setProjects(prev => [...prev, newProject]);
    }

    // Open the new challenge in a tab
    handleChallengeOpen(challenge);

    // Reset form and close modal
    setNewChallenge({
      name: '',
      description: '',
      domain: 'Technology',
      priority: 'Medium',
      status: 'Not Started',
      tags: [],
      etvxGates: {
        entry: { criteria: '', completed: false },
        task: { description: '', steps: [], completed: false },
        verification: { criteria: '', tests: [], completed: false },
        exit: { criteria: '', deliverables: [], completed: false }
      }
    });
    setCreateChallengeOpen(false);

    console.log('🎉 Challenge created successfully:', challenge.name);
  };

  // Keyboard shortcuts
  React.useEffect(() => {
    const handleKeyDown = (event) => {
      // Ctrl/Cmd + N: New Challenge
      if ((event.ctrlKey || event.metaKey) && event.key === 'n') {
        event.preventDefault();
        handleCreateChallenge();
      }
      
      // Ctrl/Cmd + S: Save current challenge
      if ((event.ctrlKey || event.metaKey) && event.key === 's') {
        event.preventDefault();
        handleSave();
      }
      
      // Ctrl/Cmd + F: Open search
      if ((event.ctrlKey || event.metaKey) && event.key === 'f') {
        event.preventDefault();
        setSearchOpen(true);
      }
      
      // Ctrl/Cmd + ,: Open settings
      if ((event.ctrlKey || event.metaKey) && event.key === ',') {
        event.preventDefault();
        setSettingsOpen(true);
      }
      
      // Ctrl/Cmd + W: Close current tab
      if ((event.ctrlKey || event.metaKey) && event.key === 'w' && selectedChallenge) {
        event.preventDefault();
        handleTabClose(event, selectedChallenge.tabId || selectedChallenge.id);
      }
      
      // Ctrl/Cmd + T: Focus Explorer
      if ((event.ctrlKey || event.metaKey) && event.key === 't') {
        event.preventDefault();
        setDrawerOpen(true);
      }
      
      // Ctrl/Cmd + Tab: Next tab
      if ((event.ctrlKey || event.metaKey) && event.key === 'Tab' && !event.shiftKey && openChallenges.length > 1) {
        event.preventDefault();
        const nextIndex = (activeTab + 1) % openChallenges.length;
        setActiveTab(nextIndex);
        setSelectedChallenge(openChallenges[nextIndex]);
      }
      
      // Ctrl/Cmd + Shift + Tab: Previous tab
      if ((event.ctrlKey || event.metaKey) && event.key === 'Tab' && event.shiftKey && openChallenges.length > 1) {
        event.preventDefault();
        const prevIndex = activeTab === 0 ? openChallenges.length - 1 : activeTab - 1;
        setActiveTab(prevIndex);
        setSelectedChallenge(openChallenges[prevIndex]);
      }
      
      // Escape: Close modals
      if (event.key === 'Escape') {
        setSettingsOpen(false);
        setSearchOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [selectedChallenge, setSearchOpen, setSettingsOpen, activeTab, openChallenges]);

  // Challenge storage system
  const [challengeStorage, setChallengeStorage] = useState(new Map());

  // Create file system structure for cid_* challenges
  const createChallengeFileStructure = async (challengeId, challengeData) => {
    try {
      const username = user?.username || user?.id || 'user';
      const basePath = challengeIdUtils.getChallengeBasePath(challengeId, username);
      
      // Create the challenge project.json file
      const projectData = {
        projectId: challengeId,
        version: "1.0",
        metadata: {
          title: challengeData.name || 'Untitled Challenge',
          description: challengeData.description || '',
          createdBy: username,
          createdDate: new Date().toISOString(),
          lastUpdated: new Date().toISOString(),
          status: challengeData.lifecycle_phase || 'declared',
          tags: [challengeData.domain || 'general']
        },
        domain: {
          domainType: challengeData.domain || 'technology',
          domainName: challengeData.name || 'Challenge',
          domainDescription: challengeData.description || ''
        },
        gates: challengeData.gates || [],
        collaboration: {
          mode: 'collaborative',
          visibility: 'public'
        }
      };
      
      // Send to backend to create file structure
      const response = await fetch('/api/challenges/create-structure', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          challengeId,
          username,
          projectData,
          xmlData: challengeData.xml
        })
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${await response.text()}`);
      }
      
      const result = await response.json();
      console.log(`✅ Created file structure for ${challengeId}:`, result);
      
      return result;
      
    } catch (error) {
      console.error(`❌ Failed to create file structure for ${challengeId}:`, error);
      // Don't throw - this is non-critical for basic functionality
      return null;
    }
  };

  const storeChallengeData = async (challengeId, data) => {
    setChallengeStorage(prev => new Map(prev.set(challengeId, data)));
    // Also store in localStorage for persistence
    localStorage.setItem(`nexus_challenge_${challengeId}`, JSON.stringify(data));
    
    // Create file system structure for cid_* challenges
    if (challengeIdUtils.isValidChallengeId(challengeId)) {
      try {
        await createChallengeFileStructure(challengeId, data);
      } catch (error) {
        console.error(`Failed to create file structure for ${challengeId}:`, error);
      }
    }
  };

  const retrieveChallengeData = (challengeId) => {
    // First check in-memory storage
    if (challengeStorage.has(challengeId)) {
      return challengeStorage.get(challengeId);
    }
    
    // Check for saved gate data first (from ChallengeEditor saves)
    const userId = 'suresundar'; // Current user
    const gateDataKey = `nexus_gate_data_${challengeId}_${userId}`;
    const savedGateData = localStorage.getItem(gateDataKey);
    
    if (savedGateData) {
      console.log('🔄 Loading saved gate data for challenge:', challengeId);
      const parsedGateData = JSON.parse(savedGateData);
      
      // Convert gate data back to challenge format
      const challengeData = {
        xml: `<!-- Saved challenge data for ${challengeId} -->`,
        gates: parsedGateData.gates || [],
        etvx: {}, // Gates contain their own etvx_criteria
        lifecycle_phase: 'in_progress',
        lastSaved: parsedGateData.meta_info?.last_updated
      };
      
      console.log('✅ Loaded saved challenge data:', challengeData);
      setChallengeStorage(prev => new Map(prev.set(challengeId, challengeData)));
      return challengeData;
    }
    
    // Then check localStorage for original challenge data
    const stored = localStorage.getItem(`nexus_challenge_${challengeId}`);
    if (stored) {
      const data = JSON.parse(stored);
      setChallengeStorage(prev => new Map(prev.set(challengeId, data)));
      return data;
    }
    
    return null;
  };

  const handleChallengeOpen = (challenge, mode = 'viewer') => {
    // Retrieve full challenge data including XML
    const fullChallengeData = retrieveChallengeData(challenge.id);
    
    const challengeToOpen = {
      ...challenge,
      content: fullChallengeData?.xml || challenge.content || `<!-- Challenge ${challenge.name} XML content -->`,
      xml: fullChallengeData?.xml,
      gates: fullChallengeData?.gates || [],
      etvx: fullChallengeData?.etvx || {},
      lifecycle_phase: fullChallengeData?.lifecycle_phase || 'declared',
      viewMode: mode // 'viewer' or 'editor'
    };

    // Create unique identifier based on challenge id and mode
    const tabId = `${challenge.id}_${mode}`;
    challengeToOpen.tabId = tabId;

    if (!openChallenges.find(c => c.tabId === tabId)) {
      setOpenChallenges([...openChallenges, challengeToOpen]);
    }
    setSelectedChallenge(challengeToOpen);
    
    // Set active tab to the correct index
    const existingIndex = openChallenges.findIndex(c => c.id === challenge.id);
    if (existingIndex >= 0) {
      setActiveTab(existingIndex);
    } else {
      setActiveTab(openChallenges.length);
    }
  };

  const handleChallengeClose = (challengeId) => {
    const newOpenChallenges = openChallenges.filter(c => c.id !== challengeId);
    setOpenChallenges(newOpenChallenges);
    
    if (selectedChallenge?.id === challengeId) {
      setSelectedChallenge(newOpenChallenges[newOpenChallenges.length - 1] || null);
      setActiveTab(Math.max(0, newOpenChallenges.length - 1));
    }
  };

  const handleTabClose = (event, challengeIdOrTabId) => {
    event.stopPropagation();
    const challengeIndex = openChallenges.findIndex(c => (c.tabId || c.id) === challengeIdOrTabId);
    const updatedChallenges = openChallenges.filter(c => (c.tabId || c.id) !== challengeIdOrTabId);
    setOpenChallenges(updatedChallenges);
    
    if (updatedChallenges.length > 0) {
      // Smart tab switching: if closing active tab, switch to adjacent tab
      let newActiveIndex = activeTab;
      if (challengeIndex === activeTab) {
        newActiveIndex = Math.min(activeTab, updatedChallenges.length - 1);
      } else if (challengeIndex < activeTab) {
        newActiveIndex = activeTab - 1;
      }
      setActiveTab(newActiveIndex);
      setSelectedChallenge(updatedChallenges[newActiveIndex]);
    } else {
      setActiveTab(0);
      setSelectedChallenge(null);
    }
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
    setSelectedChallenge(openChallenges[newValue] || null);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'success';
      case 'in-progress': return 'warning';
      case 'planning': return 'info';
      default: return 'default';
    }
  };

  const getDomainIcon = (domain) => {
    const IconComponent = DOMAIN_ICONS[domain] || Description;
    return <IconComponent />;
  };

  const sidebarContent = (
    <Box sx={{ 
      width: '100%', 
      height: '100%', 
      display: 'flex',
      flexDirection: 'column',
      background: 'var(--nexus-surface, rgba(30, 30, 30, 0.7))',
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)', // Safari support
      borderRight: '1px solid var(--nexus-border, rgba(255, 255, 255, 0.15))',
      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
      color: 'var(--nexus-text, #ffffff)',
      position: 'relative'
    }}>
      {/* Explorer Header with Actions */}
      <Box sx={{ 
        p: 2, 
        borderBottom: '1px solid var(--nexus-border, rgba(255, 255, 255, 0.2))',
        background: 'var(--nexus-glass-bg, rgba(0, 0, 0, 0.3))',
        backdropFilter: 'var(--nexus-glass-blur, blur(10px))',
        WebkitBackdropFilter: 'var(--nexus-glass-blur, blur(10px))',
        flexShrink: 0
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
          <TraceabilityTooltip traceabilityKey="nexus-ide-explorer">
            <Typography variant="h6" sx={{ color: 'var(--nexus-text-secondary, #cccccc)', fontSize: '0.9rem', fontWeight: 600 }}>
              NEXUS EXPLORER
            </Typography>
          </TraceabilityTooltip>
          <Box key="explorer-toolbar" sx={{ display: 'flex', gap: 0.5 }}>
            <TraceabilityTooltip traceabilityKey="ai-challenge-synthesizer">
              <Tooltip key="ai-synthesizer" title="🤖 AI Challenge Synthesizer">
                <IconButton 
                  size="small"
                  onClick={() => {
                    // Open synthesizer as a workspace tab
                    const synthesizerTab = {
                      id: 'tab-ai-synthesizer',
                      name: 'AI Challenge Synthesizer',
                      type: 'tool-ai-synthesizer',
                      domain: 'AI',
                      status: 'tool'
                    };
                    const existingIndex = openChallenges.findIndex(c => c.id === synthesizerTab.id);
                    if (existingIndex === -1) {
                      const nextOpen = [...openChallenges, synthesizerTab];
                      setOpenChallenges(nextOpen);
                      setSelectedChallenge(synthesizerTab);
                      setActiveTab(nextOpen.length - 1);
                    } else {
                      setSelectedChallenge(openChallenges[existingIndex]);
                      setActiveTab(existingIndex);
                    }
                  }}
                  sx={{ 
                    color: '#cccccc', 
                    p: 0.5,
                    background: 'rgba(76, 175, 80, 0.1)',
                    borderRadius: '6px',
                    '&:hover': {
                      background: 'rgba(76, 175, 80, 0.3)',
                      transform: 'scale(1.1)'
                    },
                    transition: 'all 0.2s ease'
                  }}
                >
                  <BrainIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </TraceabilityTooltip>

            <TraceabilityTooltip traceabilityKey="sprint-2-demo">
              <Tooltip key="sprint-2-demo" title="🚀 Sprint 2 Demo & Validation">
                <IconButton 
                  size="small"
                  onClick={() => {
                    // Open Sprint 2 Demo as a workspace tab
                    const demoTab = {
                      id: 'tab-sprint-2-demo',
                      name: 'Sprint 2 Demo',
                      type: 'tool-sprint-2-demo',
                      domain: 'Demo',
                      status: 'tool'
                    };
                    const existingIndex = openChallenges.findIndex(c => c.id === demoTab.id);
                    if (existingIndex === -1) {
                      const nextOpen = [...openChallenges, demoTab];
                      setOpenChallenges(nextOpen);
                      setSelectedChallenge(demoTab);
                      setActiveTab(nextOpen.length - 1);
                    } else {
                      setSelectedChallenge(openChallenges[existingIndex]);
                      setActiveTab(existingIndex);
                    }
                  }}
                  sx={{ 
                    color: '#4CAF50', 
                    p: 0.5,
                    background: 'rgba(76, 175, 80, 0.2)',
                    borderRadius: '6px',
                    border: '1px solid rgba(76, 175, 80, 0.5)',
                    '&:hover': {
                      background: 'rgba(76, 175, 80, 0.4)',
                      transform: 'scale(1.1)',
                      color: '#66BB6A'
                    },
                    transition: 'all 0.2s ease'
                  }}
                >
                  <CheckCircle fontSize="small" />
                </IconButton>
              </Tooltip>
            </TraceabilityTooltip>

            <TraceabilityTooltip traceabilityKey="progressive-elaboration-demo">
              <Tooltip key="progressive-elaboration-demo" title="📚 Progressive Document Elaboration - 50 Gates Demo">
                <IconButton 
                  size="small"
                  onClick={() => {
                    // Open Progressive Elaboration Demo as a workspace tab
                    const demoTab = {
                      id: 'tab-progressive-elaboration-demo',
                      name: 'Progressive Elaboration Demo',
                      type: 'tool-progressive-elaboration-demo',
                      domain: 'Document Elaboration',
                      status: 'tool'
                    };
                    const existingIndex = openChallenges.findIndex(c => c.id === demoTab.id);
                    if (existingIndex === -1) {
                      const nextOpen = [...openChallenges, demoTab];
                      setOpenChallenges(nextOpen);
                      setSelectedChallenge(demoTab);
                      setActiveTab(nextOpen.length - 1);
                    } else {
                      setSelectedChallenge(openChallenges[existingIndex]);
                      setActiveTab(existingIndex);
                    }
                  }}
                  sx={{ 
                    color: '#9C27B0', 
                    p: 0.5,
                    background: 'rgba(156, 39, 176, 0.2)',
                    borderRadius: '6px',
                    border: '1px solid rgba(156, 39, 176, 0.5)',
                    '&:hover': {
                      background: 'rgba(156, 39, 176, 0.4)',
                      transform: 'scale(1.1)',
                      color: '#BA68C8'
                    },
                    transition: 'all 0.2s ease'
                  }}
                >
                  📚
                </IconButton>
              </Tooltip>
            </TraceabilityTooltip>

            <Tooltip key="create-challenge" title="Create New Challenge">
              <IconButton 
                size="small"
                onClick={handleCreateChallenge}
                sx={{ 
                  color: '#cccccc', 
                  p: 0.5,
                  background: 'rgba(14, 99, 156, 0.1)',
                  borderRadius: '6px',
                  '&:hover': {
                    background: 'rgba(14, 99, 156, 0.3)',
                    transform: 'scale(1.1)'
                  },
                  transition: 'all 0.2s ease'
                }}
              >
                <Add fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip key="refresh-challenges" title="Refresh Challenges from File System">
              <IconButton 
                size="small"
                onClick={refreshChallenges}
                sx={{ 
                  color: '#cccccc', 
                  p: 0.5,
                  background: 'rgba(76, 175, 80, 0.1)',
                  borderRadius: '6px',
                  '&:hover': {
                    background: 'rgba(76, 175, 80, 0.3)',
                    transform: 'scale(1.1)'
                  },
                  transition: 'all 0.2s ease'
                }}
              >
                <Refresh fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip key="create-markdown" title="New Markdown Document">
              <IconButton 
                size="small"
                onClick={() => {
                  // Create new markdown document
                  const markdownDoc = {
                    id: `md-doc-${Date.now()}`,
                    name: `Documentation-${Date.now()}.md`,
                    type: 'markdown-document',
                    content: '# New Documentation\n\nStart writing your documentation here...\n\n## Overview\n\n## Features\n\n## Implementation\n\n## Examples\n\n',
                    domain: 'Documentation',
                    status: 'draft',
                    created_at: new Date().toISOString(),
                    created_by: user?.username || 'You'
                  };
                  
                  // Store in challenge storage
                  storeChallengeData(markdownDoc.id, {
                    content: markdownDoc.content,
                    type: 'markdown-document',
                    created_at: markdownDoc.created_at
                  });
                  
                  // Add to projects structure
                  setProjects(prevProjects => {
                    const docProject = prevProjects.find(p => p.name === 'Documentation');
                    
                    if (docProject) {
                      return prevProjects.map(p => 
                        p.name === 'Documentation' 
                          ? { ...p, challenges: [...p.challenges, markdownDoc] }
                          : p
                      );
                    } else {
                      return [...prevProjects, {
                        id: 'project-documentation',
                        name: 'Documentation',
                        domain: 'Documentation',
                        challenges: [markdownDoc]
                      }];
                    }
                  });
                  
                  // Open the document immediately
                  handleChallengeOpen(markdownDoc);
                }}
                sx={{ 
                  color: '#cccccc', 
                  p: 0.5,
                  background: 'rgba(76, 175, 80, 0.1)',
                  borderRadius: '6px',
                  '&:hover': {
                    background: 'rgba(76, 175, 80, 0.3)',
                    transform: 'scale(1.1)'
                  },
                  transition: 'all 0.2s ease'
                }}
              >
                <Description fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip key="search-challenges" title="Search Challenges">
              <IconButton size="small" sx={{ color: '#cccccc', p: 0.5 }} onClick={() => setSearchOpen(true)}>
                <Search fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip key="filter-tags" title="Filter & Tags">
              <IconButton size="small" sx={{ color: '#cccccc', p: 0.5 }}>
                <FilterList fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip key="date-filters" title="Date Filters">
              <IconButton size="small" sx={{ color: '#cccccc', p: 0.5 }}>
                <CalendarToday fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>
      </Box>

      {/* Explorer grouping modes */}
      <Box sx={{ px: 2, py: 1, borderBottom: '1px solid rgba(255,255,255,0.1)', flexShrink: 0 }}>
        <Chip label="Challenge Structure" size="small" onClick={() => setExplorerGrouping('challenge-structure')} color={explorerGrouping === 'challenge-structure' ? 'primary' : 'default'} sx={{ mr: 1 }} />
        <Chip label="User → Domain" size="small" onClick={() => setExplorerGrouping('user-domain')} color={explorerGrouping === 'user-domain' ? 'primary' : 'default'} sx={{ mr: 1 }} />
        <Chip label="User → Challenges" size="small" onClick={() => setExplorerGrouping('user-challenges')} color={explorerGrouping === 'user-challenges' ? 'primary' : 'default'} />
      </Box>

      {/* Project Tree with grouping */}
      <Box sx={{ 
        flex: 1, 
        overflow: 'auto',
        '&::-webkit-scrollbar': {
          width: '8px',
        },
        '&::-webkit-scrollbar-track': {
          background: 'rgba(255, 255, 255, 0.1)',
          borderRadius: '4px',
        },
        '&::-webkit-scrollbar-thumb': {
          background: 'rgba(255, 255, 255, 0.3)',
          borderRadius: '4px',
          '&:hover': {
            background: 'rgba(255, 255, 255, 0.5)',
          },
        },
      }}>
        <List dense sx={{ py: 0 }}>
        {explorerGrouping === 'challenge-structure' ? (
          // Challenge-based file structure view
          <ChallengeFileExplorer 
            user={user}
            projects={projects}
            selectedChallenge={selectedChallenge}
            onChallengeOpen={handleChallengeOpen}
            onContextMenu={handleContextMenu}
            getDomainIcon={getDomainIcon}
            getStatusColor={getStatusColor}
          />
        ) : explorerGrouping === 'user-domain' ? (
          <Box>
            <ListItem sx={{ py: 0.5, px: 2 }}>
              <ListItemIcon sx={{ minWidth: 32, color: '#cccccc' }}>
                <AccountCircle fontSize="small" />
              </ListItemIcon>
              <ListItemText primary={user?.username || 'You'} primaryTypographyProps={{ fontSize: '0.9rem', fontWeight: 600, color: '#ddd' }} />
            </ListItem>
            {projects.map((project) => (
              <Box key={project.id}>
                <ListItem sx={{ py: 0.25, pl: 4, pr: 2 }}>
                  <ListItemIcon sx={{ minWidth: 28, color: '#cccccc' }}>
                    <FolderOpen fontSize="small" />
                  </ListItemIcon>
                  <ListItemText 
                    primary={project.name} 
                    secondary={project.domain} 
                    primaryTypographyProps={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--nexus-text-secondary, #cccccc)' }} 
                    secondaryTypographyProps={{ fontSize: '0.7rem', color: 'var(--nexus-text-secondary, #999)' }} 
                  />
                </ListItem>
                {project.challenges.map((challenge, idx) => (
                  <Tooltip key={`${challenge.id || challenge.name || 'challenge'}-${idx}`} arrow placement="right" title={<Box sx={{ p: 1 }}><Box sx={{ fontWeight: 600, mb: 0.5 }}>{challenge.name}</Box><Box sx={{ fontSize: '0.75rem', color: '#bbb' }}>Domain: {challenge.domain || 'Unknown'}</Box>{challenge.status && (<Box sx={{ fontSize: '0.75rem', color: '#bbb' }}>Status: {challenge.status}</Box>)}{challenge.lifecycle_phase && (<Box sx={{ fontSize: '0.75rem', color: '#bbb' }}>Phase: {challenge.lifecycle_phase}</Box>)}{typeof challenge.qualityScore !== 'undefined' && (<Box sx={{ fontSize: '0.75rem', color: '#bbb' }}>Quality: {challenge.qualityScore}/5</Box>)}</Box>}>
                    <ListItem component="button" onClick={() => {console.log('🔍 Opening challenge:', challenge.id, challenge.name); handleChallengeOpen(challenge);}} onContextMenu={(e) => {console.log('🖱️ Context menu for challenge:', challenge.id, challenge.name); handleContextMenu(e, challenge);}} sx={{ py: 0.25, pl: 6, pr: 2, '&:hover': { bgcolor: 'var(--nexus-surface, rgba(255,255,255,0.06))' }, bgcolor: selectedChallenge?.id === challenge.id ? '#094771' : 'transparent' }}>
                      <ListItemIcon sx={{ minWidth: 24, color: '#cccccc' }}>
                        {getDomainIcon(challenge.domain)}
                      </ListItemIcon>
                      <ListItemText primary={<Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, overflow: 'hidden' }}><Box component="span" sx={{ display: 'inline-block', width: 6, height: 6, borderRadius: '50%', bgcolor: ({ success: '#4caf50', warning: '#ff9800', info: '#29b6f6', error: '#f44336', default: '#9e9e9e' })[getStatusColor(challenge.status)] || '#9e9e9e' }} /><Box component="span" sx={{ whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>{challenge.name}</Box></Box>} primaryTypographyProps={{ fontSize: '0.8rem', color: selectedChallenge?.id === challenge.id ? 'var(--nexus-text, #ffffff)' : 'var(--nexus-text-secondary, #cccccc)' }} />
                    </ListItem>
                  </Tooltip>
                ))}
              </Box>
            ))}
          </Box>
        ) : (
          <Box>
            <ListItem sx={{ py: 0.5, px: 2 }}>
              <ListItemIcon sx={{ minWidth: 32, color: '#cccccc' }}>
                <AccountCircle fontSize="small" />
              </ListItemIcon>
              <ListItemText primary={user?.username || 'You'} primaryTypographyProps={{ fontSize: '0.9rem', fontWeight: 600, color: '#ddd' }} />
            </ListItem>
            {projects.flatMap(p => p.challenges.map(c => ({ ...c, _projectName: p.name }))).map((challenge, idx) => (
              <Tooltip key={`${challenge.id || challenge.name || 'challenge'}-${idx}`} arrow placement="right" title={<Box sx={{ p: 1 }}><Box sx={{ fontWeight: 600, mb: 0.5 }}>{challenge.name}</Box><Box sx={{ fontSize: '0.75rem', color: '#bbb' }}>Project: {challenge._projectName}</Box><Box sx={{ fontSize: '0.75rem', color: '#bbb' }}>Domain: {challenge.domain || 'Unknown'}</Box>{challenge.status && (<Box sx={{ fontSize: '0.75rem', color: '#bbb' }}>Status: {challenge.status}</Box>)}</Box>}>
                <ListItem component="button" onClick={() => handleChallengeOpen(challenge)} onContextMenu={(e) => handleContextMenu(e, challenge)} sx={{ py: 0.25, pl: 4, pr: 2, '&:hover': { bgcolor: 'var(--nexus-surface, rgba(255,255,255,0.06))' }, bgcolor: selectedChallenge?.id === challenge.id ? '#094771' : 'transparent' }}>
                  <ListItemIcon sx={{ minWidth: 24, color: '#cccccc' }}>
                    {getDomainIcon(challenge.domain)}
                  </ListItemIcon>
                  <ListItemText primary={<Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, overflow: 'hidden' }}><Box component="span" sx={{ display: 'inline-block', width: 6, height: 6, borderRadius: '50%', bgcolor: ({ success: '#4caf50', warning: '#ff9800', info: '#29b6f6', error: '#f44336', default: '#9e9e9e' })[getStatusColor(challenge.status)] || '#9e9e9e' }} /><Box component="span" sx={{ whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>{challenge.name}</Box></Box>} primaryTypographyProps={{ fontSize: '0.8rem', color: selectedChallenge?.id === challenge.id ? 'var(--nexus-text, #ffffff)' : 'var(--nexus-text-secondary, #cccccc)' }} />
                </ListItem>
              </Tooltip>
            ))}
          </Box>
        )}
        </List>
      </Box>

      {/* Resize Handle */}
      <Box
        onMouseDown={handleMouseDown}
        sx={{
          position: 'absolute',
          top: 0,
          right: 0,
          width: 4,
          height: '100%',
          cursor: 'col-resize',
          backgroundColor: 'transparent',
          '&:hover': {
            backgroundColor: 'rgba(14, 99, 156, 0.5)',
          },
          transition: 'background-color 0.2s ease',
          zIndex: 1000
        }}
      />
    </Box>
  );

  // Settings Modal Component
  const SettingsModal = () => (
    <Dialog 
      open={settingsOpen} 
      onClose={() => setSettingsOpen(false)}
      maxWidth="md"
      fullWidth
      disableEnforceFocus
      disableAutoFocus
      disableRestoreFocus
      style={{ zIndex: 9999 }}
    >
      <DialogTitle>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6">⚙️ NEXUS IDE Settings</Typography>
          <IconButton onClick={() => setSettingsOpen(false)}>
            <Close />
          </IconButton>
        </Box>
      </DialogTitle>
      <DialogContent sx={{ p: 2 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>⚙️ IDE Settings</Typography>
        
        <Box sx={{ mb: 2 }}>
          <Typography variant="subtitle1" sx={{ mb: 1 }}>🎨 Appearance</Typography>
          <FormControlLabel 
            control={<Switch defaultChecked />} 
            label="Dark Mode" 
            sx={{ mb: 1 }}
          />
          <FormControlLabel control={<Switch defaultChecked />} label="Glassmorphic Effects" />
          <FormControlLabel control={<Switch />} label="High Contrast" />
        </Box>
        
        <Box sx={{ mb: 2 }}>
          <Typography variant="subtitle1" sx={{ mb: 1 }}>🚀 Performance</Typography>
          <FormControlLabel control={<Switch defaultChecked />} label="Hardware Acceleration" />
          <FormControlLabel control={<Switch />} label="Preload Challenges" />
        </Box>

        <Accordion sx={{ 
          mb: 2, 
          background: 'rgba(0, 0, 0, 0.4)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '8px',
          color: 'white',
          '&:before': { display: 'none' }
        }}>
          <AccordionSummary expandIcon={<ExpandMore sx={{ color: 'white' }} />}>
            <Typography>🔧 IDE Behavior</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <FormControlLabel control={<Switch defaultChecked />} label="Auto-save Challenges" />
            <FormControlLabel control={<Switch defaultChecked />} label="Show Traceability Tooltips" />
            <FormControlLabel control={<Switch />} label="Enable AI Suggestions" />
            <FormControlLabel control={<Switch defaultChecked />} label="Multi-tab Support" />
          </AccordionDetails>
        </Accordion>

        <Accordion sx={{ 
          mb: 2, 
          background: 'rgba(0, 0, 0, 0.4)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '8px',
          color: 'white',
          '&:before': { display: 'none' }
        }}>
          <AccordionSummary expandIcon={<ExpandMore sx={{ color: 'white' }} />}>
            <Typography>🚀 Performance</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <FormControlLabel control={<Switch defaultChecked />} label="Hardware Acceleration" />
            <FormControlLabel control={<Switch />} label="Preload Challenges" />
            <FormControlLabel control={<Switch defaultChecked />} label="Lazy Loading" />
          </AccordionDetails>
        </Accordion>

        <Accordion sx={{ 
          mb: 2, 
          background: 'rgba(0, 0, 0, 0.4)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '8px',
          color: 'white',
          '&:before': { display: 'none' }
        }}>
          <AccordionSummary expandIcon={<ExpandMore sx={{ color: 'white' }} />}>
            <Typography>🔒 Security & Privacy</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <FormControlLabel control={<Switch defaultChecked />} label="Session Persistence" />
            <FormControlLabel control={<Switch />} label="Analytics Collection" />
            <FormControlLabel control={<Switch defaultChecked />} label="Secure Storage" />
          </AccordionDetails>
        </Accordion>
      </DialogContent>
    </Dialog>
  );

  // Themes Modal Component
  const ThemesModal = () => (
    <Dialog 
      open={themesOpen} 
      onClose={() => setThemesOpen(false)} 
      maxWidth="md" 
      fullWidth
      disableEnforceFocus
      disableRestoreFocus
    >
      <DialogTitle>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6">🎨 NEXUS Themes</Typography>
          <IconButton onClick={() => setThemesOpen(false)}>
            <Close />
          </IconButton>
        </Box>
      </DialogTitle>
      <DialogContent sx={{ p: 2 }}>
        <ThemeSelector 
          currentTheme={currentTheme}
          onThemeChange={(themeId) => {
            console.log('Theme changed to:', themeId);
            setCurrentTheme(themeId);
            // Apply theme comprehensively
            const theme = getTheme(themeId);
            const root = document.documentElement;
            
            // Apply all theme colors as CSS variables
            root.style.setProperty('--nexus-primary', theme.colors.primary);
            root.style.setProperty('--nexus-secondary', theme.colors.secondary);
            root.style.setProperty('--nexus-background', theme.colors.background);
            root.style.setProperty('--nexus-surface', theme.colors.surface);
            root.style.setProperty('--nexus-text', theme.colors.text);
            root.style.setProperty('--nexus-accent', theme.colors.accent);
            
            // Apply glassmorphic effects
            if (theme.glassmorphic) {
              root.style.setProperty('--nexus-glass-bg', theme.glassmorphic.background);
              root.style.setProperty('--nexus-glass-border', theme.glassmorphic.border);
              root.style.setProperty('--nexus-glass-blur', theme.glassmorphic.backdropFilter);
            }
            
            // Store theme preference
            localStorage.setItem('nexus_theme', themeId);
            
            // Force re-render by updating a dummy state
            setAutoSaveStatus(prev => prev === 'saved' ? 'saved' : 'saved');
          }}
        />
      </DialogContent>
    </Dialog>
  );

  // Advanced Search Modal Component
  const SearchModal = () => (
    <Dialog 
      open={searchOpen} 
      onClose={() => setSearchOpen(false)}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          background: 'rgba(37, 37, 38, 0.95)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          color: 'white'
        }
      }}
    >
      <DialogTitle sx={{ 
        borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <Typography variant="h6">🔍 Advanced Search</Typography>
        <IconButton onClick={() => setSearchOpen(false)} sx={{ color: 'white' }}>
          <Close />
        </IconButton>
      </DialogTitle>
      <DialogContent sx={{ p: 3 }}>
        <TextField
          fullWidth
          placeholder="Search challenges, projects, domains..."
          variant="outlined"
          sx={{ 
            mb: 3,
            '& .MuiOutlinedInput-root': {
              color: 'white',
              '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.3)' },
              '&:hover fieldset': { borderColor: 'rgba(255, 255, 255, 0.5)' },
              '&.Mui-focused fieldset': { borderColor: '#0e639c' }
            }
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search sx={{ color: 'rgba(255, 255, 255, 0.7)' }} />
              </InputAdornment>
            ),
          }}
        />

        <Accordion sx={{ 
          mb: 2, 
          background: 'rgba(0, 0, 0, 0.4)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '8px',
          color: 'white',
          '&:before': { display: 'none' }
        }}>
          <AccordionSummary expandIcon={<ExpandMore sx={{ color: 'white' }} />}>
            <Typography>🏷️ Filter by Domain</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {Object.keys(DOMAIN_ICONS).map(domain => (
                <Chip 
                  key={domain}
                  label={domain}
                  variant="outlined"
                  sx={{ color: 'white', borderColor: 'rgba(255, 255, 255, 0.3)' }}
                />
              ))}
            </Box>
          </AccordionDetails>
        </Accordion>

        <Accordion sx={{ 
          mb: 2, 
          background: 'rgba(0, 0, 0, 0.4)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '8px',
          color: 'white',
          '&:before': { display: 'none' }
        }}>
          <AccordionSummary expandIcon={<ExpandMore sx={{ color: 'white' }} />}>
            <Typography>📊 Filter by Status</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {['completed', 'in-progress', 'planning'].map(status => (
                <Chip 
                  key={status}
                  label={status}
                  variant="outlined"
                  sx={{ color: 'white', borderColor: 'rgba(255, 255, 255, 0.3)' }}
                />
              ))}
            </Box>
          </AccordionDetails>
        </Accordion>

        <Accordion sx={{ 
          mb: 2, 
          background: 'rgba(0, 0, 0, 0.4)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '8px',
          color: 'white',
          '&:before': { display: 'none' }
        }}>
          <AccordionSummary expandIcon={<ExpandMore sx={{ color: 'white' }} />}>
            <Typography>📅 Date Range</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                label="From"
                type="date"
                sx={{ 
                  '& .MuiOutlinedInput-root': { color: 'white' },
                  '& .MuiInputLabel-root': { color: 'rgba(255, 255, 255, 0.7)' }
                }}
                InputLabelProps={{ shrink: true }}
              />
              <TextField
                label="To"
                type="date"
                sx={{ 
                  '& .MuiOutlinedInput-root': { color: 'white' },
                  '& .MuiInputLabel-root': { color: 'rgba(255, 255, 255, 0.7)' }
                }}
                InputLabelProps={{ shrink: true }}
              />
            </Box>
          </AccordionDetails>
        </Accordion>
      </DialogContent>
      <DialogActions sx={{ p: 3, borderTop: '1px solid rgba(255, 255, 255, 0.1)' }}>
        <Button onClick={() => setSearchOpen(false)} sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
          Clear
        </Button>
        <Button variant="contained" sx={{ bgcolor: '#0e639c', '&:hover': { bgcolor: '#1177bb' } }}>
          Search
        </Button>
      </DialogActions>
    </Dialog>
  );

  return (
    <Box sx={{ 
      display: 'flex', 
      height: '100vh', 
      bgcolor: 'var(--nexus-background, #1e1e1e)',
      color: 'var(--nexus-text, #ffffff)',
      transition: 'all 0.3s ease'
    }}>
      {/* Top App Bar */}
      <AppBar 
        position="fixed" 
        sx={{ 
          zIndex: (theme) => theme.zIndex.drawer + 1,
          background: 'var(--nexus-glass-bg, rgba(50, 50, 51, 0.8))',
          backdropFilter: 'var(--nexus-glass-blur, blur(20px))',
          WebkitBackdropFilter: 'var(--nexus-glass-blur, blur(20px))',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
          borderBottom: 'var(--nexus-glass-border, 1px solid rgba(255, 255, 255, 0.1))',
          border: 'var(--nexus-glass-border, 1px solid rgba(255, 255, 255, 0.05))',
          transition: 'all 0.3s ease'
        }}
      >
        <Toolbar variant="dense" sx={{ minHeight: 48 }}>
          <IconButton
            color="inherit"
            onClick={handleDrawerToggle}
            edge="start"
            sx={{ mr: 2 }}
          >
            <MenuIcon />
          </IconButton>
          
          <TraceabilityTooltip
            userStory="US-IDE-001: As a user, I want a VSCode-like IDE interface for managing challenges across any domain"
            acceptanceCriteria={[
              "File explorer shows projects and challenges",
              "Tabbed interface for multiple open challenges", 
              "Domain-specific icons and organization",
              "Professional IDE-like appearance"
            ]}
            requirements={["FR-IDE-001: Universal IDE Interface"]}
            testCases={["TC-IDE-001: Verify file explorer functionality"]}
            implementation="VSCode-inspired interface with Material-UI components"
            priority="P0"
            storyPoints={8}
            status="✅ Implemented"
          >
            <Typography variant="h6" sx={{ flexGrow: 1, fontSize: '1rem', fontWeight: 500 }}>
              NEXUS IDE - Navigate, Evaluate, Execute, Unify Ideations Systematically
            </Typography>
          </TraceabilityTooltip>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, ml: 'auto' }}>
            <Tooltip key="run-challenge" title="Run Challenge">
              <IconButton color="inherit" size="small" onClick={() => {
                console.log('🚀 Running challenge:', selectedChallenge?.name);
                alert(`Running challenge: ${selectedChallenge?.name || 'No challenge selected'}\n\nThis will execute the challenge workflow through all ETVX gates.`);
              }}>
                <PlayArrow />
              </IconButton>
            </Tooltip>
            
            <Tooltip key="search" title="Advanced Search">
              <IconButton color="inherit" size="small" onClick={() => setSearchOpen(true)}>
                <Search />
              </IconButton>
            </Tooltip>

            <TraceabilityTooltip traceabilityKey="theme-system">
              <Tooltip key="themes" title="🎨 Themes">
                <IconButton 
                  color="inherit" 
                  size="small" 
                  onClick={() => {
                    console.log('Themes button clicked!');
                    setThemesOpen(true);
                  }}
                  sx={{
                    bgcolor: themesOpen ? 'rgba(255, 107, 53, 0.3)' : 'transparent',
                    '&:hover': { bgcolor: 'rgba(255, 107, 53, 0.2)' }
                  }}
                >
                  <Palette />
                </IconButton>
              </Tooltip>
            </TraceabilityTooltip>

            <TraceabilityTooltip traceabilityKey="ai-edit-assist">
              <Tooltip key="ai-assistant" title="🤖 AI Assistant">
                <IconButton 
                  color="inherit" 
                  size="small" 
                  onClick={() => {
                    console.log('AI Chat Panel toggled!');
                    setAiChatOpen(!aiChatOpen);
                  }}
                  sx={{
                    bgcolor: aiChatOpen ? 'rgba(76, 175, 80, 0.3)' : 'transparent',
                    '&:hover': { bgcolor: 'rgba(76, 175, 80, 0.2)' }
                  }}
                >
                  <BrainIcon />
                </IconButton>
              </Tooltip>
            </TraceabilityTooltip>

            {/* Wallet Balance Display */}
            {userWallet && (
              <TraceabilityTooltip traceabilityKey="nexuscoin-economy">
                <Tooltip key="wallet" title="💰 Your NXC Wallet">
                  <Box sx={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: 1, 
                    px: 1.5, 
                    py: 0.5,
                    bgcolor: 'rgba(76, 175, 80, 0.1)',
                    borderRadius: 2,
                    border: '1px solid rgba(76, 175, 80, 0.3)',
                    mr: 1
                  }}>
                    <Typography variant="body2" sx={{ color: '#4caf50', fontWeight: 600 }}>
                      {userWallet.balance.toFixed(0)} NXC
                    </Typography>
                    <Chip 
                      label={userWallet.reputation.level} 
                      size="small" 
                      sx={{ 
                        bgcolor: 'rgba(76, 175, 80, 0.2)', 
                        color: '#4caf50', 
                        fontSize: '0.75rem',
                        height: 20
                      }} 
                    />
                  </Box>
                </Tooltip>
              </TraceabilityTooltip>
            )}

            {/* Events Dashboard Button */}
            <TraceabilityTooltip traceabilityKey="event-management-system">
              <Tooltip key="events" title="🎯 Events Dashboard">
                <IconButton 
                  color="inherit" 
                  size="small" 
                  onClick={() => setEventDashboardOpen(true)}
                  sx={{
                    bgcolor: eventDashboardOpen ? 'rgba(14, 99, 156, 0.3)' : 'transparent',
                    '&:hover': { bgcolor: 'rgba(14, 99, 156, 0.2)' },
                    mr: 1
                  }}
                >
                  <EventIcon />
                </IconButton>
              </Tooltip>
            </TraceabilityTooltip>

            <Tooltip key="settings" title="⚙️ IDE Settings">
              <IconButton 
                color="inherit" 
                size="small" 
                onClick={() => {
                  console.log('Settings button clicked!');
                  setSettingsOpen(true);
                }}
                sx={{
                  bgcolor: settingsOpen ? 'rgba(14, 99, 156, 0.3)' : 'transparent',
                  '&:hover': { bgcolor: 'rgba(14, 99, 156, 0.2)' }
                }}
              >
                <Settings />
              </IconButton>
            </Tooltip>

            {/* Sprint 2: Notification Panel */}
            <NotificationPanel />

            <Tooltip key="user-profile" title={`${user?.username || 'User'} Profile`}>
              <IconButton
                color="inherit"
                onClick={(e) => setUserMenuAnchor(e.currentTarget)}
                size="small"
                sx={{ ml: 1 }}
              >
                <Avatar sx={{ 
                  width: 32, 
                  height: 32, 
                  bgcolor: 'rgba(14, 99, 156, 0.8)',
                  backdropFilter: 'blur(10px)',
                  border: '1px solid rgba(255, 255, 255, 0.2)'
                }}>
                  {user?.username?.[0]?.toUpperCase() || 'U'}
                </Avatar>
              </IconButton>
            </Tooltip>

            <Menu
              anchorEl={userMenuAnchor}
              open={Boolean(userMenuAnchor)}
              onClose={() => setUserMenuAnchor(null)}
            >
              <MenuItem onClick={() => {
                setUserMenuAnchor(null);
                setProfileManagerOpen(true);
              }}>
                <AccountCircle sx={{ mr: 1 }} /> Profile Settings
              </MenuItem>
              <MenuItem onClick={() => setUserMenuAnchor(null)}>
                <Dashboard sx={{ mr: 1 }} /> Dashboard
              </MenuItem>
              <MenuItem onClick={onLogout}>
                <Logout sx={{ mr: 1 }} /> Logout
              </MenuItem>
            </Menu>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Side Drawer */}
      <Drawer
        variant="persistent"
        anchor="left"
        open={drawerOpen}
        sx={{
          width: drawerOpen ? drawerWidth : 0,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: drawerWidth,
            boxSizing: 'border-box',
            bgcolor: 'transparent',
            border: 'none',
            overflow: 'hidden'
          },
        }}
      >
        <Toolbar variant="dense" sx={{ minHeight: 48 }} />
        <Box sx={{ display: 'flex', height: 'calc(100% - 48px)' }}>
          {/* Left-most vertical strip menu */}
          <Box sx={{
            width: 44,
            height: '100%',
            borderRight: '1px solid var(--nexus-border, rgba(255,255,255,0.15))',
            background: 'var(--nexus-surface, rgba(30,30,30,0.7))',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            py: 1,
            gap: 1
          }}>
            <Tooltip title="Explorer" placement="right">
              <IconButton 
                size="small" 
                sx={{ 
                  color: 'var(--nexus-text, #fff)',
                  bgcolor: activeDrawerPane === 'explorer' ? 'rgba(14, 99, 156, 0.3)' : 'transparent',
                  '&:hover': { bgcolor: 'rgba(14, 99, 156, 0.2)' }
                }} 
                onClick={() => { setDrawerOpen(true); setActiveDrawerPane('explorer'); }}
              >
                <FolderOpen fontSize="small" />
              </IconButton>
            </Tooltip>
            <TraceabilityTooltip traceabilityKey="team-collaboration">
              <Tooltip title="Teams" placement="right">
                <Badge color="primary" overlap="circular" badgeContent={teamsCount || 0} invisible={!teamsCount} sx={{ '& .MuiBadge-badge': { right: -2, top: 2 } }}>
                  <IconButton 
                    size="small" 
                    sx={{ 
                      color: 'var(--nexus-text, #fff)',
                      bgcolor: activeDrawerPane === 'teams' ? 'rgba(76, 175, 80, 0.25)' : 'transparent',
                      '&:hover': { bgcolor: 'rgba(76, 175, 80, 0.2)' }
                    }} 
                    onClick={() => { setDrawerOpen(true); setActiveDrawerPane('teams'); }}
                  >
                    <Groups fontSize="small" />
                  </IconButton>
                </Badge>
              </Tooltip>
            </TraceabilityTooltip>
          </Box>
          {/* Explorer + Team Panel stack */}
          <Box sx={{ flex: 1, overflow: 'hidden' }}>
            {activeDrawerPane === 'explorer' ? (
              sidebarContent
            ) : (
              <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <TeamPanel 
                  user={user} 
                  selectedChallenge={selectedChallenge} 
                  onTeamsChanged={(count) => setTeamsCount(count)}
                />
              </Box>
            )}
          </Box>
        </Box>
      </Drawer>

      {/* Main Content Area */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          bgcolor: 'var(--nexus-background, #1e1e1e)',
          transition: (theme) => theme.transitions.create(['margin', 'width'], {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.leavingScreen,
          }),
          marginLeft: drawerOpen ? 0 : `-${drawerWidth}px`,
          marginRight: aiChatOpen ? `${aiChatWidth}px` : 0,
          width: aiChatOpen ? `calc(100% - ${aiChatWidth}px)` : '100%',
          display: 'flex',
          flexDirection: 'column',
          height: '100vh'
        }}
      >
        <Toolbar variant="dense" sx={{ minHeight: 48 }} />
        
        {/* Tab Bar */}
        {openChallenges.length > 0 && (
          <TraceabilityTooltip traceabilityKey="nexus-ide-tabs">
            <Box sx={{ 
              borderBottom: '1px solid var(--nexus-border, #333)', 
              bgcolor: 'var(--nexus-surface, #2d2d30)',
              flexShrink: 0,
              height: 36
            }}>
              <Tabs
                value={activeTab}
                onChange={handleTabChange}
                variant="scrollable"
                scrollButtons="auto"
                sx={{
                  minHeight: 36,
                   '& .MuiTab-root': {
                    minHeight: 36,
                    fontSize: '0.8rem',
                     color: 'var(--nexus-text-secondary, #cccccc)',
                    textTransform: 'none'
                  },
                   '& .Mui-selected': {
                    color: 'var(--nexus-text, #ffffff)'
                  }
                }}
              >
              {openChallenges.map((challenge, index) => (
                <Tab
                  key={challenge.id || index}
                  label={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <span>{getDomainIcon(challenge.domain)}</span>
                      <span>
                        {challenge.viewMode === 'editor' ? `🏗️ ${challenge.name} (Editor)` : challenge.name}
                      </span>
                      <Box
                        component="span"
                        onClick={(e) => handleTabClose(e, challenge.tabId || challenge.id)}
                        sx={{ 
                          ml: 1, 
                          p: 0.25, 
                          color: 'inherit',
                          cursor: 'pointer',
                          borderRadius: '4px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: 20,
                          height: 20,
                          fontSize: '14px',
                          '&:hover': {
                            backgroundColor: 'rgba(255, 255, 255, 0.1)',
                            transform: 'scale(1.1)'
                          },
                          transition: 'all 0.2s ease'
                        }}
                      >
                        ×
                      </Box>
                    </Box>
                  }
                />
              ))}
              </Tabs>
            </Box>
          </TraceabilityTooltip>
        )}

        {/* Breadcrumb Navigation */}
        {selectedChallenge && (
          <Box sx={{ 
            px: 3, 
            py: 1, 
            borderBottom: '1px solid var(--nexus-border, #333)',
            background: 'var(--nexus-glass-bg, rgba(45,45,48,0.8))',
            backdropFilter: 'var(--nexus-glass-blur, blur(10px))',
            flexShrink: 0,
            minHeight: 40
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'var(--nexus-text-secondary, #cccccc)' }}>
              <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>
                {getDomainIcon(selectedChallenge.domain)}
              </Typography>
              <Typography variant="body2" sx={{ fontSize: '0.8rem', color: 'var(--nexus-text-secondary, #888)' }}>
                {selectedChallenge.domain}
              </Typography>
              <Typography variant="body2" sx={{ fontSize: '0.8rem', color: 'var(--nexus-text-secondary, #888)' }}>
                /
              </Typography>
              <Typography variant="body2" sx={{ fontSize: '0.8rem', fontWeight: 500 }}>
                {selectedChallenge.name}
              </Typography>
              <Box sx={{ ml: 'auto', display: 'flex', alignItems: 'center', gap: 1 }}>
                {/* Auto-save Status */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  {autoSaveStatus === 'saving' && (
                    <React.Fragment key="saving-status">
                      <Box
                        sx={{
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          bgcolor: '#ff9800',
                          animation: 'pulse 1.5s infinite'
                        }}
                      />
                      <Typography variant="body2" sx={{ fontSize: '0.7rem', color: '#ff9800' }}>
                        Saving...
                      </Typography>
                    </React.Fragment>
                  )}
                  {autoSaveStatus === 'saved' && (
                    <React.Fragment key="saved-status">
                      <Box
                        sx={{
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          bgcolor: '#4caf50'
                        }}
                      />
                      <Typography variant="body2" sx={{ fontSize: '0.7rem', color: '#4caf50' }}>
                        Saved
                      </Typography>
                    </React.Fragment>
                  )}
                </Box>
                <Chip 
                  label={selectedChallenge.status}
                  size="small"
                  color={getStatusColor(selectedChallenge.status)}
                  sx={{ height: 20, fontSize: '0.7rem' }}
                />
              </Box>
            </Box>
          </Box>
        )}

        {/* Challenge Content Area */}
        <Box sx={{ flexGrow: 1, overflow: 'auto', minHeight: 0 }}>
          {selectedChallenge ? (
            <Box sx={{ bgcolor: 'var(--nexus-background, #1e1e1e)', minHeight: '100%' }}>
              {selectedChallenge.type === 'tool-ai-synthesizer' ? (
                <AIChallengesSynthesizer
                  onChallengeGenerated={handleAIGeneratedChallenge}
                />
              ) : selectedChallenge.type === 'tool-sprint-2-demo' ? (
                <Sprint2Demo />
              ) : selectedChallenge.type === 'tool-progressive-elaboration-demo' ? (
                <ProgressiveElaborationDemo />
              ) : selectedChallenge.type === 'markdown-document' || selectedChallenge.name?.endsWith('.md') ? (
                <MarkdownViewer
                  content={selectedChallenge.content || selectedChallenge.markdownContent || '# New Document\n\nStart writing your documentation here...'}
                  filePath={selectedChallenge.name}
                  onSave={(markdownContent) => {
                    const updatedChallenge = {
                      ...selectedChallenge,
                      content: markdownContent,
                      markdownContent,
                      updated_at: new Date().toISOString()
                    };
                    
                    // Update challenge in storage
                    storeChallengeData(updatedChallenge.id, {
                      content: markdownContent,
                      markdownContent,
                      type: 'markdown-document',
                      updated_at: new Date().toISOString()
                    });
                    
                    // Update selected challenge
                    setSelectedChallenge(updatedChallenge);
                    
                    // Update in open challenges
                    const updatedOpenChallenges = openChallenges.map(c => 
                      c.id === updatedChallenge.id ? updatedChallenge : c
                    );
                    setOpenChallenges(updatedOpenChallenges);
                  }}
                  onUpdate={(markdownContent) => {
                    const updatedChallenge = {
                      ...selectedChallenge,
                      content: markdownContent,
                      markdownContent,
                      updated_at: new Date().toISOString()
                    };
                    setSelectedChallenge(updatedChallenge);
                  }}
                />
              ) : selectedChallenge.viewMode === 'editor' ? (
                <ChallengeEditor
                  challenge={selectedChallenge}
                  onDocumentOpen={async (documentPath) => {
                    try {
                      console.log(`📄 Loading document: ${documentPath}`);
                      let content = `# Loading ${documentPath}...\n\nPlease wait while the document loads.`;
                      
                      // Parse the document path to extract challengeId, userId, and fileName
                      const pathParts = documentPath.split('/');
                      if (pathParts.length >= 4) {
                        const challengeId = pathParts[0];
                        const userId = pathParts[1];
                        const fileType = pathParts[2]; // should be 'docs'
                        const fileName = pathParts.slice(3).join('/'); // handle nested paths
                        
                        // Try to load from API first
                        try {
                          const apiResponse = await fetch(`http://localhost:8000/api/challenge-file/${challengeId}/${userId}/${fileType}/${fileName}`);
                          if (apiResponse.ok) {
                            const data = await apiResponse.json();
                            content = data.content;
                            console.log(`✅ Loaded ${fileName} from API`);
                          } else {
                            throw new Error('API load failed, trying direct fetch');
                          }
                        } catch (apiError) {
                          console.log(`⚠️ API load failed, trying direct fetch: ${apiError.message}`);
                          // Fallback to direct fetch from public folder
                          const fullPath = documentPath.startsWith('/cid_') || documentPath.startsWith('cid_') ? documentPath : `cid_1_nexus_platform/suresundar/${documentPath}`;
                          const fetchPath = fullPath.startsWith('/') ? fullPath : `/${fullPath}`;
                          console.log(`🔍 Direct fetch attempting: ${fetchPath}`);
                          const directResponse = await fetch(fetchPath);
                          if (directResponse.ok) {
                            content = await directResponse.text();
                            console.log(`✅ Loaded ${fileName} from direct fetch`);
                          } else {
                            throw new Error(`Both API and direct fetch failed`);
                          }
                        }
                      } else {
                        // Path doesn't match full format - assume relative to current challenge
                        const fullPath = documentPath.startsWith('cid_') ? documentPath : `cid_1_nexus_platform/suresundar/${documentPath}`;
                        
                        // Try direct fetch with full path
                        const directResponse = await fetch(`/${fullPath}`);
                        if (directResponse.ok) {
                          content = await directResponse.text();
                          console.log(`✅ Loaded relative path ${documentPath} from ${fullPath}`);
                        } else {
                          throw new Error(`Failed to load document from ${fullPath}`);
                        }
                      }
                      
                      // Create a markdown document challenge and open it
                      const markdownDoc = {
                        id: `md_${Date.now()}`,
                        name: documentPath.split('/').pop() || 'Document',
                        type: 'markdown-document',
                        filePath: documentPath,
                        content: content,
                        markdownContent: content // MarkdownViewer expects this
                      };
                      handleChallengeOpen(markdownDoc);
                    } catch (error) {
                      console.error('Error loading document:', error);
                      // Create document with error message
                      const errorContent = `# Error Loading Document\n\nFailed to load \`${documentPath}\`\n\nError: ${error.message}\n\n## Troubleshooting\n- Check if the backend API is running on port 8000\n- Verify the file exists at the specified path\n- Check browser console for more details\n\n## Path Details\n- Document Path: \`${documentPath}\`\n- Timestamp: ${new Date().toISOString()}`;
                      const markdownDoc = {
                        id: `md_${Date.now()}`,
                        name: documentPath.split('/').pop() || 'Document',
                        type: 'markdown-document',
                        filePath: documentPath,
                        content: errorContent,
                        markdownContent: errorContent
                      };
                      handleChallengeOpen(markdownDoc);
                    }
                  }}
                  onSave={async (updatedGateData) => {
                    console.log('💾 Saving ETVX Gate Data:', updatedGateData);
                    
                    try {
                      // Save the updated gate data to the backend
                      const challengeId = updatedGateData.id || 'cid_1_nexus_platform';
                      const userId = 'suresundar'; // Current user
                      
                      // Prepare the data for saving
                      const saveData = {
                        meta_info: {
                          title: updatedGateData.name || 'NEXUS Platform Development',
                          description: updatedGateData.description || 'Universal systematic methodology platform',
                          total_gates: updatedGateData.gates?.length || 30,
                          completed_gates: updatedGateData.gates?.filter(g => 
                            g.etvx_criteria && Object.keys(g.etvx_criteria).length > 0
                          ).length || 0,
                          last_updated: new Date().toISOString()
                        },
                        gates: updatedGateData.gates || []
                      };
                      
                      console.log('📤 Sending save request:', saveData);
                      
                      // Try to save via API first
                      try {
                        const response = await fetch(`http://localhost:8000/api/challenge/${challengeId}/${userId}/meta_gates`, {
                          method: 'POST',
                          headers: {
                            'Content-Type': 'application/json',
                          },
                          body: JSON.stringify(saveData)
                        });
                        
                        if (response.ok) {
                          console.log('✅ Successfully saved gate data via API');
                          // Show success notification
                          setNotificationBadgeCount(prev => prev + 1);
                          return;
                        } else {
                          throw new Error(`API save failed: ${response.status}`);
                        }
                      } catch (apiError) {
                        console.log('⚠️ API save failed, storing locally:', apiError.message);
                        
                        // Fallback: Store in localStorage for persistence across sessions
                        const storageKey = `nexus_gate_data_${challengeId}_${userId}`;
                        localStorage.setItem(storageKey, JSON.stringify(saveData));
                        console.log('✅ Saved gate data to localStorage:', storageKey);
                      }
                      
                      // Update the current challenge data in state immediately
                      const updatedChallenge = {
                        ...updatedGateData,
                        lastSaved: new Date().toISOString(),
                        viewMode: 'editor' // Maintain editor mode
                      };
                      
                      setOpenChallenges(prev => prev.map(challenge => 
                        challenge.id === challengeId 
                          ? updatedChallenge
                          : challenge
                      ));
                      
                      // Update selected challenge if it's the one being saved
                      if (selectedChallenge?.id === challengeId) {
                        setSelectedChallenge(updatedChallenge);
                      }
                      
                      // Update in-memory storage for immediate retrieval
                      setChallengeStorage(prev => new Map(prev.set(challengeId, {
                        xml: updatedGateData.content || `<!-- Saved challenge data for ${challengeId} -->`,
                        gates: updatedGateData.gates || [],
                        etvx: {},
                        lifecycle_phase: 'in_progress',
                        lastSaved: new Date().toISOString()
                      })));
                      
                      console.log('✅ Gate data saved and state updated immediately');
                      
                    } catch (error) {
                      console.error('❌ Failed to save gate data:', error);
                      alert(`Failed to save changes: ${error.message}`);
                    }
                  }}
                  onClose={() => {
                    // Remove the editor tab from open challenges
                    const updatedOpenChallenges = openChallenges.filter(c => c.tabId !== selectedChallenge.tabId);
                    setOpenChallenges(updatedOpenChallenges);
                    
                    // Set selected challenge to the first remaining challenge or null
                    setSelectedChallenge(updatedOpenChallenges.length > 0 ? updatedOpenChallenges[0] : null);
                  }}
                />
              ) : (
                <ChallengeViewer 
                  challenge={selectedChallenge}
                  onDocumentOpen={async (documentPath) => {
                    try {
                      console.log(`📄 Loading document: ${documentPath}`);
                      let content = `# Loading ${documentPath}...\n\nPlease wait while the document loads.`;
                      
                      // Parse the document path to extract challengeId, userId, and fileName
                      const pathParts = documentPath.split('/');
                      if (pathParts.length >= 4) {
                        const challengeId = pathParts[0];
                        const userId = pathParts[1];
                        const fileType = pathParts[2]; // should be 'docs'
                        const fileName = pathParts.slice(3).join('/'); // handle nested paths
                        
                        // Try to load from API first
                        try {
                          const apiResponse = await fetch(`http://localhost:8000/api/challenge-file/${challengeId}/${userId}/${fileType}/${fileName}`);
                          if (apiResponse.ok) {
                            const data = await apiResponse.json();
                            content = data.content;
                            console.log(`✅ Loaded ${fileName} from API`);
                          } else {
                            throw new Error('API load failed, trying direct fetch');
                          }
                        } catch (apiError) {
                          console.log(`⚠️ API load failed, trying direct fetch: ${apiError.message}`);
                          // Fallback to direct fetch from public folder
                          const fullPath = documentPath.startsWith('/cid_') || documentPath.startsWith('cid_') ? documentPath : `cid_1_nexus_platform/suresundar/${documentPath}`;
                          const fetchPath = fullPath.startsWith('/') ? fullPath : `/${fullPath}`;
                          console.log(`🔍 Direct fetch attempting: ${fetchPath}`);
                          const directResponse = await fetch(fetchPath);
                          if (directResponse.ok) {
                            content = await directResponse.text();
                            console.log(`✅ Loaded ${fileName} from direct fetch`);
                          } else {
                            throw new Error(`Both API and direct fetch failed`);
                          }
                        }
                      } else {
                        // Path doesn't match full format - assume relative to current challenge
                        const fullPath = documentPath.startsWith('cid_') ? documentPath : `cid_1_nexus_platform/suresundar/${documentPath}`;
                        
                        // Try direct fetch with full path
                        const directResponse = await fetch(`/${fullPath}`);
                        if (directResponse.ok) {
                          content = await directResponse.text();
                          console.log(`✅ Loaded relative path ${documentPath} from ${fullPath}`);
                        } else {
                          throw new Error(`Failed to load document from ${fullPath}`);
                        }
                      }
                      
                      // Create a markdown document challenge and open it
                      const markdownDoc = {
                        id: `md_${Date.now()}`,
                        name: documentPath.split('/').pop() || 'Document',
                        type: 'markdown-document',
                        filePath: documentPath,
                        content: content,
                        markdownContent: content // MarkdownViewer expects this
                      };
                      handleChallengeOpen(markdownDoc);
                    } catch (error) {
                      console.error('Error loading document:', error);
                      // Create document with error message
                      const errorContent = `# Error Loading Document\n\nFailed to load \`${documentPath}\`\n\nError: ${error.message}\n\n## Troubleshooting\n- Check if the backend API is running on port 8000\n- Verify the file exists at the specified path\n- Check browser console for more details\n\n## Path Details\n- Document Path: \`${documentPath}\`\n- Timestamp: ${new Date().toISOString()}`;
                      const markdownDoc = {
                        id: `md_${Date.now()}`,
                        name: documentPath.split('/').pop() || 'Document',
                        type: 'markdown-document',
                        filePath: documentPath,
                        content: errorContent,
                        markdownContent: errorContent
                      };
                      handleChallengeOpen(markdownDoc);
                    }
                  }}
                  onSave={(updatedChallenge) => {
                    // Update challenge in storage
                    storeChallengeData(updatedChallenge.id, {
                      xml: updatedChallenge.xml,
                      gates: updatedChallenge.gates,
                      etvx: updatedChallenge.etvx,
                      lifecycle_phase: updatedChallenge.lifecycle_phase,
                      domain: updatedChallenge.domain,
                      updated_at: new Date().toISOString()
                    });
                    
                    // Update selected challenge
                    setSelectedChallenge(updatedChallenge);
                    
                    // Update in open challenges
                    const updatedOpenChallenges = openChallenges.map(c => 
                      c.id === updatedChallenge.id ? updatedChallenge : c
                    );
                    setOpenChallenges(updatedOpenChallenges);
                    
                    // Update projects structure
                    const updatedProjects = projects.map(project => ({
                      ...project,
                      challenges: project.challenges.map(challenge => 
                        challenge.id === updatedChallenge.id 
                          ? { ...challenge, status: updatedChallenge.status, lifecycle_phase: updatedChallenge.lifecycle_phase }
                          : challenge
                      )
                    }));
                    setProjects(updatedProjects);
                  }}
                />
              )}
            </Box>
          ) : (
            <Box sx={{ 
              display: 'flex', 
              flexDirection: 'column', 
              alignItems: 'center', 
              justifyContent: 'center', 
              height: '100%',
              color: '#cccccc'
            }}>
              <Typography variant="h4" gutterBottom>
                Welcome to NEXUS IDE
              </Typography>
              <Typography variant="body1" paragraph>
                Navigate, Evaluate, Execute, Unify Ideations Systematically
              </Typography>
              <Typography variant="body2" color="#888" paragraph>
                Select a challenge from the explorer to get started, or create a new one.
              </Typography>
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={handleCreateChallenge}
                sx={{ mt: 2, mr: 1, bgcolor: '#0e639c', '&:hover': { bgcolor: '#1177bb' } }}
              >
                Create New Challenge
              </Button>
              <Button
                variant="outlined"
                startIcon={<Refresh />}
                onClick={refreshChallenges}
                sx={{ mt: 2, borderColor: '#4caf50', color: '#4caf50', '&:hover': { borderColor: '#66bb6a', bgcolor: 'rgba(76, 175, 80, 0.1)' } }}
              >
                Refresh from File System
              </Button>
            </Box>
          )}
        </Box>
      </Box>

      {/* Context Menu */}
      <Menu
        open={contextMenu !== null}
        onClose={handleContextMenuClose}
        anchorReference="anchorPosition"
        anchorPosition={
          contextMenu !== null
            ? { top: contextMenu.mouseY, left: contextMenu.mouseX }
            : undefined
        }
        PaperProps={{
          sx: {
            background: 'rgba(37, 37, 38, 0.9)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            color: 'white',
            minWidth: 180
          }
        }}
      >
        <MenuItem onClick={() => handleContextMenuAction('open')}>
          <ListItemIcon sx={{ color: 'white' }}>
            <Launch fontSize="small" />
          </ListItemIcon>
          <ListItemText>Open Challenge</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => handleContextMenuAction('edit-gates')}>
          <ListItemIcon sx={{ color: '#bb86fc' }}>
            <Timeline fontSize="small" />
          </ListItemIcon>
          <ListItemText>🏗️ Edit ETVX Gates</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => handleContextMenuAction('duplicate')}>
          <ListItemIcon sx={{ color: 'white' }}>
            <FileCopy fontSize="small" />
          </ListItemIcon>
          <ListItemText>Duplicate</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => handleContextMenuAction('rename')}>
          <ListItemIcon sx={{ color: 'white' }}>
            <Edit fontSize="small" />
          </ListItemIcon>
          <ListItemText>Rename</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => handleContextMenuAction('properties')}>
          <ListItemIcon sx={{ color: '#4fc3f7' }}>
            <Settings fontSize="small" />
          </ListItemIcon>
          <ListItemText>Properties</ListItemText>
        </MenuItem>
        <Divider sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)' }} />
        <MenuItem onClick={() => handleContextMenuAction('delete')} sx={{ color: '#f44336' }}>
          <ListItemIcon sx={{ color: '#f44336' }}>
            <Delete fontSize="small" />
          </ListItemIcon>
          <ListItemText>Delete</ListItemText>
        </MenuItem>
      </Menu>

      {/* Settings Modal */}
      <Dialog
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            background: 'rgba(37, 37, 38, 0.8)',
            backdropFilter: 'blur(30px)',
            WebkitBackdropFilter: 'blur(30px)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            boxShadow: '0 16px 64px rgba(0, 0, 0, 0.5)',
            borderRadius: '12px',
            color: 'white'
          }
        }}
      >
        <DialogTitle sx={{ 
          borderBottom: '1px solid rgba(255, 255, 255, 0.2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'rgba(0, 0, 0, 0.2)',
          backdropFilter: 'blur(10px)',
          fontWeight: 600,
          letterSpacing: '0.5px'
        }}>
          ⚙️ NEXUS IDE Settings
          <IconButton onClick={() => setSettingsOpen(false)} sx={{ color: 'white' }}>
            <Close />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>🎨 Appearance & Theme</Typography>
          <Typography variant="body2" color="#cccccc" paragraph>
            Customize the look and feel of your NEXUS IDE experience.
          </Typography>
        </DialogContent>
      </Dialog>

      {/* Search Modal */}
      <Dialog
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            background: 'rgba(37, 37, 38, 0.8)',
            backdropFilter: 'blur(30px)',
            WebkitBackdropFilter: 'blur(30px)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            boxShadow: '0 16px 64px rgba(0, 0, 0, 0.5)',
            borderRadius: '12px',
            color: 'white'
          }
        }}
      >
        <DialogTitle sx={{ 
          borderBottom: '1px solid rgba(255, 255, 255, 0.2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'rgba(0, 0, 0, 0.2)',
          backdropFilter: 'blur(10px)',
          fontWeight: 600,
          letterSpacing: '0.5px'
        }}>
          🔍 Advanced Search
          <IconButton onClick={() => setSearchOpen(false)} sx={{ color: 'white' }}>
            <Close />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ p: 3 }}>
          <TextField
            fullWidth
            placeholder="Search challenges, projects, or content..."
            variant="outlined"
            sx={{
              mb: 2,
              '& .MuiOutlinedInput-root': {
                color: 'white',
                '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.3)' },
                '&:hover fieldset': { borderColor: 'rgba(255, 255, 255, 0.5)' },
                '&.Mui-focused fieldset': { borderColor: '#0e639c' }
              }
            }}
          />
          <Typography variant="body2" color="#cccccc">
            Use advanced search to find challenges across all domains and projects.
          </Typography>
        </DialogContent>
      </Dialog>

      {/* AI Challenge Synthesizer now opens in a workspace tab */}

      {/* XSD Challenge Creator */}
      <XSDChallengeCreator
        open={xsdChallengeCreatorOpen}
        onClose={() => setXsdChallengeCreatorOpen(false)}
        onChallengeCreated={handleXSDChallengeCreated}
      />

      {/* Themes Modal */}
      <Dialog
        open={themesOpen}
        onClose={() => setThemesOpen(false)}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: {
            background: 'rgba(37, 37, 38, 0.8)',
            backdropFilter: 'blur(30px)',
            WebkitBackdropFilter: 'blur(30px)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            boxShadow: '0 16px 64px rgba(0, 0, 0, 0.5)',
            borderRadius: '12px',
            color: 'white',
            maxHeight: '90vh'
          }
        }}
      >
        <DialogTitle sx={{ 
          borderBottom: '1px solid rgba(255, 255, 255, 0.2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'rgba(0, 0, 0, 0.2)',
          backdropFilter: 'blur(10px)',
          fontWeight: 600,
          letterSpacing: '0.5px'
        }}>
          🎨 NEXUS Themes - Professional Multi-Theme System
          <IconButton onClick={() => setThemesOpen(false)} sx={{ color: 'white' }}>
            <Close />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ p: 3, overflow: 'auto' }}>
          <ThemeSelector 
            currentTheme={currentTheme}
            onThemeChange={(newTheme) => {
              setCurrentTheme(newTheme);
              localStorage.setItem('nexus_theme', newTheme);
              console.log('🎨 Theme changed to:', newTheme);
            }}
          />
        </DialogContent>
      </Dialog>

      {/* AI Chat Panel */}
      {aiChatOpen && (
        <AIChatPanel
          open={aiChatOpen}
          onClose={() => setAiChatOpen(false)}
          currentChallenge={selectedChallenge}
          currentGate={null}
          contextData={{
            progress: 0,
            domain: selectedChallenge?.domain
          }}
          width={aiChatWidth}
        />
      )}

      {/* Event Dashboard Dialog */}
      <Dialog
        open={eventDashboardOpen}
        onClose={() => setEventDashboardOpen(false)}
        maxWidth="xl"
        fullWidth
        PaperProps={{
          sx: {
            height: '90vh',
            bgcolor: 'rgba(0, 0, 0, 0.9)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.1)'
          }
        }}
      >
        <EventDashboard currentUser={user} />
      </Dialog>

      {/* Challenge Properties Editor */}
      <Dialog 
        open={challengePropertiesOpen} 
        onClose={() => setChallengePropertiesOpen(false)}
        maxWidth="md" 
        fullWidth
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Settings sx={{ color: 'primary.main' }} />
            <Box>
              <Typography variant="h6">Challenge Properties</Typography>
              <Typography variant="body2" color="text.secondary">
                {editingChallenge?.name}
              </Typography>
            </Box>
          </Box>
        </DialogTitle>
        
        <DialogContent>
          {editingChallenge && (
            <Box sx={{ mt: 2 }}>
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Challenge Name"
                    value={editingChallenge.name || ''}
                    onChange={(e) => setEditingChallenge(prev => ({ ...prev, name: e.target.value }))}
                  />
                </Grid>
                
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    multiline
                    rows={3}
                    label="Description"
                    value={editingChallenge.description || ''}
                    onChange={(e) => setEditingChallenge(prev => ({ ...prev, description: e.target.value }))}
                  />
                </Grid>
                
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="Domain"
                    value={editingChallenge.domain || ''}
                    onChange={(e) => setEditingChallenge(prev => ({ ...prev, domain: e.target.value }))}
                  />
                </Grid>
                
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    select
                    label="Status"
                    value={editingChallenge.status || 'draft'}
                    onChange={(e) => setEditingChallenge(prev => ({ ...prev, status: e.target.value }))}
                    SelectProps={{ native: true }}
                  >
                    <option value="draft">Draft</option>
                    <option value="active">Active</option>
                    <option value="completed">Completed</option>
                    <option value="archived">Archived</option>
                  </TextField>
                </Grid>
                
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    select
                    label="Lifecycle Phase"
                    value={editingChallenge.lifecycle_phase || 'declared'}
                    onChange={(e) => setEditingChallenge(prev => ({ ...prev, lifecycle_phase: e.target.value }))}
                    SelectProps={{ native: true }}
                  >
                    <option value="declared">Declared</option>
                    <option value="planned">Planned</option>
                    <option value="in_progress">In Progress</option>
                    <option value="review">Review</option>
                    <option value="completed">Completed</option>
                  </TextField>
                </Grid>
                
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="Challenge ID"
                    value={editingChallenge.id || ''}
                    disabled
                    helperText="Challenge ID cannot be modified"
                  />
                </Grid>
                
                <Grid item xs={12}>
                  <Typography variant="h6" gutterBottom>Metadata</Typography>
                  <Box sx={{ bgcolor: 'background.paper', p: 2, borderRadius: 1, border: '1px solid', borderColor: 'divider' }}>
                    <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                      <strong>Created:</strong> {editingChallenge.created ? new Date(editingChallenge.created).toLocaleString() : 'Unknown'}
                      <br />
                      <strong>Last Modified:</strong> {editingChallenge.lastModified ? new Date(editingChallenge.lastModified).toLocaleString() : 'Unknown'}
                      <br />
                      <strong>Type:</strong> {editingChallenge.type || 'xsd-challenge'}
                      <br />
                      <strong>Quality Score:</strong> {editingChallenge.qualityScore || 'Not rated'}
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </Box>
          )}
        </DialogContent>
        
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={() => setChallengePropertiesOpen(false)}>
            Cancel
          </Button>
          <Button 
            variant="contained" 
            onClick={() => {
              if (editingChallenge) {
                // Update the challenge in projects
                setProjects(prev => prev.map(project => ({
                  ...project,
                  challenges: project.challenges.map(c => 
                    c.id === editingChallenge.id 
                      ? { ...editingChallenge, lastModified: new Date().toISOString() }
                      : c
                  )
                })));
                
                // Update in open challenges
                setOpenChallenges(prev => prev.map(c => 
                  c.id === editingChallenge.id ? { ...c, ...editingChallenge } : c
                ));
                
                // Update selected challenge if it's the edited one
                if (selectedChallenge?.id === editingChallenge.id) {
                  setSelectedChallenge(prev => ({ ...prev, ...editingChallenge }));
                }
                
                console.log('✅ Challenge properties updated:', editingChallenge.name);
                setNotificationBadgeCount(prev => prev + 1);
              }
              
              setChallengePropertiesOpen(false);
            }}
            startIcon={<Save />}
          >
            Save Changes
          </Button>
        </DialogActions>
      </Dialog>

      {/* Sprint 2: User Profile Manager */}
      <UserProfileManager 
        open={profileManagerOpen}
        onClose={() => setProfileManagerOpen(false)}
      />
    </Box>
  );
};

export default NexusIDE;
