// Insurance Policy Manager Component
// src/features/insurance/InsurancePolicyManager.tsx

import React, { useState, useEffect, useMemo } from 'react';
import {
  Shield,
  Plus,
  Search,
  Filter,
  Download,
  Upload,
  DollarSign,
  Calendar,
  AlertTriangle,
  CheckCircle,
  Clock,
  Eye,
  Edit,
  FileText,
  Loader2,
  ChevronRight,
  ChevronDown,
  Building,
  Home,
  Umbrella,
  Droplet,
  Flame,
  Wind,
  Car,
  Users,
  Phone,
  Mail,
  ExternalLink,
  Bell,
  RefreshCw,
  Trash2,
  Copy,
  Send
} from 'lucide-react';
import { format, parseISO, addDays, differenceInDays, addYears } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface InsurancePolicy {
  id: string;
  property_id: string;
  property_name: string;
  property_address: string;
  policy_type: 'property' | 'liability' | 'umbrella' | 'flood' | 'earthquake' | 'renters' | 'landlord';
  policy_number: string;
  provider: string;
  provider_phone?: string;
  provider_website?: string;
  agent_name?: string;
  agent_phone?: string;
  agent_email?: string;
  coverage_amount: number;
  deductible: number;
  premium_annual: number;
  premium_monthly?: number;
  payment_frequency: 'annual' | 'semi_annual' | 'quarterly' | 'monthly';
  effective_date: string;
  expiration_date: string;
  renewal_date?: string;
  auto_renew: boolean;
  status: 'active' | 'expiring' | 'expired' | 'cancelled' | 'pending';
  coverages: PolicyCoverage[];
  claims: InsuranceClaim[];
  documents: PolicyDocument[];
  notes?: string;
  created_at: string;
  updated_at: string;
}

interface PolicyCoverage {
  id: string;
  type: string;
  description: string;
  limit: number;
  deductible?: number;
}

interface InsuranceClaim {
  id: string;
  claim_number: string;
  date_filed: string;
  date_incident: string;
  description: string;
  amount_claimed: number;
  amount_paid?: number;
  status: 'open' | 'under_review' | 'approved' | 'denied' | 'closed';
  adjuster_name?: string;
  adjuster_phone?: string;
}

interface PolicyDocument {
  id: string;
  type: 'policy' | 'certificate' | 'endorsement' | 'claim' | 'receipt' | 'other';
  name: string;
  url: string;
  uploaded_at: string;
}

interface InsuranceSummary {
  total_policies: number;
  active_policies: number;
  expiring_soon: number;
  total_annual_premium: number;
  total_coverage: number;
  open_claims: number;
  claim_amount_pending: number;
}

