// Tenant Portal Dashboard
// src/features/tenant-portal/TenantDashboard.tsx

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Home,
  DollarSign,
  Wrench,
  FileText,
  MessageSquare,
  Calendar,
  Bell,
  Package,
  AlertCircle,
  ChevronRight,
  CreditCard,
  Clock,
  CheckCircle,
  Users,
  Key,
  Phone,
  Mail,
  MapPin,
  Building
} from 'lucide-react';
import { format, differenceInDays } from 'date-fns';
import { tenantApi } from '../../api/tenantApi';
import { formatCurrency } from '../../utils/formatters';
import { useToast } from '../../hooks/useToast';

interface DashboardData {
  tenant: {
    id: string;
    name: string;
    email: string;
    phone: string;
    move_in_date: string;
  };
  lease: {
    start_date: string;
    end_date: string;
    rent_amount: number;
    status: string;
  };
  unit: {
    unit_number: string;
    bedrooms: number;
    bathrooms: number;
    sqft: number;
  };
  property: {
    name: string;
    address: string;
    phone: string;
    email: string;
    emergency_phone: string;
  };
  financial: {
    current_balance: number;
    next_payment_due: string;
    next_payment_amount: number;
  };
  stats: {
    open_work_orders: number;
    unread_messages: number;
  };
  events: any[];
  announcements: any[];
}

