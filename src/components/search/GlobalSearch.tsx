// Global Search Component
// src/components/search/GlobalSearch.tsx

import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { debounce } from '../../lib/utils';
import { apiClient } from '../../api/client';

interface SearchResult {
  id: string;
  type: 'property' | 'unit' | 'tenant' | 'lease' | 'lead' | 'work_order';
  title: string;
  subtitle?: string;
  url: string;
}

export function GlobalSearch() {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Keyboard shortcut to open search (Cmd/Ctrl + K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen(true);
      }
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Focus input when opened
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  // Close on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  // Search function
  const search = useCallback(
    debounce(async (searchQuery: string) => {
      if (!searchQuery.trim()) {
        setResults([]);
        return;
      }

      setLoading(true);
      try {
        const response = await apiClient.get('/search', { params: { q: searchQuery } });
        setResults(response.data);
      } catch (error) {
        console.error('Search failed:', error);
        // Mock results for demo
        setResults([
          { id: '1', type: 'property', title: 'Sunset Apartments', subtitle: '456 Sunset Blvd, San Francisco', url: '/properties/1' },
          { id: '2', type: 'tenant', title: 'John Smith', subtitle: 'Unit 101 • $0.00 balance', url: '/tenants/1' },
          { id: '3', type: 'unit', title: 'Unit 203', subtitle: 'Parkview Residences • 2BR/2BA', url: '/units/2' },
          { id: '4', type: 'lead', title: 'Sarah Johnson', subtitle: 'New lead • Interested in 2BR', url: '/leads/1' },
        ].filter(r => 
          r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          r.subtitle?.toLowerCase().includes(searchQuery.toLowerCase())
        ));
      } finally {
        setLoading(false);
      }
    }, 300),
    []
  );

  // Handle input change
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);
    setSelectedIndex(0);
    search(value);
  };

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => Math.min(prev + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === 'Enter' && results[selectedIndex]) {
      navigate(results[selectedIndex].url);
      setIsOpen(false);
      setQuery('');
    }
  };

  // Handle result click
  const handleResultClick = (result: SearchResult) => {
    navigate(result.url);
    setIsOpen(false);
    setQuery('');
  };

  const typeIcons: Record<string, string> = {
    property: '🏢',
    unit: '🚪',
    tenant: '👤',
    lease: '📄',
    lead: '🎯',
    work_order: '🔧',
  };

  const typeLabels: Record<string, string> = {
    property: 'Property',
    unit: 'Unit',
    tenant: 'Tenant',
    lease: 'Lease',
    lead: 'Lead',
    work_order: 'Work Order',
  };

  return (
    <>
      {/* Search Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-2 px-3 py-1.5 text-sm text-gray-500 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <span className="hidden sm:inline">Search...</span>
        <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-xs bg-white rounded border border-gray-300 text-gray-400">
          ⌘K
        </kbd>
      </button>

      {/* Search Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          {/* Backdrop */}
          <div className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm" />

          {/* Modal */}
          <div className="relative min-h-screen flex items-start justify-center pt-[15vh] px-4">
            <div
              ref={containerRef}
              className="relative bg-white rounded-xl shadow-2xl w-full max-w-xl overflow-hidden animate-scale-in"
            >
              {/* Search Input */}
              <div className="flex items-center gap-3 px-4 border-b">
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={handleChange}
                  onKeyDown={handleKeyDown}
                  placeholder="Search properties, tenants, units..."
                  className="w-full py-4 text-lg outline-none placeholder-gray-400"
                />
                {query && (
                  <button
                    onClick={() => { setQuery(''); setResults([]); }}
                    className="p-1 text-gray-400 hover:text-gray-600"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>

              {/* Results */}
              <div className="max-h-96 overflow-y-auto">
                {loading && (
                  <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600" />
                  </div>
                )}

                {!loading && results.length > 0 && (
                  <ul className="py-2">
                    {results.map((result, index) => (
                      <li key={`${result.type}-${result.id}`}>
                        <button
                          onClick={() => handleResultClick(result)}
                          onMouseEnter={() => setSelectedIndex(index)}
                          className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors ${
                            index === selectedIndex ? 'bg-blue-50' : 'hover:bg-gray-50'
                          }`}
                        >
                          <span className="text-xl">{typeIcons[result.type]}</span>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-gray-900 truncate">{result.title}</p>
                            <p className="text-sm text-gray-500 truncate">{result.subtitle}</p>
                          </div>
                          <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded">
                            {typeLabels[result.type]}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}

                {!loading && query && results.length === 0 && (
                  <div className="py-12 text-center">
                    <svg className="w-12 h-12 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <p className="text-gray-500">No results found for "{query}"</p>
                  </div>
                )}

                {!loading && !query && (
                  <div className="py-8 px-4">
                    <p className="text-sm text-gray-500 mb-4">Quick Links</p>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { label: 'Add Property', url: '/properties?action=add', icon: '🏢' },
                        { label: 'Add Tenant', url: '/tenants?action=add', icon: '👤' },
                        { label: 'New Work Order', url: '/maintenance?action=add', icon: '🔧' },
                        { label: 'Record Payment', url: '/payments?action=add', icon: '💳' },
                      ].map((link) => (
                        <button
                          key={link.url}
                          onClick={() => { navigate(link.url); setIsOpen(false); }}
                          className="flex items-center gap-2 p-3 text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                        >
                          <span>{link.icon}</span>
                          {link.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between px-4 py-3 border-t bg-gray-50 text-xs text-gray-500">
                <div className="flex items-center gap-4">
                  <span className="flex items-center gap-1">
                    <kbd className="px-1.5 py-0.5 bg-white rounded border">↑</kbd>
                    <kbd className="px-1.5 py-0.5 bg-white rounded border">↓</kbd>
                    to navigate
                  </span>
                  <span className="flex items-center gap-1">
                    <kbd className="px-1.5 py-0.5 bg-white rounded border">↵</kbd>
                    to select
                  </span>
                </div>
                <span className="flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 bg-white rounded border">esc</kbd>
                  to close
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default GlobalSearch;
