// Notifications Center Component
// src/features/notifications/NotificationsCenter.tsx

import React, { useState, useEffect } from 'react';
import {
  Bell,
  BellOff,
  Check,
  CheckCheck,
  X,
  Trash2,
  Settings,
  Filter,
  Search,
  Loader2,
  AlertTriangle,
  DollarSign,
  Wrench,
  FileText,
  Users,
  Home,
  Calendar,
  MessageSquare,
  ChevronRight
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { Link } from 'react-router-dom';
import { Badge } from '../../components/common';
import { notificationsApi } from '../../api/notificationsApi';
import { useToast } from '../../hooks/useToast';

interface Notification {
  id: string;
  type: 'payment' | 'maintenance' | 'lease' | 'tenant' | 'property' | 'alert' | 'message' | 'system';
  title: string;
  message: string;
  read: boolean;
  created_at: string;
  action_url?: string;
  metadata?: Record<string, any>;
  priority?: 'low' | 'normal' | 'high' | 'urgent';
}

interface NotificationsCenterProps {
  variant?: 'dropdown' | 'page';
  onClose?: () => void;
}

const typeIcons: Record<string, React.ElementType> = {
  payment: DollarSign,
  maintenance: Wrench,
  lease: FileText,
  tenant: Users,
  property: Home,
  alert: AlertTriangle,
  message: MessageSquare,
  system: Bell,
  calendar: Calendar
};

const typeColors: Record<string, string> = {
  payment: 'bg-emerald-100 text-emerald-600',
  maintenance: 'bg-amber-100 text-amber-600',
  lease: 'bg-blue-100 text-blue-600',
  tenant: 'bg-violet-100 text-violet-600',
  property: 'bg-indigo-100 text-indigo-600',
  alert: 'bg-red-100 text-red-600',
  message: 'bg-cyan-100 text-cyan-600',
  system: 'bg-gray-100 text-gray-600'
};

const priorityColors: Record<string, string> = {
  low: 'bg-gray-100 text-gray-600',
  normal: 'bg-blue-100 text-blue-600',
  high: 'bg-amber-100 text-amber-600',
  urgent: 'bg-red-100 text-red-600'
};

export const NotificationsCenter: React.FC<NotificationsCenterProps> = ({
  variant = 'dropdown',
  onClose
}) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [filter, setFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const data = await notificationsApi.getNotifications();
      setNotifications(data);
    } catch (error) {
      showToast('Failed to load notifications', 'error');
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (id: string) => {
    try {
      await notificationsApi.markAsRead(id);
      setNotifications(prev =>
        prev.map(n => n.id === id ? { ...n, read: true } : n)
      );
    } catch (error) {
      showToast('Failed to mark as read', 'error');
    }
  };

  const markAllAsRead = async () => {
    try {
      await notificationsApi.markAllAsRead();
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      showToast('All notifications marked as read', 'success');
    } catch (error) {
      showToast('Failed to mark all as read', 'error');
    }
  };

  const deleteNotification = async (id: string) => {
    try {
      await notificationsApi.deleteNotification(id);
      setNotifications(prev => prev.filter(n => n.id !== id));
    } catch (error) {
      showToast('Failed to delete notification', 'error');
    }
  };

  const clearAll = async () => {
    if (!confirm('Are you sure you want to clear all notifications?')) return;
    
    try {
      await notificationsApi.clearAll();
      setNotifications([]);
      showToast('All notifications cleared', 'success');
    } catch (error) {
      showToast('Failed to clear notifications', 'error');
    }
  };

  const filteredNotifications = notifications.filter(n => {
    if (filter === 'unread' && n.read) return false;
    if (filter !== 'all' && filter !== 'unread' && n.type !== filter) return false;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return n.title.toLowerCase().includes(query) || n.message.toLowerCase().includes(query);
    }
    return true;
  });

  const unreadCount = notifications.filter(n => !n.read).length;

  const NotificationItem: React.FC<{ notification: Notification }> = ({ notification }) => {
    const Icon = typeIcons[notification.type] || Bell;
    const colorClass = typeColors[notification.type] || typeColors.system;

    return (
      <div
        className={`p-4 hover:bg-gray-50 transition ${
          !notification.read ? 'bg-violet-50/50' : ''
        }`}
      >
        <div className="flex gap-3">
          <div className={`p-2 rounded-lg ${colorClass} flex-shrink-0`}>
            <Icon size={18} />
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1">
                <p className={`font-medium ${!notification.read ? 'text-gray-900' : 'text-gray-700'}`}>
                  {notification.title}
                </p>
                <p className="text-sm text-gray-500 mt-0.5 line-clamp-2">
                  {notification.message}
                </p>
              </div>
              
              {notification.priority && notification.priority !== 'normal' && (
                <Badge className={priorityColors[notification.priority]} size="sm">
                  {notification.priority}
                </Badge>
              )}
            </div>

            <div className="flex items-center justify-between mt-2">
              <span className="text-xs text-gray-400">
                {formatDistanceToNow(new Date(notification.created_at), { addSuffix: true })}
              </span>
              
              <div className="flex items-center gap-1">
                {!notification.read && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      markAsRead(notification.id);
                    }}
                    className="p-1 hover:bg-gray-200 rounded text-gray-400 hover:text-gray-600"
                    title="Mark as read"
                  >
                    <Check size={14} />
                  </button>
                )}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteNotification(notification.id);
                  }}
                  className="p-1 hover:bg-red-100 rounded text-gray-400 hover:text-red-600"
                  title="Delete"
                >
                  <Trash2 size={14} />
                </button>
                {notification.action_url && (
                  <Link
                    to={notification.action_url}
                    onClick={(e) => {
                      e.stopPropagation();
                      markAsRead(notification.id);
                      onClose?.();
                    }}
                    className="p-1 hover:bg-violet-100 rounded text-gray-400 hover:text-violet-600"
                    title="View details"
                  >
                    <ChevronRight size={14} />
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Dropdown Variant
  if (variant === 'dropdown') {
    return (
      <div className="w-96 bg-white rounded-xl shadow-2xl border max-h-[600px] flex flex-col">
        {/* Header */}
        <div className="p-4 border-b flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-gray-900">Notifications</h3>
            {unreadCount > 0 && (
              <Badge variant="primary" size="sm">{unreadCount}</Badge>
            )}
          </div>
          <div className="flex items-center gap-1">
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="p-2 hover:bg-gray-100 rounded-lg text-gray-500"
                title="Mark all as read"
              >
                <CheckCheck size={18} />
              </button>
            )}
            <Link
              to="/settings/notifications"
              className="p-2 hover:bg-gray-100 rounded-lg text-gray-500"
              title="Notification settings"
              onClick={onClose}
            >
              <Settings size={18} />
            </Link>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-1 p-2 border-b overflow-x-auto">
          {['all', 'unread', 'payment', 'maintenance', 'lease'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1 rounded-full text-sm font-medium capitalize whitespace-nowrap ${
                filter === f
                  ? 'bg-violet-100 text-violet-700'
                  : 'text-gray-500 hover:bg-gray-100'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="animate-spin text-violet-600" size={24} />
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div className="py-12 text-center">
              <BellOff className="mx-auto text-gray-300 mb-3" size={40} />
              <p className="text-gray-500">No notifications</p>
            </div>
          ) : (
            <div className="divide-y">
              {filteredNotifications.slice(0, 10).map(notification => (
                <NotificationItem key={notification.id} notification={notification} />
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {notifications.length > 0 && (
          <div className="p-3 border-t flex items-center justify-between">
            <button
              onClick={clearAll}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              Clear all
            </button>
            <Link
              to="/notifications"
              className="text-sm text-violet-600 hover:text-violet-700 font-medium"
              onClick={onClose}
            >
              View all notifications
            </Link>
          </div>
        )}
      </div>
    );
  }

  // Page Variant
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
          <p className="text-gray-500 mt-1">
            {unreadCount > 0 ? `${unreadCount} unread notifications` : 'All caught up!'}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {unreadCount > 0 && (
            <button
              onClick={markAllAsRead}
              className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg flex items-center gap-2"
            >
              <CheckCheck size={18} />
              Mark all as read
            </button>
          )}
          <Link
            to="/settings/notifications"
            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 flex items-center gap-2"
          >
            <Settings size={18} />
            Settings
          </Link>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search notifications..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>
        
        <div className="flex gap-2">
          {['all', 'unread', 'payment', 'maintenance', 'lease', 'tenant', 'alert'].map(f => (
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

      {/* Notifications List */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="animate-spin text-violet-600" size={32} />
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="py-16 text-center">
            <BellOff className="mx-auto text-gray-300 mb-4" size={48} />
            <h3 className="font-semibold text-gray-900">No notifications</h3>
            <p className="text-gray-500 mt-1">
              {filter === 'unread'
                ? "You're all caught up!"
                : 'No notifications match your filters'
              }
            </p>
          </div>
        ) : (
          <div className="divide-y">
            {filteredNotifications.map(notification => (
              <NotificationItem key={notification.id} notification={notification} />
            ))}
          </div>
        )}
      </div>

      {/* Clear All */}
      {notifications.length > 0 && (
        <div className="text-center">
          <button
            onClick={clearAll}
            className="text-sm text-gray-500 hover:text-gray-700"
          >
            Clear all notifications
          </button>
        </div>
      )}
    </div>
  );
};

export default NotificationsCenter;
