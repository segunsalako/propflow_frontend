// Vacancy Analytics Component
// src/features/analytics/VacancyAnalytics.tsx

import React, { useState, useEffect, useMemo } from 'react';
import {
  Building,
  TrendingUp,
  TrendingDown,
  Calendar,
  DollarSign,
  Clock,
  AlertTriangle,
  Home,
  Users,
  Target,
  BarChart3,
  Filter,
  Download,
  RefreshCw,
  Loader2,
  ArrowUpRight,
  ArrowDownRight,
  MapPin,
  Layers
} from 'lucide-react';
import { format, parseISO, differenceInDays, subMonths, addMonths } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface VacancyMetrics {
  total_units: number;
  occupied_units: number;
  vacant_units: number;
  occupancy_rate: number;
  occupancy_change: number;
  average_days_vacant: number;
  days_vacant_change: number;
  vacancy_loss: number;
  vacancy_loss_change: number;
  projected_vacancy_rate: number;
  units_on_notice: number;
  units_ready: number;
  units_in_turnover: number;
}

interface VacancyTrend {
  month: string;
  occupancy_rate: number;
  vacant_units: number;
  vacancy_loss: number;
  market_average: number;
}

interface VacantUnit {
  id: string;
  property_id: string;
  property_name: string;
  unit_number: string;
  unit_type: string;
  bedrooms: number;
  bathrooms: number;
  sqft: number;
  market_rent: number;
  status: 'vacant' | 'notice' | 'turnover' | 'ready' | 'listed';
  move_out_date?: string;
  days_vacant: number;
  vacancy_loss: number;
  last_rent: number;
  listing_url?: string;
  leads_count: number;
  showings_scheduled: number;
}

interface PropertyVacancy {
  property_id: string;
  property_name: string;
  address: string;
  total_units: number;
  vacant_units: number;
  occupancy_rate: number;
  average_days_vacant: number;
  vacancy_loss_mtd: number;
  units: VacantUnit[];
}

interface MarketComparison {
  market: string;
  your_occupancy: number;
  market_average: number;
  difference: number;
}

const analyticsApi = {
  getMetrics: async (propertyId?: string): Promise<VacancyMetrics> => {
    const response = await apiClient.get('/analytics/vacancy/metrics', {
      params: { property_id: propertyId }
    });
    return response.data;
  },
  getTrends: async (months: number, propertyId?: string): Promise<VacancyTrend[]> => {
    const response = await apiClient.get('/analytics/vacancy/trends', {
      params: { months, property_id: propertyId }
    });
    return response.data;
  },
  getVacantUnits: async (propertyId?: string): Promise<VacantUnit[]> => {
    const response = await apiClient.get('/analytics/vacancy/units', {
      params: { property_id: propertyId }
    });
    return response.data;
  },
  getPropertyBreakdown: async (): Promise<PropertyVacancy[]> => {
    const response = await apiClient.get('/analytics/vacancy/by-property');
    return response.data;
  },
  getMarketComparison: async (): Promise<MarketComparison[]> => {
    const response = await apiClient.get('/analytics/vacancy/market');
    return response.data;
  },
  exportReport: async (format: 'pdf' | 'xlsx'): Promise<Blob> => {
    const response = await apiClient.get('/analytics/vacancy/export', {
      params: { format },
      responseType: 'blob'
    });
    return response.data;
  }
};

const statusConfig = {
  vacant: { label: 'Vacant', color: 'bg-red-100 text-red-700' },
  notice: { label: 'On Notice', color: 'bg-amber-100 text-amber-700' },
  turnover: { label: 'In Turnover', color: 'bg-blue-100 text-blue-700' },
  ready: { label: 'Ready', color: 'bg-emerald-100 text-emerald-700' },
  listed: { label: 'Listed', color: 'bg-violet-100 text-violet-700' }
};

