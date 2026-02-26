// Reporting Dashboard
// Built-in and custom reports, scheduling, exports
// frontend/src/features/reports/ReportingDashboard.tsx

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  FileText,
  Download,
  Calendar,
  Clock,
  Filter,
  Search,
  Plus,
  ChevronRight,
  BarChart3,
  DollarSign,
  Users,
  Home,
  Wrench,
  TrendingUp,
  Building2,
  Mail,
  CheckCircle,
  Play,
} from 'lucide-react';
import { format } from 'date-fns';
import api from '../../services/api';

interface ReportDefinition {
  id: string;
  name: string;
  category: string;
  description: string;
}

interface ScheduledReport {
  id: string;
  report_name: string;
  frequency: string;
  next_run: string;
  recipients: string[];
  active: boolean;
}

const REPORT_CATEGORIES = [
  { id: 'financial', name: 'Financial', icon: DollarSign, color: 'text-green-600', bgColor: 'bg-green-100' },
  { id: 'operations', name: 'Operations', icon: Building2, color: 'text-blue-600', bgColor: 'bg-blue-100' },
  { id: 'leasing', name: 'Leasing', icon: Users, color: 'text-purple-600', bgColor: 'bg-purple-100' },
  { id: 'maintenance', name: 'Maintenance', icon: Wrench, color: 'text-orange-600', bgColor: 'bg-orange-100' },
  { id: 'occupancy', name: 'Occupancy', icon: Home, color: 'text-cyan-600', bgColor: 'bg-cyan-100' },
  { id: 'marketing', name: 'Marketing', icon: TrendingUp, color: 'text-pink-600', bgColor: 'bg-pink-100' },
];

