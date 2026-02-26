// Security Deposit Management Component
// src/features/finance/SecurityDepositManagement.tsx

import React, { useState, useEffect, useMemo } from 'react';
import {
  Shield,
  Plus,
  Search,
  Filter,
  Download,
  DollarSign,
  Calendar,
  User,
  Building,
  CheckCircle,
  Clock,
  AlertTriangle,
  XCircle,
  Eye,
  Edit,
  FileText,
  Send,
  Loader2,
  ChevronRight,
  ChevronDown,
  Calculator,
  CreditCard,
  Banknote,
  Receipt,
  Camera,
  Upload,
  Minus,
  ArrowRight,
  History
} from 'lucide-react';
import { format, parseISO, addDays, differenceInDays } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface SecurityDeposit {
  id: string;
  tenant_id: string;
  tenant_name: string;
  tenant_email: string;
  property_id: string;
  property_name: string;
  unit_number: string;
  lease_id: string;
  amount: number;
  amount_held: number;
  status: 'held' | 'partial_return' | 'full_return' | 'forfeited' | 'pending_return';
  received_date: string;
  received_method: 'check' | 'ach' | 'cash' | 'credit_card' | 'money_order';
  bank_account_id?: string;
  bank_account_name?: string;
  interest_rate?: number;
  interest_accrued: number;
  lease_start: string;
  lease_end: string;
  move_out_date?: string;
  inspection_date?: string;
  inspection_completed: boolean;
  return_deadline?: string;
  deductions: DepositDeduction[];
  refund_amount?: number;
  refund_date?: string;
  refund_method?: string;
  refund_check_number?: string;
  forwarding_address?: string;
  notes?: string;
  documents: DepositDocument[];
  created_at: string;
  updated_at: string;
}

interface DepositDeduction {
  id: string;
  category: 'cleaning' | 'repairs' | 'unpaid_rent' | 'utilities' | 'damages' | 'other';
  description: string;
  amount: number;
  photos?: string[];
  receipt_url?: string;
  created_at: string;
}

interface DepositDocument {
  id: string;
  type: 'move_in_inspection' | 'move_out_inspection' | 'receipt' | 'itemization' | 'refund_check' | 'other';
  name: string;
  url: string;
  uploaded_at: string;
}

interface DepositSummary {
  total_held: number;
  total_deposits: number;
  pending_returns: number;
  pending_return_amount: number;
  overdue_returns: number;
  overdue_return_amount: number;
  total_interest_accrued: number;
  avg_deposit_amount: number;
}

const depositApi = {
  getDeposits: async (status?: string): Promise<SecurityDeposit[]> => {
    const response = await apiClient.get('/deposits', { params: { status } });
    return response.data;
  },
  getDeposit: async (id: string): Promise<SecurityDeposit> => {
    const response = await apiClient.get(`/deposits/${id}`);
    return response.data;
  },
  createDeposit: async (data: Partial<SecurityDeposit>): Promise<SecurityDeposit> => {
    const response = await apiClient.post('/deposits', data);
    return response.data;
  },
  updateDeposit: async (id: string, data: Partial<SecurityDeposit>): Promise<SecurityDeposit> => {
    const response = await apiClient.patch(`/deposits/${id}`, data);
    return response.data;
  },
  addDeduction: async (id: string, deduction: Partial<DepositDeduction>): Promise<void> => {
    await apiClient.post(`/deposits/${id}/deductions`, deduction);
  },
  removeDeduction: async (id: string, deductionId: string): Promise<void> => {
    await apiClient.delete(`/deposits/${id}/deductions/${deductionId}`);
  },
  processReturn: async (id: string, data: { refund_amount: number; refund_method: string; forwarding_address?: string }): Promise<void> => {
    await apiClient.post(`/deposits/${id}/return`, data);
  },
  generateItemization: async (id: string): Promise<Blob> => {
    const response = await apiClient.get(`/deposits/${id}/itemization`, {
      responseType: 'blob'
    });
    return response.data;
  },
  getSummary: async (): Promise<DepositSummary> => {
    const response = await apiClient.get('/deposits/summary');
    return response.data;
  },
  sendItemization: async (id: string): Promise<void> => {
    await apiClient.post(`/deposits/${id}/send-itemization`);
  }
};

