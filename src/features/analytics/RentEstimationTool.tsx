// Rent Estimation Tool Component
// src/features/analytics/RentEstimationTool.tsx

import React, { useState, useEffect } from 'react';
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  MapPin,
  Home,
  Building,
  Search,
  RefreshCw,
  Download,
  Loader2,
  ChevronRight,
  Info,
  AlertTriangle,
  CheckCircle,
  BarChart3,
  Target,
  Percent,
  Calendar,
  BedDouble,
  Bath,
  Square,
  Car,
  Sparkles
} from 'lucide-react';
import { format, parseISO, subMonths } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface RentEstimate {
  property_id: string;
  property_name: string;
  unit_id?: string;
  unit_number?: string;
  current_rent: number;
  estimated_rent: {
    low: number;
    mid: number;
    high: number;
  };
  confidence_score: number;
  rent_percentile: number;
  recommendation: 'increase' | 'decrease' | 'maintain';
  suggested_rent: number;
  potential_increase: number;
  potential_increase_percent: number;
  comparables_count: number;
  last_updated: string;
}

interface MarketData {
  market_name: string;
  average_rent: number;
  median_rent: number;
  rent_change_yoy: number;
  vacancy_rate: number;
  days_on_market: number;
  supply_trend: 'increasing' | 'stable' | 'decreasing';
  demand_trend: 'increasing' | 'stable' | 'decreasing';
}

interface Comparable {
  id: string;
  address: string;
  distance: number;
  bedrooms: number;
  bathrooms: number;
  sqft: number;
  rent: number;
  rent_per_sqft: number;
  amenities: string[];
  days_on_market: number;
  status: 'active' | 'rented';
  listed_date: string;
  similarity_score: number;
}

interface UnitDetails {
  property_id: string;
  property_name: string;
  unit_id: string;
  unit_number: string;
  address: string;
  bedrooms: number;
  bathrooms: number;
  sqft: number;
  current_rent: number;
  amenities: string[];
  year_built?: number;
  last_renovated?: string;
  parking_spaces: number;
}

interface RentTrend {
  month: string;
  your_rent: number;
  market_average: number;
  market_median: number;
}

const rentApi = {
  getEstimates: async (propertyId?: string): Promise<RentEstimate[]> => {
    const response = await apiClient.get('/rent-estimates', {
      params: { property_id: propertyId }
    });
    return response.data;
  },
  getEstimate: async (unitId: string): Promise<RentEstimate> => {
    const response = await apiClient.get(`/rent-estimates/${unitId}`);
    return response.data;
  },
  getComparables: async (unitId: string): Promise<Comparable[]> => {
    const response = await apiClient.get(`/rent-estimates/${unitId}/comparables`);
    return response.data;
  },
  getMarketData: async (location: string): Promise<MarketData> => {
    const response = await apiClient.get('/rent-estimates/market', {
      params: { location }
    });
    return response.data;
  },
  getTrends: async (unitId: string): Promise<RentTrend[]> => {
    const response = await apiClient.get(`/rent-estimates/${unitId}/trends`);
    return response.data;
  },
  refreshEstimate: async (unitId: string): Promise<RentEstimate> => {
    const response = await apiClient.post(`/rent-estimates/${unitId}/refresh`);
    return response.data;
  },
  exportReport: async (unitId: string): Promise<Blob> => {
    const response = await apiClient.get(`/rent-estimates/${unitId}/export`, {
      responseType: 'blob'
    });
    return response.data;
  }
};

