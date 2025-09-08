/**
 * NEXUS IDE Theme System
 * Professional themes for XSD-driven Challenge Creation
 * Supports light, dark, solarized, high contrast, and glassmorphic variants
 */

export const NEXUS_THEMES = {
  // Dark Themes
  'dark-default': {
    id: 'dark-default',
    name: 'Dark Default',
    category: 'dark',
    colors: {
      primary: '#0e639c',
      secondary: '#1976d2',
      background: '#1e1e1e',
      surface: '#252526',
      text: '#ffffff',
      textSecondary: '#cccccc',
      border: 'rgba(255,255,255,0.2)',
      accent: '#4caf50'
    },
    glassmorphism: {
      background: 'rgba(255, 255, 255, 0.1)',
      backdropFilter: 'blur(10px)',
      border: '1px solid rgba(255, 255, 255, 0.2)',
      borderRadius: '12px'
    }
  },

  'glassmorphic-blue': {
    id: 'glassmorphic-blue',
    name: 'Glassmorphic Blue',
    category: 'glassmorphic',
    colors: {
      primary: '#2196f3',
      secondary: '#03dac6',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      surface: 'rgba(255, 255, 255, 0.1)',
      text: '#ffffff',
      textSecondary: 'rgba(255,255,255,0.8)',
      border: 'rgba(255,255,255,0.3)',
      accent: '#00bcd4'
    },
    glassmorphism: {
      background: 'rgba(255, 255, 255, 0.15)',
      backdropFilter: 'blur(15px)',
      border: '1px solid rgba(255, 255, 255, 0.3)',
      borderRadius: '16px',
      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)'
    }
  },

  'glassmorphic-orange': {
    id: 'glassmorphic-orange',
    name: 'Glassmorphic Orange',
    category: 'glassmorphic',
    colors: {
      primary: '#ff6b35',
      secondary: '#f7931e',
      background: 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 50%, #fecfef 100%)',
      surface: 'rgba(255, 255, 255, 0.1)',
      text: '#ffffff',
      textSecondary: 'rgba(255,255,255,0.9)',
      border: 'rgba(255,255,255,0.4)',
      accent: '#ff5722'
    },
    glassmorphism: {
      background: 'rgba(255, 255, 255, 0.2)',
      backdropFilter: 'blur(20px)',
      border: '1px solid rgba(255, 255, 255, 0.4)',
      borderRadius: '20px',
      boxShadow: '0 12px 40px rgba(255, 107, 53, 0.2)'
    }
  },

  'glassmorphic-purple': {
    id: 'glassmorphic-purple',
    name: 'Glassmorphic Purple',
    category: 'glassmorphic',
    colors: {
      primary: '#9c27b0',
      secondary: '#e91e63',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      surface: 'rgba(255, 255, 255, 0.1)',
      text: '#ffffff',
      textSecondary: 'rgba(255,255,255,0.85)',
      border: 'rgba(255,255,255,0.35)',
      accent: '#673ab7'
    },
    glassmorphism: {
      background: 'rgba(255, 255, 255, 0.12)',
      backdropFilter: 'blur(18px)',
      border: '1px solid rgba(255, 255, 255, 0.35)',
      borderRadius: '18px',
      boxShadow: '0 10px 35px rgba(156, 39, 176, 0.25)'
    }
  },

  // Light Themes
  'light-default': {
    id: 'light-default',
    name: 'Light Default',
    category: 'light',
    colors: {
      primary: '#1976d2',
      secondary: '#dc004e',
      background: '#ffffff',
      surface: '#f5f5f5',
      text: '#000000',
      textSecondary: '#666666',
      border: 'rgba(0,0,0,0.12)',
      accent: '#4caf50'
    },
    glassmorphism: {
      background: 'rgba(255, 255, 255, 0.8)',
      backdropFilter: 'blur(10px)',
      border: '1px solid rgba(0, 0, 0, 0.1)',
      borderRadius: '12px',
      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)'
    }
  },

  'light-minimal': {
    id: 'light-minimal',
    name: 'Light Minimal',
    category: 'light',
    colors: {
      primary: '#2e7d32',
      secondary: '#1565c0',
      background: '#fafafa',
      surface: '#ffffff',
      text: '#212121',
      textSecondary: '#757575',
      border: 'rgba(0,0,0,0.08)',
      accent: '#ff5722'
    },
    glassmorphism: {
      background: 'rgba(255, 255, 255, 0.9)',
      backdropFilter: 'blur(8px)',
      border: '1px solid rgba(0, 0, 0, 0.05)',
      borderRadius: '8px',
      boxShadow: '0 2px 16px rgba(0, 0, 0, 0.08)'
    }
  },

  // Solarized Themes
  'solarized-light': {
    id: 'solarized-light',
    name: 'Solarized Light',
    category: 'solarized',
    colors: {
      primary: '#268bd2',
      secondary: '#2aa198',
      background: '#fdf6e3',
      surface: '#eee8d5',
      text: '#657b83',
      textSecondary: '#839496',
      border: '#93a1a1',
      accent: '#cb4b16'
    },
    glassmorphism: {
      background: 'rgba(253, 246, 227, 0.8)',
      backdropFilter: 'blur(12px)',
      border: '1px solid rgba(147, 161, 161, 0.3)',
      borderRadius: '12px',
      boxShadow: '0 4px 20px rgba(101, 123, 131, 0.1)'
    }
  },

  'solarized-dark': {
    id: 'solarized-dark',
    name: 'Solarized Dark',
    category: 'solarized',
    colors: {
      primary: '#268bd2',
      secondary: '#2aa198',
      background: '#002b36',
      surface: '#073642',
      text: '#839496',
      textSecondary: '#657b83',
      border: '#586e75',
      accent: '#cb4b16'
    },
    glassmorphism: {
      background: 'rgba(7, 54, 66, 0.8)',
      backdropFilter: 'blur(12px)',
      border: '1px solid rgba(88, 110, 117, 0.4)',
      borderRadius: '12px',
      boxShadow: '0 4px 20px rgba(0, 43, 54, 0.3)'
    }
  },

  // High Contrast Themes
  'high-contrast-dark': {
    id: 'high-contrast-dark',
    name: 'High Contrast Dark',
    category: 'contrast',
    colors: {
      primary: '#00ff00',
      secondary: '#ffff00',
      background: '#000000',
      surface: '#1a1a1a',
      text: '#ffffff',
      textSecondary: '#e0e0e0',
      border: '#ffffff',
      accent: '#ff0080'
    },
    glassmorphism: {
      background: 'rgba(255, 255, 255, 0.05)',
      backdropFilter: 'blur(5px)',
      border: '2px solid #ffffff',
      borderRadius: '8px',
      boxShadow: '0 0 20px rgba(255, 255, 255, 0.2)'
    }
  },

  'high-contrast-light': {
    id: 'high-contrast-light',
    name: 'High Contrast Light',
    category: 'contrast',
    colors: {
      primary: '#0000ff',
      secondary: '#ff0000',
      background: '#ffffff',
      surface: '#f0f0f0',
      text: '#000000',
      textSecondary: '#333333',
      border: '#000000',
      accent: '#008000'
    },
    glassmorphism: {
      background: 'rgba(0, 0, 0, 0.05)',
      backdropFilter: 'blur(5px)',
      border: '2px solid #000000',
      borderRadius: '8px',
      boxShadow: '0 0 20px rgba(0, 0, 0, 0.2)'
    }
  },

  // Specialty Themes
  'cyberpunk': {
    id: 'cyberpunk',
    name: 'Cyberpunk',
    category: 'specialty',
    colors: {
      primary: '#00ffff',
      secondary: '#ff00ff',
      background: 'linear-gradient(135deg, #0c0c0c 0%, #1a0033 100%)',
      surface: 'rgba(0, 255, 255, 0.1)',
      text: '#00ffff',
      textSecondary: '#ff00ff',
      border: 'rgba(0, 255, 255, 0.5)',
      accent: '#ffff00'
    },
    glassmorphism: {
      background: 'rgba(0, 255, 255, 0.1)',
      backdropFilter: 'blur(15px)',
      border: '1px solid rgba(0, 255, 255, 0.3)',
      borderRadius: '0px',
      boxShadow: '0 0 30px rgba(0, 255, 255, 0.3)'
    }
  },

  'forest': {
    id: 'forest',
    name: 'Forest',
    category: 'specialty',
    colors: {
      primary: '#2e7d32',
      secondary: '#388e3c',
      background: 'linear-gradient(135deg, #1b5e20 0%, #2e7d32 100%)',
      surface: 'rgba(255, 255, 255, 0.1)',
      text: '#ffffff',
      textSecondary: 'rgba(255,255,255,0.8)',
      border: 'rgba(255,255,255,0.2)',
      accent: '#4caf50'
    },
    glassmorphism: {
      background: 'rgba(255, 255, 255, 0.1)',
      backdropFilter: 'blur(12px)',
      border: '1px solid rgba(255, 255, 255, 0.2)',
      borderRadius: '16px',
      boxShadow: '0 8px 32px rgba(27, 94, 32, 0.3)'
    }
  }
};

