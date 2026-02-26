// Clipboard Hook
// src/hooks/useClipboard.ts

import { useState, useCallback, useEffect } from 'react';

interface UseClipboardOptions {
  timeout?: number;
  onSuccess?: (text: string) => void;
  onError?: (error: Error) => void;
}

interface UseClipboardReturn {
  copy: (text: string) => Promise<boolean>;
  paste: () => Promise<string | null>;
  copied: boolean;
  error: Error | null;
  isSupported: boolean;
  reset: () => void;
}

/**
 * Hook for clipboard operations with feedback state
 */
export function useClipboard(options: UseClipboardOptions = {}): UseClipboardReturn {
  const { timeout = 2000, onSuccess, onError } = options;
  
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  
  const isSupported = typeof navigator !== 'undefined' && 'clipboard' in navigator;

  // Reset copied state after timeout
  useEffect(() => {
    if (copied && timeout > 0) {
      const timer = setTimeout(() => setCopied(false), timeout);
      return () => clearTimeout(timer);
    }
  }, [copied, timeout]);

  const copy = useCallback(async (text: string): Promise<boolean> => {
    if (!isSupported) {
      const err = new Error('Clipboard API not supported');
      setError(err);
      onError?.(err);
      return false;
    }

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setError(null);
      onSuccess?.(text);
      return true;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to copy');
      setError(error);
      setCopied(false);
      onError?.(error);
      return false;
    }
  }, [isSupported, onSuccess, onError]);

  const paste = useCallback(async (): Promise<string | null> => {
    if (!isSupported) {
      const err = new Error('Clipboard API not supported');
      setError(err);
      onError?.(err);
      return null;
    }

    try {
      const text = await navigator.clipboard.readText();
      setError(null);
      return text;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to paste');
      setError(error);
      onError?.(error);
      return null;
    }
  }, [isSupported, onError]);

  const reset = useCallback(() => {
    setCopied(false);
    setError(null);
  }, []);

  return {
    copy,
    paste,
    copied,
    error,
    isSupported,
    reset
  };
}

/**
 * Copy to clipboard with fallback for older browsers
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  // Modern API
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to fallback
    }
  }

  // Fallback using execCommand
  try {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-9999px';
    textArea.style.top = '-9999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();

    const success = document.execCommand('copy');
    document.body.removeChild(textArea);
    return success;
  } catch {
    return false;
  }
}

/**
 * Hook for copying with automatic formatting
 */
export function useCopyFormatted() {
  const { copy, copied, error } = useClipboard();

  const copyAsText = useCallback(async (text: string) => {
    return copy(text);
  }, [copy]);

  const copyAsJSON = useCallback(async (data: any, pretty = true) => {
    const text = pretty ? JSON.stringify(data, null, 2) : JSON.stringify(data);
    return copy(text);
  }, [copy]);

  const copyAsCSV = useCallback(async (data: any[], headers?: string[]) => {
    if (data.length === 0) return false;
    
    const keys = headers || Object.keys(data[0]);
    const csvRows = [
      keys.join(','),
      ...data.map(row => keys.map(key => {
        const value = row[key];
        if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
          return `"${value.replace(/"/g, '""')}"`;
        }
        return value ?? '';
      }).join(','))
    ];
    
    return copy(csvRows.join('\n'));
  }, [copy]);

  const copyAsMarkdownTable = useCallback(async (data: any[], headers?: string[]) => {
    if (data.length === 0) return false;
    
    const keys = headers || Object.keys(data[0]);
    const header = `| ${keys.join(' | ')} |`;
    const separator = `| ${keys.map(() => '---').join(' | ')} |`;
    const rows = data.map(row => `| ${keys.map(key => row[key] ?? '').join(' | ')} |`);
    
    return copy([header, separator, ...rows].join('\n'));
  }, [copy]);

  return {
    copyAsText,
    copyAsJSON,
    copyAsCSV,
    copyAsMarkdownTable,
    copied,
    error
  };
}

/**
 * Hook for monitoring clipboard changes (requires permission)
 */
export function useClipboardMonitor(
  onClipboardChange?: (text: string) => void
): { currentText: string | null; isMonitoring: boolean } {
  const [currentText, setCurrentText] = useState<string | null>(null);
  const [isMonitoring, setIsMonitoring] = useState(false);

  useEffect(() => {
    if (!onClipboardChange) return;

    let lastText = '';

    const checkClipboard = async () => {
      try {
        const text = await navigator.clipboard.readText();
        if (text !== lastText) {
          lastText = text;
          setCurrentText(text);
          onClipboardChange(text);
        }
      } catch {
        // Permission denied or other error
      }
    };

    // Check initially
    checkClipboard();
    setIsMonitoring(true);

    // Set up interval to check clipboard
    const interval = setInterval(checkClipboard, 1000);

    return () => {
      clearInterval(interval);
      setIsMonitoring(false);
    };
  }, [onClipboardChange]);

  return { currentText, isMonitoring };
}

export default useClipboard;
