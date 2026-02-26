// Tenant Screening Dashboard Component
// src/features/tenants/TenantScreening.tsx

import React, { useState, useEffect } from 'react';
import {
  UserCheck,
  FileSearch,
  Shield,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  CreditCard,
  Briefcase,
  Home,
  Phone,
  Mail,
  Loader2,
  Plus,
  Eye,
  Download,
  RefreshCw,
  TrendingUp,
  TrendingDown,
  ChevronRight
} from 'lucide-react';
import { format, parseISO, differenceInDays } from 'date-fns';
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
  requested_date: string;
  completed_date?: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  overall_recommendation: 'approve' | 'conditional' | 'deny' | null;
  credit_report?: CreditReport;
  background_check?: BackgroundCheck;
  eviction_report?: EvictionReport;
  income_verification?: IncomeVerification;
  rental_history?: RentalHistory;
  created_at: string;
}

interface CreditReport {
  score: number;
  score_rating: 'excellent' | 'good' | 'fair' | 'poor';
  total_accounts: number;
  open_accounts: number;
  total_debt: number;
  monthly_debt_payments: number;
  late_payments_30: number;
  late_payments_60: number;
  late_payments_90: number;
  collections: number;
  bankruptcies: number;
  inquiries_6_months: number;
}

interface BackgroundCheck {
  status: 'clear' | 'flagged';
  criminal_records: number;
  sex_offender: boolean;
  terrorist_watchlist: boolean;
  details?: Array<{
    type: string;
    date: string;
    description: string;
    disposition: string;
  }>;
}

interface EvictionReport {
  status: 'clear' | 'flagged';
  total_filings: number;
  judgments: number;
  details?: Array<{
    date: string;
    court: string;
    outcome: string;
    amount?: number;
  }>;
}

interface IncomeVerification {
  verified: boolean;
  annual_income: number;
  monthly_income: number;
  employer_name?: string;
  employment_length_months?: number;
  income_to_rent_ratio: number;
  income_sources: Array<{
    source: string;
    amount: number;
    frequency: string;
  }>;
}

interface RentalHistory {
  total_years: number;
  landlord_references: Array<{
    property_name: string;
    landlord_name: string;
    landlord_phone: string;
    dates: string;
    rent_amount: number;
    payment_history: 'excellent' | 'good' | 'fair' | 'poor';
    would_rent_again: boolean;
    notes?: string;
  }>;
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
  createRequest: async (applicationId: string): Promise<ScreeningRequest> => {
    const response = await apiClient.post('/screening', { application_id: applicationId });
    return response.data;
  },
  refreshReport: async (id: string, reportType: string): Promise<void> => {
    await apiClient.post(`/screening/${id}/refresh`, { report_type: reportType });
  },
  downloadReport: async (id: string): Promise<Blob> => {
    const response = await apiClient.get(`/screening/${id}/download`, { responseType: 'blob' });
    return response.data;
  }
};

const statusConfig = {
  pending: { label: 'Pending', color: 'bg-gray-100 text-gray-700', icon: Clock },
  processing: { label: 'Processing', color: 'bg-blue-100 text-blue-700', icon: Loader2 },
  completed: { label: 'Completed', color: 'bg-emerald-100 text-emerald-700', icon: CheckCircle },
  failed: { label: 'Failed', color: 'bg-red-100 text-red-700', icon: XCircle }
};

const recommendationConfig = {
  approve: { label: 'Recommended', color: 'bg-emerald-100 text-emerald-700', icon: CheckCircle },
  conditional: { label: 'Conditional', color: 'bg-amber-100 text-amber-700', icon: AlertTriangle },
  deny: { label: 'Not Recommended', color: 'bg-red-100 text-red-700', icon: XCircle }
};

const creditScoreRating = (score: number): { rating: string; color: string } => {
  if (score >= 750) return { rating: 'Excellent', color: 'text-emerald-600' };
  if (score >= 700) return { rating: 'Good', color: 'text-blue-600' };
  if (score >= 650) return { rating: 'Fair', color: 'text-amber-600' };
  return { rating: 'Poor', color: 'text-red-600' };
};

