// Activity Feed Component
// src/features/activity/ActivityFeed.tsx

import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Activity,
  DollarSign,
  Users,
  Home,
  FileText,
  Wrench,
  MessageSquare,
  Calendar,
  Bell,
  Settings,
  Filter,
  Search,
  Loader2,
  ChevronDown,
  ExternalLink,
  RefreshCw
} from 'lucide-react';
import { formatDistanceToNow, format, isToday, isYesterday, parseISO } from 'date-fns';
import { Link } from 'react-router-dom';
import { useInfiniteScroll } from '../../hooks/useInfiniteScroll';
import { Badge } from '../../components/common';

interface ActivityItem {
  id: string;
  type: 'payment' | 'tenant' | 'property' | 'lease' | 'maintenance' | 'message' | 'calendar' | 'system';
  action: 'created' | 'updated' | 'deleted' | 'completed' | 'cancelled' | 'approved' | 'rejected';
  title: string;
  description?: string;
  timestamp: string;
  user?: {
    id: string;
    name: string;
    avatar_url?: string;
  };
  metadata?: Record<string, any>;
  related_url?: string;
}

interface ActivityFeedProps {
  activities?: ActivityItem[];
  loading?: boolean;
  onLoadMore?: () => Promise<ActivityItem[]>;
  variant?: 'full' | 'compact' | 'sidebar';
  maxItems?: number;
  showFilters?: boolean;
}

const typeConfig: Record<string, { icon: React.ElementType; color: string; bg: string }> = {
  payment: { icon: DollarSign, color: 'text-emerald-600', bg: 'bg-emerald-100' },
  tenant: { icon: Users, color: 'text-blue-600', bg: 'bg-blue-100' },
  property: { icon: Home, color: 'text-violet-600', bg: 'bg-violet-100' },
  lease: { icon: FileText, color: 'text-indigo-600', bg: 'bg-indigo-100' },
  maintenance: { icon: Wrench, color: 'text-amber-600', bg: 'bg-amber-100' },
  message: { icon: MessageSquare, color: 'text-cyan-600', bg: 'bg-cyan-100' },
  calendar: { icon: Calendar, color: 'text-pink-600', bg: 'bg-pink-100' },
  system: { icon: Settings, color: 'text-gray-600', bg: 'bg-gray-100' }
};

const actionLabels: Record<string, string> = {
  created: 'created',
  updated: 'updated',
  deleted: 'deleted',
  completed: 'completed',
  cancelled: 'cancelled',
  approved: 'approved',
  rejected: 'rejected'
};

