/**
 * NEXUS Platform - Notification Panel
 * Sprint 2: Integrated notification system
 */

import React, { useState, useEffect } from 'react';
import {
  Box, Typography, IconButton, Badge, Popover, List, ListItem, 
  ListItemText, ListItemIcon, Chip, Button, Divider
} from '@mui/material';
import {
  Notifications as NotificationsIcon,
  CheckCircle, Warning, Info, Error,
  MarkEmailRead, Clear
} from '@mui/icons-material';
import notificationService from '../services/NotificationService.js';

const NotificationPanel = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [anchorEl, setAnchorEl] = useState(null);

  useEffect(() => {
    // Load initial notifications
    setNotifications(notificationService.getNotifications());
    setUnreadCount(notificationService.getUnreadCount());

    // Listen for notification updates
    const handleNotificationUpdate = (event, data) => {
      setNotifications(notificationService.getNotifications());
      setUnreadCount(notificationService.getUnreadCount());
    };

    notificationService.addListener(handleNotificationUpdate);

    // Cleanup
    return () => {
      notificationService.removeListener(handleNotificationUpdate);
    };
  }, []);

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleMarkAsRead = (notificationId) => {
    notificationService.markAsRead(notificationId);
  };

  const handleMarkAllAsRead = () => {
    notificationService.markAllAsRead();
  };

  const getIcon = (type) => {
    switch (type) {
      case 'success': return <CheckCircle color="success" fontSize="small" />;
      case 'warning': return <Warning color="warning" fontSize="small" />;
      case 'error': return <Error color="error" fontSize="small" />;
      default: return <Info color="info" fontSize="small" />;
    }
  };

  const getTimeAgo = (timestamp) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInMinutes = Math.floor((now - time) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  const open = Boolean(anchorEl);

  return (
    <>
      <IconButton
        onClick={handleClick}
        size="small"
        sx={{ 
          color: '#cccccc',
          '&:hover': {
            color: '#ffffff',
            background: 'rgba(255, 255, 255, 0.1)'
          }
        }}
      >
        <Badge badgeContent={unreadCount} color="error" max={99}>
          <NotificationsIcon fontSize="small" />
        </Badge>
      </IconButton>

      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        PaperProps={{
          sx: {
            width: 350,
            maxHeight: 400,
            background: 'var(--nexus-background-secondary, #2d2d2d)',
            border: '1px solid var(--nexus-border, #555)',
            mt: 1
          }
        }}
      >
        <Box sx={{ p: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
            <Typography variant="h6" sx={{ color: '#fff', fontSize: '1rem' }}>
              Notifications
            </Typography>
            {unreadCount > 0 && (
              <Button
                size="small"
                onClick={handleMarkAllAsRead}
                startIcon={<MarkEmailRead />}
                sx={{ color: '#4CAF50', textTransform: 'none' }}
              >
                Mark all read
              </Button>
            )}
          </Box>

          {notifications.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 3 }}>
              <Typography variant="body2" sx={{ color: '#999' }}>
                No notifications yet
              </Typography>
            </Box>
          ) : (
            <List sx={{ p: 0, maxHeight: 300, overflowY: 'auto' }}>
              {notifications.map((notification, index) => (
                <React.Fragment key={notification.id}>
                  <ListItem
                    sx={{
                      p: 1,
                      backgroundColor: notification.read ? 'transparent' : 'rgba(76, 175, 80, 0.1)',
                      borderRadius: 1,
                      mb: 0.5,
                      cursor: 'pointer',
                      '&:hover': {
                        backgroundColor: 'rgba(255, 255, 255, 0.05)'
                      }
                    }}
                    onClick={() => handleMarkAsRead(notification.id)}
                  >
                    <ListItemIcon sx={{ minWidth: 36 }}>
                      {getIcon(notification.icon)}
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography
                            variant="subtitle2"
                            sx={{
                              color: '#fff',
                              fontWeight: notification.read ? 400 : 600,
                              fontSize: '0.875rem'
                            }}
                          >
                            {notification.title}
                          </Typography>
                          {!notification.read && (
                            <Box sx={{
                              width: 8,
                              height: 8,
                              borderRadius: '50%',
                              backgroundColor: '#4CAF50'
                            }} />
                          )}
                        </Box>
                      }
                      secondary={
                        <Box>
                          <Typography
                            variant="body2"
                            sx={{
                              color: '#ccc',
                              fontSize: '0.8rem',
                              mb: 0.5
                            }}
                          >
                            {notification.message}
                          </Typography>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography
                              variant="caption"
                              sx={{ color: '#999', fontSize: '0.7rem' }}
                            >
                              {getTimeAgo(notification.timestamp)}
                            </Typography>
                            {notification.category && (
                              <Chip
                                label={notification.category}
                                size="small"
                                sx={{
                                  height: 16,
                                  fontSize: '0.6rem',
                                  backgroundColor: 'rgba(76, 175, 80, 0.2)',
                                  color: '#4CAF50'
                                }}
                              />
                            )}
                          </Box>
                        </Box>
                      }
                    />
                  </ListItem>
                  {index < notifications.length - 1 && (
                    <Divider sx={{ borderColor: '#555', mx: 1 }} />
                  )}
                </React.Fragment>
              ))}
            </List>
          )}
        </Box>
      </Popover>
    </>
  );
};

export default NotificationPanel;