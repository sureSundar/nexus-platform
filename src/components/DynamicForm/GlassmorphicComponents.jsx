/**
 * Glassmorphic React Components for Dynamic XSD-based Forms
 * Beautiful frosted glass UI components with modern aesthetics
 */

import React, { useState, useEffect } from 'react';
import './GlassmorphicComponents.css';

// Base Glassmorphic Container
export const GlassContainer = ({ children, className = '', ...props }) => (
  <div className={`glass-container ${className}`} {...props}>
    {children}
  </div>
);

// Glassmorphic Input Field
export const GlassInput = ({ 
  label, 
  type = 'text', 
  value, 
  onChange, 
  required = false, 
  placeholder = '', 
  documentation = '',
  validation = {},
  ...props 
}) => {
  const [isValid, setIsValid] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const validateInput = (inputValue) => {
    if (required && !inputValue) {
      setIsValid(false);
      setErrorMessage('This field is required');
      return false;
    }

    if (validation.type === 'number' && inputValue && isNaN(inputValue)) {
      setIsValid(false);
      setErrorMessage('Please enter a valid number');
      return false;
    }

    if (validation.type === 'url' && inputValue) {
      const urlPattern = /^https?:\/\/.+/;
      if (!urlPattern.test(inputValue)) {
        setIsValid(false);
        setErrorMessage('Please enter a valid URL');
        return false;
      }
    }

    if (validation.enum && inputValue && !validation.enum.includes(inputValue)) {
      setIsValid(false);
      setErrorMessage(`Value must be one of: ${validation.enum.join(', ')}`);
      return false;
    }

    setIsValid(true);
    setErrorMessage('');
    return true;
  };

  const handleChange = (e) => {
    const newValue = e.target.value;
    validateInput(newValue);
    onChange(e);
  };

  return (
    <div className="glass-input-group">
      <label className="glass-label">
        {label}
        {required && <span className="required-indicator">*</span>}
      </label>
      
      <div className="glass-input-container">
        <input
          type={type}
          value={value}
          onChange={handleChange}
          placeholder={placeholder}
          className={`glass-input ${!isValid ? 'error' : ''}`}
          {...props}
        />
        
        {documentation && (
          <div className="glass-tooltip">
            <span className="tooltip-icon">?</span>
            <div className="tooltip-content">{documentation}</div>
          </div>
        )}
      </div>
      
      {!isValid && (
        <div className="glass-error-message">{errorMessage}</div>
      )}
    </div>
  );
};

// Glassmorphic Select Dropdown
export const GlassSelect = ({ 
  label, 
  value, 
  onChange, 
  options = [], 
  required = false, 
  documentation = '',
  placeholder = 'Select an option...',
  ...props 
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isValid, setIsValid] = useState(true);

  const handleSelect = (optionValue) => {
    onChange({ target: { value: optionValue } });
    setIsOpen(false);
    if (required && optionValue) {
      setIsValid(true);
    }
  };

  const selectedOption = options.find(opt => opt.value === value);

  return (
    <div className="glass-select-group">
      <label className="glass-label">
        {label}
        {required && <span className="required-indicator">*</span>}
      </label>
      
      <div className="glass-select-container">
        <div 
          className={`glass-select ${isOpen ? 'open' : ''} ${!isValid ? 'error' : ''}`}
          onClick={() => setIsOpen(!isOpen)}
        >
          <span className="selected-value">
            {selectedOption ? selectedOption.label : placeholder}
          </span>
          <span className={`dropdown-arrow ${isOpen ? 'up' : 'down'}`}>▼</span>
        </div>
        
        {isOpen && (
          <div className="glass-dropdown">
            {options.map((option, index) => (
              <div
                key={index}
                className={`dropdown-option ${option.value === value ? 'selected' : ''}`}
                onClick={() => handleSelect(option.value)}
              >
                <span className="option-label">{option.label}</span>
                {option.documentation && (
                  <span className="option-description">{option.documentation}</span>
                )}
              </div>
            ))}
          </div>
        )}
        
        {documentation && (
          <div className="glass-tooltip">
            <span className="tooltip-icon">?</span>
            <div className="tooltip-content">{documentation}</div>
          </div>
        )}
      </div>
      
      {!isValid && (
        <div className="glass-error-message">This field is required</div>
      )}
    </div>
  );
};

// Glassmorphic Radio Button Group
export const GlassRadioGroup = ({ 
  label, 
  name, 
  value, 
  onChange, 
  options = [], 
  required = false, 
  documentation = '',
  ...props 
}) => {
  return (
    <div className="glass-radio-group">
      <label className="glass-label">
        {label}
        {required && <span className="required-indicator">*</span>}
      </label>
      
      <div className="glass-radio-container">
        {options.map((option, index) => (
          <label key={index} className="glass-radio-option">
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={onChange}
              className="glass-radio-input"
            />
            <span className="glass-radio-custom"></span>
            <span className="glass-radio-label">{option.label}</span>
            {option.documentation && (
              <span className="glass-radio-description">{option.documentation}</span>
            )}
          </label>
        ))}
      </div>
      
      {documentation && (
        <div className="glass-documentation">{documentation}</div>
      )}
    </div>
  );
};

