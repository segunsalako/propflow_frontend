// Recurring Charges Management Component
// src/features/payments/RecurringCharges.tsx

import React, { useState, useEffect } from 'react';
import {
  RefreshCw,
  Plus,
  Edit,
  Trash2,
  Pause,
  Play,
  Calendar,
  DollarSign,
  Building,
  Home,
  Users,
  AlertTriangle,
  Loader2,
  Search,
  Filter,
  Check,
  Clock
} from 'lucide-react';
import { format, parseISO, addMonths } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface RecurringCharge {
  id: string;
  name: string;
  description?: string;
  type: 'rent' | 'utility' | 'parking' | 'pet_fee' | 'storage' | 'amenity' | 'late_fee' | 'other';
  amount: number;
  frequency: 'monthly' | 'quarterly' | 'annual' | 'one_time';
  tenant_id: string;
  tenant_name: string;
  property_id: string;
  property_name: string;
  unit_number: string;
  lease_id: string;
  start_date: string;
  end_date?: string;
  next_charge_date: string;
  status: 'active' | 'paused' | 'ended';
  auto_charge: boolean;
  prorate_first?: boolean;
  last_charged_date?: string;
  total_charged: number;
  created_at: string;
}

interface ChargeHistory {
  id: string;
  charge_id: string;
  amount: number;
  charged_date: string;
  status: 'pending' | 'processed' | 'failed';
}

const recurringChargesApi = {
  getCharges: async (filters?: any): Promise<RecurringCharge[]> => {
    const response = await apiClient.get('/recurring-charges', { params: filters });
    return response.data;
  },
  createCharge: async (charge: Partial<RecurringCharge>): Promise<RecurringCharge> => {
    const response = await apiClient.post('/recurring-charges', charge);
    return response.data;
  },
  updateCharge: async (id: string, charge: Partial<RecurringCharge>): Promise<RecurringCharge> => {
    const response = await apiClient.patch(`/recurring-charges/${id}`, charge);
    return response.data;
  },
  deleteCharge: async (id: string): Promise<void> => {
    await apiClient.delete(`/recurring-charges/${id}`);
  },
  pauseCharge: async (id: string): Promise<void> => {
    await apiClient.post(`/recurring-charges/${id}/pause`);
  },
  resumeCharge: async (id: string): Promise<void> => {
    await apiClient.post(`/recurring-charges/${id}/resume`);
  },
  getHistory: async (chargeId: string): Promise<ChargeHistory[]> => {
    const response = await apiClient.get(`/recurring-charges/${chargeId}/history`);
    return response.data;
  },
  processCharges: async (): Promise<{ processed: number; failed: number }> => {
    const response = await apiClient.post('/recurring-charges/process');
    return response.data;
  }
};

const chargeTypes = [
  { id: 'rent', label: 'Rent', color: 'bg-violet-100 text-violet-700' },
  { id: 'utility', label: 'Utility', color: 'bg-blue-100 text-blue-700' },
  { id: 'parking', label: 'Parking', color: 'bg-cyan-100 text-cyan-700' },
  { id: 'pet_fee', label: 'Pet Fee', color: 'bg-amber-100 text-amber-700' },
  { id: 'storage', label: 'Storage', color: 'bg-emerald-100 text-emerald-700' },
  { id: 'amenity', label: 'Amenity', color: 'bg-pink-100 text-pink-700' },
  { id: 'late_fee', label: 'Late Fee', color: 'bg-red-100 text-red-700' },
  { id: 'other', label: 'Other', color: 'bg-gray-100 text-gray-700' }
];

const frequencyLabels = {
  monthly: 'Monthly',
  quarterly: 'Quarterly',
  annual: 'Annual',
  one_time: 'One-time'
};

const statusConfig = {
  active: { label: 'Active', color: 'bg-emerald-100 text-emerald-700', icon: Check },
  paused: { label: 'Paused', color: 'bg-amber-100 text-amber-700', icon: Pause },
  ended: { label: 'Ended', color: 'bg-gray-100 text-gray-500', icon: Clock }
};