export const RentEstimationTool: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [estimates, setEstimates] = useState<RentEstimate[]>([]);
  const [propertyFilter, setPropertyFilter] = useState<string>('all');
  const [recommendationFilter, setRecommendationFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUnit, setSelectedUnit] = useState<RentEstimate | null>(null);
  const [marketData, setMarketData] = useState<MarketData | null>(null);

  useEffect(() => {
    loadEstimates();
    loadMarketData();
  }, [propertyFilter]);

  const loadEstimates = async () => {
    try {
      setLoading(true);
      const data = await rentApi.getEstimates(
        propertyFilter !== 'all' ? propertyFilter : undefined
      );
      setEstimates(data);
    } catch (error) {
      showToast('Failed to load rent estimates', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadMarketData = async () => {
    try {
      const data = await rentApi.getMarketData('San Francisco, CA');
      setMarketData(data);
    } catch (error) {
      // Silent fail
    }
  };

  const handleRefresh = async (estimate: RentEstimate) => {
    try {
      await rentApi.refreshEstimate(estimate.unit_id || estimate.property_id);
      showToast('Estimate refreshed', 'success');
      loadEstimates();
    } catch (error) {
      showToast('Failed to refresh estimate', 'error');
    }
  };

  const handleExport = async (estimate: RentEstimate) => {
    try {
      const blob = await rentApi.exportReport(estimate.unit_id || estimate.property_id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `rent-analysis-${estimate.unit_number || estimate.property_name}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Report exported', 'success');
    } catch (error) {
      showToast('Failed to export', 'error');
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const filteredEstimates = estimates.filter(est => {
    if (recommendationFilter !== 'all' && est.recommendation !== recommendationFilter) return false;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        est.property_name.toLowerCase().includes(query) ||
        est.unit_number?.toLowerCase().includes(query)
      );
    }
    return true;
  });

  // Calculate summary stats
  const totalPotentialIncrease = estimates.reduce((sum, e) => sum + Math.max(0, e.potential_increase), 0);
  const unitsToIncrease = estimates.filter(e => e.recommendation === 'increase').length;
  const averageConfidence = estimates.length > 0 
    ? estimates.reduce((sum, e) => sum + e.confidence_score, 0) / estimates.length 
    : 0;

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
          <h1 className="text-2xl font-bold text-gray-900">Rent Estimation Tool</h1>
          <p className="text-gray-500 mt-1">AI-powered market rent analysis</p>
        </div>
        <button
          onClick={() => loadEstimates()}
          className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2"
        >
          <RefreshCw size={18} />
          Refresh All
        </button>
      </div>

      {/* Market Overview */}
      {marketData && (
        <div className="bg-gradient-to-r from-violet-600 to-indigo-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold opacity-90">Market Overview: {marketData.market_name}</h2>
              <div className="flex items-center gap-6 mt-4">
                <div>
                  <p className="text-sm opacity-75">Average Rent</p>
                  <p className="text-2xl font-bold">{formatCurrency(marketData.average_rent)}</p>
                </div>
                <div>
                  <p className="text-sm opacity-75">YoY Change</p>
                  <p className={`text-2xl font-bold flex items-center gap-1 ${marketData.rent_change_yoy >= 0 ? 'text-emerald-300' : 'text-red-300'}`}>
                    {marketData.rent_change_yoy >= 0 ? <TrendingUp size={20} /> : <TrendingDown size={20} />}
                    {marketData.rent_change_yoy.toFixed(1)}%
                  </p>
                </div>
                <div>
                  <p className="text-sm opacity-75">Vacancy Rate</p>
                  <p className="text-2xl font-bold">{marketData.vacancy_rate.toFixed(1)}%</p>
                </div>
                <div>
                  <p className="text-sm opacity-75">Avg Days on Market</p>
                  <p className="text-2xl font-bold">{marketData.days_on_market}</p>
                </div>
              </div>
            </div>
            <div className="text-right">
              <Badge className="bg-white/20 text-white mb-2">
                Supply: {marketData.supply_trend}
              </Badge>
              <Badge className="bg-white/20 text-white ml-2">
                Demand: {marketData.demand_trend}
              </Badge>
            </div>
          </div>
        </div>
      )}

      {/* Summary Stats */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Units Analyzed</p>
              <p className="text-2xl font-bold text-gray-900">{estimates.length}</p>
            </div>
            <div className="p-3 bg-violet-100 rounded-xl">
              <Home className="text-violet-600" size={20} />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Potential Monthly Increase</p>
              <p className="text-2xl font-bold text-emerald-600">{formatCurrency(totalPotentialIncrease)}</p>
            </div>
            <div className="p-3 bg-emerald-100 rounded-xl">
              <TrendingUp className="text-emerald-600" size={20} />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Units to Increase</p>
              <p className="text-2xl font-bold text-amber-600">{unitsToIncrease}</p>
            </div>
            <div className="p-3 bg-amber-100 rounded-xl">
              <Target className="text-amber-600" size={20} />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Avg Confidence Score</p>
              <p className="text-2xl font-bold text-blue-600">{(averageConfidence * 100).toFixed(0)}%</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-xl">
              <Sparkles className="text-blue-600" size={20} />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-4">
        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search properties or units..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>

          <select
            value={propertyFilter}
            onChange={(e) => setPropertyFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            <option value="all">All Properties</option>
            <option value="1">Sunset Apartments</option>
            <option value="2">Downtown Plaza</option>
            <option value="3">Harbor View</option>
          </select>

          <div className="flex items-center gap-2">
            {['all', 'increase', 'maintain', 'decrease'].map(rec => (
              <button
                key={rec}
                onClick={() => setRecommendationFilter(rec)}
                className={`px-3 py-1.5 text-sm rounded-lg transition ${
                  recommendationFilter === rec
                    ? rec === 'increase' ? 'bg-emerald-600 text-white' :
                      rec === 'decrease' ? 'bg-red-600 text-white' :
                      rec === 'maintain' ? 'bg-blue-600 text-white' :
                      'bg-violet-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {rec === 'all' ? 'All' : rec.charAt(0).toUpperCase() + rec.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Estimates Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Property / Unit</th>
              <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Current Rent</th>
              <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Est. Market Rent</th>
              <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Percentile</th>
              <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Confidence</th>
              <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Recommendation</th>
              <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Potential</th>
              <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filteredEstimates.map(estimate => {
              const RecommendationIcon = estimate.recommendation === 'increase' ? TrendingUp :
                estimate.recommendation === 'decrease' ? TrendingDown : CheckCircle;
              const recColors = {
                increase: 'bg-emerald-100 text-emerald-700',
                decrease: 'bg-red-100 text-red-700',
                maintain: 'bg-blue-100 text-blue-700'
              };

              return (
                <tr key={estimate.unit_id || estimate.property_id} className="hover:bg-gray-50">
                  <td className="px-4 py-4">
                    <div>
                      <p className="font-medium text-gray-900">{estimate.property_name}</p>
                      {estimate.unit_number && (
                        <p className="text-sm text-gray-500">Unit {estimate.unit_number}</p>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-4 text-right">
                    <p className="font-medium text-gray-900">{formatCurrency(estimate.current_rent)}</p>
                  </td>
                  <td className="px-4 py-4 text-right">
                    <div>
                      <p className="font-medium text-gray-900">{formatCurrency(estimate.estimated_rent.mid)}</p>
                      <p className="text-xs text-gray-500">
                        {formatCurrency(estimate.estimated_rent.low)} - {formatCurrency(estimate.estimated_rent.high)}
                      </p>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-center">
                    <div className="inline-flex items-center gap-1">
                      <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${
                            estimate.rent_percentile < 30 ? 'bg-red-500' :
                            estimate.rent_percentile < 50 ? 'bg-amber-500' :
                            estimate.rent_percentile < 70 ? 'bg-emerald-500' :
                            'bg-violet-500'
                          }`}
                          style={{ width: `${estimate.rent_percentile}%` }}
                        />
                      </div>
                      <span className="text-sm text-gray-600">{estimate.rent_percentile}%</span>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-center">
                    <div className="inline-flex items-center gap-1">
                      <div className={`w-2 h-2 rounded-full ${
                        estimate.confidence_score >= 0.8 ? 'bg-emerald-500' :
                        estimate.confidence_score >= 0.6 ? 'bg-amber-500' :
                        'bg-red-500'
                      }`} />
                      <span className="text-sm font-medium">
                        {(estimate.confidence_score * 100).toFixed(0)}%
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-center">
                    <Badge className={recColors[estimate.recommendation]}>
                      <RecommendationIcon size={14} className="mr-1" />
                      {estimate.recommendation.charAt(0).toUpperCase() + estimate.recommendation.slice(1)}
                    </Badge>
                  </td>
                  <td className="px-4 py-4 text-right">
                    {estimate.potential_increase > 0 ? (
                      <div>
                        <p className="font-medium text-emerald-600">+{formatCurrency(estimate.potential_increase)}</p>
                        <p className="text-xs text-gray-500">+{estimate.potential_increase_percent.toFixed(1)}%</p>
                      </div>
                    ) : estimate.potential_increase < 0 ? (
                      <div>
                        <p className="font-medium text-red-600">{formatCurrency(estimate.potential_increase)}</p>
                        <p className="text-xs text-gray-500">{estimate.potential_increase_percent.toFixed(1)}%</p>
                      </div>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => setSelectedUnit(estimate)}
                        className="px-3 py-1.5 text-sm text-violet-600 hover:bg-violet-50 rounded-lg"
                      >
                        Details
                      </button>
                      <button
                        onClick={() => handleRefresh(estimate)}
                        className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
                        title="Refresh"
                      >
                        <RefreshCw size={16} />
                      </button>
                      <button
                        onClick={() => handleExport(estimate)}
                        className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
                        title="Export"
                      >
                        <Download size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {filteredEstimates.length === 0 && (
          <div className="text-center py-12">
            <Home className="mx-auto text-gray-300 mb-4" size={48} />
            <h3 className="font-semibold text-gray-900">No Estimates Found</h3>
            <p className="text-gray-500 mt-1">Try adjusting your filters</p>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {selectedUnit && (
        <RentDetailModal
          estimate={selectedUnit}
          onClose={() => setSelectedUnit(null)}
        />
      )}
    </div>
  );
};

// Rent Detail Modal
interface RentDetailModalProps {
  estimate: RentEstimate;
  onClose: () => void;
}

const RentDetailModal: React.FC<RentDetailModalProps> = ({ estimate, onClose }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [comparables, setComparables] = useState<Comparable[]>([]);
  const [trends, setTrends] = useState<RentTrend[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'comparables' | 'trends'>('overview');

  useEffect(() => {
    loadData();
  }, [estimate]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [compsData, trendsData] = await Promise.all([
        rentApi.getComparables(estimate.unit_id || estimate.property_id),
        rentApi.getTrends(estimate.unit_id || estimate.property_id)
      ]);
      setComparables(compsData);
      setTrends(trendsData);
    } catch (error) {
      showToast('Failed to load details', 'error');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Calculate trend chart dimensions
  const maxRent = Math.max(...trends.flatMap(t => [t.your_rent, t.market_average])) * 1.1;

  return (
    <Modal isOpen={true} onClose={onClose} title="Rent Analysis Details" size="xl">
      <div className="space-y-6 max-h-[70vh] overflow-y-auto">
        {/* Unit Summary */}
        <div className="flex items-start justify-between p-4 bg-gray-50 rounded-lg">
          <div>
            <h3 className="font-semibold text-gray-900 text-lg">{estimate.property_name}</h3>
            {estimate.unit_number && (
              <p className="text-gray-500">Unit {estimate.unit_number}</p>
            )}
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-500">Current Rent</p>
            <p className="text-2xl font-bold text-gray-900">{formatCurrency(estimate.current_rent)}</p>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-4 gap-4">
          <div className="p-4 bg-violet-50 rounded-lg text-center">
            <p className="text-sm text-violet-600">Suggested Rent</p>
            <p className="text-xl font-bold text-violet-700">{formatCurrency(estimate.suggested_rent)}</p>
          </div>
          <div className="p-4 bg-emerald-50 rounded-lg text-center">
            <p className="text-sm text-emerald-600">Potential Increase</p>
            <p className="text-xl font-bold text-emerald-700">
              {estimate.potential_increase >= 0 ? '+' : ''}{formatCurrency(estimate.potential_increase)}
            </p>
          </div>
          <div className="p-4 bg-blue-50 rounded-lg text-center">
            <p className="text-sm text-blue-600">Market Percentile</p>
            <p className="text-xl font-bold text-blue-700">{estimate.rent_percentile}th</p>
          </div>
          <div className="p-4 bg-amber-50 rounded-lg text-center">
            <p className="text-sm text-amber-600">Comparables</p>
            <p className="text-xl font-bold text-amber-700">{estimate.comparables_count}</p>
          </div>
        </div>

        {/* Rent Range Visualization */}
        <div className="p-4 border rounded-lg">
          <h4 className="font-medium text-gray-900 mb-4">Estimated Market Rent Range</h4>
          <div className="relative h-12">
            <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-3 bg-gray-200 rounded-full" />
            <div 
              className="absolute top-1/2 -translate-y-1/2 h-3 bg-gradient-to-r from-emerald-400 to-emerald-600 rounded-full"
              style={{
                left: `${((estimate.estimated_rent.low / estimate.estimated_rent.high) * 100) - 20}%`,
                right: `${100 - ((estimate.estimated_rent.high / estimate.estimated_rent.high) * 100) + 20}%`
              }}
            />
            {/* Current rent marker */}
            <div 
              className="absolute top-0 h-12 w-0.5 bg-violet-600"
              style={{
                left: `${((estimate.current_rent - estimate.estimated_rent.low) / (estimate.estimated_rent.high - estimate.estimated_rent.low)) * 60 + 20}%`
              }}
            >
              <div className="absolute -top-6 left-1/2 -translate-x-1/2 px-2 py-1 bg-violet-600 text-white text-xs rounded whitespace-nowrap">
                Current: {formatCurrency(estimate.current_rent)}
              </div>
            </div>
          </div>
          <div className="flex justify-between mt-4 text-sm">
            <span className="text-gray-500">Low: {formatCurrency(estimate.estimated_rent.low)}</span>
            <span className="font-medium text-gray-900">Mid: {formatCurrency(estimate.estimated_rent.mid)}</span>
            <span className="text-gray-500">High: {formatCurrency(estimate.estimated_rent.high)}</span>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 border-b">
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'comparables', label: `Comparables (${comparables.length})` },
            { id: 'trends', label: 'Trends' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2 font-medium border-b-2 -mb-px transition ${
                activeTab === tab.id
                  ? 'border-violet-600 text-violet-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="animate-spin text-violet-600" size={24} />
          </div>
        ) : (
          <>
            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <div className="space-y-4">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <div className="flex items-start gap-3">
                    <Info className="text-blue-500 flex-shrink-0 mt-0.5" size={20} />
                    <div>
                      <p className="font-medium text-blue-800">Analysis Summary</p>
                      <p className="text-sm text-blue-700 mt-1">
                        Based on {estimate.comparables_count} comparable properties within a 1-mile radius,
                        your current rent is at the {estimate.rent_percentile}th percentile of the market.
                        {estimate.recommendation === 'increase' && (
                          <> We recommend increasing rent to {formatCurrency(estimate.suggested_rent)} to align with market rates.</>
                        )}
                        {estimate.recommendation === 'maintain' && (
                          <> Your current rent is well-positioned within the market.</>
                        )}
                        {estimate.recommendation === 'decrease' && (
                          <> Consider adjusting rent to improve competitiveness.</>
                        )}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 border rounded-lg">
                    <p className="text-sm text-gray-500">Confidence Score</p>
                    <div className="flex items-center gap-3 mt-2">
                      <div className="flex-1 h-3 bg-gray-200 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${
                            estimate.confidence_score >= 0.8 ? 'bg-emerald-500' :
                            estimate.confidence_score >= 0.6 ? 'bg-amber-500' :
                            'bg-red-500'
                          }`}
                          style={{ width: `${estimate.confidence_score * 100}%` }}
                        />
                      </div>
                      <span className="font-bold text-lg">{(estimate.confidence_score * 100).toFixed(0)}%</span>
                    </div>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <p className="text-sm text-gray-500">Last Updated</p>
                    <p className="font-medium text-gray-900 mt-2">
                      {format(parseISO(estimate.last_updated), 'MMM d, yyyy h:mm a')}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Comparables Tab */}
            {activeTab === 'comparables' && (
              <div className="space-y-3">
                {comparables.map(comp => (
                  <div key={comp.id} className="p-4 border rounded-lg hover:bg-gray-50">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-gray-900">{comp.address}</p>
                          <Badge className={comp.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-600'}>
                            {comp.status === 'active' ? 'Active' : 'Rented'}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-500 mt-1">
                          {comp.distance.toFixed(1)} mi away • {comp.similarity_score}% similar
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-gray-900">{formatCurrency(comp.rent)}/mo</p>
                        <p className="text-sm text-gray-500">${comp.rent_per_sqft.toFixed(2)}/sqft</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 mt-3 text-sm text-gray-600">
                      <span className="flex items-center gap-1">
                        <BedDouble size={14} />
                        {comp.bedrooms} bed
                      </span>
                      <span className="flex items-center gap-1">
                        <Bath size={14} />
                        {comp.bathrooms} bath
                      </span>
                      <span className="flex items-center gap-1">
                        <Square size={14} />
                        {comp.sqft} sqft
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar size={14} />
                        {comp.days_on_market} days
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Trends Tab */}
            {activeTab === 'trends' && trends.length > 0 && (
              <div className="space-y-4">
                <div className="h-64 relative">
                  <svg className="w-full h-full">
                    {/* Y-axis labels */}
                    {[0, 0.25, 0.5, 0.75, 1].map(ratio => (
                      <text
                        key={ratio}
                        x="0"
                        y={240 - (ratio * 200)}
                        className="text-xs fill-gray-400"
                      >
                        {formatCurrency(maxRent * ratio)}
                      </text>
                    ))}
                    
                    {/* Grid lines */}
                    {[0, 0.25, 0.5, 0.75, 1].map(ratio => (
                      <line
                        key={ratio}
                        x1="60"
                        x2="100%"
                        y1={240 - (ratio * 200)}
                        y2={240 - (ratio * 200)}
                        className="stroke-gray-100"
                      />
                    ))}

                    {/* Your rent line */}
                    <polyline
                      fill="none"
                      className="stroke-violet-600"
                      strokeWidth="2"
                      points={trends.map((t, i) => 
                        `${60 + (i * ((100 - 10) / (trends.length - 1))) * 7},${240 - ((t.your_rent / maxRent) * 200)}`
                      ).join(' ')}
                    />

                    {/* Market average line */}
                    <polyline
                      fill="none"
                      className="stroke-gray-400"
                      strokeWidth="2"
                      strokeDasharray="4"
                      points={trends.map((t, i) => 
                        `${60 + (i * ((100 - 10) / (trends.length - 1))) * 7},${240 - ((t.market_average / maxRent) * 200)}`
                      ).join(' ')}
                    />

                    {/* X-axis labels */}
                    {trends.map((t, i) => (
                      <text
                        key={i}
                        x={60 + (i * ((100 - 10) / (trends.length - 1))) * 7}
                        y="260"
                        className="text-xs fill-gray-400"
                        textAnchor="middle"
                      >
                        {format(parseISO(t.month), 'MMM')}
                      </text>
                    ))}
                  </svg>
                </div>

                <div className="flex items-center justify-center gap-6">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-0.5 bg-violet-600" />
                    <span className="text-sm text-gray-600">Your Rent</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-0.5 bg-gray-400 border-dashed" />
                    <span className="text-sm text-gray-600">Market Average</span>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* Footer */}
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

export default RentEstimationTool;
