// Maintenance Dashboard Page Component
// src/features/maintenance/MaintenanceDashboard.tsx

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Wrench,
  Clock,
  CheckCircle,
  AlertTriangle,
  AlertCircle,
  Users,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Calendar,
  ChevronRight,
  Plus,
  Search,
  Filter,
  RefreshCw,
  Loader2,
  MapPin,
  Phone,
  User,
  Building
} from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { maintenanceApi, WorkOrder } from '../../api/maintenanceApi';
import { formatCurrency } from '../../utils/formatters';
import { useToast } from '../../hooks/useToast';
import { Badge } from '../../components/common';

interface DashboardData {
  open_work_orders: number;
  in_progress: number;
  completed_this_month: number;
  avg_completion_time_days: number;
  total_cost_mtd: number;
  by_category: { category: string; count: number }[];
  by_priority: { priority: string; count: number }[];
  trend: { date: string; opened: number; completed: number }[];
}

const priorityConfig: Record<string, { color: string; bg: string; icon: React.ElementType }> = {
  emergency: { color: 'text-red-700', bg: 'bg-red-100', icon: AlertCircle },
  high: { color: 'text-orange-700', bg: 'bg-orange-100', icon: AlertTriangle },
  medium: { color: 'text-amber-700', bg: 'bg-amber-100', icon: Clock },
  low: { color: 'text-blue-700', bg: 'bg-blue-100', icon: CheckCircle }
};

const statusConfig: Record<string, { color: string; bg: string }> = {
  open: { color: 'text-amber-700', bg: 'bg-amber-100' },
  assigned: { color: 'text-blue-700', bg: 'bg-blue-100' },
  in_progress: { color: 'text-violet-700', bg: 'bg-violet-100' },
  on_hold: { color: 'text-gray-700', bg: 'bg-gray-100' },
  completed: { color: 'text-emerald-700', bg: 'bg-emerald-100' },
  cancelled: { color: 'text-red-700', bg: 'bg-red-100' }
};

