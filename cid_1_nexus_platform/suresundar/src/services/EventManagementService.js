/**
 * Event Management Service (EMS)
 * Top-level container system for organizing multiple parallel challenges
 * 
 * Features:
 * - Event creation and lifecycle management
 * - Multi-challenge coordination within events
 * - Economic hooks for NXC transactions
 * - Real-time event analytics and monitoring
 * - Sponsor and organizer management
 */

class EventManagementService {
  constructor() {
    this.storageKey = 'nexus_events';
    this.activeEventsKey = 'nexus_active_events';
    this.userEventsKey = 'nexus_user_events';
  }

  /**
   * Create a new event
   */
  async createEvent(eventData, organizerId) {
    try {
      const event = {
        id: this.generateEventId(),
        ...eventData,
        organizer: {
          id: organizerId,
          role: 'event_organizer'
        },
        status: 'planning', // planning -> live -> concluded -> archived
        economy: {
          totalBudget: eventData.budget || 0,
          allocated: 0,
          remaining: eventData.budget || 0,
          currency: 'NXC',
          exchangeRate: 1.0, // NXC to USD, will be dynamic
          transactions: [],
          sponsors: eventData.sponsors || []
        },
        challenges: [],
        participants: {
          registered: [],
          active: [],
          completed: []
        },
        lifecycle: {
          phase: 'E1', // E1: Plan
          phases: [
            { id: 'E1', name: 'Plan', status: 'active', startedAt: new Date().toISOString() },
            { id: 'E2', name: 'Sponsor', status: 'pending' },
            { id: 'E3', name: 'Launch', status: 'pending' },
            { id: 'E4', name: 'Execute', status: 'pending' },
            { id: 'E5', name: 'Conclude', status: 'pending' },
            { id: 'E6', name: 'Celebrate', status: 'pending' }
          ]
        },
        analytics: {
          views: 0,
          registrations: 0,
          challengesCreated: 0,
          totalParticipants: 0,
          economicActivity: 0,
          engagement: {
            daily: [],
            hourly: []
          }
        },
        timestamps: {
          created: new Date().toISOString(),
          updated: new Date().toISOString(),
          startDate: eventData.startDate,
          endDate: eventData.endDate
        }
      };

      // Save event
      await this.saveEvent(event);
      
      // Add to active events if live
      if (event.status === 'live') {
        await this.addToActiveEvents(event.id);
      }

      // Link to user events
      await this.linkUserToEvent(organizerId, event.id, 'organizer');

      console.log(`🎯 Event created: ${event.name} (${event.id})`);
      return event;

    } catch (error) {
      console.error('❌ Event creation failed:', error);
      throw new Error(`Failed to create event: ${error.message}`);
    }
  }

  /**
   * Get all events (with filtering)
   */
  async getEvents(filters = {}) {
    try {
      const allEvents = await this.loadAllEvents();
      let events = Object.values(allEvents);

      // Apply filters
      if (filters.status) {
        events = events.filter(event => event.status === filters.status);
      }
      if (filters.organizerId) {
        events = events.filter(event => event.organizer.id === filters.organizerId);
      }
      if (filters.category) {
        events = events.filter(event => event.category === filters.category);
      }
      if (filters.active) {
        const now = new Date();
        events = events.filter(event => 
          new Date(event.timestamps.startDate) <= now && 
          new Date(event.timestamps.endDate) >= now
        );
      }

      // Sort by start date (newest first)
      events.sort((a, b) => new Date(b.timestamps.startDate) - new Date(a.timestamps.startDate));

      return events;
    } catch (error) {
      console.error('❌ Failed to get events:', error);
      return [];
    }
  }

  /**
   * Get specific event with full details
   */
  async getEvent(eventId) {
    try {
      const allEvents = await this.loadAllEvents();
      const event = allEvents[eventId];
      
      if (!event) {
        throw new Error('Event not found');
      }

      // Update analytics view
      event.analytics.views++;
      await this.updateEvent(eventId, { analytics: event.analytics });

      return event;
    } catch (error) {
      console.error('❌ Failed to get event:', error);
      throw new Error(`Event retrieval failed: ${error.message}`);
    }
  }

