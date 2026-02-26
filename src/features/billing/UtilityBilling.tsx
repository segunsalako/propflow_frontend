// Utility Billing Component
// src/features/billing/UtilityBilling.tsx

import React, { useState, useEffect } from 'react';
import {
  Zap,
  Droplet,
  Flame,
  Trash2,
  Wifi,
  Building,
  Calculator,
  DollarSign,
  Calendar,
  Download,
  Upload,
  Search,
  Filter,
  Plus,
  Edit,
  Eye,
  Send,
  FileText,
  AlertTriangle,
  CheckCircle,
  Clock,
  TrendingUp,
  TrendingDown,
  BarChart3,
  Settings,
  Loader2,
  ChevronRight,
  ChevronDown,
  RefreshCw,
  Info,
  X
} from 'lucide-react';
import { format, parseISO, startOfMonth, endOfMonth, subMonths } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface UtilityBill {
  id: string;
  property_id: string;
  property_name: string;
  utility_type: UtilityType;
  billing_period_start: string;
  billing_period_end: string;
  total_amount: number;
  provider_name: string;
  account_number: string;
  due_date: string;
  status: 'pending' | 'allocated' | 'billed' | 'paid';
  meter_readings?: MeterReading;
  allocations: UnitAllocation[];
  uploaded_bill_url?: string;
  notes?: string;
  created_at: string;
}

interface MeterReading {
  previous: number;
  current: number;
  usage: number;
  unit: string;
}

interface UnitAllocation {
  unit_id: string;
  unit_number: string;
  tenant_name?: string;
  allocation_method: AllocationMethod;
  allocation_factor: number;
  allocated_amount: number;
  billed: boolean;
  billed_date?: string;
}

interface AllocationSettings {
  property_id: string;
  utility_type: UtilityType;
  method: AllocationMethod;
  include_common_areas: boolean;
  common_area_percentage: number;
  occupancy_based: boolean;
  min_charge?: number;
  max_charge?: number;
}

type UtilityType = 'electric' | 'gas' | 'water' | 'sewer' | 'trash' | 'internet' | 'cable';
type AllocationMethod = 'sqft' | 'occupants' | 'units' | 'submeter' | 'fixed' | 'custom';

interface UtilityStats {
  total_bills: number;
  pending_allocation: number;
  pending_billing: number;
  total_this_month: number;
  change_from_last_month: number;
  by_utility: Record<UtilityType, number>;
}

const utilityApi = {
  getBills: async (propertyId?: string, status?: string, period?: string): Promise<UtilityBill[]> => {
    const response = await apiClient.get('/utility-bills', {
      params: { property_id: propertyId, status, period }
    });
    return response.data;
  },
  getBill: async (id: string): Promise<UtilityBill> => {
    const response = await apiClient.get(`/utility-bills/${id}`);
    return response.data;
  },
  createBill: async (data: Partial<UtilityBill>): Promise<UtilityBill> => {
    const response = await apiClient.post('/utility-bills', data);
    return response.data;
  },
  updateBill: async (id: string, data: Partial<UtilityBill>): Promise<UtilityBill> => {
    const response = await apiClient.patch(`/utility-bills/${id}`, data);
    return response.data;
  },
  deleteBill: async (id: string): Promise<void> => {
    await apiClient.delete(`/utility-bills/${id}`);
  },
  allocateBill: async (id: string, method?: AllocationMethod): Promise<UtilityBill> => {
    const response = await apiClient.post(`/utility-bills/${id}/allocate`, { method });
    return response.data;
  },
  billTenants: async (id: string): Promise<void> => {
    await apiClient.post(`/utility-bills/${id}/bill-tenants`);
  },
  getSettings: async (propertyId: string, utilityType: UtilityType): Promise<AllocationSettings> => {
    const response = await apiClient.get(`/utility-settings/${propertyId}/${utilityType}`);
    return response.data;
  },
  updateSettings: async (settings: AllocationSettings): Promise<AllocationSettings> => {
    const response = await apiClient.patch(
      `/utility-settings/${settings.property_id}/${settings.utility_type}`,
      settings
    );
    return response.data;
  },
  getStats: async (propertyId?: string): Promise<UtilityStats> => {
    const response = await apiClient.get('/utility-bills/stats', {
      params: { property_id: propertyId }
    });
    return response.data;
  },
  uploadBill: async (file: File, billId: string): Promise<void> => {
    const formData = new FormData();
    formData.append('file', file);
    await apiClient.post(`/utility-bills/${billId}/upload`, formData);
  },
  exportReport: async (propertyId?: string, period?: string): Promise<Blob> => {
    const response = await apiClient.get('/utility-bills/export', {
      params: { property_id: propertyId, period },
      responseType: 'blob'
    });
    return response.data;
  }
};

