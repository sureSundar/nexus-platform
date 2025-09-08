/**
 * NEXUS Platform - User Profile Manager
 * Sprint 2: Integrated user profile management UI
 */

import React, { useState, useEffect } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions, Button,
  TextField, Tabs, Tab, Box, Typography, Avatar, IconButton,
  FormControl, FormLabel, RadioGroup, FormControlLabel, Radio,
  Switch, FormGroup, Checkbox, Grid, Card, CardContent,
  Alert, Divider, Chip, List, ListItem, ListItemText,
  ListItemIcon, CircularProgress
} from '@mui/material';
import {
  PhotoCamera, Save, Cancel, Person, Settings, Security,
  History, Download, Notifications, Visibility, Edit
} from '@mui/icons-material';
import authService from '../services/AuthService';
import notificationService from '../services/NotificationService';

const UserProfileManager = ({ open, onClose }) => {
  const [activeTab, setActiveTab] = useState(0);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    personalInfo: {
      firstName: '',
      lastName: '',
      displayName: '',
      bio: '',
      expertiseAreas: [],
      contactInfo: {
        email: '',
        website: ''
      }
    },
    preferences: {
      notifications: {
        email: { enabled: true, frequency: 'daily' },
        inApp: { enabled: true }
      },
      privacy: {
        profileVisibility: 'public',
        contactPermissions: 'team'
      },
      ui: {
        theme: 'auto',
        language: 'en'
      }
    }
  });

  useEffect(() => {
    if (open) {
      loadProfile();
    }
  }, [open]);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const userProfile = await authService.getUserProfile();
      
      if (userProfile) {
        setProfile(userProfile);
        setFormData({
          personalInfo: {
            firstName: userProfile.data.personalInfo?.firstName || '',
            lastName: userProfile.data.personalInfo?.lastName || '',
            displayName: userProfile.data.personalInfo?.displayName || '',
            bio: userProfile.data.personalInfo?.bio || '',
            expertiseAreas: userProfile.data.personalInfo?.expertiseAreas || [],
            contactInfo: {
              email: userProfile.data.personalInfo?.contactInfo?.email || '',
              website: userProfile.data.personalInfo?.contactInfo?.website || ''
            }
          },
          preferences: {
            notifications: userProfile.data.preferences?.notifications || {
              email: { enabled: true, frequency: 'daily' },
              inApp: { enabled: true }
            },
            privacy: userProfile.data.preferences?.privacy || {
              profileVisibility: 'public',
              contactPermissions: 'team'
            },
            ui: userProfile.data.preferences?.ui || {
              theme: 'auto',
              language: 'en'
            }
          }
        });
      }
    } catch (error) {
      console.error('Error loading profile:', error);
      notificationService.addNotification({
        type: 'error',
        title: 'Profile Load Error',
        message: 'Failed to load user profile',
        icon: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      
      await authService.updateUserProfile({
        personalInfo: formData.personalInfo,
        preferences: formData.preferences
      });

      await notificationService.addNotification({
        type: 'success',
        title: 'Profile Updated',
        message: 'Your profile has been updated successfully',
        icon: 'success'
      });

      // Reload profile to reflect changes
      await loadProfile();
      
    } catch (error) {
      console.error('Error saving profile:', error);
      notificationService.addNotification({
        type: 'error',
        title: 'Save Error',
        message: error.message || 'Failed to save profile',
        icon: 'error'
      });
    } finally {
      setSaving(false);
    }
  };

  const handleExportData = async () => {
    try {
      const exportData = await authService.getUserProfile();
      if (exportData) {
        const dataStr = JSON.stringify(exportData.exportData(), null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `nexus-profile-${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        URL.revokeObjectURL(url);

        notificationService.addNotification({
          type: 'success',
          title: 'Data Exported',
          message: 'Your profile data has been exported successfully',
          icon: 'success'
        });
      }
    } catch (error) {
      console.error('Error exporting data:', error);
      notificationService.addNotification({
        type: 'error',
        title: 'Export Error',
        message: 'Failed to export profile data',
        icon: 'error'
      });
    }
  };

  const updateFormData = (path, value) => {
    setFormData(prev => {
      const newData = { ...prev };
      const pathArray = path.split('.');
      let current = newData;
      
      for (let i = 0; i < pathArray.length - 1; i++) {
        if (!current[pathArray[i]]) {
          current[pathArray[i]] = {};
        }
        current = current[pathArray[i]];
      }
      
      current[pathArray[pathArray.length - 1]] = value;
      return newData;
    });
  };

  const TabPanel = ({ children, value, index }) => (
    <div hidden={value !== index}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );

  if (loading) {
    return (
      <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
        <DialogContent sx={{ textAlign: 'center', py: 4 }}>
          <CircularProgress />
          <Typography sx={{ mt: 2 }}>Loading profile...</Typography>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar sx={{ width: 48, height: 48, bgcolor: 'primary.main' }}>
            <Person />
          </Avatar>
          <Box>
            <Typography variant="h6">User Profile</Typography>
            <Typography variant="body2" color="text.secondary">
              Manage your account settings and preferences
            </Typography>
          </Box>
        </Box>
      </DialogTitle>
      
      <DialogContent sx={{ p: 0 }}>
        <Tabs value={activeTab} onChange={(e, v) => setActiveTab(v)}>
          <Tab icon={<Person />} label="Personal Info" />
          <Tab icon={<Settings />} label="Preferences" />
          <Tab icon={<Security />} label="Privacy" />
          <Tab icon={<History />} label="Activity" />
        </Tabs>

        {/* Personal Information Tab */}
        <TabPanel value={activeTab} index={0}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Display Name"
                value={formData.personalInfo.displayName}
                onChange={(e) => updateFormData('personalInfo.displayName', e.target.value)}
                helperText="How you want to appear to other users"
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                label="First Name"
                value={formData.personalInfo.firstName}
                onChange={(e) => updateFormData('personalInfo.firstName', e.target.value)}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Last Name"
                value={formData.personalInfo.lastName}
                onChange={(e) => updateFormData('personalInfo.lastName', e.target.value)}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Bio"
                value={formData.personalInfo.bio}
                onChange={(e) => updateFormData('personalInfo.bio', e.target.value)}
                helperText="Tell others about yourself and your expertise"
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Email"
                type="email"
                value={formData.personalInfo.contactInfo.email}
                onChange={(e) => updateFormData('personalInfo.contactInfo.email', e.target.value)}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Website"
                value={formData.personalInfo.contactInfo.website}
                onChange={(e) => updateFormData('personalInfo.contactInfo.website', e.target.value)}
                helperText="Your personal or professional website"
              />
            </Grid>
          </Grid>
        </TabPanel>

        {/* Preferences Tab */}
        <TabPanel value={activeTab} index={1}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>Notifications</Typography>
              <FormGroup>
                <FormControlLabel
                  control={
                    <Switch
                      checked={formData.preferences.notifications.email.enabled}
                      onChange={(e) => updateFormData('preferences.notifications.email.enabled', e.target.checked)}
                    />
                  }
                  label="Email Notifications"
                />
                <FormControlLabel
                  control={
                    <Switch
                      checked={formData.preferences.notifications.inApp.enabled}
                      onChange={(e) => updateFormData('preferences.notifications.inApp.enabled', e.target.checked)}
                    />
                  }
                  label="In-App Notifications"
                />
              </FormGroup>
            </Grid>
            
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>Interface</Typography>
              <FormControl component="fieldset">
                <FormLabel component="legend">Theme</FormLabel>
                <RadioGroup
                  value={formData.preferences.ui.theme}
                  onChange={(e) => updateFormData('preferences.ui.theme', e.target.value)}
                >
                  <FormControlLabel value="light" control={<Radio />} label="Light" />
                  <FormControlLabel value="dark" control={<Radio />} label="Dark" />
                  <FormControlLabel value="auto" control={<Radio />} label="Auto (System)" />
                </RadioGroup>
              </FormControl>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Privacy Tab */}
        <TabPanel value={activeTab} index={2}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>Profile Visibility</Typography>
              <FormControl component="fieldset">
                <RadioGroup
                  value={formData.preferences.privacy.profileVisibility}
                  onChange={(e) => updateFormData('preferences.privacy.profileVisibility', e.target.value)}
                >
                  <FormControlLabel value="public" control={<Radio />} label="Public - Anyone can see your profile" />
                  <FormControlLabel value="team" control={<Radio />} label="Team Only - Only team members can see your profile" />
                  <FormControlLabel value="private" control={<Radio />} label="Private - Only you can see your profile" />
                </RadioGroup>
              </FormControl>
            </Grid>
            
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>Contact Permissions</Typography>
              <FormControl component="fieldset">
                <RadioGroup
                  value={formData.preferences.privacy.contactPermissions}
                  onChange={(e) => updateFormData('preferences.privacy.contactPermissions', e.target.value)}
                >
                  <FormControlLabel value="everyone" control={<Radio />} label="Everyone can contact me" />
                  <FormControlLabel value="team" control={<Radio />} label="Only team members can contact me" />
                  <FormControlLabel value="none" control={<Radio />} label="No one can contact me directly" />
                </RadioGroup>
              </FormControl>
            </Grid>

            <Grid item xs={12}>
              <Divider sx={{ my: 2 }} />
              <Typography variant="h6" gutterBottom>Data Export (GDPR)</Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                You can export all your data at any time in JSON format.
              </Typography>
              <Button
                variant="outlined"
                startIcon={<Download />}
                onClick={handleExportData}
              >
                Export My Data
              </Button>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Activity Tab */}
        <TabPanel value={activeTab} index={3}>
          {profile && (
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="h6" gutterBottom>Activity Summary</Typography>
                    <List>
                      <ListItem>
                        <ListItemIcon><History /></ListItemIcon>
                        <ListItemText 
                          primary="Challenges Created" 
                          secondary={profile.data.activityHistory?.challengesCreated || 0} 
                        />
                      </ListItem>
                      <ListItem>
                        <ListItemIcon><History /></ListItemIcon>
                        <ListItemText 
                          primary="Challenges Completed" 
                          secondary={profile.data.activityHistory?.challengesCompleted || 0} 
                        />
                      </ListItem>
                      <ListItem>
                        <ListItemIcon><History /></ListItemIcon>
                        <ListItemText 
                          primary="Gates Approved" 
                          secondary={profile.data.activityHistory?.gatesApproved || 0} 
                        />
                      </ListItem>
                    </List>
                  </CardContent>
                </Card>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="h6" gutterBottom>Account Info</Typography>
                    <Typography variant="body2" gutterBottom>
                      <strong>Last Active:</strong> {new Date(profile.data.activityHistory?.lastActive || profile.data.metadata.createdAt).toLocaleString()}
                    </Typography>
                    <Typography variant="body2" gutterBottom>
                      <strong>Member Since:</strong> {new Date(profile.data.metadata.createdAt).toLocaleDateString()}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Profile Version:</strong> {profile.data.metadata.version}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          )}
        </TabPanel>
      </DialogContent>
      
      <DialogActions sx={{ p: 3 }}>
        <Button onClick={onClose} disabled={saving}>
          Cancel
        </Button>
        <Button 
          variant="contained" 
          onClick={handleSave}
          disabled={saving}
          startIcon={saving ? <CircularProgress size={16} /> : <Save />}
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default UserProfileManager;