export const RecurringCharges: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [charges, setCharges] = useState<RecurringCharge[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('active');
  const [showModal, setShowModal] = useState(false);
  const [editingCharge, setEditingCharge] = useState<RecurringCharge | null>(null);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    loadCharges();
  }, [typeFilter, statusFilter]);

  const loadCharges = async () => {
    try {
      setLoading(true);
      const data = await recurringChargesApi.getCharges({
        type: typeFilter !== 'all' ? typeFilter : undefined,
        status: statusFilter !== 'all' ? statusFilter : undefined
      });
      setCharges(data);
    } catch (error) {
      showToast('Failed to load charges', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (charge: RecurringCharge) => {
    if (!confirm(`Delete recurring charge "${charge.name}"?`)) return;
    
    try {
      await recurringChargesApi.deleteCharge(charge.id);
      setCharges(prev => prev.filter(c => c.id !== charge.id));
      showToast('Charge deleted', 'success');
    } catch (error) {
      showToast('Failed to delete charge', 'error');
    }
  };

  const handleTogglePause = async (charge: RecurringCharge) => {
    try {
      if (charge.status === 'active') {
        await recurringChargesApi.pauseCharge(charge.id);
        showToast('Charge paused', 'success');
      } else {
        await recurringChargesApi.resumeCharge(charge.id);
        showToast('Charge resumed', 'success');
      }
      loadCharges();
    } catch (error) {
      showToast('Failed to update charge', 'error');
    }
  };

  const handleProcessCharges = async () => {
    try {
      setProcessing(true);
      const result = await recurringChargesApi.processCharges();
      showToast(`Processed ${result.processed} charges (${result.failed} failed)`, 
        result.failed > 0 ? 'warning' : 'success');
      loadCharges();
    } catch (error) {
      showToast('Failed to process charges', 'error');
    } finally {
      setProcessing(false);
    }
  };

  const filteredCharges = charges.filter(charge => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        charge.name.toLowerCase().includes(query) ||
        charge.tenant_name.toLowerCase().includes(query) ||
        charge.property_name.toLowerCase().includes(query) ||
        charge.unit_number.toLowerCase().includes(query)
      );
    }
    return true;
  });

  const stats = {
    totalActive: charges.filter(c => c.status === 'active').length,
    monthlyRevenue: charges
      .filter(c => c.status === 'active')
      .reduce((sum, c) => {
        if (c.frequency === 'monthly') return sum + c.amount;
        if (c.frequency === 'quarterly') return sum + (c.amount / 3);
        if (c.frequency === 'annual') return sum + (c.amount / 12);
        return sum;
      }, 0),
    paused: charges.filter(c => c.status === 'paused').length,
    dueToday: charges.filter(c => {
      if (c.status !== 'active') return false;
      const today = format(new Date(), 'yyyy-MM-dd');
      return c.next_charge_date === today;
    }).length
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
          <h1 className="text-2xl font-bold text-gray-900">Recurring Charges</h1>
          <p className="text-gray-500 mt-1">Manage automated billing for tenants</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleProcessCharges}
            disabled={processing}
            className="px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 flex items-center gap-2"
          >
            {processing ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <RefreshCw size={18} />
            )}
            Process Due Charges
          </button>
          <button
            onClick={() => {
              setEditingCharge(null);
              setShowModal(true);
            }}
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
          >
            <Plus size={18} />
            Add Charge
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-2xl font-bold text-gray-900">{stats.totalActive}</p>
          <p className="text-sm text-gray-500">Active Charges</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-2xl font-bold text-emerald-600">
            ${stats.monthlyRevenue.toLocaleString()}
          </p>
          <p className="text-sm text-gray-500">Est. Monthly Revenue</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-2xl font-bold text-amber-600">{stats.paused}</p>
          <p className="text-sm text-gray-500">Paused</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-2xl font-bold text-blue-600">{stats.dueToday}</p>
          <p className="text-sm text-gray-500">Due Today</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-4">
        <div className="flex items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search by tenant, property, or charge name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            <option value="all">All Types</option>
            {chargeTypes.map(type => (
              <option key={type.id} value={type.id}>{type.label}</option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="paused">Paused</option>
            <option value="ended">Ended</option>
          </select>
        </div>
      </div>

      {/* Charges Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        {filteredCharges.length === 0 ? (
          <div className="text-center py-12">
            <RefreshCw className="mx-auto text-gray-300 mb-4" size={48} />
            <h3 className="font-semibold text-gray-900">No Recurring Charges</h3>
            <p className="text-gray-500 mt-1">Add your first recurring charge to get started</p>
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Charge</th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Tenant</th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Property</th>
                <th className="px-6 py-3 text-right text-sm font-medium text-gray-500">Amount</th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Frequency</th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Next Charge</th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Status</th>
                <th className="px-6 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredCharges.map(charge => {
                const typeConfig = chargeTypes.find(t => t.id === charge.type);
                const status = statusConfig[charge.status];
                const StatusIcon = status.icon;
                const isOverdue = charge.status === 'active' && 
                  new Date(charge.next_charge_date) < new Date();

                return (
                  <tr key={charge.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex flex-col">
                          <span className="font-medium text-gray-900">{charge.name}</span>
                          <Badge className={typeConfig?.color} size="sm">
                            {typeConfig?.label}
                          </Badge>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Users size={16} className="text-gray-400" />
                        <span className="text-gray-700">{charge.tenant_name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Building size={16} className="text-gray-400" />
                        <div>
                          <p className="text-gray-700">{charge.property_name}</p>
                          <p className="text-sm text-gray-500">Unit {charge.unit_number}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="font-medium text-gray-900">
                        ${charge.amount.toLocaleString()}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-700">
                      {frequencyLabels[charge.frequency]}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Calendar size={16} className={isOverdue ? 'text-red-500' : 'text-gray-400'} />
                        <span className={isOverdue ? 'text-red-600 font-medium' : 'text-gray-700'}>
                          {format(parseISO(charge.next_charge_date), 'MMM d, yyyy')}
                        </span>
                        {isOverdue && <AlertTriangle size={14} className="text-red-500" />}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <Badge className={status.color}>
                        <StatusIcon size={14} className="mr-1" />
                        {status.label}
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1 justify-end">
                        <button
                          onClick={() => handleTogglePause(charge)}
                          disabled={charge.status === 'ended'}
                          className={`p-2 rounded-lg ${
                            charge.status === 'active'
                              ? 'text-amber-500 hover:bg-amber-50'
                              : 'text-emerald-500 hover:bg-emerald-50'
                          } disabled:opacity-50`}
                          title={charge.status === 'active' ? 'Pause' : 'Resume'}
                        >
                          {charge.status === 'active' ? <Pause size={16} /> : <Play size={16} />}
                        </button>
                        <button
                          onClick={() => {
                            setEditingCharge(charge);
                            setShowModal(true);
                          }}
                          className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(charge)}
                          className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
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
        )}
      </div>

      {/* Charge Modal */}
      {showModal && (
        <RecurringChargeModal
          charge={editingCharge}
          onClose={() => {
            setShowModal(false);
            setEditingCharge(null);
          }}
          onSave={() => {
            setShowModal(false);
            setEditingCharge(null);
            loadCharges();
          }}
        />
      )}
    </div>
  );
};

// Recurring Charge Modal
interface RecurringChargeModalProps {
  charge: RecurringCharge | null;
  onClose: () => void;
  onSave: () => void;
}

const RecurringChargeModal: React.FC<RecurringChargeModalProps> = ({
  charge,
  onClose,
  onSave
}) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: charge?.name || '',
    description: charge?.description || '',
    type: charge?.type || 'rent',
    amount: charge?.amount || '',
    frequency: charge?.frequency || 'monthly',
    tenant_id: charge?.tenant_id || '',
    start_date: charge?.start_date || format(new Date(), 'yyyy-MM-dd'),
    end_date: charge?.end_date || '',
    auto_charge: charge?.auto_charge ?? true,
    prorate_first: charge?.prorate_first ?? false
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      if (charge) {
        await recurringChargesApi.updateCharge(charge.id, formData);
        showToast('Charge updated', 'success');
      } else {
        await recurringChargesApi.createCharge(formData);
        showToast('Charge created', 'success');
      }
      onSave();
    } catch (error) {
      showToast('Failed to save charge', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title={charge ? 'Edit Charge' : 'Add Recurring Charge'} size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Charge Name
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            placeholder="e.g., Monthly Rent, Parking Fee"
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description (optional)
          </label>
          <input
            type="text"
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Type
            </label>
            <select
              value={formData.type}
              onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value as any }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              {chargeTypes.map(type => (
                <option key={type.id} value={type.id}>{type.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Frequency
            </label>
            <select
              value={formData.frequency}
              onChange={(e) => setFormData(prev => ({ ...prev, frequency: e.target.value as any }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              {Object.entries(frequencyLabels).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Amount
          </label>
          <div className="relative">
            <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="number"
              value={formData.amount}
              onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
              required
              step="0.01"
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Start Date
            </label>
            <input
              type="date"
              value={formData.start_date}
              onChange={(e) => setFormData(prev => ({ ...prev, start_date: e.target.value }))}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              End Date (optional)
            </label>
            <input
              type="date"
              value={formData.end_date}
              onChange={(e) => setFormData(prev => ({ ...prev, end_date: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
        </div>

        <div className="space-y-3 pt-2">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.auto_charge}
              onChange={(e) => setFormData(prev => ({ ...prev, auto_charge: e.target.checked }))}
              className="rounded border-gray-300 text-violet-600 focus:ring-violet-500"
            />
            <div>
              <p className="text-sm font-medium text-gray-900">Auto-charge</p>
              <p className="text-xs text-gray-500">Automatically add charge on due date</p>
            </div>
          </label>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.prorate_first}
              onChange={(e) => setFormData(prev => ({ ...prev, prorate_first: e.target.checked }))}
              className="rounded border-gray-300 text-violet-600 focus:ring-violet-500"
            />
            <div>
              <p className="text-sm font-medium text-gray-900">Prorate first charge</p>
              <p className="text-xs text-gray-500">Adjust first charge based on start date</p>
            </div>
          </label>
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
            {charge ? 'Save Changes' : 'Add Charge'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default RecurringCharges;
