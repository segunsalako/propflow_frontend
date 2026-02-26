// Global Search Component
// src/features/search/GlobalSearch.tsx

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Search,
  X,
  Building,
  Users,
  FileText,
  DollarSign,
  Wrench,
  Home,
  Calendar,
  Settings,
  Clock,
  ArrowRight,
  Loader2,
  Command,
  Hash
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useDebounce } from '../../hooks/useDebounce';
import { searchApi } from '../../api/searchApi';

interface SearchResult {
  id: string;
  type: 'property' | 'tenant' | 'lease' | 'payment' | 'workorder' | 'unit' | 'document';
  title: string;
  subtitle?: string;
  url: string;
  metadata?: Record<string, any>;
}

interface RecentSearch {
  query: string;
  timestamp: number;
}

interface QuickAction {
  id: string;
  label: string;
  description: string;
  icon: React.ElementType;
  action: () => void;
  keywords: string[];
}

const typeIcons: Record<string, React.ElementType> = {
  property: Building,
  tenant: Users,
  lease: FileText,
  payment: DollarSign,
  workorder: Wrench,
  unit: Home,
  document: FileText
};

const typeColors: Record<string, string> = {
  property: 'bg-violet-100 text-violet-600',
  tenant: 'bg-blue-100 text-blue-600',
  lease: 'bg-emerald-100 text-emerald-600',
  payment: 'bg-green-100 text-green-600',
  workorder: 'bg-amber-100 text-amber-600',
  unit: 'bg-indigo-100 text-indigo-600',
  document: 'bg-gray-100 text-gray-600'
};

