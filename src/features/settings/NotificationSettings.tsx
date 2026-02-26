// Notification Settings Component
// src/features/settings/NotificationSettings.tsx

import React, { useState, useEffect } from 'react';
import {
  Bell,
  Mail,
  Smartphone,
  MessageSquare,
  DollarSign,
  Wrench,
  FileText,
  Calendar,
  Users,
  AlertTriangle,
  Check,
  Loader2,
  ChevronDown,
  ChevronRight
} from 'lucide-react';
import { settingsApi } from '../../api/settingsApi';
import { useToast } from '../../hooks/useToast';

interface NotificationChannel {
  email: boolean;
  push: boolean;
  sms: boolean;
  in_app: boolean;
}

interface NotificationCategory {
  id: string;
  name: string;
  description: string;
  icon: React.ElementType;
  events: NotificationEvent[];
}

interface NotificationEvent {
  id: string;
  name: string;
  description: string;
  channels: NotificationChannel;
  required?: boolean;
}

const defaultCategories: NotificationCategory[] = [
  {
    id: 'payments',
    name: 'Payments',
    description: 'Payment receipts, reminders, and alerts',
    icon: DollarSign,
    events: [
      {
        id: 'payment_received',
        name: 'Payment Received',
        description: 'When a tenant makes a payment',
        channels: { email: true, push: true, sms: false, in_app: true }
      },
      {
        id: 'payment_failed',
        name: 'Payment Failed',
        description: 'When a payment attempt fails',
        channels: { email: true, push: true, sms: true, in_app: true }
      },
      {
        id: 'rent_reminder',
        name: 'Rent Reminder',
        description: 'Upcoming rent due reminders',
        channels: { email: true, push: false, sms: false, in_app: true }
      },
      {
        id: 'late_payment',
        name: 'Late Payment Alert',
        description: 'When rent becomes overdue',
        channels: { email: true, push: true, sms: true, in_app: true }
      }
    ]
  },
  {
    id: 'maintenance',
    name: 'Maintenance',
    description: 'Work order updates and alerts',
    icon: Wrench,
    events: [
      {
        id: 'work_order_created',
        name: 'New Work Order',
        description: 'When a new work order is submitted',
        channels: { email: true, push: true, sms: false, in_app: true }
      },
      {
        id: 'work_order_assigned',
        name: 'Work Order Assigned',
        description: 'When a work order is assigned to you',
        channels: { email: true, push: true, sms: false, in_app: true }
      },
      {
        id: 'work_order_updated',
        name: 'Status Updated',
        description: 'When a work order status changes',
        channels: { email: true, push: false, sms: false, in_app: true }
      },
      {
        id: 'work_order_completed',
        name: 'Work Order Completed',
        description: 'When a work order is marked complete',
        channels: { email: true, push: true, sms: false, in_app: true }
      },
      {
        id: 'emergency_maintenance',
        name: 'Emergency Request',
        description: 'Emergency maintenance requests',
        channels: { email: true, push: true, sms: true, in_app: true },
        required: true
      }
    ]
  },
  {
    id: 'leases',
    name: 'Leases',
    description: 'Lease renewals and expirations',
    icon: FileText,
    events: [
      {
        id: 'lease_expiring',
        name: 'Lease Expiring',
        description: 'Upcoming lease expirations',
        channels: { email: true, push: true, sms: false, in_app: true }
      },
      {
        id: 'lease_signed',
        name: 'Lease Signed',
        description: 'When a lease is signed',
        channels: { email: true, push: true, sms: false, in_app: true }
      },
      {
        id: 'lease_renewal',
        name: 'Renewal Request',
        description: 'When a tenant requests renewal',
        channels: { email: true, push: true, sms: false, in_app: true }
      },
      {
        id: 'move_out_notice',
        name: 'Move-Out Notice',
        description: 'When a tenant gives notice',
        channels: { email: true, push: true, sms: true, in_app: true }
      }
    ]
  },
  {
    id: 'applications',
    name: 'Applications',
    description: 'Rental application updates',
    icon: Users,
    events: [
      {
        id: 'application_received',
        name: 'New Application',
        description: 'When a new application is submitted',
        channels: { email: true, push: true, sms: false, in_app: true }
      },
      {
        id: 'screening_complete',
        name: 'Screening Complete',
        description: 'When background check is ready',
        channels: { email: true, push: true, sms: false, in_app: true }
      },
      {
        id: 'application_approved',
        name: 'Application Approved',
        description: 'When an application is approved',
        channels: { email: true, push: false, sms: false, in_app: true }
      }
    ]
  },
  {
    id: 'calendar',
    name: 'Calendar & Events',
    description: 'Appointments and scheduled events',
    icon: Calendar,
    events: [
      {
        id: 'showing_scheduled',
        name: 'Showing Scheduled',
        description: 'When a showing is booked',
        channels: { email: true, push: true, sms: true, in_app: true }
      },
      {
        id: 'showing_reminder',
        name: 'Showing Reminder',
        description: 'Reminder before scheduled showings',
        channels: { email: false, push: true, sms: true, in_app: true }
      },
      {
        id: 'inspection_scheduled',
        name: 'Inspection Scheduled',
        description: 'When an inspection is scheduled',
        channels: { email: true, push: true, sms: false, in_app: true }
      }
    ]
  },
  {
    id: 'alerts',
    name: 'System Alerts',
    description: 'Important system notifications',
    icon: AlertTriangle,
    events: [
      {
        id: 'security_alert',
        name: 'Security Alert',
        description: 'Account security notifications',
        channels: { email: true, push: true, sms: true, in_app: true },
        required: true
      },
      {
        id: 'system_update',
        name: 'System Updates',
        description: 'Platform updates and maintenance',
        channels: { email: true, push: false, sms: false, in_app: true }
      },
      {
        id: 'weekly_summary',
        name: 'Weekly Summary',
        description: 'Weekly activity digest',
        channels: { email: true, push: false, sms: false, in_app: false }
      }
    ]
  }
];

