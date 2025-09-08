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
import ThemeSelector from './ThemeSelector';
import AIChatPanel from './AIChatPanel';
import AIChallengesSynthesizer from './AIChallengesSynthesizer';
import EventDashboard from './EventDashboard';
import NexusEconomyService from '../services/NexusEconomyService';
import { getTheme, applyThemeToElement } from '../themes/nexusThemes';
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
  Code,
  Description,
  Folder,
  Event as EventIcon
} from '@mui/icons-material';
import TraceabilityTooltip from '../sprint1/components/TraceabilityTooltip';
import TeamPanel from './TeamPanel';
import MarkdownViewer from './MarkdownViewer';
import ChallengeFileExplorer from './ChallengeFileExplorer';
// import { isFeatureEnabled } from '../config/featureFlags';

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
  console.log('🚀 NexusIDE component loaded - with refresh functionality!');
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
  
  // Economy and Event Integration
  const [userWallet, setUserWallet] = useState(null);
  const [eventDashboardOpen, setEventDashboardOpen] = useState(false);
  const [currentTheme, setCurrentTheme] = useState(() => {
    return localStorage.getItem('nexus_theme') || 'glassmorphic-blue';
  });
  const [activeDrawerPane, setActiveDrawerPane] = useState('explorer'); // 'explorer' | 'teams'
  const [teamsCount, setTeamsCount] = useState(0);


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
        id: 'nexus-platform',
        name: 'NEXUS Platform',
        domain: 'Technology',
        challenges: [
          { id: 'auth-system', name: 'Authentication System', status: 'Completed', domain: 'Technology' },
          { id: 'ide-interface', name: 'IDE Interface', status: 'In Progress', domain: 'Technology' },
          { id: 'challenge-creator', name: 'Challenge Creator', status: 'In Progress', domain: 'Technology' }
        ]
      }
    ];
  });

  // Function to sync challenges from file system
  const syncChallengesFromFileSystem = async () => {
    try {
      console.log('🔄 Syncing challenges from file system...');
      
      // Get list of all cid_* directories from backend
      const response = await fetch('/api/challenges/list');
      console.log('📡 API Response status:', response.status);
      
      if (response.ok) {
        const data = await response.json();
        const fileSystemChallenges = data.challenges || [];
        
        console.log('📂 Found file system challenges:', fileSystemChallenges.length);
        console.log('📋 Challenge details:', fileSystemChallenges);
        
        // Merge file system challenges with localStorage challenges
        setProjects(prevProjects => {
          console.log('🔄 Current projects before merge:', prevProjects.length);
          const mergedProjects = [...prevProjects];
          let addedCount = 0;
          
          fileSystemChallenges.forEach(fsChal => {
            // Check if challenge already exists in localStorage projects
            const existsInProjects = mergedProjects.some(project => 
              project.challenges.some(challenge => challenge.id === fsChal.id)
            );
            
            if (!existsInProjects) {
              console.log('➕ Adding file system challenge:', fsChal.name, 'ID:', fsChal.id);
              addedCount++;
              
              // Add challenge to appropriate domain or create new project
              const domainProject = mergedProjects.find(p => p.domain === fsChal.domain);
              
              if (domainProject) {
                domainProject.challenges.push({
                  id: fsChal.id,
                  name: fsChal.name,
                  status: fsChal.status,
                  lifecycle_phase: fsChal.lifecycle_phase,
                  domain: fsChal.domain,
                  type: fsChal.type,
                  users: fsChal.users,
                  path: fsChal.path
                });
                console.log('📁 Added to existing project:', domainProject.name);
              } else {
                // Create new project for this domain
                const newProject = {
                  id: `project-${fsChal.domain.toLowerCase()}`,
                  name: fsChal.domain,
                  domain: fsChal.domain,
                  icon: DOMAIN_ICONS[fsChal.domain] || Engineering,
                  challenges: [{
                    id: fsChal.id,
                    name: fsChal.name,
                    status: fsChal.status,
                    lifecycle_phase: fsChal.lifecycle_phase,
                    domain: fsChal.domain,
                    type: fsChal.type,
                    users: fsChal.users,
                    path: fsChal.path
                  }]
                };
                mergedProjects.push(newProject);
                console.log('🆕 Created new project:', newProject.name);
              }
            } else {
              console.log('⏭️ Challenge already exists:', fsChal.id);
            }
          });
          
          console.log(`✅ Merge complete: Added ${addedCount} challenges`);
          console.log('🔄 Final projects count:', mergedProjects.length);
          
          // Update localStorage with merged projects
          localStorage.setItem('nexus_projects', JSON.stringify(mergedProjects));
          console.log('💾 Updated projects in localStorage');
          return mergedProjects;
        });
      } else {
        console.error('❌ API request failed:', response.status, response.statusText);
      }
    } catch (error) {
      console.error('❌ Error syncing challenges from file system:', error);
    }
  };

  // Load challenges from file system on component mount
  useEffect(() => {
    console.log('🚀 NexusIDE useEffect triggered');
    syncChallengesFromFileSystem();
  }, []); // Run once on mount

  // Add manual refresh function for testing
  const refreshChallenges = () => {
    console.log('🔄 Manual refresh triggered');
    syncChallengesFromFileSystem();
  };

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
    setContextMenu(
      contextMenu === null
        ? { mouseX: event.clientX + 2, mouseY: event.clientY - 6 }
        : null
    );
    setContextMenuTarget(target);
  };

  const handleContextMenuClose = () => {
    setContextMenu(null);
    setContextMenuTarget(null);
  };

  const handleContextMenuAction = (action) => {
    if (contextMenuTarget && action === 'open') {
      handleChallengeOpen(contextMenuTarget);
    } else if (contextMenuTarget && action === 'duplicate') {
      console.log('🔄 Duplicating challenge:', contextMenuTarget.name);
    } else if (contextMenuTarget && action === 'delete') {
      console.log('🗑️ Deleting challenge:', contextMenuTarget.name);
    } else if (contextMenuTarget && action === 'rename') {
      console.log('✏️ Renaming challenge:', contextMenuTarget.name);
    }
    handleContextMenuClose();
  };

  // Challenge Creation handlers
  const handleCreateChallenge = () => {
    setXsdChallengeCreatorOpen(true);
  };

  // AI Challenge Synthesizer handler
  const handleAIGeneratedChallenge = async (aiChallenge) => {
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
    
    await storeChallengeData(nexusChallenge.id, challengeData);
    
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

  const handleXSDChallengeCreated = async (challenge) => {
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
    
    await storeChallengeData(challenge.id, challengeData);
    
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
        handleTabClose(event, selectedChallenge.id);
      }
      
      // Ctrl/Cmd + T: Focus Explorer
      if ((event.ctrlKey || event.metaKey) && event.key === 't') {
        event.preventDefault();
        setDrawerOpen(true);
      }
      
      // Escape: Close modals
      if (event.key === 'Escape') {
        setSettingsOpen(false);
        setSearchOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [selectedChallenge, setSearchOpen, setSettingsOpen]);

  // Challenge storage system
  const [challengeStorage, setChallengeStorage] = useState(new Map());

  // Create challenge file structure on the backend
  const createChallengeFileStructure = async (challengeId, challengeData) => {
    try {
      const response = await fetch('/api/challenges/create-structure', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          challengeId,
          username: user?.username || 'anonymous',
          projectData: {},
          xmlData: challengeData.xml || ''
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      console.log('✅ Challenge file structure created:', result);
      return result;
    } catch (error) {
      console.error('❌ Failed to create challenge file structure:', error);
      return null;
    }
  };

  const storeChallengeData = async (challengeId, data) => {
    setChallengeStorage(prev => new Map(prev.set(challengeId, data)));
    // Also store in localStorage for persistence
    localStorage.setItem(`nexus_challenge_${challengeId}`, JSON.stringify(data));

    // If this is a new challenge with cid_* format, create file structure
    if (challengeId.startsWith('cid_') && !challengeStorage.has(challengeId)) {
      console.log(`🏗️ Creating file structure for new challenge: ${challengeId}`);
      await createChallengeFileStructure(challengeId, data);
    }
  };

  const retrieveChallengeData = (challengeId) => {
    // First check in-memory storage
    if (challengeStorage.has(challengeId)) {
      return challengeStorage.get(challengeId);
    }
    
    // Then check localStorage
    const stored = localStorage.getItem(`nexus_challenge_${challengeId}`);
    if (stored) {
      const data = JSON.parse(stored);
      setChallengeStorage(prev => new Map(prev.set(challengeId, data)));
      return data;
    }
    
    return null;
  };

  const handleChallengeOpen = (challenge) => {
    // Retrieve full challenge data including XML
    const fullChallengeData = retrieveChallengeData(challenge.id);
    
    const challengeToOpen = {
      ...challenge,
      content: fullChallengeData?.xml || challenge.content || `<!-- Challenge ${challenge.name} XML content -->`,
      xml: fullChallengeData?.xml,
      gates: fullChallengeData?.gates || [],
      etvx: fullChallengeData?.etvx || {},
      lifecycle_phase: fullChallengeData?.lifecycle_phase || 'declared'
    };

    if (!openChallenges.find(c => c.id === challenge.id)) {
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

  const handleTabClose = (event, challengeId) => {
    event.stopPropagation();
    const challengeIndex = openChallenges.findIndex(c => c.id === challengeId);
    const updatedChallenges = openChallenges.filter(c => c.id !== challengeId);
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
        WebkitBackdropFilter: 'var(--nexus-glass-blur, blur(10px))'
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
                onClick={async () => {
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
                  await storeChallengeData(markdownDoc.id, {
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
      <Box sx={{ px: 2, py: 1, borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
        <Chip label="Challenge Structure" size="small" onClick={() => setExplorerGrouping('challenge-structure')} color={explorerGrouping === 'challenge-structure' ? 'primary' : 'default'} sx={{ mr: 1 }} />
        <Chip label="User → Domain" size="small" onClick={() => setExplorerGrouping('user-domain')} color={explorerGrouping === 'user-domain' ? 'primary' : 'default'} sx={{ mr: 1 }} />
        <Chip label="User → Challenges" size="small" onClick={() => setExplorerGrouping('user-challenges')} color={explorerGrouping === 'user-challenges' ? 'primary' : 'default'} />
      </Box>

      {/* Project Tree with grouping */}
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
                    <ListItem component="button" onClick={() => handleChallengeOpen(challenge)} onContextMenu={(e) => handleContextMenu(e, challenge)} sx={{ py: 0.25, pl: 6, pr: 2, '&:hover': { bgcolor: 'var(--nexus-surface, rgba(255,255,255,0.06))' }, bgcolor: selectedChallenge?.id === challenge.id ? '#094771' : 'transparent' }}>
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
              <IconButton color="inherit" size="small">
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
        }}
      >
        <Toolbar variant="dense" sx={{ minHeight: 48 }} />
        
        {/* Tab Bar */}
        {openChallenges.length > 0 && (
          <TraceabilityTooltip traceabilityKey="nexus-ide-tabs">
            <Box sx={{ borderBottom: '1px solid var(--nexus-border, #333)', bgcolor: 'var(--nexus-surface, #2d2d30)' }}>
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
                      <span>{challenge.name}</span>
                      <Box
                        component="span"
                        onClick={(e) => handleTabClose(e, challenge.id)}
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
            backdropFilter: 'var(--nexus-glass-blur, blur(10px))'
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
                <Typography variant="body2" sx={{ fontSize: '0.7rem', color: 'var(--nexus-text-secondary, #888)' }}>
                  {getStatusIcon(selectedChallenge.status)}
                </Typography>
              </Box>
            </Box>
          </Box>
        )}

        {/* Challenge Content Area */}
        <Box sx={{ height: selectedChallenge ? 'calc(100vh - 120px)' : 'calc(100vh - 84px)', overflow: 'auto' }}>
          {selectedChallenge ? (
            <Box sx={{ bgcolor: 'var(--nexus-background, #1e1e1e)', minHeight: '100%' }}>
              {selectedChallenge.type === 'tool-ai-synthesizer' ? (
                <AIChallengesSynthesizer
                  onChallengeGenerated={handleAIGeneratedChallenge}
                />
              ) : selectedChallenge.type === 'markdown-document' || selectedChallenge.name?.endsWith('.md') ? (
                <MarkdownViewer
                  content={selectedChallenge.content || selectedChallenge.markdownContent || '# New Document\n\nStart writing your documentation here...'}
                  filePath={selectedChallenge.name}
                  onSave={async (markdownContent) => {
                    const updatedChallenge = {
                      ...selectedChallenge,
                      content: markdownContent,
                      markdownContent,
                      updated_at: new Date().toISOString()
                    };
                    
                    // Update challenge in storage
                    await storeChallengeData(updatedChallenge.id, {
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
              ) : (
                <ChallengeViewer 
                  challenge={selectedChallenge}
                  onSave={async (updatedChallenge) => {
                    // Update challenge in storage
                    await storeChallengeData(updatedChallenge.id, {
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
    </Box>
  );
};

export default NexusIDE;
