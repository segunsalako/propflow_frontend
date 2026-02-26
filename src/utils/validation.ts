// Validation Utilities
// src/utils/validation.ts

// Email validation
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Phone validation (US format)
export const isValidPhone = (phone: string): boolean => {
  const cleaned = phone.replace(/\D/g, '');
  return cleaned.length === 10 || cleaned.length === 11;
};

// SSN validation (XXX-XX-XXXX format)
export const isValidSSN = (ssn: string): boolean => {
  const ssnRegex = /^\d{3}-?\d{2}-?\d{4}$/;
  return ssnRegex.test(ssn);
};

// ZIP code validation (US format)
export const isValidZipCode = (zip: string): boolean => {
  const zipRegex = /^\d{5}(-\d{4})?$/;
  return zipRegex.test(zip);
};

// Credit card validation (basic Luhn algorithm)
export const isValidCreditCard = (cardNumber: string): boolean => {
  const cleaned = cardNumber.replace(/\D/g, '');
  if (cleaned.length < 13 || cleaned.length > 19) return false;
  
  let sum = 0;
  let isEven = false;
  
  for (let i = cleaned.length - 1; i >= 0; i--) {
    let digit = parseInt(cleaned[i], 10);
    
    if (isEven) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    
    sum += digit;
    isEven = !isEven;
  }
  
  return sum % 10 === 0;
};

// Routing number validation (US banks)
export const isValidRoutingNumber = (routing: string): boolean => {
  if (!/^\d{9}$/.test(routing)) return false;
  
  const digits = routing.split('').map(Number);
  const checksum = (
    3 * (digits[0] + digits[3] + digits[6]) +
    7 * (digits[1] + digits[4] + digits[7]) +
    1 * (digits[2] + digits[5] + digits[8])
  ) % 10;
  
  return checksum === 0;
};

// Password strength validation
export interface PasswordStrength {
  score: number; // 0-4
  label: 'weak' | 'fair' | 'good' | 'strong' | 'very_strong';
  feedback: string[];
}

export const checkPasswordStrength = (password: string): PasswordStrength => {
  const feedback: string[] = [];
  let score = 0;
  
  if (password.length >= 8) score++;
  else feedback.push('Use at least 8 characters');
  
  if (password.length >= 12) score++;
  
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  else feedback.push('Mix uppercase and lowercase letters');
  
  if (/\d/.test(password)) score++;
  else feedback.push('Include at least one number');
  
  if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) score++;
  else feedback.push('Include at least one special character');
  
  const labels: PasswordStrength['label'][] = ['weak', 'fair', 'good', 'strong', 'very_strong'];
  
  return {
    score: Math.min(score, 4),
    label: labels[Math.min(score, 4)],
    feedback
  };
};

// URL validation
export const isValidUrl = (url: string): boolean => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

// Date validation
export const isValidDate = (dateString: string): boolean => {
  const date = new Date(dateString);
  return !isNaN(date.getTime());
};

// Age validation
export const isValidAge = (birthDate: string, minAge: number = 18): boolean => {
  const birth = new Date(birthDate);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  
  return age >= minAge;
};

// Currency validation
export const isValidCurrency = (value: string): boolean => {
  const currencyRegex = /^\$?\d{1,3}(,\d{3})*(\.\d{2})?$/;
  return currencyRegex.test(value);
};

// Percentage validation
export const isValidPercentage = (value: number, min: number = 0, max: number = 100): boolean => {
  return value >= min && value <= max;
};

// File size validation
export const isValidFileSize = (file: File, maxSizeMB: number): boolean => {
  return file.size <= maxSizeMB * 1024 * 1024;
};

// File type validation
export const isValidFileType = (file: File, allowedTypes: string[]): boolean => {
  return allowedTypes.includes(file.type);
};

// Image dimensions validation
export const validateImageDimensions = (
  file: File,
  minWidth: number,
  minHeight: number,
  maxWidth?: number,
  maxHeight?: number
): Promise<boolean> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const valid = 
        img.width >= minWidth &&
        img.height >= minHeight &&
        (!maxWidth || img.width <= maxWidth) &&
        (!maxHeight || img.height <= maxHeight);
      resolve(valid);
    };
    img.onerror = () => resolve(false);
    img.src = URL.createObjectURL(file);
  });
};

