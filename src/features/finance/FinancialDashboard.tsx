// Financial Dashboard Component
// src/features/finance/FinancialDashboard.tsx

import React, { useState, useEffect, useMemo } from 'react';
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  PieChart,
  BarChart3,
  Calendar,
  Download,
  Filter,
  Building,
  Loader2,
  ArrowUpRight,
  ArrowDownRight,
  CreditCard,
  Wallet,
  Receipt,
  AlertTriangle,
  ChevronRight
} from 'lucide-react';
import { format, subMonths, startOfMonth, endOfMonth } from 'date-fns';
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
  net_change: number;
  occupancy_rate: number;
  rent_collection_rate: number;
  outstanding_balance: number;
}

interface RevenueBreakdown {
  category: string;
  amount: number;
  percentage: number;
  color: string;
}

interface ExpenseBreakdown {
  category: string;
  amount: number;
  percentage: number;
  color: string;
}

interface MonthlyData {
  month: string;
  revenue: number;
  expenses: number;
  net_income: number;
}

interface PropertyFinancial {
  property_id: string;
  property_name: string;
  revenue: number;
  expenses: number;
  net_income: number;
  noi: number;
  occupancy_rate: number;
  units: number;
}

const financialApi = {
  getSummary: async (period: string): Promise<FinancialSummary> => {
    const response = await apiClient.get('/finance/summary', { params: { period } });
    return response.data;
  },
  getRevenueBreakdown: async (period: string): Promise<RevenueBreakdown[]> => {
    const response = await apiClient.get('/finance/revenue-breakdown', { params: { period } });
    return response.data;
  },
  getExpenseBreakdown: async (period: string): Promise<ExpenseBreakdown[]> => {
    const response = await apiClient.get('/finance/expense-breakdown', { params: { period } });
    return response.data;
  },
  getMonthlyTrend: async (months: number): Promise<MonthlyData[]> => {
    const response = await apiClient.get('/finance/monthly-trend', { params: { months } });
    return response.data;
  },
  getPropertyFinancials: async (period: string): Promise<PropertyFinancial[]> => {
    const response = await apiClient.get('/finance/by-property', { params: { period } });
    return response.data;
  },
  exportReport: async (type: string, period: string): Promise<Blob> => {
    const response = await apiClient.get('/finance/export', {
      params: { type, period },
      responseType: 'blob'
    });
    return response.data;
  }
};

const categoryColors: Record<string, string> = {
  rent: '#8b5cf6',
  fees: '#10b981',
  deposits: '#3b82f6',
  other_income: '#f59e0b',
  maintenance: '#ef4444',
  utilities: '#06b6d4',
  insurance: '#8b5cf6',
  taxes: '#f97316',
  management: '#6366f1',
  mortgage: '#ec4899',
  other_expense: '#6b7280'
};

