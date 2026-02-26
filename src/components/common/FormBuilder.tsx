// FormBuilder Component
// src/components/common/FormBuilder.tsx

import React, { useState, useCallback } from 'react';
import {
  Eye,
  EyeOff,
  Calendar,
  Upload,
  X,
  Plus,
  ChevronDown,
  AlertCircle,
  Check,
  HelpCircle,
  Loader2
} from 'lucide-react';

export interface FormField {
  name: string;
  label: string;
  type: 'text' | 'email' | 'password' | 'phone' | 'number' | 'currency' | 'percent' | 'date' | 'datetime' | 'time' | 'select' | 'multiselect' | 'checkbox' | 'radio' | 'textarea' | 'file' | 'files' | 'address' | 'hidden';
  placeholder?: string;
  defaultValue?: any;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  options?: { value: string; label: string; disabled?: boolean }[];
  validation?: {
    min?: number;
    max?: number;
    minLength?: number;
    maxLength?: number;
    pattern?: string;
    patternMessage?: string;
    custom?: (value: any, formValues: Record<string, any>) => string | undefined;
  };
  conditions?: {
    field: string;
    operator: 'equals' | 'not_equals' | 'in' | 'not_in' | 'empty' | 'not_empty';
    value?: any;
  }[];
  hint?: string;
  prefix?: string;
  suffix?: string;
  rows?: number;
  accept?: string;
  maxFiles?: number;
  maxFileSize?: number;
  className?: string;
  width?: 'full' | 'half' | 'third' | 'quarter';
}

export interface FormSection {
  id: string;
  title: string;
  description?: string;
  fields: FormField[];
  collapsible?: boolean;
  defaultExpanded?: boolean;
}

export interface FormBuilderProps {
  sections?: FormSection[];
  fields?: FormField[];
  values: Record<string, any>;
  errors?: Record<string, string>;
  touched?: Record<string, boolean>;
  onChange: (name: string, value: any) => void;
  onBlur?: (name: string) => void;
  onSubmit?: (values: Record<string, any>) => void;
  submitLabel?: string;
  cancelLabel?: string;
  onCancel?: () => void;
  loading?: boolean;
  disabled?: boolean;
  className?: string;
  showValidation?: boolean;
  layout?: 'vertical' | 'horizontal';
  labelWidth?: string;
}

const widthClasses = {
  full: 'col-span-12',
  half: 'col-span-12 sm:col-span-6',
  third: 'col-span-12 sm:col-span-4',
  quarter: 'col-span-12 sm:col-span-3'
};