export default function ReportingDashboard() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedReport, setSelectedReport] = useState<ReportDefinition | null>(null);
  const [showRunModal, setShowRunModal] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'library' | 'scheduled' | 'history'>('library');

  // Report parameters
  const [dateRange, setDateRange] = useState({
    start: format(new Date(new Date().setDate(1)), 'yyyy-MM-dd'),
    end: format(new Date(), 'yyyy-MM-dd'),
  });
  const [selectedProperty, setSelectedProperty] = useState<string>('all');
  const [outputFormat, setOutputFormat] = useState<'json' | 'excel' | 'pdf'>('excel');

  const queryClient = useQueryClient();

  // Fetch available reports
  const { data: reports } = useQuery<ReportDefinition[]>({
    queryKey: ['report-definitions'],
    queryFn: () => api.get('/reports/definitions').then((res) => res.data),
  });

  // Fetch scheduled reports
  const { data: scheduledReports } = useQuery<ScheduledReport[]>({
    queryKey: ['scheduled-reports'],
    queryFn: () => api.get('/reports/scheduled').then((res) => res.data),
  });

  // Fetch report history
  const { data: reportHistory } = useQuery({
    queryKey: ['report-history'],
    queryFn: () => api.get('/reports/history').then((res) => res.data),
  });

  // Fetch properties for filter
  const { data: properties } = useQuery({
    queryKey: ['properties-list'],
    queryFn: () => api.get('/properties').then((res) => res.data),
  });

  // Run report mutation
  const runReportMutation = useMutation({
    mutationFn: (params: any) => api.post(`/reports/${params.reportId}/run`, params),
    onSuccess: (response) => {
      // Handle download
      if (response.data.download_url) {
        window.open(response.data.download_url, '_blank');
      }
      setShowRunModal(false);
      queryClient.invalidateQueries({ queryKey: ['report-history'] });
    },
  });

  // Schedule report mutation
  const scheduleReportMutation = useMutation({
    mutationFn: (params: any) => api.post('/reports/schedule', params),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scheduled-reports'] });
      setShowScheduleModal(false);
    },
  });

  const filteredReports = reports?.filter((report) => {
    const matchesCategory = selectedCategory === 'all' || report.category === selectedCategory;
    const matchesSearch = report.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          report.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleRunReport = () => {
    if (!selectedReport) return;
    runReportMutation.mutate({
      reportId: selectedReport.id,
      start_date: dateRange.start,
      end_date: dateRange.end,
      property_id: selectedProperty !== 'all' ? selectedProperty : undefined,
      format: outputFormat,
    });
  };

  const getCategoryConfig = (categoryId: string) => {
    return REPORT_CATEGORIES.find((c) => c.id === categoryId) || REPORT_CATEGORIES[0];
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-700 to-slate-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold">Reports</h1>
              <p className="mt-1 text-slate-300">
                Generate, schedule, and export reports
              </p>
            </div>
            <button
              onClick={() => setShowScheduleModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg text-slate-700 hover:bg-slate-100 transition"
            >
              <Calendar size={18} />
              Schedule Report
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <div className="border-b border-gray-200 mb-6">
          <nav className="flex gap-8">
            {[
              { id: 'library', label: 'Report Library', icon: FileText },
              { id: 'scheduled', label: 'Scheduled', icon: Clock },
              { id: 'history', label: 'History', icon: BarChart3 },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 pb-4 text-sm font-medium border-b-2 transition ${
                  activeTab === tab.id
                    ? 'border-slate-700 text-slate-700'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <tab.icon size={16} />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {activeTab === 'library' && (
          <>
            {/* Filters */}
            <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex-1 min-w-[200px]">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    <input
                      type="text"
                      placeholder="Search reports..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-slate-500"
                    />
                  </div>
                </div>

                <div className="flex gap-2 flex-wrap">
                  <button
                    onClick={() => setSelectedCategory('all')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                      selectedCategory === 'all'
                        ? 'bg-slate-700 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    All
                  </button>
                  {REPORT_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                        selectedCategory === cat.id
                          ? 'bg-slate-700 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Reports Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredReports?.map((report) => {
                const category = getCategoryConfig(report.category);
                const CategoryIcon = category.icon;

                return (
                  <div
                    key={report.id}
                    className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition cursor-pointer"
                    onClick={() => {
                      setSelectedReport(report);
                      setShowRunModal(true);
                    }}
                  >
                    <div className="flex items-start gap-4">
                      <div className={`w-12 h-12 rounded-lg ${category.bgColor} flex items-center justify-center`}>
                        <CategoryIcon className={category.color} size={24} />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900">{report.name}</h3>
                        <p className="text-sm text-gray-500 mt-1">{report.description}</p>
                        <span className={`inline-block mt-2 text-xs font-medium px-2 py-1 rounded ${category.bgColor} ${category.color}`}>
                          {category.name}
                        </span>
                      </div>
                      <ChevronRight className="text-gray-400" size={20} />
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {activeTab === 'scheduled' && (
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Scheduled Reports</h3>
            </div>
            {scheduledReports?.length === 0 ? (
              <div className="p-12 text-center text-gray-500">
                <Clock size={48} className="mx-auto mb-4 text-gray-300" />
                <p>No scheduled reports yet</p>
                <button
                  onClick={() => setShowScheduleModal(true)}
                  className="mt-4 text-slate-600 font-medium hover:text-slate-700"
                >
                  Schedule your first report →
                </button>
              </div>
            ) : (
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Report</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Frequency</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Recipients</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Next Run</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {scheduledReports?.map((schedule) => (
                    <tr key={schedule.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 font-medium text-gray-900">{schedule.report_name}</td>
                      <td className="px-6 py-4 text-gray-600 capitalize">{schedule.frequency}</td>
                      <td className="px-6 py-4 text-gray-600">{schedule.recipients.length} recipients</td>
                      <td className="px-6 py-4 text-gray-600">
                        {format(new Date(schedule.next_run), 'MMM d, yyyy h:mm a')}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                          schedule.active ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-600'
                        }`}>
                          {schedule.active ? (
                            <>
                              <CheckCircle size={12} />
                              Active
                            </>
                          ) : (
                            'Paused'
                          )}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button className="text-slate-600 hover:text-slate-700 font-medium text-sm">
                          Edit
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {activeTab === 'history' && (
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Report History</h3>
            </div>
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Report</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Generated By</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date Range</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Generated</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {reportHistory?.map((history: any) => (
                  <tr key={history.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-900">{history.report_name}</td>
                    <td className="px-6 py-4 text-gray-600">{history.generated_by_name || 'System'}</td>
                    <td className="px-6 py-4 text-gray-600">
                      {history.parameters?.start_date && history.parameters?.end_date
                        ? `${format(new Date(history.parameters.start_date), 'MMM d')} - ${format(new Date(history.parameters.end_date), 'MMM d, yyyy')}`
                        : '-'
                      }
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      {format(new Date(history.generated_at), 'MMM d, yyyy h:mm a')}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button className="text-slate-600 hover:text-slate-700 font-medium text-sm">
                        <Download size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Run Report Modal */}
      {showRunModal && selectedReport && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">{selectedReport.name}</h2>
              <p className="text-gray-500 mt-1">{selectedReport.description}</p>
            </div>

            <div className="p-6 space-y-4">
              {/* Date Range */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Date Range</label>
                <div className="flex gap-3">
                  <input
                    type="date"
                    value={dateRange.start}
                    onChange={(e) => setDateRange((prev) => ({ ...prev, start: e.target.value }))}
                    className="flex-1 border border-gray-300 rounded-lg px-3 py-2"
                  />
                  <span className="text-gray-500 self-center">to</span>
                  <input
                    type="date"
                    value={dateRange.end}
                    onChange={(e) => setDateRange((prev) => ({ ...prev, end: e.target.value }))}
                    className="flex-1 border border-gray-300 rounded-lg px-3 py-2"
                  />
                </div>
              </div>

              {/* Property Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Property</label>
                <select
                  value={selectedProperty}
                  onChange={(e) => setSelectedProperty(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                >
                  <option value="all">All Properties</option>
                  {properties?.map((p: any) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              {/* Output Format */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Format</label>
                <div className="flex gap-3">
                  {[
                    { id: 'excel', label: 'Excel' },
                    { id: 'pdf', label: 'PDF' },
                    { id: 'json', label: 'JSON' },
                  ].map((format) => (
                    <button
                      key={format.id}
                      onClick={() => setOutputFormat(format.id as any)}
                      className={`flex-1 py-2 rounded-lg border-2 text-sm font-medium transition ${
                        outputFormat === format.id
                          ? 'border-slate-700 bg-slate-50 text-slate-700'
                          : 'border-gray-200 text-gray-600 hover:border-gray-300'
                      }`}
                    >
                      {format.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 flex gap-3">
              <button
                onClick={() => setShowRunModal(false)}
                className="flex-1 py-3 rounded-lg border border-gray-300 text-gray-700 font-medium hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleRunReport}
                disabled={runReportMutation.isPending}
                className="flex-1 py-3 rounded-lg bg-slate-700 text-white font-medium hover:bg-slate-800 flex items-center justify-center gap-2"
              >
                {runReportMutation.isPending ? (
                  'Generating...'
                ) : (
                  <>
                    <Play size={18} />
                    Generate Report
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Schedule Modal */}
      {showScheduleModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">Schedule Report</h2>
            </div>

            <div className="p-6">
              <p className="text-gray-500">Report scheduling configuration coming soon...</p>
            </div>

            <div className="p-6 border-t border-gray-200">
              <button
                onClick={() => setShowScheduleModal(false)}
                className="w-full py-3 rounded-lg border border-gray-300 text-gray-700 font-medium hover:bg-gray-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
