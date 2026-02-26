// Command Palette / Global Search Component
// src/components/common/CommandPalette.tsx

import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Building,
  User,
  Home,
  FileText,
  Wrench,
  DollarSign,
  Settings,
  HelpCircle,
  ArrowRight,
  Command,
  Hash,
  Calendar,
  Plus,
  ChevronRight,
  Loader2,
  X
} from 'lucide-react';
import { useKeyboardShortcuts, useArrowNavigation } from '../../hooks/useKeyboardShortcuts';
import { globalSearchApi } from '../../api/searchApi';

export interface CommandItem {
  id: string;
  title: string;
  subtitle?: string;
  icon?: React.ElementType;
  category: string;
  keywords?: string[];
  action?: () => void;
  href?: string;
  shortcut?: string;
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  customCommands?: CommandItem[];
}

// Default navigation commands
const navigationCommands: CommandItem[] = [
  { id: 'nav-dashboard', title: 'Dashboard', icon: Home, category: 'Navigation', href: '/dashboard', keywords: ['home', 'overview'] },
  { id: 'nav-properties', title: 'Properties', icon: Building, category: 'Navigation', href: '/properties', keywords: ['buildings', 'real estate'] },
  { id: 'nav-tenants', title: 'Tenants', icon: User, category: 'Navigation', href: '/tenants', keywords: ['residents', 'renters'] },
  { id: 'nav-leases', title: 'Leases', icon: FileText, category: 'Navigation', href: '/leases', keywords: ['contracts', 'agreements'] },
  { id: 'nav-maintenance', title: 'Maintenance', icon: Wrench, category: 'Navigation', href: '/maintenance', keywords: ['repairs', 'work orders'] },
  { id: 'nav-payments', title: 'Payments', icon: DollarSign, category: 'Navigation', href: '/payments', keywords: ['rent', 'charges', 'money'] },
  { id: 'nav-reports', title: 'Reports', icon: FileText, category: 'Navigation', href: '/reports', keywords: ['analytics', 'data'] },
  { id: 'nav-settings', title: 'Settings', icon: Settings, category: 'Navigation', href: '/settings' }
];

