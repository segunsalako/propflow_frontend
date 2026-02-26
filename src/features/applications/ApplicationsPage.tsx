// Applications List Page Component
// src/features/applications/ApplicationsPage.tsx

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FileCheck,
  Search,
  Filter,
  Plus,
  User,
  Building,
  Calendar,
  DollarSign,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  ChevronRight,
  Download,
  RefreshCw,
  Loader2,
  MoreVertical,
  Eye,
  Mail,
  Phone,
  Shield,
  FileText
} from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { leasingApi } from '../../api/leasingApi';
import { formatCurrency } from '../../utils/formatters';
import { useToast } from '../../hooks/useToast';
import { Badge } from '../../components/common';

interface Application {
  id: string;
  application_number: string;
  property_id: string;
  property_name: string;
  unit_id: string;
  unit_number: string;
  status: string;
  screening_status?: string;
  applicants: {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    phone: string;
    is_primary: boolean;
  }[];
  desired_move_in: string;
  desired_lease_term: number;
  monthly_income: number;
  application_fee_paid: boolean;
  submitted_at?: string;
  created_at: string;
  updated_at: string;
}

const statusConfig: Record<string, { color: string; bg: string; label: string; icon: React.ElementType }> = {
  draft: { color: 'text-gray-700', bg: 'bg-gray-100', label: 'Draft', icon: FileText },
  submitted: { color: 'text-blue-700', bg: 'bg-blue-100', label: 'Submitted', icon: Clock },
  in_review: { color: 'text-amber-700', bg: 'bg-amber-100', label: 'In Review', icon: Eye },
  pending_documents: { color: 'text-orange-700', bg: 'bg-orange-100', label: 'Pending Docs', icon: FileCheck },
  screening: { color: 'text-violet-700', bg: 'bg-violet-100', label: 'Screening', icon: Shield },
  approved: { color: 'text-emerald-700', bg: 'bg-emerald-100', label: 'Approved', icon: CheckCircle },
  conditionally_approved: { color: 'text-cyan-700', bg: 'bg-cyan-100', label: 'Conditional', icon: AlertTriangle },
  denied: { color: 'text-red-700', bg: 'bg-red-100', label: 'Denied', icon: XCircle },
  withdrawn: { color: 'text-gray-500', bg: 'bg-gray-100', label: 'Withdrawn', icon: XCircle }
};

const screeningStatusConfig: Record<string, { color: string; label: string }> = {
  pending: { color: 'text-amber-600', label: 'Pending' },
  in_progress: { color: 'text-blue-600', label: 'In Progress' },
  completed: { color: 'text-emerald-600', label: 'Completed' },
  failed: { color: 'text-red-600', label: 'Failed' }
};

