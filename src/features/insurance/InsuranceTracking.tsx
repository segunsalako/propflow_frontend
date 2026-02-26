// Insurance Tracking Component
// src/features/insurance/InsuranceTracking.tsx

import React, { useState, useEffect } from 'react';
import {
  Shield,
  Plus,
  Edit,
  Trash2,
  AlertTriangle,
  Calendar,
  Building,
  FileText,
  Download,
  Upload,
  Clock,
  CheckCircle,
  XCircle,
  Loader2,
  Search,
  Filter,
  DollarSign,
  Bell,
  RefreshCw
} from 'lucide-react';
import { format, differenceInDays, parseISO, addDays } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface InsurancePolicy {
  id: string;
  policy_number: string;
  type: 'property' | 'liability' | 'umbrella' | 'workers_comp' | 'flood' | 'earthquake';
  provider: string;
  provider_phone?: string;
  agent_name?: string;
  agent_email?: string;
  property_id?: string;
  property_name?: string;
  coverage_amount: number;
  deductible: number;
  premium: number;
  premium_frequency: 'monthly' | 'quarterly' | 'annual';
  start_date: string;
  end_date: string;
  status: 'active' | 'expiring' | 'expired' | 'cancelled';
  auto_renew: boolean;
  documents?: InsuranceDocument[];
  notes?: string;
  created_at: string;
}

interface InsuranceDocument {
  id: string;
  name: string;
  type: string;
  url: string;
  uploaded_at: string;
}

interface InsuranceClaim {
  id: string;
  policy_id: string;
  policy_number: string;
  claim_number: string;
  type: string;
  description: string;
  incident_date: string;
  filed_date: string;
  amount_claimed: number;
  amount_paid?: number;
  status: 'filed' | 'under_review' | 'approved' | 'denied' | 'paid';
  property_name?: string;
}

const insuranceApi = {
  getPolicies: async (): Promise<InsurancePolicy[]> => {
    const response = await apiClient.get('/insurance/policies');
    return response.data;
  },
  createPolicy: async (policy: Partial<InsurancePolicy>): Promise<InsurancePolicy> => {
    const response = await apiClient.post('/insurance/policies', policy);
    return response.data;
  },
  updatePolicy: async (id: string, policy: Partial<InsurancePolicy>): Promise<InsurancePolicy> => {
    const response = await apiClient.patch(`/insurance/policies/${id}`, policy);
    return response.data;
  },
  deletePolicy: async (id: string): Promise<void> => {
    await apiClient.delete(`/insurance/policies/${id}`);
  },
  uploadDocument: async (policyId: string, file: File): Promise<InsuranceDocument> => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await apiClient.post(`/insurance/policies/${policyId}/documents`, formData);
    return response.data;
  },
  getClaims: async (): Promise<InsuranceClaim[]> => {
    const response = await apiClient.get('/insurance/claims');
    return response.data;
  },
  createClaim: async (claim: Partial<InsuranceClaim>): Promise<InsuranceClaim> => {
    const response = await apiClient.post('/insurance/claims', claim);
    return response.data;
  }
};

const policyTypes = [
  { id: 'property', label: 'Property Insurance', icon: Building },
  { id: 'liability', label: 'Liability Insurance', icon: Shield },
  { id: 'umbrella', label: 'Umbrella Policy', icon: Shield },
  { id: 'workers_comp', label: 'Workers Comp', icon: Shield },
  { id: 'flood', label: 'Flood Insurance', icon: Shield },
  { id: 'earthquake', label: 'Earthquake Insurance', icon: Shield }
];

const statusConfig = {
  active: { label: 'Active', color: 'bg-emerald-100 text-emerald-700' },
  expiring: { label: 'Expiring Soon', color: 'bg-amber-100 text-amber-700' },
  expired: { label: 'Expired', color: 'bg-red-100 text-red-700' },
  cancelled: { label: 'Cancelled', color: 'bg-gray-100 text-gray-500' }
};

