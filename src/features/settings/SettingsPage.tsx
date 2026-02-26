// Settings Pages
// src/features/settings/SettingsPage.tsx

import { useState } from 'react';
import { Routes, Route, NavLink, useNavigate } from 'react-router-dom';
import { PageHeader } from '../../components/layout/Layout';
import { Card, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useAuthStore } from '../../store/authStore';
import { authApi } from '../../api/endpoints';
import { cn, getInitials } from '../../lib/utils';

const settingsNav = [
  { name: 'Profile', href: '/settings/profile' },
  { name: 'Organization', href: '/settings/organization' },
  { name: 'Security', href: '/settings/security' },
  { name: 'Notifications', href: '/settings/notifications' },
  { name: 'Billing', href: '/settings/billing' },
  { name: 'Integrations', href: '/settings/integrations' },
];

export function SettingsPage() {
  return (
    <div>
      <PageHeader title="Settings" description="Manage your account and organization settings" />
      
      <div className="flex gap-8">
        {/* Settings Navigation */}
        <nav className="w-48 flex-shrink-0">
          <ul className="space-y-1">
            {settingsNav.map((item) => (
              <li key={item.href}>
                <NavLink
                  to={item.href}
                  className={({ isActive }) =>
                    cn(
                      'block px-4 py-2 rounded-lg text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    )
                  }
                >
                  {item.name}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* Settings Content */}
        <div className="flex-1 max-w-2xl">
          <Routes>
            <Route path="profile" element={<ProfileSettings />} />
            <Route path="organization" element={<OrganizationSettings />} />
            <Route path="security" element={<SecuritySettings />} />
            <Route path="notifications" element={<NotificationSettings />} />
            <Route path="billing" element={<BillingSettings />} />
            <Route path="integrations" element={<IntegrationSettings />} />
            <Route path="*" element={<ProfileSettings />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}

// Profile Settings
function ProfileSettings() {
  const { user, setUser } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    email: user?.email || '',
    phone: user?.phone || '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);
    try {
      const updated = await authApi.updateProfile(formData);
      setUser(updated);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      console.error('Failed to update profile:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader title="Profile Information" description="Update your personal information" />
        
        {success && (
          <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm">
            Profile updated successfully!
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Avatar */}
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xl font-semibold">
              {user ? getInitials(user.first_name, user.last_name) : 'U'}
            </div>
            <div>
              <Button variant="outline" size="sm" type="button">Change Photo</Button>
              <p className="text-xs text-gray-500 mt-1">JPG, PNG up to 5MB</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="First Name"
              value={formData.first_name}
              onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
              required
            />
            <Input
              label="Last Name"
              value={formData.last_name}
              onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
              required
            />
          </div>

          <Input
            label="Email"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            required
          />

          <Input
            label="Phone"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          />

          <div className="flex justify-end">
            <Button type="submit" loading={loading}>Save Changes</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

// Organization Settings
function OrganizationSettings() {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: 'Demo Property Management',
    email: 'admin@demoproperties.com',
    phone: '555-123-4567',
    address: '123 Main Street',
    city: 'San Francisco',
    state: 'CA',
    zip: '94102',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // API call would go here
    await new Promise(resolve => setTimeout(resolve, 500));
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader title="Organization Details" description="Manage your company information" />
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Company Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
            <Input
              label="Phone"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
          </div>

          <Input
            label="Address"
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
          />

          <div className="grid grid-cols-3 gap-4">
            <Input
              label="City"
              value={formData.city}
              onChange={(e) => setFormData({ ...formData, city: e.target.value })}
            />
            <Input
              label="State"
              value={formData.state}
              onChange={(e) => setFormData({ ...formData, state: e.target.value })}
              maxLength={2}
            />
            <Input
              label="ZIP"
              value={formData.zip}
              onChange={(e) => setFormData({ ...formData, zip: e.target.value })}
            />
          </div>

          <div className="flex justify-end">
            <Button type="submit" loading={loading}>Save Changes</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

// Security Settings
function SecuritySettings() {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    current_password: '',
    new_password: '',
    confirm_password: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.new_password !== formData.confirm_password) {
      alert('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      await authApi.changePassword(formData.current_password, formData.new_password);
      setFormData({ current_password: '', new_password: '', confirm_password: '' });
      alert('Password changed successfully');
    } catch (error) {
      console.error('Failed to change password:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader title="Change Password" description="Update your password regularly to keep your account secure" />
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Current Password"
            type="password"
            value={formData.current_password}
            onChange={(e) => setFormData({ ...formData, current_password: e.target.value })}
            required
          />
          <Input
            label="New Password"
            type="password"
            value={formData.new_password}
            onChange={(e) => setFormData({ ...formData, new_password: e.target.value })}
            hint="Minimum 8 characters"
            required
          />
          <Input
            label="Confirm New Password"
            type="password"
            value={formData.confirm_password}
            onChange={(e) => setFormData({ ...formData, confirm_password: e.target.value })}
            required
          />
          <div className="flex justify-end">
            <Button type="submit" loading={loading}>Update Password</Button>
          </div>
        </form>
      </Card>

      <Card>
        <CardHeader title="Two-Factor Authentication" description="Add an extra layer of security to your account" />
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium">Status: <span className="text-red-600">Disabled</span></p>
            <p className="text-sm text-gray-500">Protect your account with 2FA</p>
          </div>
          <Button variant="outline">Enable 2FA</Button>
        </div>
      </Card>

      <Card>
        <CardHeader title="Active Sessions" description="Manage your active login sessions" />
        <div className="space-y-4">
          <div className="flex items-center justify-between py-3 border-b">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                💻
              </div>
              <div>
                <p className="font-medium">Chrome on MacOS</p>
                <p className="text-sm text-gray-500">San Francisco, CA • Current session</p>
              </div>
            </div>
            <Badge variant="success">Active</Badge>
          </div>
        </div>
      </Card>
    </div>
  );
}

// Notification Settings
function NotificationSettings() {
  const [settings, setSettings] = useState({
    email_payments: true,
    email_maintenance: true,
    email_leases: true,
    email_leads: false,
    push_payments: true,
    push_maintenance: true,
    push_leases: false,
    push_leads: false,
  });

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader title="Email Notifications" description="Choose what you want to be notified about via email" />
        <div className="space-y-4">
          {[
            { key: 'email_payments', label: 'Payment received', description: 'Get notified when a payment is received' },
            { key: 'email_maintenance', label: 'Maintenance updates', description: 'Work order created or updated' },
            { key: 'email_leases', label: 'Lease events', description: 'Lease expirations and renewals' },
            { key: 'email_leads', label: 'New leads', description: 'When a new lead is created' },
          ].map((item) => (
            <div key={item.key} className="flex items-center justify-between py-2">
              <div>
                <p className="font-medium">{item.label}</p>
                <p className="text-sm text-gray-500">{item.description}</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings[item.key as keyof typeof settings]}
                  onChange={(e) => setSettings({ ...settings, [item.key]: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

// Billing Settings
function BillingSettings() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader title="Current Plan" description="You're on the Professional plan" />
        <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
          <div>
            <p className="text-lg font-semibold text-blue-900">Professional</p>
            <p className="text-blue-700">$99/month • Up to 500 units</p>
          </div>
          <Button variant="outline">Change Plan</Button>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-4 text-center">
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-2xl font-bold">72</p>
            <p className="text-sm text-gray-500">Units Used</p>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-2xl font-bold">3</p>
            <p className="text-sm text-gray-500">Properties</p>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-2xl font-bold">5</p>
            <p className="text-sm text-gray-500">Team Members</p>
          </div>
        </div>
      </Card>

      <Card>
        <CardHeader title="Payment Method" />
        <div className="flex items-center justify-between p-4 border rounded-lg">
          <div className="flex items-center gap-3">
            <div className="w-12 h-8 bg-gray-100 rounded flex items-center justify-center text-xs font-bold">
              VISA
            </div>
            <div>
              <p className="font-medium">•••• •••• •••• 4242</p>
              <p className="text-sm text-gray-500">Expires 12/2026</p>
            </div>
          </div>
          <Button variant="outline" size="sm">Update</Button>
        </div>
      </Card>

      <Card>
        <CardHeader title="Billing History" />
        <table className="w-full">
          <thead>
            <tr className="border-b">
              <th className="text-left py-2 text-sm text-gray-500">Date</th>
              <th className="text-left py-2 text-sm text-gray-500">Description</th>
              <th className="text-right py-2 text-sm text-gray-500">Amount</th>
              <th className="text-right py-2 text-sm text-gray-500"></th>
            </tr>
          </thead>
          <tbody>
            {[
              { date: 'Jan 1, 2026', desc: 'Professional Plan', amount: '$99.00' },
              { date: 'Dec 1, 2025', desc: 'Professional Plan', amount: '$99.00' },
              { date: 'Nov 1, 2025', desc: 'Professional Plan', amount: '$99.00' },
            ].map((item, i) => (
              <tr key={i} className="border-b last:border-0">
                <td className="py-3 text-sm">{item.date}</td>
                <td className="py-3 text-sm">{item.desc}</td>
                <td className="py-3 text-sm text-right">{item.amount}</td>
                <td className="py-3 text-sm text-right">
                  <a href="#" className="text-blue-600 hover:text-blue-700">Download</a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

// Integration Settings
function IntegrationSettings() {
  const integrations = [
    { name: 'Stripe', description: 'Accept online payments', status: 'connected', icon: '💳' },
    { name: 'QuickBooks', description: 'Sync accounting data', status: 'disconnected', icon: '📊' },
    { name: 'Zillow', description: 'Sync rental listings', status: 'disconnected', icon: '🏠' },
    { name: 'DocuSign', description: 'Digital lease signing', status: 'disconnected', icon: '✍️' },
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader title="Connected Apps" description="Manage your third-party integrations" />
        <div className="space-y-4">
          {integrations.map((integration) => (
            <div key={integration.name} className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center text-xl">
                  {integration.icon}
                </div>
                <div>
                  <p className="font-medium">{integration.name}</p>
                  <p className="text-sm text-gray-500">{integration.description}</p>
                </div>
              </div>
              {integration.status === 'connected' ? (
                <Button variant="outline" size="sm">Disconnect</Button>
              ) : (
                <Button size="sm">Connect</Button>
              )}
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <CardHeader title="API Access" description="Manage API keys for custom integrations" />
        <div className="p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium">API Key</p>
            <Button variant="ghost" size="sm">Copy</Button>
          </div>
          <code className="text-sm text-gray-600 bg-gray-100 p-2 rounded block">
            pk_live_••••••••••••••••••••••••
          </code>
        </div>
        <div className="mt-4">
          <Button variant="outline" size="sm">Generate New Key</Button>
        </div>
      </Card>
    </div>
  );
}

// Simple Badge component import
function Badge({ children, variant = 'gray' }: { children: React.ReactNode; variant?: string }) {
  const variants: Record<string, string> = {
    success: 'bg-green-100 text-green-800',
    gray: 'bg-gray-100 text-gray-800',
  };
  return (
    <span className={`px-2 py-1 text-xs font-medium rounded-full ${variants[variant] || variants.gray}`}>
      {children}
    </span>
  );
}

export default SettingsPage;
