// useForm Hook
// src/hooks/useForm.ts

import { useState, useCallback, ChangeEvent, FormEvent } from 'react';

type ValidationRule<T> = {
  validate: (value: any, values: T) => boolean;
  message: string;
};

type ValidationRules<T> = {
  [K in keyof T]?: ValidationRule<T>[];
};

interface UseFormOptions<T> {
  initialValues: T;
  validationRules?: ValidationRules<T>;
  onSubmit: (values: T) => void | Promise<void>;
  validateOnChange?: boolean;
  validateOnBlur?: boolean;
}

interface UseFormResult<T> {
  values: T;
  errors: Partial<Record<keyof T, string>>;
  touched: Partial<Record<keyof T, boolean>>;
  isSubmitting: boolean;
  isValid: boolean;
  isDirty: boolean;
  handleChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  handleBlur: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  handleSubmit: (e: FormEvent) => Promise<void>;
  setFieldValue: (name: keyof T, value: any) => void;
  setFieldError: (name: keyof T, error: string) => void;
  setFieldTouched: (name: keyof T, touched: boolean) => void;
  setValues: (values: Partial<T>) => void;
  setErrors: (errors: Partial<Record<keyof T, string>>) => void;
  resetForm: () => void;
  validateField: (name: keyof T) => boolean;
  validateForm: () => boolean;
}

export function useForm<T extends Record<string, any>>(
  options: UseFormOptions<T>
): UseFormResult<T> {
  const {
    initialValues,
    validationRules = {},
    onSubmit,
    validateOnChange = false,
    validateOnBlur = true
  } = options;

  const [values, setValuesState] = useState<T>(initialValues);
  const [errors, setErrorsState] = useState<Partial<Record<keyof T, string>>>({});
  const [touched, setTouchedState] = useState<Partial<Record<keyof T, boolean>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Check if form values have changed from initial
  const isDirty = JSON.stringify(values) !== JSON.stringify(initialValues);

  // Validate a single field
  const validateField = useCallback((name: keyof T): boolean => {
    const rules = validationRules[name];
    if (!rules) return true;

    for (const rule of rules) {
      if (!rule.validate(values[name], values)) {
        setErrorsState(prev => ({ ...prev, [name]: rule.message }));
        return false;
      }
    }

    setErrorsState(prev => {
      const newErrors = { ...prev };
      delete newErrors[name];
      return newErrors;
    });
    return true;
  }, [values, validationRules]);

  // Validate all fields
  const validateForm = useCallback((): boolean => {
    let isValid = true;
    const newErrors: Partial<Record<keyof T, string>> = {};

    for (const name of Object.keys(validationRules) as (keyof T)[]) {
      const rules = validationRules[name];
      if (!rules) continue;

      for (const rule of rules) {
        if (!rule.validate(values[name], values)) {
          newErrors[name] = rule.message;
          isValid = false;
          break;
        }
      }
    }

    setErrorsState(newErrors);
    return isValid;
  }, [values, validationRules]);

  // Check if form is valid (no errors)
  const isValid = Object.keys(errors).length === 0;

  const handleChange = useCallback((
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    const newValue = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value;

    setValuesState(prev => ({ ...prev, [name]: newValue }));

    if (validateOnChange) {
      validateField(name as keyof T);
    }
  }, [validateOnChange, validateField]);

  const handleBlur = useCallback((
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name } = e.target;

    setTouchedState(prev => ({ ...prev, [name]: true }));

    if (validateOnBlur) {
      validateField(name as keyof T);
    }
  }, [validateOnBlur, validateField]);

  const handleSubmit = useCallback(async (e: FormEvent) => {
    e.preventDefault();

    // Mark all fields as touched
    const allTouched = Object.keys(initialValues).reduce((acc, key) => {
      acc[key as keyof T] = true;
      return acc;
    }, {} as Record<keyof T, boolean>);
    setTouchedState(allTouched);

    // Validate form
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(values);
    } finally {
      setIsSubmitting(false);
    }
  }, [values, initialValues, validateForm, onSubmit]);

  const setFieldValue = useCallback((name: keyof T, value: any) => {
    setValuesState(prev => ({ ...prev, [name]: value }));
  }, []);

  const setFieldError = useCallback((name: keyof T, error: string) => {
    setErrorsState(prev => ({ ...prev, [name]: error }));
  }, []);

  const setFieldTouched = useCallback((name: keyof T, isTouched: boolean) => {
    setTouchedState(prev => ({ ...prev, [name]: isTouched }));
  }, []);

  const setValues = useCallback((newValues: Partial<T>) => {
    setValuesState(prev => ({ ...prev, ...newValues }));
  }, []);

  const setErrors = useCallback((newErrors: Partial<Record<keyof T, string>>) => {
    setErrorsState(newErrors);
  }, []);

  const resetForm = useCallback(() => {
    setValuesState(initialValues);
    setErrorsState({});
    setTouchedState({});
    setIsSubmitting(false);
  }, [initialValues]);

  return {
    values,
    errors,
    touched,
    isSubmitting,
    isValid,
    isDirty,
    handleChange,
    handleBlur,
    handleSubmit,
    setFieldValue,
    setFieldError,
    setFieldTouched,
    setValues,
    setErrors,
    resetForm,
    validateField,
    validateForm
  };
}

// Common validation rules
export const validators = {
  required: (message = 'This field is required'): ValidationRule<any> => ({
    validate: (value) => value !== undefined && value !== null && value !== '',
    message
  }),

  email: (message = 'Invalid email address'): ValidationRule<any> => ({
    validate: (value) => !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
    message
  }),

  minLength: (min: number, message?: string): ValidationRule<any> => ({
    validate: (value) => !value || value.length >= min,
    message: message || `Must be at least ${min} characters`
  }),

  maxLength: (max: number, message?: string): ValidationRule<any> => ({
    validate: (value) => !value || value.length <= max,
    message: message || `Must be at most ${max} characters`
  }),

  min: (min: number, message?: string): ValidationRule<any> => ({
    validate: (value) => value === '' || Number(value) >= min,
    message: message || `Must be at least ${min}`
  }),

  max: (max: number, message?: string): ValidationRule<any> => ({
    validate: (value) => value === '' || Number(value) <= max,
    message: message || `Must be at most ${max}`
  }),

  pattern: (regex: RegExp, message = 'Invalid format'): ValidationRule<any> => ({
    validate: (value) => !value || regex.test(value),
    message
  }),

  match: <T>(fieldName: keyof T, message = 'Fields do not match'): ValidationRule<T> => ({
    validate: (value, values) => value === values[fieldName],
    message
  }),

  phone: (message = 'Invalid phone number'): ValidationRule<any> => ({
    validate: (value) => !value || /^[\d\s\-\+\(\)]{10,}$/.test(value),
    message
  })
};

export default useForm;
