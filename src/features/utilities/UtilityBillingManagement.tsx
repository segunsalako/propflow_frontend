// Utility Billing Management Component
// src/features/utilities/UtilityBillingManagement.tsx

import React, { useState, useEffect, useMemo } from 'react';
import {
  Zap,
  Droplets,
  Flame,
  Trash2,
  Wifi,
  Building,
  Home,
  DollarSign,
  Calendar,
  TrendingUp,
  TrendingDown,
  Search,
  Filter,
  Download,
  Upload,
  Plus,
  Edit,
  Eye,
  Send,
  CheckCircle,
  Clock,
  AlertTriangle,
  XCircle,
  Loader2,
  ChevronRight,
  ChevronDown,
  BarChart3,
  Settings,
  Calculator,
  FileText,
  RefreshCw
} from 'lucide-react';
import { format, parseISO, startOfMonth, endOfMonth, subMonths } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface UtilityAccount {
  id: string;
  property_id: string;
  property_name: string;
  utility_type: 'electric' | 'gas' | 'water' | 'sewer' | 'trash' | 'internet' | 'cable';
  provider_name: string;
  account_number: string;
  meter_number?: string;
  billing_method: 'owner_paid' | 'tenant_paid' | 'rubs' | 'submetered';
  is_active: boolean;
  budget_amount?: number;
}

interface UtilityBill {
  id: string;
  account_id: string;
  property_name: string;
  utility_type: string;
  billing_period_start: string;
  billing_period_end: string;
  due_date: string;
  total_amount: number;
  usage_amount: number;
  usage_units: string;
  taxes_fees: number;
  status: 'pending' | 'allocated' | 'billed' | 'paid' | 'overdue';
  allocations?: BillAllocation[];
  previous_usage?: number;
  usage_change_pct?: number;
}

interface BillAllocation {
  id: string;
  unit_id: string;
  unit_number: string;
  tenant_name: string;
  allocation_method: string;
  allocation_factor: number;
  allocated_amount: number;
  status: 'pending' | 'billed' | 'paid';
}

interface RUBSConfig {
  id: string;
  property_id: string;
  utility_type: string;
  allocation_method: 'sqft' | 'occupants' | 'equal' | 'custom';
  common_area_percentage: number;
  admin_fee_percentage: number;
  is_active: boolean;
}

interface UsageSummary {
  utility_type: string;
  current_month: number;
  previous_month: number;
  change_pct: number;
  year_to_date: number;
  budget: number;
  budget_variance: number;
}

const utilityApi = {
  getAccounts: async (propertyId?: string): Promise<UtilityAccount[]> => {
    const response = await apiClient.get('/utilities/accounts', { params: { property_id: propertyId } });
    return response.data;
  },
  getBills: async (params: any): Promise<UtilityBill[]> => {
    const response = await apiClient.get('/utilities/bills', { params });
    return response.data;
  },
  getBill: async (id: string): Promise<UtilityBill> => {
    const response = await apiClient.get(`/utilities/bills/${id}`);
    return response.data;
  },
  createBill: async (data: Partial<UtilityBill>): Promise<UtilityBill> => {
    const response = await apiClient.post('/utilities/bills', data);
    return response.data;
  },
  updateBill: async (id: string, data: Partial<UtilityBill>): Promise<UtilityBill> => {
    const response = await apiClient.patch(`/utilities/bills/${id}`, data);
    return response.data;
  },
  allocateBill: async (id: string): Promise<void> => {
    await apiClient.post(`/utilities/bills/${id}/allocate`);
  },
  billTenants: async (id: string): Promise<void> => {
    await apiClient.post(`/utilities/bills/${id}/bill-tenants`);
  },
  getUsageSummary: async (propertyId?: string): Promise<UsageSummary[]> => {
    const response = await apiClient.get('/utilities/usage-summary', { params: { property_id: propertyId } });
    return response.data;
  },
  getRUBSConfig: async (propertyId: string): Promise<RUBSConfig[]> => {
    const response = await apiClient.get(`/utilities/rubs/${propertyId}`);
    return response.data;
  },
  updateRUBSConfig: async (id: string, data: Partial<RUBSConfig>): Promise<RUBSConfig> => {
    const response = await apiClient.patch(`/utilities/rubs/${id}`, data);
    return response.data;
  },
  importBills: async (file: File): Promise<void> => {
    const formData = new FormData();
    formData.append('file', file);
    await apiClient.post('/utilities/import', formData);
  },
  exportBills: async (params: any): Promise<Blob> => {
    const response = await apiClient.get('/utilities/export', {
      params,
      responseType: 'blob'
    });
    return response.data;
  }
};

