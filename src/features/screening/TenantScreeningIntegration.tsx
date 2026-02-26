// Tenant Screening Integration Component
// src/features/screening/TenantScreeningIntegration.tsx

import React, { useState, useEffect } from 'react';
import {
  Shield,
  User,
  Search,
  FileText,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Clock,
  CreditCard,
  Home,
  Briefcase,
  Scale,
  Eye,
  Download,
  Send,
  RefreshCw,
  Loader2,
  ChevronRight,
  ChevronDown,
  Mail,
  Phone,
  Calendar,
  DollarSign,
  AlertCircle,
  Info,
  ExternalLink,
  Building,
  Flag
} from 'lucide-react';
import { format, parseISO, formatDistanceToNow, differenceInDays } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface ScreeningRequest {
  id: string;
  applicant_name: string;
  applicant_email: string;
  applicant_phone: string;
  application_id: string;
  property_name: string;
  unit_number: string;
  status: 'pending_consent' | 'consent_received' | 'in_progress' | 'completed' | 'expired' | 'failed';
  created_at: string;
  consent_sent_at?: string;
  consent_received_at?: string;
  completed_at?: string;
  report_type: 'basic' | 'standard' | 'comprehensive';
  cost: number;
  reports?: ScreeningReport[];
  overall_recommendation?: 'approve' | 'conditional' | 'decline' | 'review';
  risk_score?: number;
}

interface ScreeningReport {
  id: string;
  type: 'credit' | 'criminal' | 'eviction' | 'employment' | 'rental_history';
  status: 'pending' | 'completed' | 'error';
  result?: 'pass' | 'fail' | 'review';
  score?: number;
  summary?: string;
  details?: any;
  flags?: ReportFlag[];
  completed_at?: string;
}

interface ReportFlag {
  severity: 'high' | 'medium' | 'low';
  category: string;
  description: string;
}

interface CreditReportDetails {
  score: number;
  score_range: { min: number; max: number };
  payment_history: { on_time: number; late_30: number; late_60: number; late_90: number };
  credit_utilization: number;
  accounts: { total: number; open: number; delinquent: number };
  inquiries: number;
  collections: { count: number; total_amount: number };
  public_records: { bankruptcies: number; liens: number; judgments: number };
}

interface CriminalReportDetails {
  records_found: boolean;
  record_count: number;
  records: {
    type: string;
    offense: string;
    date: string;
    jurisdiction: string;
    disposition: string;
  }[];
}

interface EvictionReportDetails {
  records_found: boolean;
  record_count: number;
  records: {
    case_number: string;
    filing_date: string;
    court: string;
    outcome: string;
    amount?: number;
  }[];
}

const screeningApi = {
  getRequests: async (status?: string): Promise<ScreeningRequest[]> => {
    const response = await apiClient.get('/screening', { params: { status } });
    return response.data;
  },
  getRequest: async (id: string): Promise<ScreeningRequest> => {
    const response = await apiClient.get(`/screening/${id}`);
    return response.data;
  },
  createRequest: async (data: Partial<ScreeningRequest>): Promise<ScreeningRequest> => {
    const response = await apiClient.post('/screening', data);
    return response.data;
  },
  sendConsent: async (id: string): Promise<void> => {
    await apiClient.post(`/screening/${id}/send-consent`);
  },
  resendConsent: async (id: string): Promise<void> => {
    await apiClient.post(`/screening/${id}/resend-consent`);
  },
  cancelRequest: async (id: string): Promise<void> => {
    await apiClient.delete(`/screening/${id}`);
  },
  downloadReport: async (id: string, reportType: string): Promise<Blob> => {
    const response = await apiClient.get(`/screening/${id}/report/${reportType}`, {
      responseType: 'blob'
    });
    return response.data;
  },
  refreshReport: async (id: string): Promise<void> => {
    await apiClient.post(`/screening/${id}/refresh`);
  }
};

const statusConfig = {
  pending_consent: { label: 'Pending Consent', color: 'bg-amber-100 text-amber-700', icon: Clock },
  consent_received: { label: 'Consent Received', color: 'bg-blue-100 text-blue-700', icon: CheckCircle },
  in_progress: { label: 'In Progress', color: 'bg-violet-100 text-violet-700', icon: Loader2 },
  completed: { label: 'Completed', color: 'bg-emerald-100 text-emerald-700', icon: CheckCircle },
  expired: { label: 'Expired', color: 'bg-gray-100 text-gray-500', icon: Clock },
  failed: { label: 'Failed', color: 'bg-red-100 text-red-700', icon: XCircle }
};

