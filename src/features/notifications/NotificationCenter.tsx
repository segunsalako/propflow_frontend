// Notification Center Component
// src/features/notifications/NotificationCenter.tsx

import React, { useState, useEffect, useRef } from 'react';
import {
  Bell,
  X,
  Check,
  CheckCheck,
  Trash2,
  Settings,
  DollarSign,
  Wrench,
  FileText,
  Users,
  AlertTriangle,
  Calendar,
  MessageSquare,
  ChevronRight,
  Loader2,
  Filter,
  MoreVertical
} from 'lucide-react';
import { format, formatDistanceToNow, isToday, isYesterday } from 'date-fns';
import { Link, useNavigate } from 'react-router-dom';
import { useClickOutside } from '../../hooks/useClickOutside';
import { Badge } from '../../components/common';

interface Notification {
  id: string;
  type: 'payment' | 'maintenance' | 'lease' | 'tenant' | 'alert' | 'message' | 'system';
  title: string;
  message: string;
  read: boolean;
  created_at: string;
  action_url?: string;
  metadata?: Record<string, any>;
}

interface NotificationCenterProps {
  notifications: Notification[];
  unreadCount: number;
  onMarkAsRead: (id: string) => void;
  onMarkAllAsRead: () => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
  loading?: boolean;
}

const typeConfig: Record<string, { icon: React.ElementType; color: string }> = {
  payment: { icon: DollarSign, color: 'bg-emerald-100 text-emerald-600' },
  maintenance: { icon: Wrench, color: 'bg-amber-100 text-amber-600' },
  lease: { icon: FileText, color: 'bg-blue-100 text-blue-600' },
  tenant: { icon: Users, color: 'bg-violet-100 text-violet-600' },
  alert: { icon: AlertTriangle, color: 'bg-red-100 text-red-600' },
  message: { icon: MessageSquare, color: 'bg-cyan-100 text-cyan-600' },
  system: { icon: Bell, color: 'bg-gray-100 text-gray-600' }
};

