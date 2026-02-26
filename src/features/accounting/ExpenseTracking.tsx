// Expense Tracking Component
// src/features/accounting/ExpenseTracking.tsx

import React, { useState, useEffect } from 'react';
import {
  Receipt,
  Plus,
  Search,
  Filter,
  Calendar,
  Building,
  Tag,
  DollarSign,
  Upload,
  Download,
  Trash2,
  Edit,
  CheckCircle,
  Clock,
  AlertCircle,
  Loader2,
  ChevronDown,
  FileText,
  User,
  CreditCard,
  TrendingUp,
  TrendingDown,
  Repeat,
  Camera
} from 'lucide-react';
import { format, parseISO, startOfMonth, endOfMonth, subMonths } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface Expense {
  id: string;
  description: string;
  amount: number;
  date: string;
  category: string;
  subcategory?: string;
  property_id?: string;
  property_name?: string;
  unit_id?: string;
  unit_number?: string;
  vendor_id?: string;
  vendor_name?: string;
  payment_method: 'cash' | 'check' | 'credit_card' | 'bank_transfer' | 'other';
  status: 'pending' | 'approved' | 'paid' | 'rejected';
  is_recurring: boolean;
  recurrence_pattern?: string;
  tax_deductible: boolean;
  receipt_url?: string;
  notes?: string;
  created_by: string;
  created_at: string;
  approved_by?: string;
  approved_at?: string;
}

interface ExpenseCategory {
  id: string;
  name: string;
  icon: string;
  subcategories: string[];
  budget?: number;
}

interface ExpenseSummary {
  total_mtd: number;
  total_ytd: number;
  pending_approval: number;
  by_category: { category: string; amount: number }[];
  by_property: { property: string; amount: number }[];
  trend_vs_last_month: number;
}

const expenseApi = {
  getExpenses: async (filters?: Record<string, string>): Promise<Expense[]> => {
    const response = await apiClient.get('/expenses', { params: filters });
    return response.data;
  },
  getExpense: async (id: string): Promise<Expense> => {
    const response = await apiClient.get(`/expenses/${id}`);
    return response.data;
  },
  createExpense: async (data: Partial<Expense>): Promise<Expense> => {
    const response = await apiClient.post('/expenses', data);
    return response.data;
  },
  updateExpense: async (id: string, data: Partial<Expense>): Promise<Expense> => {
    const response = await apiClient.patch(`/expenses/${id}`, data);
    return response.data;
  },
  deleteExpense: async (id: string): Promise<void> => {
    await apiClient.delete(`/expenses/${id}`);
  },
  approveExpense: async (id: string): Promise<void> => {
    await apiClient.post(`/expenses/${id}/approve`);
  },
  rejectExpense: async (id: string, reason: string): Promise<void> => {
    await apiClient.post(`/expenses/${id}/reject`, { reason });
  },
  uploadReceipt: async (id: string, file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('receipt', file);
    const response = await apiClient.post(`/expenses/${id}/receipt`, formData);
    return response.data.url;
  },
  getSummary: async (period: string): Promise<ExpenseSummary> => {
    const response = await apiClient.get('/expenses/summary', { params: { period } });
    return response.data;
  },
  getCategories: async (): Promise<ExpenseCategory[]> => {
    const response = await apiClient.get('/expense-categories');
    return response.data;
  },
  exportExpenses: async (filters: Record<string, string>): Promise<Blob> => {
    const response = await apiClient.get('/expenses/export', {
      params: filters,
      responseType: 'blob'
    });
    return response.data;
  }
};

const categoryConfig: Record<string, { icon: string; color: string }> = {
  maintenance: { icon: '🔧', color: 'bg-blue-100 text-blue-700' },
  utilities: { icon: '💡', color: 'bg-amber-100 text-amber-700' },
  insurance: { icon: '🛡️', color: 'bg-green-100 text-green-700' },
  taxes: { icon: '🏛️', color: 'bg-red-100 text-red-700' },
  supplies: { icon: '📦', color: 'bg-violet-100 text-violet-700' },
  legal: { icon: '⚖️', color: 'bg-indigo-100 text-indigo-700' },
  marketing: { icon: '📢', color: 'bg-pink-100 text-pink-700' },
  professional: { icon: '💼', color: 'bg-cyan-100 text-cyan-700' },
  mortgage: { icon: '🏦', color: 'bg-emerald-100 text-emerald-700' },
  other: { icon: '📋', color: 'bg-gray-100 text-gray-700' }
};