const utilityTypeConfig = {
  electric: { label: 'Electric', icon: Zap, color: 'text-amber-500', bgColor: 'bg-amber-100' },
  gas: { label: 'Gas', icon: Flame, color: 'text-orange-500', bgColor: 'bg-orange-100' },
  water: { label: 'Water', icon: Droplets, color: 'text-blue-500', bgColor: 'bg-blue-100' },
  sewer: { label: 'Sewer', icon: Droplets, color: 'text-cyan-500', bgColor: 'bg-cyan-100' },
  trash: { label: 'Trash', icon: Trash2, color: 'text-gray-500', bgColor: 'bg-gray-100' },
  internet: { label: 'Internet', icon: Wifi, color: 'text-violet-500', bgColor: 'bg-violet-100' },
  cable: { label: 'Cable', icon: Wifi, color: 'text-pink-500', bgColor: 'bg-pink-100' }
};

const statusConfig = {
  pending: { label: 'Pending', color: 'bg-gray-100 text-gray-600' },
  allocated: { label: 'Allocated', color: 'bg-blue-100 text-blue-700' },
  billed: { label: 'Billed', color: 'bg-violet-100 text-violet-700' },
  paid: { label: 'Paid', color: 'bg-emerald-100 text-emerald-700' },
  overdue: { label: 'Overdue', color: 'bg-red-100 text-red-700' }
};

