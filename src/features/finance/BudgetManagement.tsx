// Budget Management Component
// src/features/finance/BudgetManagement.tsx

import React, { useState, useEffect } from 'react';
import {
  DollarSign,
  Plus,
  Edit,
  Trash2,
  Calendar,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  Building,
  ChevronDown,
  ChevronRight,
  Loader2,
  Download,
  Copy,
  BarChart3,
  PieChart,
  Target,
  AlertCircle
} from 'lucide-react';
import { format, parseISO, startOfYear, endOfYear, subYears } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface Budget {
  id: string;
  name: string;
  property_id?: string;
  property_name?: string;
  fiscal_year: number;
  status: 'draft' | 'pending' | 'approved' | 'active' | 'closed';
  total_income: number;
  total_expenses: number;
  net_income: number;
  categories: BudgetCategory[];
  created_at: string;
  approved_at?: string;
  approved_by?: string;
}

interface BudgetCategory {
  id: string;
  name: string;
  type: 'income' | 'expense';
  budgeted: number;
  actual: number;
  variance: number;
  variance_percentage: number;
  monthly_breakdown: MonthlyBudget[];
  subcategories?: BudgetSubcategory[];
}

interface BudgetSubcategory {
  id: string;
  name: string;
  budgeted: number;
  actual: number;
  variance: number;
}

interface MonthlyBudget {
  month: string;
  budgeted: number;
  actual: number;
  variance: number;
}

interface BudgetComparison {
  category: string;
  current_year_budget: number;
  current_year_actual: number;
  prior_year_actual: number;
  year_over_year_change: number;
}

const budgetApi = {
  getBudgets: async (year?: number, propertyId?: string): Promise<Budget[]> => {
    const response = await apiClient.get('/budgets', {
      params: { year, property_id: propertyId }
    });
    return response.data;
  },
  getBudget: async (id: string): Promise<Budget> => {
    const response = await apiClient.get(`/budgets/${id}`);
    return response.data;
  },
  createBudget: async (data: Partial<Budget>): Promise<Budget> => {
    const response = await apiClient.post('/budgets', data);
    return response.data;
  },
  updateBudget: async (id: string, data: Partial<Budget>): Promise<Budget> => {
    const response = await apiClient.patch(`/budgets/${id}`, data);
    return response.data;
  },
  deleteBudget: async (id: string): Promise<void> => {
    await apiClient.delete(`/budgets/${id}`);
  },
  approveBudget: async (id: string): Promise<void> => {
    await apiClient.post(`/budgets/${id}/approve`);
  },
  copyBudget: async (id: string, year: number): Promise<Budget> => {
    const response = await apiClient.post(`/budgets/${id}/copy`, { year });
    return response.data;
  },
  getComparison: async (id: string): Promise<BudgetComparison[]> => {
    const response = await apiClient.get(`/budgets/${id}/comparison`);
    return response.data;
  },
  exportBudget: async (id: string, format: 'pdf' | 'xlsx'): Promise<Blob> => {
    const response = await apiClient.get(`/budgets/${id}/export`, {
      params: { format },
      responseType: 'blob'
    });
    return response.data;
  }
};

const statusConfig = {
  draft: { label: 'Draft', color: 'bg-gray-100 text-gray-700' },
  pending: { label: 'Pending Approval', color: 'bg-amber-100 text-amber-700' },
  approved: { label: 'Approved', color: 'bg-blue-100 text-blue-700' },
  active: { label: 'Active', color: 'bg-emerald-100 text-emerald-700' },
  closed: { label: 'Closed', color: 'bg-gray-100 text-gray-500' }
};

const incomeCategories = [
  'Rental Income',
  'Late Fees',
  'Application Fees',
  'Pet Fees',
  'Parking Income',
  'Laundry Income',
  'Other Income'
];

const expenseCategories = [
  'Management Fees',
  'Repairs & Maintenance',
  'Utilities',
  'Insurance',
  'Property Taxes',
  'Landscaping',
  'Cleaning',
  'Marketing',
  'Legal & Professional',
  'Administrative',
  'Capital Expenditures',
  'Reserves',
  'Other Expenses'
];

