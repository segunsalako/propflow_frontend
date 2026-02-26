// Utility Billing Tracker Component
// src/features/utilities/UtilityBillingTracker.tsx

import React, { useState, useEffect, useMemo } from 'react';
import {
  Zap,
  Droplet,
  Flame,
  Wifi,
  Trash2,
  Building,
  Plus,
  Search,
  Filter,
  Download,
  Upload,
  Calendar,
  DollarSign,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  Clock,
  Eye,
  Edit,
  FileText,
  BarChart3,
  Loader2,
  ChevronRight,
  ChevronDown,
  RefreshCw,
  Settings,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { format, parseISO, subMonths, startOfMonth, endOfMonth } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface UtilityBill {
  id: string;
  property_id: string;
  property_name: string;
  unit_id?: string;
  unit_number?: string;
  utility_type: 'electric' | 'gas' | 'water' | 'sewer' | 'trash' | 'internet' | 'cable';
  provider: string;
  account_number: string;
  billing_period_start: string;
  billing_period_end: string;
  due_date: string;
  amount: number;
  usage?: number;
  usage_unit?: string;
  status: 'pending' | 'paid' | 'overdue' | 'disputed';
  paid_date?: string;
  paid_by?: 'landlord' | 'tenant';
  tenant_id?: string;
  tenant_name?: string;
  notes?: string;
  document_url?: string;
  created_at: string;
}

interface UtilitySummary {
  total_current_month: number;
  total_previous_month: number;
  change_percent: number;
  by_type: { type: string; amount: number; count: number }[];
  by_property: { property_id: string; property_name: string; amount: number }[];
  pending_count: number;
  overdue_count: number;
  overdue_amount: number;
}

interface UtilityTrend {
  month: string;
  electric: number;
  gas: number;
  water: number;
  total: number;
}

interface UtilityAccount {
  id: string;
  property_id: string;
  property_name: string;
  utility_type: string;
  provider: string;
  account_number: string;
  is_active: boolean;
  auto_pay: boolean;
  paid_by: 'landlord' | 'tenant';
}

const utilityApi = {
  getBills: async (params: { property_id?: string; utility_type?: string; status?: string; month?: string }): Promise<UtilityBill[]> => {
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
  deleteBill: async (id: string): Promise<void> => {
    await apiClient.delete(`/utilities/bills/${id}`);
  },
  markPaid: async (id: string, paid_date: string): Promise<void> => {
    await apiClient.post(`/utilities/bills/${id}/mark-paid`, { paid_date });
  },
  getSummary: async (month?: string): Promise<UtilitySummary> => {
    const response = await apiClient.get('/utilities/summary', { params: { month } });
    return response.data;
  },
  getTrends: async (months: number): Promise<UtilityTrend[]> => {
    const response = await apiClient.get('/utilities/trends', { params: { months } });
    return response.data;
  },
  getAccounts: async (): Promise<UtilityAccount[]> => {
    const response = await apiClient.get('/utilities/accounts');
    return response.data;
  },
  exportReport: async (params: any): Promise<Blob> => {
    const response = await apiClient.get('/utilities/export', {
      params,
      responseType: 'blob'
    });
    return response.data;
  }
};

const utilityTypeConfig = {
  electric: { label: 'Electric', icon: Zap, color: 'bg-amber-100 text-amber-700' },
  gas: { label: 'Gas', icon: Flame, color: 'bg-orange-100 text-orange-700' },
  water: { label: 'Water', icon: Droplet, color: 'bg-blue-100 text-blue-700' },
  sewer: { label: 'Sewer', icon: Droplet, color: 'bg-cyan-100 text-cyan-700' },
  trash: { label: 'Trash', icon: Trash2, color: 'bg-gray-100 text-gray-700' },
  internet: { label: 'Internet', icon: Wifi, color: 'bg-violet-100 text-violet-700' },
  cable: { label: 'Cable', icon: Wifi, color: 'bg-pink-100 text-pink-700' }
};

const statusConfig = {
  pending: { label: 'Pending', color: 'bg-amber-100 text-amber-700' },
  paid: { label: 'Paid', color: 'bg-emerald-100 text-emerald-700' },
  overdue: { label: 'Overdue', color: 'bg-red-100 text-red-700' },
  disputed: { label: 'Disputed', color: 'bg-violet-100 text-violet-700' }
};

export const UtilityBillingTracker: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [bills, setBills] = useState<UtilityBill[]>([]);
  const [summary, setSummary] = useState<UtilitySummary | null>(null);
  const [trends, setTrends] = useState<UtilityTrend[]>([]);
  const [selectedMonth, setSelectedMonth] = useState(format(new Date(), 'yyyy-MM'));
  const [utilityFilter, setUtilityFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [propertyFilter, setPropertyFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBill, setSelectedBill] = useState<UtilityBill | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showAccountsModal, setShowAccountsModal] = useState(false);

  useEffect(() => {
    loadData();
  }, [selectedMonth, utilityFilter, statusFilter, propertyFilter]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [billsData, summaryData, trendsData] = await Promise.all([
        utilityApi.getBills({
          month: selectedMonth,
          utility_type: utilityFilter !== 'all' ? utilityFilter : undefined,
          status: statusFilter !== 'all' ? statusFilter : undefined,
          property_id: propertyFilter !== 'all' ? propertyFilter : undefined
        }),
        utilityApi.getSummary(selectedMonth),
        utilityApi.getTrends(12)
      ]);
      setBills(billsData);
      setSummary(summaryData);
      setTrends(trendsData);
    } catch (error) {
      showToast('Failed to load utility data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkPaid = async (bill: UtilityBill) => {
    try {
      await utilityApi.markPaid(bill.id, format(new Date(), 'yyyy-MM-dd'));
      showToast('Bill marked as paid', 'success');
      loadData();
    } catch (error) {
      showToast('Failed to update bill', 'error');
    }
  };

  const handleDelete = async (bill: UtilityBill) => {
    if (!confirm('Delete this bill?')) return;
    
    try {
      await utilityApi.deleteBill(bill.id);
      showToast('Bill deleted', 'success');
      loadData();
    } catch (error) {
      showToast('Failed to delete bill', 'error');
    }
  };

  const handleExport = async () => {
    try {
      const blob = await utilityApi.exportReport({
        month: selectedMonth,
        utility_type: utilityFilter !== 'all' ? utilityFilter : undefined,
        status: statusFilter !== 'all' ? statusFilter : undefined
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `utility-report-${selectedMonth}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Report exported', 'success');
    } catch (error) {
      showToast('Failed to export report', 'error');
    }
  };

  const filteredBills = useMemo(() => {
    return bills.filter(bill => {
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return (
          bill.property_name.toLowerCase().includes(query) ||
          bill.provider.toLowerCase().includes(query) ||
          bill.account_number.toLowerCase().includes(query)
        );
      }
      return true;
    });
  }, [bills, searchQuery]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const properties = useMemo(() => {
    const unique = new Map<string, string>();
    bills.forEach(bill => {
      unique.set(bill.property_id, bill.property_name);
    });
    return Array.from(unique.entries()).map(([id, name]) => ({ id, name }));
  }, [bills]);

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
          <h1 className="text-2xl font-bold text-gray-900">Utility Billing</h1>
          <p className="text-gray-500 mt-1">Track and manage utility expenses</p>
        </div>
        <div className="flex items-center gap-3">
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
          <button
            onClick={() => setShowAccountsModal(true)}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2"
          >
            <Settings size={18} />
            Accounts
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

      {/* Alerts */}
      {summary && summary.overdue_count > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <AlertTriangle className="text-red-500" size={24} />
              <div>
                <p className="font-medium text-red-800">
                  {summary.overdue_count} Overdue Bill{summary.overdue_count > 1 ? 's' : ''}
                </p>
                <p className="text-sm text-red-600">
                  Total overdue: {formatCurrency(summary.overdue_amount)}
                </p>
              </div>
            </div>
            <button
              onClick={() => setStatusFilter('overdue')}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
            >
              View Overdue
            </button>
          </div>
        </div>
      )}

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-4 gap-4">
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">This Month</p>
                <p className="text-2xl font-bold text-gray-900">{formatCurrency(summary.total_current_month)}</p>
                <div className={`flex items-center gap-1 text-sm ${
                  summary.change_percent <= 0 ? 'text-emerald-600' : 'text-red-600'
                }`}>
                  {summary.change_percent <= 0 ? (
                    <ArrowDownRight size={14} />
                  ) : (
                    <ArrowUpRight size={14} />
                  )}
                  {Math.abs(summary.change_percent).toFixed(1)}% vs last month
                </div>
              </div>
              <div className="p-3 bg-violet-100 rounded-xl">
                <DollarSign className="text-violet-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Pending</p>
                <p className="text-2xl font-bold text-amber-600">{summary.pending_count}</p>
                <p className="text-xs text-gray-400">bills to pay</p>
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
                <p className="text-2xl font-bold text-red-600">{summary.overdue_count}</p>
                <p className="text-xs text-gray-400">{formatCurrency(summary.overdue_amount)}</p>
              </div>
              <div className="p-3 bg-red-100 rounded-xl">
                <AlertTriangle className="text-red-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Properties</p>
                <p className="text-2xl font-bold text-gray-900">{summary.by_property.length}</p>
                <p className="text-xs text-gray-400">with active utilities</p>
              </div>
              <div className="p-3 bg-gray-100 rounded-xl">
                <Building className="text-gray-600" size={20} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Utility Type Breakdown */}
      {summary && (
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Expenses by Utility Type</h3>
          <div className="grid grid-cols-7 gap-3">
            {Object.entries(utilityTypeConfig).map(([key, config]) => {
              const typeData = summary.by_type.find(t => t.type === key);
              const Icon = config.icon;
              return (
                <div
                  key={key}
                  className={`p-4 rounded-lg text-center cursor-pointer transition ${
                    utilityFilter === key ? 'ring-2 ring-violet-500' : ''
                  } ${config.color}`}
                  onClick={() => setUtilityFilter(utilityFilter === key ? 'all' : key)}
                >
                  <Icon className="mx-auto mb-2" size={24} />
                  <p className="text-sm font-medium">{config.label}</p>
                  <p className="text-lg font-bold mt-1">
                    {typeData ? formatCurrency(typeData.amount) : '$0'}
                  </p>
                  <p className="text-xs opacity-75">
                    {typeData?.count || 0} bills
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Trend Chart */}
      {trends.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="font-semibold text-gray-900 mb-4">12-Month Trend</h3>
          <div className="h-48">
            <svg viewBox="0 0 800 200" className="w-full h-full">
              {/* Grid lines */}
              {[0, 25, 50, 75, 100].map(pct => (
                <g key={pct}>
                  <line
                    x1="60"
                    y1={180 - pct * 1.6}
                    x2="780"
                    y2={180 - pct * 1.6}
                    stroke="#e5e7eb"
                    strokeDasharray="4"
                  />
                </g>
              ))}
              
              {/* Bars */}
              {trends.map((trend, i) => {
                const barWidth = 50;
                const gap = 10;
                const x = 70 + i * (barWidth + gap);
                const maxTotal = Math.max(...trends.map(t => t.total));
                const scale = 160 / maxTotal;
                
                return (
                  <g key={trend.month}>
                    <rect
                      x={x}
                      y={180 - trend.electric * scale}
                      width={barWidth}
                      height={trend.electric * scale}
                      fill="#f59e0b"
                      rx="2"
                    />
                    <rect
                      x={x}
                      y={180 - (trend.electric + trend.gas) * scale}
                      width={barWidth}
                      height={trend.gas * scale}
                      fill="#f97316"
                      rx="2"
                    />
                    <rect
                      x={x}
                      y={180 - trend.total * scale}
                      width={barWidth}
                      height={(trend.total - trend.electric - trend.gas) * scale}
                      fill="#3b82f6"
                      rx="2"
                    />
                    <text
                      x={x + barWidth / 2}
                      y="195"
                      textAnchor="middle"
                      className="text-xs fill-gray-500"
                    >
                      {format(parseISO(trend.month + '-01'), 'MMM')}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
          <div className="flex items-center justify-center gap-6 mt-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-amber-500" />
              <span className="text-gray-600">Electric</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-orange-500" />
              <span className="text-gray-600">Gas</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-blue-500" />
              <span className="text-gray-600">Water/Other</span>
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
              placeholder="Search bills..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>

          <select
            value={propertyFilter}
            onChange={(e) => setPropertyFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            <option value="all">All Properties</option>
            {properties.map(prop => (
              <option key={prop.id} value={prop.id}>{prop.name}</option>
            ))}
          </select>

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

          {utilityFilter !== 'all' && (
            <button
              onClick={() => setUtilityFilter('all')}
              className="px-3 py-2 text-sm text-violet-600 hover:bg-violet-50 rounded-lg"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Bills Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Property</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Utility</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Provider</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Period</th>
              <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Amount</th>
              <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Due Date</th>
              <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Status</th>
              <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filteredBills.map(bill => {
              const utilityType = utilityTypeConfig[bill.utility_type];
              const Icon = utilityType?.icon || Zap;
              const status = statusConfig[bill.status];

              return (
                <tr key={bill.id} className="hover:bg-gray-50">
                  <td className="px-4 py-4">
                    <div>
                      <p className="font-medium text-gray-900">{bill.property_name}</p>
                      {bill.unit_number && (
                        <p className="text-sm text-gray-500">Unit {bill.unit_number}</p>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <Badge className={utilityType?.color || 'bg-gray-100 text-gray-700'}>
                      <Icon size={14} className="mr-1" />
                      {utilityType?.label || bill.utility_type}
                    </Badge>
                  </td>
                  <td className="px-4 py-4">
                    <p className="text-gray-900">{bill.provider}</p>
                    <p className="text-xs text-gray-500">{bill.account_number}</p>
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-600">
                    {format(parseISO(bill.billing_period_start), 'MMM d')} - {format(parseISO(bill.billing_period_end), 'MMM d, yyyy')}
                  </td>
                  <td className="px-4 py-4 text-right">
                    <p className="font-semibold text-gray-900">{formatCurrency(bill.amount)}</p>
                    {bill.usage && (
                      <p className="text-xs text-gray-500">{bill.usage} {bill.usage_unit}</p>
                    )}
                  </td>
                  <td className="px-4 py-4 text-center text-sm">
                    <p className={bill.status === 'overdue' ? 'text-red-600 font-medium' : 'text-gray-600'}>
                      {format(parseISO(bill.due_date), 'MMM d, yyyy')}
                    </p>
                  </td>
                  <td className="px-4 py-4 text-center">
                    <Badge className={status.color}>{status.label}</Badge>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center justify-end gap-1">
                      {bill.status !== 'paid' && (
                        <button
                          onClick={() => handleMarkPaid(bill)}
                          className="px-3 py-1.5 text-sm bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
                        >
                          Pay
                        </button>
                      )}
                      <button
                        onClick={() => setSelectedBill(bill)}
                        className="p-2 text-gray-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg"
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(bill)}
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {filteredBills.length === 0 && (
          <div className="text-center py-12">
            <DollarSign className="mx-auto text-gray-300 mb-4" size={48} />
            <h3 className="font-semibold text-gray-900">No Bills Found</h3>
            <p className="text-gray-500 mt-1">Add your first utility bill to track expenses</p>
          </div>
        )}
      </div>

      {/* Create Modal */}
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
          onMarkPaid={() => {
            handleMarkPaid(selectedBill);
            setSelectedBill(null);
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
    property_id: '',
    unit_id: '',
    utility_type: 'electric' as const,
    provider: '',
    account_number: '',
    billing_period_start: '',
    billing_period_end: '',
    due_date: '',
    amount: '',
    usage: '',
    usage_unit: 'kWh',
    paid_by: 'landlord' as const,
    notes: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      await utilityApi.createBill({
        ...formData,
        amount: parseFloat(formData.amount),
        usage: formData.usage ? parseFloat(formData.usage) : undefined
      });
      showToast('Bill added', 'success');
      onCreated();
    } catch (error) {
      showToast('Failed to add bill', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Add Utility Bill" size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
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
              Utility Type *
            </label>
            <select
              value={formData.utility_type}
              onChange={(e) => setFormData(prev => ({ ...prev, utility_type: e.target.value as any }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              {Object.entries(utilityTypeConfig).map(([key, config]) => (
                <option key={key} value={key}>{config.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Provider *
            </label>
            <input
              type="text"
              value={formData.provider}
              onChange={(e) => setFormData(prev => ({ ...prev, provider: e.target.value }))}
              required
              placeholder="e.g., PG&E, Con Edison"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Account Number *
            </label>
            <input
              type="text"
              value={formData.account_number}
              onChange={(e) => setFormData(prev => ({ ...prev, account_number: e.target.value }))}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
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
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Amount *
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
              Usage
            </label>
            <input
              type="number"
              value={formData.usage}
              onChange={(e) => setFormData(prev => ({ ...prev, usage: e.target.value }))}
              placeholder="e.g., 450"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Usage Unit
            </label>
            <select
              value={formData.usage_unit}
              onChange={(e) => setFormData(prev => ({ ...prev, usage_unit: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              <option value="kWh">kWh (Electric)</option>
              <option value="therms">Therms (Gas)</option>
              <option value="gallons">Gallons (Water)</option>
              <option value="ccf">CCF (Gas)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Paid By
          </label>
          <select
            value={formData.paid_by}
            onChange={(e) => setFormData(prev => ({ ...prev, paid_by: e.target.value as any }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            <option value="landlord">Landlord</option>
            <option value="tenant">Tenant</option>
          </select>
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
  onMarkPaid: () => void;
}

const BillDetailModal: React.FC<BillDetailModalProps> = ({ bill, onClose, onMarkPaid }) => {
  const utilityType = utilityTypeConfig[bill.utility_type];
  const Icon = utilityType?.icon || Zap;
  const status = statusConfig[bill.status];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Bill Details" size="md">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center gap-4">
            <div className={`p-3 rounded-xl ${utilityType?.color || 'bg-gray-100 text-gray-700'}`}>
              <Icon size={24} />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">{bill.provider}</h3>
              <p className="text-sm text-gray-500">{utilityType?.label} • {bill.account_number}</p>
            </div>
          </div>
          <Badge className={status.color}>{status.label}</Badge>
        </div>

        {/* Amount */}
        <div className="text-center py-4">
          <p className="text-sm text-gray-500">Amount Due</p>
          <p className="text-4xl font-bold text-gray-900">{formatCurrency(bill.amount)}</p>
          {bill.usage && (
            <p className="text-sm text-gray-500 mt-1">
              {bill.usage} {bill.usage_unit}
            </p>
          )}
        </div>

        {/* Details */}
        <div className="space-y-3">
          <div className="flex justify-between py-2 border-b">
            <span className="text-gray-500">Property</span>
            <span className="font-medium text-gray-900">{bill.property_name}</span>
          </div>
          {bill.unit_number && (
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-500">Unit</span>
              <span className="font-medium text-gray-900">{bill.unit_number}</span>
            </div>
          )}
          <div className="flex justify-between py-2 border-b">
            <span className="text-gray-500">Billing Period</span>
            <span className="font-medium text-gray-900">
              {format(parseISO(bill.billing_period_start), 'MMM d')} - {format(parseISO(bill.billing_period_end), 'MMM d, yyyy')}
            </span>
          </div>
          <div className="flex justify-between py-2 border-b">
            <span className="text-gray-500">Due Date</span>
            <span className={`font-medium ${bill.status === 'overdue' ? 'text-red-600' : 'text-gray-900'}`}>
              {format(parseISO(bill.due_date), 'MMMM d, yyyy')}
            </span>
          </div>
          <div className="flex justify-between py-2 border-b">
            <span className="text-gray-500">Paid By</span>
            <span className="font-medium text-gray-900 capitalize">{bill.paid_by}</span>
          </div>
          {bill.paid_date && (
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-500">Paid Date</span>
              <span className="font-medium text-emerald-600">
                {format(parseISO(bill.paid_date), 'MMMM d, yyyy')}
              </span>
            </div>
          )}
        </div>

        {bill.notes && (
          <div className="p-3 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-500">Notes</p>
            <p className="text-gray-700 mt-1">{bill.notes}</p>
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            Close
          </button>
          {bill.status !== 'paid' && (
            <button
              onClick={onMarkPaid}
              className="px-4 py-2 bg-emerald-600 text-white font-medium rounded-lg hover:bg-emerald-700 flex items-center gap-2"
            >
              <CheckCircle size={18} />
              Mark as Paid
            </button>
          )}
        </div>
      </div>
    </Modal>
  );
};

export default UtilityBillingTracker;