export const THEME_CATEGORIES = {
  dark: { name: 'Dark', icon: '🌙' },
  light: { name: 'Light', icon: '☀️' },
  glassmorphic: { name: 'Glassmorphic', icon: '✨' },
  solarized: { name: 'Solarized', icon: '🎨' },
  contrast: { name: 'High Contrast', icon: '⚡' },
  specialty: { name: 'Specialty', icon: '🚀' }
};

export const getThemesByCategory = () => {
  const categorized = {};
  Object.keys(THEME_CATEGORIES).forEach(category => {
    categorized[category] = Object.values(NEXUS_THEMES).filter(theme => theme.category === category);
  });
  return categorized;
};

export const getTheme = (themeId) => {
  return NEXUS_THEMES[themeId] || NEXUS_THEMES['dark-default'];
};

export const applyThemeToElement = (element, theme) => {
  if (!element || !theme) return;
  
  element.style.setProperty('--nexus-primary', theme.colors.primary);
  element.style.setProperty('--nexus-secondary', theme.colors.secondary);
  element.style.setProperty('--nexus-background', theme.colors.background);
  element.style.setProperty('--nexus-surface', theme.colors.surface);
  element.style.setProperty('--nexus-text', theme.colors.text);
  element.style.setProperty('--nexus-text-secondary', theme.colors.textSecondary);
  element.style.setProperty('--nexus-border', theme.colors.border);
  element.style.setProperty('--nexus-accent', theme.colors.accent);
};

export default NEXUS_THEMES;
