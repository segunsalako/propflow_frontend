// Dropdown and Select Components
// src/components/common/Dropdown.tsx

import React, { useState, useRef, ReactNode } from 'react';
import { ChevronDown, Check, Search } from 'lucide-react';
import { useClickOutside } from '../../hooks/useClickOutside';

// ============ DROPDOWN MENU ============

interface DropdownItem {
  label: string;
  value: string;
  icon?: ReactNode;
  disabled?: boolean;
  danger?: boolean;
}

interface DropdownProps {
  trigger: ReactNode;
  items: DropdownItem[];
  onSelect: (value: string) => void;
  align?: 'left' | 'right';
  width?: 'auto' | 'full' | number;
}

export const Dropdown: React.FC<DropdownProps> = ({
  trigger,
  items,
  onSelect,
  align = 'left',
  width = 'auto'
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useClickOutside<HTMLDivElement>(() => setIsOpen(false), isOpen);

  const handleSelect = (value: string, disabled?: boolean) => {
    if (disabled) return;
    onSelect(value);
    setIsOpen(false);
  };

  const widthStyle = typeof width === 'number' ? { width: `${width}px` } : {};
  const widthClass = width === 'full' ? 'w-full' : width === 'auto' ? 'min-w-[200px]' : '';

  return (
    <div ref={dropdownRef} className="relative inline-block">
      <div onClick={() => setIsOpen(!isOpen)} className="cursor-pointer">
        {trigger}
      </div>

      {isOpen && (
        <div
          className={`
            absolute z-50 mt-2 bg-white rounded-lg shadow-lg border py-1
            ${align === 'right' ? 'right-0' : 'left-0'}
            ${widthClass}
          `}
          style={widthStyle}
        >
          {items.map((item, index) => (
            <button
              key={item.value || index}
              onClick={() => handleSelect(item.value, item.disabled)}
              disabled={item.disabled}
              className={`
                w-full px-4 py-2 text-left text-sm flex items-center gap-3 transition
                ${item.disabled
                  ? 'text-gray-400 cursor-not-allowed'
                  : item.danger
                    ? 'text-red-600 hover:bg-red-50'
                    : 'text-gray-700 hover:bg-gray-100'
                }
              `}
            >
              {item.icon && <span className="flex-shrink-0">{item.icon}</span>}
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

// ============ SELECT ============

interface SelectOption {
  label: string;
  value: string;
  icon?: ReactNode;
  disabled?: boolean;
}

interface SelectProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  label?: string;
  error?: string;
  disabled?: boolean;
  searchable?: boolean;
  className?: string;
}

export const Select: React.FC<SelectProps> = ({
  value,
  onChange,
  options,
  placeholder = 'Select...',
  label,
  error,
  disabled = false,
  searchable = false,
  className = ''
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const selectRef = useClickOutside<HTMLDivElement>(() => {
    setIsOpen(false);
    setSearch('');
  }, isOpen);

  const selectedOption = options.find(opt => opt.value === value);

  const filteredOptions = searchable && search
    ? options.filter(opt =>
        opt.label.toLowerCase().includes(search.toLowerCase())
      )
    : options;

  const handleSelect = (optionValue: string, optionDisabled?: boolean) => {
    if (optionDisabled || disabled) return;
    onChange(optionValue);
    setIsOpen(false);
    setSearch('');
  };

  return (
    <div className={`w-full ${className}`}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label}
        </label>
      )}

      <div ref={selectRef} className="relative">
        <button
          type="button"
          onClick={() => !disabled && setIsOpen(!isOpen)}
          disabled={disabled}
          className={`
            w-full px-4 py-2 text-left bg-white border rounded-lg flex items-center justify-between
            transition focus:outline-none focus:ring-2 focus:ring-violet-500
            ${disabled ? 'bg-gray-100 cursor-not-allowed' : 'cursor-pointer hover:border-gray-400'}
            ${error ? 'border-red-300' : 'border-gray-300'}
          `}
        >
          <span className={`flex items-center gap-2 truncate ${!selectedOption ? 'text-gray-400' : 'text-gray-900'}`}>
            {selectedOption?.icon}
            {selectedOption?.label || placeholder}
          </span>
          <ChevronDown
            size={18}
            className={`text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          />
        </button>

        {isOpen && (
          <div className="absolute z-50 w-full mt-1 bg-white rounded-lg shadow-lg border max-h-60 overflow-auto">
            {searchable && (
              <div className="p-2 border-b sticky top-0 bg-white">
                <div className="relative">
                  <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search..."
                    className="w-full pl-9 pr-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-500"
                    autoFocus
                  />
                </div>
              </div>
            )}

            <div className="py-1">
              {filteredOptions.length > 0 ? (
                filteredOptions.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => handleSelect(option.value, option.disabled)}
                    disabled={option.disabled}
                    className={`
                      w-full px-4 py-2 text-left text-sm flex items-center justify-between transition
                      ${option.disabled
                        ? 'text-gray-400 cursor-not-allowed'
                        : option.value === value
                          ? 'bg-violet-50 text-violet-700'
                          : 'text-gray-700 hover:bg-gray-100'
                      }
                    `}
                  >
                    <span className="flex items-center gap-2 truncate">
                      {option.icon}
                      {option.label}
                    </span>
                    {option.value === value && (
                      <Check size={16} className="text-violet-600 flex-shrink-0" />
                    )}
                  </button>
                ))
              ) : (
                <div className="px-4 py-3 text-sm text-gray-500 text-center">
                  No options found
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {error && (
        <p className="mt-1 text-sm text-red-600">{error}</p>
      )}
    </div>
  );
};

// ============ MULTI SELECT ============

interface MultiSelectProps {
  values: string[];
  onChange: (values: string[]) => void;
  options: SelectOption[];
  placeholder?: string;
  label?: string;
  error?: string;
  disabled?: boolean;
  searchable?: boolean;
  maxSelections?: number;
}

export const MultiSelect: React.FC<MultiSelectProps> = ({
  values,
  onChange,
  options,
  placeholder = 'Select...',
  label,
  error,
  disabled = false,
  searchable = false,
  maxSelections
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const selectRef = useClickOutside<HTMLDivElement>(() => {
    setIsOpen(false);
    setSearch('');
  }, isOpen);

  const selectedOptions = options.filter(opt => values.includes(opt.value));

  const filteredOptions = searchable && search
    ? options.filter(opt =>
        opt.label.toLowerCase().includes(search.toLowerCase())
      )
    : options;

  const handleToggle = (optionValue: string, optionDisabled?: boolean) => {
    if (optionDisabled || disabled) return;

    const isSelected = values.includes(optionValue);
    
    if (isSelected) {
      onChange(values.filter(v => v !== optionValue));
    } else {
      if (maxSelections && values.length >= maxSelections) return;
      onChange([...values, optionValue]);
    }
  };

  const removeValue = (valueToRemove: string) => {
    onChange(values.filter(v => v !== valueToRemove));
  };

  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label}
        </label>
      )}

      <div ref={selectRef} className="relative">
        <button
          type="button"
          onClick={() => !disabled && setIsOpen(!isOpen)}
          disabled={disabled}
          className={`
            w-full px-3 py-2 text-left bg-white border rounded-lg flex items-center gap-2 flex-wrap min-h-[42px]
            transition focus:outline-none focus:ring-2 focus:ring-violet-500
            ${disabled ? 'bg-gray-100 cursor-not-allowed' : 'cursor-pointer hover:border-gray-400'}
            ${error ? 'border-red-300' : 'border-gray-300'}
          `}
        >
          {selectedOptions.length > 0 ? (
            <>
              {selectedOptions.map(opt => (
                <span
                  key={opt.value}
                  className="inline-flex items-center gap-1 px-2 py-1 bg-violet-100 text-violet-700 rounded text-sm"
                >
                  {opt.label}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      removeValue(opt.value);
                    }}
                    className="hover:text-violet-900"
                  >
                    ×
                  </button>
                </span>
              ))}
            </>
          ) : (
            <span className="text-gray-400">{placeholder}</span>
          )}
          <ChevronDown
            size={18}
            className={`ml-auto text-gray-400 transition-transform flex-shrink-0 ${isOpen ? 'rotate-180' : ''}`}
          />
        </button>

        {isOpen && (
          <div className="absolute z-50 w-full mt-1 bg-white rounded-lg shadow-lg border max-h-60 overflow-auto">
            {searchable && (
              <div className="p-2 border-b sticky top-0 bg-white">
                <div className="relative">
                  <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search..."
                    className="w-full pl-9 pr-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-500"
                    autoFocus
                  />
                </div>
              </div>
            )}

            <div className="py-1">
              {filteredOptions.length > 0 ? (
                filteredOptions.map((option) => {
                  const isSelected = values.includes(option.value);
                  const isDisabled = option.disabled || 
                    (!isSelected && maxSelections && values.length >= maxSelections);
                  
                  return (
                    <button
                      key={option.value}
                      onClick={() => handleToggle(option.value, isDisabled)}
                      disabled={isDisabled}
                      className={`
                        w-full px-4 py-2 text-left text-sm flex items-center justify-between transition
                        ${isDisabled
                          ? 'text-gray-400 cursor-not-allowed'
                          : isSelected
                            ? 'bg-violet-50 text-violet-700'
                            : 'text-gray-700 hover:bg-gray-100'
                        }
                      `}
                    >
                      <span className="flex items-center gap-2 truncate">
                        {option.icon}
                        {option.label}
                      </span>
                      {isSelected && (
                        <Check size={16} className="text-violet-600 flex-shrink-0" />
                      )}
                    </button>
                  );
                })
              ) : (
                <div className="px-4 py-3 text-sm text-gray-500 text-center">
                  No options found
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {error && (
        <p className="mt-1 text-sm text-red-600">{error}</p>
      )}
    </div>
  );
};

export default Dropdown;