  /**
   * Update event lifecycle phase
   */
  async updateEventPhase(eventId, newPhase, userId) {
    try {
      const event = await this.getEvent(eventId);
      
      // Verify user permissions
      if (event.organizer.id !== userId) {
        throw new Error('Only event organizer can update phases');
      }

      const phaseIndex = event.lifecycle.phases.findIndex(p => p.id === newPhase);
      if (phaseIndex === -1) {
        throw new Error('Invalid phase');
      }

      // Update current phase
      event.lifecycle.phases.forEach((phase, index) => {
        if (index < phaseIndex) {
          phase.status = 'completed';
        } else if (index === phaseIndex) {
          phase.status = 'active';
          phase.startedAt = new Date().toISOString();
        } else {
          phase.status = 'pending';
        }
      });

      event.lifecycle.phase = newPhase;

      // Handle phase-specific logic
      switch (newPhase) {
        case 'E3': // Launch
          event.status = 'live';
          await this.addToActiveEvents(eventId);
          break;
        case 'E5': // Conclude
          event.status = 'concluded';
          await this.removeFromActiveEvents(eventId);
          break;
        case 'E6': // Celebrate
          event.status = 'archived';
          break;
      }

      await this.updateEvent(eventId, event);
      console.log(`📊 Event ${eventId} moved to phase ${newPhase}`);
      
      return event;
    } catch (error) {
      console.error('❌ Failed to update event phase:', error);
      throw new Error(`Phase update failed: ${error.message}`);
    }
  }

  /**
   * Add challenge to event
   */
  async addChallengeToEvent(eventId, challengeData, creatorId) {
    try {
      const event = await this.getEvent(eventId);
      
      if (event.status !== 'live') {
        throw new Error('Can only add challenges to live events');
      }

      const challenge = {
        id: this.generateChallengeId(),
        eventId: eventId,
        creatorId: creatorId,
        ...challengeData,
        economy: {
          bounty: challengeData.bounty || 0,
          entryFee: challengeData.entryFee || 0,
          transactions: [],
          earnings: 0,
          expenses: 0
        },
        lifecycle: {
          phase: '5.1', // Declare
          status: 'active'
        },
        createdAt: new Date().toISOString()
      };

      // Update event
      event.challenges.push(challenge.id);
      event.analytics.challengesCreated++;
      event.economy.allocated += challenge.economy.bounty;
      event.economy.remaining = event.economy.totalBudget - event.economy.allocated;

      await this.updateEvent(eventId, event);
      
      // Save challenge separately (will integrate with challenge service)
      await this.saveChallenge(challenge);

      console.log(`🎯 Challenge ${challenge.id} added to event ${eventId}`);
      return challenge;

    } catch (error) {
      console.error('❌ Failed to add challenge to event:', error);
      throw new Error(`Challenge creation failed: ${error.message}`);
    }
  }

  /**
   * Register user for event
   */
  async registerForEvent(eventId, userId, role = 'participant') {
    try {
      const event = await this.getEvent(eventId);
      
      if (event.status !== 'live') {
        throw new Error('Event is not open for registration');
      }

      // Check if already registered
      const existingRegistration = event.participants.registered.find(p => p.userId === userId);
      if (existingRegistration) {
        throw new Error('User already registered for this event');
      }

      const registration = {
        userId: userId,
        role: role,
        registeredAt: new Date().toISOString(),
        status: 'active'
      };

      event.participants.registered.push(registration);
      event.analytics.registrations++;

      await this.updateEvent(eventId, event);
      await this.linkUserToEvent(userId, eventId, role);

      console.log(`👤 User ${userId} registered for event ${eventId} as ${role}`);
      return registration;

    } catch (error) {
      console.error('❌ Event registration failed:', error);
      throw new Error(`Registration failed: ${error.message}`);
    }
  }

  /**
   * Get event analytics
   */
  async getEventAnalytics(eventId) {
    try {
      const event = await this.getEvent(eventId);
      
      // Calculate real-time metrics
      const analytics = {
        ...event.analytics,
        realtime: {
          activeChallenges: event.challenges.length,
          totalParticipants: event.participants.registered.length,
          economicVolume: event.economy.allocated,
          budgetUtilization: ((event.economy.allocated / event.economy.totalBudget) * 100).toFixed(1),
          averageChallengeSize: event.challenges.length > 0 ? 
            (event.economy.allocated / event.challenges.length).toFixed(0) : 0,
          timeRemaining: this.calculateTimeRemaining(event.timestamps.endDate),
          currentPhase: event.lifecycle.phase,
          status: event.status
        },
        trends: {
          registrationRate: this.calculateRegistrationRate(event),
          challengeCreationRate: this.calculateChallengeCreationRate(event),
          economicActivity: this.calculateEconomicActivity(event)
        }
      };

      return analytics;
    } catch (error) {
      console.error('❌ Failed to get event analytics:', error);
      throw new Error(`Analytics retrieval failed: ${error.message}`);
    }
  }

