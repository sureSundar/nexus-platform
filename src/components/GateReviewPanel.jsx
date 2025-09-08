/**
 * NEXUS Gate Review Panel - Comprehensive ETVX Gate Review and Approval System
 * Enables systematic gate progression with role-based approvals and digital signatures
 */

import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Card, CardContent, Button, TextField, Checkbox,
  Accordion, AccordionSummary, AccordionDetails, Grid, LinearProgress,
  List, ListItem, ListItemText, ListItemIcon, IconButton, Tooltip,
  Dialog, DialogTitle, DialogContent, DialogActions, Avatar, Chip,
  Stepper, Step, StepLabel, StepContent, Alert, Paper, Divider,
  FormControlLabel, RadioGroup, Radio, FormControl, FormLabel,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Badge, Tab, Tabs, TabPanel
} from '@mui/material';
import {
  ExpandMore, CheckCircle, Cancel, Schedule, PlayArrow, Warning,
  Assignment, Visibility, Edit, Save, Send, Approval, Gavel,
  Person, Group, Notifications, History, Security, VerifiedUser,
  ThumbUp, ThumbDown, Comment, AttachFile, Timeline, Flag
} from '@mui/icons-material';

const GateReviewPanel = ({ 
  gate, 
  challenge, 
  user, 
  userRole = 'creator', 
  onGateUpdate, 
  onApproval,
  onReject,
  onRequestReview 
}) => {
  const [activeTab, setActiveTab] = useState(0);
  const [reviewMode, setReviewMode] = useState(false);
  const [approvalDialog, setApprovalDialog] = useState(false);
  const [rejectDialog, setRejectDialog] = useState(false);
  const [comments, setComments] = useState('');
  const [criteriaValidation, setCriteriaValidation] = useState({});
  const [deliverableReviews, setDeliverableReviews] = useState({});
  const [overallDecision, setOverallDecision] = useState('');
  const [digitalSignature, setDigitalSignature] = useState('');
  const [reviewHistory, setReviewHistory] = useState([]);

  const gateStatus = gate?.gate_info?.status || 'pending';
  const canReview = ['reviewer', 'admin', 'stakeholder'].includes(userRole);
  const canApprove = ['reviewer', 'admin'].includes(userRole);
  const isOwner = gate?.gate_info?.owner === user?.username || userRole === 'admin';

  useEffect(() => {
    loadReviewHistory();
    initializeCriteriaValidation();
  }, [gate]);

  const loadReviewHistory = () => {
    // Mock review history - in production, load from database
    setReviewHistory([
      {
        id: 1,
        reviewer: 'suresundar',
        role: 'admin',
        action: 'approved',
        timestamp: '2025-08-15T10:30:00Z',
        comments: 'All entry criteria satisfied. Proceeding to task execution.'
      },
      {
        id: 2,
        reviewer: 'tech.lead',
        role: 'reviewer',
        action: 'requested_changes',
        timestamp: '2025-08-14T15:45:00Z',
        comments: 'Need additional clarification on resource allocation.'
      }
    ]);
  };

  const initializeCriteriaValidation = () => {
    const validation = {};
    ['entryCriteria', 'taskActivities', 'verificationCriteria', 'exitCriteria'].forEach(type => {
      const criteria = gate?.etvx_criteria?.[type] || [];
      validation[type] = criteria.map(() => ({ checked: false, comments: '' }));
    });
    setCriteriaValidation(validation);
  };

  const handleCriteriaCheck = (criteriaType, index, checked) => {
    setCriteriaValidation(prev => ({
      ...prev,
      [criteriaType]: prev[criteriaType]?.map((item, i) => 
        i === index ? { ...item, checked } : item
      ) || []
    }));
  };

  const handleCriteriaComment = (criteriaType, index, comments) => {
    setCriteriaValidation(prev => ({
      ...prev,
      [criteriaType]: prev[criteriaType]?.map((item, i) => 
        i === index ? { ...item, comments } : item
      ) || []
    }));
  };

  const calculateCompletionPercentage = () => {
    const allChecks = Object.values(criteriaValidation).flat();
    const checkedCount = allChecks.filter(item => item.checked).length;
    return allChecks.length > 0 ? Math.round((checkedCount / allChecks.length) * 100) : 0;
  };

  const handleApproval = () => {
    const approvalData = {
      gateId: gate.id,
      reviewer: user?.username,
      role: userRole,
      decision: 'approved',
      criteriaValidation,
      deliverableReviews,
      comments,
      digitalSignature,
      timestamp: new Date().toISOString()
    };
    
    onApproval?.(approvalData);
    setApprovalDialog(false);
    resetReviewForm();
  };

  const handleRejection = () => {
    const rejectionData = {
      gateId: gate.id,
      reviewer: user?.username,
      role: userRole,
      decision: 'rejected',
      criteriaValidation,
      deliverableReviews,
      comments,
      timestamp: new Date().toISOString()
    };
    
    onReject?.(rejectionData);
    setRejectDialog(false);
    resetReviewForm();
  };

  const resetReviewForm = () => {
    setComments('');
    setDigitalSignature('');
    setOverallDecision('');
    setReviewMode(false);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'success';
      case 'approved': return 'primary';
      case 'in_progress': return 'warning';
      case 'rejected': return 'error';
      case 'under_review': return 'info';
      default: return 'default';
    }
  };

  const TabPanel = ({ children, value, index, ...other }) => (
    <div
      role="tabpanel"
      hidden={value !== index}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );

  return (
    <Card elevation={3} sx={{ mb: 3 }}>
      {/* Gate Header */}
      <CardContent sx={{ pb: 1 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Box>
            <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Assignment color="primary" />
              Gate Review: {gate?.gate_info?.name}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {gate?.gate_info?.description}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Chip 
              label={gateStatus} 
              color={getStatusColor(gateStatus)}
              icon={gateStatus === 'completed' ? <CheckCircle /> : <Schedule />}
            />
            <Typography variant="caption">
              Sequence: {gate?.sequence}
            </Typography>
          </Box>
        </Box>

        {/* Progress Indicator */}
        <Box sx={{ mb: 2 }}>
          <Typography variant="caption" sx={{ mb: 1, display: 'block' }}>
            ETVX Criteria Validation: {calculateCompletionPercentage()}%
          </Typography>
          <LinearProgress 
            variant="determinate" 
            value={calculateCompletionPercentage()} 
            sx={{ height: 8, borderRadius: 4 }}
          />
        </Box>

        {/* Action Buttons */}
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          {canReview && (
            <Button
              variant={reviewMode ? "contained" : "outlined"}
              startIcon={<Visibility />}
              onClick={() => setReviewMode(!reviewMode)}
              size="small"
            >
              {reviewMode ? 'Exit Review' : 'Start Review'}
            </Button>
          )}
          
          {canApprove && reviewMode && (
            <>
              <Button
                variant="contained"
                color="success"
                startIcon={<ThumbUp />}
                onClick={() => setApprovalDialog(true)}
                disabled={calculateCompletionPercentage() < 100}
                size="small"
              >
                Approve Gate
              </Button>
              <Button
                variant="contained"
                color="error"
                startIcon={<ThumbDown />}
                onClick={() => setRejectDialog(true)}
                size="small"
              >
                Reject Gate
              </Button>
            </>
          )}
          
          {isOwner && !reviewMode && (
            <Button
              variant="outlined"
              startIcon={<Send />}
              onClick={() => onRequestReview?.(gate.id)}
              size="small"
            >
              Request Review
            </Button>
          )}
        </Box>
      </CardContent>

      {/* Review Interface */}
      {reviewMode && (
        <CardContent sx={{ pt: 0 }}>
          <Tabs value={activeTab} onChange={(e, v) => setActiveTab(v)}>
            <Tab label="ETVX Criteria" />
            <Tab label="Deliverables" />
            <Tab label="History" />
          </Tabs>

          {/* ETVX Criteria Tab */}
          <TabPanel value={activeTab} index={0}>
            {['entryCriteria', 'taskActivities', 'verificationCriteria', 'exitCriteria'].map((criteriaType) => {
              const criteria = gate?.etvx_criteria?.[criteriaType] || [];
              const labels = {
                entryCriteria: { icon: '🚪', label: 'Entry Criteria', color: 'primary' },
                taskActivities: { icon: '⚡', label: 'Task Activities', color: 'secondary' },
                verificationCriteria: { icon: '✅', label: 'Verification Criteria', color: 'success' },
                exitCriteria: { icon: '🎯', label: 'Exit Criteria', color: 'error' }
              };
              
              return (
                <Accordion key={criteriaType} defaultExpanded>
                  <AccordionSummary expandIcon={<ExpandMore />}>
                    <Typography variant="h6">
                      {labels[criteriaType].icon} {labels[criteriaType].label} ({criteria.length})
                    </Typography>
                  </AccordionSummary>
                  <AccordionDetails>
                    <List>
                      {criteria.map((criterion, index) => (
                        <ListItem key={index} sx={{ flexDirection: 'column', alignItems: 'stretch' }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', width: '100%', mb: 1 }}>
                            <FormControlLabel
                              control={
                                <Checkbox
                                  checked={criteriaValidation[criteriaType]?.[index]?.checked || false}
                                  onChange={(e) => handleCriteriaCheck(criteriaType, index, e.target.checked)}
                                />
                              }
                              label={criterion}
                              sx={{ flexGrow: 1 }}
                            />
                          </Box>
                          <TextField
                            size="small"
                            placeholder="Review comments..."
                            value={criteriaValidation[criteriaType]?.[index]?.comments || ''}
                            onChange={(e) => handleCriteriaComment(criteriaType, index, e.target.value)}
                            multiline
                            rows={2}
                            fullWidth
                          />
                        </ListItem>
                      ))}
                    </List>
                  </AccordionDetails>
                </Accordion>
              );
            })}
          </TabPanel>

          {/* Deliverables Tab */}
          <TabPanel value={activeTab} index={1}>
            <Typography variant="h6" gutterBottom>
              📄 Deliverable Review
            </Typography>
            {gate?.deliverables?.map((deliverable, index) => (
              <Card key={index} variant="outlined" sx={{ mb: 2 }}>
                <CardContent>
                  <Typography variant="subtitle1">{deliverable.name}</Typography>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    {deliverable.file_path}
                  </Typography>
                  <Box sx={{ mt: 2 }}>
                    <FormControl component="fieldset">
                      <FormLabel component="legend">Review Status</FormLabel>
                      <RadioGroup
                        value={deliverableReviews[deliverable.id] || ''}
                        onChange={(e) => setDeliverableReviews(prev => ({
                          ...prev,
                          [deliverable.id]: e.target.value
                        }))}
                        row
                      >
                        <FormControlLabel value="approved" control={<Radio />} label="Approved" />
                        <FormControlLabel value="needs_changes" control={<Radio />} label="Needs Changes" />
                        <FormControlLabel value="rejected" control={<Radio />} label="Rejected" />
                      </RadioGroup>
                    </FormControl>
                  </Box>
                </CardContent>
              </Card>
            ))}
          </TabPanel>

          {/* History Tab */}
          <TabPanel value={activeTab} index={2}>
            <Typography variant="h6" gutterBottom>
              📜 Review History
            </Typography>
            <TableContainer component={Paper}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Reviewer</TableCell>
                    <TableCell>Action</TableCell>
                    <TableCell>Date</TableCell>
                    <TableCell>Comments</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {reviewHistory.map((review) => (
                    <TableRow key={review.id}>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Avatar sx={{ width: 24, height: 24 }}>
                            {review.reviewer[0].toUpperCase()}
                          </Avatar>
                          {review.reviewer}
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Chip 
                          size="small" 
                          label={review.action} 
                          color={review.action === 'approved' ? 'success' : 'warning'}
                        />
                      </TableCell>
                      <TableCell>
                        {new Date(review.timestamp).toLocaleDateString()}
                      </TableCell>
                      <TableCell>{review.comments}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </TabPanel>

          {/* Review Comments */}
          <Box sx={{ mt: 3 }}>
            <TextField
              fullWidth
              multiline
              rows={3}
              placeholder="Add your review comments..."
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              label="Review Comments"
            />
          </Box>
        </CardContent>
      )}

      {/* Approval Dialog */}
      <Dialog open={approvalDialog} onClose={() => setApprovalDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Approval color="success" />
            Approve Gate: {gate?.gate_info?.name}
          </Box>
        </DialogTitle>
        <DialogContent>
          <Alert severity="info" sx={{ mb: 2 }}>
            You are about to approve this gate. This action will allow progression to the next gate.
          </Alert>
          
          <TextField
            fullWidth
            label="Digital Signature (Your Username)"
            value={digitalSignature}
            onChange={(e) => setDigitalSignature(e.target.value)}
            placeholder="Type your username to confirm approval"
            sx={{ mb: 2 }}
          />
          
          <Typography variant="caption" color="text.secondary">
            By approving this gate, you confirm that all ETVX criteria have been met and deliverables are satisfactory.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setApprovalDialog(false)}>Cancel</Button>
          <Button 
            onClick={handleApproval} 
            variant="contained" 
            color="success"
            disabled={digitalSignature !== user?.username}
          >
            Approve Gate
          </Button>
        </DialogActions>
      </Dialog>

      {/* Rejection Dialog */}
      <Dialog open={rejectDialog} onClose={() => setRejectDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Cancel color="error" />
            Reject Gate: {gate?.gate_info?.name}
          </Box>
        </DialogTitle>
        <DialogContent>
          <Alert severity="warning" sx={{ mb: 2 }}>
            You are about to reject this gate. Please provide clear feedback for improvement.
          </Alert>
          
          <TextField
            fullWidth
            multiline
            rows={4}
            label="Rejection Reason (Required)"
            value={comments}
            onChange={(e) => setComments(e.target.value)}
            placeholder="Explain what needs to be addressed before approval..."
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRejectDialog(false)}>Cancel</Button>
          <Button 
            onClick={handleRejection} 
            variant="contained" 
            color="error"
            disabled={!comments.trim()}
          >
            Reject Gate
          </Button>
        </DialogActions>
      </Dialog>
    </Card>
  );
};

export default GateReviewPanel;