// Owner Portal Dashboard
// src/features/owner-portal/OwnerDashboard.tsx

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Building,
  DollarSign,
  TrendingUp,
  TrendingDown,
  FileText,
  CheckCircle,
  Clock,
  AlertTriangle,
  ChevronRight,
  Download,
  Calendar,
  Home,
  Users,
  Wrench,
  PieChart,
  BarChart3,
  ArrowUpRight,
  ArrowDownRight,
  Loader2,
  Bell,
  Settings
} from 'lucide-react';
import { format, subMonths } from 'date-fns';
import { ownerApi } from '../../api/ownerApi';
import { formatCurrency, formatPercent } from '../../utils/formatters';
import { useToast } from '../../hooks/useToast';

interface DashboardData {
  portfolio: {
    total_properties: number;
    total_units: number;
    occupied_units: number;
    occupancy_rate: number;
  };
  financial: {
    monthly_income: number;
    monthly_expenses: number;
    monthly_noi: number;
    ytd_income: number;
    ytd_expenses: number;
    ytd_noi: number;
    outstanding_receivables: number;
    distributions_ytd: number;
    reserve_balance: number;
    income_change: number;
    expense_change: number;
  };
  maintenance: {
    open_work_orders: number;
    in_progress: number;
    completed_30_days: number;
    total_cost_30_days: number;
  };
  pending_approvals: {
    id: string;
    type: 'expense' | 'lease';
    description: string;
    amount?: number;
    property_name: string;
    created_at: string;
  }[];
  recent_activity: {
    id: string;
    type: string;
    description: string;
    amount?: number;
    property_name?: string;
    created_at: string;
  }[];
  properties: {
    id: string;
    name: string;
    address: string;
    units: number;
    occupied: number;
    monthly_income: number;
    monthly_noi: number;
  }[];
}