  /**
   * Get events for specific user
   */
  async getUserEvents(userId, role = null) {
    try {
      const userEvents = JSON.parse(localStorage.getItem(`${this.userEventsKey}_${userId}`) || '{}');
      let eventIds = [];

      if (role) {
        eventIds = userEvents[role] || [];
      } else {
        eventIds = [
          ...(userEvents.organizer || []),
          ...(userEvents.participant || []),
          ...(userEvents.mentor || []),
          ...(userEvents.sponsor || [])
        ];
      }

      const events = [];
      for (const eventId of eventIds) {
        try {
          const event = await this.getEvent(eventId);
          events.push(event);
        } catch (error) {
          // Event might be deleted, skip
          console.warn(`Event ${eventId} not found for user ${userId}`);
        }
      }

      return events;
    } catch (error) {
      console.error('❌ Failed to get user events:', error);
      return [];
    }
  }

  /**
   * Helper methods
   */
  generateEventId() {
    return `evt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  generateChallengeId() {
    return `chg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  async saveEvent(event) {
    const allEvents = await this.loadAllEvents();
    allEvents[event.id] = event;
    localStorage.setItem(this.storageKey, JSON.stringify(allEvents));
  }

  async updateEvent(eventId, updates) {
    const allEvents = await this.loadAllEvents();
    if (allEvents[eventId]) {
      allEvents[eventId] = { ...allEvents[eventId], ...updates, timestamps: { ...allEvents[eventId].timestamps, updated: new Date().toISOString() } };
      localStorage.setItem(this.storageKey, JSON.stringify(allEvents));
    }
  }

  async loadAllEvents() {
    try {
      return JSON.parse(localStorage.getItem(this.storageKey) || '{}');
    } catch (error) {
      console.error('Failed to load events:', error);
      return {};
    }
  }

  async saveChallenge(challenge) {
    // This will integrate with the existing challenge storage system
    const challenges = JSON.parse(localStorage.getItem('nexus_challenges') || '{}');
    challenges[challenge.id] = challenge;
    localStorage.setItem('nexus_challenges', JSON.stringify(challenges));
  }

  async addToActiveEvents(eventId) {
    const activeEvents = JSON.parse(localStorage.getItem(this.activeEventsKey) || '[]');
    if (!activeEvents.includes(eventId)) {
      activeEvents.push(eventId);
      localStorage.setItem(this.activeEventsKey, JSON.stringify(activeEvents));
    }
  }

  async removeFromActiveEvents(eventId) {
    const activeEvents = JSON.parse(localStorage.getItem(this.activeEventsKey) || '[]');
    const updated = activeEvents.filter(id => id !== eventId);
    localStorage.setItem(this.activeEventsKey, JSON.stringify(updated));
  }

  async linkUserToEvent(userId, eventId, role) {
    const userEvents = JSON.parse(localStorage.getItem(`${this.userEventsKey}_${userId}`) || '{}');
    if (!userEvents[role]) {
      userEvents[role] = [];
    }
    if (!userEvents[role].includes(eventId)) {
      userEvents[role].push(eventId);
      localStorage.setItem(`${this.userEventsKey}_${userId}`, JSON.stringify(userEvents));
    }
  }

  calculateTimeRemaining(endDate) {
    const now = new Date();
    const end = new Date(endDate);
    const remaining = end - now;
    
    if (remaining <= 0) return 'Ended';
    
    const days = Math.floor(remaining / (1000 * 60 * 60 * 24));
    const hours = Math.floor((remaining % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    
    if (days > 0) return `${days}d ${hours}h`;
    return `${hours}h`;
  }

  calculateRegistrationRate(event) {
    // Simple rate calculation - can be enhanced with time-based analysis
    const duration = new Date() - new Date(event.timestamps.created);
    const days = duration / (1000 * 60 * 60 * 24);
    return days > 0 ? (event.analytics.registrations / days).toFixed(1) : 0;
  }

  calculateChallengeCreationRate(event) {
    const duration = new Date() - new Date(event.timestamps.created);
    const days = duration / (1000 * 60 * 60 * 24);
    return days > 0 ? (event.analytics.challengesCreated / days).toFixed(1) : 0;
  }

  calculateEconomicActivity(event) {
    return {
      totalVolume: event.economy.allocated,
      averageTransaction: event.challenges.length > 0 ? 
        (event.economy.allocated / event.challenges.length).toFixed(0) : 0,
      budgetUtilization: ((event.economy.allocated / event.economy.totalBudget) * 100).toFixed(1)
    };
  }
}

export default new EventManagementService();