// Form field validation
export interface ValidationRule {
  type: 'required' | 'email' | 'phone' | 'minLength' | 'maxLength' | 'pattern' | 'custom';
  value?: any;
  message: string;
  validator?: (value: any) => boolean;
}

export const validateField = (value: any, rules: ValidationRule[]): string | null => {
  for (const rule of rules) {
    switch (rule.type) {
      case 'required':
        if (!value || (typeof value === 'string' && !value.trim())) {
          return rule.message;
        }
        break;
      case 'email':
        if (value && !isValidEmail(value)) {
          return rule.message;
        }
        break;
      case 'phone':
        if (value && !isValidPhone(value)) {
          return rule.message;
        }
        break;
      case 'minLength':
        if (value && value.length < rule.value) {
          return rule.message;
        }
        break;
      case 'maxLength':
        if (value && value.length > rule.value) {
          return rule.message;
        }
        break;
      case 'pattern':
        if (value && !new RegExp(rule.value).test(value)) {
          return rule.message;
        }
        break;
      case 'custom':
        if (rule.validator && !rule.validator(value)) {
          return rule.message;
        }
        break;
    }
  }
  return null;
};

// Form validation
export interface FormErrors {
  [key: string]: string | null;
}

export const validateForm = <T extends Record<string, any>>(
  values: T,
  schema: { [K in keyof T]?: ValidationRule[] }
): { isValid: boolean; errors: FormErrors } => {
  const errors: FormErrors = {};
  let isValid = true;
  
  for (const [field, rules] of Object.entries(schema)) {
    if (rules) {
      const error = validateField(values[field], rules);
      errors[field] = error;
      if (error) isValid = false;
    }
  }
  
  return { isValid, errors };
};

// Lease validation
export const validateLeaseTerms = (
  startDate: string,
  endDate: string,
  rentAmount: number,
  securityDeposit: number
): string[] => {
  const errors: string[] = [];
  const start = new Date(startDate);
  const end = new Date(endDate);
  
  if (start >= end) {
    errors.push('End date must be after start date');
  }
  
  if (rentAmount <= 0) {
    errors.push('Rent amount must be greater than 0');
  }
  
  if (securityDeposit < 0) {
    errors.push('Security deposit cannot be negative');
  }
  
  // Some states limit security deposit to 1-2 months rent
  if (securityDeposit > rentAmount * 2) {
    errors.push('Security deposit exceeds typical limits (2 months rent)');
  }
  
  return errors;
};

// Income to rent ratio validation
export const validateIncomeToRent = (
  monthlyIncome: number,
  rentAmount: number,
  minRatio: number = 3
): { isValid: boolean; ratio: number; message: string } => {
  const ratio = monthlyIncome / rentAmount;
  const isValid = ratio >= minRatio;
  
  return {
    isValid,
    ratio: Math.round(ratio * 100) / 100,
    message: isValid 
      ? `Income is ${ratio.toFixed(1)}x rent (meets requirement)`
      : `Income is ${ratio.toFixed(1)}x rent (minimum ${minRatio}x required)`
  };
};

// Work order validation
export const validateWorkOrder = (data: {
  title: string;
  description: string;
  priority: string;
  property_id: string;
}): string[] => {
  const errors: string[] = [];
  
  if (!data.title?.trim()) {
    errors.push('Title is required');
  }
  
  if (!data.description?.trim() || data.description.length < 10) {
    errors.push('Description must be at least 10 characters');
  }
  
  if (!['emergency', 'high', 'medium', 'low'].includes(data.priority)) {
    errors.push('Invalid priority level');
  }
  
  if (!data.property_id) {
    errors.push('Property is required');
  }
  
  return errors;
};

// Sanitization
export const sanitizeInput = (input: string): string => {
  return input
    .replace(/[<>]/g, '') // Remove potential HTML tags
    .trim();
};

export const sanitizeHTML = (html: string): string => {
  const div = document.createElement('div');
  div.textContent = html;
  return div.innerHTML;
};

// Format validation errors for display
export const formatValidationErrors = (errors: string[]): string => {
  if (errors.length === 0) return '';
  if (errors.length === 1) return errors[0];
  return `Please fix the following issues:\n• ${errors.join('\n• ')}`;
};