export const FormBuilder: React.FC<FormBuilderProps> = ({
  sections,
  fields,
  values,
  errors = {},
  touched = {},
  onChange,
  onBlur,
  onSubmit,
  submitLabel = 'Save',
  cancelLabel = 'Cancel',
  onCancel,
  loading = false,
  disabled = false,
  className = '',
  showValidation = true,
  layout = 'vertical',
  labelWidth = '150px'
}) => {
  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    new Set(sections?.filter(s => s.defaultExpanded !== false).map(s => s.id) || [])
  );
  const [showPassword, setShowPassword] = useState<Set<string>>(new Set());

  const toggleSection = (id: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedSections(newExpanded);
  };

  const togglePasswordVisibility = (name: string) => {
    const newShow = new Set(showPassword);
    if (newShow.has(name)) {
      newShow.delete(name);
    } else {
      newShow.add(name);
    }
    setShowPassword(newShow);
  };

  const shouldShowField = useCallback((field: FormField) => {
    if (!field.conditions || field.conditions.length === 0) return true;
    
    return field.conditions.every(condition => {
      const fieldValue = values[condition.field];
      
      switch (condition.operator) {
        case 'equals':
          return fieldValue === condition.value;
        case 'not_equals':
          return fieldValue !== condition.value;
        case 'in':
          return Array.isArray(condition.value) && condition.value.includes(fieldValue);
        case 'not_in':
          return Array.isArray(condition.value) && !condition.value.includes(fieldValue);
        case 'empty':
          return !fieldValue || fieldValue === '' || (Array.isArray(fieldValue) && fieldValue.length === 0);
        case 'not_empty':
          return fieldValue && fieldValue !== '' && (!Array.isArray(fieldValue) || fieldValue.length > 0);
        default:
          return true;
      }
    });
  }, [values]);

  const renderField = (field: FormField) => {
    if (!shouldShowField(field)) return null;
    
    const value = values[field.name] ?? field.defaultValue ?? '';
    const error = errors[field.name];
    const isTouched = touched[field.name];
    const showError = showValidation && error && isTouched;
    const isDisabled = disabled || field.disabled;

    const inputClassName = `w-full px-3 py-2 border rounded-lg transition focus:outline-none focus:ring-2 focus:ring-violet-500 ${
      showError ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'
    } ${isDisabled ? 'bg-gray-100 cursor-not-allowed' : ''} ${field.readOnly ? 'bg-gray-50' : ''}`;

    const handleChange = (newValue: any) => {
      onChange(field.name, newValue);
    };

    const handleBlur = () => {
      onBlur?.(field.name);
    };

    let input: React.ReactNode;

    switch (field.type) {
      case 'hidden':
        return <input type="hidden" name={field.name} value={value} />;

      case 'text':
      case 'email':
      case 'phone':
        input = (
          <div className="relative">
            {field.prefix && (
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">{field.prefix}</span>
            )}
            <input
              type={field.type === 'phone' ? 'tel' : field.type}
              name={field.name}
              value={value}
              onChange={(e) => handleChange(e.target.value)}
              onBlur={handleBlur}
              placeholder={field.placeholder}
              disabled={isDisabled}
              readOnly={field.readOnly}
              className={`${inputClassName} ${field.prefix ? 'pl-8' : ''} ${field.suffix ? 'pr-8' : ''}`}
            />
            {field.suffix && (
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500">{field.suffix}</span>
            )}
          </div>
        );
        break;

      case 'password':
        input = (
          <div className="relative">
            <input
              type={showPassword.has(field.name) ? 'text' : 'password'}
              name={field.name}
              value={value}
              onChange={(e) => handleChange(e.target.value)}
              onBlur={handleBlur}
              placeholder={field.placeholder}
              disabled={isDisabled}
              className={`${inputClassName} pr-10`}
            />
            <button
              type="button"
              onClick={() => togglePasswordVisibility(field.name)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
            >
              {showPassword.has(field.name) ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        );
        break;

      case 'number':
      case 'currency':
      case 'percent':
        input = (
          <div className="relative">
            {field.type === 'currency' && (
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
            )}
            <input
              type="number"
              name={field.name}
              value={value}
              onChange={(e) => handleChange(e.target.value ? Number(e.target.value) : '')}
              onBlur={handleBlur}
              placeholder={field.placeholder}
              disabled={isDisabled}
              readOnly={field.readOnly}
              min={field.validation?.min}
              max={field.validation?.max}
              className={`${inputClassName} ${field.type === 'currency' ? 'pl-8' : ''} ${field.type === 'percent' ? 'pr-8' : ''}`}
            />
            {field.type === 'percent' && (
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500">%</span>
            )}
          </div>
        );
        break;

      case 'date':
      case 'datetime':
      case 'time':
        input = (
          <div className="relative">
            <input
              type={field.type === 'datetime' ? 'datetime-local' : field.type}
              name={field.name}
              value={value}
              onChange={(e) => handleChange(e.target.value)}
              onBlur={handleBlur}
              disabled={isDisabled}
              readOnly={field.readOnly}
              className={inputClassName}
            />
            <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={18} />
          </div>
        );
        break;

      case 'select':
        input = (
          <div className="relative">
            <select
              name={field.name}
              value={value}
              onChange={(e) => handleChange(e.target.value)}
              onBlur={handleBlur}
              disabled={isDisabled}
              className={`${inputClassName} appearance-none pr-10`}
            >
              <option value="">{field.placeholder || 'Select...'}</option>
              {field.options?.map(opt => (
                <option key={opt.value} value={opt.value} disabled={opt.disabled}>
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={18} />
          </div>
        );
        break;

      case 'multiselect':
        const selectedValues = Array.isArray(value) ? value : [];
        input = (
          <div className="space-y-2">
            <div className="flex flex-wrap gap-2 min-h-[38px] p-2 border rounded-lg bg-white">
              {selectedValues.map(v => {
                const option = field.options?.find(o => o.value === v);
                return (
                  <span key={v} className="inline-flex items-center gap-1 px-2 py-1 bg-violet-100 text-violet-700 text-sm rounded-full">
                    {option?.label || v}
                    <button
                      type="button"
                      onClick={() => handleChange(selectedValues.filter(sv => sv !== v))}
                      className="hover:text-violet-900"
                    >
                      <X size={14} />
                    </button>
                  </span>
                );
              })}
            </div>
            <select
              value=""
              onChange={(e) => {
                if (e.target.value && !selectedValues.includes(e.target.value)) {
                  handleChange([...selectedValues, e.target.value]);
                }
              }}
              disabled={isDisabled}
              className={`${inputClassName} appearance-none`}
            >
              <option value="">Add...</option>
              {field.options?.filter(o => !selectedValues.includes(o.value)).map(opt => (
                <option key={opt.value} value={opt.value} disabled={opt.disabled}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        );
        break;

      case 'checkbox':
        input = (
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              name={field.name}
              checked={Boolean(value)}
              onChange={(e) => handleChange(e.target.checked)}
              onBlur={handleBlur}
              disabled={isDisabled}
              className="w-4 h-4 rounded border-gray-300 text-violet-600 focus:ring-violet-500"
            />
            <span className="text-sm text-gray-700">{field.placeholder}</span>
          </label>
        );
        break;

      case 'radio':
        input = (
          <div className="space-y-2">
            {field.options?.map(opt => (
              <label key={opt.value} className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name={field.name}
                  value={opt.value}
                  checked={value === opt.value}
                  onChange={(e) => handleChange(e.target.value)}
                  onBlur={handleBlur}
                  disabled={isDisabled || opt.disabled}
                  className="w-4 h-4 border-gray-300 text-violet-600 focus:ring-violet-500"
                />
                <span className="text-sm text-gray-700">{opt.label}</span>
              </label>
            ))}
          </div>
        );
        break;

      case 'textarea':
        input = (
          <textarea
            name={field.name}
            value={value}
            onChange={(e) => handleChange(e.target.value)}
            onBlur={handleBlur}
            placeholder={field.placeholder}
            disabled={isDisabled}
            readOnly={field.readOnly}
            rows={field.rows || 4}
            className={`${inputClassName} resize-none`}
          />
        );
        break;

      case 'file':
      case 'files':
        const files = field.type === 'files' ? (Array.isArray(value) ? value : []) : (value ? [value] : []);
        input = (
          <div className="space-y-2">
            <label className={`flex items-center justify-center gap-2 p-4 border-2 border-dashed rounded-lg cursor-pointer hover:border-violet-500 hover:bg-violet-50 transition ${
              isDisabled ? 'opacity-50 cursor-not-allowed' : ''
            }`}>
              <Upload size={20} className="text-gray-400" />
              <span className="text-sm text-gray-600">
                {field.placeholder || 'Click to upload or drag and drop'}
              </span>
              <input
                type="file"
                accept={field.accept}
                multiple={field.type === 'files'}
                onChange={(e) => {
                  const newFiles = Array.from(e.target.files || []);
                  if (field.type === 'files') {
                    handleChange([...files, ...newFiles]);
                  } else {
                    handleChange(newFiles[0] || null);
                  }
                }}
                disabled={isDisabled}
                className="hidden"
              />
            </label>
            {files.length > 0 && (
              <div className="space-y-1">
                {files.map((file, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <span className="text-sm text-gray-700 truncate">{file.name || file}</span>
                    <button
                      type="button"
                      onClick={() => {
                        if (field.type === 'files') {
                          handleChange(files.filter((_, i) => i !== idx));
                        } else {
                          handleChange(null);
                        }
                      }}
                      className="p-1 hover:bg-gray-200 rounded"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
        break;

      default:
        input = (
          <input
            type="text"
            name={field.name}
            value={value}
            onChange={(e) => handleChange(e.target.value)}
            onBlur={handleBlur}
            placeholder={field.placeholder}
            disabled={isDisabled}
            className={inputClassName}
          />
        );
    }

    if (field.type === 'checkbox') {
      return (
        <div className={`${widthClasses[field.width || 'full']} ${field.className || ''}`}>
          {input}
          {showError && (
            <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
              <AlertCircle size={14} />
              {error}
            </p>
          )}
        </div>
      );
    }

    return (
      <div className={`${widthClasses[field.width || 'full']} ${field.className || ''}`}>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {field.label}
          {field.required && <span className="text-red-500 ml-1">*</span>}
          {field.hint && (
            <span className="ml-1 text-gray-400 cursor-help" title={field.hint}>
              <HelpCircle size={14} className="inline" />
            </span>
          )}
        </label>
        {input}
        {showError && (
          <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
            <AlertCircle size={14} />
            {error}
          </p>
        )}
      </div>
    );
  };

  const renderSection = (section: FormSection) => {
    const isExpanded = expandedSections.has(section.id);

    return (
      <div key={section.id} className="border rounded-lg overflow-hidden">
        {section.collapsible ? (
          <button
            type="button"
            onClick={() => toggleSection(section.id)}
            className="w-full px-4 py-3 bg-gray-50 flex items-center justify-between hover:bg-gray-100 transition"
          >
            <div>
              <h3 className="font-medium text-gray-900">{section.title}</h3>
              {section.description && (
                <p className="text-sm text-gray-500 mt-0.5">{section.description}</p>
              )}
            </div>
            <ChevronDown
              size={20}
              className={`text-gray-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
            />
          </button>
        ) : (
          <div className="px-4 py-3 bg-gray-50">
            <h3 className="font-medium text-gray-900">{section.title}</h3>
            {section.description && (
              <p className="text-sm text-gray-500 mt-0.5">{section.description}</p>
            )}
          </div>
        )}

        {(!section.collapsible || isExpanded) && (
          <div className="p-4">
            <div className="grid grid-cols-12 gap-4">
              {section.fields.map(field => renderField(field))}
            </div>
          </div>
        )}
      </div>
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit?.(values);
  };

  return (
    <form onSubmit={handleSubmit} className={className}>
      {sections ? (
        <div className="space-y-6">
          {sections.map(section => renderSection(section))}
        </div>
      ) : fields ? (
        <div className="grid grid-cols-12 gap-4">
          {fields.map(field => renderField(field))}
        </div>
      ) : null}

      {(onSubmit || onCancel) && (
        <div className="mt-6 flex items-center justify-end gap-3">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              disabled={loading}
              className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition disabled:opacity-50"
            >
              {cancelLabel}
            </button>
          )}
          {onSubmit && (
            <button
              type="submit"
              disabled={loading || disabled}
              className="px-4 py-2 text-white bg-violet-600 rounded-lg hover:bg-violet-700 transition disabled:opacity-50 flex items-center gap-2"
            >
              {loading && <Loader2 size={18} className="animate-spin" />}
              {submitLabel}
            </button>
          )}
        </div>
      )}
    </form>
  );
};

export default FormBuilder;
