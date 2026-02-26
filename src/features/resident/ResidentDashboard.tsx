// Resident Portal Dashboard
// frontend/src/features/resident/ResidentDashboard.tsx

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Home,
  DollarSign,
  Wrench,
  Calendar,
  MessageSquare,
  Package,
  FileText,
  Bell,
  ChevronRight,
  CreditCard,
  Clock,
  CheckCircle,
  AlertTriangle,
  AlertCircle,
  Star,
  MapPin,
  Phone,
  Mail,
  Users,
  Gift,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import api from '../../services/api';

const ResidentDashboard: React.FC = () => {
  const queryClient = useQueryClient();

  // Fetch resident dashboard data
  const { data: dashboard, isLoading } = useQuery({
    queryKey: ['resident-dashboard'],
    queryFn: () => api.get('/resident/dashboard').then(r => r.data)
  });

  // Fetch announcements
  const { data: announcements } = useQuery({
    queryKey: ['resident-announcements'],
    queryFn: () => api.get('/resident/announcements', { params: { limit: 3 } }).then(r => r.data)
  });

  // Fetch upcoming events
  const { data: events } = useQuery({
    queryKey: ['resident-events'],
    queryFn: () => api.get('/resident/events').then(r => r.data)
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  if (!dashboard?.has_active_lease) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center">
          <Home className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900">No Active Lease</h2>
          <p className="text-gray-500 mt-2">Please contact management for assistance.</p>
        </div>
      </div>
    );
  }

  const { tenant, lease, property, balance, alerts, renewal_offer } = dashboard;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-700 via-purple-600 to-indigo-600 text-white">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-200">Welcome back,</p>
              <h1 className="text-2xl font-bold">{tenant.name}</h1>
            </div>
            <div className="flex items-center space-x-3">
              <button className="p-2 bg-white/10 rounded-full hover:bg-white/20 relative">
                <Bell className="h-5 w-5" />
                {(alerts.unread_messages > 0 || alerts.packages_waiting > 0) && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-xs flex items-center justify-center">
                    {alerts.unread_messages + alerts.packages_waiting}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Property Card */}
          <div className="mt-6 bg-white/10 backdrop-blur rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-white/20 rounded-lg">
                  <Home className="h-6 w-6" />
                </div>
                <div>
                  <p className="font-semibold">{property.name}</p>
                  <p className="text-sm text-purple-200">Unit {lease.unit_number}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-purple-200">Monthly Rent</p>
                <p className="text-xl font-bold">${lease.rent_amount.toLocaleString()}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6 -mt-4">
        {/* Alert Cards */}
        {(alerts.renewal_offer_pending || alerts.lease_expiring_soon || balance.is_late) && (
          <div className="space-y-3 mb-6">
            {renewal_offer && (
              <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Gift className="h-6 w-6 text-green-600" />
                  <div>
                    <p className="font-medium text-green-900">Renewal Offer Available!</p>
                    <p className="text-sm text-green-700">Renew your lease and save</p>
                  </div>
                </div>
                <a href="/resident/renewal" className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
                  View Offer
                </a>
              </div>
            )}

            {alerts.lease_expiring_soon && !renewal_offer && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <AlertTriangle className="h-6 w-6 text-amber-600" />
                  <div>
                    <p className="font-medium text-amber-900">Lease Expiring Soon</p>
                    <p className="text-sm text-amber-700">{lease.days_until_end} days remaining</p>
                  </div>
                </div>
                <a href="/resident/contact" className="text-amber-700 hover:text-amber-800 font-medium">
                  Contact Office
                </a>
              </div>
            )}

            {balance.is_late && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <AlertCircle className="h-6 w-6 text-red-600" />
                  <div>
                    <p className="font-medium text-red-900">Payment Past Due</p>
                    <p className="text-sm text-red-700">Late fee may apply</p>
                  </div>
                </div>
                <a href="/resident/pay" className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">
                  Pay Now
                </a>
              </div>
            )}
          </div>
        )}

        {/* Balance Card */}
        <div className="bg-white rounded-xl shadow-sm border p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Account Balance</h2>
            <a href="/resident/payments" className="text-sm text-purple-600 hover:text-purple-700">
              View History
            </a>
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <p className={`text-3xl font-bold ${balance.balance > 0 ? 'text-gray-900' : 'text-green-600'}`}>
                ${balance.balance.toLocaleString()}
              </p>
              {balance.balance > 0 && (
                <p className="text-sm text-gray-500 mt-1">
                  Due by {new Date(balance.next_due_date).toLocaleDateString()}
                </p>
              )}
              {balance.balance === 0 && (
                <p className="text-sm text-green-600 mt-1 flex items-center">
                  <CheckCircle className="h-4 w-4 mr-1" />
                  All caught up!
                </p>
              )}
            </div>
            {balance.balance > 0 && (
              <a
                href="/resident/pay"
                className="px-6 py-3 bg-purple-600 text-white rounded-xl hover:bg-purple-700 transition flex items-center space-x-2"
              >
                <CreditCard className="h-5 w-5" />
                <span>Pay Now</span>
              </a>
            )}
          </div>

          {balance.autopay_enabled && (
            <div className="mt-4 pt-4 border-t flex items-center text-sm text-green-600">
              <CheckCircle className="h-4 w-4 mr-2" />
              AutoPay is enabled
            </div>
          )}
        </div>

        {/* Quick Actions Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <QuickActionCard
            icon={CreditCard}
            label="Pay Rent"
            href="/resident/pay"
            color="green"
            badge={balance.balance > 0 ? '$' + balance.balance : undefined}
          />
          <QuickActionCard
            icon={Wrench}
            label="Maintenance"
            href="/resident/maintenance"
            color="blue"
            badge={alerts.open_work_orders > 0 ? alerts.open_work_orders.toString() : undefined}
          />
          <QuickActionCard
            icon={Package}
            label="Packages"
            href="/resident/packages"
            color="amber"
            badge={alerts.packages_waiting > 0 ? alerts.packages_waiting.toString() : undefined}
          />
          <QuickActionCard
            icon={Calendar}
            label="Amenities"
            href="/resident/amenities"
            color="purple"
          />
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Maintenance Requests */}
          <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
            <div className="p-4 border-b flex items-center justify-between">
              <h3 className="font-semibold text-gray-900 flex items-center">
                <Wrench className="h-5 w-5 text-blue-600 mr-2" />
                Maintenance
              </h3>
              <a href="/resident/maintenance" className="text-sm text-purple-600 hover:text-purple-700">
                View All
              </a>
            </div>
            <div className="p-4">
              {alerts.open_work_orders > 0 ? (
                <div className="space-y-3">
                  {/* Would map over actual requests */}
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">Leaky Faucet</p>
                      <p className="text-sm text-gray-500">Submitted 2 days ago</p>
                    </div>
                    <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
                      In Progress
                    </span>
                  </div>
                </div>
              ) : (
                <div className="text-center py-6">
                  <CheckCircle className="h-10 w-10 text-green-500 mx-auto mb-2" />
                  <p className="text-gray-500">No open requests</p>
                </div>
              )}
              <a
                href="/resident/maintenance/new"
                className="mt-4 block w-full text-center py-2 border-2 border-dashed border-gray-200 rounded-lg text-gray-500 hover:border-purple-300 hover:text-purple-600 transition"
              >
                + Submit New Request
              </a>
            </div>
          </div>

          {/* Community Events */}
          <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
            <div className="p-4 border-b flex items-center justify-between">
              <h3 className="font-semibold text-gray-900 flex items-center">
                <Users className="h-5 w-5 text-purple-600 mr-2" />
                Community Events
              </h3>
              <a href="/resident/community" className="text-sm text-purple-600 hover:text-purple-700">
                View All
              </a>
            </div>
            <div className="p-4">
              {events && events.length > 0 ? (
                <div className="space-y-3">
                  {events.slice(0, 2).map((event: any) => (
                    <div key={event.id} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                      <div className="flex-shrink-0 w-12 h-12 bg-purple-100 rounded-lg flex flex-col items-center justify-center">
                        <span className="text-xs text-purple-600 font-medium">
                          {new Date(event.event_date).toLocaleDateString('en-US', { month: 'short' })}
                        </span>
                        <span className="text-lg font-bold text-purple-700">
                          {new Date(event.event_date).getDate()}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{event.title}</p>
                        <p className="text-sm text-gray-500">{event.location}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6">
                  <Calendar className="h-10 w-10 text-gray-300 mx-auto mb-2" />
                  <p className="text-gray-500">No upcoming events</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Announcements */}
        {announcements && announcements.length > 0 && (
          <div className="mt-6 bg-white rounded-xl shadow-sm border overflow-hidden">
            <div className="p-4 border-b flex items-center justify-between">
              <h3 className="font-semibold text-gray-900 flex items-center">
                <Bell className="h-5 w-5 text-amber-600 mr-2" />
                Announcements
              </h3>
              <a href="/resident/announcements" className="text-sm text-purple-600 hover:text-purple-700">
                View All
              </a>
            </div>
            <div className="divide-y">
              {announcements.map((announcement: any) => (
                <div key={announcement.id} className="p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium text-gray-900">{announcement.title}</p>
                      <p className="text-sm text-gray-600 mt-1 line-clamp-2">{announcement.content}</p>
                    </div>
                    {announcement.priority === 'urgent' && (
                      <span className="px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs font-medium">
                        Urgent
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-400 mt-2">
                    {new Date(announcement.created_at).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Contact Card */}
        <div className="mt-6 bg-gradient-to-r from-gray-800 to-gray-900 rounded-xl p-6 text-white">
          <h3 className="font-semibold mb-4">Property Office</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <a href={`tel:${property.office_phone}`} className="flex items-center space-x-3 p-3 bg-white/10 rounded-lg hover:bg-white/20 transition">
              <Phone className="h-5 w-5" />
              <span>{property.office_phone}</span>
            </a>
            <a href={`mailto:${property.office_email}`} className="flex items-center space-x-3 p-3 bg-white/10 rounded-lg hover:bg-white/20 transition">
              <Mail className="h-5 w-5" />
              <span>Email Office</span>
            </a>
            <a href="/resident/messages" className="flex items-center space-x-3 p-3 bg-white/10 rounded-lg hover:bg-white/20 transition">
              <MessageSquare className="h-5 w-5" />
              <span>Message</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

// Quick Action Card Component
const QuickActionCard: React.FC<{
  icon: React.ElementType;
  label: string;
  href: string;
  color: string;
  badge?: string;
}> = ({ icon: Icon, label, href, color, badge }) => {
  const colorClasses: Record<string, string> = {
    green: 'bg-green-100 text-green-600',
    blue: 'bg-blue-100 text-blue-600',
    amber: 'bg-amber-100 text-amber-600',
    purple: 'bg-purple-100 text-purple-600'
  };

  return (
    <a
      href={href}
      className="relative bg-white rounded-xl shadow-sm border p-4 hover:shadow-md transition text-center"
    >
      <div className={`inline-flex p-3 rounded-xl ${colorClasses[color]}`}>
        <Icon className="h-6 w-6" />
      </div>
      <p className="mt-2 text-sm font-medium text-gray-900">{label}</p>
      {badge && (
        <span className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
          {badge}
        </span>
      )}
    </a>
  );
};

export default ResidentDashboard;
