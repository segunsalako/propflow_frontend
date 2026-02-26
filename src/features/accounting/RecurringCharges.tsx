// Recurring Charges Management Component
// src/features/accounting/RecurringCharges.tsx

import React, { useState, useEffect } from 'react';
import {
  Repeat,
  Plus,
  Search,
  Calendar,
  Building,
  User,
  DollarSign,
  Edit,
  Trash2,
  Play,
  Pause,
  CheckCircle,
  Clock,
  AlertTriangle,
  Loader2,
  ChevronRight,
  Settings,
  History,
  CreditCard,
  FileText
} from 'lucide-react';
import { format, parseISO, addDays, addWeeks, addMonths, addYears, isPast } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface RecurringCharge {
  id: string;
  name: string;
  description?: string;
  amount: number;
  frequency: 'weekly' | 'biweekly' | 'monthly' | 'quarterly' | 'annually';
  charge_type: 'rent' | 'utility' | 'parking' | 'pet' | 'storage' | 'service' | 'other';
  status: 'active' | 'paused' | 'cancelled';
  tenant_id: string;
  tenant_name: string;
  lease_id: string;
  property_id: string;
  property_name: string;
  unit_number: string;
  start_date: string;
  end_date?: string;
  next_charge_date: string;
  last_charged_date?: string;
  day_of_month?: number;
  day_of_week?: number;
  prorate_first: boolean;
  prorate_last: boolean;
  auto_apply: boolean;
  charge_history: ChargeInstance[];
  created_at: string;
  updated_at: string;
}

interface ChargeInstance {
  id: string;
  amount: number;
  date: string;
  status: 'pending' | 'applied' | 'paid' | 'failed';
  invoice_id?: string;
}

