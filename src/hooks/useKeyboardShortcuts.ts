// Keyboard Shortcuts Hook
// src/hooks/useKeyboardShortcuts.ts

import { useEffect, useCallback, useMemo } from 'react';

export interface KeyboardShortcut {
  key: string;
  ctrl?: boolean;
  shift?: boolean;
  alt?: boolean;
  meta?: boolean;
  handler: (event: KeyboardEvent) => void;
  description?: string;
  when?: () => boolean;
}

interface UseKeyboardShortcutsOptions {
  enabled?: boolean;
  preventDefault?: boolean;
  stopPropagation?: boolean;
}

/**
 * Hook for handling keyboard shortcuts
 */
export function useKeyboardShortcuts(
  shortcuts: KeyboardShortcut[],
  options: UseKeyboardShortcutsOptions = {}
) {
  const {
    enabled = true,
    preventDefault = true,
    stopPropagation = false
  } = options;

  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (!enabled) return;

    // Don't trigger shortcuts when typing in inputs/textareas
    const target = event.target as HTMLElement;
    if (
      target.tagName === 'INPUT' ||
      target.tagName === 'TEXTAREA' ||
      target.isContentEditable
    ) {
      // Allow Escape key even in inputs
      if (event.key !== 'Escape') {
        return;
      }
    }

    for (const shortcut of shortcuts) {
      const keyMatch = event.key.toLowerCase() === shortcut.key.toLowerCase();
      const ctrlMatch = shortcut.ctrl ? event.ctrlKey || event.metaKey : !event.ctrlKey && !event.metaKey;
      const shiftMatch = shortcut.shift ? event.shiftKey : !event.shiftKey;
      const altMatch = shortcut.alt ? event.altKey : !event.altKey;
      const metaMatch = shortcut.meta ? event.metaKey : true; // Meta is optional

      if (keyMatch && ctrlMatch && shiftMatch && altMatch && metaMatch) {
        // Check conditional
        if (shortcut.when && !shortcut.when()) {
          continue;
        }

        if (preventDefault) {
          event.preventDefault();
        }
        if (stopPropagation) {
          event.stopPropagation();
        }

        shortcut.handler(event);
        return;
      }
    }
  }, [shortcuts, enabled, preventDefault, stopPropagation]);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
}

/**
 * Hook for a single keyboard shortcut
 */
export function useKeyboardShortcut(
  key: string,
  handler: (event: KeyboardEvent) => void,
  modifiers: { ctrl?: boolean; shift?: boolean; alt?: boolean } = {},
  options: UseKeyboardShortcutsOptions = {}
) {
  const shortcuts = useMemo(() => [{
    key,
    ...modifiers,
    handler
  }], [key, modifiers.ctrl, modifiers.shift, modifiers.alt, handler]);

  useKeyboardShortcuts(shortcuts, options);
}

/**
 * Common application shortcuts
 */
export const commonShortcuts = {
  // Navigation
  goToDashboard: { key: 'h', ctrl: true, description: 'Go to Dashboard' },
  goToProperties: { key: 'p', ctrl: true, description: 'Go to Properties' },
  goToTenants: { key: 't', ctrl: true, description: 'Go to Tenants' },
  goToMaintenance: { key: 'm', ctrl: true, description: 'Go to Maintenance' },
  
  // Actions
  search: { key: 'k', ctrl: true, description: 'Open Search' },
  newItem: { key: 'n', ctrl: true, description: 'Create New' },
  save: { key: 's', ctrl: true, description: 'Save' },
  refresh: { key: 'r', ctrl: true, description: 'Refresh' },
  
  // UI
  closeModal: { key: 'Escape', description: 'Close Modal' },
  toggleSidebar: { key: 'b', ctrl: true, description: 'Toggle Sidebar' },
  help: { key: '?', shift: true, description: 'Show Keyboard Shortcuts' }
};

/**
 * Format shortcut for display
 */
export function formatShortcut(shortcut: Partial<KeyboardShortcut>): string {
  const parts: string[] = [];
  
  if (shortcut.ctrl) parts.push('⌘/Ctrl');
  if (shortcut.shift) parts.push('⇧');
  if (shortcut.alt) parts.push('⌥/Alt');
  if (shortcut.key) {
    const key = shortcut.key.length === 1 
      ? shortcut.key.toUpperCase() 
      : shortcut.key;
    parts.push(key);
  }
  
  return parts.join(' + ');
}

/**
 * Hook for arrow key navigation
 */
export function useArrowNavigation(
  items: any[],
  selectedIndex: number,
  onSelect: (index: number) => void,
  options: {
    wrap?: boolean;
    horizontal?: boolean;
    onEnter?: (index: number) => void;
    enabled?: boolean;
  } = {}
) {
  const { wrap = false, horizontal = false, onEnter, enabled = true } = options;

  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (!enabled || items.length === 0) return;

    const upKey = horizontal ? 'ArrowLeft' : 'ArrowUp';
    const downKey = horizontal ? 'ArrowRight' : 'ArrowDown';

    if (event.key === upKey) {
      event.preventDefault();
      const newIndex = selectedIndex > 0 
        ? selectedIndex - 1 
        : wrap ? items.length - 1 : 0;
      onSelect(newIndex);
    } else if (event.key === downKey) {
      event.preventDefault();
      const newIndex = selectedIndex < items.length - 1 
        ? selectedIndex + 1 
        : wrap ? 0 : items.length - 1;
      onSelect(newIndex);
    } else if (event.key === 'Enter' && onEnter) {
      event.preventDefault();
      onEnter(selectedIndex);
    } else if (event.key === 'Home') {
      event.preventDefault();
      onSelect(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      onSelect(items.length - 1);
    }
  }, [items, selectedIndex, onSelect, wrap, horizontal, onEnter, enabled]);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
}

/**
 * Hook for typeahead/filter on keypress
 */
export function useTypeahead(
  items: string[],
  onMatch: (index: number) => void,
  options: { timeout?: number; enabled?: boolean } = {}
) {
  const { timeout = 1000, enabled = true } = options;

  useEffect(() => {
    if (!enabled) return;

    let buffer = '';
    let timeoutId: NodeJS.Timeout;

    const handleKeyDown = (event: KeyboardEvent) => {
      // Ignore if typing in input
      const target = event.target as HTMLElement;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable
      ) {
        return;
      }

      // Only handle printable characters
      if (event.key.length !== 1) return;
      if (event.ctrlKey || event.altKey || event.metaKey) return;

      buffer += event.key.toLowerCase();

      // Clear timeout
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        buffer = '';
      }, timeout);

      // Find matching item
      const index = items.findIndex(item => 
        item.toLowerCase().startsWith(buffer)
      );

      if (index !== -1) {
        onMatch(index);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      clearTimeout(timeoutId);
    };
  }, [items, onMatch, timeout, enabled]);
}

export default useKeyboardShortcuts;