const recommendationConfig = {
  approve: { label: 'Approve', color: 'bg-emerald-100 text-emerald-700', description: 'All checks passed' },
  conditional: { label: 'Conditional', color: 'bg-amber-100 text-amber-700', description: 'Review conditions apply' },
  decline: { label: 'Decline', color: 'bg-red-100 text-red-700', description: 'Does not meet criteria' },
  review: { label: 'Manual Review', color: 'bg-blue-100 text-blue-700', description: 'Requires manual review' }
};

const reportTypeConfig = {
  credit: { label: 'Credit Report', icon: CreditCard, color: 'text-blue-600' },
  criminal: { label: 'Criminal Background', icon: Scale, color: 'text-violet-600' },
  eviction: { label: 'Eviction History', icon: Home, color: 'text-amber-600' },
  employment: { label: 'Employment Verification', icon: Briefcase, color: 'text-emerald-600' },
  rental_history: { label: 'Rental History', icon: Building, color: 'text-pink-600' }
};

export const TenantScreeningIntegration: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [requests, setRequests] = useState<ScreeningRequest[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRequest, setSelectedRequest] = useState<ScreeningRequest | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    loadRequests();
  }, [statusFilter]);

  const loadRequests = async () => {
    try {
      setLoading(true);
      const data = await screeningApi.getRequests(
        statusFilter !== 'all' ? statusFilter : undefined
      );
      setRequests(data);
    } catch (error) {
      showToast('Failed to load screening requests', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSendConsent = async (request: ScreeningRequest) => {
    try {
      await screeningApi.sendConsent(request.id);
      showToast('Consent request sent', 'success');
      loadRequests();
    } catch (error) {
      showToast('Failed to send consent', 'error');
    }
  };

  const handleResendConsent = async (request: ScreeningRequest) => {
    try {
      await screeningApi.resendConsent(request.id);
      showToast('Consent request resent', 'success');
    } catch (error) {
      showToast('Failed to resend consent', 'error');
    }
  };

  const handleCancel = async (request: ScreeningRequest) => {
    if (!confirm('Cancel this screening request?')) return;
    
    try {
      await screeningApi.cancelRequest(request.id);
      showToast('Request cancelled', 'success');
      loadRequests();
    } catch (error) {
      showToast('Failed to cancel request', 'error');
    }
  };

  const filteredRequests = requests.filter(req => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        req.applicant_name.toLowerCase().includes(query) ||
        req.property_name.toLowerCase().includes(query) ||
        req.applicant_email.toLowerCase().includes(query)
      );
    }
    return true;
  });

  const stats = {
    total: requests.length,
    pending: requests.filter(r => ['pending_consent', 'consent_received', 'in_progress'].includes(r.status)).length,
    completed: requests.filter(r => r.status === 'completed').length,
    approved: requests.filter(r => r.overall_recommendation === 'approve').length,
    declined: requests.filter(r => r.overall_recommendation === 'decline').length
  };

  if (loading && requests.length === 0) {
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
          <h1 className="text-2xl font-bold text-gray-900">Tenant Screening</h1>
          <p className="text-gray-500 mt-1">Background checks and applicant verification</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
        >
          <Shield size={18} />
          New Screening
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-5 gap-4">
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-sm text-gray-500">Total Requests</p>
          <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-sm text-gray-500">In Progress</p>
          <p className="text-2xl font-bold text-blue-600">{stats.pending}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-sm text-gray-500">Completed</p>
          <p className="text-2xl font-bold text-emerald-600">{stats.completed}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-sm text-gray-500">Approved</p>
          <p className="text-2xl font-bold text-emerald-600">{stats.approved}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-sm text-gray-500">Declined</p>
          <p className="text-2xl font-bold text-red-600">{stats.declined}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-4">
        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search applicants..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>

          <div className="flex items-center gap-2">
            {['all', 'pending_consent', 'in_progress', 'completed'].map(status => (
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

      {/* Requests Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Applicant</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Property</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Package</th>
              <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Status</th>
              <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Risk Score</th>
              <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Recommendation</th>
              <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filteredRequests.map(request => {
              const status = statusConfig[request.status];
              const StatusIcon = status.icon;
              const recommendation = request.overall_recommendation 
                ? recommendationConfig[request.overall_recommendation]
                : null;

              return (
                <tr key={request.id} className="hover:bg-gray-50">
                  <td className="px-4 py-4">
                    <div>
                      <p className="font-medium text-gray-900">{request.applicant_name}</p>
                      <p className="text-sm text-gray-500">{request.applicant_email}</p>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <p className="text-gray-900">{request.property_name}</p>
                    <p className="text-sm text-gray-500">Unit {request.unit_number}</p>
                  </td>
                  <td className="px-4 py-4">
                    <Badge className="bg-gray-100 text-gray-700 capitalize">
                      {request.report_type}
                    </Badge>
                  </td>
                  <td className="px-4 py-4 text-center">
                    <Badge className={status.color}>
                      <StatusIcon size={14} className={`mr-1 ${request.status === 'in_progress' ? 'animate-spin' : ''}`} />
                      {status.label}
                    </Badge>
                  </td>
                  <td className="px-4 py-4 text-center">
                    {request.risk_score !== undefined ? (
                      <div className="flex items-center justify-center">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold ${
                          request.risk_score >= 70 ? 'bg-emerald-500' :
                          request.risk_score >= 50 ? 'bg-amber-500' :
                          'bg-red-500'
                        }`}>
                          {request.risk_score}
                        </div>
                      </div>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                  <td className="px-4 py-4 text-center">
                    {recommendation ? (
                      <Badge className={recommendation.color}>{recommendation.label}</Badge>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center justify-end gap-2">
                      {request.status === 'pending_consent' && (
                        <button
                          onClick={() => handleSendConsent(request)}
                          className="px-3 py-1.5 text-sm bg-violet-600 text-white rounded-lg hover:bg-violet-700 flex items-center gap-1"
                        >
                          <Send size={14} />
                          Send
                        </button>
                      )}
                      <button
                        onClick={() => setSelectedRequest(request)}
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

        {filteredRequests.length === 0 && (
          <div className="text-center py-12">
            <Shield className="mx-auto text-gray-300 mb-4" size={48} />
            <h3 className="font-semibold text-gray-900">No Screening Requests</h3>
            <p className="text-gray-500 mt-1">Create a new screening request to get started</p>
          </div>
        )}
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <CreateScreeningModal
          onClose={() => setShowCreateModal(false)}
          onCreated={() => {
            setShowCreateModal(false);
            loadRequests();
          }}
        />
      )}

      {/* Detail Modal */}
      {selectedRequest && (
        <ScreeningDetailModal
          request={selectedRequest}
          onClose={() => setSelectedRequest(null)}
          onResendConsent={() => handleResendConsent(selectedRequest)}
          onCancel={() => {
            handleCancel(selectedRequest);
            setSelectedRequest(null);
          }}
          onRefreshed={loadRequests}
        />
      )}
    </div>
  );
};

// Create Screening Modal
interface CreateScreeningModalProps {
  onClose: () => void;
  onCreated: () => void;
}

const CreateScreeningModal: React.FC<CreateScreeningModalProps> = ({ onClose, onCreated }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    applicant_name: '',
    applicant_email: '',
    applicant_phone: '',
    application_id: '',
    property_id: '',
    unit_number: '',
    report_type: 'standard' as const
  });

  const packagePricing = {
    basic: { price: 25, reports: ['credit'] },
    standard: { price: 45, reports: ['credit', 'criminal', 'eviction'] },
    comprehensive: { price: 75, reports: ['credit', 'criminal', 'eviction', 'employment', 'rental_history'] }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      await screeningApi.createRequest(formData);
      showToast('Screening request created', 'success');
      onCreated();
    } catch (error) {
      showToast('Failed to create screening request', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="New Screening Request" size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Applicant Name *
            </label>
            <input
              type="text"
              value={formData.applicant_name}
              onChange={(e) => setFormData(prev => ({ ...prev, applicant_name: e.target.value }))}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email *
            </label>
            <input
              type="email"
              value={formData.applicant_email}
              onChange={(e) => setFormData(prev => ({ ...prev, applicant_email: e.target.value }))}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Phone
            </label>
            <input
              type="tel"
              value={formData.applicant_phone}
              onChange={(e) => setFormData(prev => ({ ...prev, applicant_phone: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Application ID
            </label>
            <input
              type="text"
              value={formData.application_id}
              onChange={(e) => setFormData(prev => ({ ...prev, application_id: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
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
              Unit Number *
            </label>
            <input
              type="text"
              value={formData.unit_number}
              onChange={(e) => setFormData(prev => ({ ...prev, unit_number: e.target.value }))}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Screening Package *
          </label>
          <div className="grid grid-cols-3 gap-4">
            {Object.entries(packagePricing).map(([key, pkg]) => (
              <label
                key={key}
                className={`p-4 border-2 rounded-lg cursor-pointer transition ${
                  formData.report_type === key
                    ? 'border-violet-500 bg-violet-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <input
                  type="radio"
                  name="report_type"
                  value={key}
                  checked={formData.report_type === key}
                  onChange={() => setFormData(prev => ({ ...prev, report_type: key as any }))}
                  className="hidden"
                />
                <div className="text-center">
                  <p className="font-semibold text-gray-900 capitalize">{key}</p>
                  <p className="text-2xl font-bold text-violet-600 my-2">${pkg.price}</p>
                  <div className="text-xs text-gray-500 space-y-1">
                    {pkg.reports.map(r => (
                      <p key={r} className="flex items-center justify-center gap-1">
                        <CheckCircle size={12} className="text-emerald-500" />
                        {reportTypeConfig[r as keyof typeof reportTypeConfig].label}
                      </p>
                    ))}
                  </div>
                </div>
              </label>
            ))}
          </div>
        </div>

        <div className="p-4 bg-blue-50 rounded-lg flex items-start gap-3">
          <Info className="text-blue-500 flex-shrink-0 mt-0.5" size={18} />
          <div className="text-sm text-blue-700">
            <p className="font-medium">Consent Required</p>
            <p className="mt-1">
              An email will be sent to the applicant requesting their consent before the screening begins.
              Results typically arrive within 24-48 hours after consent is received.
            </p>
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
            Create & Send Consent
          </button>
        </div>
      </form>
    </Modal>
  );
};

// Screening Detail Modal
interface ScreeningDetailModalProps {
  request: ScreeningRequest;
  onClose: () => void;
  onResendConsent: () => void;
  onCancel: () => void;
  onRefreshed: () => void;
}

const ScreeningDetailModal: React.FC<ScreeningDetailModalProps> = ({
  request,
  onClose,
  onResendConsent,
  onCancel,
  onRefreshed
}) => {
  const { showToast } = useToast();
  const [expandedReport, setExpandedReport] = useState<string | null>(null);

  const status = statusConfig[request.status];
  const StatusIcon = status.icon;
  const recommendation = request.overall_recommendation 
    ? recommendationConfig[request.overall_recommendation]
    : null;

  const handleDownload = async (reportType: string) => {
    try {
      const blob = await screeningApi.downloadReport(request.id, reportType);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${request.applicant_name}-${reportType}-report.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      showToast('Failed to download report', 'error');
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Screening Details" size="xl">
      <div className="space-y-6 max-h-[70vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between p-4 bg-gray-50 rounded-lg">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">{request.applicant_name}</h3>
            <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
              <span className="flex items-center gap-1">
                <Mail size={14} />
                {request.applicant_email}
              </span>
              {request.applicant_phone && (
                <span className="flex items-center gap-1">
                  <Phone size={14} />
                  {request.applicant_phone}
                </span>
              )}
            </div>
            <p className="text-sm text-gray-500 mt-1">
              {request.property_name} - Unit {request.unit_number}
            </p>
          </div>
          <Badge className={status.color}>
            <StatusIcon size={14} className="mr-1" />
            {status.label}
          </Badge>
        </div>

        {/* Recommendation Card */}
        {recommendation && (
          <div className={`p-4 rounded-lg ${
            request.overall_recommendation === 'approve' ? 'bg-emerald-50' :
            request.overall_recommendation === 'decline' ? 'bg-red-50' :
            'bg-amber-50'
          }`}>
            <div className="flex items-center justify-between">
              <div>
                <Badge className={recommendation.color}>{recommendation.label}</Badge>
                <p className={`text-sm mt-1 ${
                  request.overall_recommendation === 'approve' ? 'text-emerald-700' :
                  request.overall_recommendation === 'decline' ? 'text-red-700' :
                  'text-amber-700'
                }`}>
                  {recommendation.description}
                </p>
              </div>
              {request.risk_score !== undefined && (
                <div className="text-center">
                  <p className="text-sm text-gray-500">Risk Score</p>
                  <div className={`w-16 h-16 rounded-full flex items-center justify-center text-white text-2xl font-bold ${
                    request.risk_score >= 70 ? 'bg-emerald-500' :
                    request.risk_score >= 50 ? 'bg-amber-500' :
                    'bg-red-500'
                  }`}>
                    {request.risk_score}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Timeline */}
        <div className="p-4 border rounded-lg">
          <h4 className="font-medium text-gray-900 mb-3">Timeline</h4>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <CheckCircle className="text-emerald-500" size={18} />
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">Request Created</p>
                <p className="text-xs text-gray-500">
                  {format(parseISO(request.created_at), 'MMM d, yyyy h:mm a')}
                </p>
              </div>
            </div>
            {request.consent_sent_at && (
              <div className="flex items-center gap-3">
                <CheckCircle className="text-emerald-500" size={18} />
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">Consent Sent</p>
                  <p className="text-xs text-gray-500">
                    {format(parseISO(request.consent_sent_at), 'MMM d, yyyy h:mm a')}
                  </p>
                </div>
              </div>
            )}
            {request.consent_received_at && (
              <div className="flex items-center gap-3">
                <CheckCircle className="text-emerald-500" size={18} />
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">Consent Received</p>
                  <p className="text-xs text-gray-500">
                    {format(parseISO(request.consent_received_at), 'MMM d, yyyy h:mm a')}
                  </p>
                </div>
              </div>
            )}
            {request.completed_at && (
              <div className="flex items-center gap-3">
                <CheckCircle className="text-emerald-500" size={18} />
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">Screening Completed</p>
                  <p className="text-xs text-gray-500">
                    {format(parseISO(request.completed_at), 'MMM d, yyyy h:mm a')}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Reports */}
        {request.reports && request.reports.length > 0 && (
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Screening Reports</h4>
            <div className="space-y-3">
              {request.reports.map(report => {
                const config = reportTypeConfig[report.type];
                const Icon = config.icon;
                const isExpanded = expandedReport === report.id;

                return (
                  <div key={report.id} className="border rounded-lg overflow-hidden">
                    <button
                      onClick={() => setExpandedReport(isExpanded ? null : report.id)}
                      className="w-full p-4 flex items-center justify-between hover:bg-gray-50"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg bg-gray-100 ${config.color}`}>
                          <Icon size={20} />
                        </div>
                        <div className="text-left">
                          <p className="font-medium text-gray-900">{config.label}</p>
                          {report.summary && (
                            <p className="text-sm text-gray-500">{report.summary}</p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        {report.result && (
                          <Badge className={
                            report.result === 'pass' ? 'bg-emerald-100 text-emerald-700' :
                            report.result === 'fail' ? 'bg-red-100 text-red-700' :
                            'bg-amber-100 text-amber-700'
                          }>
                            {report.result === 'pass' ? 'Pass' : report.result === 'fail' ? 'Fail' : 'Review'}
                          </Badge>
                        )}
                        {report.status === 'pending' && (
                          <Loader2 className="animate-spin text-violet-500" size={18} />
                        )}
                        {isExpanded ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                      </div>
                    </button>

                    {isExpanded && report.details && (
                      <div className="p-4 border-t bg-gray-50">
                        {/* Credit Report Details */}
                        {report.type === 'credit' && (
                          <CreditReportView details={report.details as CreditReportDetails} />
                        )}
                        
                        {/* Criminal Report Details */}
                        {report.type === 'criminal' && (
                          <CriminalReportView details={report.details as CriminalReportDetails} />
                        )}
                        
                        {/* Eviction Report Details */}
                        {report.type === 'eviction' && (
                          <EvictionReportView details={report.details as EvictionReportDetails} />
                        )}

                        {/* Flags */}
                        {report.flags && report.flags.length > 0 && (
                          <div className="mt-4 pt-4 border-t">
                            <h5 className="font-medium text-gray-900 mb-2">Flags</h5>
                            <div className="space-y-2">
                              {report.flags.map((flag, i) => (
                                <div
                                  key={i}
                                  className={`p-3 rounded-lg flex items-start gap-3 ${
                                    flag.severity === 'high' ? 'bg-red-50' :
                                    flag.severity === 'medium' ? 'bg-amber-50' :
                                    'bg-blue-50'
                                  }`}
                                >
                                  <Flag className={
                                    flag.severity === 'high' ? 'text-red-500' :
                                    flag.severity === 'medium' ? 'text-amber-500' :
                                    'text-blue-500'
                                  } size={16} />
                                  <div>
                                    <p className="font-medium text-gray-900">{flag.category}</p>
                                    <p className="text-sm text-gray-600">{flag.description}</p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        <div className="mt-4 pt-4 border-t flex justify-end">
                          <button
                            onClick={() => handleDownload(report.type)}
                            className="px-3 py-1.5 text-sm text-violet-600 hover:bg-violet-50 rounded-lg flex items-center gap-1"
                          >
                            <Download size={14} />
                            Download Full Report
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-between pt-4 border-t">
          <div className="flex items-center gap-2">
            {request.status === 'pending_consent' && (
              <button
                onClick={onResendConsent}
                className="px-4 py-2 text-violet-600 hover:bg-violet-50 rounded-lg flex items-center gap-2"
              >
                <Send size={16} />
                Resend Consent
              </button>
            )}
            {['pending_consent', 'consent_received'].includes(request.status) && (
              <button
                onClick={onCancel}
                className="px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg"
              >
                Cancel Request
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

// Credit Report View
const CreditReportView: React.FC<{ details: CreditReportDetails }> = ({ details }) => {
  const scoreColor = details.score >= 700 ? 'text-emerald-600' : 
                     details.score >= 650 ? 'text-amber-600' : 'text-red-600';

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-4">
        <div className="text-center p-4 bg-white rounded-lg">
          <p className="text-sm text-gray-500">Credit Score</p>
          <p className={`text-3xl font-bold ${scoreColor}`}>{details.score}</p>
          <p className="text-xs text-gray-400">{details.score_range.min}-{details.score_range.max}</p>
        </div>
        <div className="text-center p-4 bg-white rounded-lg">
          <p className="text-sm text-gray-500">Credit Utilization</p>
          <p className="text-3xl font-bold text-gray-900">{details.credit_utilization}%</p>
        </div>
        <div className="text-center p-4 bg-white rounded-lg">
          <p className="text-sm text-gray-500">Open Accounts</p>
          <p className="text-3xl font-bold text-gray-900">{details.accounts.open}</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div className="bg-white p-3 rounded">
          <p className="text-gray-500">Payment History</p>
          <p className="font-medium">On-time: {details.payment_history.on_time}%</p>
        </div>
        <div className="bg-white p-3 rounded">
          <p className="text-gray-500">Collections</p>
          <p className="font-medium">{details.collections.count} (${details.collections.total_amount})</p>
        </div>
      </div>
    </div>
  );
};

// Criminal Report View
const CriminalReportView: React.FC<{ details: CriminalReportDetails }> = ({ details }) => {
  return (
    <div>
      {!details.records_found ? (
        <div className="text-center py-4">
          <CheckCircle className="mx-auto text-emerald-500 mb-2" size={32} />
          <p className="text-emerald-700 font-medium">No Criminal Records Found</p>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-sm text-red-600 font-medium">{details.record_count} record(s) found</p>
          {details.records.map((record, i) => (
            <div key={i} className="p-3 bg-white rounded-lg">
              <p className="font-medium text-gray-900">{record.offense}</p>
              <div className="text-sm text-gray-500 mt-1 space-y-1">
                <p>Type: {record.type}</p>
                <p>Date: {record.date}</p>
                <p>Jurisdiction: {record.jurisdiction}</p>
                <p>Disposition: {record.disposition}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// Eviction Report View
const EvictionReportView: React.FC<{ details: EvictionReportDetails }> = ({ details }) => {
  return (
    <div>
      {!details.records_found ? (
        <div className="text-center py-4">
          <CheckCircle className="mx-auto text-emerald-500 mb-2" size={32} />
          <p className="text-emerald-700 font-medium">No Eviction Records Found</p>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-sm text-red-600 font-medium">{details.record_count} record(s) found</p>
          {details.records.map((record, i) => (
            <div key={i} className="p-3 bg-white rounded-lg">
              <p className="font-medium text-gray-900">Case #{record.case_number}</p>
              <div className="text-sm text-gray-500 mt-1 space-y-1">
                <p>Filed: {record.filing_date}</p>
                <p>Court: {record.court}</p>
                <p>Outcome: {record.outcome}</p>
                {record.amount && <p>Amount: ${record.amount}</p>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TenantScreeningIntegration;
