// Screening Results Component
// src/features/screening/ScreeningResults.tsx

import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Shield,
  CheckCircle,
  XCircle,
  AlertTriangle,
  User,
  Building,
  Calendar,
  DollarSign,
  FileText,
  Download,
  ChevronRight,
  Loader2,
  Clock,
  CreditCard,
  Home,
  Briefcase,
  Phone,
  Mail,
  MapPin,
  AlertCircle,
  TrendingUp,
  TrendingDown
} from 'lucide-react';
import { format } from 'date-fns';
import { leasingApi } from '../../api/leasingApi';
import { formatCurrency } from '../../utils/formatters';
import { useToast } from '../../hooks/useToast';
import { Badge } from '../../components/common';
import { ProgressRing } from '../../components/charts';

interface ScreeningReport {
  id: string;
  application_id: string;
  applicant: {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    phone: string;
    ssn_last4: string;
    date_of_birth: string;
  };
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  overall_recommendation: 'approve' | 'conditional' | 'deny' | 'review';
  overall_score: number;
  credit_report?: {
    score: number;
    score_range: string;
    accounts: number;
    delinquent_accounts: number;
    collections: number;
    bankruptcies: number;
    judgments: number;
    monthly_debt: number;
    debt_to_income: number;
    recommendation: string;
  };
  criminal_report?: {
    status: 'clear' | 'records_found';
    records_count: number;
    felonies: number;
    misdemeanors: number;
    sex_offender: boolean;
    recommendation: string;
    records?: {
      type: string;
      offense: string;
      date: string;
      jurisdiction: string;
      disposition: string;
    }[];
  };
  eviction_report?: {
    status: 'clear' | 'records_found';
    records_count: number;
    recommendation: string;
    records?: {
      date: string;
      jurisdiction: string;
      plaintiff: string;
      outcome: string;
      amount?: number;
    }[];
  };
  employment_verification?: {
    verified: boolean;
    employer: string;
    position: string;
    start_date: string;
    income_verified: boolean;
    annual_income: number;
    monthly_income: number;
  };
  rental_history?: {
    verified: boolean;
    current_landlord: string;
    current_rent: number;
    move_in_date: string;
    payment_history: 'excellent' | 'good' | 'fair' | 'poor';
    would_rent_again: boolean;
    notes?: string;
  }[];
  identity_verification?: {
    verified: boolean;
    method: string;
    verified_at: string;
  };
  income_to_rent_ratio: number;
  completed_at?: string;
  created_at: string;
}

const recommendationConfig: Record<string, { color: string; bg: string; icon: React.ElementType; label: string }> = {
  approve: { color: 'text-emerald-700', bg: 'bg-emerald-100', icon: CheckCircle, label: 'Recommended' },
  conditional: { color: 'text-amber-700', bg: 'bg-amber-100', icon: AlertTriangle, label: 'Conditional' },
  deny: { color: 'text-red-700', bg: 'bg-red-100', icon: XCircle, label: 'Not Recommended' },
  review: { color: 'text-blue-700', bg: 'bg-blue-100', icon: AlertCircle, label: 'Manual Review' }
};

const scoreColor = (score: number): string => {
  if (score >= 750) return '#10b981';
  if (score >= 700) return '#3b82f6';
  if (score >= 650) return '#f59e0b';
  if (score >= 600) return '#f97316';
  return '#ef4444';
};

