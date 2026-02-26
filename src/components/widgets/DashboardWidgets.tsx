// Dashboard Widgets Component
// src/components/widgets/DashboardWidgets.tsx

import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Home,
  Users,
  Wrench,
  AlertTriangle,
  Calendar,
  ChevronRight,
  MoreVertical,
  RefreshCw,
  Loader2,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { Link } from 'react-router-dom';

// Metric Card Widget
interface MetricCardProps {
  title: string;
  value: string | number;
  change?: number;
  changeLabel?: string;
  icon: React.ElementType;
  iconColor?: string;
  href?: string;
  loading?: boolean;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  change,
  changeLabel = 'vs last month',
  icon: Icon,
  iconColor = 'text-violet-600 bg-violet-100',
  href,
  loading = false
}) => {
  const content = (
    <div className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition">
      <div className="flex items-start justify-between">
        <div className={`p-3 rounded-xl ${iconColor}`}>
          <Icon size={24} />
        </div>
        {href && <ChevronRight className="text-gray-300" size={20} />}
      </div>
      
      {loading ? (
        <div className="mt-4 animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-24 mb-2"></div>
          <div className="h-4 bg-gray-100 rounded w-16"></div>
        </div>
      ) : (
        <>
          <div className="mt-4">
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            <p className="text-sm text-gray-500 mt-1">{title}</p>
          </div>
          
          {change !== undefined && (
            <div className="mt-3 flex items-center gap-1">
              {change >= 0 ? (
                <TrendingUp className="text-emerald-500" size={16} />
              ) : (
                <TrendingDown className="text-red-500" size={16} />
              )}
              <span className={`text-sm font-medium ${change >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                {change >= 0 ? '+' : ''}{change}%
              </span>
              <span className="text-xs text-gray-400 ml-1">{changeLabel}</span>
            </div>
          )}
        </>
      )}
    </div>
  );

  return href ? <Link to={href}>{content}</Link> : content;
};

// Occupancy Widget
interface OccupancyWidgetProps {
  occupied: number;
  total: number;
  loading?: boolean;
}

export const OccupancyWidget: React.FC<OccupancyWidgetProps> = ({
  occupied,
  total,
  loading = false
}) => {
  const percentage = total > 0 ? Math.round((occupied / total) * 100) : 0;
  const vacant = total - occupied;

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-gray-900">Occupancy Rate</h3>
        <Link to="/properties" className="text-sm text-violet-600 hover:text-violet-700">
          View All
        </Link>
      </div>

      {loading ? (
        <div className="animate-pulse">
          <div className="h-32 bg-gray-200 rounded-full w-32 mx-auto"></div>
        </div>
      ) : (
        <>
          {/* Circular Progress */}
          <div className="relative w-32 h-32 mx-auto">
            <svg className="w-full h-full -rotate-90">
              <circle
                cx="64"
                cy="64"
                r="56"
                stroke="#e5e7eb"
                strokeWidth="12"
                fill="none"
              />
              <circle
                cx="64"
                cy="64"
                r="56"
                stroke="#7c3aed"
                strokeWidth="12"
                fill="none"
                strokeDasharray={`${2 * Math.PI * 56}`}
                strokeDashoffset={`${2 * Math.PI * 56 * (1 - percentage / 100)}`}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center flex-col">
              <span className="text-3xl font-bold text-gray-900">{percentage}%</span>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-4 mt-6">
            <div className="text-center p-3 bg-emerald-50 rounded-lg">
              <p className="text-lg font-bold text-emerald-700">{occupied}</p>
              <p className="text-xs text-emerald-600">Occupied</p>
            </div>
            <div className="text-center p-3 bg-gray-50 rounded-lg">
              <p className="text-lg font-bold text-gray-700">{vacant}</p>
              <p className="text-xs text-gray-600">Vacant</p>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

// Recent Activity Widget
interface ActivityItem {
  id: string;
  type: 'payment' | 'maintenance' | 'lease' | 'tenant' | 'alert';
  title: string;
  description: string;
  timestamp: string;
  status?: 'success' | 'warning' | 'error';
}

interface RecentActivityProps {
  activities: ActivityItem[];
  loading?: boolean;
  maxItems?: number;
}

export const RecentActivityWidget: React.FC<RecentActivityProps> = ({
  activities,
  loading = false,
  maxItems = 5
}) => {
  const typeIcons = {
    payment: DollarSign,
    maintenance: Wrench,
    lease: Home,
    tenant: Users,
    alert: AlertTriangle
  };

  const typeColors = {
    payment: 'bg-emerald-100 text-emerald-600',
    maintenance: 'bg-amber-100 text-amber-600',
    lease: 'bg-blue-100 text-blue-600',
    tenant: 'bg-violet-100 text-violet-600',
    alert: 'bg-red-100 text-red-600'
  };

  return (
    <div className="bg-white rounded-xl shadow-sm">
      <div className="p-4 border-b flex items-center justify-between">
        <h3 className="font-semibold text-gray-900">Recent Activity</h3>
        <Link to="/activity" className="text-sm text-violet-600 hover:text-violet-700">
          View All
        </Link>
      </div>

      {loading ? (
        <div className="p-4 space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="animate-pulse flex gap-3">
              <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
              <div className="flex-1">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-gray-100 rounded w-1/2"></div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="divide-y">
          {activities.slice(0, maxItems).map(activity => {
            const Icon = typeIcons[activity.type];
            return (
              <div key={activity.id} className="p-4 flex items-start gap-3 hover:bg-gray-50">
                <div className={`p-2 rounded-full ${typeColors[activity.type]}`}>
                  <Icon size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 truncate">{activity.title}</p>
                  <p className="text-sm text-gray-500 truncate">{activity.description}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    {formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true })}
                  </p>
                </div>
                {activity.status && (
                  <div className="flex-shrink-0">
                    {activity.status === 'success' && <CheckCircle className="text-emerald-500" size={18} />}
                    {activity.status === 'warning' && <AlertTriangle className="text-amber-500" size={18} />}
                    {activity.status === 'error' && <XCircle className="text-red-500" size={18} />}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

// Upcoming Tasks Widget
interface Task {
  id: string;
  title: string;
  due_date: string;
  priority: 'high' | 'medium' | 'low';
  type: string;
}

interface UpcomingTasksProps {
  tasks: Task[];
  loading?: boolean;
}

export const UpcomingTasksWidget: React.FC<UpcomingTasksProps> = ({
  tasks,
  loading = false
}) => {
  const priorityColors = {
    high: 'border-red-500',
    medium: 'border-amber-500',
    low: 'border-gray-300'
  };

  return (
    <div className="bg-white rounded-xl shadow-sm">
      <div className="p-4 border-b flex items-center justify-between">
        <h3 className="font-semibold text-gray-900">Upcoming Tasks</h3>
        <Link to="/tasks" className="text-sm text-violet-600 hover:text-violet-700">
          View All
        </Link>
      </div>

      {loading ? (
        <div className="p-4 space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="animate-pulse h-16 bg-gray-100 rounded-lg"></div>
          ))}
        </div>
      ) : tasks.length === 0 ? (
        <div className="p-8 text-center">
          <CheckCircle className="mx-auto text-emerald-500 mb-2" size={32} />
          <p className="text-gray-500">All caught up!</p>
        </div>
      ) : (
        <div className="divide-y">
          {tasks.map(task => (
            <div 
              key={task.id} 
              className={`p-4 hover:bg-gray-50 border-l-4 ${priorityColors[task.priority]}`}
            >
              <div className="flex items-center justify-between">
                <p className="font-medium text-gray-900">{task.title}</p>
                <span className="text-xs text-gray-400">{task.type}</span>
              </div>
              <div className="flex items-center gap-2 mt-2 text-sm text-gray-500">
                <Clock size={14} />
                <span>{format(new Date(task.due_date), 'MMM d, h:mm a')}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// Revenue Chart Widget
interface RevenueData {
  month: string;
  revenue: number;
  expenses: number;
}

interface RevenueChartProps {
  data: RevenueData[];
  loading?: boolean;
}

export const RevenueChartWidget: React.FC<RevenueChartProps> = ({
  data,
  loading = false
}) => {
  const maxValue = Math.max(...data.flatMap(d => [d.revenue, d.expenses]));

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-semibold text-gray-900">Revenue vs Expenses</h3>
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-violet-500 rounded-full"></div>
            <span className="text-gray-500">Revenue</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-gray-300 rounded-full"></div>
            <span className="text-gray-500">Expenses</span>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="h-48 animate-pulse bg-gray-100 rounded-lg"></div>
      ) : (
        <div className="h-48 flex items-end gap-4">
          {data.map((item, index) => (
            <div key={index} className="flex-1 flex flex-col items-center gap-1">
              <div className="w-full flex items-end gap-1 h-40">
                <div 
                  className="flex-1 bg-violet-500 rounded-t transition-all"
                  style={{ height: `${(item.revenue / maxValue) * 100}%` }}
                />
                <div 
                  className="flex-1 bg-gray-300 rounded-t transition-all"
                  style={{ height: `${(item.expenses / maxValue) * 100}%` }}
                />
              </div>
              <span className="text-xs text-gray-400">{item.month}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// Alerts Widget
interface Alert {
  id: string;
  type: 'warning' | 'error' | 'info';
  title: string;
  message: string;
  action?: { label: string; href: string };
}

interface AlertsWidgetProps {
  alerts: Alert[];
  onDismiss?: (id: string) => void;
}

export const AlertsWidget: React.FC<AlertsWidgetProps> = ({
  alerts,
  onDismiss
}) => {
  if (alerts.length === 0) return null;

  const typeStyles = {
    warning: 'bg-amber-50 border-amber-200 text-amber-800',
    error: 'bg-red-50 border-red-200 text-red-800',
    info: 'bg-blue-50 border-blue-200 text-blue-800'
  };

  const typeIcons = {
    warning: AlertTriangle,
    error: XCircle,
    info: AlertTriangle
  };

  return (
    <div className="space-y-3">
      {alerts.map(alert => {
        const Icon = typeIcons[alert.type];
        return (
          <div 
            key={alert.id} 
            className={`p-4 rounded-xl border ${typeStyles[alert.type]} flex items-start gap-3`}
          >
            <Icon size={20} className="flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-medium">{alert.title}</p>
              <p className="text-sm opacity-80 mt-1">{alert.message}</p>
              {alert.action && (
                <Link 
                  to={alert.action.href}
                  className="text-sm font-medium underline mt-2 inline-block"
                >
                  {alert.action.label}
                </Link>
              )}
            </div>
            {onDismiss && (
              <button 
                onClick={() => onDismiss(alert.id)}
                className="opacity-60 hover:opacity-100"
              >
                <XCircle size={18} />
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default {
  MetricCard,
  OccupancyWidget,
  RecentActivityWidget,
  UpcomingTasksWidget,
  RevenueChartWidget,
  AlertsWidget
};
