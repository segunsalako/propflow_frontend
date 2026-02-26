// Audit Log Viewer Component
// src/features/settings/AuditLog.tsx

import React, { useState, useEffect, useCallback } from 'react';
import {
  Clock,
  User,
  Filter,
  Search,
  Download,
  ChevronDown,
  ChevronRight,
  FileText,
  Building,
  DollarSign,
  Wrench,
  Settings,
  Shield,
  Users,
  Key,
  Loader2,
  Calendar,
  AlertCircle,
  Eye
} from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { auditApi, AuditLogEntry } from '../../api/auditApi';
import { useToast } from '../../hooks/useToast';
import { Badge } from '../../components/common';
import { Avatar } from '../../components/common/Avatar';
import { DateRangePicker } from '../../components/common/DateRangePicker';
import { useInfiniteScroll } from '../../hooks/useIntersectionObserver';

const actionIcons: Record<string, React.ElementType> = {
  create: FileText,
  update: Settings,
  delete: AlertCircle,
  login: Key,
  logout: Key,
  property: Building,
  payment: DollarSign,
  maintenance: Wrench,
  user: User,
  tenant: Users,
  lease: FileText,
  security: Shield
};

const actionColors: Record<string, string> = {
  create: 'bg-emerald-100 text-emerald-700',
  update: 'bg-blue-100 text-blue-700',
  delete: 'bg-red-100 text-red-700',
  login: 'bg-violet-100 text-violet-700',
  logout: 'bg-gray-100 text-gray-700',
  view: 'bg-amber-100 text-amber-700',
  export: 'bg-cyan-100 text-cyan-700',
  import: 'bg-indigo-100 text-indigo-700'
};