export const NotificationCenter: React.FC<NotificationCenterProps> = ({
  notifications,
  unreadCount,
  onMarkAsRead,
  onMarkAllAsRead,
  onDelete,
  onClearAll,
  loading = false
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [filter, setFilter] = useState<string>('all');
  const panelRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useClickOutside(panelRef, () => setIsOpen(false));

  const filteredNotifications = notifications.filter(n => {
    if (filter === 'all') return true;
    if (filter === 'unread') return !n.read;
    return n.type === filter;
  });

  const groupedNotifications = filteredNotifications.reduce((groups, notification) => {
    const date = new Date(notification.created_at);
    let key = 'Earlier';
    
    if (isToday(date)) {
      key = 'Today';
    } else if (isYesterday(date)) {
      key = 'Yesterday';
    }
    
    if (!groups[key]) groups[key] = [];
    groups[key].push(notification);
    return groups;
  }, {} as Record<string, Notification[]>);

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.read) {
      onMarkAsRead(notification.id);
    }
    if (notification.action_url) {
      navigate(notification.action_url);
      setIsOpen(false);
    }
  };

  return (
    <div className="relative" ref={panelRef}>
      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition"
      >
        <Bell size={22} />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown Panel */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-96 bg-white rounded-xl shadow-2xl border z-50 overflow-hidden">
          {/* Header */}
          <div className="p-4 border-b bg-gray-50">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">Notifications</h3>
              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <button
                    onClick={onMarkAllAsRead}
                    className="text-sm text-violet-600 hover:text-violet-700 flex items-center gap-1"
                  >
                    <CheckCheck size={16} />
                    Mark all read
                  </button>
                )}
                <Link
                  to="/settings/notifications"
                  onClick={() => setIsOpen(false)}
                  className="p-1 text-gray-400 hover:text-gray-600"
                >
                  <Settings size={18} />
                </Link>
              </div>
            </div>

            {/* Filters */}
            <div className="flex items-center gap-2 mt-3 overflow-x-auto pb-1">
              {['all', 'unread', 'payment', 'maintenance', 'lease', 'alert'].map(f => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-3 py-1 text-sm rounded-full whitespace-nowrap transition ${
                    filter === f
                      ? 'bg-violet-100 text-violet-700'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                  {f === 'unread' && unreadCount > 0 && (
                    <span className="ml-1 text-xs">({unreadCount})</span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Notifications List */}
          <div className="max-h-96 overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="animate-spin text-violet-600" size={24} />
              </div>
            ) : filteredNotifications.length === 0 ? (
              <div className="py-12 text-center">
                <Bell className="mx-auto text-gray-300 mb-3" size={32} />
                <p className="text-gray-500">No notifications</p>
              </div>
            ) : (
              Object.entries(groupedNotifications).map(([date, items]) => (
                <div key={date}>
                  <div className="px-4 py-2 bg-gray-50 text-xs font-medium text-gray-500 sticky top-0">
                    {date}
                  </div>
                  {items.map(notification => {
                    const config = typeConfig[notification.type] || typeConfig.system;
                    const Icon = config.icon;

                    return (
                      <div
                        key={notification.id}
                        onClick={() => handleNotificationClick(notification)}
                        className={`
                          p-4 flex gap-3 cursor-pointer hover:bg-gray-50 transition border-b
                          ${!notification.read ? 'bg-violet-50/50' : ''}
                        `}
                      >
                        <div className={`p-2 rounded-lg ${config.color} flex-shrink-0`}>
                          <Icon size={16} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <p className={`text-sm ${!notification.read ? 'font-semibold text-gray-900' : 'text-gray-700'}`}>
                              {notification.title}
                            </p>
                            {!notification.read && (
                              <div className="w-2 h-2 bg-violet-500 rounded-full flex-shrink-0 mt-1.5"></div>
                            )}
                          </div>
                          <p className="text-sm text-gray-500 mt-0.5 line-clamp-2">
                            {notification.message}
                          </p>
                          <p className="text-xs text-gray-400 mt-1">
                            {formatDistanceToNow(new Date(notification.created_at), { addSuffix: true })}
                          </p>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onDelete(notification.id);
                          }}
                          className="p-1 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          {notifications.length > 0 && (
            <div className="p-3 border-t bg-gray-50 flex items-center justify-between">
              <Link
                to="/notifications"
                onClick={() => setIsOpen(false)}
                className="text-sm text-violet-600 hover:text-violet-700 flex items-center gap-1"
              >
                View all notifications
                <ChevronRight size={16} />
              </Link>
              <button
                onClick={onClearAll}
                className="text-sm text-gray-500 hover:text-red-600"
              >
                Clear all
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// Full Page Notifications View
export const NotificationsPage: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    // Load notifications
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    // API call would go here
    setLoading(false);
  };

  const handleMarkAsRead = async (ids: string[]) => {
    setNotifications(prev => prev.map(n => 
      ids.includes(n.id) ? { ...n, read: true } : n
    ));
    setSelectedIds(new Set());
  };

  const handleDelete = async (ids: string[]) => {
    setNotifications(prev => prev.filter(n => !ids.includes(n.id)));
    setSelectedIds(new Set());
  };

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === notifications.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(notifications.map(n => n.id)));
    }
  };

  const filteredNotifications = notifications.filter(n => {
    if (filter === 'all') return true;
    if (filter === 'unread') return !n.read;
    if (filter === 'read') return n.read;
    return n.type === filter;
  });

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
          <p className="text-gray-500 mt-1">
            {notifications.filter(n => !n.read).length} unread notifications
          </p>
        </div>
        <Link
          to="/settings/notifications"
          className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg flex items-center gap-2"
        >
          <Settings size={18} />
          Settings
        </Link>
      </div>

      {/* Bulk Actions */}
      {selectedIds.size > 0 && (
        <div className="mb-4 p-4 bg-violet-50 rounded-xl flex items-center justify-between">
          <span className="text-sm text-violet-700">
            {selectedIds.size} notification{selectedIds.size !== 1 ? 's' : ''} selected
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleMarkAsRead(Array.from(selectedIds))}
              className="px-3 py-1.5 text-sm bg-white border rounded-lg hover:bg-gray-50 flex items-center gap-1"
            >
              <Check size={14} />
              Mark as Read
            </button>
            <button
              onClick={() => handleDelete(Array.from(selectedIds))}
              className="px-3 py-1.5 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center gap-1"
            >
              <Trash2 size={14} />
              Delete
            </button>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-2">
        {['all', 'unread', 'read', 'payment', 'maintenance', 'lease', 'alert', 'message'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 text-sm rounded-lg whitespace-nowrap transition ${
              filter === f
                ? 'bg-violet-600 text-white'
                : 'bg-white border text-gray-600 hover:bg-gray-50'
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Notifications List */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        {/* Select All */}
        <div className="px-4 py-3 border-b bg-gray-50 flex items-center gap-3">
          <input
            type="checkbox"
            checked={selectedIds.size === notifications.length && notifications.length > 0}
            onChange={toggleSelectAll}
            className="rounded border-gray-300 text-violet-600 focus:ring-violet-500"
          />
          <span className="text-sm text-gray-500">Select all</span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="animate-spin text-violet-600" size={32} />
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="py-12 text-center">
            <Bell className="mx-auto text-gray-300 mb-3" size={48} />
            <p className="text-gray-500">No notifications found</p>
          </div>
        ) : (
          <div className="divide-y">
            {filteredNotifications.map(notification => {
              const config = typeConfig[notification.type] || typeConfig.system;
              const Icon = config.icon;

              return (
                <div
                  key={notification.id}
                  className={`p-4 flex gap-4 hover:bg-gray-50 transition ${
                    !notification.read ? 'bg-violet-50/30' : ''
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selectedIds.has(notification.id)}
                    onChange={() => toggleSelect(notification.id)}
                    className="mt-1 rounded border-gray-300 text-violet-600 focus:ring-violet-500"
                  />
                  <div className={`p-2 rounded-lg ${config.color} flex-shrink-0 h-fit`}>
                    <Icon size={18} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className={`${!notification.read ? 'font-semibold text-gray-900' : 'text-gray-700'}`}>
                          {notification.title}
                        </p>
                        <p className="text-sm text-gray-500 mt-1">{notification.message}</p>
                        <p className="text-xs text-gray-400 mt-2">
                          {format(new Date(notification.created_at), 'MMM d, yyyy h:mm a')}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {!notification.read && (
                          <div className="w-2 h-2 bg-violet-500 rounded-full"></div>
                        )}
                        {notification.action_url && (
                          <Link
                            to={notification.action_url}
                            className="px-3 py-1.5 text-sm bg-violet-600 text-white rounded-lg hover:bg-violet-700"
                          >
                            View
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationCenter;