const statusConfig = {
  held: { label: 'Held', color: 'bg-blue-100 text-blue-700', icon: Shield },
  pending_return: { label: 'Pending Return', color: 'bg-amber-100 text-amber-700', icon: Clock },
  partial_return: { label: 'Partial Return', color: 'bg-violet-100 text-violet-700', icon: Receipt },
  full_return: { label: 'Full Return', color: 'bg-emerald-100 text-emerald-700', icon: CheckCircle },
  forfeited: { label: 'Forfeited', color: 'bg-red-100 text-red-700', icon: XCircle }
};

const deductionCategories = {
  cleaning: { label: 'Cleaning', color: 'bg-cyan-100 text-cyan-700' },
  repairs: { label: 'Repairs', color: 'bg-orange-100 text-orange-700' },
  unpaid_rent: { label: 'Unpaid Rent', color: 'bg-red-100 text-red-700' },
  utilities: { label: 'Utilities', color: 'bg-amber-100 text-amber-700' },
  damages: { label: 'Damages', color: 'bg-pink-100 text-pink-700' },
  other: { label: 'Other', color: 'bg-gray-100 text-gray-700' }
};

export const SecurityDepositManagement: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [deposits, setDeposits] = useState<SecurityDeposit[]>([]);
  const [summary, setSummary] = useState<DepositSummary | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDeposit, setSelectedDeposit] = useState<SecurityDeposit | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showProcessModal, setShowProcessModal] = useState(false);

  useEffect(() => {
    loadData();
  }, [statusFilter]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [depositsData, summaryData] = await Promise.all([
        depositApi.getDeposits(statusFilter !== 'all' ? statusFilter : undefined),
        depositApi.getSummary()
      ]);
      setDeposits(depositsData);
      setSummary(summaryData);
    } catch (error) {
      showToast('Failed to load deposits', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateItemization = async (deposit: SecurityDeposit) => {
    try {
      const blob = await depositApi.generateItemization(deposit.id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `deposit-itemization-${deposit.tenant_name.replace(/\s+/g, '-')}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Itemization generated', 'success');
    } catch (error) {
      showToast('Failed to generate itemization', 'error');
    }
  };

  const handleSendItemization = async (deposit: SecurityDeposit) => {
    try {
      await depositApi.sendItemization(deposit.id);
      showToast('Itemization sent to tenant', 'success');
    } catch (error) {
      showToast('Failed to send itemization', 'error');
    }
  };

  const filteredDeposits = useMemo(() => {
    return deposits.filter(deposit => {
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return (
          deposit.tenant_name.toLowerCase().includes(query) ||
          deposit.property_name.toLowerCase().includes(query) ||
          deposit.unit_number.toLowerCase().includes(query)
        );
      }
      return true;
    });
  }, [deposits, searchQuery]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  // Group by status for better visibility
  const pendingReturns = filteredDeposits.filter(d => d.status === 'pending_return');
  const heldDeposits = filteredDeposits.filter(d => d.status === 'held');
  const returnedDeposits = filteredDeposits.filter(d => ['partial_return', 'full_return', 'forfeited'].includes(d.status));

  if (loading && !summary) {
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
          <h1 className="text-2xl font-bold text-gray-900">Security Deposits</h1>
          <p className="text-gray-500 mt-1">Track and manage security deposits</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => {/* Export functionality */}}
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
            Record Deposit
          </button>
        </div>
      </div>

      {/* Alerts */}
      {summary && summary.overdue_returns > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <AlertTriangle className="text-red-500" size={24} />
              <div>
                <p className="font-medium text-red-800">
                  {summary.overdue_returns} Overdue Return{summary.overdue_returns > 1 ? 's' : ''}
                </p>
                <p className="text-sm text-red-600">
                  Total: {formatCurrency(summary.overdue_return_amount)} past return deadline
                </p>
              </div>
            </div>
            <button
              onClick={() => setStatusFilter('pending_return')}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
            >
              View Overdue
            </button>
          </div>
        </div>
      )}

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-5 gap-4">
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Held</p>
                <p className="text-2xl font-bold text-blue-600">{formatCurrency(summary.total_held)}</p>
                <p className="text-xs text-gray-400">{summary.total_deposits} deposits</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-xl">
                <Shield className="text-blue-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Pending Returns</p>
                <p className="text-2xl font-bold text-amber-600">{summary.pending_returns}</p>
                <p className="text-xs text-gray-400">{formatCurrency(summary.pending_return_amount)}</p>
              </div>
              <div className="p-3 bg-amber-100 rounded-xl">
                <Clock className="text-amber-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Overdue</p>
                <p className="text-2xl font-bold text-red-600">{summary.overdue_returns}</p>
                <p className="text-xs text-gray-400">{formatCurrency(summary.overdue_return_amount)}</p>
              </div>
              <div className="p-3 bg-red-100 rounded-xl">
                <AlertTriangle className="text-red-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Interest Accrued</p>
                <p className="text-2xl font-bold text-emerald-600">{formatCurrency(summary.total_interest_accrued)}</p>
                <p className="text-xs text-gray-400">total earned</p>
              </div>
              <div className="p-3 bg-emerald-100 rounded-xl">
                <DollarSign className="text-emerald-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Avg Deposit</p>
                <p className="text-2xl font-bold text-gray-900">{formatCurrency(summary.avg_deposit_amount)}</p>
                <p className="text-xs text-gray-400">per unit</p>
              </div>
              <div className="p-3 bg-gray-100 rounded-xl">
                <Calculator className="text-gray-600" size={20} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-4">
        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search tenants, properties..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>

          <div className="flex items-center gap-2">
            {['all', 'held', 'pending_return', 'partial_return', 'full_return'].map(status => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-4 py-2 text-sm rounded-lg transition ${
                  statusFilter === status
                    ? 'bg-violet-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {status === 'all' ? 'All' : statusConfig[status as keyof typeof statusConfig]?.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Pending Returns Section */}
      {pendingReturns.length > 0 && (statusFilter === 'all' || statusFilter === 'pending_return') && (
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <Clock className="text-amber-500" size={20} />
            Pending Returns ({pendingReturns.length})
          </h2>
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <DepositTable
              deposits={pendingReturns}
              onView={setSelectedDeposit}
              onProcess={(d) => {
                setSelectedDeposit(d);
                setShowProcessModal(true);
              }}
              showActions
            />
          </div>
        </div>
      )}

      {/* Held Deposits */}
      {heldDeposits.length > 0 && (statusFilter === 'all' || statusFilter === 'held') && (
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <Shield className="text-blue-500" size={20} />
            Currently Held ({heldDeposits.length})
          </h2>
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <DepositTable
              deposits={heldDeposits}
              onView={setSelectedDeposit}
            />
          </div>
        </div>
      )}

      {/* Returned Deposits */}
      {returnedDeposits.length > 0 && (statusFilter === 'all' || ['partial_return', 'full_return', 'forfeited'].includes(statusFilter)) && (
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <History className="text-gray-500" size={20} />
            Returned ({returnedDeposits.length})
          </h2>
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <DepositTable
              deposits={returnedDeposits}
              onView={setSelectedDeposit}
            />
          </div>
        </div>
      )}

      {filteredDeposits.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center">
          <Shield className="mx-auto text-gray-300 mb-4" size={48} />
          <h3 className="font-semibold text-gray-900">No Deposits Found</h3>
          <p className="text-gray-500 mt-1">Record your first security deposit</p>
        </div>
      )}

      {/* Create Modal */}
      {showCreateModal && (
        <CreateDepositModal
          onClose={() => setShowCreateModal(false)}
          onCreated={() => {
            setShowCreateModal(false);
            loadData();
          }}
        />
      )}

      {/* Process Return Modal */}
      {showProcessModal && selectedDeposit && (
        <ProcessReturnModal
          deposit={selectedDeposit}
          onClose={() => {
            setShowProcessModal(false);
            setSelectedDeposit(null);
          }}
          onProcessed={() => {
            setShowProcessModal(false);
            setSelectedDeposit(null);
            loadData();
          }}
        />
      )}

      {/* Detail Modal */}
      {selectedDeposit && !showProcessModal && (
        <DepositDetailModal
          deposit={selectedDeposit}
          onClose={() => setSelectedDeposit(null)}
          onProcess={() => setShowProcessModal(true)}
          onGenerateItemization={() => handleGenerateItemization(selectedDeposit)}
          onSendItemization={() => handleSendItemization(selectedDeposit)}
          onUpdated={loadData}
        />
      )}
    </div>
  );
};

// Deposit Table Component
interface DepositTableProps {
  deposits: SecurityDeposit[];
  onView: (deposit: SecurityDeposit) => void;
  onProcess?: (deposit: SecurityDeposit) => void;
  showActions?: boolean;
}

const DepositTable: React.FC<DepositTableProps> = ({ deposits, onView, onProcess, showActions }) => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  return (
    <table className="w-full">
      <thead className="bg-gray-50">
        <tr>
          <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Tenant / Property</th>
          <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Deposit Amount</th>
          <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Currently Held</th>
          <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Received</th>
          <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Lease End</th>
          <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Status</th>
          <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Actions</th>
        </tr>
      </thead>
      <tbody className="divide-y">
        {deposits.map(deposit => {
          const status = statusConfig[deposit.status];
          const StatusIcon = status.icon;
          const isOverdue = deposit.return_deadline && 
            new Date(deposit.return_deadline) < new Date() && 
            deposit.status === 'pending_return';

          return (
            <tr key={deposit.id} className="hover:bg-gray-50">
              <td className="px-4 py-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-violet-100 rounded-full flex items-center justify-center">
                    <span className="font-bold text-violet-600">
                      {deposit.tenant_name.charAt(0)}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{deposit.tenant_name}</p>
                    <p className="text-sm text-gray-500">
                      {deposit.property_name} • Unit {deposit.unit_number}
                    </p>
                  </div>
                </div>
              </td>
              <td className="px-4 py-4 text-right">
                <p className="font-semibold text-gray-900">{formatCurrency(deposit.amount)}</p>
              </td>
              <td className="px-4 py-4 text-right">
                <p className={`font-semibold ${
                  deposit.amount_held < deposit.amount ? 'text-amber-600' : 'text-gray-900'
                }`}>
                  {formatCurrency(deposit.amount_held)}
                </p>
                {deposit.deductions.length > 0 && (
                  <p className="text-xs text-gray-500">
                    {deposit.deductions.length} deduction{deposit.deductions.length > 1 ? 's' : ''}
                  </p>
                )}
              </td>
              <td className="px-4 py-4 text-center text-sm text-gray-600">
                {format(parseISO(deposit.received_date), 'MMM d, yyyy')}
              </td>
              <td className="px-4 py-4 text-center text-sm">
                <p className={isOverdue ? 'text-red-600 font-medium' : 'text-gray-600'}>
                  {format(parseISO(deposit.lease_end), 'MMM d, yyyy')}
                </p>
                {isOverdue && (
                  <p className="text-xs text-red-500">Return overdue!</p>
                )}
              </td>
              <td className="px-4 py-4 text-center">
                <Badge className={status.color}>
                  <StatusIcon size={14} className="mr-1" />
                  {status.label}
                </Badge>
              </td>
              <td className="px-4 py-4">
                <div className="flex items-center justify-end gap-1">
                  {showActions && onProcess && deposit.status === 'pending_return' && (
                    <button
                      onClick={() => onProcess(deposit)}
                      className="px-3 py-1.5 text-sm bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
                    >
                      Process
                    </button>
                  )}
                  <button
                    onClick={() => onView(deposit)}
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
  );
};

// Create Deposit Modal
interface CreateDepositModalProps {
  onClose: () => void;
  onCreated: () => void;
}

const CreateDepositModal: React.FC<CreateDepositModalProps> = ({ onClose, onCreated }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    tenant_id: '',
    property_id: '',
    unit_number: '',
    amount: '',
    received_date: format(new Date(), 'yyyy-MM-dd'),
    received_method: 'check' as const,
    lease_start: '',
    lease_end: '',
    notes: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      await depositApi.createDeposit({
        ...formData,
        amount: parseFloat(formData.amount),
        amount_held: parseFloat(formData.amount)
      });
      showToast('Deposit recorded', 'success');
      onCreated();
    } catch (error) {
      showToast('Failed to record deposit', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Record Security Deposit" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Tenant *
          </label>
          <select
            value={formData.tenant_id}
            onChange={(e) => setFormData(prev => ({ ...prev, tenant_id: e.target.value }))}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            <option value="">Select tenant...</option>
            <option value="1">John Smith</option>
            <option value="2">Sarah Johnson</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Property *
            </label>
            <select
              value={formData.property_id}
              onChange={(e) => setFormData(prev => ({ ...prev, property_id: e.target.value }))}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              <option value="">Select property...</option>
              <option value="1">Sunset Apartments</option>
              <option value="2">Downtown Plaza</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Unit *
            </label>
            <input
              type="text"
              value={formData.unit_number}
              onChange={(e) => setFormData(prev => ({ ...prev, unit_number: e.target.value }))}
              required
              placeholder="e.g., 101"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Deposit Amount *
            </label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="number"
                value={formData.amount}
                onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                required
                step="0.01"
                className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Payment Method *
            </label>
            <select
              value={formData.received_method}
              onChange={(e) => setFormData(prev => ({ ...prev, received_method: e.target.value as any }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              <option value="check">Check</option>
              <option value="ach">ACH Transfer</option>
              <option value="cash">Cash</option>
              <option value="credit_card">Credit Card</option>
              <option value="money_order">Money Order</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Received Date *
          </label>
          <input
            type="date"
            value={formData.received_date}
            onChange={(e) => setFormData(prev => ({ ...prev, received_date: e.target.value }))}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Lease Start *
            </label>
            <input
              type="date"
              value={formData.lease_start}
              onChange={(e) => setFormData(prev => ({ ...prev, lease_start: e.target.value }))}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Lease End *
            </label>
            <input
              type="date"
              value={formData.lease_end}
              onChange={(e) => setFormData(prev => ({ ...prev, lease_end: e.target.value }))}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Notes
          </label>
          <textarea
            value={formData.notes}
            onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
            rows={2}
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
            Record Deposit
          </button>
        </div>
      </form>
    </Modal>
  );
};

// Process Return Modal
interface ProcessReturnModalProps {
  deposit: SecurityDeposit;
  onClose: () => void;
  onProcessed: () => void;
}

const ProcessReturnModal: React.FC<ProcessReturnModalProps> = ({ deposit, onClose, onProcessed }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [deductions, setDeductions] = useState<Partial<DepositDeduction>[]>(deposit.deductions);
  const [newDeduction, setNewDeduction] = useState({
    category: 'cleaning' as const,
    description: '',
    amount: ''
  });
  const [forwardingAddress, setForwardingAddress] = useState(deposit.forwarding_address || '');
  const [refundMethod, setRefundMethod] = useState('check');

  const totalDeductions = deductions.reduce((sum, d) => sum + (d.amount || 0), 0);
  const refundAmount = Math.max(0, deposit.amount + deposit.interest_accrued - totalDeductions);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const handleAddDeduction = () => {
    if (!newDeduction.description || !newDeduction.amount) {
      showToast('Please fill in all deduction fields', 'error');
      return;
    }
    setDeductions([...deductions, {
      ...newDeduction,
      amount: parseFloat(newDeduction.amount)
    }]);
    setNewDeduction({ category: 'cleaning', description: '', amount: '' });
  };

  const handleRemoveDeduction = (index: number) => {
    setDeductions(deductions.filter((_, i) => i !== index));
  };

  const handleProcess = async () => {
    try {
      setLoading(true);
      
      // Add all deductions
      for (const deduction of deductions) {
        if (!deposit.deductions.find(d => d.description === deduction.description)) {
          await depositApi.addDeduction(deposit.id, deduction);
        }
      }
      
      // Process return
      await depositApi.processReturn(deposit.id, {
        refund_amount: refundAmount,
        refund_method: refundMethod,
        forwarding_address: forwardingAddress
      });
      
      showToast('Deposit return processed', 'success');
      onProcessed();
    } catch (error) {
      showToast('Failed to process return', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Process Deposit Return" size="lg">
      <div className="space-y-6">
        {/* Deposit Info */}
        <div className="p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-gray-900">{deposit.tenant_name}</h3>
              <p className="text-sm text-gray-500">
                {deposit.property_name} • Unit {deposit.unit_number}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">Original Deposit</p>
              <p className="text-xl font-bold text-gray-900">{formatCurrency(deposit.amount)}</p>
            </div>
          </div>
        </div>

        {/* Deductions */}
        <div>
          <h4 className="font-medium text-gray-900 mb-3">Deductions</h4>
          
          {deductions.length > 0 && (
            <div className="space-y-2 mb-4">
              {deductions.map((deduction, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Badge className={deductionCategories[deduction.category as keyof typeof deductionCategories]?.color}>
                      {deductionCategories[deduction.category as keyof typeof deductionCategories]?.label}
                    </Badge>
                    <span className="text-gray-700">{deduction.description}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-medium text-red-600">-{formatCurrency(deduction.amount || 0)}</span>
                    <button
                      onClick={() => handleRemoveDeduction(index)}
                      className="p-1 text-gray-400 hover:text-red-600"
                    >
                      <XCircle size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Add Deduction Form */}
          <div className="flex gap-2">
            <select
              value={newDeduction.category}
              onChange={(e) => setNewDeduction(prev => ({ ...prev, category: e.target.value as any }))}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              {Object.entries(deductionCategories).map(([key, config]) => (
                <option key={key} value={key}>{config.label}</option>
              ))}
            </select>
            <input
              type="text"
              value={newDeduction.description}
              onChange={(e) => setNewDeduction(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Description"
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
            <div className="relative w-32">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="number"
                value={newDeduction.amount}
                onChange={(e) => setNewDeduction(prev => ({ ...prev, amount: e.target.value }))}
                placeholder="0.00"
                step="0.01"
                className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
            </div>
            <button
              onClick={handleAddDeduction}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
            >
              <Plus size={18} />
            </button>
          </div>
        </div>

        {/* Summary */}
        <div className="p-4 border-2 border-dashed rounded-lg">
          <div className="space-y-2">
            <div className="flex justify-between text-gray-600">
              <span>Original Deposit</span>
              <span>{formatCurrency(deposit.amount)}</span>
            </div>
            {deposit.interest_accrued > 0 && (
              <div className="flex justify-between text-emerald-600">
                <span>Interest Accrued</span>
                <span>+{formatCurrency(deposit.interest_accrued)}</span>
              </div>
            )}
            <div className="flex justify-between text-red-600">
              <span>Total Deductions</span>
              <span>-{formatCurrency(totalDeductions)}</span>
            </div>
            <div className="flex justify-between pt-2 border-t font-bold text-lg">
              <span>Refund Amount</span>
              <span className={refundAmount > 0 ? 'text-emerald-600' : 'text-gray-900'}>
                {formatCurrency(refundAmount)}
              </span>
            </div>
          </div>
        </div>

        {/* Refund Details */}
        {refundAmount > 0 && (
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Refund Method
              </label>
              <select
                value={refundMethod}
                onChange={(e) => setRefundMethod(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              >
                <option value="check">Check</option>
                <option value="ach">ACH Transfer</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Forwarding Address
              </label>
              <input
                type="text"
                value={forwardingAddress}
                onChange={(e) => setForwardingAddress(e.target.value)}
                placeholder="New address for check"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            Cancel
          </button>
          <button
            onClick={handleProcess}
            disabled={loading}
            className="px-6 py-2 bg-emerald-600 text-white font-medium rounded-lg hover:bg-emerald-700 disabled:opacity-50 flex items-center gap-2"
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            Process Return
          </button>
        </div>
      </div>
    </Modal>
  );
};

// Deposit Detail Modal
interface DepositDetailModalProps {
  deposit: SecurityDeposit;
  onClose: () => void;
  onProcess: () => void;
  onGenerateItemization: () => void;
  onSendItemization: () => void;
  onUpdated: () => void;
}

const DepositDetailModal: React.FC<DepositDetailModalProps> = ({
  deposit,
  onClose,
  onProcess,
  onGenerateItemization,
  onSendItemization,
  onUpdated
}) => {
  const status = statusConfig[deposit.status];
  const StatusIcon = status.icon;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const totalDeductions = deposit.deductions.reduce((sum, d) => sum + d.amount, 0);

  return (
    <Modal isOpen={true} onClose={onClose} title="Deposit Details" size="lg">
      <div className="space-y-6 max-h-[70vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-violet-100 rounded-full flex items-center justify-center">
              <span className="text-xl font-bold text-violet-600">
                {deposit.tenant_name.charAt(0)}
              </span>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">{deposit.tenant_name}</h3>
              <p className="text-sm text-gray-500">{deposit.tenant_email}</p>
              <p className="text-sm text-gray-500">
                {deposit.property_name} • Unit {deposit.unit_number}
              </p>
            </div>
          </div>
          <Badge className={status.color}>
            <StatusIcon size={14} className="mr-1" />
            {status.label}
          </Badge>
        </div>

        {/* Financial Summary */}
        <div className="grid grid-cols-3 gap-4">
          <div className="p-4 bg-blue-50 rounded-lg text-center">
            <p className="text-sm text-blue-600">Original Amount</p>
            <p className="text-xl font-bold text-blue-700">{formatCurrency(deposit.amount)}</p>
          </div>
          <div className="p-4 bg-emerald-50 rounded-lg text-center">
            <p className="text-sm text-emerald-600">Interest Accrued</p>
            <p className="text-xl font-bold text-emerald-700">{formatCurrency(deposit.interest_accrued)}</p>
          </div>
          <div className="p-4 bg-violet-50 rounded-lg text-center">
            <p className="text-sm text-violet-600">Currently Held</p>
            <p className="text-xl font-bold text-violet-700">{formatCurrency(deposit.amount_held)}</p>
          </div>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-3">
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-500">Received Date</span>
              <span className="font-medium text-gray-900">
                {format(parseISO(deposit.received_date), 'MMM d, yyyy')}
              </span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-500">Payment Method</span>
              <span className="font-medium text-gray-900 capitalize">
                {deposit.received_method.replace('_', ' ')}
              </span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-500">Lease Start</span>
              <span className="font-medium text-gray-900">
                {format(parseISO(deposit.lease_start), 'MMM d, yyyy')}
              </span>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-500">Lease End</span>
              <span className="font-medium text-gray-900">
                {format(parseISO(deposit.lease_end), 'MMM d, yyyy')}
              </span>
            </div>
            {deposit.move_out_date && (
              <div className="flex justify-between py-2 border-b">
                <span className="text-gray-500">Move Out Date</span>
                <span className="font-medium text-gray-900">
                  {format(parseISO(deposit.move_out_date), 'MMM d, yyyy')}
                </span>
              </div>
            )}
            {deposit.return_deadline && (
              <div className="flex justify-between py-2 border-b">
                <span className="text-gray-500">Return Deadline</span>
                <span className={`font-medium ${
                  new Date(deposit.return_deadline) < new Date() ? 'text-red-600' : 'text-gray-900'
                }`}>
                  {format(parseISO(deposit.return_deadline), 'MMM d, yyyy')}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Deductions */}
        {deposit.deductions.length > 0 && (
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Deductions</h4>
            <div className="space-y-2">
              {deposit.deductions.map(deduction => (
                <div key={deduction.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Badge className={deductionCategories[deduction.category]?.color}>
                      {deductionCategories[deduction.category]?.label}
                    </Badge>
                    <span className="text-gray-700">{deduction.description}</span>
                  </div>
                  <span className="font-medium text-red-600">-{formatCurrency(deduction.amount)}</span>
                </div>
              ))}
              <div className="flex justify-between pt-2 font-medium">
                <span className="text-gray-700">Total Deductions</span>
                <span className="text-red-600">-{formatCurrency(totalDeductions)}</span>
              </div>
            </div>
          </div>
        )}

        {/* Refund Info */}
        {deposit.refund_amount !== undefined && (
          <div className="p-4 bg-emerald-50 rounded-lg">
            <h4 className="font-medium text-emerald-800 mb-2">Refund Issued</h4>
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-emerald-600">Amount</p>
                <p className="font-bold text-emerald-700">{formatCurrency(deposit.refund_amount)}</p>
              </div>
              <div>
                <p className="text-emerald-600">Date</p>
                <p className="font-medium text-emerald-700">
                  {deposit.refund_date ? format(parseISO(deposit.refund_date), 'MMM d, yyyy') : '-'}
                </p>
              </div>
              <div>
                <p className="text-emerald-600">Method</p>
                <p className="font-medium text-emerald-700 capitalize">
                  {deposit.refund_method?.replace('_', ' ')}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-between pt-4 border-t">
          <div className="flex gap-2">
            <button
              onClick={onGenerateItemization}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2"
            >
              <FileText size={18} />
              Generate Itemization
            </button>
            <button
              onClick={onSendItemization}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2"
            >
              <Send size={18} />
              Send to Tenant
            </button>
          </div>
          <div className="flex gap-2">
            {deposit.status === 'pending_return' && (
              <button
                onClick={onProcess}
                className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 flex items-center gap-2"
              >
                <ArrowRight size={18} />
                Process Return
              </button>
            )}
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default SecurityDepositManagement;