interface GlobalSearchProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GlobalSearch: React.FC<GlobalSearchProps> = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [recentSearches, setRecentSearches] = useState<RecentSearch[]>([]);
  const [activeFilter, setActiveFilter] = useState<string | null>(null);

  const debouncedQuery = useDebounce(query, 300);

  // Quick actions
  const quickActions: QuickAction[] = [
    {
      id: 'new-property',
      label: 'Add Property',
      description: 'Create a new property',
      icon: Building,
      action: () => navigate('/properties/new'),
      keywords: ['add', 'new', 'create', 'property']
    },
    {
      id: 'new-tenant',
      label: 'Add Tenant',
      description: 'Register a new tenant',
      icon: Users,
      action: () => navigate('/tenants/new'),
      keywords: ['add', 'new', 'create', 'tenant', 'resident']
    },
    {
      id: 'new-workorder',
      label: 'Create Work Order',
      description: 'Submit a maintenance request',
      icon: Wrench,
      action: () => navigate('/maintenance/new'),
      keywords: ['work', 'order', 'maintenance', 'repair', 'fix']
    },
    {
      id: 'new-lease',
      label: 'Create Lease',
      description: 'Draft a new lease agreement',
      icon: FileText,
      action: () => navigate('/leases/new'),
      keywords: ['lease', 'agreement', 'contract', 'new']
    },
    {
      id: 'settings',
      label: 'Settings',
      description: 'Open settings',
      icon: Settings,
      action: () => navigate('/settings'),
      keywords: ['settings', 'preferences', 'config', 'configure']
    }
  ];

  // Load recent searches
  useEffect(() => {
    const stored = localStorage.getItem('propflow_recent_searches');
    if (stored) {
      setRecentSearches(JSON.parse(stored));
    }
  }, []);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
      setQuery('');
      setResults([]);
      setSelectedIndex(0);
    }
  }, [isOpen]);

  // Search when query changes
  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setResults([]);
      return;
    }

    const performSearch = async () => {
      setLoading(true);
      try {
        const data = await searchApi.globalSearch(debouncedQuery, {
          type: activeFilter || undefined,
          limit: 10
        });
        setResults(data.results);
      } catch (error) {
        console.error('Search failed:', error);
      } finally {
        setLoading(false);
      }
    };

    performSearch();
  }, [debouncedQuery, activeFilter]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      const totalItems = getVisibleItems().length;

      switch (e.key) {
        case 'Escape':
          onClose();
          break;
        case 'ArrowDown':
          e.preventDefault();
          setSelectedIndex(prev => (prev + 1) % totalItems);
          break;
        case 'ArrowUp':
          e.preventDefault();
          setSelectedIndex(prev => (prev - 1 + totalItems) % totalItems);
          break;
        case 'Enter':
          e.preventDefault();
          handleSelect(selectedIndex);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, selectedIndex, results, query]);

  const getVisibleItems = useCallback(() => {
    if (query.trim()) {
      // Filter quick actions by query
      const matchingActions = quickActions.filter(action =>
        action.keywords.some(kw => kw.includes(query.toLowerCase())) ||
        action.label.toLowerCase().includes(query.toLowerCase())
      );
      return [...matchingActions, ...results];
    }
    return [...quickActions.slice(0, 3), ...recentSearches.slice(0, 5).map(r => r.query)];
  }, [query, results, quickActions, recentSearches]);

  const handleSelect = (index: number) => {
    const items = getVisibleItems();
    const item = items[index];

    if (!item) return;

    // Quick action
    if (typeof item === 'object' && 'action' in item) {
      (item as QuickAction).action();
      onClose();
      return;
    }

    // Recent search (string)
    if (typeof item === 'string') {
      setQuery(item);
      return;
    }

    // Search result
    if ('url' in item) {
      saveRecentSearch(query);
      navigate(item.url);
      onClose();
    }
  };

  const saveRecentSearch = (searchQuery: string) => {
    if (!searchQuery.trim()) return;

    const updated = [
      { query: searchQuery, timestamp: Date.now() },
      ...recentSearches.filter(r => r.query !== searchQuery)
    ].slice(0, 10);

    setRecentSearches(updated);
    localStorage.setItem('propflow_recent_searches', JSON.stringify(updated));
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    localStorage.removeItem('propflow_recent_searches');
  };

  const filters = ['property', 'tenant', 'lease', 'payment', 'workorder'];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-24">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Search Modal */}
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden">
        {/* Search Input */}
        <div className="flex items-center gap-3 p-4 border-b">
          <Search className="text-gray-400" size={24} />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search properties, tenants, leases..."
            className="flex-1 text-lg outline-none placeholder:text-gray-400"
          />
          {loading && <Loader2 className="animate-spin text-violet-600" size={20} />}
          <div className="flex items-center gap-1 text-xs text-gray-400">
            <kbd className="px-2 py-1 bg-gray-100 rounded">esc</kbd>
            <span>to close</span>
          </div>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 px-4 py-2 border-b overflow-x-auto">
          <button
            onClick={() => setActiveFilter(null)}
            className={`px-3 py-1 rounded-full text-sm font-medium ${
              activeFilter === null
                ? 'bg-violet-100 text-violet-700'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            All
          </button>
          {filters.map(filter => (
            <button
              key={filter}
              onClick={() => setActiveFilter(activeFilter === filter ? null : filter)}
              className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${
                activeFilter === filter
                  ? 'bg-violet-100 text-violet-700'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {filter === 'workorder' ? 'Work Orders' : filter + 's'}
            </button>
          ))}
        </div>

        {/* Results */}
        <div className="max-h-[400px] overflow-y-auto">
          {/* No query - show quick actions and recent */}
          {!query.trim() && (
            <>
              {/* Quick Actions */}
              <div className="p-2">
                <p className="px-3 py-2 text-xs font-semibold text-gray-400 uppercase">
                  Quick Actions
                </p>
                {quickActions.slice(0, 3).map((action, index) => {
                  const Icon = action.icon;
                  return (
                    <button
                      key={action.id}
                      onClick={() => {
                        action.action();
                        onClose();
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition ${
                        selectedIndex === index ? 'bg-violet-50' : 'hover:bg-gray-50'
                      }`}
                    >
                      <div className="p-2 bg-violet-100 rounded-lg">
                        <Icon className="text-violet-600" size={18} />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{action.label}</p>
                        <p className="text-sm text-gray-500">{action.description}</p>
                      </div>
                      <ArrowRight className="text-gray-300" size={18} />
                    </button>
                  );
                })}
              </div>

              {/* Recent Searches */}
              {recentSearches.length > 0 && (
                <div className="p-2 border-t">
                  <div className="flex items-center justify-between px-3 py-2">
                    <p className="text-xs font-semibold text-gray-400 uppercase">
                      Recent Searches
                    </p>
                    <button
                      onClick={clearRecentSearches}
                      className="text-xs text-gray-400 hover:text-gray-600"
                    >
                      Clear
                    </button>
                  </div>
                  {recentSearches.slice(0, 5).map((recent, index) => (
                    <button
                      key={recent.timestamp}
                      onClick={() => setQuery(recent.query)}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition ${
                        selectedIndex === 3 + index ? 'bg-violet-50' : 'hover:bg-gray-50'
                      }`}
                    >
                      <Clock className="text-gray-400" size={16} />
                      <span className="text-gray-700">{recent.query}</span>
                    </button>
                  ))}
                </div>
              )}
            </>
          )}

          {/* Search Results */}
          {query.trim() && (
            <div className="p-2">
              {/* Matching Quick Actions */}
              {quickActions
                .filter(action =>
                  action.keywords.some(kw => kw.includes(query.toLowerCase())) ||
                  action.label.toLowerCase().includes(query.toLowerCase())
                )
                .map((action, index) => {
                  const Icon = action.icon;
                  return (
                    <button
                      key={action.id}
                      onClick={() => {
                        action.action();
                        onClose();
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition ${
                        selectedIndex === index ? 'bg-violet-50' : 'hover:bg-gray-50'
                      }`}
                    >
                      <div className="p-2 bg-violet-100 rounded-lg">
                        <Icon className="text-violet-600" size={18} />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{action.label}</p>
                        <p className="text-sm text-gray-500">{action.description}</p>
                      </div>
                      <span className="text-xs text-gray-400">Action</span>
                    </button>
                  );
                })}

              {/* Search Results */}
              {results.length > 0 && (
                <>
                  <p className="px-3 py-2 text-xs font-semibold text-gray-400 uppercase mt-2">
                    Results
                  </p>
                  {results.map((result, index) => {
                    const Icon = typeIcons[result.type] || Hash;
                    const colorClass = typeColors[result.type] || typeColors.document;
                    const actualIndex = quickActions.filter(action =>
                      action.keywords.some(kw => kw.includes(query.toLowerCase())) ||
                      action.label.toLowerCase().includes(query.toLowerCase())
                    ).length + index;

                    return (
                      <button
                        key={result.id}
                        onClick={() => {
                          saveRecentSearch(query);
                          navigate(result.url);
                          onClose();
                        }}
                        className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition ${
                          selectedIndex === actualIndex ? 'bg-violet-50' : 'hover:bg-gray-50'
                        }`}
                      >
                        <div className={`p-2 rounded-lg ${colorClass}`}>
                          <Icon size={18} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-gray-900 truncate">{result.title}</p>
                          {result.subtitle && (
                            <p className="text-sm text-gray-500 truncate">{result.subtitle}</p>
                          )}
                        </div>
                        <span className="text-xs text-gray-400 capitalize">{result.type}</span>
                      </button>
                    );
                  })}
                </>
              )}

              {/* No Results */}
              {!loading && results.length === 0 && (
                <div className="py-8 text-center">
                  <Search className="mx-auto text-gray-300 mb-2" size={32} />
                  <p className="text-gray-500">No results found for "{query}"</p>
                  <p className="text-sm text-gray-400 mt-1">
                    Try a different search term or filter
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-4 py-2 border-t bg-gray-50 text-xs text-gray-400">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-white border rounded shadow-sm">↑</kbd>
              <kbd className="px-1.5 py-0.5 bg-white border rounded shadow-sm">↓</kbd>
              <span>to navigate</span>
            </div>
            <div className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-white border rounded shadow-sm">↵</kbd>
              <span>to select</span>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Command size={14} />
            <span>K to search</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GlobalSearch;