export const ScreeningResults: React.FC = () => {
  const { applicationId } = useParams<{ applicationId: string }>();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [report, setReport] = useState<ScreeningReport | null>(null);

  useEffect(() => {
    loadReport();
  }, [applicationId]);

  const loadReport = async () => {
    try {
      setLoading(true);
      const data = await leasingApi.getScreeningReport(applicationId!);
      setReport(data);
    } catch (error) {
      showToast('Failed to load screening report', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadReport = async () => {
    try {
      const blob = await leasingApi.downloadScreeningReport(applicationId!);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `screening-report-${applicationId}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      showToast('Failed to download report', 'error');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="animate-spin text-violet-600" size={32} />
      </div>
    );
  }

  if (!report) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Shield className="mx-auto text-gray-300 mb-4" size={48} />
          <p className="text-gray-500">Screening report not found</p>
        </div>
      </div>
    );
  }

  const recommendation = recommendationConfig[report.overall_recommendation] || recommendationConfig.review;
  const RecommendationIcon = recommendation.icon;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
              <Link to="/applications" className="hover:text-violet-600">Applications</Link>
              <ChevronRight size={16} />
              <Link to={`/applications/${applicationId}`} className="hover:text-violet-600">
                Application Details
              </Link>
              <ChevronRight size={16} />
              <span>Screening Results</span>
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Screening Report</h1>
          </div>
          <button
            onClick={handleDownloadReport}
            className="px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 flex items-center gap-2"
          >
            <Download size={18} />
            Download PDF
          </button>
        </div>

        {/* Applicant & Recommendation Summary */}
        <div className="grid grid-cols-3 gap-6 mb-8">
          {/* Applicant Info */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Applicant</h2>
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center">
                <User className="text-gray-500" size={32} />
              </div>
              <div>
                <p className="text-lg font-semibold text-gray-900">
                  {report.applicant.first_name} {report.applicant.last_name}
                </p>
                <p className="text-sm text-gray-500">SSN: ***-**-{report.applicant.ssn_last4}</p>
              </div>
            </div>
            <div className="space-y-2 text-sm">
              <p className="flex items-center gap-2 text-gray-600">
                <Mail size={16} className="text-gray-400" />
                {report.applicant.email}
              </p>
              <p className="flex items-center gap-2 text-gray-600">
                <Phone size={16} className="text-gray-400" />
                {report.applicant.phone}
              </p>
              <p className="flex items-center gap-2 text-gray-600">
                <Calendar size={16} className="text-gray-400" />
                DOB: {format(new Date(report.applicant.date_of_birth), 'MMM d, yyyy')}
              </p>
            </div>
          </div>

          {/* Overall Score */}
          <div className="bg-white rounded-xl shadow-sm p-6 text-center">
            <h2 className="font-semibold text-gray-900 mb-4">Overall Score</h2>
            <ProgressRing
              value={report.overall_score}
              max={100}
              size={120}
              strokeWidth={12}
              color={scoreColor(report.credit_report?.score || 0)}
              label={`${report.overall_score}`}
              sublabel="/ 100"
            />
            <p className="text-sm text-gray-500 mt-4">
              Income to Rent: {report.income_to_rent_ratio.toFixed(1)}x
            </p>
          </div>

          {/* Recommendation */}
          <div className={`rounded-xl shadow-sm p-6 ${recommendation.bg}`}>
            <h2 className={`font-semibold ${recommendation.color} mb-4`}>Recommendation</h2>
            <div className="flex items-center gap-3 mb-4">
              <RecommendationIcon className={recommendation.color} size={32} />
              <span className={`text-2xl font-bold ${recommendation.color}`}>
                {recommendation.label}
              </span>
            </div>
            <p className={`text-sm ${recommendation.color} opacity-80`}>
              {report.overall_recommendation === 'approve' && 'Applicant meets all screening criteria.'}
              {report.overall_recommendation === 'conditional' && 'Applicant may require additional deposit or guarantor.'}
              {report.overall_recommendation === 'deny' && 'Applicant does not meet minimum criteria.'}
              {report.overall_recommendation === 'review' && 'Manual review recommended before decision.'}
            </p>
          </div>
        </div>

        {/* Credit Report */}
        {report.credit_report && (
          <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-semibold text-gray-900 flex items-center gap-2">
                <CreditCard className="text-gray-400" size={20} />
                Credit Report
              </h2>
              <Badge 
                variant={report.credit_report.score >= 700 ? 'success' : report.credit_report.score >= 650 ? 'warning' : 'error'}
              >
                Score: {report.credit_report.score}
              </Badge>
            </div>
            <div className="grid grid-cols-4 gap-6">
              <div>
                <p className="text-sm text-gray-500">Credit Score</p>
                <p className="text-2xl font-bold" style={{ color: scoreColor(report.credit_report.score) }}>
                  {report.credit_report.score}
                </p>
                <p className="text-xs text-gray-400">{report.credit_report.score_range}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Accounts</p>
                <p className="text-2xl font-bold text-gray-900">{report.credit_report.accounts}</p>
                <p className="text-xs text-gray-400">{report.credit_report.delinquent_accounts} delinquent</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Collections</p>
                <p className={`text-2xl font-bold ${report.credit_report.collections > 0 ? 'text-red-600' : 'text-gray-900'}`}>
                  {report.credit_report.collections}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Bankruptcies</p>
                <p className={`text-2xl font-bold ${report.credit_report.bankruptcies > 0 ? 'text-red-600' : 'text-gray-900'}`}>
                  {report.credit_report.bankruptcies}
                </p>
              </div>
            </div>
            <div className="mt-6 pt-6 border-t grid grid-cols-3 gap-6">
              <div>
                <p className="text-sm text-gray-500">Monthly Debt</p>
                <p className="font-semibold text-gray-900">{formatCurrency(report.credit_report.monthly_debt)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Debt-to-Income</p>
                <p className={`font-semibold ${report.credit_report.debt_to_income > 40 ? 'text-red-600' : 'text-gray-900'}`}>
                  {report.credit_report.debt_to_income}%
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Recommendation</p>
                <p className="font-semibold text-gray-900">{report.credit_report.recommendation}</p>
              </div>
            </div>
          </div>
        )}

        {/* Criminal Report */}
        {report.criminal_report && (
          <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-semibold text-gray-900 flex items-center gap-2">
                <Shield className="text-gray-400" size={20} />
                Criminal Background
              </h2>
              <Badge variant={report.criminal_report.status === 'clear' ? 'success' : 'warning'}>
                {report.criminal_report.status === 'clear' ? 'Clear' : `${report.criminal_report.records_count} Records`}
              </Badge>
            </div>
            {report.criminal_report.status === 'clear' ? (
              <div className="flex items-center gap-3 p-4 bg-emerald-50 rounded-lg">
                <CheckCircle className="text-emerald-600" size={24} />
                <p className="text-emerald-700">No criminal records found</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-4 gap-6 mb-6">
                  <div>
                    <p className="text-sm text-gray-500">Total Records</p>
                    <p className="text-2xl font-bold text-gray-900">{report.criminal_report.records_count}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Felonies</p>
                    <p className={`text-2xl font-bold ${report.criminal_report.felonies > 0 ? 'text-red-600' : 'text-gray-900'}`}>
                      {report.criminal_report.felonies}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Misdemeanors</p>
                    <p className="text-2xl font-bold text-gray-900">{report.criminal_report.misdemeanors}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Sex Offender</p>
                    <p className={`text-2xl font-bold ${report.criminal_report.sex_offender ? 'text-red-600' : 'text-emerald-600'}`}>
                      {report.criminal_report.sex_offender ? 'Yes' : 'No'}
                    </p>
                  </div>
                </div>
                {report.criminal_report.records && (
                  <div className="space-y-3">
                    {report.criminal_report.records.map((record, idx) => (
                      <div key={idx} className="p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center justify-between mb-1">
                          <span className={`text-sm font-medium ${record.type === 'felony' ? 'text-red-600' : 'text-amber-600'}`}>
                            {record.type.toUpperCase()}
                          </span>
                          <span className="text-sm text-gray-500">{record.date}</span>
                        </div>
                        <p className="font-medium text-gray-900">{record.offense}</p>
                        <p className="text-sm text-gray-500">{record.jurisdiction} • {record.disposition}</p>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* Eviction Report */}
        {report.eviction_report && (
          <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-semibold text-gray-900 flex items-center gap-2">
                <Home className="text-gray-400" size={20} />
                Eviction History
              </h2>
              <Badge variant={report.eviction_report.status === 'clear' ? 'success' : 'warning'}>
                {report.eviction_report.status === 'clear' ? 'Clear' : `${report.eviction_report.records_count} Records`}
              </Badge>
            </div>
            {report.eviction_report.status === 'clear' ? (
              <div className="flex items-center gap-3 p-4 bg-emerald-50 rounded-lg">
                <CheckCircle className="text-emerald-600" size={24} />
                <p className="text-emerald-700">No eviction records found</p>
              </div>
            ) : (
              <div className="space-y-3">
                {report.eviction_report.records?.map((record, idx) => (
                  <div key={idx} className="p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium text-gray-900">{record.plaintiff}</span>
                      <span className="text-sm text-gray-500">{record.date}</span>
                    </div>
                    <p className="text-sm text-gray-500">
                      {record.jurisdiction} • {record.outcome}
                      {record.amount && ` • ${formatCurrency(record.amount)}`}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Employment Verification */}
        {report.employment_verification && (
          <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-semibold text-gray-900 flex items-center gap-2">
                <Briefcase className="text-gray-400" size={20} />
                Employment Verification
              </h2>
              <Badge variant={report.employment_verification.verified ? 'success' : 'warning'}>
                {report.employment_verification.verified ? 'Verified' : 'Pending'}
              </Badge>
            </div>
            <div className="grid grid-cols-4 gap-6">
              <div>
                <p className="text-sm text-gray-500">Employer</p>
                <p className="font-semibold text-gray-900">{report.employment_verification.employer}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Position</p>
                <p className="font-semibold text-gray-900">{report.employment_verification.position}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Start Date</p>
                <p className="font-semibold text-gray-900">
                  {format(new Date(report.employment_verification.start_date), 'MMM yyyy')}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Monthly Income</p>
                <p className="font-semibold text-gray-900">
                  {formatCurrency(report.employment_verification.monthly_income)}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Report Footer */}
        <div className="bg-gray-100 rounded-xl p-4 text-center text-sm text-gray-500">
          <p>Report generated on {report.completed_at ? format(new Date(report.completed_at), 'MMMM d, yyyy h:mm a') : 'In Progress'}</p>
          <p className="mt-1">This report is confidential and for authorized personnel only.</p>
        </div>
      </div>
    </div>
  );
};

export default ScreeningResults;
