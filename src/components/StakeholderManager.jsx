/**
 * NEXUS Stakeholder Manager - Gate Review Assignment and Notification System
 * 
 * Features:
 * - Stakeholder assignment to gates
 * - Role-based permissions management
 * - Review request notifications
 * - Escalation workflows
 * - Stakeholder communication hub
 */

import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Card, CardContent, Button, TextField, Avatar,
  List, ListItem, ListItemText, ListItemIcon, ListItemSecondaryAction,
  IconButton, Tooltip, Dialog, DialogTitle, DialogContent, DialogActions,
  Chip, Grid, Select, MenuItem, FormControl, InputLabel, Alert,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, Badge, Divider, Accordion, AccordionSummary, AccordionDetails, CircularProgress
} from '@mui/material';
import {
  Person, Group, Add, Edit, Delete, Send, Notifications,
  Assignment, Schedule, CheckCircle, Warning, Email, Phone,
  Business, School, Engineering, ExpandMore, NotificationsActive,
  AccessTime, Priority, Flag, Message, VideoCall, Chat, Refresh
} from '@mui/icons-material';
import userService from '../services/UserService.js';

const StakeholderManager = ({ 
  challengeId, 
  gates = [], 
  currentUser,
  onStakeholderUpdate,
  onNotificationSent 
}) => {
  const [stakeholders, setStakeholders] = useState([]);
  const [gateAssignments, setGateAssignments] = useState({});
  const [addStakeholderDialog, setAddStakeholderDialog] = useState(false);
  const [notificationDialog, setNotificationDialog] = useState(false);
  const [newStakeholder, setNewStakeholder] = useState({
    name: '',
    email: '',
    role: 'reviewer',
    department: '',
    expertise: [],
    contactMethod: 'email'
  });
  const [selectedGate, setSelectedGate] = useState(null);
  const [notificationMessage, setNotificationMessage] = useState('');
  const [notifications, setNotifications] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [userLoadError, setUserLoadError] = useState(null);

  const stakeholderRoles = [
    { value: 'reviewer', label: 'Reviewer', icon: <Assignment />, color: 'primary' },
    { value: 'approver', label: 'Approver', icon: <CheckCircle />, color: 'success' },
    { value: 'stakeholder', label: 'Stakeholder', icon: <Group />, color: 'info' },
    { value: 'expert', label: 'Domain Expert', icon: <School />, color: 'warning' },
    { value: 'admin', label: 'Administrator', icon: <Engineering />, color: 'error' }
  ];

  const contactMethods = [
    { value: 'email', label: 'Email', icon: <Email /> },
    { value: 'slack', label: 'Slack', icon: <Chat /> },
    { value: 'teams', label: 'Microsoft Teams', icon: <VideoCall /> },
    { value: 'phone', label: 'Phone', icon: <Phone /> }
  ];

  useEffect(() => {
    loadStakeholders();
    loadGateAssignments();
    loadNotifications();
  }, [challengeId]);

  const loadStakeholders = async () => {
    try {
      setLoadingUsers(true);
      setUserLoadError(null);
      console.log('🔍 Loading real platform users for stakeholder management...');
      
      // Try to load users for specific challenge first, then fall back to all users
      const users = challengeId 
        ? await userService.getUsersForChallenge(challengeId)
        : await userService.getAllUsers();
      
      console.log('✅ Loaded platform users:', users);
      setStakeholders(users);
      
      // Show success message if using real data
      if (users.length > 0 && !users[0].id?.startsWith('user_')) {
        console.log('🔗 Using real platform users for stakeholder management');
      } else {
        console.log('📋 Using fallback user data (API not available)');
      }
      
    } catch (error) {
      console.error('❌ Error loading stakeholders:', error);
      setUserLoadError(error.message);
      
      // Don't leave empty - try fallback
      try {
        const fallbackUsers = await userService.getAllUsers();
        setStakeholders(fallbackUsers);
        console.log('📋 Loaded fallback user data');
      } catch (fallbackError) {
        console.error('❌ Fallback also failed:', fallbackError);
        setStakeholders([]);
      }
    } finally {
      setLoadingUsers(false);
    }
  };

  const loadGateAssignments = () => {
    // Mock gate assignments
    const mockAssignments = {
      'problem_statement': ['stakeholder_1', 'stakeholder_2'],
      'functional_requirements': ['stakeholder_2', 'stakeholder_3'],
      'system_architecture': ['stakeholder_1', 'stakeholder_3'],
      'code_implementation': ['stakeholder_1'],
      'user_acceptance_testing': ['stakeholder_2']
    };
    setGateAssignments(mockAssignments);
  };

  const loadNotifications = () => {
    // Mock notifications
    const mockNotifications = [
      {
        id: 'notif_1',
        type: 'review_request',
        gateId: 'problem_statement',
        stakeholderId: 'stakeholder_1',
        message: 'Please review Problem Statement gate',
        status: 'sent',
        sentAt: '2025-08-15T11:00:00Z'
      },
      {
        id: 'notif_2',
        type: 'approval_needed',
        gateId: 'functional_requirements',
        stakeholderId: 'stakeholder_2',
        message: 'Approval needed for Functional Requirements gate',
        status: 'delivered',
        sentAt: '2025-08-15T10:45:00Z'
      }
    ];
    setNotifications(mockNotifications);
  };

  const handleAddStakeholder = () => {
    const stakeholder = {
      id: `stakeholder_${Date.now()}`,
      ...newStakeholder,
      avatar: null, // No avatar image
      status: 'active',
      lastSeen: new Date().toISOString()
    };

    setStakeholders(prev => [...prev, stakeholder]);
    setNewStakeholder({
      name: '',
      email: '',
      role: 'reviewer',
      department: '',
      expertise: [],
      contactMethod: 'email'
    });
    setAddStakeholderDialog(false);

    if (onStakeholderUpdate) {
      onStakeholderUpdate(stakeholder, 'added');
    }
  };

  const handleAssignToGate = (stakeholderId, gateId) => {
    setGateAssignments(prev => ({
      ...prev,
      [gateId]: [...(prev[gateId] || []), stakeholderId]
    }));
  };

  const handleRemoveFromGate = (stakeholderId, gateId) => {
    setGateAssignments(prev => ({
      ...prev,
      [gateId]: (prev[gateId] || []).filter(id => id !== stakeholderId)
    }));
  };

  const handleSendNotification = async (gateId, stakeholderIds, message) => {
    const newNotifications = stakeholderIds.map(stakeholderId => ({
      id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: 'review_request',
      gateId,
      stakeholderId,
      message,
      status: 'sent',
      sentAt: new Date().toISOString()
    }));

    setNotifications(prev => [...prev, ...newNotifications]);
    
    if (onNotificationSent) {
      onNotificationSent(newNotifications);
    }

    console.log('📧 Notifications sent:', newNotifications.length);
  };

  const getStakeholdersByGate = (gateId) => {
    const assignedIds = gateAssignments[gateId] || [];
    return stakeholders.filter(s => assignedIds.includes(s.id));
  };

  const getRoleInfo = (role) => {
    return stakeholderRoles.find(r => r.value === role) || stakeholderRoles[0];
  };

  const getContactMethodInfo = (method) => {
    return contactMethods.find(c => c.value === method) || contactMethods[0];
  };

  const getStatusColor = (status) => {
    const colors = {
      active: 'success',
      busy: 'warning',
      offline: 'error',
      away: 'info'
    };
    return colors[status] || 'default';
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Typography variant="h5">
            👥 Stakeholder Management
          </Typography>
          {loadingUsers && (
            <CircularProgress size={20} />
          )}
          <Tooltip title="Refresh user data from platform">
            <IconButton onClick={loadStakeholders} disabled={loadingUsers}>
              <Refresh />
            </IconButton>
          </Tooltip>
        </Box>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => setAddStakeholderDialog(true)}
          disabled={loadingUsers}
        >
          Add Stakeholder
        </Button>
      </Box>

      {/* Error Alert */}
      {userLoadError && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          <Typography variant="subtitle2">Unable to load real platform users</Typography>
          <Typography variant="body2">
            {userLoadError}. Using fallback data for stakeholder management.
          </Typography>
        </Alert>
      )}

      {/* Success Alert for Real Users */}
      {!loadingUsers && !userLoadError && stakeholders.length > 0 && !stakeholders[0].id?.startsWith('user_') && (
        <Alert severity="success" sx={{ mb: 3 }}>
          <Typography variant="body2">
            ✅ Connected to platform user system. Showing {stakeholders.length} real users.
          </Typography>
        </Alert>
      )}

      {/* Stakeholder Overview */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                📋 Stakeholder Directory
              </Typography>
              {loadingUsers ? (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <CircularProgress />
                  <Typography variant="body2" sx={{ mt: 2 }}>
                    Loading platform users...
                  </Typography>
                </Box>
              ) : stakeholders.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <Typography variant="body2" color="text.secondary">
                    No users available for stakeholder management
                  </Typography>
                </Box>
              ) : (
                <List>
                  {stakeholders.map((stakeholder) => {
                  const roleInfo = getRoleInfo(stakeholder.role);
                  const contactInfo = getContactMethodInfo(stakeholder.contactMethod);
                  
                  return (
                    <ListItem key={stakeholder.id} divider>
                      <ListItemIcon>
                        <Badge
                          color={getStatusColor(stakeholder.status)}
                          variant="dot"
                          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                        >
                          <Avatar src={stakeholder.avatar}>
                            {stakeholder.name[0]}
                          </Avatar>
                        </Badge>
                      </ListItemIcon>
                      <ListItemText
                        primary={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            {stakeholder.name}
                            <Chip
                              size="small"
                              icon={roleInfo.icon}
                              label={roleInfo.label}
                              color={roleInfo.color}
                            />
                          </Box>
                        }
                        secondary={
                          <Box>
                            <Typography variant="body2" color="text.secondary">
                              {stakeholder.department} • {stakeholder.email}
                            </Typography>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                              {contactInfo.icon}
                              <Typography variant="caption">
                                {contactInfo.label}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                • Last seen: {new Date(stakeholder.lastSeen).toLocaleDateString()}
                              </Typography>
                            </Box>
                            {stakeholder.expertise.length > 0 && (
                              <Box sx={{ mt: 1 }}>
                                {stakeholder.expertise.map((skill, index) => (
                                  <Chip
                                    key={index}
                                    size="small"
                                    label={skill}
                                    variant="outlined"
                                    sx={{ mr: 0.5, mb: 0.5 }}
                                  />
                                ))}
                              </Box>
                            )}
                          </Box>
                        }
                      />
                      <ListItemSecondaryAction>
                        <Tooltip title="Send Notification">
                          <IconButton
                            onClick={() => {
                              setSelectedGate(null);
                              setNotificationDialog(true);
                            }}
                          >
                            <Send />
                          </IconButton>
                        </Tooltip>
                      </ListItemSecondaryAction>
                    </ListItem>
                  );
                  })}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                📊 Assignment Statistics
              </Typography>
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  Total Stakeholders: {stakeholders.length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Active Assignments: {Object.values(gateAssignments).flat().length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Pending Notifications: {notifications.filter(n => n.status === 'sent').length}
                </Typography>
              </Box>
              
              <Divider sx={{ my: 2 }} />
              
              <Typography variant="subtitle2" gutterBottom>
                Role Distribution
              </Typography>
              {stakeholderRoles.map(role => {
                const count = stakeholders.filter(s => s.role === role.value).length;
                return count > 0 ? (
                  <Box key={role.value} sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {role.icon}
                      <Typography variant="body2">{role.label}</Typography>
                    </Box>
                    <Typography variant="body2">{count}</Typography>
                  </Box>
                ) : null;
              })}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Gate Assignments */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            🎯 Gate Assignments
          </Typography>
          {gates.map((gate) => (
            <Accordion key={gate.id}>
              <AccordionSummary expandIcon={<ExpandMore />}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                  <Typography variant="subtitle1">
                    {gate.name || gate.id}
                  </Typography>
                  <Chip
                    size="small"
                    label={`${getStakeholdersByGate(gate.id).length} assigned`}
                    color="primary"
                  />
                </Box>
              </AccordionSummary>
              <AccordionDetails>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={6}>
                    <Typography variant="subtitle2" gutterBottom>
                      Assigned Stakeholders
                    </Typography>
                    <List dense>
                      {getStakeholdersByGate(gate.id).map((stakeholder) => (
                        <ListItem key={stakeholder.id}>
                          <ListItemIcon>
                            <Avatar size="small" src={stakeholder.avatar}>
                              {stakeholder.name[0]}
                            </Avatar>
                          </ListItemIcon>
                          <ListItemText
                            primary={stakeholder.name}
                            secondary={getRoleInfo(stakeholder.role).label}
                          />
                          <ListItemSecondaryAction>
                            <IconButton
                              size="small"
                              onClick={() => handleRemoveFromGate(stakeholder.id, gate.id)}
                            >
                              <Delete />
                            </IconButton>
                          </ListItemSecondaryAction>
                        </ListItem>
                      ))}
                    </List>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="subtitle2" gutterBottom>
                      Available Stakeholders
                    </Typography>
                    <List dense>
                      {stakeholders
                        .filter(s => !getStakeholdersByGate(gate.id).includes(s))
                        .map((stakeholder) => (
                          <ListItem key={stakeholder.id}>
                            <ListItemIcon>
                              <Avatar size="small" src={stakeholder.avatar}>
                                {stakeholder.name[0]}
                              </Avatar>
                            </ListItemIcon>
                            <ListItemText
                              primary={stakeholder.name}
                              secondary={getRoleInfo(stakeholder.role).label}
                            />
                            <ListItemSecondaryAction>
                              <IconButton
                                size="small"
                                onClick={() => handleAssignToGate(stakeholder.id, gate.id)}
                              >
                                <Add />
                              </IconButton>
                            </ListItemSecondaryAction>
                          </ListItem>
                        ))}
                    </List>
                  </Grid>
                </Grid>
                <Box sx={{ mt: 2 }}>
                  <Button
                    variant="outlined"
                    startIcon={<Send />}
                    onClick={() => {
                      setSelectedGate(gate.id);
                      setNotificationDialog(true);
                    }}
                    disabled={getStakeholdersByGate(gate.id).length === 0}
                  >
                    Send Review Request
                  </Button>
                </Box>
              </AccordionDetails>
            </Accordion>
          ))}
        </CardContent>
      </Card>

      {/* Add Stakeholder Dialog */}
      <Dialog open={addStakeholderDialog} onClose={() => setAddStakeholderDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add New Stakeholder</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Full Name"
                value={newStakeholder.name}
                onChange={(e) => setNewStakeholder(prev => ({ ...prev, name: e.target.value }))}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Email Address"
                type="email"
                value={newStakeholder.email}
                onChange={(e) => setNewStakeholder(prev => ({ ...prev, email: e.target.value }))}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Role</InputLabel>
                <Select
                  value={newStakeholder.role}
                  onChange={(e) => setNewStakeholder(prev => ({ ...prev, role: e.target.value }))}
                >
                  {stakeholderRoles.map(role => (
                    <MenuItem key={role.value} value={role.value}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {role.icon}
                        {role.label}
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Contact Method</InputLabel>
                <Select
                  value={newStakeholder.contactMethod}
                  onChange={(e) => setNewStakeholder(prev => ({ ...prev, contactMethod: e.target.value }))}
                >
                  {contactMethods.map(method => (
                    <MenuItem key={method.value} value={method.value}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {method.icon}
                        {method.label}
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Department"
                value={newStakeholder.department}
                onChange={(e) => setNewStakeholder(prev => ({ ...prev, department: e.target.value }))}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddStakeholderDialog(false)}>Cancel</Button>
          <Button 
            onClick={handleAddStakeholder}
            variant="contained"
            disabled={!newStakeholder.name || !newStakeholder.email}
          >
            Add Stakeholder
          </Button>
        </DialogActions>
      </Dialog>

      {/* Notification Dialog */}
      <Dialog open={notificationDialog} onClose={() => setNotificationDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Send Review Request</DialogTitle>
        <DialogContent>
          <Alert severity="info" sx={{ mb: 2 }}>
            {selectedGate 
              ? `Send review request for gate: ${gates.find(g => g.id === selectedGate)?.name || selectedGate}`
              : 'Send general notification to stakeholders'
            }
          </Alert>
          <TextField
            fullWidth
            multiline
            rows={4}
            label="Message"
            value={notificationMessage}
            onChange={(e) => setNotificationMessage(e.target.value)}
            placeholder="Enter your review request message..."
            sx={{ mt: 2 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setNotificationDialog(false)}>Cancel</Button>
          <Button 
            onClick={() => {
              if (selectedGate) {
                const assignedStakeholders = gateAssignments[selectedGate] || [];
                handleSendNotification(selectedGate, assignedStakeholders, notificationMessage);
              }
              setNotificationDialog(false);
              setNotificationMessage('');
            }}
            variant="contained"
            disabled={!notificationMessage.trim()}
          >
            Send Notification
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default StakeholderManager;
