// Utility Functions
// src/lib/utils.ts

import { type ClassValue, clsx } from 'clsx';

// Simple cn implementation without tailwind-merge for now
export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs);
}

// Format currency
export function formatCurrency(amount: number | string | null | undefined): string {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  if (num === null || num === undefined || isNaN(num)) return '$0.00';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(num);
}

// Format date
export function formatDate(date: string | Date | null | undefined): string {
  if (!date) return '-';
  const d = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(d);
}

// Format date with time
export function formatDateTime(date: string | Date | null | undefined): string {
  if (!date) return '-';
  const d = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(d);
}

// Format relative time
export function formatRelativeTime(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 7) return formatDate(d);
  if (days > 0) return `${days}d ago`;
  if (hours > 0) return `${hours}h ago`;
  if (minutes > 0) return `${minutes}m ago`;
  return 'Just now';
}

// Format phone number
export function formatPhone(phone: string | null | undefined): string {
  if (!phone) return '-';
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 10) {
    return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
  }
  return phone;
}

// Format percentage
export function formatPercent(value: number | null | undefined, decimals = 1): string {
  if (value === null || value === undefined) return '0%';
  return `${value.toFixed(decimals)}%`;
}

// Truncate text
export function truncate(text: string, length: number): string {
  if (text.length <= length) return text;
  return text.slice(0, length) + '...';
}

// Get initials from name
export function getInitials(firstName: string, lastName: string): string {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

// Debounce function
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

// Status color mapping
export function getStatusColor(status: string): 'success' | 'warning' | 'danger' | 'info' | 'gray' {
  const statusMap: Record<string, 'success' | 'warning' | 'danger' | 'info' | 'gray'> = {
    // Unit status
    occupied: 'success',
    vacant: 'info',
    notice: 'warning',
    maintenance: 'gray',
    
    // Lease status
    active: 'success',
    expiring: 'warning',
    expired: 'danger',
    terminated: 'danger',
    draft: 'gray',
    pending_signature: 'info',
    
    // Work order status
    open: 'info',
    assigned: 'info',
    in_progress: 'warning',
    completed: 'success',
    cancelled: 'gray',
    
    // Lead stage
    new: 'info',
    contacted: 'info',
    qualified: 'success',
    tour_scheduled: 'warning',
    toured: 'success',
    applied: 'success',
    approved: 'success',
    leased: 'success',
    lost: 'danger',
    
    // Payment status
    pending: 'warning',
    processing: 'info',
    failed: 'danger',
    refunded: 'gray',
    
    // Priority
    low: 'gray',
    normal: 'info',
    high: 'warning',
    urgent: 'danger',
    emergency: 'danger',
  };
  
  return statusMap[status.toLowerCase()] || 'gray';
}

// Format status label
export function formatStatus(status: string): string {
  return status
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}
