// Notification Preferences Component
// src/features/settings/NotificationPreferences.tsx

import React, { useState, useEffect } from 'react';
import {
  Bell,
  Mail,
  MessageSquare,
  Smartphone,
  DollarSign,
  Wrench,
  FileText,
  Users,
  Calendar,
  AlertTriangle,
  Loader2,
  Save,
  Check
} from 'lucide-react';
import { settingsApi } from '../../api/settingsApi';
import { useToast } from '../../hooks/useToast';

interface NotificationChannel {
  email: boolean;
  push: boolean;
  sms: boolean;
}

interface NotificationCategory {
  id: string;
  name: string;
  description: string;
  icon: React.ElementType;
  channels: NotificationChannel;
}

interface NotificationSettings {
  categories: NotificationCategory[];
  digest: {
    enabled: boolean;
    frequency: 'daily' | 'weekly' | 'never';
    time: string;
  };
  quiet_hours: {
    enabled: boolean;
    start: string;
    end: string;
  };
}

const defaultCategories: Omit<NotificationCategory, 'channels'>[] = [
  {
    id: 'payments',
    name: 'Payments',
    description: 'Payment received, failed, or overdue notifications',
    icon: DollarSign
  },
  {
    id: 'maintenance',
    name: 'Maintenance',
    description: 'Work order updates, completions, and scheduling',
    icon: Wrench
  },
  {
    id: 'leases',
    name: 'Leases',
    description: 'Lease expirations, renewals, and document updates',
    icon: FileText
  },
  {
    id: 'tenants',
    name: 'Tenants',
    description: 'Move-ins, move-outs, and tenant communications',
    icon: Users
  },
  {
    id: 'applications',
    name: 'Applications',
    description: 'New applications and screening results',
    icon: Calendar
  },
  {
    id: 'alerts',
    name: 'System Alerts',
    description: 'Important system notifications and security alerts',
    icon: AlertTriangle
  }
];