const statusConfig = {
  pending: { label: 'Pending', color: 'bg-amber-100 text-amber-700', icon: Clock },
  approved: { label: 'Approved', color: 'bg-blue-100 text-blue-700', icon: CheckCircle },
  paid: { label: 'Paid', color: 'bg-emerald-100 text-emerald-700', icon: CheckCircle },
  rejected: { label: 'Rejected', color: 'bg-red-100 text-red-700', icon: AlertCircle }
};

const paymentMethodConfig = {
  cash: { label: 'Cash', icon: '💵' },
  check: { label: 'Check', icon: '📝' },
  credit_card: { label: 'Credit Card', icon: '💳' },
  bank_transfer: { label: 'Bank Transfer', icon: '🏦' },
  other: { label: 'Other', icon: '💰' }
};

export const ExpenseTracking: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [summary, setSummary] = useState<ExpenseSummary | null>(null);
  const [categories, setCategories] = useState<ExpenseCategory[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [propertyFilter, setPropertyFilter] = useState<string>('');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);

  useEffect(() => {
    loadData();
  }, [statusFilter, categoryFilter, propertyFilter, dateRange]);

  const loadData = async () => {
    try {
      setLoading(true);
      const filters: Record<string, string> = {};
      if (statusFilter !== 'all') filters.status = statusFilter;
      if (categoryFilter !== 'all') filters.category = categoryFilter;
      if (propertyFilter) filters.property_id = propertyFilter;
      if (dateRange.start) filters.start_date = dateRange.start;
      if (dateRange.end) filters.end_date = dateRange.end;

      const [expenseData, summaryData, categoryData] = await Promise.all([
        expenseApi.getExpenses(filters),
        expenseApi.getSummary('current_month'),
        expenseApi.getCategories()
      ]);

      setExpenses(expenseData);
      setSummary(summaryData);
      setCategories(categoryData);
    } catch (error) {
      showToast('Failed to load expenses', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (expense: Expense) => {
    try {
      await expenseApi.approveExpense(expense.id);
      showToast('Expense approved', 'success');
      loadData();
    } catch (error) {
      showToast('Failed to approve', 'error');
    }
  };

  const handleDelete = async (expense: Expense) => {
    if (!confirm('Delete this expense?')) return;
    
    try {
      await expenseApi.deleteExpense(expense.id);
      showToast('Expense deleted', 'success');
      loadData();
    } catch (error) {
      showToast('Failed to delete', 'error');
    }
  };

  const handleExport = async () => {
    try {
      const filters: Record<string, string> = {};
      if (statusFilter !== 'all') filters.status = statusFilter;
      if (categoryFilter !== 'all') filters.category = categoryFilter;
      
      const blob = await expenseApi.exportExpenses(filters);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `expenses-${format(new Date(), 'yyyy-MM-dd')}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Export downloaded', 'success');
    } catch (error) {
      showToast('Failed to export', 'error');
    }
  };

  const filteredExpenses = expenses.filter(exp => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        exp.description.toLowerCase().includes(query) ||
        exp.vendor_name?.toLowerCase().includes(query) ||
        exp.property_name?.toLowerCase().includes(query)
      );
    }
    return true;
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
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
          <h1 className="text-2xl font-bold text-gray-900">Expense Tracking</h1>
          <p className="text-gray-500 mt-1">Track and manage property expenses</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleExport}
            className="px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 flex items-center gap-2"
          >
            <Download size={18} />
            Export
          </button>
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
          >
            <Plus size={18} />
            Add Expense
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-4 gap-4">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">This Month</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {formatCurrency(summary.total_mtd)}
                </p>
              </div>
              <div className="p-3 bg-violet-100 rounded-xl">
                <DollarSign className="text-violet-600" size={24} />
              </div>
            </div>
            <div className={`flex items-center gap-1 mt-3 text-sm ${
              summary.trend_vs_last_month <= 0 ? 'text-emerald-600' : 'text-red-600'
            }`}>
              {summary.trend_vs_last_month <= 0 ? (
                <TrendingDown size={16} />
              ) : (
                <TrendingUp size={16} />
              )}
              {Math.abs(summary.trend_vs_last_month).toFixed(1)}% vs last month
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Year to Date</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {formatCurrency(summary.total_ytd)}
                </p>
              </div>
              <div className="p-3 bg-blue-100 rounded-xl">
                <Calendar className="text-blue-600" size={24} />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Pending Approval</p>
                <p className="text-2xl font-bold text-amber-600 mt-1">
                  {formatCurrency(summary.pending_approval)}
                </p>
              </div>
              <div className="p-3 bg-amber-100 rounded-xl">
                <Clock className="text-amber-600" size={24} />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <p className="text-sm text-gray-500 mb-3">Top Categories</p>
            <div className="space-y-2">
              {summary.by_category.slice(0, 3).map(cat => {
                const config = categoryConfig[cat.category] || categoryConfig.other;
                return (
                  <div key={cat.category} className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-sm">
                      <span>{config.icon}</span>
                      <span className="capitalize">{cat.category}</span>
                    </span>
                    <span className="text-sm font-medium">{formatCurrency(cat.amount)}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-4">
        <div className="flex items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search expenses..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            <option value="all">All Status</option>
            {Object.entries(statusConfig).map(([key, config]) => (
              <option key={key} value={key}>{config.label}</option>
            ))}
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            <option value="all">All Categories</option>
            {Object.keys(categoryConfig).map(cat => (
              <option key={cat} value={cat} className="capitalize">{cat}</option>
            ))}
          </select>

          <div className="flex items-center gap-2">
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
            <span className="text-gray-400">to</span>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
        </div>
      </div>

      {/* Expenses Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        {filteredExpenses.length === 0 ? (
          <div className="text-center py-12">
            <Receipt className="mx-auto text-gray-300 mb-4" size={48} />
            <h3 className="font-semibold text-gray-900">No Expenses</h3>
            <p className="text-gray-500 mt-1">No expenses match your filter criteria</p>
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Date</th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Description</th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Category</th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Property</th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Vendor</th>
                <th className="px-6 py-3 text-right text-sm font-medium text-gray-500">Amount</th>
                <th className="px-6 py-3 text-center text-sm font-medium text-gray-500">Status</th>
                <th className="px-6 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredExpenses.map(expense => {
                const category = categoryConfig[expense.category] || categoryConfig.other;
                const status = statusConfig[expense.status];
                const StatusIcon = status.icon;

                return (
                  <tr key={expense.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-gray-500">
                      {format(parseISO(expense.date), 'MMM d, yyyy')}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-gray-900">{expense.description}</p>
                        {expense.is_recurring && (
                          <Repeat size={14} className="text-violet-500" />
                        )}
                        {expense.receipt_url && (
                          <FileText size={14} className="text-gray-400" />
                        )}
                        {expense.tax_deductible && (
                          <Badge className="bg-emerald-100 text-emerald-700 text-xs">Tax</Badge>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <Badge className={category.color}>
                        <span className="mr-1">{category.icon}</span>
                        <span className="capitalize">{expense.category}</span>
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-gray-500">
                      {expense.property_name || '-'}
                      {expense.unit_number && ` #${expense.unit_number}`}
                    </td>
                    <td className="px-6 py-4 text-gray-500">
                      {expense.vendor_name || '-'}
                    </td>
                    <td className="px-6 py-4 text-right font-medium text-gray-900">
                      {formatCurrency(expense.amount)}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <Badge className={status.color}>
                        <StatusIcon size={14} className="mr-1" />
                        {status.label}
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 justify-end">
                        {expense.status === 'pending' && (
                          <button
                            onClick={() => handleApprove(expense)}
                            className="p-2 text-emerald-600 hover:bg-emerald-50 rounded"
                          >
                            <CheckCircle size={18} />
                          </button>
                        )}
                        <button
                          onClick={() => {
                            setSelectedExpense(expense);
                            setShowDetailModal(true);
                          }}
                          className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded"
                        >
                          <Edit size={18} />
                        </button>
                        <button
                          onClick={() => handleDelete(expense)}
                          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <CreateExpenseModal
          categories={categories}
          onClose={() => setShowCreateModal(false)}
          onCreated={() => {
            setShowCreateModal(false);
            loadData();
          }}
        />
      )}

      {/* Detail Modal */}
      {showDetailModal && selectedExpense && (
        <ExpenseDetailModal
          expense={selectedExpense}
          onClose={() => {
            setShowDetailModal(false);
            setSelectedExpense(null);
          }}
          onUpdate={() => {
            loadData();
          }}
        />
      )}
    </div>
  );
};

// Create Expense Modal
interface CreateExpenseModalProps {
  categories: ExpenseCategory[];
  onClose: () => void;
  onCreated: () => void;
}

const CreateExpenseModal: React.FC<CreateExpenseModalProps> = ({
  categories,
  onClose,
  onCreated
}) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    description: '',
    amount: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    category: 'maintenance',
    subcategory: '',
    property_id: '',
    vendor_id: '',
    payment_method: 'bank_transfer',
    is_recurring: false,
    recurrence_pattern: 'monthly',
    tax_deductible: false,
    notes: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      await expenseApi.createExpense({
        ...formData,
        amount: parseFloat(formData.amount)
      });
      showToast('Expense created', 'success');
      onCreated();
    } catch (error) {
      showToast('Failed to create expense', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Add Expense" size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <input
              type="text"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              required
              placeholder="e.g., HVAC repair, cleaning supplies"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Amount
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.amount}
                onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                required
                className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Date
            </label>
            <input
              type="date"
              value={formData.date}
              onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Category
            </label>
            <select
              value={formData.category}
              onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              {Object.entries(categoryConfig).map(([key, config]) => (
                <option key={key} value={key}>
                  {config.icon} {key.charAt(0).toUpperCase() + key.slice(1)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Payment Method
            </label>
            <select
              value={formData.payment_method}
              onChange={(e) => setFormData(prev => ({ ...prev, payment_method: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              {Object.entries(paymentMethodConfig).map(([key, config]) => (
                <option key={key} value={key}>
                  {config.icon} {config.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Property (optional)
            </label>
            <select
              value={formData.property_id}
              onChange={(e) => setFormData(prev => ({ ...prev, property_id: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              <option value="">Not property-specific</option>
              <option value="1">Sunset Apartments</option>
              <option value="2">Downtown Plaza</option>
              <option value="3">Harbor View Complex</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Vendor (optional)
            </label>
            <select
              value={formData.vendor_id}
              onChange={(e) => setFormData(prev => ({ ...prev, vendor_id: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              <option value="">Select vendor...</option>
              <option value="1">ABC Plumbing</option>
              <option value="2">City Electric</option>
              <option value="3">CleanPro Services</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={formData.is_recurring}
              onChange={(e) => setFormData(prev => ({ ...prev, is_recurring: e.target.checked }))}
              className="rounded text-violet-600 focus:ring-violet-500"
            />
            <span className="text-sm text-gray-700">Recurring expense</span>
          </label>

          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={formData.tax_deductible}
              onChange={(e) => setFormData(prev => ({ ...prev, tax_deductible: e.target.checked }))}
              className="rounded text-violet-600 focus:ring-violet-500"
            />
            <span className="text-sm text-gray-700">Tax deductible</span>
          </label>
        </div>

        {formData.is_recurring && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Recurrence Pattern
            </label>
            <select
              value={formData.recurrence_pattern}
              onChange={(e) => setFormData(prev => ({ ...prev, recurrence_pattern: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
              <option value="quarterly">Quarterly</option>
              <option value="annually">Annually</option>
            </select>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Notes (optional)
          </label>
          <textarea
            value={formData.notes}
            onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50 flex items-center gap-2"
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            Add Expense
          </button>
        </div>
      </form>
    </Modal>
  );
};

// Expense Detail Modal
interface ExpenseDetailModalProps {
  expense: Expense;
  onClose: () => void;
  onUpdate: () => void;
}

const ExpenseDetailModal: React.FC<ExpenseDetailModalProps> = ({
  expense,
  onClose,
  onUpdate
}) => {
  const { showToast } = useToast();
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleUploadReceipt = async (file: File) => {
    try {
      setUploading(true);
      await expenseApi.uploadReceipt(expense.id, file);
      showToast('Receipt uploaded', 'success');
      onUpdate();
    } catch (error) {
      showToast('Failed to upload receipt', 'error');
    } finally {
      setUploading(false);
    }
  };

  const category = categoryConfig[expense.category] || categoryConfig.other;
  const status = statusConfig[expense.status];
  const paymentMethod = paymentMethodConfig[expense.payment_method];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Expense Details" size="lg">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between p-4 bg-gray-50 rounded-lg">
          <div>
            <div className="flex items-center gap-3">
              <span className="text-2xl">{category.icon}</span>
              <h3 className="text-lg font-semibold text-gray-900">{expense.description}</h3>
            </div>
            <div className="flex items-center gap-2 mt-2">
              <Badge className={category.color}>
                {expense.category}
              </Badge>
              <Badge className={status.color}>
                {status.label}
              </Badge>
              {expense.is_recurring && (
                <Badge className="bg-violet-100 text-violet-700">
                  <Repeat size={12} className="mr-1" />
                  Recurring
                </Badge>
              )}
              {expense.tax_deductible && (
                <Badge className="bg-emerald-100 text-emerald-700">
                  Tax Deductible
                </Badge>
              )}
            </div>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-gray-900">
              {formatCurrency(expense.amount)}
            </p>
            <p className="text-sm text-gray-500">
              {format(parseISO(expense.date), 'MMMM d, yyyy')}
            </p>
          </div>
        </div>

        {/* Details */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-500">Property</p>
            <p className="font-medium text-gray-900">
              {expense.property_name || 'Not specified'}
              {expense.unit_number && ` - Unit ${expense.unit_number}`}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Vendor</p>
            <p className="font-medium text-gray-900">
              {expense.vendor_name || 'Not specified'}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Payment Method</p>
            <p className="font-medium text-gray-900">
              {paymentMethod.icon} {paymentMethod.label}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Created By</p>
            <p className="font-medium text-gray-900">{expense.created_by}</p>
          </div>
          {expense.approved_by && (
            <div>
              <p className="text-sm text-gray-500">Approved By</p>
              <p className="font-medium text-gray-900">
                {expense.approved_by} on {format(parseISO(expense.approved_at!), 'MMM d, yyyy')}
              </p>
            </div>
          )}
        </div>

        {/* Notes */}
        {expense.notes && (
          <div>
            <p className="text-sm text-gray-500 mb-1">Notes</p>
            <p className="text-gray-700">{expense.notes}</p>
          </div>
        )}

        {/* Receipt */}
        <div>
          <p className="text-sm text-gray-500 mb-2">Receipt</p>
          {expense.receipt_url ? (
            <div className="p-4 bg-gray-50 rounded-lg flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FileText className="text-gray-400" size={24} />
                <span>Receipt attached</span>
              </div>
              <a
                href={expense.receipt_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-violet-600 hover:text-violet-700"
              >
                View Receipt
              </a>
            </div>
          ) : (
            <div className="p-4 border-2 border-dashed border-gray-300 rounded-lg text-center">
              <Camera className="mx-auto text-gray-400 mb-2" size={24} />
              <p className="text-gray-500 mb-2">No receipt attached</p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,.pdf"
                onChange={(e) => e.target.files?.[0] && handleUploadReceipt(e.target.files[0])}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="px-4 py-2 text-violet-600 border border-violet-600 rounded-lg hover:bg-violet-50"
              >
                {uploading ? 'Uploading...' : 'Upload Receipt'}
              </button>
            </div>
          )}
        </div>

        <div className="flex justify-end pt-4 border-t">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            Close
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default ExpenseTracking;
