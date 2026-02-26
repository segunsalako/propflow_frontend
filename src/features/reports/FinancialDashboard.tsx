// Financial Dashboard Component
// src/features/reports/FinancialDashboard.tsx

import React, { useState, useEffect, useMemo } from 'react';
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  Building,
  Download,
  Filter,
  PieChart,
  BarChart3,
  LineChart,
  RefreshCw,
  Loader2,
  CreditCard,
  Wallet,
  Receipt,
  AlertCircle
} from 'lucide-react';
import { format, subMonths, startOfMonth, endOfMonth, parseISO } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface FinancialSummary {
  period: string;
  total_revenue: number;
  total_expenses: number;
  net_income: number;
  revenue_change: number;
  expense_change: number;
  income_change: number;
  collections_rate: number;
  outstanding_balance: number;
}

interface RevenueBreakdown {
  category: string;
  amount: number;
  percentage: number;
  change: number;
}

interface ExpenseBreakdown {
  category: string;
  amount: number;
  percentage: number;
  budget: number;
  variance: number;
}

interface MonthlyTrend {
  month: string;
  revenue: number;
  expenses: number;
  net_income: number;
}

interface PropertyPerformance {
  id: string;
  name: string;
  revenue: number;
  expenses: number;
  noi: number;
  occupancy: number;
  collections_rate: number;
}

const financialApi = {
  getSummary: async (period: string, propertyId?: string): Promise<FinancialSummary> => {
    const response = await apiClient.get('/reports/financial/summary', {
      params: { period, property_id: propertyId }
    });
    return response.data;
  },
  getRevenueBreakdown: async (period: string, propertyId?: string): Promise<RevenueBreakdown[]> => {
    const response = await apiClient.get('/reports/financial/revenue', {
      params: { period, property_id: propertyId }
    });
    return response.data;
  },
  getExpenseBreakdown: async (period: string, propertyId?: string): Promise<ExpenseBreakdown[]> => {
    const response = await apiClient.get('/reports/financial/expenses', {
      params: { period, property_id: propertyId }
    });
    return response.data;
  },
  getMonthlyTrend: async (months: number, propertyId?: string): Promise<MonthlyTrend[]> => {
    const response = await apiClient.get('/reports/financial/trend', {
      params: { months, property_id: propertyId }
    });
    return response.data;
  },
  getPropertyPerformance: async (period: string): Promise<PropertyPerformance[]> => {
    const response = await apiClient.get('/reports/financial/properties', {
      params: { period }
    });
    return response.data;
  },
  exportReport: async (period: string, format: 'xlsx' | 'pdf'): Promise<Blob> => {
    const response = await apiClient.get('/reports/financial/export', {
      params: { period, format },
      responseType: 'blob'
    });
    return response.data;
  }
};

const revenueColors = [
  'bg-violet-500',
  'bg-blue-500',
  'bg-emerald-500',
  'bg-amber-500',
  'bg-rose-500',
  'bg-cyan-500'
];

const expenseColors = [
  'bg-red-500',
  'bg-orange-500',
  'bg-yellow-500',
  'bg-pink-500',
  'bg-purple-500',
  'bg-indigo-500'
];

