// Application Management Dashboard
// Rental applications, screening, approvals
// frontend/src/features/applications/ApplicationsDashboard.tsx

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Users,
  FileText,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  Search,
  Filter,
  Download,
  ChevronRight,
  Eye,
  Play,
  CreditCard,
  Shield,
  Home,
  Briefcase,
  Phone,
  Mail,
  Calendar,
  DollarSign,
  Star,
  ThumbsUp,
  ThumbsDown,
} from 'lucide-react';
import { format } from 'date-fns';
import api from '../../services/api';

interface Application {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  property_name: string;
  unit_number: string;
  monthly_income: number;
  desired_move_in: string;
  status: string;
  recommendation: string;
  created_at: string;
  screening_results?: any[];
}

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; icon: any }> = {
  draft: { label: 'Draft', color: 'text-gray-600', bg: 'bg-gray-100', icon: FileText },
  submitted: { label: 'Submitted', color: 'text-blue-600', bg: 'bg-blue-100', icon: Clock },
  pending_payment: { label: 'Pending Payment', color: 'text-yellow-600', bg: 'bg-yellow-100', icon: CreditCard },
  screening_in_progress: { label: 'Screening', color: 'text-purple-600', bg: 'bg-purple-100', icon: Shield },
  pending_review: { label: 'Pending Review', color: 'text-orange-600', bg: 'bg-orange-100', icon: Eye },
  approved: { label: 'Approved', color: 'text-green-600', bg: 'bg-green-100', icon: CheckCircle },
  approved_with_conditions: { label: 'Approved w/ Conditions', color: 'text-green-600', bg: 'bg-green-100', icon: CheckCircle },
  denied: { label: 'Denied', color: 'text-red-600', bg: 'bg-red-100', icon: XCircle },
  withdrawn: { label: 'Withdrawn', color: 'text-gray-600', bg: 'bg-gray-100', icon: XCircle },
};