export const NotificationPreferences: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState<NotificationSettings | null>(null);
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const data = await settingsApi.getNotificationPreferences();
      setSettings(data);
    } catch (error) {
      showToast('Failed to load notification settings', 'error');
      // Set default settings
      setSettings({
        categories: defaultCategories.map(cat => ({
          ...cat,
          channels: { email: true, push: true, sms: false }
        })),
        digest: { enabled: false, frequency: 'daily', time: '09:00' },
        quiet_hours: { enabled: false, start: '22:00', end: '07:00' }
      });
    } finally {
      setLoading(false);
    }
  };

  const updateCategoryChannel = (
    categoryId: string,
    channel: keyof NotificationChannel,
    value: boolean
  ) => {
    if (!settings) return;
    
    setSettings(prev => ({
      ...prev!,
      categories: prev!.categories.map(cat =>
        cat.id === categoryId
          ? { ...cat, channels: { ...cat.channels, [channel]: value } }
          : cat
      )
    }));
    setHasChanges(true);
  };

  const toggleAllForChannel = (channel: keyof NotificationChannel, value: boolean) => {
    if (!settings) return;
    
    setSettings(prev => ({
      ...prev!,
      categories: prev!.categories.map(cat => ({
        ...cat,
        channels: { ...cat.channels, [channel]: value }
      }))
    }));
    setHasChanges(true);
  };

  const updateDigest = (field: string, value: any) => {
    if (!settings) return;
    setSettings(prev => ({
      ...prev!,
      digest: { ...prev!.digest, [field]: value }
    }));
    setHasChanges(true);
  };

  const updateQuietHours = (field: string, value: any) => {
    if (!settings) return;
    setSettings(prev => ({
      ...prev!,
      quiet_hours: { ...prev!.quiet_hours, [field]: value }
    }));
    setHasChanges(true);
  };

  const handleSave = async () => {
    if (!settings) return;
    
    try {
      setSaving(true);
      await settingsApi.updateNotificationPreferences(settings);
      showToast('Notification preferences saved', 'success');
      setHasChanges(false);
    } catch (error) {
      showToast('Failed to save preferences', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="animate-spin text-violet-600" size={32} />
      </div>
    );
  }

  if (!settings) return null;

  const allEmailEnabled = settings.categories.every(c => c.channels.email);
  const allPushEnabled = settings.categories.every(c => c.channels.push);
  const allSmsEnabled = settings.categories.every(c => c.channels.sms);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Notification Preferences</h2>
          <p className="text-gray-500 mt-1">Choose how you want to be notified</p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving || !hasChanges}
          className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50 flex items-center gap-2"
        >
          {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
          Save Changes
        </button>
      </div>

      {/* Notification Channels by Category */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="p-6 border-b">
          <h3 className="font-semibold text-gray-900">Notification Categories</h3>
          <p className="text-sm text-gray-500 mt-1">
            Select which notifications you'd like to receive and how
          </p>
        </div>

        {/* Column Headers */}
        <div className="grid grid-cols-12 gap-4 px-6 py-3 bg-gray-50 border-b text-sm font-medium text-gray-500">
          <div className="col-span-6">Category</div>
          <div className="col-span-2 text-center">
            <button
              onClick={() => toggleAllForChannel('email', !allEmailEnabled)}
              className="flex items-center justify-center gap-1 mx-auto hover:text-violet-600"
            >
              <Mail size={16} />
              Email
            </button>
          </div>
          <div className="col-span-2 text-center">
            <button
              onClick={() => toggleAllForChannel('push', !allPushEnabled)}
              className="flex items-center justify-center gap-1 mx-auto hover:text-violet-600"
            >
              <Bell size={16} />
              Push
            </button>
          </div>
          <div className="col-span-2 text-center">
            <button
              onClick={() => toggleAllForChannel('sms', !allSmsEnabled)}
              className="flex items-center justify-center gap-1 mx-auto hover:text-violet-600"
            >
              <Smartphone size={16} />
              SMS
            </button>
          </div>
        </div>

        {/* Category Rows */}
        <div className="divide-y">
          {settings.categories.map(category => {
            const Icon = category.icon;
            return (
              <div key={category.id} className="grid grid-cols-12 gap-4 px-6 py-4 items-center">
                <div className="col-span-6 flex items-center gap-3">
                  <div className="p-2 bg-gray-100 rounded-lg">
                    <Icon size={18} className="text-gray-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{category.name}</p>
                    <p className="text-sm text-gray-500">{category.description}</p>
                  </div>
                </div>
                <div className="col-span-2 flex justify-center">
                  <ToggleSwitch
                    checked={category.channels.email}
                    onChange={(v) => updateCategoryChannel(category.id, 'email', v)}
                  />
                </div>
                <div className="col-span-2 flex justify-center">
                  <ToggleSwitch
                    checked={category.channels.push}
                    onChange={(v) => updateCategoryChannel(category.id, 'push', v)}
                  />
                </div>
                <div className="col-span-2 flex justify-center">
                  <ToggleSwitch
                    checked={category.channels.sms}
                    onChange={(v) => updateCategoryChannel(category.id, 'sms', v)}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Email Digest */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-violet-100 rounded-lg">
              <Mail size={18} className="text-violet-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Email Digest</h3>
              <p className="text-sm text-gray-500">Receive a summary of notifications</p>
            </div>
          </div>
          <ToggleSwitch
            checked={settings.digest.enabled}
            onChange={(v) => updateDigest('enabled', v)}
          />
        </div>

        {settings.digest.enabled && (
          <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Frequency
              </label>
              <select
                value={settings.digest.frequency}
                onChange={(e) => updateDigest('frequency', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Delivery Time
              </label>
              <input
                type="time"
                value={settings.digest.time}
                onChange={(e) => updateDigest('time', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
            </div>
          </div>
        )}
      </div>

      {/* Quiet Hours */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gray-100 rounded-lg">
              <Bell size={18} className="text-gray-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Quiet Hours</h3>
              <p className="text-sm text-gray-500">Pause non-urgent notifications during specific hours</p>
            </div>
          </div>
          <ToggleSwitch
            checked={settings.quiet_hours.enabled}
            onChange={(v) => updateQuietHours('enabled', v)}
          />
        </div>

        {settings.quiet_hours.enabled && (
          <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Start Time
              </label>
              <input
                type="time"
                value={settings.quiet_hours.start}
                onChange={(e) => updateQuietHours('start', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                End Time
              </label>
              <input
                type="time"
                value={settings.quiet_hours.end}
                onChange={(e) => updateQuietHours('end', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Toggle Switch Component
interface ToggleSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

const ToggleSwitch: React.FC<ToggleSwitchProps> = ({
  checked,
  onChange,
  disabled = false
}) => {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`
        relative inline-flex h-6 w-11 items-center rounded-full
        transition-colors focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2
        ${checked ? 'bg-violet-600' : 'bg-gray-200'}
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
      `}
    >
      <span
        className={`
          inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform
          ${checked ? 'translate-x-6' : 'translate-x-1'}
        `}
      />
    </button>
  );
};

export default NotificationPreferences;