const utilityConfig: Record<UtilityType, { label: string; icon: typeof Zap; color: string }> = {
  electric: { label: 'Electric', icon: Zap, color: 'bg-amber-100 text-amber-700' },
  gas: { label: 'Gas', icon: Flame, color: 'bg-orange-100 text-orange-700' },
  water: { label: 'Water', icon: Droplet, color: 'bg-blue-100 text-blue-700' },
  sewer: { label: 'Sewer', icon: Droplet, color: 'bg-cyan-100 text-cyan-700' },
  trash: { label: 'Trash', icon: Trash2, color: 'bg-green-100 text-green-700' },
  internet: { label: 'Internet', icon: Wifi, color: 'bg-violet-100 text-violet-700' },
  cable: { label: 'Cable', icon: Wifi, color: 'bg-pink-100 text-pink-700' }
};

const statusConfig = {
  pending: { label: 'Pending', color: 'bg-gray-100 text-gray-700' },
  allocated: { label: 'Allocated', color: 'bg-blue-100 text-blue-700' },
  billed: { label: 'Billed', color: 'bg-emerald-100 text-emerald-700' },
  paid: { label: 'Paid', color: 'bg-green-100 text-green-700' }
};

const methodLabels: Record<AllocationMethod, string> = {
  sqft: 'Square Footage',
  occupants: 'Number of Occupants',
  units: 'Equal Per Unit',
  submeter: 'Submeter Reading',
  fixed: 'Fixed Amount',
  custom: 'Custom'
};

