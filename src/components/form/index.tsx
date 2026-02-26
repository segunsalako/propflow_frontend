// Form Components Library
// src/components/form/index.tsx

import React, { forwardRef, InputHTMLAttributes, TextareaHTMLAttributes, SelectHTMLAttributes } from 'react';
import { ChevronDown, Eye, EyeOff, AlertCircle, Info } from 'lucide-react';

// ============ Form Field Wrapper ============

export interface FormFieldProps {
  label?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  className?: string;
  children: React.ReactNode;
}

export const FormField: React.FC<FormFieldProps> = ({
  label,
  error,
  hint,
  required,
  className = '',
  children
}) => {
  return (
    <div className={className}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      {children}
      {hint && !error && (
        <p className="mt-1 text-sm text-gray-500 flex items-center gap-1">
          <Info size={14} />
          {hint}
        </p>
      )}
      {error && (
        <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
          <AlertCircle size={14} />
          {error}
        </p>
      )}
    </div>
  );
};

// ============ Text Input ============

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  error?: boolean;
  inputSize?: 'sm' | 'md' | 'lg';
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  leftAddon?: React.ReactNode;
  rightAddon?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(({
  error,
  inputSize = 'md',
  leftIcon,
  rightIcon,
  leftAddon,
  rightAddon,
  className = '',
  type = 'text',
  ...props
}, ref) => {
  const [showPassword, setShowPassword] = React.useState(false);
  const isPassword = type === 'password';
  
  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2',
    lg: 'px-4 py-3 text-lg'
  };

  const inputClasses = `
    w-full rounded-lg border transition
    focus:outline-none focus:ring-2 focus:ring-offset-0
    disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-gray-50
    ${error
      ? 'border-red-300 focus:border-red-500 focus:ring-red-200'
      : 'border-gray-300 focus:border-violet-500 focus:ring-violet-200'
    }
    ${leftIcon ? 'pl-10' : ''}
    ${rightIcon || isPassword ? 'pr-10' : ''}
    ${leftAddon ? 'rounded-l-none' : ''}
    ${rightAddon ? 'rounded-r-none' : ''}
    ${sizes[inputSize]}
    ${className}
  `;

  const input = (
    <div className="relative flex">
      {leftAddon && (
        <span className="inline-flex items-center px-3 rounded-l-lg border border-r-0 border-gray-300 bg-gray-50 text-gray-500 text-sm">
          {leftAddon}
        </span>
      )}
      <div className="relative flex-1">
        {leftIcon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
            {leftIcon}
          </div>
        )}
        <input
          ref={ref}
          type={isPassword ? (showPassword ? 'text' : 'password') : type}
          className={inputClasses}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
        {rightIcon && !isPassword && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-gray-400">
            {rightIcon}
          </div>
        )}
      </div>
      {rightAddon && (
        <span className="inline-flex items-center px-3 rounded-r-lg border border-l-0 border-gray-300 bg-gray-50 text-gray-500 text-sm">
          {rightAddon}
        </span>
      )}
    </div>
  );

  return input;
});

Input.displayName = 'Input';

// ============ Textarea ============

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: boolean;
  resize?: 'none' | 'vertical' | 'horizontal' | 'both';
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(({
  error,
  resize = 'vertical',
  className = '',
  rows = 4,
  ...props
}, ref) => {
  const resizeClasses = {
    none: 'resize-none',
    vertical: 'resize-y',
    horizontal: 'resize-x',
    both: 'resize'
  };

  return (
    <textarea
      ref={ref}
      rows={rows}
      className={`
        w-full px-4 py-2 rounded-lg border transition
        focus:outline-none focus:ring-2 focus:ring-offset-0
        disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-gray-50
        ${error
          ? 'border-red-300 focus:border-red-500 focus:ring-red-200'
          : 'border-gray-300 focus:border-violet-500 focus:ring-violet-200'
        }
        ${resizeClasses[resize]}
        ${className}
      `}
      {...props}
    />
  );
});

Textarea.displayName = 'Textarea';

// ============ Select ============

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  options: SelectOption[];
  error?: boolean;
  selectSize?: 'sm' | 'md' | 'lg';
  placeholder?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(({
  options,
  error,
  selectSize = 'md',
  placeholder,
  className = '',
  ...props
}, ref) => {
  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2',
    lg: 'px-4 py-3 text-lg'
  };

  return (
    <div className="relative">
      <select
        ref={ref}
        className={`
          w-full rounded-lg border appearance-none transition pr-10
          focus:outline-none focus:ring-2 focus:ring-offset-0
          disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-gray-50
          ${error
            ? 'border-red-300 focus:border-red-500 focus:ring-red-200'
            : 'border-gray-300 focus:border-violet-500 focus:ring-violet-200'
          }
          ${sizes[selectSize]}
          ${className}
        `}
        {...props}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map(option => (
          <option key={option.value} value={option.value} disabled={option.disabled}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={18} />
    </div>
  );
});

Select.displayName = 'Select';

// ============ Checkbox ============

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  label?: string;
  description?: string;
  checkboxSize?: 'sm' | 'md' | 'lg';
  error?: boolean;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(({
  label,
  description,
  checkboxSize = 'md',
  error,
  className = '',
  ...props
}, ref) => {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6'
  };

  return (
    <label className={`flex items-start gap-3 cursor-pointer ${props.disabled ? 'cursor-not-allowed opacity-50' : ''} ${className}`}>
      <input
        ref={ref}
        type="checkbox"
        className={`
          ${sizes[checkboxSize]} rounded border-gray-300 text-violet-600
          focus:ring-violet-500 focus:ring-2 focus:ring-offset-0
          disabled:cursor-not-allowed
          ${error ? 'border-red-300' : ''}
        `}
        {...props}
      />
      {(label || description) && (
        <div>
          {label && <span className="text-gray-900">{label}</span>}
          {description && <p className="text-sm text-gray-500">{description}</p>}
        </div>
      )}
    </label>
  );
});

