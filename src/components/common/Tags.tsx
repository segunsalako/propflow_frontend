// Tags/Pills Components
// src/components/common/Tags.tsx

import React, { useState, useRef, KeyboardEvent } from 'react';
import { X, Plus, Check, ChevronDown } from 'lucide-react';

// Tag colors
const tagColors = {
  gray: 'bg-gray-100 text-gray-700 hover:bg-gray-200',
  red: 'bg-red-100 text-red-700 hover:bg-red-200',
  orange: 'bg-orange-100 text-orange-700 hover:bg-orange-200',
  amber: 'bg-amber-100 text-amber-700 hover:bg-amber-200',
  yellow: 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200',
  lime: 'bg-lime-100 text-lime-700 hover:bg-lime-200',
  green: 'bg-green-100 text-green-700 hover:bg-green-200',
  emerald: 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200',
  teal: 'bg-teal-100 text-teal-700 hover:bg-teal-200',
  cyan: 'bg-cyan-100 text-cyan-700 hover:bg-cyan-200',
  sky: 'bg-sky-100 text-sky-700 hover:bg-sky-200',
  blue: 'bg-blue-100 text-blue-700 hover:bg-blue-200',
  indigo: 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200',
  violet: 'bg-violet-100 text-violet-700 hover:bg-violet-200',
  purple: 'bg-purple-100 text-purple-700 hover:bg-purple-200',
  fuchsia: 'bg-fuchsia-100 text-fuchsia-700 hover:bg-fuchsia-200',
  pink: 'bg-pink-100 text-pink-700 hover:bg-pink-200',
  rose: 'bg-rose-100 text-rose-700 hover:bg-rose-200'
};

type TagColor = keyof typeof tagColors;

// Single Tag Component
interface TagProps {
  label: string;
  color?: TagColor;
  size?: 'sm' | 'md' | 'lg';
  removable?: boolean;
  onRemove?: () => void;
  onClick?: () => void;
  icon?: React.ElementType;
  className?: string;
}

export const Tag: React.FC<TagProps> = ({
  label,
  color = 'gray',
  size = 'md',
  removable = false,
  onRemove,
  onClick,
  icon: Icon,
  className = ''
}) => {
  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-2.5 py-1',
    lg: 'text-base px-3 py-1.5'
  };

  const iconSizes = {
    sm: 12,
    md: 14,
    lg: 16
  };

  return (
    <span
      onClick={onClick}
      className={`
        inline-flex items-center gap-1 rounded-full font-medium transition-colors
        ${tagColors[color]}
        ${sizeClasses[size]}
        ${onClick ? 'cursor-pointer' : ''}
        ${className}
      `}
    >
      {Icon && <Icon size={iconSizes[size]} />}
      {label}
      {removable && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRemove?.();
          }}
          className="ml-0.5 hover:bg-black/10 rounded-full p-0.5"
        >
          <X size={iconSizes[size]} />
        </button>
      )}
    </span>
  );
};

// Tag Group Component
interface TagGroupProps {
  tags: Array<{
    id: string;
    label: string;
    color?: TagColor;
  }>;
  max?: number;
  size?: TagProps['size'];
  removable?: boolean;
  onRemove?: (id: string) => void;
  className?: string;
}

export const TagGroup: React.FC<TagGroupProps> = ({
  tags,
  max,
  size = 'md',
  removable = false,
  onRemove,
  className = ''
}) => {
  const displayed = max ? tags.slice(0, max) : tags;
  const remaining = max && tags.length > max ? tags.length - max : 0;

  return (
    <div className={`flex flex-wrap gap-1.5 ${className}`}>
      {displayed.map(tag => (
        <Tag
          key={tag.id}
          label={tag.label}
          color={tag.color}
          size={size}
          removable={removable}
          onRemove={() => onRemove?.(tag.id)}
        />
      ))}
      {remaining > 0 && (
        <Tag
          label={`+${remaining} more`}
          color="gray"
          size={size}
        />
      )}
    </div>
  );
};

// Tag Input Component
interface TagInputProps {
  value: string[];
  onChange: (tags: string[]) => void;
  placeholder?: string;
  maxTags?: number;
  suggestions?: string[];
  allowCustom?: boolean;
  validateTag?: (tag: string) => boolean | string;
  disabled?: boolean;
  className?: string;
}

