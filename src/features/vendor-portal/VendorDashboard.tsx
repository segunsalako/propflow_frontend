// Vendor Portal Dashboard
// src/features/vendor-portal/VendorDashboard.tsx

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Wrench,
  Clock,
  CheckCircle,
  AlertCircle,
  DollarSign,
  Star,
  TrendingUp,
  Calendar,
  MapPin,
  ChevronRight,
  FileText,
  Phone,
  Mail,
  Loader2,
  RefreshCw,
  ExternalLink,
  Building
} from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { vendorApi } from '../../api/vendorApi';
import { formatCurrency } from '../../utils/formatters';
import { useToast } from '../../hooks/useToast';

interface DashboardData {
  stats: {
    pending_assignments: number;
    active_work_orders: number;
    completed_this_month: number;
    pending_invoices: number;
    total_revenue_mtd: number;
    average_rating: number;
    total_ratings: number;
  };
  pending_assignments: Assignment[];
  active_work_orders: WorkOrder[];
  recent_completions: WorkOrder[];
  upcoming_scheduled: WorkOrder[];
}

interface Assignment {
  id: string;
  work_order_id: string;
  title: string;
  property_name: string;
  address: string;
  category: string;
  priority: string;
  assigned_at: string;
  response_deadline?: string;
}

interface WorkOrder {
  id: string;
  work_order_number: string;
  title: string;
  description: string;
  property_name: string;
  unit_number?: string;
  address: string;
  category: string;
  priority: string;
  status: string;
  scheduled_date?: string;
  completed_at?: string;
  estimated_cost?: number;
  actual_cost?: number;
}

const priorityConfig: Record<string, { color: string; bg: string }> = {
  emergency: { color: 'text-red-700', bg: 'bg-red-100' },
  high: { color: 'text-amber-700', bg: 'bg-amber-100' },
  normal: { color: 'text-blue-700', bg: 'bg-blue-100' },
  low: { color: 'text-gray-700', bg: 'bg-gray-100' }
};

const statusConfig: Record<string, { color: string; bg: string; icon: React.ElementType }> = {
  pending: { color: 'text-gray-700', bg: 'bg-gray-100', icon: Clock },
  accepted: { color: 'text-blue-700', bg: 'bg-blue-100', icon: CheckCircle },
  in_progress: { color: 'text-amber-700', bg: 'bg-amber-100', icon: Wrench },
  completed: { color: 'text-emerald-700', bg: 'bg-emerald-100', icon: CheckCircle },
  cancelled: { color: 'text-red-700', bg: 'bg-red-100', icon: AlertCircle }
};