export const VacancyAnalytics: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState<VacancyMetrics | null>(null);
  const [trends, setTrends] = useState<VacancyTrend[]>([]);
  const [vacantUnits, setVacantUnits] = useState<VacantUnit[]>([]);
  const [propertyBreakdown, setPropertyBreakdown] = useState<PropertyVacancy[]>([]);
  const [marketComparison, setMarketComparison] = useState<MarketComparison[]>([]);
  const [propertyFilter, setPropertyFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [activeView, setActiveView] = useState<'overview' | 'units' | 'properties'>('overview');

  useEffect(() => {
    loadData();
  }, [propertyFilter]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [metricsData, trendsData, unitsData, propertiesData, marketData] = await Promise.all([
        analyticsApi.getMetrics(propertyFilter || undefined),
        analyticsApi.getTrends(12, propertyFilter || undefined),
        analyticsApi.getVacantUnits(propertyFilter || undefined),
        analyticsApi.getPropertyBreakdown(),
        analyticsApi.getMarketComparison()
      ]);
      
      setMetrics(metricsData);
      setTrends(trendsData);
      setVacantUnits(unitsData);
      setPropertyBreakdown(propertiesData);
      setMarketComparison(marketData);
    } catch (error) {
      showToast('Failed to load analytics', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async (format: 'pdf' | 'xlsx') => {
    try {
      const blob = await analyticsApi.exportReport(format);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `vacancy-report-${format(new Date(), 'yyyy-MM-dd')}.${format}`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Report exported', 'success');
    } catch (error) {
      showToast('Failed to export report', 'error');
    }
  };

  const filteredUnits = useMemo(() => {
    return vacantUnits.filter(unit => {
      if (statusFilter !== 'all' && unit.status !== statusFilter) return false;
      return true;
    });
  }, [vacantUnits, statusFilter]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  if (loading || !metrics) {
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
          <h1 className="text-2xl font-bold text-gray-900">Vacancy Analytics</h1>
          <p className="text-gray-500 mt-1">Monitor occupancy and minimize vacancy loss</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={propertyFilter}
            onChange={(e) => setPropertyFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            <option value="">All Properties</option>
            {propertyBreakdown.map(p => (
              <option key={p.property_id} value={p.property_id}>{p.property_name}</option>
            ))}
          </select>
          <button
            onClick={() => loadData()}
            className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            <RefreshCw size={18} />
          </button>
          <button
            onClick={() => handleExport('pdf')}
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
          >
            <Download size={18} />
            Export
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-5 gap-4">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Occupancy Rate</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">
                {metrics.occupancy_rate.toFixed(1)}%
              </p>
            </div>
            <div className={`p-3 rounded-xl ${metrics.occupancy_rate >= 95 ? 'bg-emerald-100' : 'bg-amber-100'}`}>
              <Target className={metrics.occupancy_rate >= 95 ? 'text-emerald-600' : 'text-amber-600'} size={24} />
            </div>
          </div>
          <div className={`flex items-center gap-1 mt-2 text-sm ${
            metrics.occupancy_change >= 0 ? 'text-emerald-600' : 'text-red-600'
          }`}>
            {metrics.occupancy_change >= 0 ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
            {Math.abs(metrics.occupancy_change).toFixed(1)}% vs last month
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Vacant Units</p>
              <p className="text-3xl font-bold text-red-600 mt-1">{metrics.vacant_units}</p>
            </div>
            <div className="p-3 bg-red-100 rounded-xl">
              <Home className="text-red-600" size={24} />
            </div>
          </div>
          <p className="text-sm text-gray-500 mt-2">
            of {metrics.total_units} total units
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Avg Days Vacant</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{metrics.average_days_vacant}</p>
            </div>
            <div className={`p-3 rounded-xl ${metrics.average_days_vacant <= 21 ? 'bg-emerald-100' : 'bg-amber-100'}`}>
              <Clock className={metrics.average_days_vacant <= 21 ? 'text-emerald-600' : 'text-amber-600'} size={24} />
            </div>
          </div>
          <div className={`flex items-center gap-1 mt-2 text-sm ${
            metrics.days_vacant_change <= 0 ? 'text-emerald-600' : 'text-red-600'
          }`}>
            {metrics.days_vacant_change <= 0 ? <ArrowDownRight size={16} /> : <ArrowUpRight size={16} />}
            {Math.abs(metrics.days_vacant_change)} days vs last month
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Vacancy Loss (MTD)</p>
              <p className="text-3xl font-bold text-red-600 mt-1">
                {formatCurrency(metrics.vacancy_loss)}
              </p>
            </div>
            <div className="p-3 bg-red-100 rounded-xl">
              <DollarSign className="text-red-600" size={24} />
            </div>
          </div>
          <div className={`flex items-center gap-1 mt-2 text-sm ${
            metrics.vacancy_loss_change <= 0 ? 'text-emerald-600' : 'text-red-600'
          }`}>
            {metrics.vacancy_loss_change <= 0 ? <ArrowDownRight size={16} /> : <ArrowUpRight size={16} />}
            {Math.abs(metrics.vacancy_loss_change).toFixed(1)}% vs last month
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Pipeline</p>
              <div className="flex items-center gap-3 mt-1">
                <div className="text-center">
                  <p className="text-xl font-bold text-amber-600">{metrics.units_on_notice}</p>
                  <p className="text-xs text-gray-500">Notice</p>
                </div>
                <div className="text-center">
                  <p className="text-xl font-bold text-blue-600">{metrics.units_in_turnover}</p>
                  <p className="text-xs text-gray-500">Turnover</p>
                </div>
                <div className="text-center">
                  <p className="text-xl font-bold text-emerald-600">{metrics.units_ready}</p>
                  <p className="text-xs text-gray-500">Ready</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* View Tabs */}
      <div className="flex items-center gap-2 border-b">
        {[
          { id: 'overview', label: 'Overview', icon: BarChart3 },
          { id: 'units', label: 'Vacant Units', icon: Home },
          { id: 'properties', label: 'By Property', icon: Building }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveView(tab.id as any)}
            className={`px-4 py-2 font-medium border-b-2 -mb-px flex items-center gap-2 transition ${
              activeView === tab.id
                ? 'border-violet-600 text-violet-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <tab.icon size={16} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Overview View */}
      {activeView === 'overview' && (
        <div className="grid grid-cols-2 gap-6">
          {/* Occupancy Trend */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Occupancy Trend</h3>
            <div className="h-64 flex items-end gap-2">
              {trends.slice(-12).map((trend, index) => {
                const height = (trend.occupancy_rate / 100) * 100;
                const marketHeight = (trend.market_average / 100) * 100;

                return (
                  <div key={trend.month} className="flex-1 flex flex-col items-center gap-1 relative">
                    <div className="w-full h-48 flex items-end justify-center gap-0.5">
                      <div
                        className="flex-1 bg-violet-500 rounded-t transition-all"
                        style={{ height: `${height}%` }}
                        title={`${trend.occupancy_rate.toFixed(1)}%`}
                      />
                      <div
                        className="w-1 bg-gray-300 rounded-t"
                        style={{ height: `${marketHeight}%` }}
                        title={`Market: ${trend.market_average.toFixed(1)}%`}
                      />
                    </div>
                    <span className="text-xs text-gray-500">{trend.month}</span>
                  </div>
                );
              })}
            </div>
            <div className="flex items-center justify-center gap-6 mt-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-violet-500" />
                <span className="text-sm text-gray-600">Your Occupancy</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-gray-300" />
                <span className="text-sm text-gray-600">Market Average</span>
              </div>
            </div>
          </div>

          {/* Vacancy Loss Trend */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Vacancy Loss</h3>
            <div className="h-64 flex items-end gap-2">
              {trends.slice(-12).map((trend, index) => {
                const maxLoss = Math.max(...trends.map(t => t.vacancy_loss));
                const height = maxLoss > 0 ? (trend.vacancy_loss / maxLoss) * 100 : 0;

                return (
                  <div key={trend.month} className="flex-1 flex flex-col items-center gap-1">
                    <div className="w-full h-48 flex items-end justify-center">
                      <div
                        className="w-full bg-red-400 rounded-t transition-all"
                        style={{ height: `${height}%` }}
                        title={formatCurrency(trend.vacancy_loss)}
                      />
                    </div>
                    <span className="text-xs text-gray-500">{trend.month}</span>
                  </div>
                );
              })}
            </div>
            <p className="text-center text-sm text-gray-500 mt-4">
              Total YTD: {formatCurrency(trends.reduce((sum, t) => sum + t.vacancy_loss, 0))}
            </p>
          </div>

          {/* Market Comparison */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Market Comparison</h3>
            <div className="space-y-4">
              {marketComparison.map(market => (
                <div key={market.market}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-gray-700">{market.market}</span>
                    <span className={`text-sm font-medium ${
                      market.difference >= 0 ? 'text-emerald-600' : 'text-red-600'
                    }`}>
                      {market.difference >= 0 ? '+' : ''}{market.difference.toFixed(1)}%
                    </span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full flex">
                      <div 
                        className="bg-violet-500"
                        style={{ width: `${market.your_occupancy}%` }}
                      />
                    </div>
                  </div>
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>You: {market.your_occupancy.toFixed(1)}%</span>
                    <span>Market: {market.market_average.toFixed(1)}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Status Breakdown */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Vacancy Pipeline</h3>
            <div className="space-y-3">
              {Object.entries(statusConfig).map(([status, config]) => {
                const count = vacantUnits.filter(u => u.status === status).length;
                const percentage = vacantUnits.length > 0 
                  ? (count / vacantUnits.length) * 100 
                  : 0;

                return (
                  <div key={status} className="flex items-center gap-4">
                    <Badge className={config.color}>{config.label}</Badge>
                    <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${config.color.replace('text-', 'bg-').replace('-700', '-500')}`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <span className="text-sm font-medium text-gray-900 w-8">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Units View */}
      {activeView === 'units' && (
        <div className="space-y-4">
          {/* Filters */}
          <div className="flex items-center gap-2">
            {['all', 'vacant', 'notice', 'turnover', 'ready', 'listed'].map(status => (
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

          {/* Units Table */}
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Unit</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Type</th>
                  <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Status</th>
                  <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Days Vacant</th>
                  <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Market Rent</th>
                  <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Vacancy Loss</th>
                  <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Leads</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredUnits.map(unit => (
                  <tr key={unit.id} className="hover:bg-gray-50">
                    <td className="px-4 py-4">
                      <div>
                        <p className="font-medium text-gray-900">
                          {unit.property_name} #{unit.unit_number}
                        </p>
                        <p className="text-sm text-gray-500">
                          {unit.bedrooms}bd / {unit.bathrooms}ba • {unit.sqft} sqft
                        </p>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-gray-600">{unit.unit_type}</td>
                    <td className="px-4 py-4 text-center">
                      <Badge className={statusConfig[unit.status].color}>
                        {statusConfig[unit.status].label}
                      </Badge>
                    </td>
                    <td className="px-4 py-4 text-right">
                      <span className={unit.days_vacant > 30 ? 'text-red-600 font-medium' : 'text-gray-900'}>
                        {unit.days_vacant}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-right font-medium text-gray-900">
                      {formatCurrency(unit.market_rent)}
                    </td>
                    <td className="px-4 py-4 text-right text-red-600">
                      {formatCurrency(unit.vacancy_loss)}
                    </td>
                    <td className="px-4 py-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <span className="text-gray-900">{unit.leads_count}</span>
                        {unit.showings_scheduled > 0 && (
                          <Badge className="bg-emerald-100 text-emerald-700">
                            {unit.showings_scheduled} scheduled
                          </Badge>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredUnits.length === 0 && (
              <div className="text-center py-12">
                <Home className="mx-auto text-gray-300 mb-4" size={48} />
                <p className="font-semibold text-gray-900">No Vacant Units</p>
                <p className="text-gray-500">Great job! All units are occupied.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Properties View */}
      {activeView === 'properties' && (
        <div className="space-y-4">
          {propertyBreakdown.map(property => (
            <div key={property.property_id} className="bg-white rounded-xl shadow-sm overflow-hidden">
              <div className="p-6 border-b">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-violet-100 rounded-xl">
                      <Building className="text-violet-600" size={24} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{property.property_name}</h3>
                      <p className="text-sm text-gray-500 flex items-center gap-1">
                        <MapPin size={14} />
                        {property.address}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-8">
                    <div className="text-center">
                      <p className={`text-2xl font-bold ${
                        property.occupancy_rate >= 95 ? 'text-emerald-600' : 'text-amber-600'
                      }`}>
                        {property.occupancy_rate.toFixed(1)}%
                      </p>
                      <p className="text-sm text-gray-500">Occupancy</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-red-600">{property.vacant_units}</p>
                      <p className="text-sm text-gray-500">Vacant</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-gray-900">{property.average_days_vacant}</p>
                      <p className="text-sm text-gray-500">Avg Days</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-red-600">
                        {formatCurrency(property.vacancy_loss_mtd)}
                      </p>
                      <p className="text-sm text-gray-500">Loss MTD</p>
                    </div>
                  </div>
                </div>
              </div>

              {property.units.length > 0 && (
                <div className="p-4 bg-gray-50">
                  <div className="grid grid-cols-4 gap-4">
                    {property.units.map(unit => (
                      <div key={unit.id} className="p-4 bg-white rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium text-gray-900">Unit {unit.unit_number}</span>
                          <Badge className={statusConfig[unit.status].color}>
                            {statusConfig[unit.status].label}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-500">
                          {unit.bedrooms}bd / {unit.bathrooms}ba
                        </p>
                        <div className="flex items-center justify-between mt-2 text-sm">
                          <span className="text-gray-500">{unit.days_vacant} days</span>
                          <span className="text-red-600">{formatCurrency(unit.vacancy_loss)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default VacancyAnalytics;