const claimStatusConfig = {
  filed: { label: 'Filed', color: 'bg-gray-100 text-gray-700' },
  under_review: { label: 'Under Review', color: 'bg-blue-100 text-blue-700' },
  approved: { label: 'Approved', color: 'bg-emerald-100 text-emerald-700' },
  denied: { label: 'Denied', color: 'bg-red-100 text-red-700' },
  paid: { label: 'Paid', color: 'bg-violet-100 text-violet-700' }
};

export const InsuranceTracking: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [policies, setPolicies] = useState<InsurancePolicy[]>([]);
  const [claims, setClaims] = useState<InsuranceClaim[]>([]);
  const [activeTab, setActiveTab] = useState<'policies' | 'claims'>('policies');
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showPolicyModal, setShowPolicyModal] = useState(false);
  const [editingPolicy, setEditingPolicy] = useState<InsurancePolicy | null>(null);
  const [showClaimModal, setShowClaimModal] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [policiesData, claimsData] = await Promise.all([
        insuranceApi.getPolicies(),
        insuranceApi.getClaims()
      ]);
      setPolicies(policiesData);
      setClaims(claimsData);
    } catch (error) {
      showToast('Failed to load insurance data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePolicy = async (policy: InsurancePolicy) => {
    if (!confirm(`Delete policy ${policy.policy_number}?`)) return;
    
    try {
      await insuranceApi.deletePolicy(policy.id);
      setPolicies(prev => prev.filter(p => p.id !== policy.id));
      showToast('Policy deleted', 'success');
    } catch (error) {
      showToast('Failed to delete policy', 'error');
    }
  };

  const filteredPolicies = policies.filter(policy => {
    if (typeFilter !== 'all' && policy.type !== typeFilter) return false;
    if (statusFilter !== 'all' && policy.status !== statusFilter) return false;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        policy.policy_number.toLowerCase().includes(query) ||
        policy.provider.toLowerCase().includes(query) ||
        policy.property_name?.toLowerCase().includes(query)
      );
    }
    return true;
  });

  const stats = {
    totalPolicies: policies.length,
    activePolicies: policies.filter(p => p.status === 'active').length,
    expiringPolicies: policies.filter(p => p.status === 'expiring').length,
    totalCoverage: policies.reduce((sum, p) => sum + p.coverage_amount, 0),
    annualPremium: policies.reduce((sum, p) => {
      const multiplier = p.premium_frequency === 'monthly' ? 12 : p.premium_frequency === 'quarterly' ? 4 : 1;
      return sum + (p.premium * multiplier);
    }, 0),
    openClaims: claims.filter(c => !['paid', 'denied'].includes(c.status)).length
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
          <h1 className="text-2xl font-bold text-gray-900">Insurance Management</h1>
          <p className="text-gray-500 mt-1">Track policies, coverage, and claims</p>
        </div>
        <div className="flex items-center gap-3">
          {activeTab === 'policies' && (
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
          )}
          {activeTab === 'claims' && (
            <button
              onClick={() => setShowClaimModal(true)}
              className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
            >
              <Plus size={18} />
              File Claim
            </button>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-6 gap-4">
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-2xl font-bold text-gray-900">{stats.totalPolicies}</p>
          <p className="text-sm text-gray-500">Total Policies</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-2xl font-bold text-emerald-600">{stats.activePolicies}</p>
          <p className="text-sm text-gray-500">Active</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-2xl font-bold text-amber-600">{stats.expiringPolicies}</p>
          <p className="text-sm text-gray-500">Expiring Soon</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-2xl font-bold text-gray-900">
            ${(stats.totalCoverage / 1000000).toFixed(1)}M
          </p>
          <p className="text-sm text-gray-500">Total Coverage</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-2xl font-bold text-gray-900">
            ${stats.annualPremium.toLocaleString()}
          </p>
          <p className="text-sm text-gray-500">Annual Premium</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-2xl font-bold text-blue-600">{stats.openClaims}</p>
          <p className="text-sm text-gray-500">Open Claims</p>
        </div>
      </div>

      {/* Expiring Alert */}
      {stats.expiringPolicies > 0 && (
        <div className="bg-amber-50 rounded-xl p-4 flex items-center gap-4">
          <AlertTriangle className="text-amber-600" size={24} />
          <div className="flex-1">
            <p className="font-medium text-amber-800">
              {stats.expiringPolicies} {stats.expiringPolicies === 1 ? 'policy' : 'policies'} expiring within 30 days
            </p>
            <p className="text-sm text-amber-600">Review and renew to maintain coverage</p>
          </div>
          <button className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700">
            View Expiring
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b">
        <button
          onClick={() => setActiveTab('policies')}
          className={`px-4 py-2 font-medium border-b-2 -mb-px transition ${
            activeTab === 'policies'
              ? 'border-violet-600 text-violet-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <Shield size={16} className="inline mr-1" />
          Policies
        </button>
        <button
          onClick={() => setActiveTab('claims')}
          className={`px-4 py-2 font-medium border-b-2 -mb-px transition ${
            activeTab === 'claims'
              ? 'border-violet-600 text-violet-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <FileText size={16} className="inline mr-1" />
          Claims
        </button>
      </div>

      {activeTab === 'policies' && (
        <>
          {/* Filters */}
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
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
              {policyTypes.map(type => (
                <option key={type.id} value={type.id}>{type.label}</option>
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
          </div>

          {/* Policies List */}
          <div className="space-y-4">
            {filteredPolicies.map(policy => {
              const daysUntilExpiry = differenceInDays(parseISO(policy.end_date), new Date());
              const config = statusConfig[policy.status];

              return (
                <div key={policy.id} className="bg-white rounded-xl shadow-sm p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className="p-3 bg-violet-100 rounded-xl">
                        <Shield className="text-violet-600" size={24} />
                      </div>
                      <div>
                        <div className="flex items-center gap-3">
                          <h3 className="font-semibold text-gray-900">{policy.policy_number}</h3>
                          <Badge className={config.color}>{config.label}</Badge>
                          {policy.auto_renew && (
                            <Badge className="bg-blue-100 text-blue-700">
                              <RefreshCw size={12} className="mr-1" />
                              Auto-renew
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-gray-500 mt-1">
                          {policyTypes.find(t => t.id === policy.type)?.label} • {policy.provider}
                        </p>
                        {policy.property_name && (
                          <p className="text-sm text-gray-500 mt-1">
                            <Building size={14} className="inline mr-1" />
                            {policy.property_name}
                          </p>
                        )}
                      </div>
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
                      <button
                        onClick={() => handleDeletePolicy(policy)}
                        className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-5 gap-6 mt-4 pt-4 border-t">
                    <div>
                      <p className="text-sm text-gray-500">Coverage</p>
                      <p className="font-semibold text-gray-900">
                        ${policy.coverage_amount.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Deductible</p>
                      <p className="font-semibold text-gray-900">
                        ${policy.deductible.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Premium</p>
                      <p className="font-semibold text-gray-900">
                        ${policy.premium.toLocaleString()}/{policy.premium_frequency === 'monthly' ? 'mo' : policy.premium_frequency === 'quarterly' ? 'qtr' : 'yr'}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Coverage Period</p>
                      <p className="font-semibold text-gray-900">
                        {format(parseISO(policy.start_date), 'MMM d, yyyy')} - {format(parseISO(policy.end_date), 'MMM d, yyyy')}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Expires In</p>
                      <p className={`font-semibold ${daysUntilExpiry <= 30 ? 'text-amber-600' : daysUntilExpiry <= 0 ? 'text-red-600' : 'text-gray-900'}`}>
                        {daysUntilExpiry > 0 ? `${daysUntilExpiry} days` : 'Expired'}
                      </p>
                    </div>
                  </div>

                  {/* Documents */}
                  {policy.documents && policy.documents.length > 0 && (
                    <div className="mt-4 pt-4 border-t">
                      <p className="text-sm font-medium text-gray-700 mb-2">Documents</p>
                      <div className="flex flex-wrap gap-2">
                        {policy.documents.map(doc => (
                          <a
                            key={doc.id}
                            href={doc.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 rounded-lg text-sm hover:bg-gray-200"
                          >
                            <FileText size={14} />
                            {doc.name}
                            <Download size={14} className="text-gray-400" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {filteredPolicies.length === 0 && (
            <div className="bg-white rounded-xl shadow-sm p-12 text-center">
              <Shield className="mx-auto text-gray-300 mb-4" size={48} />
              <h3 className="font-semibold text-gray-900">No Policies Found</h3>
              <p className="text-gray-500 mt-1">Add your first insurance policy to get started</p>
            </div>
          )}
        </>
      )}

      {activeTab === 'claims' && (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          {claims.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="mx-auto text-gray-300 mb-4" size={48} />
              <h3 className="font-semibold text-gray-900">No Claims</h3>
              <p className="text-gray-500 mt-1">No insurance claims have been filed</p>
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Claim #</th>
                  <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Policy</th>
                  <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Type</th>
                  <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Filed</th>
                  <th className="px-6 py-3 text-right text-sm font-medium text-gray-500">Claimed</th>
                  <th className="px-6 py-3 text-right text-sm font-medium text-gray-500">Paid</th>
                  <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {claims.map(claim => (
                  <tr key={claim.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-900">{claim.claim_number}</td>
                    <td className="px-6 py-4">
                      <p className="text-gray-900">{claim.policy_number}</p>
                      {claim.property_name && (
                        <p className="text-sm text-gray-500">{claim.property_name}</p>
                      )}
                    </td>
                    <td className="px-6 py-4 text-gray-700">{claim.type}</td>
                    <td className="px-6 py-4 text-gray-500">
                      {format(parseISO(claim.filed_date), 'MMM d, yyyy')}
                    </td>
                    <td className="px-6 py-4 text-right font-medium">
                      ${claim.amount_claimed.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-right font-medium text-emerald-600">
                      {claim.amount_paid ? `$${claim.amount_paid.toLocaleString()}` : '-'}
                    </td>
                    <td className="px-6 py-4">
                      <Badge className={claimStatusConfig[claim.status].color}>
                        {claimStatusConfig[claim.status].label}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Policy Modal */}
      {showPolicyModal && (
        <InsurancePolicyModal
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

      {/* Claim Modal */}
      {showClaimModal && (
        <InsuranceClaimModal
          policies={policies}
          onClose={() => setShowClaimModal(false)}
          onSave={() => {
            setShowClaimModal(false);
            loadData();
          }}
        />
      )}
    </div>
  );
};

// Insurance Policy Modal
interface InsurancePolicyModalProps {
  policy: InsurancePolicy | null;
  onClose: () => void;
  onSave: () => void;
}

const InsurancePolicyModal: React.FC<InsurancePolicyModalProps> = ({
  policy,
  onClose,
  onSave
}) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    policy_number: policy?.policy_number || '',
    type: policy?.type || 'property',
    provider: policy?.provider || '',
    provider_phone: policy?.provider_phone || '',
    agent_name: policy?.agent_name || '',
    agent_email: policy?.agent_email || '',
    coverage_amount: policy?.coverage_amount || '',
    deductible: policy?.deductible || '',
    premium: policy?.premium || '',
    premium_frequency: policy?.premium_frequency || 'monthly',
    start_date: policy?.start_date || '',
    end_date: policy?.end_date || '',
    auto_renew: policy?.auto_renew || false,
    notes: policy?.notes || ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      if (policy) {
        await insuranceApi.updatePolicy(policy.id, formData);
        showToast('Policy updated', 'success');
      } else {
        await insuranceApi.createPolicy(formData);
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
    <Modal isOpen={true} onClose={onClose} title={policy ? 'Edit Policy' : 'Add Policy'} size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Policy Number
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
              Policy Type
            </label>
            <select
              value={formData.type}
              onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value as any }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              {policyTypes.map(type => (
                <option key={type.id} value={type.id}>{type.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Insurance Provider
            </label>
            <input
              type="text"
              value={formData.provider}
              onChange={(e) => setFormData(prev => ({ ...prev, provider: e.target.value }))}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Provider Phone
            </label>
            <input
              type="tel"
              value={formData.provider_phone}
              onChange={(e) => setFormData(prev => ({ ...prev, provider_phone: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Coverage Amount
            </label>
            <input
              type="number"
              value={formData.coverage_amount}
              onChange={(e) => setFormData(prev => ({ ...prev, coverage_amount: e.target.value }))}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Deductible
            </label>
            <input
              type="number"
              value={formData.deductible}
              onChange={(e) => setFormData(prev => ({ ...prev, deductible: e.target.value }))}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Premium
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                value={formData.premium}
                onChange={(e) => setFormData(prev => ({ ...prev, premium: e.target.value }))}
                required
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
              <select
                value={formData.premium_frequency}
                onChange={(e) => setFormData(prev => ({ ...prev, premium_frequency: e.target.value as any }))}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              >
                <option value="monthly">Monthly</option>
                <option value="quarterly">Quarterly</option>
                <option value="annual">Annual</option>
              </select>
            </div>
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
              End Date
            </label>
            <input
              type="date"
              value={formData.end_date}
              onChange={(e) => setFormData(prev => ({ ...prev, end_date: e.target.value }))}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            id="auto_renew"
            checked={formData.auto_renew}
            onChange={(e) => setFormData(prev => ({ ...prev, auto_renew: e.target.checked }))}
            className="rounded border-gray-300 text-violet-600 focus:ring-violet-500"
          />
          <label htmlFor="auto_renew" className="text-sm text-gray-700">
            Auto-renew policy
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
            {policy ? 'Save Changes' : 'Add Policy'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

// Insurance Claim Modal
interface InsuranceClaimModalProps {
  policies: InsurancePolicy[];
  onClose: () => void;
  onSave: () => void;
}

const InsuranceClaimModal: React.FC<InsuranceClaimModalProps> = ({
  policies,
  onClose,
  onSave
}) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    policy_id: '',
    type: '',
    description: '',
    incident_date: '',
    amount_claimed: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      await insuranceApi.createClaim(formData);
      showToast('Claim filed successfully', 'success');
      onSave();
    } catch (error) {
      showToast('Failed to file claim', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="File Insurance Claim" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Policy
          </label>
          <select
            value={formData.policy_id}
            onChange={(e) => setFormData(prev => ({ ...prev, policy_id: e.target.value }))}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            <option value="">Select policy...</option>
            {policies.filter(p => p.status === 'active').map(policy => (
              <option key={policy.id} value={policy.id}>
                {policy.policy_number} - {policy.provider}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Claim Type
          </label>
          <input
            type="text"
            value={formData.type}
            onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value }))}
            placeholder="e.g., Water Damage, Fire, Theft"
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Incident Date
          </label>
          <input
            type="date"
            value={formData.incident_date}
            onChange={(e) => setFormData(prev => ({ ...prev, incident_date: e.target.value }))}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Amount Claimed
          </label>
          <input
            type="number"
            value={formData.amount_claimed}
            onChange={(e) => setFormData(prev => ({ ...prev, amount_claimed: e.target.value }))}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            rows={4}
            required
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
            File Claim
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default InsuranceTracking;
