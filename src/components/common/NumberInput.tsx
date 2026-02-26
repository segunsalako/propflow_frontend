// Currency and Number Input Components
// src/components/common/NumberInput.tsx

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { DollarSign, Percent, Minus, Plus } from 'lucide-react';

// Format number with commas
const formatNumber = (value: number | string, decimals: number = 2): string => {
  const num = typeof value === 'string' ? parseFloat(value) : value;
  if (isNaN(num)) return '';
  return num.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
};

// Parse formatted string to number
const parseNumber = (value: string): number => {
  const cleaned = value.replace(/[^0-9.-]/g, '');
  return parseFloat(cleaned) || 0;
};

// Currency Input Component
interface CurrencyInputProps {
  value: number | string;
  onChange: (value: number) => void;
  placeholder?: string;
  disabled?: boolean;
  min?: number;
  max?: number;
  allowNegative?: boolean;
  currency?: string;
  className?: string;
  error?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const CurrencyInput: React.FC<CurrencyInputProps> = ({
  value,
  onChange,
  placeholder = '0.00',
  disabled = false,
  min,
  max,
  allowNegative = false,
  currency = 'USD',
  className = '',
  error = false,
  size = 'md'
}) => {
  const [displayValue, setDisplayValue] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Format value for display
  useEffect(() => {
    if (!isFocused) {
      const numValue = typeof value === 'string' ? parseFloat(value) : value;
      if (!isNaN(numValue)) {
        setDisplayValue(formatNumber(numValue, 2));
      } else {
        setDisplayValue('');
      }
    }
  }, [value, isFocused]);

  const handleFocus = () => {
    setIsFocused(true);
    // Show raw number on focus
    const numValue = typeof value === 'string' ? parseFloat(value) : value;
    if (!isNaN(numValue) && numValue !== 0) {
      setDisplayValue(numValue.toFixed(2));
    }
  };

  const handleBlur = () => {
    setIsFocused(false);
    let numValue = parseNumber(displayValue);
    
    // Apply constraints
    if (!allowNegative && numValue < 0) numValue = 0;
    if (min !== undefined && numValue < min) numValue = min;
    if (max !== undefined && numValue > max) numValue = max;
    
    onChange(numValue);
    setDisplayValue(formatNumber(numValue, 2));
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let inputValue = e.target.value;
    
    // Allow only valid characters
    if (allowNegative) {
      inputValue = inputValue.replace(/[^0-9.-]/g, '');
    } else {
      inputValue = inputValue.replace(/[^0-9.]/g, '');
    }
    
    // Ensure only one decimal point
    const parts = inputValue.split('.');
    if (parts.length > 2) {
      inputValue = parts[0] + '.' + parts.slice(1).join('');
    }
    
    // Limit decimal places
    if (parts.length === 2 && parts[1].length > 2) {
      inputValue = parts[0] + '.' + parts[1].slice(0, 2);
    }
    
    setDisplayValue(inputValue);
    
    const numValue = parseFloat(inputValue);
    if (!isNaN(numValue)) {
      onChange(numValue);
    }
  };

  const sizeClasses = {
    sm: 'py-1.5 text-sm',
    md: 'py-2 text-base',
    lg: 'py-3 text-lg'
  };

  return (
    <div className="relative">
      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
        <DollarSign size={size === 'sm' ? 14 : size === 'lg' ? 20 : 16} className="text-gray-400" />
      </div>
      <input
        ref={inputRef}
        type="text"
        inputMode="decimal"
        value={displayValue}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        disabled={disabled}
        placeholder={placeholder}
        className={`
          w-full pl-8 pr-3 rounded-lg border
          ${sizeClasses[size]}
          ${error ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-violet-500'}
          ${disabled ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}
          focus:ring-2 focus:border-transparent outline-none
          ${className}
        `}
      />
    </div>
  );
};

// Percentage Input Component
interface PercentageInputProps {
  value: number | string;
  onChange: (value: number) => void;
  placeholder?: string;
  disabled?: boolean;
  min?: number;
  max?: number;
  decimals?: number;
  className?: string;
  error?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const PercentageInput: React.FC<PercentageInputProps> = ({
  value,
  onChange,
  placeholder = '0',
  disabled = false,
  min = 0,
  max = 100,
  decimals = 2,
  className = '',
  error = false,
  size = 'md'
}) => {
  const [displayValue, setDisplayValue] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    if (!isFocused) {
      const numValue = typeof value === 'string' ? parseFloat(value) : value;
      if (!isNaN(numValue)) {
        setDisplayValue(numValue.toFixed(decimals));
      } else {
        setDisplayValue('');
      }
    }
  }, [value, isFocused, decimals]);

  const handleFocus = () => {
    setIsFocused(true);
  };

  const handleBlur = () => {
    setIsFocused(false);
    let numValue = parseFloat(displayValue);
    
    if (isNaN(numValue)) numValue = 0;
    if (numValue < min) numValue = min;
    if (numValue > max) numValue = max;
    
    onChange(numValue);
    setDisplayValue(numValue.toFixed(decimals));
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let inputValue = e.target.value.replace(/[^0-9.]/g, '');
    
    const parts = inputValue.split('.');
    if (parts.length > 2) {
      inputValue = parts[0] + '.' + parts.slice(1).join('');
    }
    
    if (parts.length === 2 && parts[1].length > decimals) {
      inputValue = parts[0] + '.' + parts[1].slice(0, decimals);
    }
    
    setDisplayValue(inputValue);
    
    const numValue = parseFloat(inputValue);
    if (!isNaN(numValue)) {
      onChange(Math.min(Math.max(numValue, min), max));
    }
  };

