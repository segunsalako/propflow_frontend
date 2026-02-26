// Reports Dashboard Page
// src/features/reports/ReportsDashboard.tsx

import React, { useState, useEffect } from 'react';
import {
  FileText,
  Download,
  Calendar,
  Filter,
  ChevronRight,
  Building,
  DollarSign,
  Users,
  Home,
  Wrench,
  TrendingUp,
  Clock,
  Mail,
  Loader2,
  RefreshCw,
  Settings,
  Plus,
  Star,
  Search
} from 'lucide-react';
import { format, subDays, startOfMonth, endOfMonth, subMonths } from 'date-fns';
import { reportsApi, Report, ScheduledReport } from '../../api/reportsApi';
import { formatCurrency } from '../../utils/formatters';
import { useToast } from '../../hooks/useToast';

const REPORT_CATEGORIES = [
  {
    id: 'financial',
    name: 'Financial',
    icon: DollarSign,
    color: 'bg-emerald-100 text-emerald-600',
    reports: [
      { id: 'rent_roll', name: 'Rent Roll', description: 'Current tenants, units, and rent amounts' },
      { id: 'income_statement', name: 'Income Statement', description: 'Revenue and expenses P&L' },
      { id: 'aged_receivables', name: 'Aged Receivables', description: 'Outstanding balances by aging bucket' },
      { id: 'delinquency', name: 'Delinquency Report', description: 'Past due accounts and amounts' },
      { id: 'owner_statement', name: 'Owner Statement', description: 'Net income and distributions by owner' },
      { id: 'cash_flow', name: 'Cash Flow Statement', description: 'Cash inflows and outflows' },
      { id: 'budget_variance', name: 'Budget Variance', description: 'Actual vs budgeted amounts' }
    ]
  },
  {
    id: 'operations',
    name: 'Operations',
    icon: Building,
    color: 'bg-blue-100 text-blue-600',
    reports: [
      { id: 'vacancy', name: 'Vacancy Report', description: 'Vacant units and lost rent' },
      { id: 'occupancy_trend', name: 'Occupancy Trend', description: 'Historical occupancy rates' },
      { id: 'lease_expiration', name: 'Lease Expiration', description: 'Upcoming lease expirations' },
      { id: 'move_in_out', name: 'Move In/Out Report', description: 'Recent and upcoming moves' },
      { id: 'unit_turn', name: 'Unit Turn Report', description: 'Turn times and costs' }
    ]
  },
  {
    id: 'maintenance',
    name: 'Maintenance',
    icon: Wrench,
    color: 'bg-amber-100 text-amber-600',
    reports: [
      { id: 'work_order_summary', name: 'Work Order Summary', description: 'Work orders by status, category, and property' },
      { id: 'maintenance_cost', name: 'Maintenance Cost', description: 'Repair costs by category and property' },
      { id: 'vendor_performance', name: 'Vendor Performance', description: 'Vendor stats, ratings, and costs' },
      { id: 'preventive_maintenance', name: 'Preventive Maintenance', description: 'Scheduled maintenance tasks' }
    ]
  },
  {
    id: 'leasing',
    name: 'Leasing',
    icon: Users,
    color: 'bg-purple-100 text-purple-600',
    reports: [
      { id: 'lead_conversion', name: 'Lead Conversion', description: 'Lead funnel and conversion rates' },
      { id: 'marketing_roi', name: 'Marketing ROI', description: 'Lead source performance and cost per lease' },
      { id: 'traffic_report', name: 'Traffic Report', description: 'Tours, calls, and walk-ins' },
      { id: 'application_status', name: 'Application Status', description: 'Applications in progress' }
    ]
  }
];

const DATE_PRESETS = [
  { id: 'today', label: 'Today', getRange: () => ({ start: new Date(), end: new Date() }) },
  { id: 'last_7', label: 'Last 7 Days', getRange: () => ({ start: subDays(new Date(), 7), end: new Date() }) },
  { id: 'last_30', label: 'Last 30 Days', getRange: () => ({ start: subDays(new Date(), 30), end: new Date() }) },
  { id: 'this_month', label: 'This Month', getRange: () => ({ start: startOfMonth(new Date()), end: endOfMonth(new Date()) }) },
  { id: 'last_month', label: 'Last Month', getRange: () => ({ start: startOfMonth(subMonths(new Date(), 1)), end: endOfMonth(subMonths(new Date(), 1)) }) },
  { id: 'ytd', label: 'Year to Date', getRange: () => ({ start: new Date(new Date().getFullYear(), 0, 1), end: new Date() }) }
];