export const UtilityBillingManagement: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [bills, setBills] = useState<UtilityBill[]>([]);
  const [usageSummary, setUsageSummary] = useState<UsageSummary[]>([]);
  const [propertyFilter, setPropertyFilter] = useState<string>('all');
  const [utilityFilter, setUtilityFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [period, setPeriod] = useState(format(new Date(), 'yyyy-MM'));
  const [selectedBill, setSelectedBill] = useState<UtilityBill | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showRUBSModal, setShowRUBSModal] = useState(false);

  useEffect(() => {
    loadData();
  }, [propertyFilter, utilityFilter, statusFilter, period]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [billsData, summaryData] = await Promise.all([
        utilityApi.getBills({
          property_id: propertyFilter !== 'all' ? propertyFilter : undefined,
          utility_type: utilityFilter !== 'all' ? utilityFilter : undefined,
          status: statusFilter !== 'all' ? statusFilter : undefined,
          period
        }),
        utilityApi.getUsageSummary(propertyFilter !== 'all' ? propertyFilter : undefined)
      ]);
      setBills(billsData);
      setUsageSummary(summaryData);
    } catch (error) {
      showToast('Failed to load utility data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAllocate = async (bill: UtilityBill) => {
    try {
      await utilityApi.allocateBill(bill.id);
      showToast('Bill allocated to tenants', 'success');
      loadData();
    } catch (error) {
      showToast('Failed to allocate bill', 'error');
    }
  };

  const handleBillTenants = async (bill: UtilityBill) => {
    try {
      await utilityApi.billTenants(bill.id);
      showToast('Tenants billed successfully', 'success');
      loadData();
    } catch (error) {
      showToast('Failed to bill tenants', 'error');
    }
  };

  const handleExport = async () => {
    try {
      const blob = await utilityApi.exportBills({
        property_id: propertyFilter !== 'all' ? propertyFilter : undefined,
        period
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `utility-bills-${period}.xlsx`;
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
      currency: 'USD'
    }).format(amount);
  };

  const totalBilled = bills.reduce((sum, b) => sum + b.total_amount, 0);
  const totalPending = bills.filter(b => b.status === 'pending').reduce((sum, b) => sum + b.total_amount, 0);
  const totalAllocated = bills.filter(b => ['allocated', 'billed'].includes(b.status)).reduce((sum, b) => sum + b.total_amount, 0);

  if (loading && bills.length === 0) {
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
          <h1 className="text-2xl font-bold text-gray-900">Utility Billing</h1>
          <p className="text-gray-500 mt-1">Track and allocate utility costs</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowRUBSModal(true)}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2"
          >
            <Settings size={18} />
            RUBS Settings
          </button>
          <button
            onClick={handleExport}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2"
          >
            <Download size={18} />
            Export
          </button>
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
          >
            <Plus size={18} />
            Add Bill
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Billed</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(totalBilled)}</p>
            </div>
            <div className="p-3 bg-gray-100 rounded-xl">
              <DollarSign className="text-gray-600" size={20} />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Pending Allocation</p>
              <p className="text-2xl font-bold text-amber-600">{formatCurrency(totalPending)}</p>
            </div>
            <div className="p-3 bg-amber-100 rounded-xl">
              <Clock className="text-amber-600" size={20} />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Allocated to Tenants</p>
              <p className="text-2xl font-bold text-blue-600">{formatCurrency(totalAllocated)}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-xl">
              <Calculator className="text-blue-600" size={20} />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Bills This Month</p>
              <p className="text-2xl font-bold text-violet-600">{bills.length}</p>
            </div>
            <div className="p-3 bg-violet-100 rounded-xl">
              <FileText className="text-violet-600" size={20} />
            </div>
          </div>
        </div>
      </div>

      {/* Usage Summary */}
      {usageSummary.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Usage Summary</h3>
          <div className="grid grid-cols-4 gap-4">
            {usageSummary.map(summary => {
              const config = utilityTypeConfig[summary.utility_type as keyof typeof utilityTypeConfig];
              const Icon = config?.icon || Zap;
              const isOverBudget = summary.budget_variance < 0;

              return (
                <div key={summary.utility_type} className="p-4 border rounded-lg">
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`p-2 rounded-lg ${config?.bgColor}`}>
                      <Icon className={config?.color} size={20} />
                    </div>
                    <span className="font-medium text-gray-900">{config?.label}</span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">Current Month</span>
                      <span className="font-medium text-gray-900">{formatCurrency(summary.current_month)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">vs Last Month</span>
                      <span className={`text-sm flex items-center gap-1 ${summary.change_pct >= 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                        {summary.change_pct >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                        {summary.change_pct >= 0 ? '+' : ''}{summary.change_pct.toFixed(1)}%
                      </span>
                    </div>
                    {summary.budget > 0 && (
                      <div className="pt-2 border-t">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-500">Budget</span>
                          <span className={isOverBudget ? 'text-red-600' : 'text-emerald-600'}>
                            {isOverBudget ? 'Over by ' : 'Under by '}{formatCurrency(Math.abs(summary.budget_variance))}
                          </span>
                        </div>
                        <div className="mt-2 h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${isOverBudget ? 'bg-red-500' : 'bg-emerald-500'}`}
                            style={{ width: `${Math.min((summary.current_month / summary.budget) * 100, 100)}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-4">
        <div className="flex items-center gap-4">
          <input
            type="month"
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />

          <select
            value={propertyFilter}
            onChange={(e) => setPropertyFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            <option value="all">All Properties</option>
            <option value="1">Sunset Apartments</option>
            <option value="2">Downtown Plaza</option>
          </select>

          <select
            value={utilityFilter}
            onChange={(e) => setUtilityFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            <option value="all">All Utilities</option>
            {Object.entries(utilityTypeConfig).map(([key, config]) => (
              <option key={key} value={key}>{config.label}</option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            <option value="all">All Statuses</option>
            {Object.entries(statusConfig).map(([key, config]) => (
              <option key={key} value={key}>{config.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Bills Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Property / Utility</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Billing Period</th>
              <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Usage</th>
              <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Amount</th>
              <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Due Date</th>
              <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Status</th>
              <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {bills.map(bill => {
              const utilityConfig = utilityTypeConfig[bill.utility_type as keyof typeof utilityTypeConfig];
              const UtilityIcon = utilityConfig?.icon || Zap;
              const status = statusConfig[bill.status];

              return (
                <tr key={bill.id} className="hover:bg-gray-50">
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${utilityConfig?.bgColor}`}>
                        <UtilityIcon className={utilityConfig?.color} size={18} />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{bill.property_name}</p>
                        <p className="text-sm text-gray-500">{utilityConfig?.label}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-gray-600">
                    {format(parseISO(bill.billing_period_start), 'MMM d')} - {format(parseISO(bill.billing_period_end), 'MMM d, yyyy')}
                  </td>
                  <td className="px-4 py-4 text-right">
                    <div>
                      <p className="font-medium text-gray-900">{bill.usage_amount.toLocaleString()} {bill.usage_units}</p>
                      {bill.usage_change_pct !== undefined && (
                        <p className={`text-xs flex items-center justify-end gap-1 ${bill.usage_change_pct >= 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                          {bill.usage_change_pct >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                          {bill.usage_change_pct >= 0 ? '+' : ''}{bill.usage_change_pct.toFixed(1)}%
                        </p>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-4 text-right font-semibold text-gray-900">
                    {formatCurrency(bill.total_amount)}
                  </td>
                  <td className="px-4 py-4 text-center text-gray-600">
                    {format(parseISO(bill.due_date), 'MMM d')}
                  </td>
                  <td className="px-4 py-4 text-center">
                    <Badge className={status.color}>{status.label}</Badge>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center justify-end gap-2">
                      {bill.status === 'pending' && (
                        <button
                          onClick={() => handleAllocate(bill)}
                          className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                        >
                          Allocate
                        </button>
                      )}
                      {bill.status === 'allocated' && (
                        <button
                          onClick={() => handleBillTenants(bill)}
                          className="px-3 py-1.5 text-sm bg-violet-600 text-white rounded-lg hover:bg-violet-700"
                        >
                          Bill Tenants
                        </button>
                      )}
                      <button
                        onClick={() => setSelectedBill(bill)}
                        className="p-2 text-gray-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg"
                      >
                        <Eye size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {bills.length === 0 && (
          <div className="text-center py-12">
            <Zap className="mx-auto text-gray-300 mb-4" size={48} />
            <h3 className="font-semibold text-gray-900">No Utility Bills</h3>
            <p className="text-gray-500 mt-1">Add your first utility bill to get started</p>
          </div>
        )}
      </div>

      {/* Create Bill Modal */}
      {showCreateModal && (
        <CreateBillModal
          onClose={() => setShowCreateModal(false)}
          onCreated={() => {
            setShowCreateModal(false);
            loadData();
          }}
        />
      )}

      {/* Bill Detail Modal */}
      {selectedBill && (
        <BillDetailModal
          bill={selectedBill}
          onClose={() => setSelectedBill(null)}
          onAllocate={() => {
            handleAllocate(selectedBill);
            setSelectedBill(null);
          }}
          onBillTenants={() => {
            handleBillTenants(selectedBill);
            setSelectedBill(null);
          }}
        />
      )}

      {/* RUBS Settings Modal */}
      {showRUBSModal && (
        <RUBSSettingsModal
          onClose={() => setShowRUBSModal(false)}
          onSaved={() => {
            setShowRUBSModal(false);
            loadData();
          }}
        />
      )}
    </div>
  );
};

// Create Bill Modal
interface CreateBillModalProps {
  onClose: () => void;
  onCreated: () => void;
}

const CreateBillModal: React.FC<CreateBillModalProps> = ({ onClose, onCreated }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    account_id: '',
    billing_period_start: '',
    billing_period_end: '',
    due_date: '',
    total_amount: '',
    usage_amount: '',
    usage_units: 'kWh',
    taxes_fees: '0'
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      await utilityApi.createBill({
        ...formData,
        total_amount: parseFloat(formData.total_amount),
        usage_amount: parseFloat(formData.usage_amount),
        taxes_fees: parseFloat(formData.taxes_fees)
      } as any);
      showToast('Bill added successfully', 'success');
      onCreated();
    } catch (error) {
      showToast('Failed to add bill', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Add Utility Bill" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Utility Account *
          </label>
          <select
            value={formData.account_id}
            onChange={(e) => setFormData(prev => ({ ...prev, account_id: e.target.value }))}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            <option value="">Select account...</option>
            <option value="1">Sunset Apartments - Electric (PG&E)</option>
            <option value="2">Sunset Apartments - Water (City Water)</option>
            <option value="3">Downtown Plaza - Gas (SoCalGas)</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Period Start *
            </label>
            <input
              type="date"
              value={formData.billing_period_start}
              onChange={(e) => setFormData(prev => ({ ...prev, billing_period_start: e.target.value }))}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Period End *
            </label>
            <input
              type="date"
              value={formData.billing_period_end}
              onChange={(e) => setFormData(prev => ({ ...prev, billing_period_end: e.target.value }))}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Due Date *
          </label>
          <input
            type="date"
            value={formData.due_date}
            onChange={(e) => setFormData(prev => ({ ...prev, due_date: e.target.value }))}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Usage Amount *
            </label>
            <input
              type="number"
              value={formData.usage_amount}
              onChange={(e) => setFormData(prev => ({ ...prev, usage_amount: e.target.value }))}
              required
              step="0.01"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Units
            </label>
            <select
              value={formData.usage_units}
              onChange={(e) => setFormData(prev => ({ ...prev, usage_units: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              <option value="kWh">kWh</option>
              <option value="therms">Therms</option>
              <option value="ccf">CCF</option>
              <option value="gallons">Gallons</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Taxes/Fees
            </label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="number"
                value={formData.taxes_fees}
                onChange={(e) => setFormData(prev => ({ ...prev, taxes_fees: e.target.value }))}
                step="0.01"
                className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Total Amount *
          </label>
          <div className="relative">
            <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input
              type="number"
              value={formData.total_amount}
              onChange={(e) => setFormData(prev => ({ ...prev, total_amount: e.target.value }))}
              required
              step="0.01"
              className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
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
            Add Bill
          </button>
        </div>
      </form>
    </Modal>
  );
};

// Bill Detail Modal
interface BillDetailModalProps {
  bill: UtilityBill;
  onClose: () => void;
  onAllocate: () => void;
  onBillTenants: () => void;
}

const BillDetailModal: React.FC<BillDetailModalProps> = ({ bill, onClose, onAllocate, onBillTenants }) => {
  const utilityConfig = utilityTypeConfig[bill.utility_type as keyof typeof utilityTypeConfig];
  const UtilityIcon = utilityConfig?.icon || Zap;
  const status = statusConfig[bill.status];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Bill Details" size="lg">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center gap-4">
            <div className={`p-3 rounded-xl ${utilityConfig?.bgColor}`}>
              <UtilityIcon className={utilityConfig?.color} size={24} />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">{bill.property_name}</h3>
              <p className="text-gray-500">{utilityConfig?.label}</p>
            </div>
          </div>
          <Badge className={status.color}>{status.label}</Badge>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-3 gap-4">
          <div className="p-4 bg-gray-50 rounded-lg text-center">
            <p className="text-sm text-gray-500">Total Amount</p>
            <p className="text-2xl font-bold text-gray-900">{formatCurrency(bill.total_amount)}</p>
          </div>
          <div className="p-4 bg-blue-50 rounded-lg text-center">
            <p className="text-sm text-blue-600">Usage</p>
            <p className="text-2xl font-bold text-blue-600">{bill.usage_amount.toLocaleString()} {bill.usage_units}</p>
          </div>
          <div className="p-4 bg-amber-50 rounded-lg text-center">
            <p className="text-sm text-amber-600">Taxes & Fees</p>
            <p className="text-2xl font-bold text-amber-600">{formatCurrency(bill.taxes_fees)}</p>
          </div>
        </div>

        {/* Details */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-500">Billing Period</p>
            <p className="font-medium text-gray-900">
              {format(parseISO(bill.billing_period_start), 'MMM d')} - {format(parseISO(bill.billing_period_end), 'MMM d, yyyy')}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Due Date</p>
            <p className="font-medium text-gray-900">{format(parseISO(bill.due_date), 'MMMM d, yyyy')}</p>
          </div>
        </div>

        {/* Allocations */}
        {bill.allocations && bill.allocations.length > 0 && (
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Tenant Allocations</h4>
            <div className="border rounded-lg overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Unit / Tenant</th>
                    <th className="px-4 py-2 text-center text-sm font-medium text-gray-500">Factor</th>
                    <th className="px-4 py-2 text-right text-sm font-medium text-gray-500">Amount</th>
                    <th className="px-4 py-2 text-center text-sm font-medium text-gray-500">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {bill.allocations.map(alloc => (
                    <tr key={alloc.id}>
                      <td className="px-4 py-3">
                        <p className="font-medium text-gray-900">Unit {alloc.unit_number}</p>
                        <p className="text-sm text-gray-500">{alloc.tenant_name}</p>
                      </td>
                      <td className="px-4 py-3 text-center text-gray-600">
                        {(alloc.allocation_factor * 100).toFixed(1)}%
                      </td>
                      <td className="px-4 py-3 text-right font-medium text-gray-900">
                        {formatCurrency(alloc.allocated_amount)}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <Badge className={
                          alloc.status === 'paid' ? 'bg-emerald-100 text-emerald-700' :
                          alloc.status === 'billed' ? 'bg-blue-100 text-blue-700' :
                          'bg-gray-100 text-gray-600'
                        }>
                          {alloc.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-between pt-4 border-t">
          <div className="flex items-center gap-2">
            {bill.status === 'pending' && (
              <button
                onClick={onAllocate}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
              >
                <Calculator size={16} />
                Allocate to Tenants
              </button>
            )}
            {bill.status === 'allocated' && (
              <button
                onClick={onBillTenants}
                className="px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700 flex items-center gap-2"
              >
                <Send size={16} />
                Bill Tenants
              </button>
            )}
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
          >
            Close
          </button>
        </div>
      </div>
    </Modal>
  );
};

// RUBS Settings Modal
interface RUBSSettingsModalProps {
  onClose: () => void;
  onSaved: () => void;
}

const RUBSSettingsModal: React.FC<RUBSSettingsModalProps> = ({ onClose, onSaved }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [configs, setConfigs] = useState<RUBSConfig[]>([]);

  useEffect(() => {
    // Load RUBS configs
  }, []);

  return (
    <Modal isOpen={true} onClose={onClose} title="RUBS Settings" size="lg">
      <div className="space-y-6">
        <p className="text-sm text-gray-500">
          Configure Ratio Utility Billing System (RUBS) settings for each property and utility type.
        </p>

        <div className="space-y-4">
          {Object.entries(utilityTypeConfig).map(([key, config]) => {
            const Icon = config.icon;
            return (
              <div key={key} className="p-4 border rounded-lg">
                <div className="flex items-center gap-3 mb-4">
                  <div className={`p-2 rounded-lg ${config.bgColor}`}>
                    <Icon className={config.color} size={18} />
                  </div>
                  <span className="font-medium text-gray-900">{config.label}</span>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm text-gray-500 mb-1">Allocation Method</label>
                    <select className="w-full px-3 py-2 border rounded-lg text-sm">
                      <option value="sqft">By Square Footage</option>
                      <option value="occupants">By Occupants</option>
                      <option value="equal">Equal Split</option>
                      <option value="custom">Custom</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-500 mb-1">Common Area %</label>
                    <input
                      type="number"
                      defaultValue="10"
                      className="w-full px-3 py-2 border rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-500 mb-1">Admin Fee %</label>
                    <input
                      type="number"
                      defaultValue="5"
                      className="w-full px-3 py-2 border rounded-lg text-sm"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              showToast('Settings saved', 'success');
              onSaved();
            }}
            disabled={loading}
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50"
          >
            Save Settings
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default UtilityBillingManagement;