export const ApplicationsPage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [applications, setApplications] = useState<Application[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [selectedApp, setSelectedApp] = useState<string | null>(null);

  useEffect(() => {
    loadApplications();
  }, [page, statusFilter]);

  const loadApplications = async () => {
    try {
      setLoading(true);
      const filters: any = {
        limit: 20,
        offset: (page - 1) * 20
      };
      if (statusFilter) filters.status = statusFilter;
      if (searchQuery) filters.search = searchQuery;
      
      const data = await leasingApi.getApplications(filters);
      setApplications(data.applications);
      setTotal(data.total);
    } catch (error) {
      showToast('Failed to load applications', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    loadApplications();
  };

  const handleApprove = async (id: string) => {
    try {
      await leasingApi.approveApplication(id);
      showToast('Application approved', 'success');
      loadApplications();
    } catch (error) {
      showToast('Failed to approve application', 'error');
    }
  };

  const handleDeny = async (id: string) => {
    try {
      await leasingApi.denyApplication(id, 'Application denied');
      showToast('Application denied', 'success');
      loadApplications();
    } catch (error) {
      showToast('Failed to deny application', 'error');
    }
  };

  const handleRequestScreening = async (id: string) => {
    try {
      await leasingApi.requestScreening(id);
      showToast('Screening requested', 'success');
      loadApplications();
    } catch (error) {
      showToast('Failed to request screening', 'error');
    }
  };

  // Stats
  const pendingCount = applications.filter(a => ['submitted', 'in_review', 'pending_documents'].includes(a.status)).length;
  const screeningCount = applications.filter(a => a.status === 'screening').length;
  const approvedCount = applications.filter(a => a.status === 'approved').length;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Applications</h1>
            <p className="text-gray-500 mt-1">Review and process rental applications</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={loadApplications}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
            >
              <RefreshCw size={20} />
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="p-2 bg-blue-100 rounded-lg">
                <FileCheck className="text-blue-600" size={20} />
              </div>
            </div>
            <p className="text-2xl font-bold text-gray-900">{total}</p>
            <p className="text-sm text-gray-500">Total Applications</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="p-2 bg-amber-100 rounded-lg">
                <Clock className="text-amber-600" size={20} />
              </div>
              {pendingCount > 0 && <Badge variant="warning">{pendingCount}</Badge>}
            </div>
            <p className="text-2xl font-bold text-gray-900">{pendingCount}</p>
            <p className="text-sm text-gray-500">Pending Review</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="p-2 bg-violet-100 rounded-lg w-fit mb-2">
              <Shield className="text-violet-600" size={20} />
            </div>
            <p className="text-2xl font-bold text-gray-900">{screeningCount}</p>
            <p className="text-sm text-gray-500">In Screening</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="p-2 bg-emerald-100 rounded-lg w-fit mb-2">
              <CheckCircle className="text-emerald-600" size={20} />
            </div>
            <p className="text-2xl font-bold text-gray-900">{approvedCount}</p>
            <p className="text-sm text-gray-500">Approved</p>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="bg-white rounded-xl shadow-sm mb-6">
          <div className="p-4 flex items-center gap-4">
            <form onSubmit={handleSearch} className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by applicant name, email, or property..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500"
              />
            </form>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500"
            >
              <option value="">All Status</option>
              <option value="submitted">Submitted</option>
              <option value="in_review">In Review</option>
              <option value="pending_documents">Pending Documents</option>
              <option value="screening">Screening</option>
              <option value="approved">Approved</option>
              <option value="denied">Denied</option>
            </select>
          </div>
        </div>

        {/* Applications List */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="animate-spin text-violet-600" size={32} />
            </div>
          ) : applications.length === 0 ? (
            <div className="text-center py-12">
              <FileCheck className="mx-auto text-gray-300 mb-4" size={48} />
              <p className="text-gray-500">No applications found</p>
            </div>
          ) : (
            <div className="divide-y">
              {applications.map(app => {
                const status = statusConfig[app.status] || statusConfig.draft;
                const StatusIcon = status.icon;
                const primaryApplicant = app.applicants.find(a => a.is_primary) || app.applicants[0];
                const screening = app.screening_status ? screeningStatusConfig[app.screening_status] : null;

                return (
                  <div
                    key={app.id}
                    className="p-4 hover:bg-gray-50 cursor-pointer"
                    onClick={() => navigate(`/applications/${app.id}`)}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
                          <User className="text-gray-500" size={24} />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-mono text-sm text-gray-500">#{app.application_number}</span>
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium ${status.bg} ${status.color}`}>
                              <StatusIcon size={12} />
                              {status.label}
                            </span>
                            {screening && (
                              <span className={`text-xs ${screening.color}`}>
                                Screening: {screening.label}
                              </span>
                            )}
                          </div>
                          <h3 className="font-medium text-gray-900">
                            {primaryApplicant?.first_name} {primaryApplicant?.last_name}
                            {app.applicants.length > 1 && (
                              <span className="text-gray-500 font-normal ml-1">
                                +{app.applicants.length - 1} co-applicant{app.applicants.length > 2 ? 's' : ''}
                              </span>
                            )}
                          </h3>
                          <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
                            <span className="flex items-center gap-1">
                              <Building size={14} />
                              {app.property_name} - Unit {app.unit_number}
                            </span>
                            <span className="flex items-center gap-1">
                              <Calendar size={14} />
                              Move-in: {format(new Date(app.desired_move_in), 'MMM d, yyyy')}
                            </span>
                            <span className="flex items-center gap-1">
                              <DollarSign size={14} />
                              Income: {formatCurrency(app.monthly_income)}/mo
                            </span>
                          </div>
                          <div className="flex items-center gap-3 mt-2 text-sm">
                            <a 
                              href={`mailto:${primaryApplicant?.email}`}
                              onClick={(e) => e.stopPropagation()}
                              className="text-gray-500 hover:text-violet-600 flex items-center gap-1"
                            >
                              <Mail size={14} />
                              {primaryApplicant?.email}
                            </a>
                            <a 
                              href={`tel:${primaryApplicant?.phone}`}
                              onClick={(e) => e.stopPropagation()}
                              className="text-gray-500 hover:text-violet-600 flex items-center gap-1"
                            >
                              <Phone size={14} />
                              {primaryApplicant?.phone}
                            </a>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="text-right mr-4">
                          <p className="text-sm text-gray-500">
                            {formatDistanceToNow(new Date(app.created_at), { addSuffix: true })}
                          </p>
                          {app.application_fee_paid && (
                            <Badge variant="success" size="sm">Fee Paid</Badge>
                          )}
                        </div>

                        {/* Quick Actions */}
                        {['submitted', 'in_review'].includes(app.status) && (
                          <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                            <button
                              onClick={() => handleRequestScreening(app.id)}
                              className="px-3 py-1.5 text-sm font-medium text-violet-600 border border-violet-200 rounded-lg hover:bg-violet-50"
                            >
                              Request Screening
                            </button>
                          </div>
                        )}
                        {app.status === 'screening' && app.screening_status === 'completed' && (
                          <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                            <button
                              onClick={() => handleApprove(app.id)}
                              className="px-3 py-1.5 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handleDeny(app.id)}
                              className="px-3 py-1.5 text-sm font-medium text-red-600 border border-red-200 rounded-lg hover:bg-red-50"
                            >
                              Deny
                            </button>
                          </div>
                        )}

                        <button className="p-2 hover:bg-gray-100 rounded-lg">
                          <ChevronRight size={20} className="text-gray-400" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Pagination */}
          {total > 20 && (
            <div className="px-6 py-4 border-t flex items-center justify-between">
              <p className="text-sm text-gray-500">
                Showing {(page - 1) * 20 + 1} to {Math.min(page * 20, total)} of {total} applications
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50"
                >
                  Previous
                </button>
                <button
                  onClick={() => setPage(p => p + 1)}
                  disabled={page * 20 >= total}
                  className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ApplicationsPage;