export const FinancialDashboard: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('30d');
  const [summary, setSummary] = useState<FinancialSummary | null>(null);
  const [revenueBreakdown, setRevenueBreakdown] = useState<RevenueBreakdown[]>([]);
  const [expenseBreakdown, setExpenseBreakdown] = useState<ExpenseBreakdown[]>([]);
  const [monthlyData, setMonthlyData] = useState<MonthlyData[]>([]);
  const [propertyFinancials, setPropertyFinancials] = useState<PropertyFinancial[]>([]);
  const [activeView, setActiveView] = useState<'overview' | 'properties'>('overview');

  useEffect(() => {
    loadData();
  }, [period]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [summaryData, revenueData, expenseData, trendData, propertyData] = await Promise.all([
        financialApi.getSummary(period),
        financialApi.getRevenueBreakdown(period),
        financialApi.getExpenseBreakdown(period),
        financialApi.getMonthlyTrend(12),
        financialApi.getPropertyFinancials(period)
      ]);
      setSummary(summaryData);
      setRevenueBreakdown(revenueData);
      setExpenseBreakdown(expenseData);
      setMonthlyData(trendData);
      setPropertyFinancials(propertyData);
    } catch (error) {
      showToast('Failed to load financial data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async (type: string) => {
    try {
      const blob = await financialApi.exportReport(type, period);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${type}-report-${format(new Date(), 'yyyy-MM-dd')}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Report downloaded', 'success');
    } catch (error) {
      showToast('Failed to export report', 'error');
    }
  };

  const maxMonthlyValue = useMemo(() => {
    return Math.max(...monthlyData.map(d => Math.max(d.revenue, d.expenses)));
  }, [monthlyData]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="animate-spin text-violet-600" size={32} />
      </div>
    );
  }

  if (!summary) return null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Financial Dashboard</h1>
          <p className="text-gray-500 mt-1">Track revenue, expenses, and profitability</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            <option value="30d">This Month</option>
            <option value="90d">Last 3 Months</option>
            <option value="365d">This Year</option>
            <option value="ytd">Year to Date</option>
          </select>
          <div className="relative group">
            <button className="px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 flex items-center gap-2">
              <Download size={18} />
              Export
            </button>
            <div className="hidden group-hover:block absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl border py-1 z-10">
              <button
                onClick={() => handleExport('income-statement')}
                className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50"
              >
                Income Statement
              </button>
              <button
                onClick={() => handleExport('cash-flow')}
                className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50"
              >
                Cash Flow Report
              </button>
              <button
                onClick={() => handleExport('detailed')}
                className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50"
              >
                Detailed Report
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-4 gap-4">
        {/* Total Revenue */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div className="p-3 bg-emerald-100 rounded-xl">
              <TrendingUp className="text-emerald-600" size={24} />
            </div>
            {summary.revenue_change !== 0 && (
              <div className={`flex items-center gap-1 text-sm ${
                summary.revenue_change > 0 ? 'text-emerald-600' : 'text-red-600'
              }`}>
                {summary.revenue_change > 0 ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
                {Math.abs(summary.revenue_change).toFixed(1)}%
              </div>
            )}
          </div>
          <p className="text-3xl font-bold text-gray-900 mt-4">
            ${summary.total_revenue.toLocaleString()}
          </p>
          <p className="text-sm text-gray-500 mt-1">Total Revenue</p>
        </div>

        {/* Total Expenses */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div className="p-3 bg-red-100 rounded-xl">
              <TrendingDown className="text-red-600" size={24} />
            </div>
            {summary.expense_change !== 0 && (
              <div className={`flex items-center gap-1 text-sm ${
                summary.expense_change > 0 ? 'text-red-600' : 'text-emerald-600'
              }`}>
                {summary.expense_change > 0 ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
                {Math.abs(summary.expense_change).toFixed(1)}%
              </div>
            )}
          </div>
          <p className="text-3xl font-bold text-gray-900 mt-4">
            ${summary.total_expenses.toLocaleString()}
          </p>
          <p className="text-sm text-gray-500 mt-1">Total Expenses</p>
        </div>

        {/* Net Income */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div className={`p-3 rounded-xl ${summary.net_income >= 0 ? 'bg-violet-100' : 'bg-red-100'}`}>
              <Wallet className={summary.net_income >= 0 ? 'text-violet-600' : 'text-red-600'} size={24} />
            </div>
            {summary.net_change !== 0 && (
              <div className={`flex items-center gap-1 text-sm ${
                summary.net_change > 0 ? 'text-emerald-600' : 'text-red-600'
              }`}>
                {summary.net_change > 0 ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
                {Math.abs(summary.net_change).toFixed(1)}%
              </div>
            )}
          </div>
          <p className={`text-3xl font-bold mt-4 ${summary.net_income >= 0 ? 'text-gray-900' : 'text-red-600'}`}>
            ${Math.abs(summary.net_income).toLocaleString()}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            {summary.net_income >= 0 ? 'Net Income' : 'Net Loss'}
          </p>
        </div>

        {/* Collection Rate */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div className="p-3 bg-blue-100 rounded-xl">
              <CreditCard className="text-blue-600" size={24} />
            </div>
            {summary.outstanding_balance > 0 && (
              <div className="flex items-center gap-1 text-sm text-amber-600">
                <AlertTriangle size={16} />
                ${summary.outstanding_balance.toLocaleString()} due
              </div>
            )}
          </div>
          <p className={`text-3xl font-bold mt-4 ${
            summary.rent_collection_rate >= 95 ? 'text-emerald-600' :
            summary.rent_collection_rate >= 85 ? 'text-amber-600' : 'text-red-600'
          }`}>
            {summary.rent_collection_rate.toFixed(1)}%
          </p>
          <p className="text-sm text-gray-500 mt-1">Collection Rate</p>
        </div>
      </div>

      {/* View Toggle */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setActiveView('overview')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
            activeView === 'overview'
              ? 'bg-violet-600 text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          Overview
        </button>
        <button
          onClick={() => setActiveView('properties')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
            activeView === 'properties'
              ? 'bg-violet-600 text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          By Property
        </button>
      </div>

      {activeView === 'overview' && (
        <div className="grid grid-cols-3 gap-6">
          {/* Monthly Trend */}
          <div className="col-span-2 bg-white rounded-xl shadow-sm p-6">
            <h3 className="font-semibold text-gray-900 mb-6">Revenue vs Expenses Trend</h3>
            <div className="h-64 flex items-end gap-2">
              {monthlyData.slice(-12).map((data, index) => (
                <div key={index} className="flex-1 flex flex-col items-center">
                  <div className="relative w-full flex items-end gap-1 h-48">
                    <div
                      className="flex-1 bg-emerald-200 rounded-t transition-all hover:bg-emerald-300"
                      style={{ height: `${(data.revenue / maxMonthlyValue) * 100}%` }}
                      title={`Revenue: $${data.revenue.toLocaleString()}`}
                    />
                    <div
                      className="flex-1 bg-red-200 rounded-t transition-all hover:bg-red-300"
                      style={{ height: `${(data.expenses / maxMonthlyValue) * 100}%` }}
                      title={`Expenses: $${data.expenses.toLocaleString()}`}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-2">{data.month}</p>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-center gap-6 mt-4 pt-4 border-t">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-emerald-200 rounded" />
                <span className="text-sm text-gray-500">Revenue</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-red-200 rounded" />
                <span className="text-sm text-gray-500">Expenses</span>
              </div>
            </div>
          </div>

          {/* Revenue Breakdown */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Revenue Breakdown</h3>
            
            {/* Pie Chart Placeholder */}
            <div className="relative w-32 h-32 mx-auto mb-6">
              <svg viewBox="0 0 36 36" className="w-full h-full">
                {revenueBreakdown.reduce((acc, item, index) => {
                  const startAngle = acc.angle;
                  const sliceAngle = (item.percentage / 100) * 360;
                  const endAngle = startAngle + sliceAngle;
                  
                  const x1 = 18 + 15 * Math.cos((Math.PI * startAngle) / 180);
                  const y1 = 18 + 15 * Math.sin((Math.PI * startAngle) / 180);
                  const x2 = 18 + 15 * Math.cos((Math.PI * endAngle) / 180);
                  const y2 = 18 + 15 * Math.sin((Math.PI * endAngle) / 180);
                  
                  const largeArcFlag = sliceAngle > 180 ? 1 : 0;
                  
                  acc.paths.push(
                    <path
                      key={item.category}
                      d={`M 18 18 L ${x1} ${y1} A 15 15 0 ${largeArcFlag} 1 ${x2} ${y2} Z`}
                      fill={item.color}
                      className="hover:opacity-80 transition cursor-pointer"
                    />
                  );
                  
                  acc.angle = endAngle;
                  return acc;
                }, { paths: [] as JSX.Element[], angle: -90 }).paths}
              </svg>
            </div>

            <div className="space-y-2">
              {revenueBreakdown.map(item => (
                <div key={item.category} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-3 h-3 rounded"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-sm text-gray-600 capitalize">{item.category}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-medium text-gray-900">
                      ${item.amount.toLocaleString()}
                    </span>
                    <span className="text-xs text-gray-500 ml-2">{item.percentage.toFixed(0)}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Expense Breakdown */}
          <div className="col-span-3 bg-white rounded-xl shadow-sm p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Expense Breakdown</h3>
            <div className="grid grid-cols-6 gap-4">
              {expenseBreakdown.map(item => (
                <div key={item.category} className="text-center">
                  <div 
                    className="w-full h-24 rounded-lg mb-2 flex items-end"
                    style={{ backgroundColor: `${item.color}20` }}
                  >
                    <div
                      className="w-full rounded-lg transition-all"
                      style={{ 
                        height: `${item.percentage}%`,
                        backgroundColor: item.color
                      }}
                    />
                  </div>
                  <p className="text-sm font-medium text-gray-900">${item.amount.toLocaleString()}</p>
                  <p className="text-xs text-gray-500 capitalize">{item.category}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeView === 'properties' && (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Property</th>
                <th className="px-6 py-3 text-center text-sm font-medium text-gray-500">Units</th>
                <th className="px-6 py-3 text-center text-sm font-medium text-gray-500">Occupancy</th>
                <th className="px-6 py-3 text-right text-sm font-medium text-gray-500">Revenue</th>
                <th className="px-6 py-3 text-right text-sm font-medium text-gray-500">Expenses</th>
                <th className="px-6 py-3 text-right text-sm font-medium text-gray-500">NOI</th>
                <th className="px-6 py-3 text-right text-sm font-medium text-gray-500">Net Income</th>
                <th className="px-6 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {propertyFinancials.map(property => (
                <tr key={property.property_id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-gray-100 rounded-lg">
                        <Building className="text-gray-600" size={18} />
                      </div>
                      <span className="font-medium text-gray-900">{property.property_name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center text-gray-700">{property.units}</td>
                  <td className="px-6 py-4 text-center">
                    <span className={`font-medium ${
                      property.occupancy_rate >= 90 ? 'text-emerald-600' :
                      property.occupancy_rate >= 75 ? 'text-amber-600' : 'text-red-600'
                    }`}>
                      {property.occupancy_rate.toFixed(0)}%
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right text-emerald-600 font-medium">
                    ${property.revenue.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 text-right text-red-600">
                    ${property.expenses.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 text-right font-medium text-gray-900">
                    ${property.noi.toLocaleString()}
                  </td>
                  <td className={`px-6 py-4 text-right font-medium ${
                    property.net_income >= 0 ? 'text-emerald-600' : 'text-red-600'
                  }`}>
                    ${Math.abs(property.net_income).toLocaleString()}
                  </td>
                  <td className="px-6 py-4">
                    <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg">
                      <ChevronRight size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-gray-50 font-medium">
              <tr>
                <td className="px-6 py-4">Total</td>
                <td className="px-6 py-4 text-center">
                  {propertyFinancials.reduce((sum, p) => sum + p.units, 0)}
                </td>
                <td className="px-6 py-4 text-center">-</td>
                <td className="px-6 py-4 text-right text-emerald-600">
                  ${propertyFinancials.reduce((sum, p) => sum + p.revenue, 0).toLocaleString()}
                </td>
                <td className="px-6 py-4 text-right text-red-600">
                  ${propertyFinancials.reduce((sum, p) => sum + p.expenses, 0).toLocaleString()}
                </td>
                <td className="px-6 py-4 text-right">
                  ${propertyFinancials.reduce((sum, p) => sum + p.noi, 0).toLocaleString()}
                </td>
                <td className="px-6 py-4 text-right">
                  ${propertyFinancials.reduce((sum, p) => sum + p.net_income, 0).toLocaleString()}
                </td>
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
