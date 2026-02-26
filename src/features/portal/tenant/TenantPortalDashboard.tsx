// Tenant Portal - Dashboard
// src/features/portal/tenant/TenantPortalDashboard.tsx

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardHeader } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import { Badge } from '../../../components/ui/Badge';
import { formatCurrency, formatDate, formatRelativeTime } from '../../../lib/utils';

interface TenantDashboardData {
  tenant: {
    id: string;
    name: string;
    email: string;
    unit_number: string;
    property_name: string;
    property_address: string;
    lease_end: string;
    balance: number;
    next_payment_due: string;
    next_payment_amount: number;
  };
  recent_payments: Array<{
    id: string;
    amount: number;
    date: string;
    status: string;
    method: string;
  }>;
  maintenance_requests: Array<{
    id: string;
    title: string;
    status: string;
    created_at: string;
  }>;
  announcements: Array<{
    id: string;
    title: string;
    message: string;
    created_at: string;
    priority: string;
  }>;
  documents: Array<{
    id: string;
    name: string;
    type: string;
    uploaded_at: string;
  }>;
}

export function TenantPortalDashboard() {
  const [data, setData] = useState<TenantDashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load tenant portal data
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      // API call would go here
      // Demo data
      setData({
        tenant: {
          id: '1',
          name: 'John Smith',
          email: 'john.smith@email.com',
          unit_number: '101',
          property_name: 'Sunset Apartments',
          property_address: '456 Sunset Blvd, San Francisco, CA 94102',
          lease_end: '2026-08-31',
          balance: 0,
          next_payment_due: '2026-02-01',
          next_payment_amount: 2100,
        },
        recent_payments: [
          { id: '1', amount: 2100, date: '2026-01-01', status: 'completed', method: 'ACH' },
          { id: '2', amount: 2100, date: '2025-12-01', status: 'completed', method: 'ACH' },
          { id: '3', amount: 2100, date: '2025-11-01', status: 'completed', method: 'Card' },
        ],
        maintenance_requests: [
          { id: '1', title: 'Leaky faucet in bathroom', status: 'in_progress', created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() },
          { id: '2', title: 'AC not cooling properly', status: 'completed', created_at: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString() },
        ],
        announcements: [
          { id: '1', title: 'Pool Maintenance Notice', message: 'The pool will be closed for maintenance on Feb 15-16.', created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), priority: 'normal' },
          { id: '2', title: 'Rent Payment Reminder', message: 'Rent is due on the 1st of each month. Late fees apply after the 5th.', created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), priority: 'high' },
        ],
        documents: [
          { id: '1', name: 'Lease Agreement', type: 'lease', uploaded_at: '2025-08-15' },
          { id: '2', name: 'Move-In Inspection', type: 'inspection', uploaded_at: '2025-09-01' },
          { id: '3', name: 'Renters Insurance', type: 'insurance', uploaded_at: '2025-09-01' },
        ],
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  const daysUntilPayment = Math.ceil((new Date(data.tenant.next_payment_due).getTime() - Date.now()) / (1000 * 60 * 60 * 24));

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">P</span>
              </div>
              <div>
                <h1 className="font-semibold text-gray-900">Tenant Portal</h1>
                <p className="text-xs text-gray-500">{data.tenant.property_name}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600">Welcome, {data.tenant.name}</span>
              <Button variant="ghost" size="sm">Sign Out</Button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-8">
            {[
              { label: 'Dashboard', href: '/portal', active: true },
              { label: 'Payments', href: '/portal/payments' },
              { label: 'Maintenance', href: '/portal/maintenance' },
              { label: 'Documents', href: '/portal/documents' },
              { label: 'Messages', href: '/portal/messages' },
              { label: 'Profile', href: '/portal/profile' },
            ].map((item) => (
              <Link
                key={item.href}
                to={item.href}
                className={`py-4 text-sm font-medium border-b-2 ${
                  item.active
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl p-6 mb-8 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-1">Welcome back, {data.tenant.name.split(' ')[0]}!</h2>
              <p className="text-blue-100">
                Unit {data.tenant.unit_number} • {data.tenant.property_name}
              </p>
            </div>
            <div className="text-right">
              <p className="text-blue-100 text-sm">Next Payment Due</p>
              <p className="text-3xl font-bold">{formatCurrency(data.tenant.next_payment_amount)}</p>
              <p className="text-blue-100 text-sm">
                {daysUntilPayment > 0 ? `in ${daysUntilPayment} days` : 'Due today'}
              </p>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Pay Rent', icon: '💳', href: '/portal/payments/pay', color: 'bg-green-100 text-green-700' },
            { label: 'Request Maintenance', icon: '🔧', href: '/portal/maintenance/new', color: 'bg-yellow-100 text-yellow-700' },
            { label: 'View Lease', icon: '📄', href: '/portal/documents', color: 'bg-blue-100 text-blue-700' },
            { label: 'Contact Us', icon: '💬', href: '/portal/messages', color: 'bg-purple-100 text-purple-700' },
          ].map((action) => (
            <Link
              key={action.href}
              to={action.href}
              className={`${action.color} rounded-xl p-4 flex flex-col items-center gap-2 hover:opacity-80 transition-opacity`}
            >
              <span className="text-2xl">{action.icon}</span>
              <span className="font-medium">{action.label}</span>
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Account Summary */}
            <Card>
              <CardHeader title="Account Summary" />
              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-2xl font-bold text-gray-900">{formatCurrency(data.tenant.balance)}</p>
                  <p className="text-sm text-gray-500">Current Balance</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-2xl font-bold text-gray-900">{formatDate(data.tenant.next_payment_due)}</p>
                  <p className="text-sm text-gray-500">Next Due Date</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-2xl font-bold text-gray-900">{formatDate(data.tenant.lease_end)}</p>
                  <p className="text-sm text-gray-500">Lease Ends</p>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t flex justify-between items-center">
                <div>
                  <p className="text-sm text-gray-500">Auto-Pay Status</p>
                  <p className="font-medium text-green-600">✓ Enabled (Bank Account ****1234)</p>
                </div>
                <Button variant="outline" size="sm">Manage Auto-Pay</Button>
              </div>
            </Card>

            {/* Recent Payments */}
            <Card>
              <CardHeader title="Recent Payments" action={<Link to="/portal/payments" className="text-sm text-blue-600">View All</Link>} />
              <div className="divide-y">
                {data.recent_payments.map((payment) => (
                  <div key={payment.id} className="py-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                        <span className="text-green-600">✓</span>
                      </div>
                      <div>
                        <p className="font-medium">{formatCurrency(payment.amount)}</p>
                        <p className="text-sm text-gray-500">{payment.method} • {formatDate(payment.date)}</p>
                      </div>
                    </div>
                    <Badge variant="success">Paid</Badge>
                  </div>
                ))}
              </div>
            </Card>

            {/* Maintenance Requests */}
            <Card>
              <CardHeader 
                title="Maintenance Requests" 
                action={<Link to="/portal/maintenance" className="text-sm text-blue-600">View All</Link>} 
              />
              {data.maintenance_requests.length > 0 ? (
                <div className="divide-y">
                  {data.maintenance_requests.map((request) => (
                    <div key={request.id} className="py-3 flex items-center justify-between">
                      <div>
                        <p className="font-medium">{request.title}</p>
                        <p className="text-sm text-gray-500">{formatRelativeTime(request.created_at)}</p>
                      </div>
                      <Badge variant={request.status === 'completed' ? 'success' : 'warning'}>
                        {request.status === 'in_progress' ? 'In Progress' : 'Completed'}
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-4">No maintenance requests</p>
              )}
              <div className="mt-4 pt-4 border-t">
                <Button className="w-full">+ Submit New Request</Button>
              </div>
            </Card>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Announcements */}
            <Card>
              <CardHeader title="Announcements" />
              <div className="space-y-4">
                {data.announcements.map((announcement) => (
                  <div key={announcement.id} className={`p-3 rounded-lg ${announcement.priority === 'high' ? 'bg-red-50 border border-red-200' : 'bg-gray-50'}`}>
                    <div className="flex items-start gap-2">
                      {announcement.priority === 'high' && <span>🚨</span>}
                      <div>
                        <p className="font-medium text-sm">{announcement.title}</p>
                        <p className="text-sm text-gray-600 mt-1">{announcement.message}</p>
                        <p className="text-xs text-gray-400 mt-2">{formatRelativeTime(announcement.created_at)}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Documents */}
            <Card>
              <CardHeader title="Documents" action={<Link to="/portal/documents" className="text-sm text-blue-600">View All</Link>} />
              <div className="space-y-2">
                {data.documents.map((doc) => (
                  <div key={doc.id} className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg cursor-pointer">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <span>📄</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{doc.name}</p>
                      <p className="text-xs text-gray-500">{formatDate(doc.uploaded_at)}</p>
                    </div>
                    <Button variant="ghost" size="sm">↓</Button>
                  </div>
                ))}
              </div>
            </Card>

            {/* Property Info */}
            <Card>
              <CardHeader title="Property Info" />
              <div className="space-y-3 text-sm">
                <div>
                  <p className="text-gray-500">Address</p>
                  <p className="font-medium">{data.tenant.property_address}</p>
                </div>
                <div>
                  <p className="text-gray-500">Emergency Maintenance</p>
                  <p className="font-medium">(415) 555-0199</p>
                </div>
                <div>
                  <p className="text-gray-500">Office Hours</p>
                  <p className="font-medium">Mon-Fri 9am-5pm</p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}

export default TenantPortalDashboard;