export const TenantDashboard: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const dashboardData = await tenantApi.getDashboard();
      setData(dashboardData);
    } catch (error) {
      showToast('Failed to load dashboard', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-violet-600"></div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="mx-auto text-gray-400 mb-4" size={48} />
          <h2 className="text-xl font-semibold text-gray-900">Unable to load dashboard</h2>
          <button
            onClick={loadDashboard}
            className="mt-4 px-4 py-2 bg-violet-600 text-white rounded-lg"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const daysUntilLeaseEnd = differenceInDays(new Date(data.lease.end_date), new Date());
  const balanceStatus = data.financial.current_balance > 0 ? 'due' : 'paid';

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-violet-600 to-purple-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">Welcome back, {data.tenant.name.split(' ')[0]}!</h1>
              <p className="text-violet-200 mt-1">
                Unit {data.unit.unit_number} at {data.property.name}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <button className="p-2 hover:bg-white/10 rounded-lg relative">
                <Bell size={24} />
                {data.stats.unread_messages > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-xs flex items-center justify-center">
                    {data.stats.unread_messages}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Balance Alert */}
        {data.financial.current_balance > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-amber-100 rounded-lg">
                <AlertCircle className="text-amber-600" size={24} />
              </div>
              <div>
                <p className="font-semibold text-amber-900">
                  Balance Due: {formatCurrency(data.financial.current_balance)}
                </p>
                <p className="text-sm text-amber-700">
                  Payment due {data.financial.next_payment_due 
                    ? format(new Date(data.financial.next_payment_due), 'MMMM d, yyyy')
                    : 'soon'}
                </p>
              </div>
            </div>
            <Link
              to="/tenant/payments"
              className="px-4 py-2 bg-amber-600 text-white rounded-lg font-medium hover:bg-amber-700"
            >
              Pay Now
            </Link>
          </div>
        )}

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Link
            to="/tenant/payments"
            className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition flex items-center gap-4"
          >
            <div className="p-3 bg-emerald-100 rounded-lg">
              <DollarSign className="text-emerald-600" size={24} />
            </div>
            <div>
              <p className="font-semibold text-gray-900">Make Payment</p>
              <p className="text-sm text-gray-500">Pay rent & charges</p>
            </div>
          </Link>

          <Link
            to="/tenant/maintenance"
            className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition flex items-center gap-4"
          >
            <div className="p-3 bg-blue-100 rounded-lg">
              <Wrench className="text-blue-600" size={24} />
            </div>
            <div>
              <p className="font-semibold text-gray-900">Maintenance</p>
              <p className="text-sm text-gray-500">
                {data.stats.open_work_orders} open requests
              </p>
            </div>
          </Link>

          <Link
            to="/tenant/documents"
            className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition flex items-center gap-4"
          >
            <div className="p-3 bg-purple-100 rounded-lg">
              <FileText className="text-purple-600" size={24} />
            </div>
            <div>
              <p className="font-semibold text-gray-900">Documents</p>
              <p className="text-sm text-gray-500">Lease & forms</p>
            </div>
          </Link>

          <Link
            to="/tenant/messages"
            className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition flex items-center gap-4"
          >
            <div className="p-3 bg-pink-100 rounded-lg">
              <MessageSquare className="text-pink-600" size={24} />
            </div>
            <div>
              <p className="font-semibold text-gray-900">Messages</p>
              <p className="text-sm text-gray-500">
                {data.stats.unread_messages} unread
              </p>
            </div>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Payment Summary */}
            <div className="bg-white rounded-xl shadow-sm">
              <div className="px-6 py-4 border-b flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900">Payment Summary</h2>
                <Link to="/tenant/payments" className="text-violet-600 text-sm font-medium hover:underline">
                  View All
                </Link>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-3 gap-6">
                  <div>
                    <p className="text-sm text-gray-500">Monthly Rent</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {formatCurrency(data.lease.rent_amount)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Current Balance</p>
                    <p className={`text-2xl font-bold ${
                      data.financial.current_balance > 0 ? 'text-amber-600' : 'text-emerald-600'
                    }`}>
                      {formatCurrency(data.financial.current_balance)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Next Due</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {data.financial.next_payment_due
                        ? format(new Date(data.financial.next_payment_due), 'MMM d')
                        : 'N/A'}
                    </p>
                  </div>
                </div>

                <div className="mt-6 pt-6 border-t flex gap-3">
                  <Link
                    to="/tenant/payments"
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-violet-600 text-white rounded-lg font-medium hover:bg-violet-700"
                  >
                    <CreditCard size={20} />
                    Make a Payment
                  </Link>
                  <Link
                    to="/tenant/payments/autopay"
                    className="flex items-center justify-center gap-2 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50"
                  >
                    <Clock size={20} />
                    Set Up AutoPay
                  </Link>
                </div>
              </div>
            </div>

            {/* Lease Info */}
            <div className="bg-white rounded-xl shadow-sm">
              <div className="px-6 py-4 border-b flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900">Lease Information</h2>
                <Link to="/tenant/lease" className="text-violet-600 text-sm font-medium hover:underline">
                  View Lease
                </Link>
              </div>
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-sm text-gray-500">Lease Period</p>
                    <p className="font-medium text-gray-900">
                      {format(new Date(data.lease.start_date), 'MMM d, yyyy')} - {format(new Date(data.lease.end_date), 'MMM d, yyyy')}
                    </p>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                    daysUntilLeaseEnd <= 60
                      ? 'bg-amber-100 text-amber-700'
                      : 'bg-emerald-100 text-emerald-700'
                  }`}>
                    {daysUntilLeaseEnd} days remaining
                  </div>
                </div>

                {/* Lease Progress */}
                <div className="relative h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="absolute h-full bg-violet-500 rounded-full"
                    style={{
                      width: `${Math.max(0, Math.min(100, 
                        ((new Date().getTime() - new Date(data.lease.start_date).getTime()) /
                        (new Date(data.lease.end_date).getTime() - new Date(data.lease.start_date).getTime())) * 100
                      ))}%`
                    }}
                  />
                </div>

                {daysUntilLeaseEnd <= 90 && (
                  <div className="mt-4 p-4 bg-violet-50 rounded-lg flex items-center justify-between">
                    <div>
                      <p className="font-medium text-violet-900">Time to Renew!</p>
                      <p className="text-sm text-violet-700">Your lease is expiring soon</p>
                    </div>
                    <Link
                      to="/tenant/lease/renew"
                      className="px-4 py-2 bg-violet-600 text-white rounded-lg text-sm font-medium hover:bg-violet-700"
                    >
                      View Renewal Options
                    </Link>
                  </div>
                )}
              </div>
            </div>

            {/* Announcements */}
            {data.announcements.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm">
                <div className="px-6 py-4 border-b">
                  <h2 className="text-lg font-semibold text-gray-900">Announcements</h2>
                </div>
                <div className="divide-y">
                  {data.announcements.map((announcement, index) => (
                    <div key={index} className="p-4 hover:bg-gray-50">
                      <div className="flex items-start gap-3">
                        <div className="p-2 bg-blue-100 rounded-lg">
                          <Bell className="text-blue-600" size={16} />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-medium text-gray-900">{announcement.title}</h3>
                          <p className="text-sm text-gray-600 mt-1 line-clamp-2">{announcement.content}</p>
                          <p className="text-xs text-gray-400 mt-2">
                            {format(new Date(announcement.created_at), 'MMM d, yyyy')}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Property Info Card */}
            <div className="bg-white rounded-xl shadow-sm">
              <div className="px-6 py-4 border-b">
                <h2 className="text-lg font-semibold text-gray-900">Your Home</h2>
              </div>
              <div className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-3 bg-violet-100 rounded-lg">
                    <Building className="text-violet-600" size={24} />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">Unit {data.unit.unit_number}</p>
                    <p className="text-sm text-gray-500">{data.property.name}</p>
                  </div>
                </div>

                <div className="space-y-3 text-sm">
                  <div className="flex items-center gap-2 text-gray-600">
                    <Home size={16} />
                    <span>{data.unit.bedrooms} BR / {data.unit.bathrooms} BA • {data.unit.sqft} sqft</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600">
                    <MapPin size={16} />
                    <span>{data.property.address}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Info */}
            <div className="bg-white rounded-xl shadow-sm">
              <div className="px-6 py-4 border-b">
                <h2 className="text-lg font-semibold text-gray-900">Contact Us</h2>
              </div>
              <div className="p-6 space-y-4">
                <a
                  href={`tel:${data.property.phone}`}
                  className="flex items-center gap-3 text-gray-700 hover:text-violet-600"
                >
                  <div className="p-2 bg-gray-100 rounded-lg">
                    <Phone size={18} />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Office Phone</p>
                    <p className="font-medium">{data.property.phone}</p>
                  </div>
                </a>

                <a
                  href={`mailto:${data.property.email}`}
                  className="flex items-center gap-3 text-gray-700 hover:text-violet-600"
                >
                  <div className="p-2 bg-gray-100 rounded-lg">
                    <Mail size={18} />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Email</p>
                    <p className="font-medium">{data.property.email}</p>
                  </div>
                </a>

                {data.property.emergency_phone && (
                  <a
                    href={`tel:${data.property.emergency_phone}`}
                    className="flex items-center gap-3 text-red-600"
                  >
                    <div className="p-2 bg-red-100 rounded-lg">
                      <AlertCircle size={18} />
                    </div>
                    <div>
                      <p className="text-sm text-red-500">Emergency</p>
                      <p className="font-medium">{data.property.emergency_phone}</p>
                    </div>
                  </a>
                )}
              </div>
            </div>

            {/* Quick Links */}
            <div className="bg-white rounded-xl shadow-sm">
              <div className="px-6 py-4 border-b">
                <h2 className="text-lg font-semibold text-gray-900">Quick Links</h2>
              </div>
              <div className="divide-y">
                {[
                  { icon: Calendar, label: 'Amenity Reservations', href: '/tenant/amenities' },
                  { icon: Package, label: 'Package Tracking', href: '/tenant/packages' },
                  { icon: Users, label: 'Community Events', href: '/tenant/community' },
                  { icon: Key, label: 'Guest Access', href: '/tenant/guests' }
                ].map((link, index) => (
                  <Link
                    key={index}
                    to={link.href}
                    className="flex items-center justify-between px-6 py-3 hover:bg-gray-50"
                  >
                    <div className="flex items-center gap-3">
                      <link.icon size={18} className="text-gray-400" />
                      <span className="text-gray-700">{link.label}</span>
                    </div>
                    <ChevronRight size={18} className="text-gray-400" />
                  </Link>
                ))}
              </div>
            </div>

            {/* Upcoming Events */}
            {data.events.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm">
                <div className="px-6 py-4 border-b">
                  <h2 className="text-lg font-semibold text-gray-900">Upcoming Events</h2>
                </div>
                <div className="p-4 space-y-3">
                  {data.events.map((event, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg"
                    >
                      <div className="text-center">
                        <div className="text-2xl font-bold text-violet-600">
                          {format(new Date(event.event_date), 'd')}
                        </div>
                        <div className="text-xs text-gray-500">
                          {format(new Date(event.event_date), 'MMM')}
                        </div>
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{event.title}</p>
                        <p className="text-sm text-gray-500">{event.location}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TenantDashboard;