// Quick action commands
const actionCommands: CommandItem[] = [
  { id: 'action-new-property', title: 'Add New Property', icon: Plus, category: 'Actions', href: '/properties/new', keywords: ['create property'] },
  { id: 'action-new-tenant', title: 'Add New Tenant', icon: Plus, category: 'Actions', href: '/tenants/new', keywords: ['create tenant'] },
  { id: 'action-new-lease', title: 'Create Lease', icon: Plus, category: 'Actions', href: '/leases/new', keywords: ['new lease'] },
  { id: 'action-new-work-order', title: 'Create Work Order', icon: Plus, category: 'Actions', href: '/maintenance/new', keywords: ['new maintenance'] },
  { id: 'action-record-payment', title: 'Record Payment', icon: Plus, category: 'Actions', href: '/payments/new', keywords: ['add payment'] }
];

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  customCommands = []
}) => {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [searchResults, setSearchResults] = useState<CommandItem[]>([]);

  // All static commands
  const allCommands = useMemo(() => [
    ...navigationCommands,
    ...actionCommands,
    ...customCommands
  ], [customCommands]);

  // Filter commands based on query
  const filteredCommands = useMemo(() => {
    if (!query.trim()) {
      return allCommands.slice(0, 10);
    }

    const lowerQuery = query.toLowerCase();
    const scored = allCommands.map(cmd => {
      let score = 0;
      
      // Title match
      if (cmd.title.toLowerCase().includes(lowerQuery)) {
        score += cmd.title.toLowerCase().startsWith(lowerQuery) ? 100 : 50;
      }
      
      // Subtitle match
      if (cmd.subtitle?.toLowerCase().includes(lowerQuery)) {
        score += 30;
      }
      
      // Keyword match
      if (cmd.keywords?.some(k => k.toLowerCase().includes(lowerQuery))) {
        score += 20;
      }
      
      // Category match
      if (cmd.category.toLowerCase().includes(lowerQuery)) {
        score += 10;
      }
      
      return { cmd, score };
    });

    return scored
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score)
      .map(({ cmd }) => cmd);
  }, [query, allCommands]);

  // Combined results (static + search)
  const displayResults = useMemo(() => {
    if (searchResults.length > 0) {
      return [...filteredCommands.slice(0, 5), ...searchResults];
    }
    return filteredCommands;
  }, [filteredCommands, searchResults]);

  // Group results by category
  const groupedResults = useMemo(() => {
    const groups: Record<string, CommandItem[]> = {};
    displayResults.forEach(item => {
      if (!groups[item.category]) {
        groups[item.category] = [];
      }
      groups[item.category].push(item);
    });
    return groups;
  }, [displayResults]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
      setQuery('');
      setSelectedIndex(0);
      setSearchResults([]);
    }
  }, [isOpen]);

  // Search API when query changes
  useEffect(() => {
    if (query.length < 2) {
      setSearchResults([]);
      return;
    }

    const searchTimer = setTimeout(async () => {
      try {
        setLoading(true);
        const results = await globalSearchApi.search(query);
        
        // Transform API results to CommandItems
        const items: CommandItem[] = results.items.map(item => ({
          id: `search-${item.type}-${item.id}`,
          title: item.title,
          subtitle: item.subtitle,
          icon: getIconForType(item.type),
          category: `Search Results - ${item.type}`,
          href: item.url
        }));
        
        setSearchResults(items.slice(0, 10));
      } catch (error) {
        console.error('Search failed:', error);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(searchTimer);
  }, [query]);

  // Handle item selection
  const handleSelect = useCallback((item: CommandItem) => {
    if (item.action) {
      item.action();
    } else if (item.href) {
      navigate(item.href);
    }
    onClose();
  }, [navigate, onClose]);

  // Keyboard navigation
  useArrowNavigation(
    displayResults,
    selectedIndex,
    setSelectedIndex,
    {
      wrap: true,
      onEnter: (index) => {
        if (displayResults[index]) {
          handleSelect(displayResults[index]);
        }
      }
    }
  );

  // Escape to close
  useKeyboardShortcuts([
    {
      key: 'Escape',
      handler: () => onClose()
    }
  ], { enabled: isOpen });

  // Scroll selected item into view
  useEffect(() => {
    if (listRef.current) {
      const selectedElement = listRef.current.querySelector(`[data-index="${selectedIndex}"]`);
      selectedElement?.scrollIntoView({ block: 'nearest' });
    }
  }, [selectedIndex]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative mx-auto mt-[15vh] max-w-2xl">
        <div className="bg-white rounded-xl shadow-2xl overflow-hidden">
          {/* Search Input */}
          <div className="flex items-center gap-3 px-4 py-3 border-b">
            <Search className="text-gray-400" size={20} />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSelectedIndex(0);
              }}
              placeholder="Search or type a command..."
              className="flex-1 text-lg outline-none placeholder-gray-400"
            />
            {loading && <Loader2 className="text-gray-400 animate-spin" size={20} />}
            <div className="flex items-center gap-1 text-xs text-gray-400">
              <kbd className="px-1.5 py-0.5 bg-gray-100 rounded">⌘</kbd>
              <kbd className="px-1.5 py-0.5 bg-gray-100 rounded">K</kbd>
            </div>
          </div>

          {/* Results */}
          <div ref={listRef} className="max-h-[400px] overflow-y-auto">
            {Object.keys(groupedResults).length === 0 ? (
              <div className="px-4 py-8 text-center text-gray-500">
                <Search className="mx-auto mb-2 text-gray-300" size={32} />
                <p>No results found for "{query}"</p>
              </div>
            ) : (
              Object.entries(groupedResults).map(([category, items]) => (
                <div key={category}>
                  <div className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase bg-gray-50">
                    {category}
                  </div>
                  {items.map((item, idx) => {
                    const globalIndex = displayResults.indexOf(item);
                    const isSelected = globalIndex === selectedIndex;
                    const Icon = item.icon || Hash;

                    return (
                      <button
                        key={item.id}
                        data-index={globalIndex}
                        onClick={() => handleSelect(item)}
                        onMouseEnter={() => setSelectedIndex(globalIndex)}
                        className={`
                          w-full flex items-center gap-3 px-4 py-3 text-left
                          ${isSelected ? 'bg-violet-50' : 'hover:bg-gray-50'}
                        `}
                      >
                        <div className={`p-2 rounded-lg ${isSelected ? 'bg-violet-100' : 'bg-gray-100'}`}>
                          <Icon size={18} className={isSelected ? 'text-violet-600' : 'text-gray-500'} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={`font-medium ${isSelected ? 'text-violet-900' : 'text-gray-900'}`}>
                            {item.title}
                          </p>
                          {item.subtitle && (
                            <p className="text-sm text-gray-500 truncate">{item.subtitle}</p>
                          )}
                        </div>
                        {item.shortcut && (
                          <div className="flex items-center gap-1">
                            {item.shortcut.split('+').map((key, i) => (
                              <kbd 
                                key={i}
                                className="px-1.5 py-0.5 text-xs bg-gray-100 rounded"
                              >
                                {key}
                              </kbd>
                            ))}
                          </div>
                        )}
                        <ChevronRight size={16} className="text-gray-300" />
                      </button>
                    );
                  })}
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          <div className="px-4 py-2 border-t bg-gray-50 flex items-center justify-between text-xs text-gray-500">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1">
                <kbd className="px-1 py-0.5 bg-gray-200 rounded">↑↓</kbd>
                Navigate
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1 py-0.5 bg-gray-200 rounded">↵</kbd>
                Select
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1 py-0.5 bg-gray-200 rounded">esc</kbd>
                Close
              </span>
            </div>
            <span>Type to search</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// Helper function to get icon based on result type
function getIconForType(type: string): React.ElementType {
  const iconMap: Record<string, React.ElementType> = {
    property: Building,
    tenant: User,
    unit: Home,
    lease: FileText,
    work_order: Wrench,
    payment: DollarSign,
    document: FileText
  };
  return iconMap[type] || Hash;
}

// Hook to manage command palette state
export function useCommandPalette() {
  const [isOpen, setIsOpen] = useState(false);

  useKeyboardShortcuts([
    {
      key: 'k',
      ctrl: true,
      handler: () => setIsOpen(prev => !prev)
    }
  ]);

  return {
    isOpen,
    open: () => setIsOpen(true),
    close: () => setIsOpen(false),
    toggle: () => setIsOpen(prev => !prev)
  };
}

export default CommandPalette;
