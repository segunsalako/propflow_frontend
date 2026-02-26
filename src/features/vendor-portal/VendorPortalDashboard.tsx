// Vendor Portal Dashboard
// src/features/vendor-portal/VendorPortalDashboard.tsx

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Wrench,
  DollarSign,
  Clock,
  CheckCircle,
  AlertCircle,
  Star,
  Calendar,
  FileText,
  Bell,
  ChevronRight,
  TrendingUp,
  Loader2,
  RefreshCw,
  MapPin,
  Phone,
  User,
  Building,
  Camera,
  Send,
  X
} from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { vendorApi } from '../../api/vendorApi';
import { formatCurrency } from '../../utils/formatters';
import { useToast } from '../../hooks/useToast';

interface DashboardData {
  pending_assignments: number;
  active_work_orders: number;
  completed_this_month: number;
  pending_invoices: number;
  total_revenue_mtd: number;
  average_rating: number;
}

interface WorkOrder {
  id: string;
  work_order_number: string;
  title: string;
  description: string;
  property_name: string;
  property_address: string;
  unit_number?: string;
  category: string;
  priority: string;
  status: string;
  assigned_at: string;
  scheduled_date?: string;
  estimated_cost?: number;
  contact_name?: string;
  contact_phone?: string;
  access_instructions?: string;
  photos?: string[];
}

const priorityConfig: Record<string, { color: string; bg: string }> = {
  emergency: { color: 'text-red-700', bg: 'bg-red-100' },
  high: { color: 'text-orange-700', bg: 'bg-orange-100' },
  medium: { color: 'text-amber-700', bg: 'bg-amber-100' },
  low: { color: 'text-blue-700', bg: 'bg-blue-100' }
};

const statusConfig: Record<string, { color: string; bg: string; icon: React.ElementType }> = {
  pending: { color: 'text-amber-700', bg: 'bg-amber-100', icon: Clock },
  accepted: { color: 'text-blue-700', bg: 'bg-blue-100', icon: CheckCircle },
  in_progress: { color: 'text-violet-700', bg: 'bg-violet-100', icon: Wrench },
  completed: { color: 'text-emerald-700', bg: 'bg-emerald-100', icon: CheckCircle }
};