// Glassmorphic Checkbox
export const GlassCheckbox = ({ 
  label, 
  checked, 
  onChange, 
  documentation = '',
  ...props 
}) => {
  return (
    <div className="glass-checkbox-group">
      <label className="glass-checkbox-label">
        <input
          type="checkbox"
          checked={checked}
          onChange={onChange}
          className="glass-checkbox-input"
          {...props}
        />
        <span className="glass-checkbox-custom">
          <span className="checkmark">✓</span>
        </span>
        <span className="glass-checkbox-text">{label}</span>
      </label>
      
      {documentation && (
        <div className="glass-documentation">{documentation}</div>
      )}
    </div>
  );
};

// Glassmorphic Textarea
export const GlassTextarea = ({ 
  label, 
  value, 
  onChange, 
  required = false, 
  placeholder = '', 
  documentation = '',
  rows = 4,
  ...props 
}) => {
  const [isValid, setIsValid] = useState(true);

  const handleChange = (e) => {
    if (required && !e.target.value) {
      setIsValid(false);
    } else {
      setIsValid(true);
    }
    onChange(e);
  };

  return (
    <div className="glass-textarea-group">
      <label className="glass-label">
        {label}
        {required && <span className="required-indicator">*</span>}
      </label>
      
      <div className="glass-textarea-container">
        <textarea
          value={value}
          onChange={handleChange}
          placeholder={placeholder}
          rows={rows}
          className={`glass-textarea ${!isValid ? 'error' : ''}`}
          {...props}
        />
        
        {documentation && (
          <div className="glass-tooltip">
            <span className="tooltip-icon">?</span>
            <div className="tooltip-content">{documentation}</div>
          </div>
        )}
      </div>
      
      {!isValid && (
        <div className="glass-error-message">This field is required</div>
      )}
    </div>
  );
};

// Glassmorphic Fieldset for Complex Types
export const GlassFieldset = ({ 
  legend, 
  children, 
  documentation = '',
  collapsible = false,
  defaultExpanded = true,
  ...props 
}) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  return (
    <fieldset className="glass-fieldset" {...props}>
      <legend 
        className={`glass-legend ${collapsible ? 'collapsible' : ''}`}
        onClick={collapsible ? () => setIsExpanded(!isExpanded) : undefined}
      >
        {legend}
        {collapsible && (
          <span className={`expand-arrow ${isExpanded ? 'expanded' : ''}`}>▼</span>
        )}
      </legend>
      
      {documentation && (
        <div className="glass-fieldset-documentation">{documentation}</div>
      )}
      
      <div className={`glass-fieldset-content ${isExpanded ? 'expanded' : 'collapsed'}`}>
        {children}
      </div>
    </fieldset>
  );
};

// Glassmorphic Button
export const GlassButton = ({ 
  children, 
  variant = 'primary', 
  size = 'medium', 
  disabled = false,
  onClick,
  ...props 
}) => {
  return (
    <button
      className={`glass-button glass-button-${variant} glass-button-${size}`}
      disabled={disabled}
      onClick={onClick}
      {...props}
    >
      <span className="button-content">{children}</span>
      <div className="button-glow"></div>
    </button>
  );
};

// Glassmorphic Form Container
export const GlassForm = ({ 
  children, 
  onSubmit, 
  title = '', 
  description = '',
  ...props 
}) => {
  return (
    <form className="glass-form" onSubmit={onSubmit} {...props}>
      {title && <h2 className="glass-form-title">{title}</h2>}
      {description && <p className="glass-form-description">{description}</p>}
      
      <div className="glass-form-content">
        {children}
      </div>
    </form>
  );
};