const recurringApi = {
  getCharges: async (filters?: Record<string, string>): Promise<RecurringCharge[]> => {
    const response = await apiClient.get('/recurring-charges', { params: filters });
    return response.data;
  },
  getCharge: async (id: string): Promise<RecurringCharge> => {
    const response = await apiClient.get(`/recurring-charges/${id}`);
    return response.data;
  },
  createCharge: async (data: Partial<RecurringCharge>): Promise<RecurringCharge> => {
    const response = await apiClient.post('/recurring-charges', data);
    return response.data;
  },
  updateCharge: async (id: string, data: Partial<RecurringCharge>): Promise<RecurringCharge> => {
    const response = await apiClient.patch(`/recurring-charges/${id}`, data);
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
  applyCharge: async (id: string): Promise<void> => {
    await apiClient.post(`/recurring-charges/${id}/apply`);
  },
  getUpcoming: async (days: number): Promise<RecurringCharge[]> => {
    const response = await apiClient.get('/recurring-charges/upcoming', { params: { days } });
    return response.data;
  }
};

const frequencyConfig = {
  weekly: { label: 'Weekly', days: 7 },
  biweekly: { label: 'Bi-weekly', days: 14 },
  monthly: { label: 'Monthly', days: 30 },
  quarterly: { label: 'Quarterly', days: 90 },
  annually: { label: 'Annually', days: 365 }
};

const chargeTypeConfig = {
  rent: { label: 'Rent', icon: '🏠', color: 'bg-violet-100 text-violet-700' },
  utility: { label: 'Utility', icon: '💡', color: 'bg-amber-100 text-amber-700' },
  parking: { label: 'Parking', icon: '🚗', color: 'bg-blue-100 text-blue-700' },
  pet: { label: 'Pet Fee', icon: '🐾', color: 'bg-emerald-100 text-emerald-700' },
  storage: { label: 'Storage', icon: '📦', color: 'bg-orange-100 text-orange-700' },
  service: { label: 'Service', icon: '🔧', color: 'bg-cyan-100 text-cyan-700' },
  other: { label: 'Other', icon: '📋', color: 'bg-gray-100 text-gray-700' }
};

const statusConfig = {
  active: { label: 'Active', color: 'bg-emerald-100 text-emerald-700', icon: Play },
  paused: { label: 'Paused', color: 'bg-amber-100 text-amber-700', icon: Pause },
  cancelled: { label: 'Cancelled', color: 'bg-gray-100 text-gray-500', icon: AlertTriangle }
};

export const RecurringCharges: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [charges, setCharges] = useState<RecurringCharge[]>([]);
  const [upcomingCharges, setUpcomingCharges] = useState<RecurringCharge[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCharge, setSelectedCharge] = useState<RecurringCharge | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'all' | 'upcoming'>('all');

  useEffect(() => {
    loadData();
  }, [statusFilter, typeFilter]);

  const loadData = async () => {
    try {
      setLoading(true);
      const filters: Record<string, string> = {};
      if (statusFilter !== 'all') filters.status = statusFilter;
      if (typeFilter !== 'all') filters.charge_type = typeFilter;

      const [chargeData, upcomingData] = await Promise.all([
        recurringApi.getCharges(filters),
        recurringApi.getUpcoming(7)
      ]);

      setCharges(chargeData);
      setUpcomingCharges(upcomingData);
    } catch (error) {
      showToast('Failed to load charges', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handlePause = async (charge: RecurringCharge) => {
    try {
      await recurringApi.pauseCharge(charge.id);
      showToast('Charge paused', 'success');
      loadData();
    } catch (error) {
      showToast('Failed to pause charge', 'error');
    }
  };

  const handleResume = async (charge: RecurringCharge) => {
    try {
      await recurringApi.resumeCharge(charge.id);
      showToast('Charge resumed', 'success');
      loadData();
    } catch (error) {
      showToast('Failed to resume charge', 'error');
    }
  };

  const handleApplyNow = async (charge: RecurringCharge) => {
    try {
      await recurringApi.applyCharge(charge.id);
      showToast('Charge applied', 'success');
      loadData();
    } catch (error) {
      showToast('Failed to apply charge', 'error');
    }
  };

  const handleDelete = async (charge: RecurringCharge) => {
    if (!confirm('Delete this recurring charge? This will not affect past charges.')) return;
    
    try {
      await recurringApi.deleteCharge(charge.id);
      showToast('Charge deleted', 'success');
      loadData();
    } catch (error) {
      showToast('Failed to delete', 'error');
    }
  };

  const filteredCharges = charges.filter(charge => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        charge.name.toLowerCase().includes(query) ||
        charge.tenant_name.toLowerCase().includes(query) ||
        charge.property_name.toLowerCase().includes(query)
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

  const totalActive = charges.filter(c => c.status === 'active').reduce((sum, c) => sum + c.amount, 0);
  const totalMonthly = charges
    .filter(c => c.status === 'active')
    .reduce((sum, c) => {
      const freq = frequencyConfig[c.frequency];
      return sum + (c.amount * (30 / freq.days));
    }, 0);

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
          <p className="text-gray-500 mt-1">Manage automated tenant charges</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
        >
          <Plus size={18} />
          Add Recurring Charge
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Active Charges</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {charges.filter(c => c.status === 'active').length}
              </p>
            </div>
            <div className="p-3 bg-emerald-100 rounded-xl">
              <Repeat className="text-emerald-600" size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Monthly Revenue</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {formatCurrency(totalMonthly)}
              </p>
            </div>
            <div className="p-3 bg-violet-100 rounded-xl">
              <DollarSign className="text-violet-600" size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Due This Week</p>
              <p className="text-2xl font-bold text-blue-600 mt-1">
                {upcomingCharges.length}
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
              <p className="text-sm text-gray-500">Paused</p>
              <p className="text-2xl font-bold text-amber-600 mt-1">
                {charges.filter(c => c.status === 'paused').length}
              </p>
            </div>
            <div className="p-3 bg-amber-100 rounded-xl">
              <Pause className="text-amber-600" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-4 border-b">
        <button
          onClick={() => setActiveTab('all')}
          className={`px-4 py-2 font-medium border-b-2 -mb-px transition ${
            activeTab === 'all'
              ? 'border-violet-600 text-violet-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          All Charges
        </button>
        <button
          onClick={() => setActiveTab('upcoming')}
          className={`px-4 py-2 font-medium border-b-2 -mb-px transition flex items-center gap-2 ${
            activeTab === 'upcoming'
              ? 'border-violet-600 text-violet-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          Upcoming (7 days)
          {upcomingCharges.length > 0 && (
            <Badge className="bg-violet-600 text-white">{upcomingCharges.length}</Badge>
          )}
        </button>
      </div>

      {/* Filters */}
      {activeTab === 'all' && (
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Search charges..."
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
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              <option value="all">All Types</option>
              {Object.entries(chargeTypeConfig).map(([key, config]) => (
                <option key={key} value={key}>{config.label}</option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Content */}
      {activeTab === 'all' ? (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          {filteredCharges.length === 0 ? (
            <div className="text-center py-12">
              <Repeat className="mx-auto text-gray-300 mb-4" size={48} />
              <h3 className="font-semibold text-gray-900">No Recurring Charges</h3>
              <p className="text-gray-500 mt-1">Create a recurring charge to get started</p>
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Charge</th>
                  <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Tenant</th>
                  <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Property</th>
                  <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Frequency</th>
                  <th className="px-6 py-3 text-right text-sm font-medium text-gray-500">Amount</th>
                  <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Next Charge</th>
                  <th className="px-6 py-3 text-center text-sm font-medium text-gray-500">Status</th>
                  <th className="px-6 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredCharges.map(charge => {
                  const type = chargeTypeConfig[charge.charge_type];
                  const status = statusConfig[charge.status];
                  const StatusIcon = status.icon;
                  const isOverdue = isPast(parseISO(charge.next_charge_date)) && charge.status === 'active';

                  return (
                    <tr key={charge.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <span className="text-xl">{type.icon}</span>
                          <div>
                            <p className="font-medium text-gray-900">{charge.name}</p>
                            <Badge className={type.color}>{type.label}</Badge>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-gray-900">{charge.tenant_name}</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-gray-900">{charge.property_name}</p>
                        <p className="text-sm text-gray-500">Unit {charge.unit_number}</p>
                      </td>
                      <td className="px-6 py-4 text-gray-500">
                        {frequencyConfig[charge.frequency].label}
                      </td>
                      <td className="px-6 py-4 text-right font-medium text-gray-900">
                        {formatCurrency(charge.amount)}
                      </td>
                      <td className="px-6 py-4">
                        <div className={isOverdue ? 'text-red-600' : 'text-gray-500'}>
                          {format(parseISO(charge.next_charge_date), 'MMM d, yyyy')}
                          {isOverdue && (
                            <Badge className="bg-red-100 text-red-700 ml-2">Overdue</Badge>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <Badge className={status.color}>
                          <StatusIcon size={14} className="mr-1" />
                          {status.label}
                        </Badge>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 justify-end">
                          {charge.status === 'active' ? (
                            <button
                              onClick={() => handlePause(charge)}
                              className="p-2 text-amber-600 hover:bg-amber-50 rounded"
                              title="Pause"
                            >
                              <Pause size={18} />
                            </button>
                          ) : charge.status === 'paused' ? (
                            <button
                              onClick={() => handleResume(charge)}
                              className="p-2 text-emerald-600 hover:bg-emerald-50 rounded"
                              title="Resume"
                            >
                              <Play size={18} />
                            </button>
                          ) : null}
                          <button
                            onClick={() => {
                              setSelectedCharge(charge);
                              setShowDetailModal(true);
                            }}
                            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded"
                          >
                            <Edit size={18} />
                          </button>
                          <button
                            onClick={() => handleDelete(charge)}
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
      ) : (
        <div className="space-y-4">
          {upcomingCharges.length === 0 ? (
            <div className="bg-white rounded-xl shadow-sm p-12 text-center">
              <Calendar className="mx-auto text-gray-300 mb-4" size={48} />
              <h3 className="font-semibold text-gray-900">No Upcoming Charges</h3>
              <p className="text-gray-500 mt-1">No charges due in the next 7 days</p>
            </div>
          ) : (
            upcomingCharges.map(charge => {
              const type = chargeTypeConfig[charge.charge_type];
              const daysUntil = Math.ceil(
                (new Date(charge.next_charge_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
              );

              return (
                <div
                  key={charge.id}
                  className="bg-white rounded-xl shadow-sm p-6"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`p-3 rounded-xl ${type.color}`}>
                        <span className="text-2xl">{type.icon}</span>
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{charge.name}</h3>
                        <p className="text-gray-500">
                          {charge.tenant_name} • {charge.property_name} Unit {charge.unit_number}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-gray-900">
                        {formatCurrency(charge.amount)}
                      </p>
                      <p className={`text-sm ${daysUntil <= 1 ? 'text-red-600' : 'text-gray-500'}`}>
                        {daysUntil === 0 ? 'Due today' : 
                         daysUntil === 1 ? 'Due tomorrow' :
                         `Due in ${daysUntil} days`}
                      </p>
                    </div>
                    <button
                      onClick={() => handleApplyNow(charge)}
                      className="px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700"
                    >
                      Apply Now
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Create Modal */}
      {showCreateModal && (
        <CreateRecurringChargeModal
          onClose={() => setShowCreateModal(false)}
          onCreated={() => {
            setShowCreateModal(false);
            loadData();
          }}
        />
      )}

      {/* Detail Modal */}
      {showDetailModal && selectedCharge && (
        <RecurringChargeDetailModal
          charge={selectedCharge}
          onClose={() => {
            setShowDetailModal(false);
            setSelectedCharge(null);
          }}
          onUpdate={() => {
            loadData();
          }}
        />
      )}
    </div>
  );
};

// Create Recurring Charge Modal
interface CreateRecurringChargeModalProps {
  onClose: () => void;
  onCreated: () => void;
}

const CreateRecurringChargeModal: React.FC<CreateRecurringChargeModalProps> = ({
  onClose,
  onCreated
}) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    amount: '',
    frequency: 'monthly',
    charge_type: 'rent',
    tenant_id: '',
    lease_id: '',
    property_id: '',
    start_date: format(new Date(), 'yyyy-MM-dd'),
    end_date: '',
    day_of_month: 1,
    prorate_first: true,
    prorate_last: true,
    auto_apply: true
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      await recurringApi.createCharge({
        ...formData,
        amount: parseFloat(formData.amount),
        end_date: formData.end_date || undefined
      });
      showToast('Recurring charge created', 'success');
      onCreated();
    } catch (error) {
      showToast('Failed to create charge', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Add Recurring Charge" size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Charge Name
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              required
              placeholder="e.g., Monthly Rent, Parking Fee"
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
              Charge Type
            </label>
            <select
              value={formData.charge_type}
              onChange={(e) => setFormData(prev => ({ ...prev, charge_type: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              {Object.entries(chargeTypeConfig).map(([key, config]) => (
                <option key={key} value={key}>
                  {config.icon} {config.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Frequency
            </label>
            <select
              value={formData.frequency}
              onChange={(e) => setFormData(prev => ({ ...prev, frequency: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              {Object.entries(frequencyConfig).map(([key, config]) => (
                <option key={key} value={key}>{config.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Day of Month
            </label>
            <select
              value={formData.day_of_month}
              onChange={(e) => setFormData(prev => ({ ...prev, day_of_month: parseInt(e.target.value) }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              {Array.from({ length: 28 }, (_, i) => i + 1).map(day => (
                <option key={day} value={day}>{day}</option>
              ))}
              <option value={0}>Last day</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tenant / Lease
            </label>
            <select
              value={formData.tenant_id}
              onChange={(e) => setFormData(prev => ({ ...prev, tenant_id: e.target.value }))}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              <option value="">Select tenant...</option>
              <option value="1">John Doe - Sunset Apartments #101</option>
              <option value="2">Jane Smith - Downtown Plaza #205</option>
              <option value="3">Mike Wilson - Harbor View #302</option>
            </select>
          </div>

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

        <div className="flex items-center gap-6">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={formData.prorate_first}
              onChange={(e) => setFormData(prev => ({ ...prev, prorate_first: e.target.checked }))}
              className="rounded text-violet-600 focus:ring-violet-500"
            />
            <span className="text-sm text-gray-700">Prorate first charge</span>
          </label>

          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={formData.prorate_last}
              onChange={(e) => setFormData(prev => ({ ...prev, prorate_last: e.target.checked }))}
              className="rounded text-violet-600 focus:ring-violet-500"
            />
            <span className="text-sm text-gray-700">Prorate last charge</span>
          </label>

          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={formData.auto_apply}
              onChange={(e) => setFormData(prev => ({ ...prev, auto_apply: e.target.checked }))}
              className="rounded text-violet-600 focus:ring-violet-500"
            />
            <span className="text-sm text-gray-700">Auto-apply charges</span>
          </label>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description (optional)
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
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
            Create Charge
          </button>
        </div>
      </form>
    </Modal>
  );
};

// Recurring Charge Detail Modal
interface RecurringChargeDetailModalProps {
  charge: RecurringCharge;
  onClose: () => void;
  onUpdate: () => void;
}

const RecurringChargeDetailModal: React.FC<RecurringChargeDetailModalProps> = ({
  charge,
  onClose,
  onUpdate
}) => {
  const type = chargeTypeConfig[charge.charge_type];
  const status = statusConfig[charge.status];
  const frequency = frequencyConfig[charge.frequency];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Recurring Charge Details" size="lg">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center gap-4">
            <div className={`p-3 rounded-xl ${type.color}`}>
              <span className="text-3xl">{type.icon}</span>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">{charge.name}</h3>
              <div className="flex items-center gap-2 mt-1">
                <Badge className={type.color}>{type.label}</Badge>
                <Badge className={status.color}>{status.label}</Badge>
              </div>
            </div>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-gray-900">
              {formatCurrency(charge.amount)}
            </p>
            <p className="text-sm text-gray-500">{frequency.label}</p>
          </div>
        </div>

        {/* Details */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-500">Tenant</p>
            <p className="font-medium text-gray-900">{charge.tenant_name}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Property / Unit</p>
            <p className="font-medium text-gray-900">
              {charge.property_name} - Unit {charge.unit_number}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Start Date</p>
            <p className="font-medium text-gray-900">
              {format(parseISO(charge.start_date), 'MMM d, yyyy')}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500">End Date</p>
            <p className="font-medium text-gray-900">
              {charge.end_date ? format(parseISO(charge.end_date), 'MMM d, yyyy') : 'No end date'}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Next Charge</p>
            <p className="font-medium text-gray-900">
              {format(parseISO(charge.next_charge_date), 'MMM d, yyyy')}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Last Charged</p>
            <p className="font-medium text-gray-900">
              {charge.last_charged_date 
                ? format(parseISO(charge.last_charged_date), 'MMM d, yyyy')
                : 'Never'}
            </p>
          </div>
        </div>

        {/* Charge History */}
        <div>
          <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
            <History size={18} />
            Recent Charge History
          </h4>
          {charge.charge_history.length > 0 ? (
            <div className="space-y-2">
              {charge.charge_history.slice(0, 5).map(instance => (
                <div
                  key={instance.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div>
                    <p className="font-medium text-gray-900">
                      {formatCurrency(instance.amount)}
                    </p>
                    <p className="text-sm text-gray-500">
                      {format(parseISO(instance.date), 'MMM d, yyyy')}
                    </p>
                  </div>
                  <Badge className={
                    instance.status === 'paid' ? 'bg-emerald-100 text-emerald-700' :
                    instance.status === 'applied' ? 'bg-blue-100 text-blue-700' :
                    instance.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                    'bg-red-100 text-red-700'
                  }>
                    {instance.status}
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-4">No charge history yet</p>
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

export default RecurringCharges;