const insuranceApi = {
  getPolicies: async (status?: string): Promise<InsurancePolicy[]> => {
    const response = await apiClient.get('/insurance/policies', { params: { status } });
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
  renewPolicy: async (id: string): Promise<void> => {
    await apiClient.post(`/insurance/policies/${id}/renew`);
  },
  fileClaim: async (id: string, claim: Partial<InsuranceClaim>): Promise<void> => {
    await apiClient.post(`/insurance/policies/${id}/claims`, claim);
  },
  getSummary: async (): Promise<InsuranceSummary> => {
    const response = await apiClient.get('/insurance/summary');
    return response.data;
  },
  uploadDocument: async (id: string, file: File, type: string): Promise<PolicyDocument> => {
    const formData = new FormData();
    formData.append('document', file);
    formData.append('type', type);
    const response = await apiClient.post(`/insurance/policies/${id}/documents`, formData);
    return response.data;
  },
  requestCertificate: async (id: string, recipient: { name: string; email: string }): Promise<void> => {
    await apiClient.post(`/insurance/policies/${id}/certificate`, recipient);
  }
};

const policyTypeConfig = {
  property: { label: 'Property', icon: Building, color: 'bg-blue-100 text-blue-700' },
  liability: { label: 'Liability', icon: Shield, color: 'bg-violet-100 text-violet-700' },
  umbrella: { label: 'Umbrella', icon: Umbrella, color: 'bg-purple-100 text-purple-700' },
  flood: { label: 'Flood', icon: Droplet, color: 'bg-cyan-100 text-cyan-700' },
  earthquake: { label: 'Earthquake', icon: Home, color: 'bg-amber-100 text-amber-700' },
  renters: { label: 'Renters', icon: Users, color: 'bg-pink-100 text-pink-700' },
  landlord: { label: 'Landlord', icon: Building, color: 'bg-emerald-100 text-emerald-700' }
};

const statusConfig = {
  active: { label: 'Active', color: 'bg-emerald-100 text-emerald-700' },
  expiring: { label: 'Expiring Soon', color: 'bg-amber-100 text-amber-700' },
  expired: { label: 'Expired', color: 'bg-red-100 text-red-700' },
  cancelled: { label: 'Cancelled', color: 'bg-gray-100 text-gray-500' },
  pending: { label: 'Pending', color: 'bg-blue-100 text-blue-700' }
};

const claimStatusConfig = {
  open: { label: 'Open', color: 'bg-blue-100 text-blue-700' },
  under_review: { label: 'Under Review', color: 'bg-amber-100 text-amber-700' },
  approved: { label: 'Approved', color: 'bg-emerald-100 text-emerald-700' },
  denied: { label: 'Denied', color: 'bg-red-100 text-red-700' },
  closed: { label: 'Closed', color: 'bg-gray-100 text-gray-500' }
};

export const InsurancePolicyManager: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [policies, setPolicies] = useState<InsurancePolicy[]>([]);
  const [summary, setSummary] = useState<InsuranceSummary | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPolicy, setSelectedPolicy] = useState<InsurancePolicy | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showClaimModal, setShowClaimModal] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [policiesData, summaryData] = await Promise.all([
        insuranceApi.getPolicies(),
        insuranceApi.getSummary()
      ]);
      setPolicies(policiesData);
      setSummary(summaryData);
    } catch (error) {
      showToast('Failed to load insurance data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleRenew = async (policy: InsurancePolicy) => {
    try {
      await insuranceApi.renewPolicy(policy.id);
      showToast('Policy renewal initiated', 'success');
      loadData();
    } catch (error) {
      showToast('Failed to renew policy', 'error');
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

  const filteredPolicies = useMemo(() => {
    return policies.filter(policy => {
      if (statusFilter !== 'all' && policy.status !== statusFilter) return false;
      if (typeFilter !== 'all' && policy.policy_type !== typeFilter) return false;
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return (
          policy.property_name.toLowerCase().includes(query) ||
          policy.policy_number.toLowerCase().includes(query) ||
          policy.provider.toLowerCase().includes(query)
        );
      }
      return true;
    });
  }, [policies, statusFilter, typeFilter, searchQuery]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Get expiring policies
  const expiringPolicies = policies.filter(p => {
    const daysUntilExpiry = differenceInDays(parseISO(p.expiration_date), new Date());
    return daysUntilExpiry <= 30 && daysUntilExpiry > 0 && p.status !== 'cancelled';
  });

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
          <h1 className="text-2xl font-bold text-gray-900">Insurance Policies</h1>
          <p className="text-gray-500 mt-1">Manage property insurance coverage</p>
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
            Add Policy
          </button>
        </div>
      </div>

      {/* Alerts */}
      {expiringPolicies.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <AlertTriangle className="text-amber-500" size={24} />
              <div>
                <p className="font-medium text-amber-800">
                  {expiringPolicies.length} Polic{expiringPolicies.length > 1 ? 'ies' : 'y'} Expiring Soon
                </p>
                <p className="text-sm text-amber-600">
                  Review and renew to maintain coverage
                </p>
              </div>
            </div>
            <button
              onClick={() => setStatusFilter('expiring')}
              className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700"
            >
              View Expiring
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
                <p className="text-sm text-gray-500">Active Policies</p>
                <p className="text-2xl font-bold text-emerald-600">{summary.active_policies}</p>
                <p className="text-xs text-gray-400">of {summary.total_policies} total</p>
              </div>
              <div className="p-3 bg-emerald-100 rounded-xl">
                <Shield className="text-emerald-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Coverage</p>
                <p className="text-2xl font-bold text-blue-600">{formatCurrency(summary.total_coverage)}</p>
                <p className="text-xs text-gray-400">all policies</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-xl">
                <Umbrella className="text-blue-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Annual Premium</p>
                <p className="text-2xl font-bold text-violet-600">{formatCurrency(summary.total_annual_premium)}</p>
                <p className="text-xs text-gray-400">total cost</p>
              </div>
              <div className="p-3 bg-violet-100 rounded-xl">
                <DollarSign className="text-violet-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Expiring Soon</p>
                <p className="text-2xl font-bold text-amber-600">{summary.expiring_soon}</p>
                <p className="text-xs text-gray-400">within 30 days</p>
              </div>
              <div className="p-3 bg-amber-100 rounded-xl">
                <Clock className="text-amber-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Open Claims</p>
                <p className="text-2xl font-bold text-red-600">{summary.open_claims}</p>
                <p className="text-xs text-gray-400">{formatCurrency(summary.claim_amount_pending)}</p>
              </div>
              <div className="p-3 bg-red-100 rounded-xl">
                <FileText className="text-red-600" size={20} />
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
              placeholder="Search policies, providers..."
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
            {['all', 'active', 'expiring', 'expired'].map(status => (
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

      {/* Policies Grid */}
      <div className="grid grid-cols-2 gap-4">
        {filteredPolicies.map(policy => (
          <PolicyCard
            key={policy.id}
            policy={policy}
            onView={() => setSelectedPolicy(policy)}
            onRenew={() => handleRenew(policy)}
            onFileClaim={() => {
              setSelectedPolicy(policy);
              setShowClaimModal(true);
            }}
            onDelete={() => handleDelete(policy)}
          />
        ))}
      </div>

      {filteredPolicies.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center">
          <Shield className="mx-auto text-gray-300 mb-4" size={48} />
          <h3 className="font-semibold text-gray-900">No Policies Found</h3>
          <p className="text-gray-500 mt-1">Add your first insurance policy</p>
        </div>
      )}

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

      {/* File Claim Modal */}
      {showClaimModal && selectedPolicy && (
        <FileClaimModal
          policy={selectedPolicy}
          onClose={() => {
            setShowClaimModal(false);
            setSelectedPolicy(null);
          }}
          onFiled={() => {
            setShowClaimModal(false);
            setSelectedPolicy(null);
            loadData();
          }}
        />
      )}

      {/* Detail Modal */}
      {selectedPolicy && !showClaimModal && (
        <PolicyDetailModal
          policy={selectedPolicy}
          onClose={() => setSelectedPolicy(null)}
          onRenew={() => handleRenew(selectedPolicy)}
          onFileClaim={() => setShowClaimModal(true)}
          onUpdated={loadData}
        />
      )}
    </div>
  );
};

// Policy Card Component
interface PolicyCardProps {
  policy: InsurancePolicy;
  onView: () => void;
  onRenew: () => void;
  onFileClaim: () => void;
  onDelete: () => void;
}

const PolicyCard: React.FC<PolicyCardProps> = ({
  policy,
  onView,
  onRenew,
  onFileClaim,
  onDelete
}) => {
  const typeConfig = policyTypeConfig[policy.policy_type];
  const TypeIcon = typeConfig?.icon || Shield;
  const status = statusConfig[policy.status];
  
  const daysUntilExpiry = differenceInDays(parseISO(policy.expiration_date), new Date());
  const isExpiringSoon = daysUntilExpiry <= 30 && daysUntilExpiry > 0;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(amount);
  };

  return (
    <div className={`bg-white rounded-xl shadow-sm overflow-hidden border-2 ${
      isExpiringSoon ? 'border-amber-300' : 'border-transparent'
    }`}>
      <div className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-3 rounded-xl ${typeConfig?.color || 'bg-gray-100 text-gray-700'}`}>
              <TypeIcon size={24} />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">{policy.property_name}</h3>
              <p className="text-sm text-gray-500">{typeConfig?.label} Insurance</p>
            </div>
          </div>
          <Badge className={status.color}>{status.label}</Badge>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-500">Coverage</p>
            <p className="font-bold text-gray-900">{formatCurrency(policy.coverage_amount)}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Annual Premium</p>
            <p className="font-bold text-gray-900">{formatCurrency(policy.premium_annual)}</p>
          </div>
        </div>

        <div className="mt-4 space-y-2 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-gray-500">Policy #</span>
            <span className="font-mono text-gray-700">{policy.policy_number}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-gray-500">Provider</span>
            <span className="text-gray-700">{policy.provider}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-gray-500">Expires</span>
            <span className={isExpiringSoon ? 'text-amber-600 font-medium' : 'text-gray-700'}>
              {format(parseISO(policy.expiration_date), 'MMM d, yyyy')}
              {isExpiringSoon && ` (${daysUntilExpiry} days)`}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-gray-500">Deductible</span>
            <span className="text-gray-700">{formatCurrency(policy.deductible)}</span>
          </div>
        </div>

        {policy.claims.filter(c => c.status === 'open' || c.status === 'under_review').length > 0 && (
          <div className="mt-4 p-2 bg-amber-50 rounded-lg">
            <p className="text-sm text-amber-700">
              {policy.claims.filter(c => c.status === 'open' || c.status === 'under_review').length} open claim(s)
            </p>
          </div>
        )}
      </div>

      <div className="px-6 py-3 bg-gray-50 flex items-center justify-between">
        <div className="flex items-center gap-1">
          <button
            onClick={onFileClaim}
            className="px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-200 rounded-lg"
          >
            File Claim
          </button>
          {isExpiringSoon && (
            <button
              onClick={onRenew}
              className="px-3 py-1.5 text-sm bg-amber-100 text-amber-700 rounded-lg hover:bg-amber-200"
            >
              Renew
            </button>
          )}
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={onView}
            className="p-2 text-gray-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg"
          >
            <Eye size={16} />
          </button>
          <button
            onClick={onDelete}
            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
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
    policy_type: 'property' as const,
    policy_number: '',
    provider: '',
    agent_name: '',
    agent_phone: '',
    agent_email: '',
    coverage_amount: '',
    deductible: '',
    premium_annual: '',
    payment_frequency: 'annual' as const,
    effective_date: '',
    expiration_date: '',
    auto_renew: true
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      await insuranceApi.createPolicy({
        ...formData,
        coverage_amount: parseFloat(formData.coverage_amount),
        deductible: parseFloat(formData.deductible),
        premium_annual: parseFloat(formData.premium_annual)
      });
      showToast('Policy added', 'success');
      onCreated();
    } catch (error) {
      showToast('Failed to add policy', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Add Insurance Policy" size="lg">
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
              <option value="1">Sunset Apartments - 123 Main St</option>
              <option value="2">Downtown Plaza - 456 Oak Ave</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Policy Type *
            </label>
            <select
              value={formData.policy_type}
              onChange={(e) => setFormData(prev => ({ ...prev, policy_type: e.target.value as any }))}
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
              Insurance Provider *
            </label>
            <input
              type="text"
              value={formData.provider}
              onChange={(e) => setFormData(prev => ({ ...prev, provider: e.target.value }))}
              required
              placeholder="e.g., State Farm, Allstate"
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
              Annual Premium *
            </label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="number"
                value={formData.premium_annual}
                onChange={(e) => setFormData(prev => ({ ...prev, premium_annual: e.target.value }))}
                required
                className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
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
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Payment Frequency
            </label>
            <select
              value={formData.payment_frequency}
              onChange={(e) => setFormData(prev => ({ ...prev, payment_frequency: e.target.value as any }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              <option value="annual">Annual</option>
              <option value="semi_annual">Semi-Annual</option>
              <option value="quarterly">Quarterly</option>
              <option value="monthly">Monthly</option>
            </select>
          </div>
        </div>

        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={formData.auto_renew}
            onChange={(e) => setFormData(prev => ({ ...prev, auto_renew: e.target.checked }))}
            className="w-5 h-5 rounded text-violet-600 focus:ring-violet-500"
          />
          <span className="text-gray-700">Auto-renew policy</span>
        </label>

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

// File Claim Modal
interface FileClaimModalProps {
  policy: InsurancePolicy;
  onClose: () => void;
  onFiled: () => void;
}

const FileClaimModal: React.FC<FileClaimModalProps> = ({ policy, onClose, onFiled }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    date_incident: format(new Date(), 'yyyy-MM-dd'),
    description: '',
    amount_claimed: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      await insuranceApi.fileClaim(policy.id, {
        ...formData,
        amount_claimed: parseFloat(formData.amount_claimed),
        date_filed: format(new Date(), 'yyyy-MM-dd')
      });
      showToast('Claim filed', 'success');
      onFiled();
    } catch (error) {
      showToast('Failed to file claim', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="File Insurance Claim" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-4 bg-gray-50 rounded-lg">
          <p className="text-sm text-gray-500">Policy</p>
          <p className="font-semibold text-gray-900">{policy.provider} - #{policy.policy_number}</p>
          <p className="text-sm text-gray-500">{policy.property_name}</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Date of Incident *
          </label>
          <input
            type="date"
            value={formData.date_incident}
            onChange={(e) => setFormData(prev => ({ ...prev, date_incident: e.target.value }))}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description of Incident *
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            required
            rows={4}
            placeholder="Describe what happened..."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Estimated Claim Amount *
          </label>
          <div className="relative">
            <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input
              type="number"
              value={formData.amount_claimed}
              onChange={(e) => setFormData(prev => ({ ...prev, amount_claimed: e.target.value }))}
              required
              step="0.01"
              className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
        </div>

        <div className="p-3 bg-amber-50 rounded-lg">
          <p className="text-sm text-amber-700">
            <AlertTriangle className="inline mr-1" size={14} />
            Your deductible is {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(policy.deductible)}
          </p>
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
            File Claim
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
  onRenew: () => void;
  onFileClaim: () => void;
  onUpdated: () => void;
}

const PolicyDetailModal: React.FC<PolicyDetailModalProps> = ({
  policy,
  onClose,
  onRenew,
  onFileClaim,
  onUpdated
}) => {
  const typeConfig = policyTypeConfig[policy.policy_type];
  const TypeIcon = typeConfig?.icon || Shield;
  const status = statusConfig[policy.status];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const daysUntilExpiry = differenceInDays(parseISO(policy.expiration_date), new Date());

  return (
    <Modal isOpen={true} onClose={onClose} title="Policy Details" size="lg">
      <div className="space-y-6 max-h-[70vh] overflow-y-auto">
        {/* Header */}
        <div className="p-4 bg-gray-50 rounded-lg">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-xl ${typeConfig?.color || 'bg-gray-100 text-gray-700'}`}>
                <TypeIcon size={28} />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">{policy.property_name}</h3>
                <p className="text-sm text-gray-500">{typeConfig?.label} Insurance</p>
                <p className="text-sm font-mono text-gray-600 mt-1">#{policy.policy_number}</p>
              </div>
            </div>
            <Badge className={status.color}>{status.label}</Badge>
          </div>
        </div>

        {/* Coverage Summary */}
        <div className="grid grid-cols-3 gap-4">
          <div className="p-4 bg-blue-50 rounded-lg text-center">
            <p className="text-sm text-blue-600">Coverage</p>
            <p className="text-xl font-bold text-blue-700">{formatCurrency(policy.coverage_amount)}</p>
          </div>
          <div className="p-4 bg-violet-50 rounded-lg text-center">
            <p className="text-sm text-violet-600">Annual Premium</p>
            <p className="text-xl font-bold text-violet-700">{formatCurrency(policy.premium_annual)}</p>
          </div>
          <div className="p-4 bg-amber-50 rounded-lg text-center">
            <p className="text-sm text-amber-600">Deductible</p>
            <p className="text-xl font-bold text-amber-700">{formatCurrency(policy.deductible)}</p>
          </div>
        </div>

        {/* Policy Details */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-3">
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-500">Provider</span>
              <span className="font-medium text-gray-900">{policy.provider}</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-500">Effective Date</span>
              <span className="font-medium text-gray-900">
                {format(parseISO(policy.effective_date), 'MMM d, yyyy')}
              </span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-500">Expiration Date</span>
              <span className={`font-medium ${daysUntilExpiry <= 30 ? 'text-amber-600' : 'text-gray-900'}`}>
                {format(parseISO(policy.expiration_date), 'MMM d, yyyy')}
              </span>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-500">Payment</span>
              <span className="font-medium text-gray-900 capitalize">{policy.payment_frequency.replace('_', ' ')}</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-500">Auto-Renew</span>
              <span className={`font-medium ${policy.auto_renew ? 'text-emerald-600' : 'text-gray-500'}`}>
                {policy.auto_renew ? 'Yes' : 'No'}
              </span>
            </div>
            {policy.premium_monthly && (
              <div className="flex justify-between py-2 border-b">
                <span className="text-gray-500">Monthly Premium</span>
                <span className="font-medium text-gray-900">{formatCurrency(policy.premium_monthly)}</span>
              </div>
            )}
          </div>
        </div>

        {/* Agent Contact */}
        {policy.agent_name && (
          <div className="p-4 border rounded-lg">
            <h4 className="font-medium text-gray-900 mb-3">Agent Contact</h4>
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-gray-500">Name</p>
                <p className="font-medium">{policy.agent_name}</p>
              </div>
              {policy.agent_phone && (
                <div>
                  <p className="text-gray-500">Phone</p>
                  <a href={`tel:${policy.agent_phone}`} className="font-medium text-blue-600 hover:underline">
                    {policy.agent_phone}
                  </a>
                </div>
              )}
              {policy.agent_email && (
                <div>
                  <p className="text-gray-500">Email</p>
                  <a href={`mailto:${policy.agent_email}`} className="font-medium text-blue-600 hover:underline">
                    {policy.agent_email}
                  </a>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Coverages */}
        {policy.coverages.length > 0 && (
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Coverage Details</h4>
            <div className="space-y-2">
              {policy.coverages.map(coverage => (
                <div key={coverage.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{coverage.type}</p>
                    <p className="text-sm text-gray-500">{coverage.description}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-gray-900">{formatCurrency(coverage.limit)}</p>
                    {coverage.deductible && (
                      <p className="text-xs text-gray-500">{formatCurrency(coverage.deductible)} deductible</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Claims */}
        {policy.claims.length > 0 && (
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Claims History</h4>
            <div className="space-y-2">
              {policy.claims.map(claim => {
                const claimStatus = claimStatusConfig[claim.status];
                return (
                  <div key={claim.id} className="p-4 border rounded-lg">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-medium text-gray-900">#{claim.claim_number}</p>
                        <p className="text-sm text-gray-500">{claim.description}</p>
                        <p className="text-xs text-gray-400 mt-1">
                          Filed: {format(parseISO(claim.date_filed), 'MMM d, yyyy')}
                        </p>
                      </div>
                      <div className="text-right">
                        <Badge className={claimStatus.color}>{claimStatus.label}</Badge>
                        <p className="font-bold text-gray-900 mt-2">{formatCurrency(claim.amount_claimed)}</p>
                        {claim.amount_paid !== undefined && (
                          <p className="text-sm text-emerald-600">Paid: {formatCurrency(claim.amount_paid)}</p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-between pt-4 border-t">
          <button
            onClick={onFileClaim}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2"
          >
            <FileText size={18} />
            File Claim
          </button>
          <div className="flex gap-2">
            {daysUntilExpiry <= 60 && (
              <button
                onClick={onRenew}
                className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 flex items-center gap-2"
              >
                <RefreshCw size={18} />
                Renew Policy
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

export default InsurancePolicyManager;