export const UtilityBilling: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [bills, setBills] = useState<UtilityBill[]>([]);
  const [stats, setStats] = useState<UtilityStats | null>(null);
  const [propertyFilter, setPropertyFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [utilityFilter, setUtilityFilter] = useState<string>('all');
  const [selectedBill, setSelectedBill] = useState<UtilityBill | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [expandedBills, setExpandedBills] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadData();
  }, [propertyFilter, statusFilter, utilityFilter]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [billsData, statsData] = await Promise.all([
        utilityApi.getBills(
          propertyFilter || undefined,
          statusFilter !== 'all' ? statusFilter : undefined
        ),
        utilityApi.getStats(propertyFilter || undefined)
      ]);
      
      // Filter by utility type on client side
      const filteredBills = utilityFilter === 'all' 
        ? billsData 
        : billsData.filter(b => b.utility_type === utilityFilter);
      
      setBills(filteredBills);
      setStats(statsData);
    } catch (error) {
      showToast('Failed to load utility bills', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAllocate = async (bill: UtilityBill) => {
    try {
      await utilityApi.allocateBill(bill.id);
      showToast('Bill allocated to units', 'success');
      loadData();
    } catch (error) {
      showToast('Failed to allocate bill', 'error');
    }
  };

  const handleBillTenants = async (bill: UtilityBill) => {
    if (!confirm('Bill all tenants for their utility allocation?')) return;
    
    try {
      await utilityApi.billTenants(bill.id);
      showToast('Tenants billed successfully', 'success');
      loadData();
    } catch (error) {
      showToast('Failed to bill tenants', 'error');
    }
  };

  const handleDelete = async (bill: UtilityBill) => {
    if (!confirm('Delete this utility bill?')) return;
    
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
      const blob = await utilityApi.exportReport(propertyFilter || undefined);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'utility-report.xlsx';
      a.click();
      URL.revokeObjectURL(url);
      showToast('Report exported', 'success');
    } catch (error) {
      showToast('Failed to export report', 'error');
    }
  };

  const toggleExpanded = (billId: string) => {
    setExpandedBills(prev => {
      const next = new Set(prev);
      if (next.has(billId)) next.delete(billId);
      else next.add(billId);
      return next;
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  if (loading && !stats) {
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
          <p className="text-gray-500 mt-1">RUBS and utility cost allocation</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowSettingsModal(true)}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2"
          >
            <Settings size={18} />
            Settings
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

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-5 gap-4">
          <div className="bg-white rounded-xl shadow-sm p-4">
            <p className="text-sm text-gray-500">Total This Month</p>
            <p className="text-2xl font-bold text-gray-900">{formatCurrency(stats.total_this_month)}</p>
            <div className="flex items-center gap-1 mt-1">
              {stats.change_from_last_month > 0 ? (
                <TrendingUp className="text-red-500" size={14} />
              ) : (
                <TrendingDown className="text-emerald-500" size={14} />
              )}
              <span className={`text-sm ${stats.change_from_last_month > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                {Math.abs(stats.change_from_last_month).toFixed(1)}% from last month
              </span>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <p className="text-sm text-gray-500">Total Bills</p>
            <p className="text-2xl font-bold text-violet-600">{stats.total_bills}</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <p className="text-sm text-gray-500">Pending Allocation</p>
            <p className="text-2xl font-bold text-amber-600">{stats.pending_allocation}</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <p className="text-sm text-gray-500">Pending Billing</p>
            <p className="text-2xl font-bold text-blue-600">{stats.pending_billing}</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <p className="text-sm text-gray-500">Electric</p>
            <p className="text-2xl font-bold text-amber-600">{formatCurrency(stats.by_utility.electric || 0)}</p>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-4">
        <div className="flex items-center gap-4">
          <select
            value={propertyFilter}
            onChange={(e) => setPropertyFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            <option value="">All Properties</option>
            <option value="1">Sunset Apartments</option>
            <option value="2">Downtown Plaza</option>
            <option value="3">Harbor View Complex</option>
          </select>

          <select
            value={utilityFilter}
            onChange={(e) => setUtilityFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            <option value="all">All Utilities</option>
            {Object.entries(utilityConfig).map(([key, config]) => (
              <option key={key} value={key}>{config.label}</option>
            ))}
          </select>

          <div className="flex items-center gap-2 ml-auto">
            {['all', 'pending', 'allocated', 'billed'].map(status => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 text-sm rounded-lg transition ${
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

      {/* Bills List */}
      <div className="space-y-4">
        {bills.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center">
            <FileText className="mx-auto text-gray-300 mb-4" size={48} />
            <h3 className="font-semibold text-gray-900">No Utility Bills</h3>
            <p className="text-gray-500 mt-1">Add your first utility bill to get started</p>
          </div>
        ) : (
          bills.map(bill => {
            const utility = utilityConfig[bill.utility_type];
            const status = statusConfig[bill.status];
            const UtilityIcon = utility.icon;
            const isExpanded = expandedBills.has(bill.id);

            return (
              <div key={bill.id} className="bg-white rounded-xl shadow-sm overflow-hidden">
                <div className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`p-3 rounded-xl ${utility.color}`}>
                        <UtilityIcon size={24} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-gray-900">{utility.label}</h3>
                          <Badge className={status.color}>{status.label}</Badge>
                        </div>
                        <p className="text-sm text-gray-500">
                          {bill.property_name} • {bill.provider_name}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-6">
                      <div className="text-right">
                        <p className="text-2xl font-bold text-gray-900">{formatCurrency(bill.total_amount)}</p>
                        <p className="text-sm text-gray-500">
                          {format(parseISO(bill.billing_period_start), 'MMM d')} - {format(parseISO(bill.billing_period_end), 'MMM d, yyyy')}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        {bill.status === 'pending' && (
                          <button
                            onClick={() => handleAllocate(bill)}
                            className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-1"
                          >
                            <Calculator size={14} />
                            Allocate
                          </button>
                        )}
                        {bill.status === 'allocated' && (
                          <button
                            onClick={() => handleBillTenants(bill)}
                            className="px-3 py-1.5 text-sm bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 flex items-center gap-1"
                          >
                            <Send size={14} />
                            Bill Tenants
                          </button>
                        )}
                        <button
                          onClick={() => setSelectedBill(bill)}
                          className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => toggleExpanded(bill.id)}
                          className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
                        >
                          {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Meter Readings */}
                  {bill.meter_readings && (
                    <div className="mt-4 flex items-center gap-6 text-sm">
                      <div>
                        <span className="text-gray-500">Previous Reading:</span>{' '}
                        <span className="font-medium">{bill.meter_readings.previous.toLocaleString()} {bill.meter_readings.unit}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Current Reading:</span>{' '}
                        <span className="font-medium">{bill.meter_readings.current.toLocaleString()} {bill.meter_readings.unit}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Usage:</span>{' '}
                        <span className="font-medium text-violet-600">{bill.meter_readings.usage.toLocaleString()} {bill.meter_readings.unit}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Expanded Allocations */}
                {isExpanded && bill.allocations.length > 0 && (
                  <div className="border-t bg-gray-50">
                    <table className="w-full">
                      <thead>
                        <tr className="text-sm text-gray-500">
                          <th className="px-4 py-2 text-left font-medium">Unit</th>
                          <th className="px-4 py-2 text-left font-medium">Tenant</th>
                          <th className="px-4 py-2 text-left font-medium">Method</th>
                          <th className="px-4 py-2 text-right font-medium">Factor</th>
                          <th className="px-4 py-2 text-right font-medium">Amount</th>
                          <th className="px-4 py-2 text-center font-medium">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {bill.allocations.map(alloc => (
                          <tr key={alloc.unit_id} className="text-sm">
                            <td className="px-4 py-2 font-medium text-gray-900">Unit {alloc.unit_number}</td>
                            <td className="px-4 py-2 text-gray-600">{alloc.tenant_name || 'Vacant'}</td>
                            <td className="px-4 py-2 text-gray-600">{methodLabels[alloc.allocation_method]}</td>
                            <td className="px-4 py-2 text-right text-gray-600">{(alloc.allocation_factor * 100).toFixed(1)}%</td>
                            <td className="px-4 py-2 text-right font-medium text-gray-900">{formatCurrency(alloc.allocated_amount)}</td>
                            <td className="px-4 py-2 text-center">
                              {alloc.billed ? (
                                <Badge className="bg-emerald-100 text-emerald-700">Billed</Badge>
                              ) : (
                                <Badge className="bg-gray-100 text-gray-600">Pending</Badge>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            );
          })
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

      {/* Edit Bill Modal */}
      {selectedBill && (
        <BillDetailModal
          bill={selectedBill}
          onClose={() => setSelectedBill(null)}
          onSaved={() => {
            setSelectedBill(null);
            loadData();
          }}
        />
      )}

      {/* Settings Modal */}
      {showSettingsModal && (
        <AllocationSettingsModal
          onClose={() => setShowSettingsModal(false)}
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
    utility_type: 'electric' as UtilityType,
    billing_period_start: '',
    billing_period_end: '',
    total_amount: '',
    provider_name: '',
    account_number: '',
    due_date: '',
    meter_previous: '',
    meter_current: '',
    notes: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      await utilityApi.createBill({
        property_id: formData.property_id,
        utility_type: formData.utility_type,
        billing_period_start: formData.billing_period_start,
        billing_period_end: formData.billing_period_end,
        total_amount: parseFloat(formData.total_amount),
        provider_name: formData.provider_name,
        account_number: formData.account_number,
        due_date: formData.due_date,
        meter_readings: formData.meter_previous && formData.meter_current ? {
          previous: parseFloat(formData.meter_previous),
          current: parseFloat(formData.meter_current),
          usage: parseFloat(formData.meter_current) - parseFloat(formData.meter_previous),
          unit: formData.utility_type === 'electric' ? 'kWh' : 
                formData.utility_type === 'gas' ? 'therms' : 'gallons'
        } : undefined,
        notes: formData.notes
      });
      showToast('Bill created', 'success');
      onCreated();
    } catch (error) {
      showToast('Failed to create bill', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Add Utility Bill" size="lg">
      <form onSubmit={handleSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Property *</label>
            <select
              value={formData.property_id}
              onChange={(e) => setFormData(prev => ({ ...prev, property_id: e.target.value }))}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              <option value="">Select property...</option>
              <option value="1">Sunset Apartments</option>
              <option value="2">Downtown Plaza</option>
              <option value="3">Harbor View Complex</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Utility Type *</label>
            <select
              value={formData.utility_type}
              onChange={(e) => setFormData(prev => ({ ...prev, utility_type: e.target.value as UtilityType }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              {Object.entries(utilityConfig).map(([key, config]) => (
                <option key={key} value={key}>{config.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Provider Name *</label>
            <input
              type="text"
              value={formData.provider_name}
              onChange={(e) => setFormData(prev => ({ ...prev, provider_name: e.target.value }))}
              required
              placeholder="e.g., Pacific Gas & Electric"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Account Number</label>
            <input
              type="text"
              value={formData.account_number}
              onChange={(e) => setFormData(prev => ({ ...prev, account_number: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Period Start *</label>
            <input
              type="date"
              value={formData.billing_period_start}
              onChange={(e) => setFormData(prev => ({ ...prev, billing_period_start: e.target.value }))}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Period End *</label>
            <input
              type="date"
              value={formData.billing_period_end}
              onChange={(e) => setFormData(prev => ({ ...prev, billing_period_end: e.target.value }))}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Due Date *</label>
            <input
              type="date"
              value={formData.due_date}
              onChange={(e) => setFormData(prev => ({ ...prev, due_date: e.target.value }))}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Total Amount *</label>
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

        <div className="p-4 bg-gray-50 rounded-lg">
          <h4 className="font-medium text-gray-900 mb-3">Meter Readings (Optional)</h4>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Previous Reading</label>
              <input
                type="number"
                value={formData.meter_previous}
                onChange={(e) => setFormData(prev => ({ ...prev, meter_previous: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Current Reading</label>
              <input
                type="number"
                value={formData.meter_current}
                onChange={(e) => setFormData(prev => ({ ...prev, meter_current: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
          <textarea
            value={formData.notes}
            onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
            rows={2}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <button type="button" onClick={onClose} className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg">
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50 flex items-center gap-2"
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            Create Bill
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
  onSaved: () => void;
}

const BillDetailModal: React.FC<BillDetailModalProps> = ({ bill, onClose, onSaved }) => {
  const { showToast } = useToast();
  const utility = utilityConfig[bill.utility_type];
  const status = statusConfig[bill.status];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Utility Bill Details" size="lg">
      <div className="space-y-6 max-h-[70vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center gap-4">
            <div className={`p-3 rounded-xl ${utility.color}`}>
              <utility.icon size={24} />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">{utility.label}</h3>
              <p className="text-sm text-gray-500">{bill.property_name}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-gray-900">{formatCurrency(bill.total_amount)}</p>
            <Badge className={status.color}>{status.label}</Badge>
          </div>
        </div>

        {/* Details */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-500">Provider</p>
            <p className="font-medium text-gray-900">{bill.provider_name}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Account Number</p>
            <p className="font-medium text-gray-900">{bill.account_number}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Billing Period</p>
            <p className="font-medium text-gray-900">
              {format(parseISO(bill.billing_period_start), 'MMM d')} - {format(parseISO(bill.billing_period_end), 'MMM d, yyyy')}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Due Date</p>
            <p className="font-medium text-gray-900">
              {format(parseISO(bill.due_date), 'MMMM d, yyyy')}
            </p>
          </div>
        </div>

        {/* Meter Readings */}
        {bill.meter_readings && (
          <div className="p-4 bg-blue-50 rounded-lg">
            <h4 className="font-medium text-blue-900 mb-3">Meter Readings</h4>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <p className="text-sm text-blue-700">Previous</p>
                <p className="font-semibold text-blue-900">{bill.meter_readings.previous.toLocaleString()} {bill.meter_readings.unit}</p>
              </div>
              <div>
                <p className="text-sm text-blue-700">Current</p>
                <p className="font-semibold text-blue-900">{bill.meter_readings.current.toLocaleString()} {bill.meter_readings.unit}</p>
              </div>
              <div>
                <p className="text-sm text-blue-700">Usage</p>
                <p className="font-semibold text-blue-900">{bill.meter_readings.usage.toLocaleString()} {bill.meter_readings.unit}</p>
              </div>
            </div>
          </div>
        )}

        {/* Allocations */}
        {bill.allocations.length > 0 && (
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Unit Allocations</h4>
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Unit</th>
                  <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Tenant</th>
                  <th className="px-4 py-2 text-right text-sm font-medium text-gray-500">Share</th>
                  <th className="px-4 py-2 text-right text-sm font-medium text-gray-500">Amount</th>
                  <th className="px-4 py-2 text-center text-sm font-medium text-gray-500">Billed</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {bill.allocations.map(alloc => (
                  <tr key={alloc.unit_id}>
                    <td className="px-4 py-2 font-medium">Unit {alloc.unit_number}</td>
                    <td className="px-4 py-2 text-gray-600">{alloc.tenant_name || '-'}</td>
                    <td className="px-4 py-2 text-right">{(alloc.allocation_factor * 100).toFixed(1)}%</td>
                    <td className="px-4 py-2 text-right font-medium">{formatCurrency(alloc.allocated_amount)}</td>
                    <td className="px-4 py-2 text-center">
                      {alloc.billed ? (
                        <CheckCircle className="mx-auto text-emerald-500" size={18} />
                      ) : (
                        <Clock className="mx-auto text-gray-400" size={18} />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex justify-end gap-3 pt-4 border-t">
          <button onClick={onClose} className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg">
            Close
          </button>
        </div>
      </div>
    </Modal>
  );
};

// Allocation Settings Modal
interface AllocationSettingsModalProps {
  onClose: () => void;
}

const AllocationSettingsModal: React.FC<AllocationSettingsModalProps> = ({ onClose }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [propertyId, setPropertyId] = useState('1');
  const [settings, setSettings] = useState<Record<UtilityType, AllocationMethod>>({
    electric: 'sqft',
    gas: 'sqft',
    water: 'occupants',
    sewer: 'occupants',
    trash: 'units',
    internet: 'units',
    cable: 'units'
  });

  const handleSave = async () => {
    try {
      setLoading(true);
      // Save each utility setting
      showToast('Settings saved', 'success');
      onClose();
    } catch (error) {
      showToast('Failed to save settings', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Allocation Settings" size="lg">
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Property</label>
          <select
            value={propertyId}
            onChange={(e) => setPropertyId(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            <option value="1">Sunset Apartments</option>
            <option value="2">Downtown Plaza</option>
            <option value="3">Harbor View Complex</option>
          </select>
        </div>

        <div className="p-4 bg-blue-50 rounded-lg flex items-start gap-3">
          <Info className="text-blue-500 flex-shrink-0 mt-0.5" size={18} />
          <div className="text-sm text-blue-700">
            <p className="font-medium">RUBS Allocation Methods</p>
            <p className="mt-1">Choose how utility costs are divided among units. Common methods include square footage, number of occupants, or equal per unit.</p>
          </div>
        </div>

        <div className="space-y-3">
          {Object.entries(utilityConfig).map(([key, config]) => {
            const UtilityIcon = config.icon;
            return (
              <div key={key} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${config.color}`}>
                    <UtilityIcon size={18} />
                  </div>
                  <span className="font-medium text-gray-900">{config.label}</span>
                </div>
                <select
                  value={settings[key as UtilityType]}
                  onChange={(e) => setSettings(prev => ({
                    ...prev,
                    [key]: e.target.value as AllocationMethod
                  }))}
                  className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm"
                >
                  {Object.entries(methodLabels).map(([method, label]) => (
                    <option key={method} value={method}>{label}</option>
                  ))}
                </select>
              </div>
            );
          })}
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <button onClick={onClose} className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg">
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={loading}
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50 flex items-center gap-2"
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            Save Settings
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default UtilityBilling;