// Glassmorphic Progress Indicator
export const GlassProgress = ({ 
  value = 0, 
  max = 100, 
  label = '', 
  showPercentage = true 
}) => {
  const percentage = Math.round((value / max) * 100);
  
  return (
    <div className="glass-progress-group">
      {label && (
        <div className="glass-progress-label">
          {label}
          {showPercentage && <span className="progress-percentage">{percentage}%</span>}
        </div>
      )}
      
      <div className="glass-progress-container">
        <div className="glass-progress-track">
          <div 
            className="glass-progress-fill"
            style={{ width: `${percentage}%` }}
          >
            <div className="progress-glow"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Glassmorphic Array Field with CRUD operations
export const GlassArrayField = ({
  label,
  items = [],
  onItemsChange,
  renderItem,
  addButtonLabel = 'Add Item',
  required = false,
  documentation = '',
  minItems = 0,
  maxItems = null,
  ...props
}) => {
  const [isValid, setIsValid] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const validateItems = (itemList) => {
    if (required && itemList.length === 0) {
      setIsValid(false);
      setErrorMessage('At least one item is required');
      return false;
    }

    if (itemList.length < minItems) {
      setIsValid(false);
      setErrorMessage(`At least ${minItems} items required`);
      return false;
    }

    if (maxItems && itemList.length > maxItems) {
      setIsValid(false);
      setErrorMessage(`Maximum ${maxItems} items allowed`);
      return false;
    }

    setIsValid(true);
    setErrorMessage('');
    return true;
  };

  const handleAddItem = () => {
    console.log('Add item clicked!', { items, maxItems, label });
    
    if (maxItems && items.length >= maxItems) {
      console.log('Max items reached, not adding');
      return;
    }
    
    // For simple string arrays (like tags), initialize with empty string
    // For complex objects, initialize with empty object
    const newItem = '';  // Default to empty string for simple arrays
    const newItems = [...items, newItem];
    console.log('New items array:', newItems);
    
    validateItems(newItems);
    onItemsChange(newItems);
    
    console.log('onItemsChange called with:', newItems);
  };

  const handleRemoveItem = (index) => {
    const newItems = items.filter((_, i) => i !== index);
    validateItems(newItems);
    onItemsChange(newItems);
  };

  const handleItemChange = (index, itemData) => {
    const newItems = [...items];
    newItems[index] = itemData;
    validateItems(newItems);
    onItemsChange(newItems);
  };

  const handleMoveItem = (fromIndex, toIndex) => {
    const newItems = [...items];
    const [movedItem] = newItems.splice(fromIndex, 1);
    newItems.splice(toIndex, 0, movedItem);
    onItemsChange(newItems);
  };

  return (
    <div className="glass-array-field">
      <div className="glass-array-header">
        <label className="glass-label">
          {label}
          {required && <span className="required-indicator">*</span>}
          <span className="item-count">({items.length} items)</span>
        </label>
        
        {documentation && (
          <div className="glass-tooltip">
            <span className="tooltip-icon">?</span>
            <div className="tooltip-content">{documentation}</div>
          </div>
        )}
      </div>

      <div className="glass-array-items">
        {items.map((item, index) => (
          <div key={index} className="glass-array-item">
            <div className="array-item-header">
              <span className="item-number">#{index + 1}</span>
              <div className="array-item-actions">
                {index > 0 && (
                  <button
                    type="button"
                    className="glass-icon-button move-up"
                    onClick={() => handleMoveItem(index, index - 1)}
                    title="Move up"
                  >
                    ↑
                  </button>
                )}
                {index < items.length - 1 && (
                  <button
                    type="button"
                    className="glass-icon-button move-down"
                    onClick={() => handleMoveItem(index, index + 1)}
                    title="Move down"
                  >
                    ↓
                  </button>
                )}
                <button
                  type="button"
                  className="glass-icon-button remove"
                  onClick={() => handleRemoveItem(index)}
                  title="Remove item"
                  disabled={items.length <= minItems}
                >
                  ✕
                </button>
              </div>
            </div>
            
            <div className="array-item-content">
              {renderItem(item, index, (newData) => handleItemChange(index, newData))}
            </div>
          </div>
        ))}
      </div>

      <div className="glass-array-footer">
        <button
          type="button"
          onClick={handleAddItem}
          disabled={maxItems && items.length >= maxItems}
          className="glass-button glass-button-secondary glass-button-small add-item-button"
          style={{ cursor: 'pointer' }}
        >
          <span className="button-content">+ {addButtonLabel}</span>
          <div className="button-glow"></div>
        </button>
        
        {maxItems && (
          <span className="max-items-info">
            Max: {maxItems} items
          </span>
        )}
      </div>

      {!isValid && (
        <div className="glass-error-message">{errorMessage}</div>
      )}
    </div>
  );
};

// Enhanced Tooltip Component
export const GlassTooltip = ({ 
  children, 
  content, 
  position = 'top',
  maxWidth = '250px',
  ...props 
}) => {
  const [isVisible, setIsVisible] = useState(false);

  if (!content) return children;

  return (
    <div 
      className="glass-tooltip-wrapper"
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
      {...props}
    >
      {children}
      {isVisible && (
        <div 
          className={`glass-tooltip-popup ${position}`}
          style={{ maxWidth }}
        >
          <div className="tooltip-arrow"></div>
          <div className="tooltip-text">{content}</div>
        </div>
      )}
    </div>
  );
};

export default {
  GlassContainer,
  GlassInput,
  GlassSelect,
  GlassRadioGroup,
  GlassCheckbox,
  GlassTextarea,
  GlassFieldset,
  GlassButton,
  GlassForm,
  GlassProgress,
  GlassArrayField,
  GlassTooltip
};
