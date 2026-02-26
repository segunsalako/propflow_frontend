// Activity Timeline Component
// src/components/common/ActivityTimeline.tsx

import React from 'react';
import { formatDistanceToNow, format } from 'date-fns';
import {
  FileText,
  DollarSign,
  User,
  Home,
  Wrench,
  Mail,
  Phone,
  MessageSquare,
  Calendar,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Edit,
  Trash2,
  Plus,
  ArrowRight,
  Clock,
  Building,
  Key,
  Camera,
  Send,
  Download,
  Upload,
  Link2
} from 'lucide-react';

export interface ActivityItem {
  id: string;
  type: string;
  title: string;
  description?: string;
  metadata?: Record<string, any>;
  user?: {
    id: string;
    name: string;
    avatar?: string;
  };
  timestamp: string;
}

interface ActivityTimelineProps {
  activities: ActivityItem[];
  loading?: boolean;
  emptyMessage?: string;
  showUserAvatars?: boolean;
  maxItems?: number;
  onLoadMore?: () => void;
  hasMore?: boolean;
}

const activityConfig: Record<string, { icon: React.ElementType; color: string; bg: string }> = {
  // Lease activities
  lease_created: { icon: FileText, color: 'text-blue-600', bg: 'bg-blue-100' },
  lease_signed: { icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-100' },
  lease_renewed: { icon: FileText, color: 'text-violet-600', bg: 'bg-violet-100' },
  lease_terminated: { icon: XCircle, color: 'text-red-600', bg: 'bg-red-100' },
  lease_expired: { icon: AlertTriangle, color: 'text-amber-600', bg: 'bg-amber-100' },
  
  // Payment activities
  payment_received: { icon: DollarSign, color: 'text-emerald-600', bg: 'bg-emerald-100' },
  payment_failed: { icon: DollarSign, color: 'text-red-600', bg: 'bg-red-100' },
  payment_refunded: { icon: DollarSign, color: 'text-amber-600', bg: 'bg-amber-100' },
  charge_created: { icon: DollarSign, color: 'text-blue-600', bg: 'bg-blue-100' },
  
  // Tenant activities
  tenant_created: { icon: User, color: 'text-blue-600', bg: 'bg-blue-100' },
  tenant_updated: { icon: Edit, color: 'text-gray-600', bg: 'bg-gray-100' },
  tenant_moved_in: { icon: Key, color: 'text-emerald-600', bg: 'bg-emerald-100' },
  tenant_moved_out: { icon: ArrowRight, color: 'text-amber-600', bg: 'bg-amber-100' },
  
  // Maintenance activities
  work_order_created: { icon: Wrench, color: 'text-blue-600', bg: 'bg-blue-100' },
  work_order_assigned: { icon: User, color: 'text-violet-600', bg: 'bg-violet-100' },
  work_order_completed: { icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-100' },
  work_order_cancelled: { icon: XCircle, color: 'text-gray-600', bg: 'bg-gray-100' },
  
  // Communication activities
  email_sent: { icon: Mail, color: 'text-blue-600', bg: 'bg-blue-100' },
  email_received: { icon: Mail, color: 'text-violet-600', bg: 'bg-violet-100' },
  sms_sent: { icon: MessageSquare, color: 'text-emerald-600', bg: 'bg-emerald-100' },
  call_logged: { icon: Phone, color: 'text-amber-600', bg: 'bg-amber-100' },
  note_added: { icon: Edit, color: 'text-gray-600', bg: 'bg-gray-100' },
  
  // Application activities
  application_submitted: { icon: FileText, color: 'text-blue-600', bg: 'bg-blue-100' },
  application_approved: { icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-100' },
  application_denied: { icon: XCircle, color: 'text-red-600', bg: 'bg-red-100' },
  screening_completed: { icon: User, color: 'text-violet-600', bg: 'bg-violet-100' },
  
  // Document activities
  document_uploaded: { icon: Upload, color: 'text-blue-600', bg: 'bg-blue-100' },
  document_downloaded: { icon: Download, color: 'text-gray-600', bg: 'bg-gray-100' },
  document_signed: { icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-100' },
  
  // Inspection activities
  inspection_scheduled: { icon: Calendar, color: 'text-blue-600', bg: 'bg-blue-100' },
  inspection_completed: { icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-100' },
  photo_added: { icon: Camera, color: 'text-violet-600', bg: 'bg-violet-100' },
  
  // Property activities
  property_created: { icon: Building, color: 'text-blue-600', bg: 'bg-blue-100' },
  property_updated: { icon: Edit, color: 'text-gray-600', bg: 'bg-gray-100' },
  unit_created: { icon: Home, color: 'text-blue-600', bg: 'bg-blue-100' },
  unit_updated: { icon: Edit, color: 'text-gray-600', bg: 'bg-gray-100' },
  
  // Default
  default: { icon: Clock, color: 'text-gray-600', bg: 'bg-gray-100' }
};

const getActivityConfig = (type: string) => {
  return activityConfig[type] || activityConfig.default;
};

export const ActivityTimeline: React.FC<ActivityTimelineProps> = ({
  activities,
  loading = false,
  emptyMessage = 'No activity yet',
  showUserAvatars = true,
  maxItems,
  onLoadMore,
  hasMore = false
}) => {
  const displayedActivities = maxItems ? activities.slice(0, maxItems) : activities;

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map(i => (
          <div key={i} className="flex gap-3 animate-pulse">
            <div className="w-8 h-8 bg-gray-200 rounded-full" />
            <div className="flex-1">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
              <div className="h-3 bg-gray-200 rounded w-1/2" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (activities.length === 0) {
    return (
      <div className="text-center py-8">
        <Clock className="mx-auto text-gray-300 mb-2" size={32} />
        <p className="text-gray-500">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="space-y-0">
      {displayedActivities.map((activity, index) => {
        const config = getActivityConfig(activity.type);
        const Icon = config.icon;
        const isLast = index === displayedActivities.length - 1;

        return (
          <div key={activity.id} className="flex gap-3">
            {/* Timeline Line */}
            <div className="flex flex-col items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${config.bg}`}>
                <Icon className={config.color} size={16} />
              </div>
              {!isLast && (
                <div className="w-0.5 flex-1 bg-gray-200 my-2" />
              )}
            </div>

            {/* Content */}
            <div className={`flex-1 pb-6 ${isLast ? '' : ''}`}>
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900">
                    {activity.title}
                  </p>
                  {activity.description && (
                    <p className="text-sm text-gray-500 mt-0.5">
                      {activity.description}
                    </p>
                  )}
                  
                  {/* Metadata */}
                  {activity.metadata && Object.keys(activity.metadata).length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {Object.entries(activity.metadata).map(([key, value]) => (
                        <span 
                          key={key}
                          className="inline-flex items-center px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded"
                        >
                          {key}: {value}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  {showUserAvatars && activity.user && (
                    <div className="flex items-center gap-1">
                      {activity.user.avatar ? (
                        <img 
                          src={activity.user.avatar} 
                          alt={activity.user.name}
                          className="w-5 h-5 rounded-full"
                        />
                      ) : (
                        <div className="w-5 h-5 bg-gray-200 rounded-full flex items-center justify-center">
                          <span className="text-xs text-gray-500">
                            {activity.user.name.charAt(0)}
                          </span>
                        </div>
                      )}
                      <span className="text-xs text-gray-500">{activity.user.name}</span>
                    </div>
                  )}
                  <span className="text-xs text-gray-400" title={format(new Date(activity.timestamp), 'PPpp')}>
                    {formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true })}
                  </span>
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {/* Load More */}
      {hasMore && onLoadMore && (
        <div className="text-center pt-4">
          <button
            onClick={onLoadMore}
            className="text-sm text-violet-600 hover:text-violet-700 font-medium"
          >
            Load more activity
          </button>
        </div>
      )}
    </div>
  );
};

// Compact Timeline for Sidebars
export const CompactTimeline: React.FC<{
  activities: ActivityItem[];
  maxItems?: number;
}> = ({ activities, maxItems = 5 }) => {
  const displayedActivities = activities.slice(0, maxItems);

  return (
    <div className="space-y-3">
      {displayedActivities.map(activity => {
        const config = getActivityConfig(activity.type);
        const Icon = config.icon;

        return (
          <div key={activity.id} className="flex items-start gap-2">
            <Icon className={`${config.color} flex-shrink-0 mt-0.5`} size={14} />
            <div className="flex-1 min-w-0">
              <p className="text-sm text-gray-900 truncate">{activity.title}</p>
              <p className="text-xs text-gray-400">
                {formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true })}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default ActivityTimeline;