export const MaintenanceDashboard: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [recentWorkOrders, setRecentWorkOrders] = useState<WorkOrder[]>([]);
  const [urgentWorkOrders, setUrgentWorkOrders] = useState<WorkOrder[]>([]);
  const [selectedProperty, setSelectedProperty] = useState<string>('');
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    loadDashboard();
  }, [selectedProperty]);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const [dashData, recentData, urgentData] = await Promise.all([
        maintenanceApi.getMaintenanceDashboard(selectedProperty || undefined),
        maintenanceApi.getWorkOrders({ status: ['open', 'in_progress'], limit: 10 }),
        maintenanceApi.getWorkOrders({ priority: 'emergency', status: ['open', 'assigned', 'in_progress'], limit: 5 })
      ]);
      setDashboard(dashData);
      setRecentWorkOrders(recentData.work_orders);
      setUrgentWorkOrders(urgentData.work_orders);
    } catch (error) {
      showToast('Failed to load dashboard', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="animate-spin text-violet-600" size={32} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Maintenance</h1>
            <p className="text-gray-500 mt-1">Manage work orders and track maintenance tasks</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={loadDashboard}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
            >
              <RefreshCw size={20} />
            </button>
            <Link
              to="/maintenance"
              className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
            >
              <Plus size={18} />
              New Work Order
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="p-2 bg-amber-100 rounded-lg">
                <Clock className="text-amber-600" size={20} />
              </div>
              {dashboard && dashboard.open_work_orders > 10 && (
                <Badge variant="warning">High</Badge>
              )}
            </div>
            <p className="text-2xl font-bold text-gray-900">{dashboard?.open_work_orders || 0}</p>
            <p className="text-sm text-gray-500">Open</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="p-2 bg-violet-100 rounded-lg w-fit mb-2">
              <Wrench className="text-violet-600" size={20} />
            </div>
            <p className="text-2xl font-bold text-gray-900">{dashboard?.in_progress || 0}</p>
            <p className="text-sm text-gray-500">In Progress</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="p-2 bg-emerald-100 rounded-lg w-fit mb-2">
              <CheckCircle className="text-emerald-600" size={20} />
            </div>
            <p className="text-2xl font-bold text-gray-900">{dashboard?.completed_this_month || 0}</p>
            <p className="text-sm text-gray-500">Completed MTD</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="p-2 bg-blue-100 rounded-lg w-fit mb-2">
              <Calendar className="text-blue-600" size={20} />
            </div>
            <p className="text-2xl font-bold text-gray-900">
              {dashboard?.avg_completion_time_days?.toFixed(1) || '0'}<span className="text-sm font-normal text-gray-500 ml-1">days</span>
            </p>
            <p className="text-sm text-gray-500">Avg Completion</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="p-2 bg-green-100 rounded-lg w-fit mb-2">
              <DollarSign className="text-green-600" size={20} />
            </div>
            <p className="text-2xl font-bold text-gray-900">
              {formatCurrency(dashboard?.total_cost_mtd || 0)}
            </p>
            <p className="text-sm text-gray-500">Cost MTD</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Work Orders */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm">
              <div className="px-6 py-4 border-b flex items-center justify-between">
                <h2 className="font-semibold text-gray-900">Active Work Orders</h2>
                <Link to="/maintenance" className="text-violet-600 text-sm font-medium hover:text-violet-700">
                  View All
                </Link>
              </div>

              <div className="divide-y">
                {recentWorkOrders.length === 0 ? (
                  <div className="p-8 text-center">
                    <CheckCircle className="mx-auto text-emerald-400 mb-2" size={32} />
                    <p className="text-gray-500">No active work orders</p>
                  </div>
                ) : (
                  recentWorkOrders.map(wo => {
                    const priority = priorityConfig[wo.priority] || priorityConfig.medium;
                    const status = statusConfig[wo.status] || statusConfig.open;
                    const PriorityIcon = priority.icon;

                    return (
                      <Link
                        key={wo.id}
                        to={`/maintenance/${wo.id}`}
                        className="block p-4 hover:bg-gray-50"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-mono text-sm text-gray-500">#{wo.work_order_number}</span>
                              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium ${priority.bg} ${priority.color}`}>
                                <PriorityIcon size={12} />
                                {wo.priority}
                              </span>
                              <span className={`px-2 py-0.5 rounded text-xs font-medium ${status.bg} ${status.color}`}>
                                {wo.status.replace('_', ' ')}
                              </span>
                            </div>
                            <h3 className="font-medium text-gray-900 truncate">{wo.title}</h3>
                            <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
                              <span className="flex items-center gap-1">
                                <Building size={14} />
                                {wo.property_name}
                                {wo.unit_number && ` - ${wo.unit_number}`}
                              </span>
                              {wo.assigned_vendor_name && (
                                <span className="flex items-center gap-1">
                                  <User size={14} />
                                  {wo.assigned_vendor_name}
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="text-right text-sm">
                            <p className="text-gray-500">
                              {formatDistanceToNow(new Date(wo.created_at), { addSuffix: true })}
                            </p>
                            {wo.due_date && (
                              <p className={`text-xs ${new Date(wo.due_date) < new Date() ? 'text-red-600' : 'text-gray-400'}`}>
                                Due {format(new Date(wo.due_date), 'MMM d')}
                              </p>
                            )}
                          </div>
                        </div>
                      </Link>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Urgent Work Orders */}
            {urgentWorkOrders.length > 0 && (
              <div className="bg-red-50 border border-red-200 rounded-xl">
                <div className="px-4 py-3 border-b border-red-200 flex items-center gap-2">
                  <AlertCircle className="text-red-600" size={18} />
                  <h3 className="font-semibold text-red-900">Emergency</h3>
                  <Badge variant="error">{urgentWorkOrders.length}</Badge>
                </div>
                <div className="divide-y divide-red-200">
                  {urgentWorkOrders.map(wo => (
                    <Link
                      key={wo.id}
                      to={`/maintenance/${wo.id}`}
                      className="block p-4 hover:bg-red-100"
                    >
                      <p className="font-medium text-red-900 truncate">{wo.title}</p>
                      <p className="text-sm text-red-700 mt-1">
                        {wo.property_name} {wo.unit_number && `- ${wo.unit_number}`}
                      </p>
                      <p className="text-xs text-red-600 mt-1">
                        {formatDistanceToNow(new Date(wo.created_at), { addSuffix: true })}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* By Category */}
            <div className="bg-white rounded-xl shadow-sm">
              <div className="px-6 py-4 border-b">
                <h3 className="font-semibold text-gray-900">By Category</h3>
              </div>
              <div className="p-4 space-y-3">
                {dashboard?.by_category?.slice(0, 5).map((item, idx) => {
                  const total = dashboard.by_category.reduce((sum, c) => sum + c.count, 0);
                  const percent = total > 0 ? (item.count / total) * 100 : 0;
                  
                  return (
                    <div key={idx}>
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span className="text-gray-600 capitalize">{item.category.replace('_', ' ')}</span>
                        <span className="font-medium text-gray-900">{item.count}</span>
                      </div>
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-violet-500 rounded-full"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* By Priority */}
            <div className="bg-white rounded-xl shadow-sm">
              <div className="px-6 py-4 border-b">
                <h3 className="font-semibold text-gray-900">By Priority</h3>
              </div>
              <div className="p-4">
                <div className="space-y-3">
                  {['emergency', 'high', 'medium', 'low'].map(priority => {
                    const config = priorityConfig[priority];
                    const data = dashboard?.by_priority?.find(p => p.priority === priority);
                    const Icon = config.icon;
                    
                    return (
                      <div key={priority} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className={`p-1.5 rounded ${config.bg}`}>
                            <Icon className={config.color} size={14} />
                          </div>
                          <span className="text-sm text-gray-600 capitalize">{priority}</span>
                        </div>
                        <span className="font-medium text-gray-900">{data?.count || 0}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-xl shadow-sm">
              <div className="px-6 py-4 border-b">
                <h3 className="font-semibold text-gray-900">Quick Actions</h3>
              </div>
              <div className="divide-y">
                {[
                  { icon: Calendar, label: 'Dispatch Board', href: '/dispatch' },
                  { icon: RefreshCw, label: 'Preventive Maintenance', href: '/preventive-maintenance' },
                  { icon: Users, label: 'Vendor Directory', href: '/vendors' },
                  { icon: CheckCircle, label: 'Inspections', href: '/inspections' }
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
    </div>
  );
};

export default MaintenanceDashboard;