export const TagInput: React.FC<TagInputProps> = ({
  value,
  onChange,
  placeholder = 'Add tag...',
  maxTags,
  suggestions = [],
  allowCustom = true,
  validateTag,
  disabled = false,
  className = ''
}) => {
  const [inputValue, setInputValue] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const filteredSuggestions = suggestions.filter(
    s => s.toLowerCase().includes(inputValue.toLowerCase()) && !value.includes(s)
  );

  const addTag = (tag: string) => {
    const trimmed = tag.trim();
    if (!trimmed) return;
    
    // Check max
    if (maxTags && value.length >= maxTags) {
      setError(`Maximum ${maxTags} tags allowed`);
      return;
    }

    // Check duplicate
    if (value.includes(trimmed)) {
      setError('Tag already exists');
      return;
    }

    // Validate
    if (validateTag) {
      const result = validateTag(trimmed);
      if (result !== true) {
        setError(typeof result === 'string' ? result : 'Invalid tag');
        return;
      }
    }

    onChange([...value, trimmed]);
    setInputValue('');
    setError(null);
  };

  const removeTag = (tag: string) => {
    onChange(value.filter(t => t !== tag));
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      if (allowCustom && inputValue.trim()) {
        addTag(inputValue);
      }
    } else if (e.key === 'Backspace' && !inputValue && value.length > 0) {
      removeTag(value[value.length - 1]);
    }
  };

  return (
    <div className={className}>
      <div
        className={`
          flex flex-wrap gap-1.5 p-2 border rounded-lg
          ${disabled ? 'bg-gray-100' : 'bg-white'}
          ${error ? 'border-red-300' : 'border-gray-300'}
          focus-within:ring-2 focus-within:ring-violet-500 focus-within:border-transparent
        `}
        onClick={() => inputRef.current?.focus()}
      >
        {value.map(tag => (
          <Tag
            key={tag}
            label={tag}
            color="violet"
            size="sm"
            removable={!disabled}
            onRemove={() => removeTag(tag)}
          />
        ))}
        
        {(!maxTags || value.length < maxTags) && (
          <div className="relative flex-1 min-w-[100px]">
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => {
                setInputValue(e.target.value);
                setShowSuggestions(true);
                setError(null);
              }}
              onKeyDown={handleKeyDown}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
              disabled={disabled}
              placeholder={value.length === 0 ? placeholder : ''}
              className="w-full bg-transparent outline-none text-sm py-0.5"
            />
            
            {/* Suggestions Dropdown */}
            {showSuggestions && filteredSuggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-10 max-h-40 overflow-y-auto">
                {filteredSuggestions.map(suggestion => (
                  <button
                    key={suggestion}
                    onClick={() => {
                      addTag(suggestion);
                      setShowSuggestions(false);
                    }}
                    className="w-full px-3 py-2 text-sm text-left hover:bg-gray-100"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
      
      {error && (
        <p className="mt-1 text-xs text-red-500">{error}</p>
      )}
    </div>
  );
};

// Tag Select Component (for selecting from predefined list)
interface TagSelectProps {
  options: Array<{
    value: string;
    label: string;
    color?: TagColor;
  }>;
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
  maxSelections?: number;
  disabled?: boolean;
  className?: string;
}

export const TagSelect: React.FC<TagSelectProps> = ({
  options,
  value,
  onChange,
  placeholder = 'Select tags...',
  maxSelections,
  disabled = false,
  className = ''
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOptions = options.filter(opt => value.includes(opt.value));

  const toggleOption = (optValue: string) => {
    if (value.includes(optValue)) {
      onChange(value.filter(v => v !== optValue));
    } else if (!maxSelections || value.length < maxSelections) {
      onChange([...value, optValue]);
    }
  };

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      <button
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className={`
          w-full flex flex-wrap items-center gap-1.5 p-2 border rounded-lg text-left
          ${disabled ? 'bg-gray-100 cursor-not-allowed' : 'bg-white cursor-pointer hover:border-gray-400'}
          ${isOpen ? 'ring-2 ring-violet-500 border-transparent' : 'border-gray-300'}
        `}
      >
        {selectedOptions.length > 0 ? (
          selectedOptions.map(opt => (
            <Tag
              key={opt.value}
              label={opt.label}
              color={opt.color}
              size="sm"
              removable={!disabled}
              onRemove={() => toggleOption(opt.value)}
            />
          ))
        ) : (
          <span className="text-gray-400 text-sm">{placeholder}</span>
        )}
        <ChevronDown className={`ml-auto text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} size={18} />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-10 max-h-60 overflow-y-auto">
          {options.map(option => {
            const isSelected = value.includes(option.value);
            const isDisabled = !isSelected && maxSelections && value.length >= maxSelections;

            return (
              <button
                key={option.value}
                onClick={() => !isDisabled && toggleOption(option.value)}
                disabled={isDisabled}
                className={`
                  w-full flex items-center justify-between px-3 py-2 text-sm text-left
                  ${isDisabled ? 'text-gray-400 cursor-not-allowed' : 'hover:bg-gray-100'}
                  ${isSelected ? 'bg-violet-50' : ''}
                `}
              >
                <span className="flex items-center gap-2">
                  <span className={`w-3 h-3 rounded-full ${tagColors[option.color || 'gray'].split(' ')[0]}`} />
                  {option.label}
                </span>
                {isSelected && <Check size={16} className="text-violet-600" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

// Color Picker for Tags
interface TagColorPickerProps {
  value: TagColor;
  onChange: (color: TagColor) => void;
  className?: string;
}

export const TagColorPicker: React.FC<TagColorPickerProps> = ({
  value,
  onChange,
  className = ''
}) => {
  const colors = Object.keys(tagColors) as TagColor[];

  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      {colors.map(color => (
        <button
          key={color}
          onClick={() => onChange(color)}
          className={`
            w-6 h-6 rounded-full transition-transform
            ${tagColors[color].split(' ')[0]}
            ${value === color ? 'ring-2 ring-offset-2 ring-gray-400 scale-110' : 'hover:scale-110'}
          `}
          title={color}
        />
      ))}
    </div>
  );
};

export default Tag;
