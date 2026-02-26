// Property Insurance Tracker Component
// src/features/insurance/PropertyInsuranceTracker.tsx

import React, { useState, useEffect, useMemo } from 'react';
import {
  Shield,
  Building,
  Calendar,
  DollarSign,
  FileText,
  Search,
  Plus,
  Edit,
  Trash2,
  Download,
  Upload,
  AlertTriangle,
  CheckCircle,
  Clock,
  Eye,
  Bell,
  Loader2,
  ChevronRight,
  ChevronDown,
  ExternalLink,
  Phone,
  Mail,
  User,
  RefreshCw,
  Filter
} from 'lucide-react';
import { format, parseISO, differenceInDays, addDays } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface InsurancePolicy {
  id: string;
  property_id: string;
  property_name: string;
  property_address: string;
  type: 'property' | 'liability' | 'flood' | 'earthquake' | 'umbrella' | 'rent_loss' | 'workers_comp';
  policy_number: string;
  carrier: string;
  carrier_phone?: string;
  carrier_email?: string;
  agent_name?: string;
  agent_phone?: string;
  agent_email?: string;
  coverage_amount: number;
  deductible: number;
  premium: number;
  premium_frequency: 'monthly' | 'quarterly' | 'semi_annual' | 'annual';
  effective_date: string;
  expiration_date: string;
  status: 'active' | 'expiring_soon' | 'expired' | 'pending' | 'cancelled';
  auto_renew: boolean;
  last_claim_date?: string;
  claims_count: number;
  document_url?: string;
  notes?: string;
  coverage_details: CoverageDetail[];
  additional_insureds: string[];
  created_at: string;
  updated_at: string;
}

interface CoverageDetail {
  type: string;
  limit: number;
  deductible?: number;
  included: boolean;
}

interface InsuranceSummary {
  total_policies: number;
  active_policies: number;
  expiring_soon: number;
  expired: number;
  total_coverage: number;
  total_annual_premium: number;
  average_deductible: number;
  total_claims_ytd: number;
}

interface Claim {
  id: string;
  policy_id: string;
  claim_number: string;
  incident_date: string;
  filed_date: string;
  type: string;
  description: string;
  amount_claimed: number;
  amount_paid?: number;
  status: 'open' | 'under_review' | 'approved' | 'denied' | 'closed';
  adjuster_name?: string;
  adjuster_phone?: string;
}

const insuranceApi = {
  getPolicies: async (propertyId?: string): Promise<InsurancePolicy[]> => {
    const response = await apiClient.get('/insurance/policies', {
      params: { property_id: propertyId }
    });
    return response.data;
  },
  getPolicy: async (id: string): Promise<InsurancePolicy> => {
    const response = await apiClient.get(`/insurance/policies/${id}`);
    return response.data;
  },
  createPolicy: async (data: Partial<InsurancePolicy>): Promise<InsurancePolicy> => {
    const response = await apiClient.post('/insurance/policies', data);
    return response.data;
  },
  updatePolicy: async (id: string, data: Partial<InsurancePolicy>): Promise<InsurancePolicy> => {
    const response = await apiClient.patch(`/insurance/policies/${id}`, data);
    return response.data;
  },
  deletePolicy: async (id: string): Promise<void> => {
    await apiClient.delete(`/insurance/policies/${id}`);
  },
  getSummary: async (): Promise<InsuranceSummary> => {
    const response = await apiClient.get('/insurance/summary');
    return response.data;
  },
  getClaims: async (policyId?: string): Promise<Claim[]> => {
    const response = await apiClient.get('/insurance/claims', {
      params: { policy_id: policyId }
    });
    return response.data;
  },
  fileClaim: async (policyId: string, data: Partial<Claim>): Promise<Claim> => {
    const response = await apiClient.post(`/insurance/policies/${policyId}/claims`, data);
    return response.data;
  },
  sendRenewalReminder: async (id: string): Promise<void> => {
    await apiClient.post(`/insurance/policies/${id}/reminder`);
  },
  exportPolicies: async (): Promise<Blob> => {
    const response = await apiClient.get('/insurance/export', {
      responseType: 'blob'
    });
    return response.data;
  }
};