export const VendorDashboard: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const dashboardData = await vendorApi.getVendorPortalDashboard();
      // For now, use mock data structure
      setData({
        stats: {
          pending_assignments: 3,
          active_work_orders: 8,
          completed_this_month: 24,
          pending_invoices: 2,
          total_revenue_mtd: 15750,
          average_rating: 4.8,
          total_ratings: 156
        },
        pending_assignments: [
          {
            id: '1',
            work_order_id: 'WO-1234',
            title: 'AC Unit Not Cooling',
            property_name: 'Sunset Apartments',
            address: '123 Main St, Unit 204',
            category: 'HVAC',
            priority: 'high',
            assigned_at: new Date().toISOString(),
            response_deadline: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString()
          },
          {
            id: '2',
            work_order_id: 'WO-1235',
            title: 'Leaky Faucet',
            property_name: 'Oak Ridge Commons',
            address: '456 Oak Ave, Unit 102',
            category: 'Plumbing',
            priority: 'normal',
            assigned_at: new Date(Date.now() - 30 * 60 * 1000).toISOString()
          }
        ],
        active_work_orders: [
          {
            id: '3',
            work_order_number: 'WO-1230',
            title: 'Replace Water Heater',
            description: 'Water heater not producing hot water',
            property_name: 'Parkview Residences',
            unit_number: '301',
            address: '789 Park Blvd',
            category: 'Plumbing',
            priority: 'high',
            status: 'in_progress',
            scheduled_date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
            estimated_cost: 1200
          }
        ],
        recent_completions: [
          {
            id: '4',
            work_order_number: 'WO-1220',
            title: 'Garbage Disposal Replacement',
            description: 'Replaced faulty garbage disposal',
            property_name: 'Sunset Apartments',
            unit_number: '105',
            address: '123 Main St',
            category: 'Plumbing',
            priority: 'normal',
            status: 'completed',
            completed_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
            actual_cost: 350
          }
        ],
        upcoming_scheduled: []
      });
    } catch (error) {
      showToast('Failed to load dashboard', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptAssignment = async (assignmentId: string) => {
    try {
      await vendorApi.acceptAssignment(assignmentId, {});
      showToast('Assignment accepted', 'success');
      loadDashboard();
    } catch (error) {
      showToast('Failed to accept assignment', 'error');
    }
  };

  const handleDeclineAssignment = async (assignmentId: string) => {
    try {
      await vendorApi.declineAssignment(assignmentId, 'Unable to accommodate at this time');
      showToast('Assignment declined', 'success');
      loadDashboard();
    } catch (error) {
      showToast('Failed to decline assignment', 'error');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="animate-spin text-blue-600" size={32} />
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
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">Vendor Dashboard</h1>
              <p className="text-blue-100 mt-1">
                Welcome back! Here's your work overview.
              </p>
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
        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 bg-amber-100 rounded-lg">
                <Clock className="text-amber-600" size={20} />
              </div>
              {data.stats.pending_assignments > 0 && (
                <span className="px-2 py-1 bg-red-100 text-red-700 text-xs font-medium rounded-full">
                  Action Needed
                </span>
              )}
            </div>
            <p className="text-2xl font-bold text-gray-900">{data.stats.pending_assignments}</p>
            <p className="text-sm text-gray-500">Pending Assignments</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Wrench className="text-blue-600" size={20} />
              </div>
            </div>
            <p className="text-2xl font-bold text-gray-900">{data.stats.active_work_orders}</p>
            <p className="text-sm text-gray-500">Active Work Orders</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 bg-emerald-100 rounded-lg">
                <DollarSign className="text-emerald-600" size={20} />
              </div>
            </div>
            <p className="text-2xl font-bold text-gray-900">{formatCurrency(data.stats.total_revenue_mtd)}</p>
            <p className="text-sm text-gray-500">Revenue MTD</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 bg-amber-100 rounded-lg">
                <Star className="text-amber-600" size={20} />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <p className="text-2xl font-bold text-gray-900">{data.stats.average_rating}</p>
              <div className="flex">
                {[1, 2, 3, 4, 5].map(star => (
                  <Star
                    key={star}
                    size={14}
                    className={star <= Math.round(data.stats.average_rating) ? 'text-amber-400 fill-amber-400' : 'text-gray-300'}
                  />
                ))}
              </div>
            </div>
            <p className="text-sm text-gray-500">{data.stats.total_ratings} reviews</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Pending Assignments */}
            {data.pending_assignments.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm">
                <div className="px-6 py-4 border-b flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-semibold text-gray-900">Pending Assignments</h2>
                    <span className="px-2 py-0.5 bg-red-100 text-red-700 text-xs font-medium rounded-full">
                      {data.pending_assignments.length} New
                    </span>
                  </div>
                </div>
                <div className="divide-y">
                  {data.pending_assignments.map(assignment => {
                    const priority = priorityConfig[assignment.priority] || priorityConfig.normal;
                    return (
                      <div key={assignment.id} className="p-6">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${priority.bg} ${priority.color}`}>
                                {assignment.priority.toUpperCase()}
                              </span>
                              <span className="text-sm text-gray-500">{assignment.category}</span>
                            </div>
                            <h3 className="font-semibold text-gray-900">{assignment.title}</h3>
                            <div className="mt-2 space-y-1">
                              <div className="flex items-center gap-2 text-sm text-gray-600">
                                <Building size={14} />
                                {assignment.property_name}
                              </div>
                              <div className="flex items-center gap-2 text-sm text-gray-600">
                                <MapPin size={14} />
                                {assignment.address}
                              </div>
                            </div>
                            {assignment.response_deadline && (
                              <p className="mt-2 text-sm text-amber-600">
                                <Clock size={14} className="inline mr-1" />
                                Respond by {format(new Date(assignment.response_deadline), 'h:mm a')}
                              </p>
                            )}
                          </div>
                          <div className="flex flex-col gap-2">
                            <button
                              onClick={() => handleAcceptAssignment(assignment.id)}
                              className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700"
                            >
                              Accept
                            </button>
                            <button
                              onClick={() => handleDeclineAssignment(assignment.id)}
                              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50"
                            >
                              Decline
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Active Work Orders */}
            <div className="bg-white rounded-xl shadow-sm">
              <div className="px-6 py-4 border-b flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900">Active Work Orders</h2>
                <Link to="/vendor/work-orders" className="text-blue-600 text-sm font-medium hover:underline">
                  View All
                </Link>
              </div>
              {data.active_work_orders.length > 0 ? (
                <div className="divide-y">
                  {data.active_work_orders.map(workOrder => {
                    const status = statusConfig[workOrder.status] || statusConfig.pending;
                    const StatusIcon = status.icon;
                    return (
                      <Link
                        key={workOrder.id}
                        to={`/vendor/work-orders/${workOrder.id}`}
                        className="block p-6 hover:bg-gray-50"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${status.bg} ${status.color}`}>
                                <StatusIcon size={12} className="inline mr-1" />
                                {workOrder.status.replace('_', ' ').toUpperCase()}
                              </span>
                              <span className="text-sm text-gray-500">{workOrder.work_order_number}</span>
                            </div>
                            <h3 className="font-semibold text-gray-900">{workOrder.title}</h3>
                            <p className="text-sm text-gray-600 mt-1">{workOrder.description}</p>
                            <div className="mt-2 flex items-center gap-4 text-sm text-gray-500">
                              <span className="flex items-center gap-1">
                                <Building size={14} />
                                {workOrder.property_name} {workOrder.unit_number && `#${workOrder.unit_number}`}
                              </span>
                              {workOrder.scheduled_date && (
                                <span className="flex items-center gap-1">
                                  <Calendar size={14} />
                                  {format(new Date(workOrder.scheduled_date), 'MMM d, h:mm a')}
                                </span>
                              )}
                            </div>
                          </div>
                          <ChevronRight className="text-gray-400" size={20} />
                        </div>
                      </Link>
                    );
                  })}
                </div>
              ) : (
                <div className="p-8 text-center">
                  <Wrench className="mx-auto text-gray-400 mb-3" size={32} />
                  <p className="text-gray-500">No active work orders</p>
                </div>
              )}
            </div>

            {/* Recent Completions */}
            <div className="bg-white rounded-xl shadow-sm">
              <div className="px-6 py-4 border-b">
                <h2 className="text-lg font-semibold text-gray-900">Recent Completions</h2>
              </div>
              {data.recent_completions.length > 0 ? (
                <div className="divide-y">
                  {data.recent_completions.map(workOrder => (
                    <div key={workOrder.id} className="p-6 flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <CheckCircle className="text-emerald-500" size={16} />
                          <span className="text-sm text-gray-500">{workOrder.work_order_number}</span>
                        </div>
                        <h3 className="font-medium text-gray-900">{workOrder.title}</h3>
                        <p className="text-sm text-gray-500">
                          {workOrder.property_name} • Completed {formatDistanceToNow(new Date(workOrder.completed_at!))} ago
                        </p>
                      </div>
                      {workOrder.actual_cost && (
                        <p className="font-semibold text-gray-900">{formatCurrency(workOrder.actual_cost)}</p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center">
                  <CheckCircle className="mx-auto text-gray-400 mb-3" size={32} />
                  <p className="text-gray-500">No recent completions</p>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Stats */}
            <div className="bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl p-6 text-white">
              <h3 className="font-semibold mb-4">This Month</h3>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-blue-100">Jobs Completed</span>
                  <span className="font-semibold">{data.stats.completed_this_month}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-blue-100">Total Revenue</span>
                  <span className="font-semibold">{formatCurrency(data.stats.total_revenue_mtd)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-blue-100">Pending Invoices</span>
                  <span className="font-semibold">{data.stats.pending_invoices}</span>
                </div>
              </div>
              <Link
                to="/vendor/invoices"
                className="mt-4 block text-center py-2 bg-white/20 rounded-lg hover:bg-white/30 transition"
              >
                View Invoices
              </Link>
            </div>

            {/* Performance */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Your Performance</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">Response Rate</span>
                    <span className="font-medium">98%</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full">
                    <div className="h-full w-[98%] bg-emerald-500 rounded-full" />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">On-Time Completion</span>
                    <span className="font-medium">95%</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full">
                    <div className="h-full w-[95%] bg-blue-500 rounded-full" />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">Customer Satisfaction</span>
                    <span className="font-medium">96%</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full">
                    <div className="h-full w-[96%] bg-violet-500 rounded-full" />
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-xl shadow-sm">
              <div className="px-6 py-4 border-b">
                <h3 className="font-semibold text-gray-900">Quick Actions</h3>
              </div>
              <div className="divide-y">
                <Link
                  to="/vendor/invoices/new"
                  className="px-6 py-3 flex items-center justify-between hover:bg-gray-50"
                >
                  <div className="flex items-center gap-3">
                    <FileText size={18} className="text-gray-400" />
                    <span className="text-gray-700">Create Invoice</span>
                  </div>
                  <ChevronRight size={18} className="text-gray-400" />
                </Link>
                <Link
                  to="/vendor/profile"
                  className="px-6 py-3 flex items-center justify-between hover:bg-gray-50"
                >
                  <div className="flex items-center gap-3">
                    <Building size={18} className="text-gray-400" />
                    <span className="text-gray-700">Update Profile</span>
                  </div>
                  <ChevronRight size={18} className="text-gray-400" />
                </Link>
                <Link
                  to="/vendor/documents"
                  className="px-6 py-3 flex items-center justify-between hover:bg-gray-50"
                >
                  <div className="flex items-center gap-3">
                    <FileText size={18} className="text-gray-400" />
                    <span className="text-gray-700">Upload Documents</span>
                  </div>
                  <ChevronRight size={18} className="text-gray-400" />
                </Link>
              </div>
            </div>

            {/* Support */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Need Help?</h3>
              <div className="space-y-3">
                <a
                  href="tel:+18005551234"
                  className="flex items-center gap-3 text-gray-600 hover:text-gray-900"
                >
                  <Phone size={18} />
                  <span>(800) 555-1234</span>
                </a>
                <a
                  href="mailto:vendors@propflow.com"
                  className="flex items-center gap-3 text-gray-600 hover:text-gray-900"
                >
                  <Mail size={18} />
                  <span>vendors@propflow.com</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VendorDashboard;