export const FinancialDashboard: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('current_month');
  const [propertyFilter, setPropertyFilter] = useState<string>('');
  const [summary, setSummary] = useState<FinancialSummary | null>(null);
  const [revenueBreakdown, setRevenueBreakdown] = useState<RevenueBreakdown[]>([]);
  const [expenseBreakdown, setExpenseBreakdown] = useState<ExpenseBreakdown[]>([]);
  const [monthlyTrend, setMonthlyTrend] = useState<MonthlyTrend[]>([]);
  const [propertyPerformance, setPropertyPerformance] = useState<PropertyPerformance[]>([]);
  const [activeView, setActiveView] = useState<'overview' | 'revenue' | 'expenses' | 'properties'>('overview');

  useEffect(() => {
    loadData();
  }, [period, propertyFilter]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [summaryData, revenueData, expenseData, trendData, performanceData] = await Promise.all([
        financialApi.getSummary(period, propertyFilter || undefined),
        financialApi.getRevenueBreakdown(period, propertyFilter || undefined),
        financialApi.getExpenseBreakdown(period, propertyFilter || undefined),
        financialApi.getMonthlyTrend(12, propertyFilter || undefined),
        financialApi.getPropertyPerformance(period)
      ]);
      
      setSummary(summaryData);
      setRevenueBreakdown(revenueData);
      setExpenseBreakdown(expenseData);
      setMonthlyTrend(trendData);
      setPropertyPerformance(performanceData);
    } catch (error) {
      showToast('Failed to load financial data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async (format: 'xlsx' | 'pdf') => {
    try {
      const blob = await financialApi.exportReport(period, format);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `financial-report-${period}.${format}`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Report exported', 'success');
    } catch (error) {
      showToast('Failed to export report', 'error');
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatPercentage = (value: number) => {
    const sign = value >= 0 ? '+' : '';
    return `${sign}${value.toFixed(1)}%`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="animate-spin text-violet-600" size={32} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Financial Dashboard</h1>
          <p className="text-gray-500 mt-1">
            {summary?.period || format(new Date(), 'MMMM yyyy')}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            <option value="current_month">This Month</option>
            <option value="last_month">Last Month</option>
            <option value="current_quarter">This Quarter</option>
            <option value="last_quarter">Last Quarter</option>
            <option value="ytd">Year to Date</option>
            <option value="last_year">Last Year</option>
          </select>
          <select
            value={propertyFilter}
            onChange={(e) => setPropertyFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            <option value="">All Properties</option>
            {propertyPerformance.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <button
            onClick={() => loadData()}
            className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            <RefreshCw size={18} />
          </button>
          <div className="relative">
            <button
              onClick={() => handleExport('xlsx')}
              className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
            >
              <Download size={18} />
              Export
            </button>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-4 gap-4">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Revenue</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {formatCurrency(summary.total_revenue)}
                </p>
              </div>
              <div className="p-3 bg-emerald-100 rounded-xl">
                <TrendingUp className="text-emerald-600" size={24} />
              </div>
            </div>
            <div className={`flex items-center gap-1 mt-3 text-sm ${
              summary.revenue_change >= 0 ? 'text-emerald-600' : 'text-red-600'
            }`}>
              {summary.revenue_change >= 0 ? (
                <ArrowUpRight size={16} />
              ) : (
                <ArrowDownRight size={16} />
              )}
              {formatPercentage(summary.revenue_change)} vs last period
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Expenses</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {formatCurrency(summary.total_expenses)}
                </p>
              </div>
              <div className="p-3 bg-red-100 rounded-xl">
                <Receipt className="text-red-600" size={24} />
              </div>
            </div>
            <div className={`flex items-center gap-1 mt-3 text-sm ${
              summary.expense_change <= 0 ? 'text-emerald-600' : 'text-red-600'
            }`}>
              {summary.expense_change <= 0 ? (
                <ArrowDownRight size={16} />
              ) : (
                <ArrowUpRight size={16} />
              )}
              {formatPercentage(summary.expense_change)} vs last period
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Net Income</p>
                <p className={`text-2xl font-bold mt-1 ${
                  summary.net_income >= 0 ? 'text-emerald-600' : 'text-red-600'
                }`}>
                  {formatCurrency(summary.net_income)}
                </p>
              </div>
              <div className="p-3 bg-violet-100 rounded-xl">
                <Wallet className="text-violet-600" size={24} />
              </div>
            </div>
            <div className={`flex items-center gap-1 mt-3 text-sm ${
              summary.income_change >= 0 ? 'text-emerald-600' : 'text-red-600'
            }`}>
              {summary.income_change >= 0 ? (
                <ArrowUpRight size={16} />
              ) : (
                <ArrowDownRight size={16} />
              )}
              {formatPercentage(summary.income_change)} vs last period
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Collections Rate</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {summary.collections_rate.toFixed(1)}%
                </p>
              </div>
              <div className="p-3 bg-blue-100 rounded-xl">
                <CreditCard className="text-blue-600" size={24} />
              </div>
            </div>
            <div className="mt-3 text-sm text-amber-600 flex items-center gap-1">
              <AlertCircle size={14} />
              {formatCurrency(summary.outstanding_balance)} outstanding
            </div>
          </div>
        </div>
      )}

      {/* View Tabs */}
      <div className="flex items-center gap-2 border-b">
        {[
          { id: 'overview', label: 'Overview', icon: BarChart3 },
          { id: 'revenue', label: 'Revenue', icon: TrendingUp },
          { id: 'expenses', label: 'Expenses', icon: Receipt },
          { id: 'properties', label: 'By Property', icon: Building }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveView(tab.id as any)}
            className={`px-4 py-2 font-medium border-b-2 -mb-px flex items-center gap-2 transition ${
              activeView === tab.id
                ? 'border-violet-600 text-violet-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <tab.icon size={16} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Overview View */}
      {activeView === 'overview' && (
        <div className="grid grid-cols-2 gap-6">
          {/* Revenue & Expenses Chart */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Monthly Trend</h3>
            <div className="h-64 flex items-end gap-2">
              {monthlyTrend.slice(-6).map((month, index) => {
                const maxValue = Math.max(...monthlyTrend.map(m => Math.max(m.revenue, m.expenses)));
                const revenueHeight = (month.revenue / maxValue) * 100;
                const expenseHeight = (month.expenses / maxValue) * 100;

                return (
                  <div key={month.month} className="flex-1 flex flex-col items-center gap-1">
                    <div className="flex gap-1 h-48 items-end w-full">
                      <div
                        className="flex-1 bg-emerald-500 rounded-t transition-all"
                        style={{ height: `${revenueHeight}%` }}
                        title={`Revenue: ${formatCurrency(month.revenue)}`}
                      />
                      <div
                        className="flex-1 bg-red-400 rounded-t transition-all"
                        style={{ height: `${expenseHeight}%` }}
                        title={`Expenses: ${formatCurrency(month.expenses)}`}
                      />
                    </div>
                    <span className="text-xs text-gray-500">{month.month}</span>
                  </div>
                );
              })}
            </div>
            <div className="flex items-center justify-center gap-6 mt-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-emerald-500" />
                <span className="text-sm text-gray-600">Revenue</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-red-400" />
                <span className="text-sm text-gray-600">Expenses</span>
              </div>
            </div>
          </div>

          {/* Net Income Trend */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Net Income Trend</h3>
            <div className="h-64 flex items-center">
              <div className="w-full h-48 relative">
                {/* Zero line */}
                <div className="absolute left-0 right-0 border-t border-gray-300" style={{ top: '50%' }} />
                
                {/* Line chart points */}
                <svg className="w-full h-full">
                  {monthlyTrend.slice(-6).map((month, index, arr) => {
                    const maxAbsValue = Math.max(...monthlyTrend.map(m => Math.abs(m.net_income)));
                    const x = (index / (arr.length - 1)) * 100;
                    const y = 50 - (month.net_income / maxAbsValue) * 40;
                    
                    return (
                      <React.Fragment key={month.month}>
                        <circle
                          cx={`${x}%`}
                          cy={`${y}%`}
                          r="6"
                          className={month.net_income >= 0 ? 'fill-emerald-500' : 'fill-red-500'}
                        />
                        {index > 0 && (
                          <line
                            x1={`${((index - 1) / (arr.length - 1)) * 100}%`}
                            y1={`${50 - (arr[index - 1].net_income / maxAbsValue) * 40}%`}
                            x2={`${x}%`}
                            y2={`${y}%`}
                            className="stroke-violet-500 stroke-2"
                          />
                        )}
                      </React.Fragment>
                    );
                  })}
                </svg>
              </div>
            </div>
            <div className="flex justify-between text-xs text-gray-500 mt-2">
              {monthlyTrend.slice(-6).map(month => (
                <span key={month.month}>{month.month}</span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Revenue View */}
      {activeView === 'revenue' && (
        <div className="grid grid-cols-2 gap-6">
          {/* Revenue Breakdown Chart */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Revenue Breakdown</h3>
            <div className="flex items-center justify-center h-64">
              <div className="relative w-48 h-48">
                {/* Pie chart using conic gradient */}
                <div 
                  className="w-full h-full rounded-full"
                  style={{
                    background: `conic-gradient(${revenueBreakdown.map((item, i) => 
                      `${revenueColors[i % revenueColors.length].replace('bg-', '')} ${
                        revenueBreakdown.slice(0, i).reduce((sum, r) => sum + r.percentage, 0)
                      }% ${
                        revenueBreakdown.slice(0, i + 1).reduce((sum, r) => sum + r.percentage, 0)
                      }%`
                    ).join(', ')})`
                  }}
                />
                <div className="absolute inset-4 bg-white rounded-full flex items-center justify-center">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-gray-900">
                      {formatCurrency(summary?.total_revenue || 0)}
                    </p>
                    <p className="text-xs text-gray-500">Total</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-4">
              {revenueBreakdown.map((item, index) => (
                <div key={item.category} className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded ${revenueColors[index % revenueColors.length]}`} />
                  <span className="text-sm text-gray-600">{item.category}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Revenue Details */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Revenue Details</h3>
            <div className="space-y-4">
              {revenueBreakdown.map((item, index) => (
                <div key={item.category} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded ${revenueColors[index % revenueColors.length]}`} />
                    <div>
                      <p className="font-medium text-gray-900">{item.category}</p>
                      <p className="text-sm text-gray-500">{item.percentage.toFixed(1)}% of total</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-gray-900">{formatCurrency(item.amount)}</p>
                    <p className={`text-sm ${item.change >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                      {formatPercentage(item.change)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Expenses View */}
      {activeView === 'expenses' && (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="p-6 border-b">
            <h3 className="font-semibold text-gray-900">Expense Budget vs Actual</h3>
          </div>
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Category</th>
                <th className="px-6 py-3 text-right text-sm font-medium text-gray-500">Budget</th>
                <th className="px-6 py-3 text-right text-sm font-medium text-gray-500">Actual</th>
                <th className="px-6 py-3 text-right text-sm font-medium text-gray-500">Variance</th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Progress</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {expenseBreakdown.map((item, index) => {
                const progress = (item.amount / item.budget) * 100;
                const isOverBudget = item.amount > item.budget;

                return (
                  <tr key={item.category} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-3 h-3 rounded ${expenseColors[index % expenseColors.length]}`} />
                        <span className="font-medium text-gray-900">{item.category}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right text-gray-500">
                      {formatCurrency(item.budget)}
                    </td>
                    <td className="px-6 py-4 text-right font-medium text-gray-900">
                      {formatCurrency(item.amount)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className={isOverBudget ? 'text-red-600' : 'text-emerald-600'}>
                        {isOverBudget ? '+' : ''}{formatCurrency(item.variance)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="w-32">
                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full transition-all ${
                              isOverBudget ? 'bg-red-500' : 'bg-emerald-500'
                            }`}
                            style={{ width: `${Math.min(progress, 100)}%` }}
                          />
                        </div>
                        <p className="text-xs text-gray-500 mt-1">{progress.toFixed(0)}%</p>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot className="bg-gray-50">
              <tr>
                <td className="px-6 py-4 font-semibold text-gray-900">Total</td>
                <td className="px-6 py-4 text-right font-semibold text-gray-900">
                  {formatCurrency(expenseBreakdown.reduce((sum, e) => sum + e.budget, 0))}
                </td>
                <td className="px-6 py-4 text-right font-semibold text-gray-900">
                  {formatCurrency(expenseBreakdown.reduce((sum, e) => sum + e.amount, 0))}
                </td>
                <td className="px-6 py-4 text-right font-semibold">
                  <span className={summary && summary.total_expenses > expenseBreakdown.reduce((sum, e) => sum + e.budget, 0) ? 'text-red-600' : 'text-emerald-600'}>
                    {formatCurrency(expenseBreakdown.reduce((sum, e) => sum + e.variance, 0))}
                  </span>
                </td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}

      {/* Properties View */}
      {activeView === 'properties' && (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="p-6 border-b">
            <h3 className="font-semibold text-gray-900">Property Performance</h3>
          </div>
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Property</th>
                <th className="px-6 py-3 text-right text-sm font-medium text-gray-500">Revenue</th>
                <th className="px-6 py-3 text-right text-sm font-medium text-gray-500">Expenses</th>
                <th className="px-6 py-3 text-right text-sm font-medium text-gray-500">NOI</th>
                <th className="px-6 py-3 text-center text-sm font-medium text-gray-500">Occupancy</th>
                <th className="px-6 py-3 text-center text-sm font-medium text-gray-500">Collections</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {propertyPerformance.map(property => (
                <tr key={property.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-violet-100 rounded-lg">
                        <Building className="text-violet-600" size={16} />
                      </div>
                      <span className="font-medium text-gray-900">{property.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right text-emerald-600 font-medium">
                    {formatCurrency(property.revenue)}
                  </td>
                  <td className="px-6 py-4 text-right text-red-600">
                    {formatCurrency(property.expenses)}
                  </td>
                  <td className="px-6 py-4 text-right font-semibold text-gray-900">
                    {formatCurrency(property.noi)}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <Badge className={property.occupancy >= 90 ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}>
                      {property.occupancy.toFixed(1)}%
                    </Badge>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <Badge className={property.collections_rate >= 95 ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}>
                      {property.collections_rate.toFixed(1)}%
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-gray-50">
              <tr>
                <td className="px-6 py-4 font-semibold text-gray-900">Portfolio Total</td>
                <td className="px-6 py-4 text-right font-semibold text-emerald-600">
                  {formatCurrency(propertyPerformance.reduce((sum, p) => sum + p.revenue, 0))}
                </td>
                <td className="px-6 py-4 text-right font-semibold text-red-600">
                  {formatCurrency(propertyPerformance.reduce((sum, p) => sum + p.expenses, 0))}
                </td>
                <td className="px-6 py-4 text-right font-semibold text-gray-900">
                  {formatCurrency(propertyPerformance.reduce((sum, p) => sum + p.noi, 0))}
                </td>
                <td></td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </div>
  );
};

export default FinancialDashboard;