export default function ApplicationsDashboard() {
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  const queryClient = useQueryClient();

  // Fetch applications
  const { data: applications, isLoading } = useQuery<Application[]>({
    queryKey: ['applications', selectedStatus, searchQuery],
    queryFn: () =>
      api.get('/applications', {
        params: {
          status: selectedStatus !== 'all' ? selectedStatus : undefined,
          search: searchQuery || undefined,
        },
      }).then((res) => res.data.applications || res.data),
  });

  // Fetch stats
  const { data: stats } = useQuery({
    queryKey: ['application-stats'],
    queryFn: () => api.get('/applications/stats').then((res) => res.data),
  });

  // Start screening mutation
  const startScreeningMutation = useMutation({
    mutationFn: (applicationId: string) =>
      api.post(`/screening/applications/${applicationId}/screen`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applications'] });
    },
  });

  // Approve mutation
  const approveMutation = useMutation({
    mutationFn: ({ id, conditions }: { id: string; conditions?: string[] }) =>
      api.post(`/screening/applications/${id}/approve`, { conditions }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applications'] });
      setShowDetailModal(false);
    },
  });

  // Deny mutation
  const denyMutation = useMutation({
    mutationFn: ({ id, reasons }: { id: string; reasons: string[] }) =>
      api.post(`/screening/applications/${id}/deny`, { reasons }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applications'] });
      setShowDetailModal(false);
    },
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount || 0);
  };

  const getIncomeRatio = (income: number, rent: number) => {
    return rent > 0 ? (income / rent).toFixed(1) : '-';
  };

  const openApplicationDetail = (app: Application) => {
    setSelectedApplication(app);
    setShowDetailModal(true);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold">Applications</h1>
              <p className="mt-1 text-indigo-100">
                Manage rental applications and screening
              </p>
            </div>
            <button className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg text-indigo-600 hover:bg-indigo-50 transition">
              <Download size={18} />
              Export
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            { label: 'Total', value: stats?.total || 0, color: 'bg-gray-100', textColor: 'text-gray-600' },
            { label: 'Pending Review', value: stats?.pending_review || 0, color: 'bg-orange-100', textColor: 'text-orange-600' },
            { label: 'Screening', value: stats?.screening || 0, color: 'bg-purple-100', textColor: 'text-purple-600' },
            { label: 'Approved', value: stats?.approved || 0, color: 'bg-green-100', textColor: 'text-green-600' },
            { label: 'Denied', value: stats?.denied || 0, color: 'bg-red-100', textColor: 'text-red-600' },
          ].map((stat) => (
            <div key={stat.label} className="bg-white rounded-xl shadow-sm p-4">
              <p className="text-sm text-gray-500">{stat.label}</p>
              <p className={`text-2xl font-bold ${stat.textColor}`}>{stat.value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters */}
        <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex-1 min-w-[200px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Search by name, email, or property..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
            </div>

            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500"
            >
              <option value="all">All Statuses</option>
              {Object.entries(STATUS_CONFIG).map(([key, config]) => (
                <option key={key} value={key}>
                  {config.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Applications List */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Applicant
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Property / Unit
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Income
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Move-In
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Recommendation
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Submitted
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {isLoading ? (
                  <tr>
                    <td colSpan={8} className="px-6 py-12 text-center text-gray-500">
                      Loading applications...
                    </td>
                  </tr>
                ) : applications?.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-6 py-12 text-center text-gray-500">
                      No applications found
                    </td>
                  </tr>
                ) : (
                  applications?.map((app) => {
                    const statusConfig = STATUS_CONFIG[app.status] || STATUS_CONFIG.draft;
                    const StatusIcon = statusConfig.icon;

                    return (
                      <tr key={app.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div>
                            <p className="font-medium text-gray-900">
                              {app.first_name} {app.last_name}
                            </p>
                            <p className="text-sm text-gray-500">{app.email}</p>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div>
                            <p className="text-gray-900">{app.property_name}</p>
                            <p className="text-sm text-gray-500">Unit {app.unit_number}</p>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-gray-900">
                            {formatCurrency(app.monthly_income)}/mo
                          </p>
                        </td>
                        <td className="px-6 py-4 text-gray-600">
                          {app.desired_move_in
                            ? format(new Date(app.desired_move_in), 'MMM d, yyyy')
                            : '-'}
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${statusConfig.bg} ${statusConfig.color}`}
                          >
                            <StatusIcon size={14} />
                            {statusConfig.label}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          {app.recommendation ? (
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${
                                app.recommendation === 'approve'
                                  ? 'bg-green-100 text-green-600'
                                  : app.recommendation === 'deny'
                                  ? 'bg-red-100 text-red-600'
                                  : 'bg-yellow-100 text-yellow-600'
                              }`}
                            >
                              {app.recommendation === 'approve' && <ThumbsUp size={14} />}
                              {app.recommendation === 'deny' && <ThumbsDown size={14} />}
                              {app.recommendation === 'review' && <Eye size={14} />}
                              {app.recommendation}
                            </span>
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-gray-500 text-sm">
                          {format(new Date(app.created_at), 'MMM d, yyyy')}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {app.status === 'submitted' && (
                              <button
                                onClick={() => startScreeningMutation.mutate(app.id)}
                                className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg"
                                title="Start Screening"
                              >
                                <Play size={16} />
                              </button>
                            )}
                            <button
                              onClick={() => openApplicationDetail(app)}
                              className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg"
                              title="View Details"
                            >
                              <Eye size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Detail Modal */}
      {showDetailModal && selectedApplication && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 sticky top-0 bg-white">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    {selectedApplication.first_name} {selectedApplication.last_name}
                  </h2>
                  <p className="text-gray-500">
                    {selectedApplication.property_name} - Unit {selectedApplication.unit_number}
                  </p>
                </div>
                <button
                  onClick={() => setShowDetailModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                >
                  <XCircle size={24} />
                </button>
              </div>
            </div>

            <div className="p-6">
              {/* Applicant Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-4">Contact Information</h3>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <Mail className="text-gray-400" size={18} />
                      <span>{selectedApplication.email}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Phone className="text-gray-400" size={18} />
                      <span>{selectedApplication.phone}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Calendar className="text-gray-400" size={18} />
                      <span>
                        Desired Move-In:{' '}
                        {selectedApplication.desired_move_in
                          ? format(new Date(selectedApplication.desired_move_in), 'MMM d, yyyy')
                          : 'Not specified'}
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900 mb-4">Financial Information</h3>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <DollarSign className="text-gray-400" size={18} />
                      <span>
                        Monthly Income: {formatCurrency(selectedApplication.monthly_income)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Screening Results */}
              {selectedApplication.screening_results && selectedApplication.screening_results.length > 0 && (
                <div className="mb-8">
                  <h3 className="font-semibold text-gray-900 mb-4">Screening Results</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {selectedApplication.screening_results.map((result: any) => (
                      <div
                        key={result.id}
                        className="bg-gray-50 rounded-lg p-4"
                      >
                        <p className="text-sm text-gray-500 mb-1">
                          {result.check_type.replace('_', ' ').toUpperCase()}
                        </p>
                        {result.score && (
                          <p className="text-2xl font-bold text-gray-900">{result.score}</p>
                        )}
                        <p
                          className={`text-sm font-medium ${
                            result.status === 'completed' ? 'text-green-600' : 'text-yellow-600'
                          }`}
                        >
                          {result.status}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recommendation */}
              {selectedApplication.recommendation && (
                <div
                  className={`mb-8 p-4 rounded-lg ${
                    selectedApplication.recommendation === 'approve'
                      ? 'bg-green-50 border border-green-200'
                      : selectedApplication.recommendation === 'deny'
                      ? 'bg-red-50 border border-red-200'
                      : 'bg-yellow-50 border border-yellow-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {selectedApplication.recommendation === 'approve' && (
                      <ThumbsUp className="text-green-600" size={24} />
                    )}
                    {selectedApplication.recommendation === 'deny' && (
                      <ThumbsDown className="text-red-600" size={24} />
                    )}
                    {selectedApplication.recommendation === 'review' && (
                      <Eye className="text-yellow-600" size={24} />
                    )}
                    <div>
                      <p className="font-semibold capitalize">
                        Recommendation: {selectedApplication.recommendation}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Actions */}
              {selectedApplication.status === 'pending_review' && (
                <div className="flex gap-4">
                  <button
                    onClick={() =>
                      approveMutation.mutate({ id: selectedApplication.id })
                    }
                    className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700"
                  >
                    <CheckCircle size={20} />
                    Approve
                  </button>
                  <button
                    onClick={() =>
                      denyMutation.mutate({
                        id: selectedApplication.id,
                        reasons: ['Did not meet screening criteria'],
                      })
                    }
                    className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700"
                  >
                    <XCircle size={20} />
                    Deny
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
