/**
 * TeamPanel - Minimal team formation/join panel for a selected challenge
 */

import React, { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Typography,
  Button,
  TextField,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Chip,
  Tooltip,
  Divider,
  CircularProgress
} from '@mui/material';
import { GroupAdd, Groups, Login } from '@mui/icons-material';

const TeamPanel = ({ user, selectedChallenge, onTeamsChanged }) => {
  const [loading, setLoading] = useState(false);
  const [teams, setTeams] = useState([]);
  const [teamName, setTeamName] = useState('');
  const [joiningTeamId, setJoiningTeamId] = useState(null);

  const challengeId = selectedChallenge?.id;

  const fetchTeams = async () => {
    if (!challengeId) {
      setTeams([]);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/teams?challenge_id=${encodeURIComponent(challengeId)}`);
      const data = await res.json();
      if (data.success) {
        const list = data.teams || [];
        setTeams(list);
        if (typeof onTeamsChanged === 'function') {
          onTeamsChanged(list.length);
        }
      }
    } catch (e) {
      console.error('Failed to load teams:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeams();
  }, [challengeId]);

  const handleCreateTeam = async () => {
    if (!teamName.trim() || !challengeId || !user?.id) return;
    setLoading(true);
    try {
      const res = await fetch('/api/teams', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          challenge_id: challengeId,
          name: teamName.trim(),
          created_by: user.id
        })
      });
      const data = await res.json();
      if (data.success) {
        setTeamName('');
        await fetchTeams();
        if (typeof onTeamsChanged === 'function') {
          onTeamsChanged((teams || []).length + 1);
        }
      }
    } catch (e) {
      console.error('Create team error:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleJoinTeam = async (teamId) => {
    if (!user?.id) return;
    setJoiningTeamId(teamId);
    try {
      const res = await fetch(`/api/teams/${encodeURIComponent(teamId)}/members`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: user.id, role: 'member' })
      });
      const data = await res.json();
      if (data.success) {
        await fetchTeams();
        if (typeof onTeamsChanged === 'function') {
          onTeamsChanged(teams.length);
        }
      }
    } catch (e) {
      console.error('Join team error:', e);
    } finally {
      setJoiningTeamId(null);
    }
  };

  return (
    <Box sx={{
      width: '100%',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      bgcolor: 'var(--nexus-surface, rgba(30,30,30,0.7))',
      color: 'var(--nexus-text, #fff)'
    }}>
      <Box sx={{
        p: 2,
        borderBottom: '1px solid var(--nexus-border, rgba(255,255,255,0.15))',
        background: 'var(--nexus-glass-bg, rgba(0,0,0,0.3))',
        backdropFilter: 'var(--nexus-glass-blur, blur(10px))'
      }}>
        <Typography variant="h6" sx={{ fontSize: '0.95rem', fontWeight: 600 }}>
          Teams
        </Typography>
        <Typography variant="caption" sx={{ color: 'var(--nexus-text-secondary, #ccc)' }}>
          {selectedChallenge ? `Challenge: ${selectedChallenge.name}` : 'Select a challenge to manage teams'}
        </Typography>
      </Box>

      <Box sx={{ p: 2, display: 'flex', gap: 1 }}>
        <TextField
          fullWidth
          size="small"
          label="Create new team"
          value={teamName}
          onChange={(e) => setTeamName(e.target.value)}
          sx={{
            '& .MuiInputBase-root': {
              color: 'var(--nexus-text, #fff)'
            },
            '& .MuiInputLabel-root': {
              color: 'var(--nexus-text-secondary, #ccc)'
            },
            '& .MuiOutlinedInput-notchedOutline': {
              borderColor: 'var(--nexus-border, rgba(255,255,255,0.2))'
            }
          }}
        />
        <Button
          variant="contained"
          size="small"
          startIcon={<GroupAdd />}
          onClick={handleCreateTeam}
          disabled={!teamName.trim() || !selectedChallenge || loading}
        >
          Create
        </Button>
      </Box>

      <Divider sx={{ opacity: 0.2 }} />

      <Box sx={{ p: 1, flex: 1, overflow: 'auto' }}>
        {loading && (
          <Box sx={{ p: 2, display: 'flex', justifyContent: 'center' }}>
            <CircularProgress size={20} />
          </Box>
        )}

        {!loading && teams.length === 0 && (
          <Box sx={{ p: 2, color: 'var(--nexus-text-secondary, #ccc)' }}>
            No teams yet. Be the first to create one!
          </Box>
        )}

        {!loading && teams.length > 0 && (
          <List dense>
            {teams.map((t) => (
              <ListItem key={t.id} sx={{ px: 2 }}>
                <ListItemIcon sx={{ minWidth: 28, color: 'var(--nexus-text-secondary, #ccc)' }}>
                  <Groups fontSize="small" />
                </ListItemIcon>
                <ListItemText
                  primary={t.name}
                  secondary={`Team ID: ${t.id}`}
                  primaryTypographyProps={{ fontSize: '0.9rem' }}
                  secondaryTypographyProps={{ fontSize: '0.7rem', color: 'var(--nexus-text-secondary, #aaa)' }}
                />
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={joiningTeamId === t.id ? <CircularProgress size={12} /> : <Login />}
                  onClick={() => handleJoinTeam(t.id)}
                  disabled={joiningTeamId === t.id}
                >
                  Join
                </Button>
              </ListItem>
            ))}
          </List>
        )}
      </Box>
    </Box>
  );
};

export default TeamPanel;