export const AuditLog: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [entries, setEntries] = useState<AuditLogEntry[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [expandedEntries, setExpandedEntries] = useState<Set<string>>(new Set());
  
  // Filters
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    search: '',
    action: '',
    entity_type: '',
    user_id: '',
    date_range: null as { start: Date; end: Date } | null
  });

  const loadEntries = useCallback(async (reset = false) => {
    try {
      if (reset) {
        setLoading(true);
        setEntries([]);
      } else {
        setLoadingMore(true);
      }

      const params = {
        search: filters.search || undefined,
        action: filters.action || undefined,
        entity_type: filters.entity_type || undefined,
        user_id: filters.user_id || undefined,
        from_date: filters.date_range?.start.toISOString(),
        to_date: filters.date_range?.end.toISOString(),
        offset: reset ? 0 : entries.length,
        limit: 50
      };

      const data = await auditApi.getAuditLogs(params);
      
      if (reset) {
        setEntries(data.entries);
      } else {
        setEntries(prev => [...prev, ...data.entries]);
      }
      
      setHasMore(data.entries.length === 50);
    } catch (error) {
      showToast('Failed to load audit logs', 'error');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [filters, entries.length, showToast]);

  useEffect(() => {
    loadEntries(true);
  }, [filters]);

  // Infinite scroll
  const { ref: loadMoreRef } = useInfiniteScroll(() => loadEntries(), {
    hasMore,
    isLoading: loadingMore,
    threshold: 0.5
  });

  const toggleExpanded = (id: string) => {
    setExpandedEntries(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleExport = async () => {
    try {
      const blob = await auditApi.exportAuditLogs({
        from_date: filters.date_range?.start.toISOString(),
        to_date: filters.date_range?.end.toISOString()
      });
      
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `audit-log-${format(new Date(), 'yyyy-MM-dd')}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      
      showToast('Audit log exported', 'success');
    } catch (error) {
      showToast('Failed to export audit log', 'error');
    }
  };

  const getActionIcon = (entry: AuditLogEntry) => {
    return actionIcons[entry.entity_type] || actionIcons[entry.action] || FileText;
  };

  const getActionColor = (action: string) => {
    return actionColors[action] || 'bg-gray-100 text-gray-700';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Audit Log</h2>
          <p className="text-gray-500 mt-1">Track all activities and changes in your account</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`px-4 py-2 border rounded-lg flex items-center gap-2 ${
              showFilters ? 'bg-violet-50 border-violet-300 text-violet-700' : 'border-gray-300 hover:bg-gray-50'
            }`}
          >
            <Filter size={18} />
            Filters
          </button>
          <button
            onClick={handleExport}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2"
          >
            <Download size={18} />
            Export
          </button>
        </div>
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="grid grid-cols-4 gap-4">
            {/* Search */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input
                  type="text"
                  value={filters.search}
                  onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                  placeholder="Search activities..."
                  className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                />
              </div>
            </div>

            {/* Action Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Action</label>
              <select
                value={filters.action}
                onChange={(e) => setFilters(prev => ({ ...prev, action: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              >
                <option value="">All Actions</option>
                <option value="create">Create</option>
                <option value="update">Update</option>
                <option value="delete">Delete</option>
                <option value="login">Login</option>
                <option value="logout">Logout</option>
                <option value="view">View</option>
                <option value="export">Export</option>
              </select>
            </div>

            {/* Entity Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <select
                value={filters.entity_type}
                onChange={(e) => setFilters(prev => ({ ...prev, entity_type: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              >
                <option value="">All Categories</option>
                <option value="property">Property</option>
                <option value="tenant">Tenant</option>
                <option value="lease">Lease</option>
                <option value="payment">Payment</option>
                <option value="maintenance">Maintenance</option>
                <option value="user">User</option>
                <option value="security">Security</option>
              </select>
            </div>

            {/* Date Range */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date Range</label>
              <DateRangePicker
                value={filters.date_range}
                onChange={(range) => setFilters(prev => ({ ...prev, date_range: range }))}
                placeholder="Select date range"
              />
            </div>
          </div>

          {/* Clear Filters */}
          <div className="mt-4 flex justify-end">
            <button
              onClick={() => setFilters({
                search: '',
                action: '',
                entity_type: '',
                user_id: '',
                date_range: null
              })}
              className="text-sm text-violet-600 hover:text-violet-700"
            >
              Clear all filters
            </button>
          </div>
        </div>
      )}

      {/* Log Entries */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="animate-spin text-violet-600" size={32} />
          </div>
        ) : entries.length === 0 ? (
          <div className="text-center py-12">
            <Clock className="mx-auto text-gray-300 mb-4" size={48} />
            <p className="text-gray-500">No audit log entries found</p>
          </div>
        ) : (
          <div className="divide-y">
            {entries.map(entry => {
              const Icon = getActionIcon(entry);
              const isExpanded = expandedEntries.has(entry.id);
              const hasDetails = entry.changes && Object.keys(entry.changes).length > 0;

              return (
                <div key={entry.id} className="hover:bg-gray-50">
                  <div 
                    className={`px-6 py-4 flex items-center gap-4 ${hasDetails ? 'cursor-pointer' : ''}`}
                    onClick={() => hasDetails && toggleExpanded(entry.id)}
                  >
                    {/* Expand Icon */}
                    <div className="w-5">
                      {hasDetails && (
                        isExpanded 
                          ? <ChevronDown size={16} className="text-gray-400" />
                          : <ChevronRight size={16} className="text-gray-400" />
                      )}
                    </div>

                    {/* Icon */}
                    <div className={`p-2 rounded-lg ${getActionColor(entry.action)}`}>
                      <Icon size={18} />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900">{entry.description}</p>
                      <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
                        <span className="flex items-center gap-1">
                          <User size={14} />
                          {entry.user_name}
                        </span>
                        <span>{entry.ip_address}</span>
                      </div>
                    </div>

                    {/* Action Badge */}
                    <Badge className={getActionColor(entry.action)}>
                      {entry.action}
                    </Badge>

                    {/* Timestamp */}
                    <div className="text-right text-sm">
                      <p className="text-gray-900">{format(new Date(entry.timestamp), 'MMM d, h:mm a')}</p>
                      <p className="text-gray-500">{formatDistanceToNow(new Date(entry.timestamp), { addSuffix: true })}</p>
                    </div>
                  </div>

                  {/* Expanded Details */}
                  {isExpanded && entry.changes && (
                    <div className="px-6 pb-4 pl-20">
                      <div className="bg-gray-50 rounded-lg p-4">
                        <h4 className="text-sm font-medium text-gray-700 mb-2">Changes</h4>
                        <div className="space-y-2">
                          {Object.entries(entry.changes).map(([field, change]) => (
                            <div key={field} className="flex items-start gap-2 text-sm">
                              <span className="font-medium text-gray-600 min-w-[120px]">{field}:</span>
                              {typeof change === 'object' && change !== null && 'old' in change ? (
                                <div className="flex items-center gap-2">
                                  <span className="text-red-600 line-through">{String(change.old)}</span>
                                  <span className="text-gray-400">→</span>
                                  <span className="text-emerald-600">{String(change.new)}</span>
                                </div>
                              ) : (
                                <span className="text-gray-800">{String(change)}</span>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {/* Load More Indicator */}
            {hasMore && (
              <div ref={loadMoreRef} className="px-6 py-4 flex justify-center">
                {loadingMore && (
                  <Loader2 className="animate-spin text-violet-600" size={24} />
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AuditLog;
