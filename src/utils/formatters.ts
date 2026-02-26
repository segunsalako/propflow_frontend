// Utility Formatters
// src/utils/formatters.ts

// ============ CURRENCY ============

/**
 * Format a number as currency
 */
export function formatCurrency(
  amount: number | string | null | undefined,
  options: {
    currency?: string;
    locale?: string;
    minimumFractionDigits?: number;
    maximumFractionDigits?: number;
    compact?: boolean;
  } = {}
): string {
  const {
    currency = 'USD',
    locale = 'en-US',
    minimumFractionDigits = 0,
    maximumFractionDigits = 2,
    compact = false
  } = options;

  const value = typeof amount === 'string' ? parseFloat(amount) : amount;
  
  if (value === null || value === undefined || isNaN(value)) {
    return '$0';
  }

  if (compact && Math.abs(value) >= 1000) {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      notation: 'compact',
      maximumFractionDigits: 1
    }).format(value);
  }

  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits,
    maximumFractionDigits
  }).format(value);
}

/**
 * Format a number as percentage
 */
export function formatPercent(
  value: number | string | null | undefined,
  options: {
    decimals?: number;
    locale?: string;
  } = {}
): string {
  const { decimals = 1, locale = 'en-US' } = options;
  
  const numValue = typeof value === 'string' ? parseFloat(value) : value;
  
  if (numValue === null || numValue === undefined || isNaN(numValue)) {
    return '0%';
  }

  return new Intl.NumberFormat(locale, {
    style: 'percent',
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals
  }).format(numValue / 100);
}

/**
 * Format a large number with abbreviation (K, M, B)
 */
export function formatCompactNumber(value: number | null | undefined): string {
  if (value === null || value === undefined) return '0';
  
  if (Math.abs(value) >= 1e9) {
    return (value / 1e9).toFixed(1) + 'B';
  }
  if (Math.abs(value) >= 1e6) {
    return (value / 1e6).toFixed(1) + 'M';
  }
  if (Math.abs(value) >= 1e3) {
    return (value / 1e3).toFixed(1) + 'K';
  }
  return value.toString();
}

// ============ PHONE ============

/**
 * Format a phone number
 */
export function formatPhone(phone: string | null | undefined): string {
  if (!phone) return '';
  
  // Remove all non-numeric characters
  const cleaned = phone.replace(/\D/g, '');
  
  // Format based on length
  if (cleaned.length === 10) {
    return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
  }
  if (cleaned.length === 11 && cleaned.startsWith('1')) {
    return `+1 (${cleaned.slice(1, 4)}) ${cleaned.slice(4, 7)}-${cleaned.slice(7)}`;
  }
  
  return phone;
}

// ============ ADDRESS ============

/**
 * Format an address
 */
export function formatAddress(
  address: {
    street?: string;
    street2?: string;
    city?: string;
    state?: string;
    zip?: string;
    country?: string;
  } | null | undefined,
  options: { singleLine?: boolean } = {}
): string {
  if (!address) return '';
  
  const { singleLine = false } = options;
  const parts: string[] = [];
  
  if (address.street) parts.push(address.street);
  if (address.street2) parts.push(address.street2);
  
  const cityStateZip = [
    address.city,
    address.state,
    address.zip
  ].filter(Boolean).join(', ').replace(/, (?=[0-9])/, ' ');
  
  if (cityStateZip) parts.push(cityStateZip);
  if (address.country && address.country !== 'USA' && address.country !== 'US') {
    parts.push(address.country);
  }
  
  return singleLine ? parts.join(', ') : parts.join('\n');
}

// ============ NAMES ============

/**
 * Get initials from a name
 */
export function getInitials(name: string | null | undefined, maxLength: number = 2): string {
  if (!name) return '';
  
  return name
    .split(' ')
    .map(part => part.charAt(0).toUpperCase())
    .slice(0, maxLength)
    .join('');
}

/**
 * Format a name (capitalize each word)
 */
export function formatName(name: string | null | undefined): string {
  if (!name) return '';
  
  return name
    .toLowerCase()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

// ============ DATES ============

/**
 * Format a date relative to now
 */
export function formatRelativeTime(date: Date | string | null | undefined): string {
  if (!date) return '';
  
  const d = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const weeks = Math.floor(days / 7);
  const months = Math.floor(days / 30);
  const years = Math.floor(days / 365);
  
  if (seconds < 60) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  if (weeks < 4) return `${weeks}w ago`;
  if (months < 12) return `${months}mo ago`;
  return `${years}y ago`;
}

/**
 * Format a duration in milliseconds
 */
export function formatDuration(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  
  if (days > 0) return `${days}d ${hours % 24}h`;
  if (hours > 0) return `${hours}h ${minutes % 60}m`;
  if (minutes > 0) return `${minutes}m ${seconds % 60}s`;
  return `${seconds}s`;
}

// ============ FILES ============

/**
 * Format file size
 */
export function formatFileSize(bytes: number | null | undefined): string {
  if (bytes === null || bytes === undefined) return '0 B';
  
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let unitIndex = 0;
  let size = bytes;
  
  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex++;
  }
  
  return `${size.toFixed(size < 10 ? 1 : 0)} ${units[unitIndex]}`;
}

// ============ STRINGS ============

/**
 * Truncate a string
 */
export function truncate(str: string | null | undefined, maxLength: number, suffix: string = '...'): string {
  if (!str) return '';
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength - suffix.length) + suffix;
}

/**
 * Convert string to slug
 */
export function slugify(str: string): string {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Capitalize first letter
 */
export function capitalize(str: string | null | undefined): string {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Convert snake_case to Title Case
 */
export function snakeToTitle(str: string | null | undefined): string {
  if (!str) return '';
  return str
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

/**
 * Pluralize a word based on count
 */
export function pluralize(count: number, singular: string, plural?: string): string {
  const pluralForm = plural || singular + 's';
  return count === 1 ? singular : pluralForm;
}

// ============ UNIT TYPE ============

/**
 * Format unit type
 */
export function formatUnitType(type: string | null | undefined): string {
  if (!type) return '';
  
  const typeMap: Record<string, string> = {
    'studio': 'Studio',
    '1br': '1 Bedroom',
    '2br': '2 Bedroom',
    '3br': '3 Bedroom',
    '4br': '4 Bedroom',
    '1br/1ba': '1 BR / 1 BA',
    '2br/2ba': '2 BR / 2 BA',
    '3br/2ba': '3 BR / 2 BA'
  };
  
  return typeMap[type.toLowerCase()] || snakeToTitle(type);
}

/**
 * Format square footage
 */
export function formatSqft(sqft: number | null | undefined): string {
  if (sqft === null || sqft === undefined) return '';
  return `${sqft.toLocaleString()} sq ft`;
}

export default {
  formatCurrency,
  formatPercent,
  formatCompactNumber,
  formatPhone,
  formatAddress,
  getInitials,
  formatName,
  formatRelativeTime,
  formatDuration,
  formatFileSize,
  truncate,
  slugify,
  capitalize,
  snakeToTitle,
  pluralize,
  formatUnitType,
  formatSqft
};
