// Vendor Performance Dashboard Component
// src/features/vendors/VendorPerformance.tsx

import React, { useState, useEffect, useMemo } from 'react';
import {
  Star,
  TrendingUp,
  TrendingDown,
  Clock,
  DollarSign,
  CheckCircle,
  AlertTriangle,
  BarChart3,
  Users,
  Filter,
  Download,
  ChevronRight,
  Loader2,
  ThumbsUp,
  ThumbsDown,
  Calendar,
  Building
} from 'lucide-react';
import { format, subMonths } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface VendorMetrics {
  id: string;
  vendor_id: string;
  vendor_name: string;
  vendor_type: string;
  period: string;
  total_work_orders: number;
  completed_work_orders: number;
  completion_rate: number;
  avg_response_time_hours: number;
  avg_completion_time_hours: number;
  total_cost: number;
  avg_cost_per_job: number;
  rating: number;
  rating_count: number;
  on_time_rate: number;
  callback_rate: number;
  quality_score: number;
}

interface VendorRating {
  id: string;
  work_order_id: string;
  rating: number;
  feedback?: string;
  rated_by: string;
  created_at: string;
}

interface VendorTrend {
  month: string;
  completion_rate: number;
  avg_response_time: number;
  quality_score: number;
  total_jobs: number;
}

const vendorPerformanceApi = {
  getMetrics: async (period?: string): Promise<VendorMetrics[]> => {
    const response = await apiClient.get('/vendors/performance', { params: { period } });
    return response.data;
  },
  getVendorDetail: async (vendorId: string): Promise<{
    metrics: VendorMetrics;
    ratings: VendorRating[];
    trends: VendorTrend[];
  }> => {
    const response = await apiClient.get(`/vendors/${vendorId}/performance`);
    return response.data;
  },
  exportReport: async (period: string): Promise<Blob> => {
    const response = await apiClient.get('/vendors/performance/export', {
      params: { period },
      responseType: 'blob'
    });
    return response.data;
  }
};

const getScoreColor = (score: number, max: number = 100): string => {
  const percentage = (score / max) * 100;
  if (percentage >= 90) return 'text-emerald-600';
  if (percentage >= 70) return 'text-blue-600';
  if (percentage >= 50) return 'text-amber-600';
  return 'text-red-600';
};

const getScoreBgColor = (score: number, max: number = 100): string => {
  const percentage = (score / max) * 100;
  if (percentage >= 90) return 'bg-emerald-100';
  if (percentage >= 70) return 'bg-blue-100';
  if (percentage >= 50) return 'bg-amber-100';
  return 'bg-red-100';
};