export const OwnerDashboard: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<DashboardData | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState('this_month');

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const dashboardData = await ownerApi.getDashboard();
      setData(dashboardData);
    } catch (error) {
      showToast('Failed to load dashboard', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleApproveExpense = async (id: string) => {
    try {
      await ownerApi.approveExpense(id, 'approved');
      showToast('Expense approved', 'success');
      loadDashboard();
    } catch (error) {
      showToast('Failed to approve expense', 'error');
    }
  };

  const handleApproveLease = async (id: string) => {
    try {
      await ownerApi.approveLease(id, 'approved');
      showToast('Lease approved', 'success');
      loadDashboard();
    } catch (error) {
      showToast('Failed to approve lease', 'error');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="animate-spin text-violet-600" size={32} />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertTriangle className="mx-auto text-gray-400 mb-4" size={48} />
          <p className="text-gray-600">Failed to load dashboard</p>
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

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-800 to-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">Owner Dashboard</h1>
              <p className="text-slate-300 mt-1">
                Welcome back! Here's an overview of your portfolio.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Link
                to="/owner/settings"
                className="p-2 hover:bg-white/10 rounded-lg"
              >
                <Settings size={20} />
              </Link>
              <Link
                to="/owner/notifications"
                className="p-2 hover:bg-white/10 rounded-lg relative"
              >
                <Bell size={20} />
                {data.pending_approvals.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-xs flex items-center justify-center">
                    {data.pending_approvals.length}
                  </span>
                )}
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Portfolio Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Properties</p>
                <p className="text-3xl font-bold text-gray-900">{data.portfolio.total_properties}</p>
              </div>
              <div className="p-3 bg-violet-100 rounded-lg">
                <Building className="text-violet-600" size={24} />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Units</p>
                <p className="text-3xl font-bold text-gray-900">{data.portfolio.total_units}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <Home className="text-blue-600" size={24} />
              </div>
            </div>
            <p className="text-sm text-gray-500 mt-2">
              {data.portfolio.occupied_units} occupied
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Occupancy Rate</p>
                <p className="text-3xl font-bold text-gray-900">{formatPercent(data.portfolio.occupancy_rate)}</p>
              </div>
              <div className="p-3 bg-emerald-100 rounded-lg">
                <Users className="text-emerald-600" size={24} />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Open Work Orders</p>
                <p className="text-3xl font-bold text-gray-900">{data.maintenance.open_work_orders}</p>
              </div>
              <div className="p-3 bg-amber-100 rounded-lg">
                <Wrench className="text-amber-600" size={24} />
              </div>
            </div>
          </div>
        </div>

        {/* Financial Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Monthly Overview */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">This Month</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Income</span>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-gray-900">
                    {formatCurrency(data.financial.monthly_income)}
                  </span>
                  {data.financial.income_change > 0 ? (
                    <span className="flex items-center text-xs text-emerald-600">
                      <ArrowUpRight size={14} />
                      {formatPercent(data.financial.income_change)}
                    </span>
                  ) : data.financial.income_change < 0 ? (
                    <span className="flex items-center text-xs text-red-600">
                      <ArrowDownRight size={14} />
                      {formatPercent(Math.abs(data.financial.income_change))}
                    </span>
                  ) : null}
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Expenses</span>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-gray-900">
                    {formatCurrency(data.financial.monthly_expenses)}
                  </span>
                  {data.financial.expense_change > 0 ? (
                    <span className="flex items-center text-xs text-red-600">
                      <ArrowUpRight size={14} />
                      {formatPercent(data.financial.expense_change)}
                    </span>
                  ) : data.financial.expense_change < 0 ? (
                    <span className="flex items-center text-xs text-emerald-600">
                      <ArrowDownRight size={14} />
                      {formatPercent(Math.abs(data.financial.expense_change))}
                    </span>
                  ) : null}
                </div>
              </div>
              <div className="pt-3 border-t">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-gray-900">Net Operating Income</span>
                  <span className={`font-bold text-lg ${
                    data.financial.monthly_noi >= 0 ? 'text-emerald-600' : 'text-red-600'
                  }`}>
                    {formatCurrency(data.financial.monthly_noi)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* YTD Overview */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Year to Date</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Income</span>
                <span className="font-semibold text-gray-900">
                  {formatCurrency(data.financial.ytd_income)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Expenses</span>
                <span className="font-semibold text-gray-900">
                  {formatCurrency(data.financial.ytd_expenses)}
                </span>
              </div>
              <div className="pt-3 border-t">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-gray-900">Net Operating Income</span>
                  <span className={`font-bold text-lg ${
                    data.financial.ytd_noi >= 0 ? 'text-emerald-600' : 'text-red-600'
                  }`}>
                    {formatCurrency(data.financial.ytd_noi)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Additional Stats */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Account Summary</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Outstanding Receivables</span>
                <span className={`font-semibold ${
                  data.financial.outstanding_receivables > 0 ? 'text-amber-600' : 'text-gray-900'
                }`}>
                  {formatCurrency(data.financial.outstanding_receivables)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">YTD Distributions</span>
                <span className="font-semibold text-emerald-600">
                  {formatCurrency(data.financial.distributions_ytd)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Reserve Balance</span>
                <span className="font-semibold text-gray-900">
                  {formatCurrency(data.financial.reserve_balance)}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Pending Approvals */}
            {data.pending_approvals.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm">
                <div className="px-6 py-4 border-b flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="text-amber-500" size={20} />
                    <h2 className="text-lg font-semibold text-gray-900">Pending Approvals</h2>
                  </div>
                  <span className="px-2 py-1 bg-amber-100 text-amber-700 rounded-full text-sm font-medium">
                    {data.pending_approvals.length}
                  </span>
                </div>
                <div className="divide-y">
                  {data.pending_approvals.map(item => (
                    <div key={item.id} className="px-6 py-4 flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 text-xs rounded-full ${
                            item.type === 'expense'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-blue-100 text-blue-700'
                          }`}>
                            {item.type === 'expense' ? 'Expense' : 'Lease'}
                          </span>
                          <h3 className="font-medium text-gray-900">{item.description}</h3>
                        </div>
                        <p className="text-sm text-gray-500 mt-1">
                          {item.property_name} • {format(new Date(item.created_at), 'MMM d')}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        {item.amount && (
                          <span className="font-semibold text-gray-900">
                            {formatCurrency(item.amount)}
                          </span>
                        )}
                        <button
                          onClick={() => item.type === 'expense' 
                            ? handleApproveExpense(item.id) 
                            : handleApproveLease(item.id)
                          }
                          className="px-3 py-1.5 bg-emerald-600 text-white text-sm rounded-lg hover:bg-emerald-700"
                        >
                          Approve
                        </button>
                        <Link
                          to={`/owner/approvals/${item.id}`}
                          className="px-3 py-1.5 border border-gray-300 text-gray-700 text-sm rounded-lg hover:bg-gray-50"
                        >
                          Review
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Properties Overview */}
            <div className="bg-white rounded-xl shadow-sm">
              <div className="px-6 py-4 border-b flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900">Properties</h2>
                <Link to="/owner/properties" className="text-violet-600 text-sm font-medium hover:underline">
                  View All
                </Link>
              </div>
              <div className="divide-y">
                {data.properties.map(property => (
                  <Link
                    key={property.id}
                    to={`/owner/properties/${property.id}`}
                    className="block px-6 py-4 hover:bg-gray-50"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-medium text-gray-900">{property.name}</h3>
                        <p className="text-sm text-gray-500">{property.address}</p>
                      </div>
                      <ChevronRight className="text-gray-400" size={20} />
                    </div>
                    <div className="grid grid-cols-4 gap-4 mt-3">
                      <div>
                        <p className="text-xs text-gray-500">Units</p>
                        <p className="font-medium">{property.units}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Occupancy</p>
                        <p className="font-medium">{formatPercent(property.occupied / property.units)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Income</p>
                        <p className="font-medium">{formatCurrency(property.monthly_income)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">NOI</p>
                        <p className={`font-medium ${property.monthly_noi >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                          {formatCurrency(property.monthly_noi)}
                        </p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Quick Actions</h3>
              <div className="space-y-2">
                <Link
                  to="/owner/reports/income-statement"
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 text-gray-700"
                >
                  <FileText size={18} className="text-gray-400" />
                  Download Income Statement
                </Link>
                <Link
                  to="/owner/reports/owner-statement"
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 text-gray-700"
                >
                  <Download size={18} className="text-gray-400" />
                  Download Owner Statement
                </Link>
                <Link
                  to="/owner/documents"
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 text-gray-700"
                >
                  <FileText size={18} className="text-gray-400" />
                  View All Documents
                </Link>
                <Link
                  to="/owner/distributions"
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 text-gray-700"
                >
                  <DollarSign size={18} className="text-gray-400" />
                  Distribution History
                </Link>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-white rounded-xl shadow-sm">
              <div className="px-6 py-4 border-b">
                <h3 className="font-semibold text-gray-900">Recent Activity</h3>
              </div>
              <div className="divide-y">
                {data.recent_activity.slice(0, 5).map(activity => (
                  <div key={activity.id} className="px-6 py-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="text-sm text-gray-900">{activity.description}</p>
                        {activity.property_name && (
                          <p className="text-xs text-gray-500">{activity.property_name}</p>
                        )}
                      </div>
                      {activity.amount && (
                        <span className={`text-sm font-medium ${
                          activity.type.includes('payment') || activity.type.includes('income')
                            ? 'text-emerald-600'
                            : 'text-gray-900'
                        }`}>
                          {activity.type.includes('payment') || activity.type.includes('income') ? '+' : ''}
                          {formatCurrency(activity.amount)}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-400 mt-1">
                      {format(new Date(activity.created_at), 'MMM d, h:mm a')}
                    </p>
                  </div>
                ))}
              </div>
              <div className="px-6 py-3 border-t">
                <Link
                  to="/owner/activity"
                  className="text-violet-600 text-sm font-medium hover:underline"
                >
                  View All Activity
                </Link>
              </div>
            </div>

            {/* Next Distribution */}
            <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl p-6 text-white">
              <h3 className="font-semibold mb-2">Next Distribution</h3>
              <p className="text-3xl font-bold">{formatCurrency(data.financial.monthly_noi * 0.8)}</p>
              <p className="text-emerald-100 text-sm mt-1">
                Estimated for {format(new Date().setDate(15), 'MMMM d')}
              </p>
              <Link
                to="/owner/settings/distributions"
                className="inline-block mt-4 text-sm text-emerald-100 hover:text-white underline"
              >
                Manage distribution preferences
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OwnerDashboard;
