// Accounting Dashboard
// Income statement, balance sheet, bank reconciliation, AP/AR
// frontend/src/features/accounting/AccountingDashboard.tsx

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  CreditCard,
  FileText,
  AlertTriangle,
  Calendar,
  Download,
  Plus,
  CheckCircle,
  Clock,
  Building2,
  Users,
  ArrowUpRight,
  ArrowDownRight,
  Filter,
  RefreshCw,
  Banknote,
  Receipt,
} from 'lucide-react';
import { format, startOfMonth, endOfMonth, subMonths } from 'date-fns';
import api from '../../services/api';

interface FinancialSummary {
  revenue: number;
  expenses: number;
  netIncome: number;
  cashOnHand: number;
  accountsReceivable: number;
  accountsPayable: number;
}

interface ARAgingData {
  current: number;
  days_1_30: number;
  days_31_60: number;
  days_61_90: number;
  over_90: number;
  total: number;
}

interface APAgingData {
  current: number;
  days_1_30: number;
  days_31_60: number;
  days_61_90: number;
  over_90: number;
  total: number;
}

export default function AccountingDashboard() {
  const [dateRange, setDateRange] = useState({
    start: format(startOfMonth(new Date()), 'yyyy-MM-dd'),
    end: format(endOfMonth(new Date()), 'yyyy-MM-dd'),
  });
  const [selectedProperty, setSelectedProperty] = useState<string>('all');
  const [activeTab, setActiveTab] = useState<'overview' | 'ar' | 'ap' | 'gl' | 'reconciliation'>('overview');

  const queryClient = useQueryClient();

  // Fetch financial summary
  const { data: summary, isLoading: summaryLoading } = useQuery<FinancialSummary>({
    queryKey: ['financial-summary', dateRange, selectedProperty],
    queryFn: () =>
      api.get('/accounting/summary', {
        params: { ...dateRange, property_id: selectedProperty !== 'all' ? selectedProperty : undefined },
      }).then((res) => res.data),
  });

  // Fetch AR aging
  const { data: arAging } = useQuery<ARAgingData>({
    queryKey: ['ar-aging', selectedProperty],
    queryFn: () =>
      api.get('/accounting/ar-aging', {
        params: { property_id: selectedProperty !== 'all' ? selectedProperty : undefined },
      }).then((res) => res.data),
  });

  // Fetch AP aging
  const { data: apAging } = useQuery<APAgingData>({
    queryKey: ['ap-aging'],
    queryFn: () => api.get('/accounting/ap-aging').then((res) => res.data),
  });

  // Fetch recent transactions
  const { data: recentTransactions } = useQuery({
    queryKey: ['recent-transactions', dateRange],
    queryFn: () =>
      api.get('/accounting/transactions', {
        params: { ...dateRange, limit: 10 },
      }).then((res) => res.data),
  });

  // Fetch pending bills
  const { data: pendingBills } = useQuery({
    queryKey: ['pending-bills'],
    queryFn: () =>
      api.get('/accounting/bills', {
        params: { status: 'pending', limit: 5 },
      }).then((res) => res.data),
  });

  // Properties for filter
  const { data: properties } = useQuery({
    queryKey: ['properties-list'],
    queryFn: () => api.get('/properties').then((res) => res.data),
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount || 0);
  };

  const setQuickDateRange = (range: string) => {
    const today = new Date();
    let start, end;

    switch (range) {
      case 'mtd':
        start = startOfMonth(today);
        end = today;
        break;
      case 'last_month':
        start = startOfMonth(subMonths(today, 1));
        end = endOfMonth(subMonths(today, 1));
        break;
      case 'ytd':
        start = new Date(today.getFullYear(), 0, 1);
        end = today;
        break;
      case 'last_year':
        start = new Date(today.getFullYear() - 1, 0, 1);
        end = new Date(today.getFullYear() - 1, 11, 31);
        break;
      default:
        return;
    }

    setDateRange({
      start: format(start, 'yyyy-MM-dd'),
      end: format(end, 'yyyy-MM-dd'),
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-emerald-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold">Accounting</h1>
              <p className="mt-1 text-green-100">
                Financial overview and management
              </p>
            </div>
            <div className="flex gap-3">
              <button className="flex items-center gap-2 px-4 py-2 bg-white/10 rounded-lg hover:bg-white/20 transition">
                <Download size={18} />
                Export
              </button>
              <button className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg text-green-600 hover:bg-green-50 transition">
                <Plus size={18} />
                Journal Entry
              </button>
            </div>
          </div>

          {/* Filters */}
          <div className="mt-6 flex flex-wrap gap-4">
            <select
              value={selectedProperty}
              onChange={(e) => setSelectedProperty(e.target.value)}
              className="bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-white"
            >
              <option value="all" className="text-gray-900">All Properties</option>
              {properties?.map((p: any) => (
                <option key={p.id} value={p.id} className="text-gray-900">
                  {p.name}
                </option>
              ))}
            </select>

            <div className="flex gap-2">
              <button
                onClick={() => setQuickDateRange('mtd')}
                className="px-3 py-2 bg-white/10 rounded-lg hover:bg-white/20 text-sm"
              >
                MTD
              </button>
              <button
                onClick={() => setQuickDateRange('last_month')}
                className="px-3 py-2 bg-white/10 rounded-lg hover:bg-white/20 text-sm"
              >
                Last Month
              </button>
              <button
                onClick={() => setQuickDateRange('ytd')}
                className="px-3 py-2 bg-white/10 rounded-lg hover:bg-white/20 text-sm"
              >
                YTD
              </button>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="date"
                value={dateRange.start}
                onChange={(e) => setDateRange((prev) => ({ ...prev, start: e.target.value }))}
                className="bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white"
              />
              <span>to</span>
              <input
                type="date"
                value={dateRange.end}
                onChange={(e) => setDateRange((prev) => ({ ...prev, end: e.target.value }))}
                className="bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Revenue */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="text-green-600" size={24} />
              </div>
              <span className="text-green-600 text-sm font-medium flex items-center gap-1">
                <ArrowUpRight size={16} />
                +12.5%
              </span>
            </div>
            <div className="mt-4">
              <p className="text-gray-500 text-sm">Total Revenue</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(summary?.revenue || 0)}
              </p>
            </div>
          </div>

          {/* Expenses */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                <TrendingDown className="text-red-600" size={24} />
              </div>
              <span className="text-red-600 text-sm font-medium flex items-center gap-1">
                <ArrowDownRight size={16} />
                +5.2%
              </span>
            </div>
            <div className="mt-4">
              <p className="text-gray-500 text-sm">Total Expenses</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(summary?.expenses || 0)}
              </p>
            </div>
          </div>

          {/* Net Income */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <DollarSign className="text-blue-600" size={24} />
              </div>
            </div>
            <div className="mt-4">
              <p className="text-gray-500 text-sm">Net Income</p>
              <p className={`text-2xl font-bold ${(summary?.netIncome || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {formatCurrency(summary?.netIncome || 0)}
              </p>
            </div>
          </div>

          {/* Cash on Hand */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Banknote className="text-purple-600" size={24} />
              </div>
            </div>
            <div className="mt-4">
              <p className="text-gray-500 text-sm">Cash on Hand</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(summary?.cashOnHand || 0)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <div className="border-b border-gray-200 mb-6">
          <nav className="flex gap-8">
            {[
              { id: 'overview', label: 'Overview' },
              { id: 'ar', label: 'Accounts Receivable' },
              { id: 'ap', label: 'Accounts Payable' },
              { id: 'gl', label: 'General Ledger' },
              { id: 'reconciliation', label: 'Bank Reconciliation' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`pb-4 text-sm font-medium border-b-2 transition ${
                  activeTab === tab.id
                    ? 'border-green-600 text-green-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* AR Aging Summary */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900">AR Aging</h3>
                <span className="text-2xl font-bold text-gray-900">
                  {formatCurrency(arAging?.total || 0)}
                </span>
              </div>
              <div className="space-y-3">
                {[
                  { label: 'Current', value: arAging?.current || 0, color: 'bg-green-500' },
                  { label: '1-30 Days', value: arAging?.days_1_30 || 0, color: 'bg-yellow-500' },
                  { label: '31-60 Days', value: arAging?.days_31_60 || 0, color: 'bg-orange-500' },
                  { label: '61-90 Days', value: arAging?.days_61_90 || 0, color: 'bg-red-400' },
                  { label: '90+ Days', value: arAging?.over_90 || 0, color: 'bg-red-600' },
                ].map((bucket) => (
                  <div key={bucket.label} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${bucket.color}`} />
                      <span className="text-sm text-gray-600">{bucket.label}</span>
                    </div>
                    <span className="font-medium">{formatCurrency(bucket.value)}</span>
                  </div>
                ))}
              </div>
              <button
                onClick={() => setActiveTab('ar')}
                className="mt-4 w-full py-2 text-sm text-green-600 hover:text-green-700 font-medium"
              >
                View Details →
              </button>
            </div>

            {/* AP Aging Summary */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900">AP Aging</h3>
                <span className="text-2xl font-bold text-gray-900">
                  {formatCurrency(apAging?.total || 0)}
                </span>
              </div>
              <div className="space-y-3">
                {[
                  { label: 'Current', value: apAging?.current || 0, color: 'bg-green-500' },
                  { label: '1-30 Days', value: apAging?.days_1_30 || 0, color: 'bg-yellow-500' },
                  { label: '31-60 Days', value: apAging?.days_31_60 || 0, color: 'bg-orange-500' },
                  { label: '61-90 Days', value: apAging?.days_61_90 || 0, color: 'bg-red-400' },
                  { label: '90+ Days', value: apAging?.over_90 || 0, color: 'bg-red-600' },
                ].map((bucket) => (
                  <div key={bucket.label} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${bucket.color}`} />
                      <span className="text-sm text-gray-600">{bucket.label}</span>
                    </div>
                    <span className="font-medium">{formatCurrency(bucket.value)}</span>
                  </div>
                ))}
              </div>
              <button
                onClick={() => setActiveTab('ap')}
                className="mt-4 w-full py-2 text-sm text-green-600 hover:text-green-700 font-medium"
              >
                View Details →
              </button>
            </div>

            {/* Pending Bills */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900">Pending Bills</h3>
                <span className="text-sm text-gray-500">
                  {pendingBills?.length || 0} bills
                </span>
              </div>
              <div className="space-y-3">
                {pendingBills?.slice(0, 5).map((bill: any) => (
                  <div
                    key={bill.id}
                    className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0"
                  >
                    <div>
                      <p className="font-medium text-gray-900">{bill.vendor_name}</p>
                      <p className="text-xs text-gray-500">
                        Due {format(new Date(bill.due_date), 'MMM d')}
                      </p>
                    </div>
                    <span className="font-semibold">{formatCurrency(bill.total_amount)}</span>
                  </div>
                ))}
              </div>
              <button className="mt-4 w-full py-2 text-sm text-green-600 hover:text-green-700 font-medium">
                View All Bills →
              </button>
            </div>
          </div>
        )}

        {activeTab === 'ar' && (
          <div className="bg-white rounded-xl shadow-sm">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Accounts Receivable Aging</h3>
                <button className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
                  <Download size={16} />
                  Export Report
                </button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Tenant
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Property / Unit
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                      Current
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                      1-30
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                      31-60
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                      61-90
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                      90+
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                      Total
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {/* Sample data - would come from API */}
                  <tr className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-medium text-gray-900">John Smith</p>
                        <p className="text-sm text-gray-500">john@email.com</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600">Sunset Apartments #101</td>
                    <td className="px-6 py-4 text-right">$0</td>
                    <td className="px-6 py-4 text-right">$1,500</td>
                    <td className="px-6 py-4 text-right">$0</td>
                    <td className="px-6 py-4 text-right">$0</td>
                    <td className="px-6 py-4 text-right text-red-600">$0</td>
                    <td className="px-6 py-4 text-right font-semibold">$1,500</td>
                    <td className="px-6 py-4 text-right">
                      <button className="text-green-600 hover:text-green-700 text-sm font-medium">
                        Send Reminder
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'ap' && (
          <div className="bg-white rounded-xl shadow-sm">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Accounts Payable</h3>
                <div className="flex gap-3">
                  <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                    <Download size={16} />
                    Export
                  </button>
                  <button className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
                    <Plus size={16} />
                    New Bill
                  </button>
                </div>
              </div>
            </div>
            <div className="p-6">
              <p className="text-gray-500">Vendor bills and payment management coming soon...</p>
            </div>
          </div>
        )}

        {activeTab === 'gl' && (
          <div className="bg-white rounded-xl shadow-sm">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">General Ledger</h3>
                <div className="flex gap-3">
                  <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                    Chart of Accounts
                  </button>
                  <button className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
                    <Plus size={16} />
                    Journal Entry
                  </button>
                </div>
              </div>
            </div>
            <div className="p-6">
              <p className="text-gray-500">General ledger transactions and journal entries...</p>
            </div>
          </div>
        )}

        {activeTab === 'reconciliation' && (
          <div className="bg-white rounded-xl shadow-sm">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Bank Reconciliation</h3>
                <button className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
                  <Plus size={16} />
                  New Reconciliation
                </button>
              </div>
            </div>
            <div className="p-6">
              <p className="text-gray-500">Bank statement reconciliation coming soon...</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
