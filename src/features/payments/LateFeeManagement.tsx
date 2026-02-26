// Late Fee Management Component
// src/features/payments/LateFeeManagement.tsx

import React, { useState, useEffect } from 'react';
import {
  DollarSign,
  Clock,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Edit,
  Trash2,
  Plus,
  Calendar,
  Building,
  Users,
  Loader2,
  Filter,
  Download,
  Mail,
  MoreVertical,
  TrendingUp
} from 'lucide-react';
import { format, differenceInDays, parseISO } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface LateFee {
  id: string;
  tenant_id: string;
  tenant_name: string;
  property_name: string;
  unit_number: string;
  lease_id: string;
  payment_due_date: string;
  days_late: number;
  original_amount: number;
  fee_amount: number;
  fee_type: 'flat' | 'percentage' | 'daily';
  status: 'pending' | 'applied' | 'waived' | 'paid';
  waive_reason?: string;
  applied_at?: string;
  created_at: string;
}

interface LateFeePolicy {
  id: string;
  name: string;
  grace_period_days: number;
  fee_type: 'flat' | 'percentage' | 'daily';
  flat_amount?: number;
  percentage?: number;
  daily_amount?: number;
  max_fee?: number;
  is_default: boolean;
  applies_to: 'all' | 'specific';
  property_ids?: string[];
}

const lateFeeApi = {
  getLateFees: async (filter?: string): Promise<LateFee[]> => {
    const response = await apiClient.get('/late-fees', { params: { status: filter } });
    return response.data;
  },
  applyFee: async (id: string): Promise<void> => {
    await apiClient.post(`/late-fees/${id}/apply`);
  },
  waiveFee: async (id: string, reason: string): Promise<void> => {
    await apiClient.post(`/late-fees/${id}/waive`, { reason });
  },
  bulkApply: async (ids: string[]): Promise<void> => {
    await apiClient.post('/late-fees/bulk-apply', { ids });
  },
  getPolicies: async (): Promise<LateFeePolicy[]> => {
    const response = await apiClient.get('/late-fee-policies');
    return response.data;
  },
  createPolicy: async (policy: Partial<LateFeePolicy>): Promise<LateFeePolicy> => {
    const response = await apiClient.post('/late-fee-policies', policy);
    return response.data;
  },
  updatePolicy: async (id: string, policy: Partial<LateFeePolicy>): Promise<LateFeePolicy> => {
    const response = await apiClient.patch(`/late-fee-policies/${id}`, policy);
    return response.data;
  },
  deletePolicy: async (id: string): Promise<void> => {
    await apiClient.delete(`/late-fee-policies/${id}`);
  },
  sendReminder: async (id: string): Promise<void> => {
    await apiClient.post(`/late-fees/${id}/remind`);
  }
};

const statusConfig = {
  pending: { label: 'Pending', color: 'bg-amber-100 text-amber-700', icon: Clock },
  applied: { label: 'Applied', color: 'bg-blue-100 text-blue-700', icon: CheckCircle },
  waived: { label: 'Waived', color: 'bg-gray-100 text-gray-700', icon: XCircle },
  paid: { label: 'Paid', color: 'bg-emerald-100 text-emerald-700', icon: DollarSign }
};