export const ActivityFeed: React.FC<ActivityFeedProps> = ({
  activities: initialActivities = [],
  loading: externalLoading = false,
  onLoadMore,
  variant = 'full',
  maxItems,
  showFilters = true
}) => {
  const [activities, setActivities] = useState<ActivityItem[]>(initialActivities);
  const [loading, setLoading] = useState(externalLoading);
  const [hasMore, setHasMore] = useState(true);
  const [filter, setFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setActivities(initialActivities);
  }, [initialActivities]);

  const loadMore = useCallback(async () => {
    if (!onLoadMore || loading || !hasMore) return;
    
    setLoading(true);
    try {
      const newActivities = await onLoadMore();
      if (newActivities.length === 0) {
        setHasMore(false);
      } else {
        setActivities(prev => [...prev, ...newActivities]);
      }
    } catch (error) {
      console.error('Failed to load more activities');
    } finally {
      setLoading(false);
    }
  }, [onLoadMore, loading, hasMore]);

  const { targetRef } = useInfiniteScroll({
    onLoadMore: loadMore,
    hasMore,
    loading,
    threshold: 0.5
  });

  // Filter activities
  const filteredActivities = activities.filter(activity => {
    if (filter !== 'all' && activity.type !== filter) return false;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        activity.title.toLowerCase().includes(query) ||
        activity.description?.toLowerCase().includes(query)
      );
    }
    return true;
  }).slice(0, maxItems);

  // Group activities by date
  const groupedActivities = filteredActivities.reduce((groups, activity) => {
    const date = parseISO(activity.timestamp);
    let groupKey: string;
    
    if (isToday(date)) {
      groupKey = 'Today';
    } else if (isYesterday(date)) {
      groupKey = 'Yesterday';
    } else {
      groupKey = format(date, 'MMMM d, yyyy');
    }

    if (!groups[groupKey]) {
      groups[groupKey] = [];
    }
    groups[groupKey].push(activity);
    return groups;
  }, {} as Record<string, ActivityItem[]>);

  const ActivityItemComponent: React.FC<{ item: ActivityItem; compact?: boolean }> = ({ 
    item, 
    compact = false 
  }) => {
    const config = typeConfig[item.type] || typeConfig.system;
    const Icon = config.icon;

    if (compact) {
      return (
        <div className="flex items-center gap-3 py-2">
          <div className={`p-1.5 rounded-lg ${config.bg}`}>
            <Icon size={14} className={config.color} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-gray-900 truncate">{item.title}</p>
            <p className="text-xs text-gray-400">
              {formatDistanceToNow(parseISO(item.timestamp), { addSuffix: true })}
            </p>
          </div>
        </div>
      );
    }

    return (
      <div className="flex gap-4 py-4">
        {/* Timeline line */}
        <div className="flex flex-col items-center">
          <div className={`p-2 rounded-xl ${config.bg}`}>
            <Icon size={18} className={config.color} />
          </div>
          <div className="w-0.5 flex-1 bg-gray-200 mt-2" />
        </div>

        {/* Content */}
        <div className="flex-1 pb-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-medium text-gray-900">{item.title}</p>
              {item.description && (
                <p className="text-sm text-gray-500 mt-0.5">{item.description}</p>
              )}
              <div className="flex items-center gap-3 mt-2">
                {item.user && (
                  <div className="flex items-center gap-2">
                    {item.user.avatar_url ? (
                      <img
                        src={item.user.avatar_url}
                        alt={item.user.name}
                        className="w-5 h-5 rounded-full"
                      />
                    ) : (
                      <div className="w-5 h-5 rounded-full bg-gray-200 flex items-center justify-center text-xs font-medium">
                        {item.user.name[0]}
                      </div>
                    )}
                    <span className="text-sm text-gray-600">{item.user.name}</span>
                  </div>
                )}
                <span className="text-sm text-gray-400">
                  {formatDistanceToNow(parseISO(item.timestamp), { addSuffix: true })}
                </span>
              </div>
            </div>

            {item.related_url && (
              <Link
                to={item.related_url}
                className="p-2 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-gray-600"
              >
                <ExternalLink size={16} />
              </Link>
            )}
          </div>
        </div>
      </div>
    );
  };

  // Sidebar Variant
  if (variant === 'sidebar') {
    return (
      <div className="bg-white rounded-xl shadow-sm">
        <div className="p-4 border-b flex items-center justify-between">
          <h3 className="font-semibold text-gray-900">Recent Activity</h3>
          <Link to="/activity" className="text-sm text-violet-600 hover:text-violet-700">
            View All
          </Link>
        </div>
        <div className="divide-y">
          {filteredActivities.slice(0, 5).map(activity => (
            <div key={activity.id} className="px-4">
              <ActivityItemComponent item={activity} compact />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Compact Variant
  if (variant === 'compact') {
    return (
      <div className="space-y-1">
        {filteredActivities.map(activity => (
          <ActivityItemComponent key={activity.id} item={activity} compact />
        ))}
      </div>
    );
  }

  // Full Variant
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Activity</h1>
          <p className="text-gray-500 mt-1">Recent activity across your properties</p>
        </div>
        <button
          onClick={() => {
            setActivities([]);
            loadMore();
          }}
          className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg flex items-center gap-2"
        >
          <RefreshCw size={18} />
          Refresh
        </button>
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search activity..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
          
          <div className="flex gap-2">
            {['all', 'payment', 'tenant', 'property', 'lease', 'maintenance'].map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-2 rounded-lg text-sm font-medium capitalize ${
                  filter === f
                    ? 'bg-violet-100 text-violet-700'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Activity Timeline */}
      <div className="bg-white rounded-xl shadow-sm">
        {Object.keys(groupedActivities).length === 0 && !loading ? (
          <div className="py-16 text-center">
            <Activity className="mx-auto text-gray-300 mb-4" size={48} />
            <h3 className="font-semibold text-gray-900">No activity yet</h3>
            <p className="text-gray-500 mt-1">Activity will appear here as you use PropFlow</p>
          </div>
        ) : (
          <div className="p-6">
            {Object.entries(groupedActivities).map(([date, items], groupIndex) => (
              <div key={date}>
                {/* Date Header */}
                <div className="flex items-center gap-4 mb-4">
                  <span className="text-sm font-semibold text-gray-500">{date}</span>
                  <div className="flex-1 h-px bg-gray-200" />
                </div>

                {/* Activity Items */}
                <div className="ml-2">
                  {items.map((activity, index) => (
                    <ActivityItemComponent 
                      key={activity.id} 
                      item={activity} 
                    />
                  ))}
                </div>
              </div>
            ))}

            {/* Loading Indicator */}
            {loading && (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="animate-spin text-violet-600" size={24} />
              </div>
            )}

            {/* Load More Target */}
            {hasMore && !loading && <div ref={targetRef} className="h-4" />}

            {/* End of Feed */}
            {!hasMore && activities.length > 0 && (
              <div className="text-center py-8 text-gray-400 text-sm">
                You've reached the end of the activity feed
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// Activity Badge Component
export const ActivityBadge: React.FC<{ type: string; action: string }> = ({ type, action }) => {
  const config = typeConfig[type] || typeConfig.system;
  
  const actionColors: Record<string, string> = {
    created: 'bg-emerald-100 text-emerald-700',
    updated: 'bg-blue-100 text-blue-700',
    deleted: 'bg-red-100 text-red-700',
    completed: 'bg-green-100 text-green-700',
    cancelled: 'bg-gray-100 text-gray-700',
    approved: 'bg-emerald-100 text-emerald-700',
    rejected: 'bg-red-100 text-red-700'
  };

  return (
    <div className="flex items-center gap-2">
      <Badge className={config.bg + ' ' + config.color} size="sm">
        {type}
      </Badge>
      <Badge className={actionColors[action]} size="sm">
        {actionLabels[action]}
      </Badge>
    </div>
  );
};

export default ActivityFeed;