export const NotificationSettings: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState<NotificationCategory[]>(defaultCategories);
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set(['payments']));
  const [globalChannels, setGlobalChannels] = useState({
    email: true,
    push: true,
    sms: false,
    in_app: true
  });

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const settings = await settingsApi.getNotificationSettings();
      
      // Merge saved settings with defaults
      const mergedCategories = defaultCategories.map(category => ({
        ...category,
        events: category.events.map(event => ({
          ...event,
          channels: settings.events?.[event.id] || event.channels
        }))
      }));
      
      setCategories(mergedCategories);
      setGlobalChannels(settings.globalChannels || globalChannels);
    } catch (error) {
      showToast('Failed to load notification settings', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      
      // Build settings object
      const events: Record<string, NotificationChannel> = {};
      categories.forEach(category => {
        category.events.forEach(event => {
          events[event.id] = event.channels;
        });
      });
      
      await settingsApi.updateNotificationSettings({
        globalChannels,
        events
      });
      
      showToast('Notification settings saved', 'success');
    } catch (error) {
      showToast('Failed to save settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  const toggleCategory = (categoryId: string) => {
    setExpandedCategories(prev => {
      const next = new Set(prev);
      if (next.has(categoryId)) {
        next.delete(categoryId);
      } else {
        next.add(categoryId);
      }
      return next;
    });
  };

  const updateEventChannel = (
    categoryId: string,
    eventId: string,
    channel: keyof NotificationChannel,
    value: boolean
  ) => {
    setCategories(prev => prev.map(category => {
      if (category.id !== categoryId) return category;
      return {
        ...category,
        events: category.events.map(event => {
          if (event.id !== eventId || event.required) return event;
          return {
            ...event,
            channels: { ...event.channels, [channel]: value }
          };
        })
      };
    }));
  };

  const toggleAllInCategory = (categoryId: string, channel: keyof NotificationChannel, value: boolean) => {
    setCategories(prev => prev.map(category => {
      if (category.id !== categoryId) return category;
      return {
        ...category,
        events: category.events.map(event => {
          if (event.required) return event;
          return {
            ...event,
            channels: { ...event.channels, [channel]: value }
          };
        })
      };
    }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="animate-spin text-violet-600" size={32} />
      </div>
    );
  }

  return (
    <div className="max-w-4xl">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-xl font-bold text-gray-900">Notification Preferences</h2>
        <p className="text-gray-500 mt-1">
          Choose how you want to be notified about important events
        </p>
      </div>

      {/* Global Channel Toggles */}
      <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
        <h3 className="font-semibold text-gray-900 mb-4">Notification Channels</h3>
        <div className="grid grid-cols-4 gap-4">
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-3">
              <Mail className="text-gray-400" size={20} />
              <span className="font-medium">Email</span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={globalChannels.email}
                onChange={(e) => setGlobalChannels(prev => ({ ...prev, email: e.target.checked }))}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-violet-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-violet-600"></div>
            </label>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-3">
              <Bell className="text-gray-400" size={20} />
              <span className="font-medium">Push</span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={globalChannels.push}
                onChange={(e) => setGlobalChannels(prev => ({ ...prev, push: e.target.checked }))}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-violet-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-violet-600"></div>
            </label>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-3">
              <Smartphone className="text-gray-400" size={20} />
              <span className="font-medium">SMS</span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={globalChannels.sms}
                onChange={(e) => setGlobalChannels(prev => ({ ...prev, sms: e.target.checked }))}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-violet-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-violet-600"></div>
            </label>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-3">
              <MessageSquare className="text-gray-400" size={20} />
              <span className="font-medium">In-App</span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={globalChannels.in_app}
                onChange={(e) => setGlobalChannels(prev => ({ ...prev, in_app: e.target.checked }))}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-violet-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-violet-600"></div>
            </label>
          </div>
        </div>
      </div>

      {/* Event Categories */}
      <div className="space-y-4">
        {categories.map(category => {
          const Icon = category.icon;
          const isExpanded = expandedCategories.has(category.id);

          return (
            <div key={category.id} className="bg-white rounded-xl shadow-sm overflow-hidden">
              {/* Category Header */}
              <button
                onClick={() => toggleCategory(category.id)}
                className="w-full flex items-center justify-between p-4 hover:bg-gray-50"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-violet-100 rounded-lg">
                    <Icon className="text-violet-600" size={20} />
                  </div>
                  <div className="text-left">
                    <h3 className="font-semibold text-gray-900">{category.name}</h3>
                    <p className="text-sm text-gray-500">{category.description}</p>
                  </div>
                </div>
                {isExpanded ? (
                  <ChevronDown className="text-gray-400" size={20} />
                ) : (
                  <ChevronRight className="text-gray-400" size={20} />
                )}
              </button>

              {/* Event List */}
              {isExpanded && (
                <div className="border-t">
                  {/* Header Row */}
                  <div className="grid grid-cols-12 gap-4 px-4 py-2 bg-gray-50 text-xs font-medium text-gray-500 uppercase">
                    <div className="col-span-4">Event</div>
                    <div className="col-span-2 text-center">Email</div>
                    <div className="col-span-2 text-center">Push</div>
                    <div className="col-span-2 text-center">SMS</div>
                    <div className="col-span-2 text-center">In-App</div>
                  </div>

                  {/* Events */}
                  {category.events.map(event => (
                    <div
                      key={event.id}
                      className="grid grid-cols-12 gap-4 px-4 py-3 border-t items-center"
                    >
                      <div className="col-span-4">
                        <p className="font-medium text-gray-900">{event.name}</p>
                        <p className="text-sm text-gray-500">{event.description}</p>
                      </div>
                      
                      {(['email', 'push', 'sms', 'in_app'] as const).map(channel => (
                        <div key={channel} className="col-span-2 flex justify-center">
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input
                              type="checkbox"
                              checked={event.channels[channel] && globalChannels[channel]}
                              onChange={(e) => updateEventChannel(category.id, event.id, channel, e.target.checked)}
                              disabled={event.required || !globalChannels[channel]}
                              className="sr-only peer"
                            />
                            <div className={`
                              w-9 h-5 rounded-full peer
                              ${!globalChannels[channel] ? 'bg-gray-100' : 'bg-gray-200'}
                              peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-violet-300
                              peer-checked:after:translate-x-full peer-checked:after:border-white
                              after:content-[''] after:absolute after:top-[2px] after:left-[2px]
                              after:bg-white after:border-gray-300 after:border after:rounded-full
                              after:h-4 after:w-4 after:transition-all
                              peer-checked:bg-violet-600
                              peer-disabled:opacity-50 peer-disabled:cursor-not-allowed
                            `}></div>
                          </label>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Save Button */}
      <div className="mt-8 flex justify-end">
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-6 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50 flex items-center gap-2"
        >
          {saving ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <Check size={18} />
          )}
          Save Changes
        </button>
      </div>
    </div>
  );
};

export default NotificationSettings;