export const TenantScreening: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [requests, setRequests] = useState<ScreeningRequest[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedRequest, setSelectedRequest] = useState<ScreeningRequest | null>(null);

  useEffect(() => {
    loadRequests();
  }, [statusFilter]);

  const loadRequests = async () => {
    try {
      setLoading(true);
      const data = await screeningApi.getRequests(statusFilter !== 'all' ? statusFilter : undefined);
      setRequests(data);
    } catch (error) {
      showToast('Failed to load screening requests', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadReport = async (request: ScreeningRequest) => {
    try {
      const blob = await screeningApi.downloadReport(request.id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `screening-report-${request.applicant_name.replace(/\s+/g, '-')}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      showToast('Failed to download report', 'error');
    }
  };

  const stats = {
    total: requests.length,
    pending: requests.filter(r => r.status === 'pending' || r.status === 'processing').length,
    completed: requests.filter(r => r.status === 'completed').length,
    approved: requests.filter(r => r.overall_recommendation === 'approve').length,
    denied: requests.filter(r => r.overall_recommendation === 'deny').length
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
          <h1 className="text-2xl font-bold text-gray-900">Tenant Screening</h1>
          <p className="text-gray-500 mt-1">Background checks and credit reports</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-5 gap-4">
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
          <p className="text-sm text-gray-500">Total Requests</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-2xl font-bold text-blue-600">{stats.pending}</p>
          <p className="text-sm text-gray-500">In Progress</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-2xl font-bold text-emerald-600">{stats.completed}</p>
          <p className="text-sm text-gray-500">Completed</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-2xl font-bold text-emerald-600">{stats.approved}</p>
          <p className="text-sm text-gray-500">Recommended</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-2xl font-bold text-red-600">{stats.denied}</p>
          <p className="text-sm text-gray-500">Not Recommended</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2">
        {['all', 'pending', 'processing', 'completed'].map(status => (
          <button
            key={status}
            onClick={() => setStatusFilter(status)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              statusFilter === status
                ? 'bg-violet-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {status === 'all' ? 'All' : statusConfig[status as keyof typeof statusConfig]?.label}
          </button>
        ))}
      </div>

      {/* Requests List */}
      <div className="space-y-4">
        {requests.map(request => {
          const status = statusConfig[request.status];
          const StatusIcon = status.icon;
          const recommendation = request.overall_recommendation 
            ? recommendationConfig[request.overall_recommendation]
            : null;

          return (
            <div
              key={request.id}
              className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition cursor-pointer"
              onClick={() => setSelectedRequest(request)}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-violet-100 rounded-xl">
                    <UserCheck className="text-violet-600" size={24} />
                  </div>
                  <div>
                    <div className="flex items-center gap-3">
                      <h3 className="font-semibold text-gray-900">{request.applicant_name}</h3>
                      <Badge className={status.color}>
                        <StatusIcon size={14} className={`mr-1 ${request.status === 'processing' ? 'animate-spin' : ''}`} />
                        {status.label}
                      </Badge>
                      {recommendation && (
                        <Badge className={recommendation.color}>
                          <recommendation.icon size={14} className="mr-1" />
                          {recommendation.label}
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                      <span className="flex items-center gap-1">
                        <Mail size={14} />
                        {request.applicant_email}
                      </span>
                      <span className="flex items-center gap-1">
                        <Home size={14} />
                        {request.property_name} - Unit {request.unit_number}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {request.credit_report && (
                    <div className="text-center px-4 py-2 bg-gray-50 rounded-lg">
                      <p className={`text-2xl font-bold ${creditScoreRating(request.credit_report.score).color}`}>
                        {request.credit_report.score}
                      </p>
                      <p className="text-xs text-gray-500">Credit Score</p>
                    </div>
                  )}
                  {request.status === 'completed' && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDownloadReport(request);
                      }}
                      className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
                    >
                      <Download size={18} />
                    </button>
                  )}
                  <ChevronRight className="text-gray-400" size={20} />
                </div>
              </div>

              {/* Report Summary */}
              {request.status === 'completed' && (
                <div className="mt-4 pt-4 border-t grid grid-cols-5 gap-4">
                  <div className="text-center">
                    <div className={`inline-flex items-center justify-center w-8 h-8 rounded-full mb-1 ${
                      request.credit_report && request.credit_report.score >= 650
                        ? 'bg-emerald-100 text-emerald-600'
                        : 'bg-red-100 text-red-600'
                    }`}>
                      <CreditCard size={16} />
                    </div>
                    <p className="text-xs text-gray-500">Credit</p>
                  </div>
                  <div className="text-center">
                    <div className={`inline-flex items-center justify-center w-8 h-8 rounded-full mb-1 ${
                      request.background_check?.status === 'clear'
                        ? 'bg-emerald-100 text-emerald-600'
                        : 'bg-red-100 text-red-600'
                    }`}>
                      <Shield size={16} />
                    </div>
                    <p className="text-xs text-gray-500">Background</p>
                  </div>
                  <div className="text-center">
                    <div className={`inline-flex items-center justify-center w-8 h-8 rounded-full mb-1 ${
                      request.eviction_report?.status === 'clear'
                        ? 'bg-emerald-100 text-emerald-600'
                        : 'bg-red-100 text-red-600'
                    }`}>
                      <Home size={16} />
                    </div>
                    <p className="text-xs text-gray-500">Eviction</p>
                  </div>
                  <div className="text-center">
                    <div className={`inline-flex items-center justify-center w-8 h-8 rounded-full mb-1 ${
                      request.income_verification?.verified
                        ? 'bg-emerald-100 text-emerald-600'
                        : 'bg-amber-100 text-amber-600'
                    }`}>
                      <Briefcase size={16} />
                    </div>
                    <p className="text-xs text-gray-500">Income</p>
                  </div>
                  <div className="text-center">
                    <div className={`inline-flex items-center justify-center w-8 h-8 rounded-full mb-1 ${
                      (request.rental_history?.total_years || 0) >= 2
                        ? 'bg-emerald-100 text-emerald-600'
                        : 'bg-amber-100 text-amber-600'
                    }`}>
                      <FileSearch size={16} />
                    </div>
                    <p className="text-xs text-gray-500">History</p>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {requests.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center">
          <FileSearch className="mx-auto text-gray-300 mb-4" size={48} />
          <h3 className="font-semibold text-gray-900">No Screening Requests</h3>
          <p className="text-gray-500 mt-1">Screening requests will appear here when applications are submitted</p>
        </div>
      )}

      {/* Detail Modal */}
      {selectedRequest && (
        <ScreeningDetailModal
          request={selectedRequest}
          onClose={() => setSelectedRequest(null)}
          onDownload={() => handleDownloadReport(selectedRequest)}
        />
      )}
    </div>
  );
};

// Screening Detail Modal
interface ScreeningDetailModalProps {
  request: ScreeningRequest;
  onClose: () => void;
  onDownload: () => void;
}

const ScreeningDetailModal: React.FC<ScreeningDetailModalProps> = ({
  request,
  onClose,
  onDownload
}) => {
  const [activeTab, setActiveTab] = useState<'credit' | 'background' | 'eviction' | 'income' | 'history'>('credit');

  const recommendation = request.overall_recommendation 
    ? recommendationConfig[request.overall_recommendation]
    : null;

  return (
    <Modal isOpen={true} onClose={onClose} title="Screening Report" size="xl">
      <div className="space-y-6">
        {/* Applicant Info */}
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">{request.applicant_name}</h3>
            <p className="text-sm text-gray-500">
              {request.property_name} - Unit {request.unit_number}
            </p>
          </div>
          {recommendation && (
            <Badge className={recommendation.color} size="lg">
              <recommendation.icon size={16} className="mr-2" />
              {recommendation.label}
            </Badge>
          )}
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 border-b overflow-x-auto">
          {[
            { id: 'credit', label: 'Credit Report', icon: CreditCard },
            { id: 'background', label: 'Background', icon: Shield },
            { id: 'eviction', label: 'Eviction', icon: Home },
            { id: 'income', label: 'Income', icon: Briefcase },
            { id: 'history', label: 'Rental History', icon: FileSearch }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2 text-sm font-medium border-b-2 -mb-px whitespace-nowrap transition ${
                activeTab === tab.id
                  ? 'border-violet-600 text-violet-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <tab.icon size={16} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Credit Report Tab */}
        {activeTab === 'credit' && request.credit_report && (
          <div className="space-y-6">
            <div className="flex items-center justify-center">
              <div className="text-center">
                <div className={`text-5xl font-bold ${creditScoreRating(request.credit_report.score).color}`}>
                  {request.credit_report.score}
                </div>
                <p className="text-gray-500 mt-1">
                  {creditScoreRating(request.credit_report.score).rating}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-4">
              <div className="p-4 bg-gray-50 rounded-lg text-center">
                <p className="text-2xl font-bold text-gray-900">{request.credit_report.open_accounts}</p>
                <p className="text-sm text-gray-500">Open Accounts</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg text-center">
                <p className="text-2xl font-bold text-gray-900">
                  ${request.credit_report.total_debt.toLocaleString()}
                </p>
                <p className="text-sm text-gray-500">Total Debt</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg text-center">
                <p className="text-2xl font-bold text-gray-900">
                  ${request.credit_report.monthly_debt_payments.toLocaleString()}
                </p>
                <p className="text-sm text-gray-500">Monthly Payments</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg text-center">
                <p className="text-2xl font-bold text-gray-900">{request.credit_report.collections}</p>
                <p className="text-sm text-gray-500">Collections</p>
              </div>
            </div>

            <div className="p-4 border rounded-lg">
              <h4 className="font-medium text-gray-900 mb-3">Payment History</h4>
              <div className="grid grid-cols-3 gap-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">30 Days Late</span>
                  <span className={`font-medium ${request.credit_report.late_payments_30 > 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
                    {request.credit_report.late_payments_30}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">60 Days Late</span>
                  <span className={`font-medium ${request.credit_report.late_payments_60 > 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
                    {request.credit_report.late_payments_60}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">90+ Days Late</span>
                  <span className={`font-medium ${request.credit_report.late_payments_90 > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                    {request.credit_report.late_payments_90}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Background Check Tab */}
        {activeTab === 'background' && request.background_check && (
          <div className="space-y-4">
            <div className={`p-6 rounded-lg text-center ${
              request.background_check.status === 'clear' ? 'bg-emerald-50' : 'bg-red-50'
            }`}>
              {request.background_check.status === 'clear' ? (
                <>
                  <CheckCircle className="mx-auto text-emerald-600 mb-2" size={48} />
                  <p className="text-lg font-semibold text-emerald-800">Background Check Clear</p>
                  <p className="text-sm text-emerald-600">No criminal records found</p>
                </>
              ) : (
                <>
                  <AlertTriangle className="mx-auto text-red-600 mb-2" size={48} />
                  <p className="text-lg font-semibold text-red-800">Records Found</p>
                  <p className="text-sm text-red-600">{request.background_check.criminal_records} record(s) found</p>
                </>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className={`p-4 rounded-lg ${request.background_check.sex_offender ? 'bg-red-50' : 'bg-emerald-50'}`}>
                <p className="font-medium">Sex Offender Registry</p>
                <p className={request.background_check.sex_offender ? 'text-red-600' : 'text-emerald-600'}>
                  {request.background_check.sex_offender ? 'Match Found' : 'Clear'}
                </p>
              </div>
              <div className={`p-4 rounded-lg ${request.background_check.terrorist_watchlist ? 'bg-red-50' : 'bg-emerald-50'}`}>
                <p className="font-medium">Terrorist Watchlist</p>
                <p className={request.background_check.terrorist_watchlist ? 'text-red-600' : 'text-emerald-600'}>
                  {request.background_check.terrorist_watchlist ? 'Match Found' : 'Clear'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Income Tab */}
        {activeTab === 'income' && request.income_verification && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="p-4 bg-gray-50 rounded-lg text-center">
                <p className="text-2xl font-bold text-gray-900">
                  ${request.income_verification.annual_income.toLocaleString()}
                </p>
                <p className="text-sm text-gray-500">Annual Income</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg text-center">
                <p className="text-2xl font-bold text-gray-900">
                  ${request.income_verification.monthly_income.toLocaleString()}
                </p>
                <p className="text-sm text-gray-500">Monthly Income</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg text-center">
                <p className={`text-2xl font-bold ${
                  request.income_verification.income_to_rent_ratio >= 3 ? 'text-emerald-600' : 'text-amber-600'
                }`}>
                  {request.income_verification.income_to_rent_ratio.toFixed(1)}x
                </p>
                <p className="text-sm text-gray-500">Income-to-Rent Ratio</p>
              </div>
            </div>

            {request.income_verification.employer_name && (
              <div className="p-4 border rounded-lg">
                <h4 className="font-medium text-gray-900 mb-2">Employment</h4>
                <p className="text-gray-700">{request.income_verification.employer_name}</p>
                {request.income_verification.employment_length_months && (
                  <p className="text-sm text-gray-500">
                    {Math.floor(request.income_verification.employment_length_months / 12)} years, {request.income_verification.employment_length_months % 12} months
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* Rental History Tab */}
        {activeTab === 'history' && request.rental_history && (
          <div className="space-y-4">
            <div className="p-4 bg-gray-50 rounded-lg text-center">
              <p className="text-3xl font-bold text-gray-900">{request.rental_history.total_years}</p>
              <p className="text-gray-500">Years of Rental History</p>
            </div>

            <div className="space-y-3">
              {request.rental_history.landlord_references.map((ref, index) => (
                <div key={index} className="p-4 border rounded-lg">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium text-gray-900">{ref.property_name}</p>
                      <p className="text-sm text-gray-500">{ref.dates}</p>
                      <p className="text-sm text-gray-500">${ref.rent_amount}/mo</p>
                    </div>
                    <div className="text-right">
                      <Badge className={
                        ref.payment_history === 'excellent' ? 'bg-emerald-100 text-emerald-700' :
                        ref.payment_history === 'good' ? 'bg-blue-100 text-blue-700' :
                        ref.payment_history === 'fair' ? 'bg-amber-100 text-amber-700' :
                        'bg-red-100 text-red-700'
                      }>
                        {ref.payment_history} payments
                      </Badge>
                      <p className={`text-sm mt-1 ${ref.would_rent_again ? 'text-emerald-600' : 'text-red-600'}`}>
                        {ref.would_rent_again ? '✓ Would rent again' : '✗ Would not rent again'}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Eviction Tab */}
        {activeTab === 'eviction' && request.eviction_report && (
          <div className={`p-6 rounded-lg text-center ${
            request.eviction_report.status === 'clear' ? 'bg-emerald-50' : 'bg-red-50'
          }`}>
            {request.eviction_report.status === 'clear' ? (
              <>
                <CheckCircle className="mx-auto text-emerald-600 mb-2" size={48} />
                <p className="text-lg font-semibold text-emerald-800">No Eviction Records</p>
                <p className="text-sm text-emerald-600">Clean eviction history</p>
              </>
            ) : (
              <>
                <AlertTriangle className="mx-auto text-red-600 mb-2" size={48} />
                <p className="text-lg font-semibold text-red-800">Eviction Records Found</p>
                <p className="text-sm text-red-600">
                  {request.eviction_report.total_filings} filing(s), {request.eviction_report.judgments} judgment(s)
                </p>
              </>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-between pt-4 border-t">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            Close
          </button>
          <button
            onClick={onDownload}
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
          >
            <Download size={16} />
            Download Full Report
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default TenantScreening;