export const VendorPerformance: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState<VendorMetrics[]>([]);
  const [period, setPeriod] = useState('30d');
  const [sortField, setSortField] = useState<string>('quality_score');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [selectedVendor, setSelectedVendor] = useState<VendorMetrics | null>(null);

  useEffect(() => {
    loadMetrics();
  }, [period]);

  const loadMetrics = async () => {
    try {
      setLoading(true);
      const data = await vendorPerformanceApi.getMetrics(period);
      setMetrics(data);
    } catch (error) {
      showToast('Failed to load vendor performance', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      const blob = await vendorPerformanceApi.exportReport(period);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `vendor-performance-${format(new Date(), 'yyyy-MM-dd')}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Report downloaded', 'success');
    } catch (error) {
      showToast('Failed to export report', 'error');
    }
  };

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const vendorTypes = useMemo(() => {
    return ['all', ...new Set(metrics.map(m => m.vendor_type))];
  }, [metrics]);

  const filteredMetrics = useMemo(() => {
    let filtered = metrics;
    
    if (typeFilter !== 'all') {
      filtered = filtered.filter(m => m.vendor_type === typeFilter);
    }

    return filtered.sort((a, b) => {
      const aVal = a[sortField as keyof VendorMetrics] as number;
      const bVal = b[sortField as keyof VendorMetrics] as number;
      if (sortDirection === 'asc') return aVal - bVal;
      return bVal - aVal;
    });
  }, [metrics, typeFilter, sortField, sortDirection]);

  const overallStats = useMemo(() => {
    if (metrics.length === 0) return null;
    
    const totalJobs = metrics.reduce((sum, m) => sum + m.total_work_orders, 0);
    const avgCompletion = metrics.reduce((sum, m) => sum + m.completion_rate, 0) / metrics.length;
    const avgResponseTime = metrics.reduce((sum, m) => sum + m.avg_response_time_hours, 0) / metrics.length;
    const avgQuality = metrics.reduce((sum, m) => sum + m.quality_score, 0) / metrics.length;
    const totalCost = metrics.reduce((sum, m) => sum + m.total_cost, 0);

    return { totalJobs, avgCompletion, avgResponseTime, avgQuality, totalCost };
  }, [metrics]);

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
          <h1 className="text-2xl font-bold text-gray-900">Vendor Performance</h1>
          <p className="text-gray-500 mt-1">Track and compare vendor metrics</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="365d">Last 12 months</option>
          </select>
          <button
            onClick={handleExport}
            className="px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 flex items-center gap-2"
          >
            <Download size={18} />
            Export
          </button>
        </div>
      </div>

      {/* Overall Stats */}
      {overallStats && (
        <div className="grid grid-cols-5 gap-4">
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center gap-2 text-gray-500 mb-1">
              <Users size={16} />
              <span className="text-sm">Active Vendors</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{metrics.length}</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center gap-2 text-gray-500 mb-1">
              <CheckCircle size={16} />
              <span className="text-sm">Total Jobs</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{overallStats.totalJobs}</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center gap-2 text-gray-500 mb-1">
              <Clock size={16} />
              <span className="text-sm">Avg Response</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{overallStats.avgResponseTime.toFixed(1)}h</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center gap-2 text-gray-500 mb-1">
              <Star size={16} />
              <span className="text-sm">Avg Quality</span>
            </div>
            <p className={`text-2xl font-bold ${getScoreColor(overallStats.avgQuality)}`}>
              {overallStats.avgQuality.toFixed(0)}%
            </p>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center gap-2 text-gray-500 mb-1">
              <DollarSign size={16} />
              <span className="text-sm">Total Spent</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">${overallStats.totalCost.toLocaleString()}</p>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex items-center gap-4 bg-white rounded-xl shadow-sm p-4">
        <span className="text-sm text-gray-500">Filter by type:</span>
        <div className="flex items-center gap-2">
          {vendorTypes.map(type => (
            <button
              key={type}
              onClick={() => setTypeFilter(type)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                typeFilter === type
                  ? 'bg-violet-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {type === 'all' ? 'All Types' : type}
            </button>
          ))}
        </div>
      </div>

      {/* Vendor Performance Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Vendor</th>
              <th 
                className="px-6 py-3 text-center text-sm font-medium text-gray-500 cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort('total_work_orders')}
              >
                Jobs
              </th>
              <th 
                className="px-6 py-3 text-center text-sm font-medium text-gray-500 cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort('completion_rate')}
              >
                Completion
              </th>
              <th 
                className="px-6 py-3 text-center text-sm font-medium text-gray-500 cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort('avg_response_time_hours')}
              >
                Avg Response
              </th>
              <th 
                className="px-6 py-3 text-center text-sm font-medium text-gray-500 cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort('on_time_rate')}
              >
                On-Time
              </th>
              <th 
                className="px-6 py-3 text-center text-sm font-medium text-gray-500 cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort('rating')}
              >
                Rating
              </th>
              <th 
                className="px-6 py-3 text-center text-sm font-medium text-gray-500 cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort('quality_score')}
              >
                Quality Score
              </th>
              <th 
                className="px-6 py-3 text-right text-sm font-medium text-gray-500 cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort('avg_cost_per_job')}
              >
                Avg Cost
              </th>
              <th className="px-6 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filteredMetrics.map((vendor, index) => (
              <tr key={vendor.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      index < 3 ? 'bg-amber-100 text-amber-600' : 'bg-gray-100 text-gray-600'
                    }`}>
                      {index < 3 ? (
                        <span className="text-sm font-bold">#{index + 1}</span>
                      ) : (
                        <span className="text-sm">{index + 1}</span>
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{vendor.vendor_name}</p>
                      <p className="text-sm text-gray-500">{vendor.vendor_type}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-center">
                  <span className="font-medium">{vendor.total_work_orders}</span>
                  <span className="text-sm text-gray-500 block">
                    ({vendor.completed_work_orders} done)
                  </span>
                </td>
                <td className="px-6 py-4 text-center">
                  <span className={`font-medium ${getScoreColor(vendor.completion_rate)}`}>
                    {vendor.completion_rate.toFixed(0)}%
                  </span>
                </td>
                <td className="px-6 py-4 text-center">
                  <span className={`font-medium ${
                    vendor.avg_response_time_hours <= 4 ? 'text-emerald-600' :
                    vendor.avg_response_time_hours <= 24 ? 'text-amber-600' : 'text-red-600'
                  }`}>
                    {vendor.avg_response_time_hours.toFixed(1)}h
                  </span>
                </td>
                <td className="px-6 py-4 text-center">
                  <span className={`font-medium ${getScoreColor(vendor.on_time_rate)}`}>
                    {vendor.on_time_rate.toFixed(0)}%
                  </span>
                </td>
                <td className="px-6 py-4 text-center">
                  <div className="flex items-center justify-center gap-1">
                    <Star className="text-amber-400 fill-amber-400" size={16} />
                    <span className="font-medium">{vendor.rating.toFixed(1)}</span>
                    <span className="text-sm text-gray-400">({vendor.rating_count})</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-center">
                  <div className={`inline-flex items-center px-3 py-1 rounded-full ${getScoreBgColor(vendor.quality_score)}`}>
                    <span className={`font-bold ${getScoreColor(vendor.quality_score)}`}>
                      {vendor.quality_score.toFixed(0)}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 text-right font-medium text-gray-900">
                  ${vendor.avg_cost_per_job.toLocaleString()}
                </td>
                <td className="px-6 py-4">
                  <button
                    onClick={() => setSelectedVendor(vendor)}
                    className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
                  >
                    <ChevronRight size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Vendor Detail Modal */}
      {selectedVendor && (
        <VendorDetailModal
          vendor={selectedVendor}
          onClose={() => setSelectedVendor(null)}
        />
      )}
    </div>
  );
};

// Vendor Detail Modal
interface VendorDetailModalProps {
  vendor: VendorMetrics;
  onClose: () => void;
}

const VendorDetailModal: React.FC<VendorDetailModalProps> = ({ vendor, onClose }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [ratings, setRatings] = useState<VendorRating[]>([]);
  const [trends, setTrends] = useState<VendorTrend[]>([]);

  useEffect(() => {
    loadDetail();
  }, [vendor.vendor_id]);

  const loadDetail = async () => {
    try {
      setLoading(true);
      const data = await vendorPerformanceApi.getVendorDetail(vendor.vendor_id);
      setRatings(data.ratings);
      setTrends(data.trends);
    } catch (error) {
      showToast('Failed to load vendor details', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Vendor Performance Details" size="xl">
      <div className="space-y-6">
        {/* Vendor Header */}
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">{vendor.vendor_name}</h3>
            <p className="text-sm text-gray-500">{vendor.vendor_type}</p>
          </div>
          <div className={`px-4 py-2 rounded-full ${getScoreBgColor(vendor.quality_score)}`}>
            <span className={`text-xl font-bold ${getScoreColor(vendor.quality_score)}`}>
              {vendor.quality_score.toFixed(0)}
            </span>
            <span className="text-sm text-gray-500 ml-1">Quality Score</span>
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-4 gap-4">
          <div className="p-4 bg-white border rounded-lg">
            <p className="text-sm text-gray-500">Completion Rate</p>
            <p className={`text-2xl font-bold ${getScoreColor(vendor.completion_rate)}`}>
              {vendor.completion_rate.toFixed(0)}%
            </p>
          </div>
          <div className="p-4 bg-white border rounded-lg">
            <p className="text-sm text-gray-500">On-Time Rate</p>
            <p className={`text-2xl font-bold ${getScoreColor(vendor.on_time_rate)}`}>
              {vendor.on_time_rate.toFixed(0)}%
            </p>
          </div>
          <div className="p-4 bg-white border rounded-lg">
            <p className="text-sm text-gray-500">Callback Rate</p>
            <p className={`text-2xl font-bold ${
              vendor.callback_rate <= 5 ? 'text-emerald-600' :
              vendor.callback_rate <= 10 ? 'text-amber-600' : 'text-red-600'
            }`}>
              {vendor.callback_rate.toFixed(1)}%
            </p>
          </div>
          <div className="p-4 bg-white border rounded-lg">
            <p className="text-sm text-gray-500">Avg Response Time</p>
            <p className="text-2xl font-bold text-gray-900">
              {vendor.avg_response_time_hours.toFixed(1)}h
            </p>
          </div>
        </div>

        {/* Trend Chart */}
        <div className="border rounded-lg p-4">
          <h4 className="font-semibold text-gray-900 mb-4">Performance Trend</h4>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="animate-spin text-violet-600" size={24} />
            </div>
          ) : (
            <div className="h-48 flex items-end gap-2">
              {trends.map((trend, index) => (
                <div key={index} className="flex-1 flex flex-col items-center">
                  <div className="relative w-full flex items-end gap-1 h-32">
                    <div
                      className="flex-1 bg-violet-200 rounded-t"
                      style={{ height: `${trend.quality_score}%` }}
                      title={`Quality: ${trend.quality_score}%`}
                    />
                    <div
                      className="flex-1 bg-emerald-200 rounded-t"
                      style={{ height: `${trend.completion_rate}%` }}
                      title={`Completion: ${trend.completion_rate}%`}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-2">{trend.month}</p>
                </div>
              ))}
            </div>
          )}
          <div className="flex items-center justify-center gap-6 mt-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-violet-200 rounded" />
              <span className="text-sm text-gray-500">Quality Score</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-emerald-200 rounded" />
              <span className="text-sm text-gray-500">Completion Rate</span>
            </div>
          </div>
        </div>

        {/* Recent Ratings */}
        <div className="border rounded-lg overflow-hidden">
          <div className="p-4 bg-gray-50 border-b">
            <h4 className="font-semibold text-gray-900">Recent Ratings</h4>
          </div>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="animate-spin text-violet-600" size={24} />
            </div>
          ) : ratings.length === 0 ? (
            <div className="text-center py-8 text-gray-500">No ratings yet</div>
          ) : (
            <div className="divide-y max-h-64 overflow-y-auto">
              {ratings.map(rating => (
                <div key={rating.id} className="p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        {[1, 2, 3, 4, 5].map(star => (
                          <Star
                            key={star}
                            size={16}
                            className={star <= rating.rating ? 'text-amber-400 fill-amber-400' : 'text-gray-200'}
                          />
                        ))}
                        <span className="text-sm text-gray-500 ml-2">
                          by {rating.rated_by}
                        </span>
                      </div>
                      {rating.feedback && (
                        <p className="text-sm text-gray-600 mt-1">{rating.feedback}</p>
                      )}
                    </div>
                    <span className="text-xs text-gray-400">
                      {format(new Date(rating.created_at), 'MMM d, yyyy')}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex justify-end pt-4 border-t">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            Close
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default VendorPerformance;