export const ReportsDashboard: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedReport, setSelectedReport] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [scheduledReports, setScheduledReports] = useState<ScheduledReport[]>([]);
  const [recentReports, setRecentReports] = useState<Report[]>([]);
  const [favorites, setFavorites] = useState<string[]>(['rent_roll', 'aged_receivables', 'vacancy']);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  
  const [reportConfig, setReportConfig] = useState({
    datePreset: 'this_month',
    dateRange: {
      start: format(startOfMonth(new Date()), 'yyyy-MM-dd'),
      end: format(endOfMonth(new Date()), 'yyyy-MM-dd')
    },
    propertyId: '',
    format: 'pdf' as 'pdf' | 'excel' | 'csv'
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [scheduled, recent] = await Promise.all([
        reportsApi.getScheduledReports(),
        reportsApi.getRecentReports()
      ]);
      setScheduledReports(scheduled);
      setRecentReports(recent);
    } catch (error) {
      console.error('Failed to load data:', error);
    }
  };

  const handleDatePresetChange = (presetId: string) => {
    const preset = DATE_PRESETS.find(p => p.id === presetId);
    if (preset) {
      const range = preset.getRange();
      setReportConfig({
        ...reportConfig,
        datePreset: presetId,
        dateRange: {
          start: format(range.start, 'yyyy-MM-dd'),
          end: format(range.end, 'yyyy-MM-dd')
        }
      });
    }
  };

  const handleGenerateReport = async (reportType: string) => {
    try {
      setLoading(true);
      
      const report = await reportsApi.generateReport(reportType, {
        ...reportConfig.dateRange,
        property_id: reportConfig.propertyId || undefined,
        format: reportConfig.format
      });

      // Download the report
      const url = window.URL.createObjectURL(report.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${reportType}_${format(new Date(), 'yyyy-MM-dd')}.${reportConfig.format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      showToast('Report generated successfully!', 'success');
      loadData(); // Refresh recent reports
    } catch (error: any) {
      showToast(error.message || 'Failed to generate report', 'error');
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = (reportId: string) => {
    setFavorites(prev =>
      prev.includes(reportId)
        ? prev.filter(id => id !== reportId)
        : [...prev, reportId]
    );
  };

  const filteredReports = REPORT_CATEGORIES.flatMap(cat =>
    cat.reports.filter(r =>
      r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.description.toLowerCase().includes(searchQuery.toLowerCase())
    ).map(r => ({ ...r, category: cat }))
  );

  const favoriteReports = REPORT_CATEGORIES.flatMap(cat =>
    cat.reports.filter(r => favorites.includes(r.id)).map(r => ({ ...r, category: cat }))
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Reports</h1>
              <p className="text-gray-500">Generate and schedule reports for your portfolio</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowScheduleModal(true)}
                className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                <Clock size={18} />
                Scheduled Reports
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search */}
        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search reports..."
            className="w-full pl-12 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-violet-500"
          />
        </div>

        {searchQuery ? (
          // Search Results
          <div className="bg-white rounded-xl shadow-sm">
            <div className="px-6 py-4 border-b">
              <h2 className="font-semibold text-gray-900">Search Results</h2>
            </div>
            <div className="divide-y">
              {filteredReports.map(report => (
                <div
                  key={report.id}
                  className="px-6 py-4 flex items-center justify-between hover:bg-gray-50 cursor-pointer"
                  onClick={() => handleGenerateReport(report.id)}
                >
                  <div className="flex items-center gap-4">
                    <div className={`p-2 rounded-lg ${report.category.color}`}>
                      <report.category.icon size={20} />
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900">{report.name}</h3>
                      <p className="text-sm text-gray-500">{report.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(report.id);
                      }}
                      className={`p-2 rounded-lg ${
                        favorites.includes(report.id)
                          ? 'text-amber-500'
                          : 'text-gray-400 hover:text-gray-600'
                      }`}
                    >
                      <Star size={18} fill={favorites.includes(report.id) ? 'currentColor' : 'none'} />
                    </button>
                    <ChevronRight size={18} className="text-gray-400" />
                  </div>
                </div>
              ))}
              {filteredReports.length === 0 && (
                <div className="p-8 text-center text-gray-500">
                  No reports found matching "{searchQuery}"
                </div>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* Favorites */}
            {favoriteReports.length > 0 && (
              <div className="mb-8">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Favorite Reports</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {favoriteReports.map(report => (
                    <div
                      key={report.id}
                      className="bg-white rounded-xl shadow-sm p-4 hover:shadow-md transition cursor-pointer"
                      onClick={() => handleGenerateReport(report.id)}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className={`p-2 rounded-lg ${report.category.color}`}>
                          <report.category.icon size={20} />
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFavorite(report.id);
                          }}
                          className="text-amber-500"
                        >
                          <Star size={18} fill="currentColor" />
                        </button>
                      </div>
                      <h3 className="font-medium text-gray-900">{report.name}</h3>
                      <p className="text-sm text-gray-500 mt-1">{report.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Report Configuration */}
            <div className="bg-white rounded-xl shadow-sm mb-8">
              <div className="px-6 py-4 border-b">
                <h2 className="font-semibold text-gray-900">Report Configuration</h2>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  {/* Date Preset */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Date Range</label>
                    <select
                      value={reportConfig.datePreset}
                      onChange={(e) => handleDatePresetChange(e.target.value)}
                      className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-violet-500"
                    >
                      {DATE_PRESETS.map(preset => (
                        <option key={preset.id} value={preset.id}>{preset.label}</option>
                      ))}
                      <option value="custom">Custom Range</option>
                    </select>
                  </div>

                  {/* Start Date */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
                    <input
                      type="date"
                      value={reportConfig.dateRange.start}
                      onChange={(e) => setReportConfig({
                        ...reportConfig,
                        datePreset: 'custom',
                        dateRange: { ...reportConfig.dateRange, start: e.target.value }
                      })}
                      className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-violet-500"
                    />
                  </div>

                  {/* End Date */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
                    <input
                      type="date"
                      value={reportConfig.dateRange.end}
                      onChange={(e) => setReportConfig({
                        ...reportConfig,
                        datePreset: 'custom',
                        dateRange: { ...reportConfig.dateRange, end: e.target.value }
                      })}
                      className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-violet-500"
                    />
                  </div>

                  {/* Format */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Export Format</label>
                    <div className="flex gap-2">
                      {['pdf', 'excel', 'csv'].map(fmt => (
                        <button
                          key={fmt}
                          onClick={() => setReportConfig({ ...reportConfig, format: fmt as any })}
                          className={`flex-1 px-3 py-2 rounded-lg border text-sm font-medium transition ${
                            reportConfig.format === fmt
                              ? 'bg-violet-50 border-violet-500 text-violet-700'
                              : 'hover:bg-gray-50'
                          }`}
                        >
                          {fmt.toUpperCase()}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Report Categories */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {REPORT_CATEGORIES.map(category => (
                <div key={category.id} className="bg-white rounded-xl shadow-sm">
                  <div className="px-6 py-4 border-b flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${category.color}`}>
                      <category.icon size={20} />
                    </div>
                    <h2 className="font-semibold text-gray-900">{category.name} Reports</h2>
                  </div>
                  <div className="divide-y">
                    {category.reports.map(report => (
                      <div
                        key={report.id}
                        className="px-6 py-4 flex items-center justify-between hover:bg-gray-50 cursor-pointer"
                        onClick={() => handleGenerateReport(report.id)}
                      >
                        <div>
                          <h3 className="font-medium text-gray-900">{report.name}</h3>
                          <p className="text-sm text-gray-500">{report.description}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleFavorite(report.id);
                            }}
                            className={`p-2 rounded-lg ${
                              favorites.includes(report.id)
                                ? 'text-amber-500'
                                : 'text-gray-400 hover:text-gray-600'
                            }`}
                          >
                            <Star size={16} fill={favorites.includes(report.id) ? 'currentColor' : 'none'} />
                          </button>
                          {loading ? (
                            <Loader2 size={16} className="animate-spin text-gray-400" />
                          ) : (
                            <Download size={16} className="text-gray-400" />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Recent Reports */}
            {recentReports.length > 0 && (
              <div className="mt-8">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Recently Generated</h2>
                <div className="bg-white rounded-xl shadow-sm">
                  <div className="divide-y">
                    {recentReports.map(report => (
                      <div key={report.id} className="px-6 py-4 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="p-2 bg-gray-100 rounded-lg">
                            <FileText size={20} className="text-gray-600" />
                          </div>
                          <div>
                            <h3 className="font-medium text-gray-900">{report.name}</h3>
                            <p className="text-sm text-gray-500">
                              Generated {format(new Date(report.generated_at), 'MMM d, yyyy h:mm a')}
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={() => window.open(report.download_url, '_blank')}
                          className="flex items-center gap-2 px-3 py-1.5 text-violet-600 hover:bg-violet-50 rounded-lg"
                        >
                          <Download size={16} />
                          Download
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Scheduled Reports */}
            {scheduledReports.length > 0 && (
              <div className="mt-8">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-gray-900">Scheduled Reports</h2>
                  <button
                    onClick={() => setShowScheduleModal(true)}
                    className="text-violet-600 text-sm font-medium hover:underline"
                  >
                    Manage All
                  </button>
                </div>
                <div className="bg-white rounded-xl shadow-sm">
                  <div className="divide-y">
                    {scheduledReports.slice(0, 5).map(scheduled => (
                      <div key={scheduled.id} className="px-6 py-4 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="p-2 bg-purple-100 rounded-lg">
                            <Clock size={20} className="text-purple-600" />
                          </div>
                          <div>
                            <h3 className="font-medium text-gray-900">{scheduled.name}</h3>
                            <p className="text-sm text-gray-500">
                              {scheduled.schedule} • Next run: {format(new Date(scheduled.next_run), 'MMM d')}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-gray-500">
                            {scheduled.recipients.length} recipient{scheduled.recipients.length !== 1 ? 's' : ''}
                          </span>
                          <button className="p-2 text-gray-400 hover:text-gray-600">
                            <Settings size={16} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Loading Overlay */}
      {loading && (
        <div className="fixed inset-0 bg-black/20 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 flex items-center gap-4">
            <Loader2 size={24} className="animate-spin text-violet-600" />
            <span className="text-gray-900">Generating report...</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportsDashboard;