const policyTypeConfig = {
  property: { label: 'Property', color: 'bg-blue-100 text-blue-700', description: 'Building & contents coverage' },
  liability: { label: 'Liability', color: 'bg-violet-100 text-violet-700', description: 'General liability coverage' },
  flood: { label: 'Flood', color: 'bg-cyan-100 text-cyan-700', description: 'Flood damage coverage' },
  earthquake: { label: 'Earthquake', color: 'bg-amber-100 text-amber-700', description: 'Earthquake damage coverage' },
  umbrella: { label: 'Umbrella', color: 'bg-emerald-100 text-emerald-700', description: 'Excess liability coverage' },
  rent_loss: { label: 'Rent Loss', color: 'bg-pink-100 text-pink-700', description: 'Loss of rental income' },
  workers_comp: { label: 'Workers Comp', color: 'bg-red-100 text-red-700', description: 'Employee injury coverage' }
};

const statusConfig = {
  active: { label: 'Active', color: 'bg-emerald-100 text-emerald-700' },
  expiring_soon: { label: 'Expiring Soon', color: 'bg-amber-100 text-amber-700' },
  expired: { label: 'Expired', color: 'bg-red-100 text-red-700' },
  pending: { label: 'Pending', color: 'bg-blue-100 text-blue-700' },
  cancelled: { label: 'Cancelled', color: 'bg-gray-100 text-gray-500' }
};