  const sizeClasses = {
    sm: 'py-1.5 text-sm',
    md: 'py-2 text-base',
    lg: 'py-3 text-lg'
  };

  return (
    <div className="relative">
      <input
        type="text"
        inputMode="decimal"
        value={displayValue}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        disabled={disabled}
        placeholder={placeholder}
        className={`
          w-full pl-3 pr-8 rounded-lg border
          ${sizeClasses[size]}
          ${error ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-violet-500'}
          ${disabled ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}
          focus:ring-2 focus:border-transparent outline-none
          ${className}
        `}
      />
      <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
        <Percent size={size === 'sm' ? 14 : size === 'lg' ? 20 : 16} className="text-gray-400" />
      </div>
    </div>
  );
};

// Number Input with Stepper
interface StepperInputProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const StepperInput: React.FC<StepperInputProps> = ({
  value,
  onChange,
  min,
  max,
  step = 1,
  disabled = false,
  className = '',
  size = 'md'
}) => {
  const increment = () => {
    const newValue = value + step;
    if (max !== undefined && newValue > max) return;
    onChange(newValue);
  };

  const decrement = () => {
    const newValue = value - step;
    if (min !== undefined && newValue < min) return;
    onChange(newValue);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = parseFloat(e.target.value) || 0;
    if (min !== undefined && newValue < min) return onChange(min);
    if (max !== undefined && newValue > max) return onChange(max);
    onChange(newValue);
  };

  const sizeClasses = {
    sm: { input: 'py-1 text-sm', button: 'p-1', icon: 14 },
    md: { input: 'py-2 text-base', button: 'p-1.5', icon: 16 },
    lg: { input: 'py-3 text-lg', button: 'p-2', icon: 20 }
  };

  const sizes = sizeClasses[size];

  return (
    <div className={`flex items-center ${className}`}>
      <button
        type="button"
        onClick={decrement}
        disabled={disabled || (min !== undefined && value <= min)}
        className={`
          ${sizes.button} rounded-l-lg border border-r-0 border-gray-300
          hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed
        `}
      >
        <Minus size={sizes.icon} className="text-gray-600" />
      </button>
      <input
        type="number"
        value={value}
        onChange={handleChange}
        disabled={disabled}
        min={min}
        max={max}
        step={step}
        className={`
          w-20 text-center border-y border-gray-300
          ${sizes.input}
          ${disabled ? 'bg-gray-100' : 'bg-white'}
          focus:outline-none focus:ring-2 focus:ring-violet-500 focus:z-10
        `}
      />
      <button
        type="button"
        onClick={increment}
        disabled={disabled || (max !== undefined && value >= max)}
        className={`
          ${sizes.button} rounded-r-lg border border-l-0 border-gray-300
          hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed
        `}
      >
        <Plus size={sizes.icon} className="text-gray-600" />
      </button>
    </div>
  );
};

// Range Slider Input
interface RangeSliderProps {
  min: number;
  max: number;
  value: [number, number];
  onChange: (value: [number, number]) => void;
  step?: number;
  formatLabel?: (value: number) => string;
  disabled?: boolean;
  className?: string;
}

export const RangeSlider: React.FC<RangeSliderProps> = ({
  min,
  max,
  value,
  onChange,
  step = 1,
  formatLabel = (v) => v.toString(),
  disabled = false,
  className = ''
}) => {
  const [localValue, setLocalValue] = useState(value);

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  const handleMinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newMin = Math.min(parseFloat(e.target.value), localValue[1] - step);
    setLocalValue([newMin, localValue[1]]);
    onChange([newMin, localValue[1]]);
  };

  const handleMaxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newMax = Math.max(parseFloat(e.target.value), localValue[0] + step);
    setLocalValue([localValue[0], newMax]);
    onChange([localValue[0], newMax]);
  };

  const minPercent = ((localValue[0] - min) / (max - min)) * 100;
  const maxPercent = ((localValue[1] - min) / (max - min)) * 100;

  return (
    <div className={`relative ${className}`}>
      {/* Track Background */}
      <div className="h-2 bg-gray-200 rounded-full">
        {/* Active Track */}
        <div
          className="absolute h-2 bg-violet-500 rounded-full"
          style={{
            left: `${minPercent}%`,
            width: `${maxPercent - minPercent}%`
          }}
        />
      </div>

      {/* Range Inputs */}
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={localValue[0]}
        onChange={handleMinChange}
        disabled={disabled}
        className="absolute w-full h-2 appearance-none bg-transparent pointer-events-none cursor-pointer [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-violet-500 [&::-webkit-slider-thumb]:shadow"
        style={{ top: 0 }}
      />
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={localValue[1]}
        onChange={handleMaxChange}
        disabled={disabled}
        className="absolute w-full h-2 appearance-none bg-transparent pointer-events-none cursor-pointer [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-violet-500 [&::-webkit-slider-thumb]:shadow"
        style={{ top: 0 }}
      />

      {/* Labels */}
      <div className="flex justify-between mt-4 text-sm text-gray-600">
        <span>{formatLabel(localValue[0])}</span>
        <span>{formatLabel(localValue[1])}</span>
      </div>
    </div>
  );
};

export default CurrencyInput;
