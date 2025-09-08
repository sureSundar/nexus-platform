/**
 * Team Management Service
 * Handles team formation, management, and collaboration within challenges
 * 
 * Features:
 * - Team creation and joining
 * - Role assignment and permissions
 * - Revenue sharing agreements
 * - Team communications
 * - Skill-based team matching
 */

class TeamManagementService {
  constructor() {
    this.storageKey = 'nexus_teams';
    this.teamInvitesKey = 'nexus_team_invites';
    this.teamApplicationsKey = 'nexus_team_applications';
  }

  /**
   * Create a new team for a challenge
   */
  async createTeam(teamData, leaderId, challengeId, eventId) {
    try {
      const team = {
        id: this.generateTeamId(),
        name: teamData.name,
        description: teamData.description,
        challengeId: challengeId,
        eventId: eventId,
        leader: {
          userId: leaderId,
          role: 'leader',
          joinedAt: new Date().toISOString()
        },
        members: [
          {
            userId: leaderId,
            role: 'leader',
            skills: teamData.leaderSkills || [],
            joinedAt: new Date().toISOString(),
            status: 'active',
            revenueShare: teamData.leaderShare || 40 // Default 40% for leader
          }
        ],
        requirements: {
          maxMembers: teamData.maxMembers || 5,
          requiredSkills: teamData.requiredSkills || [],
          experienceLevel: teamData.experienceLevel || 'intermediate'
        },
        economics: {
          revenueSharing: teamData.revenueSharing || 'merit-based', // 'equal', 'merit-based', 'custom'
          entryFeeSharing: teamData.entryFeeSharing || 'leader-pays', // 'leader-pays', 'split-equal', 'individual'
          customShares: teamData.customShares || {},
          teamWallet: 0,
          expenses: [],
          earnings: []
        },
        status: 'recruiting', // 'recruiting', 'active', 'completed', 'disbanded'
        settings: {
          isPublic: teamData.isPublic !== false, // Default to public
          autoAccept: teamData.autoAccept || false,
          requireApproval: teamData.requireApproval !== false
        },
        communication: {
          chatEnabled: true,
          messages: [],
          announcements: []
        },
        achievements: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      // Save team
      await this.saveTeam(team);
      
      console.log(`👥 Team "${team.name}" created for challenge ${challengeId}`);
      return team;

    } catch (error) {
      console.error('❌ Team creation failed:', error);
      throw new Error(`Team creation failed: ${error.message}`);
    }
  }

  /**
   * Join an existing team
   */
  async joinTeam(teamId, userId, applicationData) {
    try {
      const team = await this.getTeam(teamId);
      if (!team) {
        throw new Error('Team not found');
      }

      // Check if already a member
      if (team.members.some(member => member.userId === userId)) {
        throw new Error('User is already a team member');
      }

      // Check team capacity
      if (team.members.length >= team.requirements.maxMembers) {
        throw new Error('Team is full');
      }

      const application = {
        id: this.generateApplicationId(),
        teamId: teamId,
        userId: userId,
        message: applicationData.message || '',
        skills: applicationData.skills || [],
        experience: applicationData.experience || '',
        portfolio: applicationData.portfolio || [],
        status: team.settings.autoAccept ? 'accepted' : 'pending',
        appliedAt: new Date().toISOString(),
        reviewedAt: team.settings.autoAccept ? new Date().toISOString() : null
      };

      if (team.settings.autoAccept) {
        // Automatically add to team
        const newMember = {
          userId: userId,
          role: 'member',
          skills: applicationData.skills || [],
          joinedAt: new Date().toISOString(),
          status: 'active',
          revenueShare: this.calculateDefaultRevenueShare(team, 'member')
        };

        team.members.push(newMember);
        team.updatedAt = new Date().toISOString();

        // Update team status if team is now full
        if (team.members.length >= team.requirements.maxMembers) {
          team.status = 'active';
        }

        await this.saveTeam(team);
        console.log(`👤 User ${userId} automatically joined team ${teamId}`);
        
        return { team, application, autoAccepted: true };
      } else {
        // Save application for review
        await this.saveTeamApplication(application);
        console.log(`📝 Application submitted for team ${teamId} by user ${userId}`);
        
        return { team, application, autoAccepted: false };
      }

    } catch (error) {
      console.error('❌ Team join failed:', error);
      throw new Error(`Failed to join team: ${error.message}`);
    }
  }

  /**
   * Review and approve/reject team application
   */
  async reviewApplication(applicationId, leaderId, decision, feedback = '') {
    try {
      const application = await this.getTeamApplication(applicationId);
      if (!application) {
        throw new Error('Application not found');
      }

      const team = await this.getTeam(application.teamId);
      if (!team || team.leader.userId !== leaderId) {
        throw new Error('Only team leader can review applications');
      }

      application.status = decision; // 'accepted', 'rejected'
      application.feedback = feedback;
      application.reviewedAt = new Date().toISOString();
      application.reviewedBy = leaderId;

      if (decision === 'accepted') {
        // Add to team
        const newMember = {
          userId: application.userId,
          role: 'member',
          skills: application.skills,
          joinedAt: new Date().toISOString(),
          status: 'active',
          revenueShare: this.calculateDefaultRevenueShare(team, 'member')
        };

        team.members.push(newMember);
        team.updatedAt = new Date().toISOString();

        // Check if team is now complete
        if (team.members.length >= team.requirements.maxMembers) {
          team.status = 'active';
        }

        await this.saveTeam(team);
      }

      await this.saveTeamApplication(application);
      
      console.log(`📋 Application ${applicationId} ${decision} by leader ${leaderId}`);
      return { application, team };

    } catch (error) {
      console.error('❌ Application review failed:', error);
      throw new Error(`Application review failed: ${error.message}`);
    }
  }

  /**
   * Invite user to team
   */
  async inviteToTeam(teamId, inviterId, inviteeId, message = '') {
    try {
      const team = await this.getTeam(teamId);
      if (!team) {
        throw new Error('Team not found');
      }

      // Check permissions (leader or members can invite if enabled)
      const inviter = team.members.find(m => m.userId === inviterId);
      if (!inviter) {
        throw new Error('Only team members can send invites');
      }

      // Check if user is already a member or has pending invite
      if (team.members.some(m => m.userId === inviteeId)) {
        throw new Error('User is already a team member');
      }

      const existingInvite = await this.getTeamInvite(teamId, inviteeId);
      if (existingInvite && existingInvite.status === 'pending') {
        throw new Error('Invite already sent to this user');
      }

      const invite = {
        id: this.generateInviteId(),
        teamId: teamId,
        inviterId: inviterId,
        inviteeId: inviteeId,
        message: message,
        status: 'pending',
        sentAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() // 7 days
      };

      await this.saveTeamInvite(invite);
      
      console.log(`📨 Invite sent from team ${teamId} to user ${inviteeId}`);
      return invite;

    } catch (error) {
      console.error('❌ Team invite failed:', error);
      throw new Error(`Team invite failed: ${error.message}`);
    }
  }

  /**
   * Respond to team invite
   */
  async respondToInvite(inviteId, userId, response) {
    try {
      const invite = await this.getTeamInviteById(inviteId);
      if (!invite || invite.inviteeId !== userId) {
        throw new Error('Invite not found or not authorized');
      }

      if (invite.status !== 'pending') {
        throw new Error('Invite has already been responded to');
      }

      if (new Date() > new Date(invite.expiresAt)) {
        throw new Error('Invite has expired');
      }

      invite.status = response; // 'accepted', 'declined'
      invite.respondedAt = new Date().toISOString();

      if (response === 'accepted') {
        // Add to team
        const team = await this.getTeam(invite.teamId);
        
        if (team.members.length >= team.requirements.maxMembers) {
          throw new Error('Team is now full');
        }

        const newMember = {
          userId: userId,
          role: 'member',
          skills: [], // Can be updated later
          joinedAt: new Date().toISOString(),
          status: 'active',
          revenueShare: this.calculateDefaultRevenueShare(team, 'member')
        };

        team.members.push(newMember);
        team.updatedAt = new Date().toISOString();

        if (team.members.length >= team.requirements.maxMembers) {
          team.status = 'active';
        }

        await this.saveTeam(team);
        console.log(`✅ User ${userId} accepted invite and joined team ${invite.teamId}`);
        
        await this.saveTeamInvite(invite);
        return { invite, team, joined: true };
      } else {
        await this.saveTeamInvite(invite);
        console.log(`❌ User ${userId} declined invite to team ${invite.teamId}`);
        return { invite, joined: false };
      }

    } catch (error) {
      console.error('❌ Invite response failed:', error);
      throw new Error(`Invite response failed: ${error.message}`);
    }
  }

  /**
   * Get teams for a challenge
   */
  async getTeamsForChallenge(challengeId, filters = {}) {
    try {
      const allTeams = await this.loadAllTeams();
      let teams = Object.values(allTeams).filter(team => team.challengeId === challengeId);

      // Apply filters
      if (filters.status) {
        teams = teams.filter(team => team.status === filters.status);
      }
      if (filters.recruiting) {
        teams = teams.filter(team => team.status === 'recruiting' && team.members.length < team.requirements.maxMembers);
      }
      if (filters.hasSkill) {
        teams = teams.filter(team => 
          team.requirements.requiredSkills.includes(filters.hasSkill) ||
          team.members.some(member => member.skills.includes(filters.hasSkill))
        );
      }

      return teams.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    } catch (error) {
      console.error('❌ Failed to get teams for challenge:', error);
      return [];
    }
  }

  /**
   * Get user's team memberships
   */
  async getUserTeams(userId) {
    try {
      const allTeams = await this.loadAllTeams();
      return Object.values(allTeams).filter(team => 
        team.members.some(member => member.userId === userId)
      );
    } catch (error) {
      console.error('❌ Failed to get user teams:', error);
      return [];
    }
  }

  /**
   * Leave team
   */
  async leaveTeam(teamId, userId) {
    try {
      const team = await this.getTeam(teamId);
      if (!team) {
        throw new Error('Team not found');
      }

      const memberIndex = team.members.findIndex(member => member.userId === userId);
      if (memberIndex === -1) {
        throw new Error('User is not a team member');
      }

      const member = team.members[memberIndex];

      // Handle leader leaving
      if (member.role === 'leader') {
        if (team.members.length > 1) {
          // Transfer leadership to another member
          const newLeader = team.members.find(m => m.userId !== userId);
          newLeader.role = 'leader';
          team.leader.userId = newLeader.userId;
          
          // Remove the leaving leader
          team.members.splice(memberIndex, 1);
          
          console.log(`👑 Leadership transferred to ${newLeader.userId} in team ${teamId}`);
        } else {
          // Last member leaving, disband team
          team.status = 'disbanded';
          console.log(`💀 Team ${teamId} disbanded - leader left`);
        }
      } else {
        // Regular member leaving
        team.members.splice(memberIndex, 1);
      }

      team.updatedAt = new Date().toISOString();
      await this.saveTeam(team);

      console.log(`👋 User ${userId} left team ${teamId}`);
      return team;

    } catch (error) {
      console.error('❌ Leave team failed:', error);
      throw new Error(`Leave team failed: ${error.message}`);
    }
  }

  /**
   * Calculate default revenue share for new members
   */
  calculateDefaultRevenueShare(team, role) {
    const currentTotalShare = team.members.reduce((sum, member) => sum + member.revenueShare, 0);
    const remainingShare = 100 - currentTotalShare;
    
    if (role === 'member') {
      // Equal distribution among remaining members
      const membersCount = team.members.filter(m => m.role === 'member').length;
      return Math.floor(remainingShare / (membersCount + 1));
    }
    
    return 0;
  }

  /**
   * Helper methods
   */
  generateTeamId() {
    return `team_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  generateApplicationId() {
    return `app_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  generateInviteId() {
    return `inv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  async getTeam(teamId) {
    const allTeams = await this.loadAllTeams();
    return allTeams[teamId] || null;
  }

  async saveTeam(team) {
    const allTeams = await this.loadAllTeams();
    allTeams[team.id] = team;
    localStorage.setItem(this.storageKey, JSON.stringify(allTeams));
  }

  async loadAllTeams() {
    try {
      return JSON.parse(localStorage.getItem(this.storageKey) || '{}');
    } catch (error) {
      console.error('Failed to load teams:', error);
      return {};
    }
  }

  async saveTeamApplication(application) {
    const applications = JSON.parse(localStorage.getItem(this.teamApplicationsKey) || '{}');
    applications[application.id] = application;
    localStorage.setItem(this.teamApplicationsKey, JSON.stringify(applications));
  }

  async getTeamApplication(applicationId) {
    const applications = JSON.parse(localStorage.getItem(this.teamApplicationsKey) || '{}');
    return applications[applicationId] || null;
  }

  async saveTeamInvite(invite) {
    const invites = JSON.parse(localStorage.getItem(this.teamInvitesKey) || '{}');
    invites[invite.id] = invite;
    localStorage.setItem(this.teamInvitesKey, JSON.stringify(invites));
  }

  async getTeamInvite(teamId, userId) {
    const invites = JSON.parse(localStorage.getItem(this.teamInvitesKey) || '{}');
    return Object.values(invites).find(invite => 
      invite.teamId === teamId && invite.inviteeId === userId
    );
  }

  async getTeamInviteById(inviteId) {
    const invites = JSON.parse(localStorage.getItem(this.teamInvitesKey) || '{}');
    return invites[inviteId] || null;
  }

  /**
   * Get team analytics
   */
  getTeamAnalytics(team) {
    return {
      memberCount: team.members.length,
      skillCoverage: [...new Set(team.members.flatMap(m => m.skills))],
      averageExperience: team.members.length > 0 ? 
        team.members.reduce((sum, m) => sum + (m.experienceYears || 0), 0) / team.members.length : 0,
      teamStrength: this.calculateTeamStrength(team),
      revenueSharing: team.economics.revenueSharing
    };
  }

  calculateTeamStrength(team) {
    // Simple team strength calculation based on skills match and member count
    const requiredSkills = team.requirements.requiredSkills;
    const teamSkills = [...new Set(team.members.flatMap(m => m.skills))];
    const skillsMatch = requiredSkills.filter(skill => teamSkills.includes(skill)).length;
    const skillsMatchPercentage = requiredSkills.length > 0 ? (skillsMatch / requiredSkills.length) * 100 : 100;
    
    const memberRatio = (team.members.length / team.requirements.maxMembers) * 100;
    
    return Math.round((skillsMatchPercentage + memberRatio) / 2);
  }
}

export default new TeamManagementService();