export const PropertyInsuranceTracker: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [policies, setPolicies] = useState<InsurancePolicy[]>([]);
  const [summary, setSummary] = useState<InsuranceSummary | null>(null);
  const [propertyFilter, setPropertyFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPolicy, setSelectedPolicy] = useState<InsurancePolicy | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [expandedProperties, setExpandedProperties] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadData();
  }, [propertyFilter, typeFilter, statusFilter]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [policiesData, summaryData] = await Promise.all([
        insuranceApi.getPolicies(propertyFilter !== 'all' ? propertyFilter : undefined),
        insuranceApi.getSummary()
      ]);
      
      // Apply filters
      let filtered = policiesData;
      if (typeFilter !== 'all') {
        filtered = filtered.filter(p => p.type === typeFilter);
      }
      if (statusFilter !== 'all') {
        filtered = filtered.filter(p => p.status === statusFilter);
      }
      
      setPolicies(filtered);
      setSummary(summaryData);
    } catch (error) {
      showToast('Failed to load insurance data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (policy: InsurancePolicy) => {
    if (!confirm(`Delete policy ${policy.policy_number}?`)) return;
    
    try {
      await insuranceApi.deletePolicy(policy.id);
      showToast('Policy deleted', 'success');
      loadData();
    } catch (error) {
      showToast('Failed to delete policy', 'error');
    }
  };

  const handleSendReminder = async (policy: InsurancePolicy) => {
    try {
      await insuranceApi.sendRenewalReminder(policy.id);
      showToast('Renewal reminder sent', 'success');
    } catch (error) {
      showToast('Failed to send reminder', 'error');
    }
  };

  const handleExport = async () => {
    try {
      const blob = await insuranceApi.exportPolicies();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'insurance-policies.xlsx';
      a.click();
      URL.revokeObjectURL(url);
      showToast('Export complete', 'success');
    } catch (error) {
      showToast('Failed to export', 'error');
    }
  };

  const toggleProperty = (propertyId: string) => {
    setExpandedProperties(prev => {
      const next = new Set(prev);
      if (next.has(propertyId)) {
        next.delete(propertyId);
      } else {
        next.add(propertyId);
      }
      return next;
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const filteredPolicies = useMemo(() => {
    let filtered = policies;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(p =>
        p.policy_number.toLowerCase().includes(query) ||
        p.carrier.toLowerCase().includes(query) ||
        p.property_name.toLowerCase().includes(query)
      );
    }
    return filtered;
  }, [policies, searchQuery]);

  const groupedByProperty = useMemo(() => {
    return filteredPolicies.reduce((acc, policy) => {
      if (!acc[policy.property_id]) {
        acc[policy.property_id] = {
          property_id: policy.property_id,
          property_name: policy.property_name,
          property_address: policy.property_address,
          policies: [],
          total_coverage: 0,
          total_premium: 0
        };
      }
      acc[policy.property_id].policies.push(policy);
      acc[policy.property_id].total_coverage += policy.coverage_amount;
      acc[policy.property_id].total_premium += policy.premium * (policy.premium_frequency === 'annual' ? 1 : 12);
      return acc;
    }, {} as Record<string, any>);
  }, [filteredPolicies]);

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
          <h1 className="text-2xl font-bold text-gray-900">Insurance Tracker</h1>
          <p className="text-gray-500 mt-1">Manage property insurance policies and claims</p>
        </div>
        <div className="flex items-center gap-3">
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
            Add Policy
          </button>
        </div>
      </div>

      {/* Alert Banners */}
      {summary && summary.expiring_soon > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertTriangle className="text-amber-500" size={24} />
            <div>
              <p className="font-medium text-amber-800">
                {summary.expiring_soon} Policy{summary.expiring_soon > 1 ? 'ies' : ''} Expiring Soon
              </p>
              <p className="text-sm text-amber-600">
                Review and renew before coverage lapses
              </p>
            </div>
          </div>
          <button 
            onClick={() => setStatusFilter('expiring_soon')}
            className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700"
          >
            View Expiring
          </button>
        </div>
      )}

      {summary && summary.expired > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertTriangle className="text-red-500" size={24} />
            <div>
              <p className="font-medium text-red-800">
                {summary.expired} Expired Policy{summary.expired > 1 ? 'ies' : ''}
              </p>
              <p className="text-sm text-red-600">
                Immediate action required to restore coverage
              </p>
            </div>
          </div>
          <button 
            onClick={() => setStatusFilter('expired')}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
          >
            View Expired
          </button>
        </div>
      )}

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-5 gap-4">
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Policies</p>
                <p className="text-2xl font-bold text-gray-900">{summary.total_policies}</p>
                <p className="text-xs text-gray-400">{summary.active_policies} active</p>
              </div>
              <div className="p-3 bg-violet-100 rounded-xl">
                <Shield className="text-violet-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Coverage</p>
                <p className="text-2xl font-bold text-emerald-600">{formatCurrency(summary.total_coverage)}</p>
              </div>
              <div className="p-3 bg-emerald-100 rounded-xl">
                <DollarSign className="text-emerald-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Annual Premium</p>
                <p className="text-2xl font-bold text-blue-600">{formatCurrency(summary.total_annual_premium)}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-xl">
                <Calendar className="text-blue-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Avg Deductible</p>
                <p className="text-2xl font-bold text-amber-600">{formatCurrency(summary.average_deductible)}</p>
              </div>
              <div className="p-3 bg-amber-100 rounded-xl">
                <FileText className="text-amber-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Claims YTD</p>
                <p className="text-2xl font-bold text-red-600">{summary.total_claims_ytd}</p>
              </div>
              <div className="p-3 bg-red-100 rounded-xl">
                <AlertTriangle className="text-red-600" size={20} />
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
              placeholder="Search policies..."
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
            {Object.entries(policyTypeConfig).map(([key, config]) => (
              <option key={key} value={key}>{config.label}</option>
            ))}
          </select>

          <div className="flex items-center gap-2">
            {['all', 'active', 'expiring_soon', 'expired'].map(status => (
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

      {/* Policies by Property */}
      <div className="space-y-4">
        {Object.values(groupedByProperty).map((group: any) => {
          const isExpanded = expandedProperties.has(group.property_id);
          const expiringCount = group.policies.filter((p: InsurancePolicy) => 
            ['expiring_soon', 'expired'].includes(p.status)
          ).length;

          return (
            <div key={group.property_id} className="bg-white rounded-xl shadow-sm overflow-hidden">
              <button
                onClick={() => toggleProperty(group.property_id)}
                className="w-full p-4 flex items-center justify-between hover:bg-gray-50"
              >
                <div className="flex items-center gap-4">
                  <Building className="text-violet-600" size={24} />
                  <div className="text-left">
                    <h3 className="font-semibold text-gray-900">{group.property_name}</h3>
                    <p className="text-sm text-gray-500">{group.property_address}</p>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <p className="text-sm text-gray-500">Total Coverage</p>
                    <p className="font-semibold text-emerald-600">{formatCurrency(group.total_coverage)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">Annual Premium</p>
                    <p className="font-semibold text-gray-900">{formatCurrency(group.total_premium)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className="bg-gray-100 text-gray-700">
                      {group.policies.length} policies
                    </Badge>
                    {expiringCount > 0 && (
                      <Badge className="bg-amber-100 text-amber-700">
                        {expiringCount} attention needed
                      </Badge>
                    )}
                  </div>
                  {isExpanded ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                </div>
              </button>

              {isExpanded && (
                <div className="border-t">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Type</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Policy / Carrier</th>
                        <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Coverage</th>
                        <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Deductible</th>
                        <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Premium</th>
                        <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Expires</th>
                        <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Status</th>
                        <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {group.policies.map((policy: InsurancePolicy) => {
                        const typeConfig = policyTypeConfig[policy.type];
                        const status = statusConfig[policy.status];
                        const daysUntilExpiry = differenceInDays(parseISO(policy.expiration_date), new Date());

                        return (
                          <tr key={policy.id} className="hover:bg-gray-50">
                            <td className="px-4 py-4">
                              <Badge className={typeConfig.color}>{typeConfig.label}</Badge>
                            </td>
                            <td className="px-4 py-4">
                              <div>
                                <p className="font-medium text-gray-900">{policy.policy_number}</p>
                                <p className="text-sm text-gray-500">{policy.carrier}</p>
                              </div>
                            </td>
                            <td className="px-4 py-4 text-right font-medium text-emerald-600">
                              {formatCurrency(policy.coverage_amount)}
                            </td>
                            <td className="px-4 py-4 text-right text-gray-600">
                              {formatCurrency(policy.deductible)}
                            </td>
                            <td className="px-4 py-4 text-right">
                              <p className="font-medium text-gray-900">{formatCurrency(policy.premium)}</p>
                              <p className="text-xs text-gray-500 capitalize">{policy.premium_frequency}</p>
                            </td>
                            <td className="px-4 py-4 text-center">
                              <p className="font-medium text-gray-900">
                                {format(parseISO(policy.expiration_date), 'MMM d, yyyy')}
                              </p>
                              {policy.status !== 'expired' && policy.status !== 'cancelled' && (
                                <p className={`text-xs ${
                                  daysUntilExpiry <= 30 ? 'text-amber-500' :
                                  daysUntilExpiry <= 0 ? 'text-red-500' :
                                  'text-gray-500'
                                }`}>
                                  {daysUntilExpiry > 0 ? `${daysUntilExpiry} days` : 'Expired'}
                                </p>
                              )}
                            </td>
                            <td className="px-4 py-4 text-center">
                              <Badge className={status.color}>{status.label}</Badge>
                            </td>
                            <td className="px-4 py-4">
                              <div className="flex items-center justify-end gap-1">
                                {['expiring_soon', 'expired'].includes(policy.status) && (
                                  <button
                                    onClick={() => handleSendReminder(policy)}
                                    className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg"
                                    title="Send Reminder"
                                  >
                                    <Bell size={16} />
                                  </button>
                                )}
                                <button
                                  onClick={() => setSelectedPolicy(policy)}
                                  className="p-2 text-gray-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg"
                                  title="View"
                                >
                                  <Eye size={16} />
                                </button>
                                <button
                                  onClick={() => handleDelete(policy)}
                                  className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                                  title="Delete"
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
                </div>
              )}
            </div>
          );
        })}

        {Object.keys(groupedByProperty).length === 0 && (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center">
            <Shield className="mx-auto text-gray-300 mb-4" size={48} />
            <h3 className="font-semibold text-gray-900">No Policies Found</h3>
            <p className="text-gray-500 mt-1">Add your first insurance policy to get started</p>
          </div>
        )}
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <CreatePolicyModal
          onClose={() => setShowCreateModal(false)}
          onCreated={() => {
            setShowCreateModal(false);
            loadData();
          }}
        />
      )}

      {/* Detail Modal */}
      {selectedPolicy && (
        <PolicyDetailModal
          policy={selectedPolicy}
          onClose={() => setSelectedPolicy(null)}
          onUpdated={loadData}
        />
      )}
    </div>
  );
};

// Create Policy Modal
interface CreatePolicyModalProps {
  onClose: () => void;
  onCreated: () => void;
}

const CreatePolicyModal: React.FC<CreatePolicyModalProps> = ({ onClose, onCreated }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    property_id: '',
    type: 'property' as const,
    policy_number: '',
    carrier: '',
    carrier_phone: '',
    agent_name: '',
    agent_phone: '',
    agent_email: '',
    coverage_amount: '',
    deductible: '',
    premium: '',
    premium_frequency: 'annual' as const,
    effective_date: '',
    expiration_date: '',
    auto_renew: false,
    notes: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      await insuranceApi.createPolicy({
        ...formData,
        coverage_amount: parseFloat(formData.coverage_amount),
        deductible: parseFloat(formData.deductible),
        premium: parseFloat(formData.premium)
      });
      showToast('Policy created', 'success');
      onCreated();
    } catch (error) {
      showToast('Failed to create policy', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Add Insurance Policy" size="lg">
      <form onSubmit={handleSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto">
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
              Policy Type *
            </label>
            <select
              value={formData.type}
              onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value as any }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              {Object.entries(policyTypeConfig).map(([key, config]) => (
                <option key={key} value={key}>{config.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Policy Number *
            </label>
            <input
              type="text"
              value={formData.policy_number}
              onChange={(e) => setFormData(prev => ({ ...prev, policy_number: e.target.value }))}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Insurance Carrier *
            </label>
            <input
              type="text"
              value={formData.carrier}
              onChange={(e) => setFormData(prev => ({ ...prev, carrier: e.target.value }))}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Agent Name
            </label>
            <input
              type="text"
              value={formData.agent_name}
              onChange={(e) => setFormData(prev => ({ ...prev, agent_name: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Agent Phone
            </label>
            <input
              type="tel"
              value={formData.agent_phone}
              onChange={(e) => setFormData(prev => ({ ...prev, agent_phone: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Agent Email
            </label>
            <input
              type="email"
              value={formData.agent_email}
              onChange={(e) => setFormData(prev => ({ ...prev, agent_email: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Coverage Amount *
            </label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="number"
                value={formData.coverage_amount}
                onChange={(e) => setFormData(prev => ({ ...prev, coverage_amount: e.target.value }))}
                required
                className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Deductible *
            </label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="number"
                value={formData.deductible}
                onChange={(e) => setFormData(prev => ({ ...prev, deductible: e.target.value }))}
                required
                className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Premium *
            </label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="number"
                value={formData.premium}
                onChange={(e) => setFormData(prev => ({ ...prev, premium: e.target.value }))}
                required
                className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Premium Frequency
            </label>
            <select
              value={formData.premium_frequency}
              onChange={(e) => setFormData(prev => ({ ...prev, premium_frequency: e.target.value as any }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              <option value="monthly">Monthly</option>
              <option value="quarterly">Quarterly</option>
              <option value="semi_annual">Semi-Annual</option>
              <option value="annual">Annual</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Effective Date *
            </label>
            <input
              type="date"
              value={formData.effective_date}
              onChange={(e) => setFormData(prev => ({ ...prev, effective_date: e.target.value }))}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Expiration Date *
            </label>
            <input
              type="date"
              value={formData.expiration_date}
              onChange={(e) => setFormData(prev => ({ ...prev, expiration_date: e.target.value }))}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
        </div>

        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={formData.auto_renew}
            onChange={(e) => setFormData(prev => ({ ...prev, auto_renew: e.target.checked }))}
            className="rounded border-gray-300 text-violet-600 focus:ring-violet-500"
          />
          <span className="text-sm text-gray-700">Auto-renew policy</span>
        </label>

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
            Add Policy
          </button>
        </div>
      </form>
    </Modal>
  );
};

// Policy Detail Modal
interface PolicyDetailModalProps {
  policy: InsurancePolicy;
  onClose: () => void;
  onUpdated: () => void;
}

const PolicyDetailModal: React.FC<PolicyDetailModalProps> = ({ policy, onClose, onUpdated }) => {
  const typeConfig = policyTypeConfig[policy.type];
  const status = statusConfig[policy.status];
  const daysUntilExpiry = differenceInDays(parseISO(policy.expiration_date), new Date());

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(amount);
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Policy Details" size="lg">
      <div className="space-y-6 max-h-[70vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between p-4 bg-gray-50 rounded-lg">
          <div>
            <div className="flex items-center gap-2">
              <Badge className={typeConfig.color}>{typeConfig.label}</Badge>
              <Badge className={status.color}>{status.label}</Badge>
            </div>
            <h3 className="font-semibold text-gray-900 text-lg mt-2">{policy.policy_number}</h3>
            <p className="text-gray-500">{policy.carrier}</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-500">Coverage Amount</p>
            <p className="text-2xl font-bold text-emerald-600">{formatCurrency(policy.coverage_amount)}</p>
          </div>
        </div>

        {/* Property Info */}
        <div className="p-4 border rounded-lg">
          <div className="flex items-center gap-3">
            <Building className="text-violet-600" size={20} />
            <div>
              <p className="font-medium text-gray-900">{policy.property_name}</p>
              <p className="text-sm text-gray-500">{policy.property_address}</p>
            </div>
          </div>
        </div>

        {/* Key Details */}
        <div className="grid grid-cols-3 gap-4">
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-500">Deductible</p>
            <p className="text-xl font-bold text-gray-900">{formatCurrency(policy.deductible)}</p>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-500">Premium ({policy.premium_frequency})</p>
            <p className="text-xl font-bold text-gray-900">{formatCurrency(policy.premium)}</p>
          </div>
          <div className={`p-4 rounded-lg ${
            daysUntilExpiry <= 0 ? 'bg-red-50' :
            daysUntilExpiry <= 30 ? 'bg-amber-50' :
            'bg-emerald-50'
          }`}>
            <p className={`text-sm ${
              daysUntilExpiry <= 0 ? 'text-red-600' :
              daysUntilExpiry <= 30 ? 'text-amber-600' :
              'text-emerald-600'
            }`}>
              {daysUntilExpiry <= 0 ? 'Expired' : 'Expires In'}
            </p>
            <p className={`text-xl font-bold ${
              daysUntilExpiry <= 0 ? 'text-red-700' :
              daysUntilExpiry <= 30 ? 'text-amber-700' :
              'text-emerald-700'
            }`}>
              {daysUntilExpiry <= 0 ? `${Math.abs(daysUntilExpiry)} days ago` : `${daysUntilExpiry} days`}
            </p>
          </div>
        </div>

        {/* Dates */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-500">Effective Date</p>
            <p className="font-medium text-gray-900">
              {format(parseISO(policy.effective_date), 'MMMM d, yyyy')}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Expiration Date</p>
            <p className="font-medium text-gray-900">
              {format(parseISO(policy.expiration_date), 'MMMM d, yyyy')}
            </p>
          </div>
        </div>

        {/* Agent Contact */}
        {(policy.agent_name || policy.agent_phone || policy.agent_email) && (
          <div className="p-4 border rounded-lg">
            <h4 className="font-medium text-gray-900 mb-3">Agent Contact</h4>
            <div className="grid grid-cols-3 gap-4">
              {policy.agent_name && (
                <div className="flex items-center gap-2">
                  <User className="text-gray-400" size={16} />
                  <span className="text-gray-900">{policy.agent_name}</span>
                </div>
              )}
              {policy.agent_phone && (
                <div className="flex items-center gap-2">
                  <Phone className="text-gray-400" size={16} />
                  <a href={`tel:${policy.agent_phone}`} className="text-blue-600 hover:underline">
                    {policy.agent_phone}
                  </a>
                </div>
              )}
              {policy.agent_email && (
                <div className="flex items-center gap-2">
                  <Mail className="text-gray-400" size={16} />
                  <a href={`mailto:${policy.agent_email}`} className="text-blue-600 hover:underline">
                    {policy.agent_email}
                  </a>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Coverage Details */}
        {policy.coverage_details && policy.coverage_details.length > 0 && (
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Coverage Details</h4>
            <div className="space-y-2">
              {policy.coverage_details.map((detail, i) => (
                <div key={i} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-2">
                    {detail.included ? (
                      <CheckCircle className="text-emerald-500" size={16} />
                    ) : (
                      <div className="w-4 h-4 border rounded" />
                    )}
                    <span className={detail.included ? 'text-gray-900' : 'text-gray-400'}>
                      {detail.type}
                    </span>
                  </div>
                  {detail.included && (
                    <span className="font-medium text-gray-900">
                      {formatCurrency(detail.limit)}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Claims History */}
        <div className="p-4 border rounded-lg">
          <div className="flex items-center justify-between">
            <h4 className="font-medium text-gray-900">Claims History</h4>
            <span className="text-gray-500">{policy.claims_count} total claims</span>
          </div>
          {policy.last_claim_date && (
            <p className="text-sm text-gray-500 mt-2">
              Last claim: {format(parseISO(policy.last_claim_date), 'MMMM d, yyyy')}
            </p>
          )}
        </div>

        {/* Notes */}
        {policy.notes && (
          <div>
            <h4 className="font-medium text-gray-900 mb-2">Notes</h4>
            <p className="text-gray-600">{policy.notes}</p>
          </div>
        )}

        {/* Footer */}
        <div className="flex justify-between pt-4 border-t">
          <div className="flex items-center gap-2">
            <span className={`text-sm ${policy.auto_renew ? 'text-emerald-600' : 'text-gray-500'}`}>
              {policy.auto_renew ? '✓ Auto-renew enabled' : 'Auto-renew disabled'}
            </span>
          </div>
          <div className="flex items-center gap-3">
            {policy.document_url && (
              <a
                href={policy.document_url}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 text-violet-600 hover:bg-violet-50 rounded-lg flex items-center gap-2"
              >
                <FileText size={16} />
                View Document
              </a>
            )}
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default PropertyInsuranceTracker;