export const VendorPortalDashboard: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [selectedWorkOrder, setSelectedWorkOrder] = useState<WorkOrder | null>(null);
  const [activeTab, setActiveTab] = useState<'pending' | 'active' | 'completed'>('pending');
  const [showAcceptModal, setShowAcceptModal] = useState(false);
  const [showCompleteModal, setShowCompleteModal] = useState(false);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const [dashData, orders] = await Promise.all([
        vendorApi.getVendorPortalDashboard(),
        vendorApi.getMyWorkOrders()
      ]);
      setDashboard(dashData);
      setWorkOrders(orders);
    } catch (error) {
      showToast('Failed to load dashboard', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptAssignment = async (workOrderId: string) => {
    try {
      await vendorApi.acceptAssignment(workOrderId, {});
      showToast('Assignment accepted', 'success');
      loadDashboard();
      setShowAcceptModal(false);
    } catch (error) {
      showToast('Failed to accept assignment', 'error');
    }
  };

  const handleDeclineAssignment = async (workOrderId: string, reason: string) => {
    try {
      await vendorApi.declineAssignment(workOrderId, reason);
      showToast('Assignment declined', 'success');
      loadDashboard();
    } catch (error) {
      showToast('Failed to decline assignment', 'error');
    }
  };

  const filteredWorkOrders = workOrders.filter(wo => {
    if (activeTab === 'pending') return wo.status === 'pending';
    if (activeTab === 'active') return ['accepted', 'in_progress'].includes(wo.status);
    return wo.status === 'completed';
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="animate-spin text-violet-600" size={32} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">Vendor Portal</h1>
              <p className="text-blue-200 mt-1">Manage your work orders and invoices</p>
            </div>
            <button
              onClick={loadDashboard}
              className="p-2 hover:bg-white/10 rounded-lg"
            >
              <RefreshCw size={20} />
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="p-2 bg-amber-100 rounded-lg">
                <Clock className="text-amber-600" size={20} />
              </div>
              {dashboard?.pending_assignments && dashboard.pending_assignments > 0 && (
                <span className="text-amber-600 text-sm font-medium">
                  Action needed
                </span>
              )}
            </div>
            <p className="text-2xl font-bold text-gray-900">{dashboard?.pending_assignments || 0}</p>
            <p className="text-sm text-gray-500">Pending Assignments</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="p-2 bg-blue-100 rounded-lg w-fit mb-2">
              <Wrench className="text-blue-600" size={20} />
            </div>
            <p className="text-2xl font-bold text-gray-900">{dashboard?.active_work_orders || 0}</p>
            <p className="text-sm text-gray-500">Active Work Orders</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="p-2 bg-emerald-100 rounded-lg w-fit mb-2">
              <CheckCircle className="text-emerald-600" size={20} />
            </div>
            <p className="text-2xl font-bold text-gray-900">{dashboard?.completed_this_month || 0}</p>
            <p className="text-sm text-gray-500">Completed This Month</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="p-2 bg-violet-100 rounded-lg w-fit mb-2">
              <DollarSign className="text-violet-600" size={20} />
            </div>
            <p className="text-2xl font-bold text-gray-900">
              {formatCurrency(dashboard?.total_revenue_mtd || 0)}
            </p>
            <p className="text-sm text-gray-500">Revenue MTD</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Work Orders */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm">
              <div className="px-6 py-4 border-b">
                <div className="flex gap-4">
                  {(['pending', 'active', 'completed'] as const).map(tab => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`px-4 py-2 rounded-lg font-medium transition ${
                        activeTab === tab
                          ? 'bg-blue-100 text-blue-700'
                          : 'text-gray-500 hover:bg-gray-100'
                      }`}
                    >
                      {tab.charAt(0).toUpperCase() + tab.slice(1)}
                      {tab === 'pending' && dashboard?.pending_assignments && dashboard.pending_assignments > 0 && (
                        <span className="ml-2 bg-amber-500 text-white text-xs px-2 py-0.5 rounded-full">
                          {dashboard.pending_assignments}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div className="divide-y">
                {filteredWorkOrders.length === 0 ? (
                  <div className="p-12 text-center">
                    <Wrench className="mx-auto text-gray-300 mb-4" size={48} />
                    <p className="text-gray-500">No {activeTab} work orders</p>
                  </div>
                ) : (
                  filteredWorkOrders.map(wo => {
                    const priority = priorityConfig[wo.priority] || priorityConfig.medium;
                    const status = statusConfig[wo.status] || statusConfig.pending;
                    const StatusIcon = status.icon;

                    return (
                      <div
                        key={wo.id}
                        className="p-4 hover:bg-gray-50 cursor-pointer"
                        onClick={() => setSelectedWorkOrder(wo)}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-mono text-sm text-gray-500">
                                #{wo.work_order_number}
                              </span>
                              <span className={`px-2 py-0.5 rounded text-xs font-medium ${priority.bg} ${priority.color}`}>
                                {wo.priority}
                              </span>
                              <span className={`px-2 py-0.5 rounded text-xs font-medium ${status.bg} ${status.color}`}>
                                <StatusIcon size={12} className="inline mr-1" />
                                {wo.status.replace('_', ' ')}
                              </span>
                            </div>
                            <h3 className="font-medium text-gray-900">{wo.title}</h3>
                            <p className="text-sm text-gray-500 mt-1">
                              {wo.property_name} {wo.unit_number && `• Unit ${wo.unit_number}`}
                            </p>
                            <p className="text-xs text-gray-400 mt-1">
                              Assigned {formatDistanceToNow(new Date(wo.assigned_at), { addSuffix: true })}
                            </p>
                          </div>
                          <ChevronRight className="text-gray-400" size={20} />
                        </div>

                        {wo.status === 'pending' && (
                          <div className="mt-3 flex gap-2">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleAcceptAssignment(wo.id);
                              }}
                              className="px-4 py-2 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700"
                            >
                              Accept
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeclineAssignment(wo.id, 'Unable to complete at this time');
                              }}
                              className="px-4 py-2 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50"
                            >
                              Decline
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Rating */}
            <div className="bg-gradient-to-br from-amber-400 to-orange-500 rounded-xl p-6 text-white">
              <div className="flex items-center gap-2 mb-2">
                <Star className="fill-white" size={24} />
                <span className="text-3xl font-bold">
                  {dashboard?.average_rating?.toFixed(1) || '0.0'}
                </span>
              </div>
              <p className="text-amber-100">Average Rating</p>
              <div className="flex gap-1 mt-2">
                {[1, 2, 3, 4, 5].map(star => (
                  <Star
                    key={star}
                    size={16}
                    className={star <= (dashboard?.average_rating || 0) ? 'fill-white' : 'fill-white/30'}
                  />
                ))}
              </div>
            </div>

            {/* Pending Invoices */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900">Pending Invoices</h3>
                <Link to="/vendor/invoices" className="text-blue-600 text-sm">
                  View All
                </Link>
              </div>
              <div className="flex items-center gap-4">
                <div className="p-3 bg-violet-100 rounded-lg">
                  <FileText className="text-violet-600" size={24} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">
                    {dashboard?.pending_invoices || 0}
                  </p>
                  <p className="text-sm text-gray-500">Awaiting payment</p>
                </div>
              </div>
              <Link
                to="/vendor/invoices/new"
                className="mt-4 block w-full text-center px-4 py-2 bg-violet-600 text-white rounded-lg font-medium hover:bg-violet-700"
              >
                Create Invoice
              </Link>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-xl shadow-sm">
              <div className="px-6 py-4 border-b">
                <h3 className="font-semibold text-gray-900">Quick Actions</h3>
              </div>
              <div className="divide-y">
                {[
                  { icon: Calendar, label: 'Schedule', href: '/vendor/schedule' },
                  { icon: FileText, label: 'Documents', href: '/vendor/documents' },
                  { icon: Bell, label: 'Notifications', href: '/vendor/notifications' },
                  { icon: User, label: 'Profile', href: '/vendor/profile' }
                ].map((item, index) => (
                  <Link
                    key={index}
                    to={item.href}
                    className="px-6 py-3 flex items-center justify-between hover:bg-gray-50"
                  >
                    <div className="flex items-center gap-3">
                      <item.icon size={18} className="text-gray-400" />
                      <span className="text-gray-700">{item.label}</span>
                    </div>
                    <ChevronRight size={18} className="text-gray-400" />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Work Order Detail Modal */}
      {selectedWorkOrder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white px-6 py-4 border-b flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 font-mono">
                  #{selectedWorkOrder.work_order_number}
                </p>
                <h2 className="text-lg font-semibold text-gray-900">
                  {selectedWorkOrder.title}
                </h2>
              </div>
              <button
                onClick={() => setSelectedWorkOrder(null)}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Status & Priority */}
              <div className="flex gap-3">
                <span className={`px-3 py-1 rounded-lg text-sm font-medium ${
                  priorityConfig[selectedWorkOrder.priority]?.bg || 'bg-gray-100'
                } ${priorityConfig[selectedWorkOrder.priority]?.color || 'text-gray-700'}`}>
                  {selectedWorkOrder.priority} priority
                </span>
                <span className={`px-3 py-1 rounded-lg text-sm font-medium ${
                  statusConfig[selectedWorkOrder.status]?.bg || 'bg-gray-100'
                } ${statusConfig[selectedWorkOrder.status]?.color || 'text-gray-700'}`}>
                  {selectedWorkOrder.status.replace('_', ' ')}
                </span>
              </div>

              {/* Description */}
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-2">Description</h3>
                <p className="text-gray-600">{selectedWorkOrder.description}</p>
              </div>

              {/* Location */}
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <MapPin className="text-gray-400 mt-1" size={20} />
                  <div>
                    <p className="font-medium text-gray-900">
                      {selectedWorkOrder.property_name}
                      {selectedWorkOrder.unit_number && ` - Unit ${selectedWorkOrder.unit_number}`}
                    </p>
                    <p className="text-sm text-gray-500">{selectedWorkOrder.property_address}</p>
                  </div>
                </div>
              </div>

              {/* Contact */}
              {selectedWorkOrder.contact_name && (
                <div className="bg-blue-50 rounded-lg p-4">
                  <h3 className="text-sm font-medium text-blue-900 mb-2">Contact</h3>
                  <div className="flex items-center gap-3">
                    <User className="text-blue-600" size={18} />
                    <span className="text-blue-900">{selectedWorkOrder.contact_name}</span>
                  </div>
                  {selectedWorkOrder.contact_phone && (
                    <div className="flex items-center gap-3 mt-2">
                      <Phone className="text-blue-600" size={18} />
                      <a
                        href={`tel:${selectedWorkOrder.contact_phone}`}
                        className="text-blue-600 hover:underline"
                      >
                        {selectedWorkOrder.contact_phone}
                      </a>
                    </div>
                  )}
                </div>
              )}

              {/* Access Instructions */}
              {selectedWorkOrder.access_instructions && (
                <div>
                  <h3 className="text-sm font-medium text-gray-700 mb-2">Access Instructions</h3>
                  <p className="text-gray-600 bg-amber-50 p-3 rounded-lg">
                    {selectedWorkOrder.access_instructions}
                  </p>
                </div>
              )}

              {/* Photos */}
              {selectedWorkOrder.photos && selectedWorkOrder.photos.length > 0 && (
                <div>
                  <h3 className="text-sm font-medium text-gray-700 mb-2">Photos</h3>
                  <div className="grid grid-cols-3 gap-2">
                    {selectedWorkOrder.photos.map((photo, idx) => (
                      <img
                        key={idx}
                        src={photo}
                        alt={`Work order photo ${idx + 1}`}
                        className="w-full h-24 object-cover rounded-lg"
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="sticky bottom-0 bg-gray-50 px-6 py-4 border-t flex gap-3">
              {selectedWorkOrder.status === 'pending' && (
                <>
                  <button
                    onClick={() => handleAcceptAssignment(selectedWorkOrder.id)}
                    className="flex-1 px-4 py-2 bg-emerald-600 text-white font-medium rounded-lg hover:bg-emerald-700"
                  >
                    Accept Assignment
                  </button>
                  <button
                    onClick={() => handleDeclineAssignment(selectedWorkOrder.id, 'Unable to complete')}
                    className="px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-100"
                  >
                    Decline
                  </button>
                </>
              )}
              {selectedWorkOrder.status === 'accepted' && (
                <button
                  onClick={() => setShowCompleteModal(true)}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700"
                >
                  Start Work
                </button>
              )}
              {selectedWorkOrder.status === 'in_progress' && (
                <button
                  onClick={() => setShowCompleteModal(true)}
                  className="flex-1 px-4 py-2 bg-emerald-600 text-white font-medium rounded-lg hover:bg-emerald-700"
                >
                  Mark Complete
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VendorPortalDashboard;