Checkbox.displayName = 'Checkbox';

// ============ Radio Group ============

export interface RadioOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

export interface RadioGroupProps {
  name: string;
  options: RadioOption[];
  value?: string;
  onChange?: (value: string) => void;
  orientation?: 'horizontal' | 'vertical';
  error?: boolean;
  disabled?: boolean;
  className?: string;
}

export const RadioGroup: React.FC<RadioGroupProps> = ({
  name,
  options,
  value,
  onChange,
  orientation = 'vertical',
  error,
  disabled,
  className = ''
}) => {
  return (
    <div className={`${orientation === 'horizontal' ? 'flex flex-wrap gap-4' : 'space-y-3'} ${className}`}>
      {options.map(option => (
        <label
          key={option.value}
          className={`
            flex items-start gap-3 cursor-pointer
            ${disabled || option.disabled ? 'cursor-not-allowed opacity-50' : ''}
          `}
        >
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={value === option.value}
            onChange={() => onChange?.(option.value)}
            disabled={disabled || option.disabled}
            className={`
              w-5 h-5 border-gray-300 text-violet-600
              focus:ring-violet-500 focus:ring-2 focus:ring-offset-0
              disabled:cursor-not-allowed
              ${error ? 'border-red-300' : ''}
            `}
          />
          <div>
            <span className="text-gray-900">{option.label}</span>
            {option.description && <p className="text-sm text-gray-500">{option.description}</p>}
          </div>
        </label>
      ))}
    </div>
  );
};

// ============ Toggle Switch ============

export interface ToggleProps {
  checked?: boolean;
  onChange?: (checked: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const Toggle: React.FC<ToggleProps> = ({
  checked = false,
  onChange,
  label,
  description,
  disabled,
  size = 'md',
  className = ''
}) => {
  const sizes = {
    sm: { track: 'w-8 h-4', thumb: 'w-3 h-3', translate: 'translate-x-4' },
    md: { track: 'w-11 h-6', thumb: 'w-5 h-5', translate: 'translate-x-5' },
    lg: { track: 'w-14 h-7', thumb: 'w-6 h-6', translate: 'translate-x-7' }
  };

  const { track, thumb, translate } = sizes[size];

  return (
    <label className={`flex items-start gap-3 cursor-pointer ${disabled ? 'cursor-not-allowed opacity-50' : ''} ${className}`}>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => !disabled && onChange?.(!checked)}
        className={`
          relative inline-flex flex-shrink-0 ${track} rounded-full transition-colors
          focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2
          ${checked ? 'bg-violet-600' : 'bg-gray-200'}
          ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}
        `}
      >
        <span
          className={`
            ${thumb} rounded-full bg-white shadow transform transition-transform
            ${checked ? translate : 'translate-x-0.5'}
          `}
          style={{ marginTop: '1px' }}
        />
      </button>
      {(label || description) && (
        <div>
          {label && <span className="text-gray-900">{label}</span>}
          {description && <p className="text-sm text-gray-500">{description}</p>}
        </div>
      )}
    </label>
  );
};

// ============ Date Input ============

export interface DateInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  error?: boolean;
}

export const DateInput = forwardRef<HTMLInputElement, DateInputProps>(({
  error,
  className = '',
  ...props
}, ref) => {
  return (
    <input
      ref={ref}
      type="date"
      className={`
        w-full px-4 py-2 rounded-lg border transition
        focus:outline-none focus:ring-2 focus:ring-offset-0
        disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-gray-50
        ${error
          ? 'border-red-300 focus:border-red-500 focus:ring-red-200'
          : 'border-gray-300 focus:border-violet-500 focus:ring-violet-200'
        }
        ${className}
      `}
      {...props}
    />
  );
});

DateInput.displayName = 'DateInput';

// ============ Number Input ============

export interface NumberInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange'> {
  error?: boolean;
  prefix?: string;
  suffix?: string;
  onChange?: (value: number | undefined) => void;
  allowNegative?: boolean;
  decimalPlaces?: number;
}

export const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(({
  error,
  prefix,
  suffix,
  onChange,
  allowNegative = false,
  decimalPlaces = 2,
  className = '',
  value,
  ...props
}, ref) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val === '') {
      onChange?.(undefined);
      return;
    }
    const num = parseFloat(val);
    if (!isNaN(num)) {
      onChange?.(num);
    }
  };

  return (
    <div className="relative">
      {prefix && (
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
          {prefix}
        </span>
      )}
      <input
        ref={ref}
        type="number"
        value={value}
        onChange={handleChange}
        step={1 / Math.pow(10, decimalPlaces)}
        min={allowNegative ? undefined : 0}
        className={`
          w-full px-4 py-2 rounded-lg border transition
          focus:outline-none focus:ring-2 focus:ring-offset-0
          disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-gray-50
          ${error
            ? 'border-red-300 focus:border-red-500 focus:ring-red-200'
            : 'border-gray-300 focus:border-violet-500 focus:ring-violet-200'
          }
          ${prefix ? 'pl-8' : ''}
          ${suffix ? 'pr-12' : ''}
          ${className}
        `}
        {...props}
      />
      {suffix && (
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500">
          {suffix}
        </span>
      )}
    </div>
  );
});

NumberInput.displayName = 'NumberInput';

// Export all
export default {
  FormField,
  Input,
  Textarea,
  Select,
  Checkbox,
  RadioGroup,
  Toggle,
  DateInput,
  NumberInput
};