export const BudgetManagement: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [yearFilter, setYearFilter] = useState<number>(new Date().getFullYear());
  const [propertyFilter, setPropertyFilter] = useState<string>('');
  const [selectedBudget, setSelectedBudget] = useState<Budget | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [activeView, setActiveView] = useState<'overview' | 'detail' | 'comparison'>('overview');

  useEffect(() => {
    loadBudgets();
  }, [yearFilter, propertyFilter]);

  const loadBudgets = async () => {
    try {
      setLoading(true);
      const data = await budgetApi.getBudgets(
        yearFilter,
        propertyFilter || undefined
      );
      setBudgets(data);
    } catch (error) {
      showToast('Failed to load budgets', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (budget: Budget) => {
    try {
      await budgetApi.approveBudget(budget.id);
      showToast('Budget approved', 'success');
      loadBudgets();
    } catch (error) {
      showToast('Failed to approve budget', 'error');
    }
  };

  const handleDelete = async (budget: Budget) => {
    if (!confirm(`Delete budget "${budget.name}"?`)) return;
    
    try {
      await budgetApi.deleteBudget(budget.id);
      showToast('Budget deleted', 'success');
      loadBudgets();
    } catch (error) {
      showToast('Failed to delete budget', 'error');
    }
  };

  const handleCopy = async (budget: Budget) => {
    try {
      await budgetApi.copyBudget(budget.id, new Date().getFullYear() + 1);
      showToast('Budget copied to next year', 'success');
      loadBudgets();
    } catch (error) {
      showToast('Failed to copy budget', 'error');
    }
  };

  const handleExport = async (budget: Budget, format: 'pdf' | 'xlsx') => {
    try {
      const blob = await budgetApi.exportBudget(budget.id, format);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `budget-${budget.name}-${budget.fiscal_year}.${format}`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Budget exported', 'success');
    } catch (error) {
      showToast('Failed to export budget', 'error');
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

  const portfolioTotals = budgets.reduce((acc, budget) => ({
    income: acc.income + budget.total_income,
    expenses: acc.expenses + budget.total_expenses,
    net: acc.net + budget.net_income
  }), { income: 0, expenses: 0, net: 0 });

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
          <h1 className="text-2xl font-bold text-gray-900">Budget Management</h1>
          <p className="text-gray-500 mt-1">Plan and track property budgets</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
        >
          <Plus size={18} />
          Create Budget
        </button>
      </div>

      {/* Portfolio Summary */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Budgeted Income</p>
              <p className="text-2xl font-bold text-emerald-600">
                {formatCurrency(portfolioTotals.income)}
              </p>
            </div>
            <div className="p-3 bg-emerald-100 rounded-xl">
              <TrendingUp className="text-emerald-600" size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Budgeted Expenses</p>
              <p className="text-2xl font-bold text-red-600">
                {formatCurrency(portfolioTotals.expenses)}
              </p>
            </div>
            <div className="p-3 bg-red-100 rounded-xl">
              <TrendingDown className="text-red-600" size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Net Operating Income</p>
              <p className={`text-2xl font-bold ${portfolioTotals.net >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                {formatCurrency(portfolioTotals.net)}
              </p>
            </div>
            <div className="p-3 bg-violet-100 rounded-xl">
              <Target className="text-violet-600" size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Budgets</p>
              <p className="text-2xl font-bold text-gray-900">{budgets.length}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-xl">
              <BarChart3 className="text-blue-600" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-4">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Calendar size={18} className="text-gray-400" />
            <select
              value={yearFilter}
              onChange={(e) => setYearFilter(parseInt(e.target.value))}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              {[...Array(5)].map((_, i) => {
                const year = new Date().getFullYear() + 1 - i;
                return <option key={year} value={year}>{year}</option>;
              })}
            </select>
          </div>

          <select
            value={propertyFilter}
            onChange={(e) => setPropertyFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            <option value="">All Properties</option>
            <option value="portfolio">Portfolio (Consolidated)</option>
            {budgets.filter(b => b.property_id).map(b => (
              <option key={b.property_id} value={b.property_id}>{b.property_name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Budgets List */}
      <div className="space-y-4">
        {budgets.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center">
            <DollarSign className="mx-auto text-gray-300 mb-4" size={48} />
            <h3 className="font-semibold text-gray-900">No Budgets Found</h3>
            <p className="text-gray-500 mt-1">Create your first budget for {yearFilter}</p>
          </div>
        ) : (
          budgets.map(budget => (
            <BudgetCard
              key={budget.id}
              budget={budget}
              onView={() => setSelectedBudget(budget)}
              onApprove={() => handleApprove(budget)}
              onCopy={() => handleCopy(budget)}
              onExport={(format) => handleExport(budget, format)}
              onDelete={() => handleDelete(budget)}
            />
          ))
        )}
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <CreateBudgetModal
          year={yearFilter}
          onClose={() => setShowCreateModal(false)}
          onCreated={() => {
            setShowCreateModal(false);
            loadBudgets();
          }}
        />
      )}

      {/* Detail Modal */}
      {selectedBudget && (
        <BudgetDetailModal
          budget={selectedBudget}
          onClose={() => setSelectedBudget(null)}
          onSaved={() => {
            setSelectedBudget(null);
            loadBudgets();
          }}
        />
      )}
    </div>
  );
};

// Budget Card Component
interface BudgetCardProps {
  budget: Budget;
  onView: () => void;
  onApprove: () => void;
  onCopy: () => void;
  onExport: (format: 'pdf' | 'xlsx') => void;
  onDelete: () => void;
}

const BudgetCard: React.FC<BudgetCardProps> = ({
  budget,
  onView,
  onApprove,
  onCopy,
  onExport,
  onDelete
}) => {
  const [expanded, setExpanded] = useState(false);
  const status = statusConfig[budget.status];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0
    }).format(amount);
  };

  // Calculate overall variance
  const incomeCategories = budget.categories.filter(c => c.type === 'income');
  const expenseCategories = budget.categories.filter(c => c.type === 'expense');
  
  const actualIncome = incomeCategories.reduce((sum, c) => sum + c.actual, 0);
  const actualExpenses = expenseCategories.reduce((sum, c) => sum + c.actual, 0);
  const actualNet = actualIncome - actualExpenses;
  const netVariance = actualNet - budget.net_income;

  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
      <div className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-violet-100 rounded-xl">
              <Building className="text-violet-600" size={24} />
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h3 className="font-semibold text-gray-900">{budget.name}</h3>
                <Badge className={status.color}>{status.label}</Badge>
              </div>
              <p className="text-sm text-gray-500 mt-1">
                {budget.property_name || 'Portfolio'} • FY {budget.fiscal_year}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-8">
            <div className="text-right">
              <p className="text-sm text-gray-500">Budgeted NOI</p>
              <p className="text-xl font-bold text-gray-900">
                {formatCurrency(budget.net_income)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">Actual NOI</p>
              <p className={`text-xl font-bold ${actualNet >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                {formatCurrency(actualNet)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">Variance</p>
              <p className={`text-xl font-bold ${netVariance >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                {netVariance >= 0 ? '+' : ''}{formatCurrency(netVariance)}
              </p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between mt-4 pt-4 border-t">
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900"
          >
            {expanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
            {expanded ? 'Hide Details' : 'Show Details'}
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={onView}
              className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Edit
            </button>
            {budget.status === 'pending' && (
              <button
                onClick={onApprove}
                className="px-3 py-1.5 text-sm bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
              >
                Approve
              </button>
            )}
            <button
              onClick={onCopy}
              className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded"
              title="Copy to next year"
            >
              <Copy size={16} />
            </button>
            <button
              onClick={() => onExport('xlsx')}
              className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded"
              title="Export"
            >
              <Download size={16} />
            </button>
            <button
              onClick={onDelete}
              className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"
              title="Delete"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Expanded Details */}
      {expanded && (
        <div className="border-t bg-gray-50 p-6">
          <div className="grid grid-cols-2 gap-8">
            {/* Income */}
            <div>
              <h4 className="font-medium text-emerald-700 mb-3">Income</h4>
              <div className="space-y-2">
                {incomeCategories.map(category => {
                  const isOverBudget = category.actual > category.budgeted;
                  const progress = category.budgeted > 0 
                    ? (category.actual / category.budgeted) * 100 
                    : 0;

                  return (
                    <div key={category.id}>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">{category.name}</span>
                        <span className={category.variance >= 0 ? 'text-emerald-600' : 'text-red-600'}>
                          {formatCurrency(category.actual)} / {formatCurrency(category.budgeted)}
                        </span>
                      </div>
                      <div className="h-1.5 bg-gray-200 rounded-full mt-1 overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${
                            progress >= 100 ? 'bg-emerald-500' : 'bg-emerald-400'
                          }`}
                          style={{ width: `${Math.min(progress, 100)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Expenses */}
            <div>
              <h4 className="font-medium text-red-700 mb-3">Expenses</h4>
              <div className="space-y-2">
                {expenseCategories.slice(0, 6).map(category => {
                  const isOverBudget = category.actual > category.budgeted;
                  const progress = category.budgeted > 0 
                    ? (category.actual / category.budgeted) * 100 
                    : 0;

                  return (
                    <div key={category.id}>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">{category.name}</span>
                        <span className={isOverBudget ? 'text-red-600' : 'text-emerald-600'}>
                          {formatCurrency(category.actual)} / {formatCurrency(category.budgeted)}
                        </span>
                      </div>
                      <div className="h-1.5 bg-gray-200 rounded-full mt-1 overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${
                            isOverBudget ? 'bg-red-500' : 'bg-amber-400'
                          }`}
                          style={{ width: `${Math.min(progress, 100)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Create Budget Modal
interface CreateBudgetModalProps {
  year: number;
  onClose: () => void;
  onCreated: () => void;
}

const CreateBudgetModal: React.FC<CreateBudgetModalProps> = ({ year, onClose, onCreated }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    property_id: '',
    fiscal_year: year,
    copy_from: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      await budgetApi.createBudget(formData);
      showToast('Budget created', 'success');
      onCreated();
    } catch (error) {
      showToast('Failed to create budget', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Create Budget" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Budget Name
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            required
            placeholder="e.g., Sunset Apartments 2025"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Property
          </label>
          <select
            value={formData.property_id}
            onChange={(e) => setFormData(prev => ({ ...prev, property_id: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            <option value="">Portfolio (All Properties)</option>
            <option value="1">Sunset Apartments</option>
            <option value="2">Downtown Plaza</option>
            <option value="3">Harbor View Complex</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Fiscal Year
          </label>
          <select
            value={formData.fiscal_year}
            onChange={(e) => setFormData(prev => ({ ...prev, fiscal_year: parseInt(e.target.value) }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            {[...Array(3)].map((_, i) => {
              const y = new Date().getFullYear() + i;
              return <option key={y} value={y}>{y}</option>;
            })}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Copy From (Optional)
          </label>
          <select
            value={formData.copy_from}
            onChange={(e) => setFormData(prev => ({ ...prev, copy_from: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            <option value="">Start from scratch</option>
            <option value="prior_year">Prior Year Budget</option>
            <option value="prior_actual">Prior Year Actuals</option>
          </select>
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
            Create Budget
          </button>
        </div>
      </form>
    </Modal>
  );
};

// Budget Detail Modal
interface BudgetDetailModalProps {
  budget: Budget;
  onClose: () => void;
  onSaved: () => void;
}

const BudgetDetailModal: React.FC<BudgetDetailModalProps> = ({ budget, onClose, onSaved }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'income' | 'expenses' | 'monthly'>('income');
  const [categories, setCategories] = useState(budget.categories);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      await budgetApi.updateBudget(budget.id, { categories });
      showToast('Budget saved', 'success');
      onSaved();
    } catch (error) {
      showToast('Failed to save budget', 'error');
    } finally {
      setLoading(false);
    }
  };

  const updateCategory = (id: string, budgeted: number) => {
    setCategories(prev => prev.map(c => 
      c.id === id ? { ...c, budgeted, variance: c.actual - budgeted } : c
    ));
  };

  const incomeItems = categories.filter(c => c.type === 'income');
  const expenseItems = categories.filter(c => c.type === 'expense');

  return (
    <Modal isOpen={true} onClose={onClose} title={`Edit Budget: ${budget.name}`} size="xl">
      <div className="space-y-6 max-h-[70vh] overflow-y-auto">
        {/* Tabs */}
        <div className="flex items-center gap-2 border-b">
          {[
            { id: 'income', label: 'Income' },
            { id: 'expenses', label: 'Expenses' },
            { id: 'monthly', label: 'Monthly View' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2 font-medium border-b-2 -mb-px transition ${
                activeTab === tab.id
                  ? 'border-violet-600 text-violet-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Income Tab */}
        {activeTab === 'income' && (
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Category</th>
                <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Budgeted</th>
                <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Actual</th>
                <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Variance</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {incomeItems.map(category => (
                <tr key={category.id}>
                  <td className="px-4 py-3 font-medium text-gray-900">{category.name}</td>
                  <td className="px-4 py-3">
                    <input
                      type="number"
                      value={category.budgeted}
                      onChange={(e) => updateCategory(category.id, parseFloat(e.target.value) || 0)}
                      className="w-full text-right px-2 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-violet-500"
                    />
                  </td>
                  <td className="px-4 py-3 text-right text-gray-600">
                    {formatCurrency(category.actual)}
                  </td>
                  <td className={`px-4 py-3 text-right font-medium ${
                    category.variance >= 0 ? 'text-emerald-600' : 'text-red-600'
                  }`}>
                    {category.variance >= 0 ? '+' : ''}{formatCurrency(category.variance)}
                  </td>
                </tr>
              ))}
              <tr className="bg-gray-50 font-semibold">
                <td className="px-4 py-3">Total Income</td>
                <td className="px-4 py-3 text-right">
                  {formatCurrency(incomeItems.reduce((sum, c) => sum + c.budgeted, 0))}
                </td>
                <td className="px-4 py-3 text-right">
                  {formatCurrency(incomeItems.reduce((sum, c) => sum + c.actual, 0))}
                </td>
                <td className="px-4 py-3 text-right text-emerald-600">
                  {formatCurrency(incomeItems.reduce((sum, c) => sum + c.variance, 0))}
                </td>
              </tr>
            </tbody>
          </table>
        )}

        {/* Expenses Tab */}
        {activeTab === 'expenses' && (
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Category</th>
                <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Budgeted</th>
                <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Actual</th>
                <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Variance</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {expenseItems.map(category => {
                const isOverBudget = category.actual > category.budgeted;
                
                return (
                  <tr key={category.id}>
                    <td className="px-4 py-3 font-medium text-gray-900">
                      <div className="flex items-center gap-2">
                        {category.name}
                        {isOverBudget && (
                          <AlertTriangle className="text-red-500" size={14} />
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <input
                        type="number"
                        value={category.budgeted}
                        onChange={(e) => updateCategory(category.id, parseFloat(e.target.value) || 0)}
                        className="w-full text-right px-2 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-violet-500"
                      />
                    </td>
                    <td className="px-4 py-3 text-right text-gray-600">
                      {formatCurrency(category.actual)}
                    </td>
                    <td className={`px-4 py-3 text-right font-medium ${
                      isOverBudget ? 'text-red-600' : 'text-emerald-600'
                    }`}>
                      {isOverBudget ? '+' : ''}{formatCurrency(Math.abs(category.variance))}
                    </td>
                  </tr>
                );
              })}
              <tr className="bg-gray-50 font-semibold">
                <td className="px-4 py-3">Total Expenses</td>
                <td className="px-4 py-3 text-right">
                  {formatCurrency(expenseItems.reduce((sum, c) => sum + c.budgeted, 0))}
                </td>
                <td className="px-4 py-3 text-right">
                  {formatCurrency(expenseItems.reduce((sum, c) => sum + c.actual, 0))}
                </td>
                <td className="px-4 py-3 text-right text-red-600">
                  {formatCurrency(expenseItems.reduce((sum, c) => sum + c.variance, 0))}
                </td>
              </tr>
            </tbody>
          </table>
        )}

        {/* Monthly Tab */}
        {activeTab === 'monthly' && (
          <div className="text-center py-8 text-gray-500">
            Monthly breakdown view would display here with 12-month columns
          </div>
        )}

        {/* Footer */}
        <div className="flex justify-end gap-3 pt-4 border-t">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={loading}
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50 flex items-center gap-2"
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            Save Budget
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default BudgetManagement;
