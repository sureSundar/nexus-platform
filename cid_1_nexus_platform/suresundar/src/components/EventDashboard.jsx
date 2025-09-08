/**
 * Event Dashboard - Central hub for event management and participation
 * 
 * Features:
 * - Event discovery and browsing
 * - Real-time event analytics
 * - Multi-event navigation
 * - Organizer tools and participant views
 */

import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Card, CardContent, Grid, Button, Chip, 
  Avatar, LinearProgress, IconButton, Tooltip, Dialog, 
  DialogTitle, DialogContent, DialogActions, TextField,
  Tab, Tabs, List, ListItem, ListItemText, ListItemIcon,
  Badge, CircularProgress, Divider
} from '@mui/material';
import {
  Event as EventIcon, Add as AddIcon, TrendingUp as TrendingUpIcon,
  People as PeopleIcon, MonetizationOn as CoinIcon, Timer as TimerIcon,
  Visibility as ViewIcon, Edit as EditIcon, PlayArrow as PlayIcon,
  EmojiEvents as TrophyIcon, Group as TeamIcon, Star as StarIcon,
  Analytics as AnalyticsIcon, Launch as LaunchIcon, Archive as ArchiveIcon
} from '@mui/icons-material';
import EventManagementService from '../services/EventManagementService';

const EventDashboard = ({ currentUser }) => {
  const [events, setEvents] = useState([]);
  const [userEvents, setUserEvents] = useState([]);
  const [selectedTab, setSelectedTab] = useState(0);
  const [loading, setLoading] = useState(true);
  const [createEventOpen, setCreateEventOpen] = useState(false);
  const [eventAnalytics, setEventAnalytics] = useState({});
  const [selectedEvent, setSelectedEvent] = useState(null);

  // Event creation form state
  const [newEvent, setNewEvent] = useState({
    name: '',
    description: '',
    category: 'hackathon',
    startDate: '',
    endDate: '',
    budget: 1000,
    maxParticipants: 100,
    sponsors: []
  });

  useEffect(() => {
    loadEvents();
    if (currentUser) {
      loadUserEvents();
    }
  }, [currentUser]);

  const loadEvents = async () => {
    try {
      setLoading(true);
      const allEvents = await EventManagementService.getEvents({ active: true });
      setEvents(allEvents);
      
      // Load analytics for each event
      const analytics = {};
      for (const event of allEvents) {
        try {
          analytics[event.id] = await EventManagementService.getEventAnalytics(event.id);
        } catch (error) {
          console.warn(`Failed to load analytics for event ${event.id}`);
        }
      }
      setEventAnalytics(analytics);
      
    } catch (error) {
      console.error('Failed to load events:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadUserEvents = async () => {
    try {
      const userEventData = await EventManagementService.getUserEvents(currentUser.id);
      setUserEvents(userEventData);
    } catch (error) {
      console.error('Failed to load user events:', error);
    }
  };

  const handleCreateEvent = async () => {
    try {
      const event = await EventManagementService.createEvent(newEvent, currentUser.id);
      await loadEvents();
      await loadUserEvents();
      setCreateEventOpen(false);
      setNewEvent({
        name: '', description: '', category: 'hackathon', startDate: '', endDate: '',
        budget: 1000, maxParticipants: 100, sponsors: []
      });
    } catch (error) {
      console.error('Failed to create event:', error);
      alert('Failed to create event: ' + error.message);
    }
  };

  const handleRegisterForEvent = async (eventId) => {
    try {
      await EventManagementService.registerForEvent(eventId, currentUser.id);
      await loadEvents();
      await loadUserEvents();
      alert('Successfully registered for event!');
    } catch (error) {
      console.error('Registration failed:', error);
      alert('Registration failed: ' + error.message);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'live': return '#4caf50';
      case 'planning': return '#ff9800';
      case 'concluded': return '#2196f3';
      case 'archived': return '#607d8b';
      default: return '#9e9e9e';
    }
  };

  const getPhaseIcon = (phase) => {
    switch (phase) {
      case 'E1': return <EditIcon />;
      case 'E2': return <CoinIcon />;
      case 'E3': return <LaunchIcon />;
      case 'E4': return <PlayIcon />;
      case 'E5': return <TrophyIcon />;
      case 'E6': return <ArchiveIcon />;
      default: return <EventIcon />;
    }
  };

  const renderEventCard = (event) => {
    const analytics = eventAnalytics[event.id] || {};
    const isUserRegistered = event.participants?.registered?.some(p => p.userId === currentUser?.id);
    
    return (
      <Card key={event.id} sx={{ mb: 2, position: 'relative', overflow: 'visible' }}>
        {/* Status Badge */}
        <Chip
          label={event.status.toUpperCase()}
          size="small"
          sx={{
            position: 'absolute',
            top: 8,
            right: 8,
            bgcolor: getStatusColor(event.status),
            color: 'white',
            zIndex: 1
          }}
        />

        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, mb: 2 }}>
            <Avatar sx={{ bgcolor: getStatusColor(event.status) }}>
              {getPhaseIcon(event.lifecycle.phase)}
            </Avatar>
            
            <Box sx={{ flex: 1 }}>
              <Typography variant="h6" gutterBottom>
                {event.name}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                {event.description}
              </Typography>
              
              <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
                <Chip label={event.category} size="small" />
                <Chip 
                  label={`Phase: ${event.lifecycle.phase}`} 
                  size="small" 
                  variant="outlined"
                />
                {event.economy?.totalBudget && (
                  <Chip 
                    icon={<CoinIcon />}
                    label={`${event.economy.totalBudget} NXC`}
                    size="small"
                    color="primary"
                  />
                )}
              </Box>
            </Box>
          </Box>

          {/* Event Metrics */}
          <Grid container spacing={2} sx={{ mb: 2 }}>
            <Grid item xs={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h6" color="primary">
                  {event.challenges?.length || 0}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Challenges
                </Typography>
              </Box>
            </Grid>
            
            <Grid item xs={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h6" color="primary">
                  {event.participants?.registered?.length || 0}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Participants
                </Typography>
              </Box>
            </Grid>
            
            <Grid item xs={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h6" color="primary">
                  {analytics.realtime?.economicVolume || 0}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Prize Pool
                </Typography>
              </Box>
            </Grid>
            
            <Grid item xs={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h6" color="primary">
                  {analytics.realtime?.timeRemaining || 'N/A'}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Remaining
                </Typography>
              </Box>
            </Grid>
          </Grid>

          {/* Budget Utilization */}
          {event.economy?.totalBudget > 0 && (
            <Box sx={{ mb: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2">Budget Utilization</Typography>
                <Typography variant="body2">
                  {analytics.realtime?.budgetUtilization || 0}%
                </Typography>
              </Box>
              <LinearProgress 
                variant="determinate" 
                value={parseFloat(analytics.realtime?.budgetUtilization || 0)}
                sx={{ height: 6, borderRadius: 3 }}
              />
            </Box>
          )}

          {/* Action Buttons */}
          <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
            <Button
              size="small"
              startIcon={<ViewIcon />}
              onClick={() => setSelectedEvent(event)}
            >
              View Details
            </Button>
            
            {event.status === 'live' && currentUser && !isUserRegistered && (
              <Button
                size="small"
                variant="contained"
                startIcon={<TeamIcon />}
                onClick={() => handleRegisterForEvent(event.id)}
                sx={{ bgcolor: getStatusColor(event.status) }}
              >
                Join Event
              </Button>
            )}
            
            {isUserRegistered && (
              <Chip 
                label="Registered" 
                size="small" 
                color="success" 
                icon={<StarIcon />}
              />
            )}
          </Box>
        </CardContent>
      </Card>
    );
  };

  const renderCreateEventDialog = () => (
    <Dialog open={createEventOpen} onClose={() => setCreateEventOpen(false)} maxWidth="md" fullWidth>
      <DialogTitle>Create New Event</DialogTitle>
      <DialogContent>
        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Event Name"
              value={newEvent.name}
              onChange={(e) => setNewEvent({ ...newEvent, name: e.target.value })}
            />
          </Grid>
          
          <Grid item xs={12}>
            <TextField
              fullWidth
              multiline
              rows={3}
              label="Description"
              value={newEvent.description}
              onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
            />
          </Grid>
          
          <Grid item xs={6}>
            <TextField
              fullWidth
              select
              label="Category"
              value={newEvent.category}
              onChange={(e) => setNewEvent({ ...newEvent, category: e.target.value })}
              SelectProps={{ native: true }}
            >
              <option value="hackathon">Hackathon</option>
              <option value="innovation">Innovation Challenge</option>
              <option value="learning">Learning Bootcamp</option>
              <option value="corporate">Corporate Challenge</option>
              <option value="opensource">Open Source Marathon</option>
            </TextField>
          </Grid>
          
          <Grid item xs={6}>
            <TextField
              fullWidth
              type="number"
              label="Total Budget (NXC)"
              value={newEvent.budget}
              onChange={(e) => setNewEvent({ ...newEvent, budget: parseInt(e.target.value) })}
            />
          </Grid>
          
          <Grid item xs={6}>
            <TextField
              fullWidth
              type="datetime-local"
              label="Start Date"
              value={newEvent.startDate}
              onChange={(e) => setNewEvent({ ...newEvent, startDate: e.target.value })}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>
          
          <Grid item xs={6}>
            <TextField
              fullWidth
              type="datetime-local"
              label="End Date"
              value={newEvent.endDate}
              onChange={(e) => setNewEvent({ ...newEvent, endDate: e.target.value })}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setCreateEventOpen(false)}>Cancel</Button>
        <Button 
          variant="contained" 
          onClick={handleCreateEvent}
          disabled={!newEvent.name || !newEvent.startDate || !newEvent.endDate}
        >
          Create Event
        </Button>
      </DialogActions>
    </Dialog>
  );

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" gutterBottom>
          🎯 Event Dashboard
        </Typography>
        
        {currentUser && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setCreateEventOpen(true)}
            sx={{ bgcolor: '#4caf50' }}
          >
            Create Event
          </Button>
        )}
      </Box>

      {/* Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={selectedTab} onChange={(e, newValue) => setSelectedTab(newValue)}>
          <Tab label="All Events" />
          {currentUser && <Tab label="My Events" />}
          <Tab label="Live Events" />
          <Tab label="Upcoming" />
        </Tabs>
      </Box>

      {/* Event List */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          {selectedTab === 0 && events.map(renderEventCard)}
          {selectedTab === 1 && currentUser && userEvents.map(renderEventCard)}
          {selectedTab === 2 && events.filter(e => e.status === 'live').map(renderEventCard)}
          {selectedTab === 3 && events.filter(e => new Date(e.timestamps.startDate) > new Date()).map(renderEventCard)}
          
          {events.length === 0 && (
            <Typography variant="h6" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
              No events found. Create the first event!
            </Typography>
          )}
        </Grid>

        {/* Sidebar with Platform Stats */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Platform Overview
              </Typography>
              <Divider sx={{ mb: 2 }} />
              
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  Active Events
                </Typography>
                <Typography variant="h5" color="primary">
                  {events.filter(e => e.status === 'live').length}
                </Typography>
              </Box>
              
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  Total Participants
                </Typography>
                <Typography variant="h5" color="primary">
                  {events.reduce((sum, e) => sum + (e.participants?.registered?.length || 0), 0)}
                </Typography>
              </Box>
              
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  Total Prize Pool
                </Typography>
                <Typography variant="h5" color="primary">
                  {events.reduce((sum, e) => sum + (e.economy?.totalBudget || 0), 0)} NXC
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Create Event Dialog */}
      {renderCreateEventDialog()}
    </Box>
  );
};

export default EventDashboard;