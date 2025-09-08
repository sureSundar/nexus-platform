/**
 * Theme Selector Component
 * Professional theme selection for NEXUS IDE
 * Supports multiple categories: dark, light, glassmorphic, solarized, contrast, specialty
 */

import React, { useState } from 'react';
import {
  Box, Typography, Card, CardContent, Grid, Button, Chip,
  Accordion, AccordionSummary, AccordionDetails, Avatar,
  Tooltip, IconButton
} from '@mui/material';
import { ExpandMore, Palette, Check } from '@mui/icons-material';
import { NEXUS_THEMES, THEME_CATEGORIES, getThemesByCategory } from '../themes/nexusThemes';

const ThemeSelector = ({ currentTheme, onThemeChange }) => {
  const [previewTheme, setPreviewTheme] = useState(null);
  const themesByCategory = getThemesByCategory();

  const ThemePreviewCard = ({ theme, isSelected, onSelect, onPreview }) => (
    <Card 
      sx={{ 
        cursor: 'pointer',
        position: 'relative',
        transition: 'all 0.3s ease',
        border: isSelected ? `2px solid ${theme.colors.primary}` : '1px solid rgba(255,255,255,0.1)',
        background: theme.colors.background.includes('gradient') 
          ? theme.colors.background 
          : theme.colors.surface,
        '&:hover': {
          transform: 'scale(1.02)',
          boxShadow: `0 8px 25px ${theme.colors.primary}40`
        }
      }}
      onClick={() => onSelect(theme.id)}
      onMouseEnter={() => onPreview(theme)}
      onMouseLeave={() => onPreview(null)}
    >
      <CardContent sx={{ p: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
          <Typography 
            variant="subtitle2" 
            sx={{ 
              color: theme.colors.text,
              fontWeight: 600 
            }}
          >
            {theme.name}
          </Typography>
          {isSelected && (
            <Avatar sx={{ 
              width: 24, 
              height: 24, 
              bgcolor: theme.colors.primary 
            }}>
              <Check sx={{ fontSize: 16 }} />
            </Avatar>
          )}
        </Box>
        
        {/* Color Palette Preview */}
        <Box sx={{ display: 'flex', gap: 0.5, mb: 2 }}>
          {[
            theme.colors.primary,
            theme.colors.secondary,
            theme.colors.accent,
            theme.colors.text
          ].map((color, index) => (
            <Box
              key={index}
              sx={{
                width: 16,
                height: 16,
                borderRadius: '50%',
                bgcolor: color,
                border: '1px solid rgba(255,255,255,0.2)'
              }}
            />
          ))}
        </Box>
        
        {/* Glassmorphic Preview */}
        <Box 
          sx={{ 
            ...theme.glassmorphism,
            p: 1,
            minHeight: 40,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <Typography 
            variant="caption" 
            sx={{ 
              color: theme.colors.text,
              opacity: 0.8,
              textAlign: 'center'
            }}
          >
            Glassmorphic Preview
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );

  console.log('ThemeSelector rendering with themes:', Object.keys(NEXUS_THEMES).length);
  
  return (
    <Box sx={{ p: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
        <Palette sx={{ color: '#0e639c' }} />
        <Typography variant="h6" sx={{ color: 'white' }}>
          Choose Your Theme
        </Typography>
        <Chip 
          label={`${Object.keys(NEXUS_THEMES).length} themes`} 
          size="small" 
          sx={{ 
            bgcolor: 'rgba(14, 99, 156, 0.2)',
            color: 'white',
            border: '1px solid rgba(14, 99, 156, 0.4)'
          }}
        />
      </Box>

      {Object.entries(themesByCategory).map(([categoryId, themes]) => (
        <Accordion 
          key={categoryId}
          defaultExpanded={categoryId === 'glassmorphic'}
          sx={{ 
            mb: 2,
            background: 'rgba(0, 0, 0, 0.4)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '8px',
            color: 'white',
            '&:before': { display: 'none' }
          }}
        >
          <AccordionSummary expandIcon={<ExpandMore sx={{ color: 'white' }} />}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant="h6">
                {THEME_CATEGORIES[categoryId].icon} {THEME_CATEGORIES[categoryId].name}
              </Typography>
              <Chip 
                label={`${themes.length} themes`} 
                size="small"
                sx={{ 
                  bgcolor: 'rgba(255,255,255,0.1)',
                  color: 'white',
                  fontSize: '0.7rem'
                }}
              />
            </Box>
          </AccordionSummary>
          <AccordionDetails>
            <Grid container spacing={2}>
              {themes.map(theme => (
                <Grid item xs={12} sm={6} md={4} key={theme.id}>
          <ThemePreviewCard
            theme={theme}
            isSelected={currentTheme === theme.id}
            onSelect={(id) => {
              onThemeChange(id);
              try {
                localStorage.setItem('nexus_theme', id);
              } catch(e) {}
            }}
            onPreview={setPreviewTheme}
          />
                </Grid>
              ))}
            </Grid>
          </AccordionDetails>
        </Accordion>
      ))}

      {/* Theme Preview Info */}
      {previewTheme && (
        <Card sx={{ 
          mt: 2,
          background: 'rgba(0, 0, 0, 0.6)',
          backdropFilter: 'blur(15px)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          borderRadius: '12px'
        }}>
          <CardContent>
            <Typography variant="h6" sx={{ color: 'white', mb: 1 }}>
              {previewTheme.name} Preview
            </Typography>
            <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)', mb: 2 }}>
              Category: {THEME_CATEGORIES[previewTheme.category].name}
            </Typography>
            
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              <Box>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)' }}>
                  Primary
                </Typography>
                <Box sx={{ 
                  width: 40, 
                  height: 20, 
                  bgcolor: previewTheme.colors.primary,
                  borderRadius: 1,
                  border: '1px solid rgba(255,255,255,0.2)'
                }} />
              </Box>
              <Box>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)' }}>
                  Secondary
                </Typography>
                <Box sx={{ 
                  width: 40, 
                  height: 20, 
                  bgcolor: previewTheme.colors.secondary,
                  borderRadius: 1,
                  border: '1px solid rgba(255,255,255,0.2)'
                }} />
              </Box>
              <Box>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)' }}>
                  Accent
                </Typography>
                <Box sx={{ 
                  width: 40, 
                  height: 20, 
                  bgcolor: previewTheme.colors.accent,
                  borderRadius: 1,
                  border: '1px solid rgba(255,255,255,0.2)'
                }} />
              </Box>
            </Box>
          </CardContent>
        </Card>
      )}
    </Box>
  );
};

export default ThemeSelector;