export const LateFeeManagement: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [lateFees, setLateFees] = useState<LateFee[]>([]);
  const [policies, setPolicies] = useState<LateFeePolicy[]>([]);
  const [filter, setFilter] = useState<string>('pending');
  const [selectedFees, setSelectedFees] = useState<Set<string>>(new Set());
  const [showWaiveModal, setShowWaiveModal] = useState<LateFee | null>(null);
  const [showPolicyModal, setShowPolicyModal] = useState(false);
  const [editingPolicy, setEditingPolicy] = useState<LateFeePolicy | null>(null);
  const [activeTab, setActiveTab] = useState<'fees' | 'policies'>('fees');

  useEffect(() => {
    loadData();
  }, [filter]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [feesData, policiesData] = await Promise.all([
        lateFeeApi.getLateFees(filter === 'all' ? undefined : filter),
        lateFeeApi.getPolicies()
      ]);
      setLateFees(feesData);
      setPolicies(policiesData);
    } catch (error) {
      showToast('Failed to load data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleApplyFee = async (fee: LateFee) => {
    try {
      await lateFeeApi.applyFee(fee.id);
      showToast('Late fee applied to tenant account', 'success');
      loadData();
    } catch (error) {
      showToast('Failed to apply fee', 'error');
    }
  };

  const handleWaiveFee = async (fee: LateFee, reason: string) => {
    try {
      await lateFeeApi.waiveFee(fee.id, reason);
      showToast('Late fee waived', 'success');
      setShowWaiveModal(null);
      loadData();
    } catch (error) {
      showToast('Failed to waive fee', 'error');
    }
  };

  const handleBulkApply = async () => {
    if (selectedFees.size === 0) return;
    
    try {
      await lateFeeApi.bulkApply(Array.from(selectedFees));
      showToast(`${selectedFees.size} late fees applied`, 'success');
      setSelectedFees(new Set());
      loadData();
    } catch (error) {
      showToast('Failed to apply fees', 'error');
    }
  };

  const handleSendReminder = async (fee: LateFee) => {
    try {
      await lateFeeApi.sendReminder(fee.id);
      showToast('Payment reminder sent', 'success');
    } catch (error) {
      showToast('Failed to send reminder', 'error');
    }
  };

  const toggleSelectFee = (id: string) => {
    setSelectedFees(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const selectAllPending = () => {
    const pendingIds = lateFees.filter(f => f.status === 'pending').map(f => f.id);
    if (selectedFees.size === pendingIds.length) {
      setSelectedFees(new Set());
    } else {
      setSelectedFees(new Set(pendingIds));
    }
  };

  const stats = {
    totalPending: lateFees.filter(f => f.status === 'pending').reduce((sum, f) => sum + f.fee_amount, 0),
    totalApplied: lateFees.filter(f => f.status === 'applied').reduce((sum, f) => sum + f.fee_amount, 0),
    totalWaived: lateFees.filter(f => f.status === 'waived').reduce((sum, f) => sum + f.fee_amount, 0),
    count: lateFees.filter(f => f.status === 'pending').length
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
          <h1 className="text-2xl font-bold text-gray-900">Late Fee Management</h1>
          <p className="text-gray-500 mt-1">Manage late payment fees and policies</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-2xl font-bold text-amber-600">{stats.count}</p>
          <p className="text-sm text-gray-500">Pending Fees</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-2xl font-bold text-amber-600">${stats.totalPending.toLocaleString()}</p>
          <p className="text-sm text-gray-500">Pending Amount</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-2xl font-bold text-emerald-600">${stats.totalApplied.toLocaleString()}</p>
          <p className="text-sm text-gray-500">Applied (MTD)</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-2xl font-bold text-gray-600">${stats.totalWaived.toLocaleString()}</p>
          <p className="text-sm text-gray-500">Waived (MTD)</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b">
        <button
          onClick={() => setActiveTab('fees')}
          className={`px-4 py-2 font-medium border-b-2 -mb-px transition ${
            activeTab === 'fees'
              ? 'border-violet-600 text-violet-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <DollarSign size={16} className="inline mr-1" />
          Late Fees
        </button>
        <button
          onClick={() => setActiveTab('policies')}
          className={`px-4 py-2 font-medium border-b-2 -mb-px transition ${
            activeTab === 'policies'
              ? 'border-violet-600 text-violet-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <TrendingUp size={16} className="inline mr-1" />
          Fee Policies
        </button>
      </div>

      {activeTab === 'fees' && (
        <>
          {/* Filters & Actions */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {['all', 'pending', 'applied', 'waived', 'paid'].map(status => (
                <button
                  key={status}
                  onClick={() => setFilter(status)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                    filter === status
                      ? 'bg-violet-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </button>
              ))}
            </div>
            {selectedFees.size > 0 && (
              <button
                onClick={handleBulkApply}
                className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700"
              >
                Apply {selectedFees.size} Selected
              </button>
            )}
          </div>

          {/* Fees Table */}
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            {lateFees.length === 0 ? (
              <div className="text-center py-12">
                <DollarSign className="mx-auto text-gray-300 mb-4" size={48} />
                <h3 className="font-semibold text-gray-900">No Late Fees</h3>
                <p className="text-gray-500 mt-1">No late fees match your filter criteria</p>
              </div>
            ) : (
              <>
                {/* Select All */}
                {filter === 'pending' && lateFees.some(f => f.status === 'pending') && (
                  <div className="px-6 py-3 bg-gray-50 border-b flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={selectedFees.size === lateFees.filter(f => f.status === 'pending').length}
                      onChange={selectAllPending}
                      className="rounded border-gray-300 text-violet-600 focus:ring-violet-500"
                    />
                    <span className="text-sm text-gray-600">Select all pending</span>
                  </div>
                )}

                <table className="w-full">
                  <thead className="bg-gray-50 border-b">
                    <tr>
                      <th className="w-12 px-6 py-3"></th>
                      <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Tenant</th>
                      <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Property</th>
                      <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Due Date</th>
                      <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Days Late</th>
                      <th className="px-6 py-3 text-right text-sm font-medium text-gray-500">Original</th>
                      <th className="px-6 py-3 text-right text-sm font-medium text-gray-500">Fee</th>
                      <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Status</th>
                      <th className="px-6 py-3"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {lateFees.map(fee => {
                      const config = statusConfig[fee.status];
                      const Icon = config.icon;

                      return (
                        <tr key={fee.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4">
                            {fee.status === 'pending' && (
                              <input
                                type="checkbox"
                                checked={selectedFees.has(fee.id)}
                                onChange={() => toggleSelectFee(fee.id)}
                                className="rounded border-gray-300 text-violet-600 focus:ring-violet-500"
                              />
                            )}
                          </td>
                          <td className="px-6 py-4">
                            <p className="font-medium text-gray-900">{fee.tenant_name}</p>
                          </td>
                          <td className="px-6 py-4">
                            <p className="text-gray-700">{fee.property_name}</p>
                            <p className="text-sm text-gray-500">Unit {fee.unit_number}</p>
                          </td>
                          <td className="px-6 py-4 text-gray-500">
                            {format(parseISO(fee.payment_due_date), 'MMM d, yyyy')}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`font-medium ${fee.days_late > 30 ? 'text-red-600' : 'text-amber-600'}`}>
                              {fee.days_late} days
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right text-gray-700">
                            ${fee.original_amount.toLocaleString()}
                          </td>
                          <td className="px-6 py-4 text-right font-medium text-gray-900">
                            ${fee.fee_amount.toLocaleString()}
                          </td>
                          <td className="px-6 py-4">
                            <Badge className={config.color}>
                              <Icon size={14} className="mr-1" />
                              {config.label}
                            </Badge>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2 justify-end">
                              {fee.status === 'pending' && (
                                <>
                                  <button
                                    onClick={() => handleApplyFee(fee)}
                                    className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg"
                                    title="Apply Fee"
                                  >
                                    <CheckCircle size={18} />
                                  </button>
                                  <button
                                    onClick={() => setShowWaiveModal(fee)}
                                    className="p-2 text-gray-400 hover:bg-gray-100 rounded-lg"
                                    title="Waive Fee"
                                  >
                                    <XCircle size={18} />
                                  </button>
                                  <button
                                    onClick={() => handleSendReminder(fee)}
                                    className="p-2 text-violet-600 hover:bg-violet-50 rounded-lg"
                                    title="Send Reminder"
                                  >
                                    <Mail size={18} />
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </>
            )}
          </div>
        </>
      )}

      {activeTab === 'policies' && (
        <>
          {/* Policy Header */}
          <div className="flex items-center justify-between">
            <p className="text-gray-500">Configure how late fees are calculated</p>
            <button
              onClick={() => {
                setEditingPolicy(null);
                setShowPolicyModal(true);
              }}
              className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
            >
              <Plus size={18} />
              Add Policy
            </button>
          </div>

          {/* Policies List */}
          <div className="space-y-4">
            {policies.map(policy => (
              <div key={policy.id} className="bg-white rounded-xl shadow-sm p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-3">
                      <h3 className="font-semibold text-gray-900">{policy.name}</h3>
                      {policy.is_default && (
                        <Badge className="bg-violet-100 text-violet-700">Default</Badge>
                      )}
                    </div>
                    <p className="text-sm text-gray-500 mt-1">
                      {policy.applies_to === 'all' ? 'Applies to all properties' : 
                        `Applies to ${policy.property_ids?.length || 0} properties`}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setEditingPolicy(policy);
                        setShowPolicyModal(true);
                      }}
                      className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
                    >
                      <Edit size={18} />
                    </button>
                    {!policy.is_default && (
                      <button
                        onClick={async () => {
                          if (confirm('Delete this policy?')) {
                            await lateFeeApi.deletePolicy(policy.id);
                            loadData();
                          }
                        }}
                        className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                      >
                        <Trash2 size={18} />
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-6 mt-4 pt-4 border-t">
                  <div>
                    <p className="text-sm text-gray-500">Grace Period</p>
                    <p className="font-medium text-gray-900">{policy.grace_period_days} days</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Fee Type</p>
                    <p className="font-medium text-gray-900 capitalize">{policy.fee_type}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Fee Amount</p>
                    <p className="font-medium text-gray-900">
                      {policy.fee_type === 'flat' && `$${policy.flat_amount}`}
                      {policy.fee_type === 'percentage' && `${policy.percentage}%`}
                      {policy.fee_type === 'daily' && `$${policy.daily_amount}/day`}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Max Fee</p>
                    <p className="font-medium text-gray-900">
                      {policy.max_fee ? `$${policy.max_fee}` : 'No limit'}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Waive Modal */}
      {showWaiveModal && (
        <WaiveFeeModal
          fee={showWaiveModal}
          onClose={() => setShowWaiveModal(null)}
          onWaive={(reason) => handleWaiveFee(showWaiveModal, reason)}
        />
      )}

      {/* Policy Modal */}
      {showPolicyModal && (
        <PolicyModal
          policy={editingPolicy}
          onClose={() => {
            setShowPolicyModal(false);
            setEditingPolicy(null);
          }}
          onSave={() => {
            setShowPolicyModal(false);
            setEditingPolicy(null);
            loadData();
          }}
        />
      )}
    </div>
  );
};

// Waive Fee Modal
interface WaiveFeeModalProps {
  fee: LateFee;
  onClose: () => void;
  onWaive: (reason: string) => void;
}

const WaiveFeeModal: React.FC<WaiveFeeModalProps> = ({ fee, onClose, onWaive }) => {
  const [reason, setReason] = useState('');

  return (
    <Modal isOpen={true} onClose={onClose} title="Waive Late Fee" size="md">
      <div className="space-y-4">
        <div className="p-4 bg-amber-50 rounded-lg">
          <p className="text-sm text-amber-800">
            You are about to waive a <strong>${fee.fee_amount}</strong> late fee for{' '}
            <strong>{fee.tenant_name}</strong>.
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Reason for Waiving
          </label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={3}
            placeholder="Enter reason..."
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            Cancel
          </button>
          <button
            onClick={() => onWaive(reason)}
            disabled={!reason.trim()}
            className="px-4 py-2 bg-amber-600 text-white font-medium rounded-lg hover:bg-amber-700 disabled:opacity-50"
          >
            Waive Fee
          </button>
        </div>
      </div>
    </Modal>
  );
};

// Policy Modal
interface PolicyModalProps {
  policy: LateFeePolicy | null;
  onClose: () => void;
  onSave: () => void;
}

const PolicyModal: React.FC<PolicyModalProps> = ({ policy, onClose, onSave }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: policy?.name || '',
    grace_period_days: policy?.grace_period_days || 5,
    fee_type: policy?.fee_type || 'flat',
    flat_amount: policy?.flat_amount || 50,
    percentage: policy?.percentage || 5,
    daily_amount: policy?.daily_amount || 5,
    max_fee: policy?.max_fee || '',
    is_default: policy?.is_default || false
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      if (policy) {
        await lateFeeApi.updatePolicy(policy.id, formData);
        showToast('Policy updated', 'success');
      } else {
        await lateFeeApi.createPolicy(formData);
        showToast('Policy created', 'success');
      }
      onSave();
    } catch (error) {
      showToast('Failed to save policy', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title={policy ? 'Edit Policy' : 'Create Policy'} size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Policy Name
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Grace Period (days)
          </label>
          <input
            type="number"
            value={formData.grace_period_days}
            onChange={(e) => setFormData(prev => ({ ...prev, grace_period_days: parseInt(e.target.value) }))}
            min={0}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Fee Type
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'flat', label: 'Flat Amount' },
              { id: 'percentage', label: 'Percentage' },
              { id: 'daily', label: 'Daily' }
            ].map(type => (
              <button
                key={type.id}
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, fee_type: type.id as any }))}
                className={`p-3 rounded-lg border-2 text-sm font-medium transition ${
                  formData.fee_type === type.id
                    ? 'border-violet-500 bg-violet-50 text-violet-700'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                {type.label}
              </button>
            ))}
          </div>
        </div>

        {formData.fee_type === 'flat' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Flat Fee Amount ($)
            </label>
            <input
              type="number"
              value={formData.flat_amount}
              onChange={(e) => setFormData(prev => ({ ...prev, flat_amount: parseFloat(e.target.value) }))}
              min={0}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
        )}

        {formData.fee_type === 'percentage' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Percentage of Rent (%)
            </label>
            <input
              type="number"
              value={formData.percentage}
              onChange={(e) => setFormData(prev => ({ ...prev, percentage: parseFloat(e.target.value) }))}
              min={0}
              max={100}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
        )}

        {formData.fee_type === 'daily' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Daily Fee Amount ($)
            </label>
            <input
              type="number"
              value={formData.daily_amount}
              onChange={(e) => setFormData(prev => ({ ...prev, daily_amount: parseFloat(e.target.value) }))}
              min={0}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Maximum Fee (optional)
          </label>
          <input
            type="number"
            value={formData.max_fee}
            onChange={(e) => setFormData(prev => ({ ...prev, max_fee: e.target.value }))}
            placeholder="No limit"
            min={0}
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
            {policy ? 'Save Changes' : 'Create Policy'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default LateFeeManagement;
