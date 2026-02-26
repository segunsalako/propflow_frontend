// Rent Adjustment Calculator Component
// src/features/finance/RentAdjustmentCalculator.tsx

import React, { useState, useEffect, useMemo } from 'react';
import {
  Calculator,
  Plus,
  Search,
  Filter,
  Download,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Calendar,
  Building,
  Home,
  AlertTriangle,
  CheckCircle,
  Clock,
  Eye,
  Edit,
  Send,
  Loader2,
  ChevronRight,
  ChevronDown,
  BarChart3,
  MapPin,
  Percent,
  FileText,
  Info,
  ArrowRight,
  History,
  Target,
  Scale,
  Zap
} from 'lucide-react';
import { format, parseISO, addMonths, differenceInMonths } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface RentAdjustment {
  id: string;
  property_id: string;
  property_name: string;
  unit_id?: string;
  unit_number?: string;
  tenant_id: string;
  tenant_name: string;
  lease_id: string;
  current_rent: number;
  proposed_rent: number;
  adjustment_type: 'increase' | 'decrease' | 'no_change';
  adjustment_amount: number;
  adjustment_percent: number;
  effective_date: string;
  notice_date?: string;
  notice_period_days: number;
  status: 'draft' | 'pending_approval' | 'approved' | 'notice_sent' | 'accepted' | 'rejected' | 'applied';
  justification?: string;
  market_comparison?: MarketComparison;
  regulatory_compliance?: RegulatoryCompliance;
  tenant_response?: {
    response: 'accepted' | 'rejected' | 'negotiating';
    counter_offer?: number;
    response_date?: string;
    notes?: string;
  };
  created_at: string;
  updated_at: string;
}

interface MarketComparison {
  avg_market_rent: number;
  comparable_units: ComparableUnit[];
  market_position: 'below' | 'at' | 'above';
  position_percent: number;
}

interface ComparableUnit {
  address: string;
  rent: number;
  bedrooms: number;
  bathrooms: number;
  sqft: number;
  distance_miles: number;
}

interface RegulatoryCompliance {
  rent_control_applicable: boolean;
  max_increase_percent?: number;
  max_increase_amount?: number;
  notice_required_days: number;
  local_ordinances?: string[];
  is_compliant: boolean;
  compliance_issues?: string[];
}

interface RentAnalytics {
  total_portfolio_rent: number;
  avg_rent_per_unit: number;
  avg_rent_per_sqft: number;
  pending_adjustments: number;
  pending_increase_amount: number;
  applied_this_year: number;
  avg_increase_percent: number;
  below_market_units: number;
  potential_revenue_increase: number;
}

interface UnitRentStatus {
  property_id: string;
  property_name: string;
  unit_id: string;
  unit_number: string;
  tenant_name?: string;
  current_rent: number;
  market_rent: number;
  market_variance: number;
  market_variance_percent: number;
  last_increase_date?: string;
  months_since_increase: number;
  lease_end?: string;
  recommendation: 'increase' | 'hold' | 'decrease';
  recommended_rent?: number;
  recommended_increase_percent?: number;
}

const rentApi = {
  getAdjustments: async (status?: string): Promise<RentAdjustment[]> => {
    const response = await apiClient.get('/rent/adjustments', { params: { status } });
    return response.data;
  },
  getAdjustment: async (id: string): Promise<RentAdjustment> => {
    const response = await apiClient.get(`/rent/adjustments/${id}`);
    return response.data;
  },
  createAdjustment: async (data: Partial<RentAdjustment>): Promise<RentAdjustment> => {
    const response = await apiClient.post('/rent/adjustments', data);
    return response.data;
  },
  updateAdjustment: async (id: string, data: Partial<RentAdjustment>): Promise<RentAdjustment> => {
    const response = await apiClient.patch(`/rent/adjustments/${id}`, data);
    return response.data;
  },
  approveAdjustment: async (id: string): Promise<void> => {
    await apiClient.post(`/rent/adjustments/${id}/approve`);
  },
  sendNotice: async (id: string): Promise<void> => {
    await apiClient.post(`/rent/adjustments/${id}/send-notice`);
  },
  applyAdjustment: async (id: string): Promise<void> => {
    await apiClient.post(`/rent/adjustments/${id}/apply`);
  },
  getAnalytics: async (): Promise<RentAnalytics> => {
    const response = await apiClient.get('/rent/analytics');
    return response.data;
  },
  getUnitStatuses: async (): Promise<UnitRentStatus[]> => {
    const response = await apiClient.get('/rent/unit-statuses');
    return response.data;
  },
  getMarketData: async (propertyId: string): Promise<MarketComparison> => {
    const response = await apiClient.get(`/rent/market-data/${propertyId}`);
    return response.data;
  },
  checkCompliance: async (propertyId: string, proposedIncrease: number): Promise<RegulatoryCompliance> => {
    const response = await apiClient.post('/rent/check-compliance', { propertyId, proposedIncrease });
    return response.data;
  },
  calculateRecommendation: async (unitId: string): Promise<{ recommended_rent: number; recommended_percent: number }> => {
    const response = await apiClient.get(`/rent/recommendation/${unitId}`);
    return response.data;
  }
};

const statusConfig = {
  draft: { label: 'Draft', color: 'bg-gray-100 text-gray-600' },
  pending_approval: { label: 'Pending Approval', color: 'bg-amber-100 text-amber-700' },
  approved: { label: 'Approved', color: 'bg-blue-100 text-blue-700' },
  notice_sent: { label: 'Notice Sent', color: 'bg-violet-100 text-violet-700' },
  accepted: { label: 'Accepted', color: 'bg-emerald-100 text-emerald-700' },
  rejected: { label: 'Rejected', color: 'bg-red-100 text-red-700' },
  applied: { label: 'Applied', color: 'bg-cyan-100 text-cyan-700' }
};

const recommendationConfig = {
  increase: { label: 'Increase', color: 'bg-emerald-100 text-emerald-700', icon: TrendingUp },
  hold: { label: 'Hold', color: 'bg-gray-100 text-gray-600', icon: Target },
  decrease: { label: 'Decrease', color: 'bg-red-100 text-red-700', icon: TrendingDown }
};

export const RentAdjustmentCalculator: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [adjustments, setAdjustments] = useState<RentAdjustment[]>([]);
  const [unitStatuses, setUnitStatuses] = useState<UnitRentStatus[]>([]);
  const [analytics, setAnalytics] = useState<RentAnalytics | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAdjustment, setSelectedAdjustment] = useState<RentAdjustment | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showCalculatorModal, setShowCalculatorModal] = useState(false);
  const [selectedUnit, setSelectedUnit] = useState<UnitRentStatus | null>(null);
  const [activeTab, setActiveTab] = useState<'adjustments' | 'analysis'>('analysis');

  useEffect(() => {
    loadData();
  }, [statusFilter]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [adjustmentsData, analyticsData, statusesData] = await Promise.all([
        rentApi.getAdjustments(statusFilter !== 'all' ? statusFilter : undefined),
        rentApi.getAnalytics(),
        rentApi.getUnitStatuses()
      ]);
      setAdjustments(adjustmentsData);
      setAnalytics(analyticsData);
      setUnitStatuses(statusesData);
    } catch (error) {
      showToast('Failed to load data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (adjustment: RentAdjustment) => {
    try {
      await rentApi.approveAdjustment(adjustment.id);
      showToast('Adjustment approved', 'success');
      loadData();
    } catch (error) {
      showToast('Failed to approve adjustment', 'error');
    }
  };

  const handleSendNotice = async (adjustment: RentAdjustment) => {
    try {
      await rentApi.sendNotice(adjustment.id);
      showToast('Notice sent to tenant', 'success');
      loadData();
    } catch (error) {
      showToast('Failed to send notice', 'error');
    }
  };

  const handleApply = async (adjustment: RentAdjustment) => {
    try {
      await rentApi.applyAdjustment(adjustment.id);
      showToast('Rent adjustment applied', 'success');
      loadData();
    } catch (error) {
      showToast('Failed to apply adjustment', 'error');
    }
  };

  const filteredAdjustments = useMemo(() => {
    return adjustments.filter(adj => {
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return (
          adj.property_name.toLowerCase().includes(query) ||
          adj.tenant_name.toLowerCase().includes(query) ||
          (adj.unit_number && adj.unit_number.toLowerCase().includes(query))
        );
      }
      return true;
    });
  }, [adjustments, searchQuery]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Sort unit statuses by market variance
  const sortedUnitStatuses = useMemo(() => {
    return [...unitStatuses].sort((a, b) => b.market_variance_percent - a.market_variance_percent);
  }, [unitStatuses]);

  const belowMarketUnits = sortedUnitStatuses.filter(u => u.market_variance_percent < -5);
  const atMarketUnits = sortedUnitStatuses.filter(u => Math.abs(u.market_variance_percent) <= 5);
  const aboveMarketUnits = sortedUnitStatuses.filter(u => u.market_variance_percent > 5);

  if (loading && !analytics) {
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
          <h1 className="text-2xl font-bold text-gray-900">Rent Adjustment Calculator</h1>
          <p className="text-gray-500 mt-1">Analyze market rates and manage rent adjustments</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
        >
          <Plus size={18} />
          New Adjustment
        </button>
      </div>

      {/* Stats */}
      {analytics && (
        <div className="grid grid-cols-5 gap-4">
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Portfolio Rent</p>
                <p className="text-2xl font-bold text-gray-900">{formatCurrency(analytics.total_portfolio_rent)}</p>
                <p className="text-xs text-gray-400">/month</p>
              </div>
              <div className="p-3 bg-violet-100 rounded-xl">
                <DollarSign className="text-violet-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Avg Rent/Unit</p>
                <p className="text-2xl font-bold text-blue-600">{formatCurrency(analytics.avg_rent_per_unit)}</p>
                <p className="text-xs text-gray-400">${analytics.avg_rent_per_sqft.toFixed(2)}/sqft</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-xl">
                <BarChart3 className="text-blue-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Pending Increases</p>
                <p className="text-2xl font-bold text-amber-600">{analytics.pending_adjustments}</p>
                <p className="text-xs text-gray-400">{formatCurrency(analytics.pending_increase_amount)}/mo</p>
              </div>
              <div className="p-3 bg-amber-100 rounded-xl">
                <Clock className="text-amber-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Below Market</p>
                <p className="text-2xl font-bold text-emerald-600">{analytics.below_market_units}</p>
                <p className="text-xs text-gray-400">units</p>
              </div>
              <div className="p-3 bg-emerald-100 rounded-xl">
                <TrendingUp className="text-emerald-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Revenue Potential</p>
                <p className="text-2xl font-bold text-cyan-600">{formatCurrency(analytics.potential_revenue_increase)}</p>
                <p className="text-xs text-gray-400">/month</p>
              </div>
              <div className="p-3 bg-cyan-100 rounded-xl">
                <Zap className="text-cyan-600" size={20} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-4 border-b">
        <button
          onClick={() => setActiveTab('analysis')}
          className={`px-4 py-3 font-medium border-b-2 -mb-px ${
            activeTab === 'analysis'
              ? 'border-violet-500 text-violet-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          Market Analysis
        </button>
        <button
          onClick={() => setActiveTab('adjustments')}
          className={`px-4 py-3 font-medium border-b-2 -mb-px flex items-center gap-2 ${
            activeTab === 'adjustments'
              ? 'border-violet-500 text-violet-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          Adjustments ({adjustments.length})
          {adjustments.filter(a => a.status === 'pending_approval').length > 0 && (
            <span className="px-2 py-0.5 text-xs bg-amber-500 text-white rounded-full">
              {adjustments.filter(a => a.status === 'pending_approval').length}
            </span>
          )}
        </button>
      </div>

      {/* Market Analysis Tab */}
      {activeTab === 'analysis' && (
        <div className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <TrendingUp className="text-emerald-600" size={20} />
                <h3 className="font-semibold text-emerald-800">Below Market ({belowMarketUnits.length})</h3>
              </div>
              <p className="text-sm text-emerald-600 mb-2">
                Units priced below comparable market rates
              </p>
              <p className="text-2xl font-bold text-emerald-700">
                {formatCurrency(belowMarketUnits.reduce((sum, u) => sum + Math.abs(u.market_variance), 0))}/mo
              </p>
              <p className="text-xs text-emerald-600">potential additional revenue</p>
            </div>
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <Target className="text-gray-600" size={20} />
                <h3 className="font-semibold text-gray-800">At Market ({atMarketUnits.length})</h3>
              </div>
              <p className="text-sm text-gray-600 mb-2">
                Units priced within market range
              </p>
              <p className="text-2xl font-bold text-gray-700">
                {formatCurrency(atMarketUnits.reduce((sum, u) => sum + u.current_rent, 0))}/mo
              </p>
              <p className="text-xs text-gray-600">current revenue</p>
            </div>
            <div className="bg-red-50 border border-red-200 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <TrendingDown className="text-red-600" size={20} />
                <h3 className="font-semibold text-red-800">Above Market ({aboveMarketUnits.length})</h3>
              </div>
              <p className="text-sm text-red-600 mb-2">
                Units priced above comparable market rates
              </p>
              <p className="text-2xl font-bold text-red-700">
                {aboveMarketUnits.length > 0 ? `${aboveMarketUnits[0]?.market_variance_percent?.toFixed(1) || 0}%` : '0%'}
              </p>
              <p className="text-xs text-red-600">average premium</p>
            </div>
          </div>

          {/* Unit Analysis Table */}
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="p-4 border-b">
              <h3 className="font-semibold text-gray-900">Unit Rent Analysis</h3>
            </div>
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Property / Unit</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Tenant</th>
                  <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Current Rent</th>
                  <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Market Rent</th>
                  <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Variance</th>
                  <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Last Increase</th>
                  <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Recommendation</th>
                  <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {sortedUnitStatuses.map(unit => {
                  const rec = recommendationConfig[unit.recommendation];
                  const RecIcon = rec.icon;
                  
                  return (
                    <tr key={`${unit.property_id}-${unit.unit_id}`} className="hover:bg-gray-50">
                      <td className="px-4 py-4">
                        <div>
                          <p className="font-medium text-gray-900">{unit.property_name}</p>
                          <p className="text-sm text-gray-500">Unit {unit.unit_number}</p>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <p className="text-gray-600">{unit.tenant_name || 'Vacant'}</p>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <p className="font-semibold text-gray-900">{formatCurrency(unit.current_rent)}</p>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <p className="text-gray-600">{formatCurrency(unit.market_rent)}</p>
                      </td>
                      <td className="px-4 py-4 text-center">
                        <span className={`font-medium ${
                          unit.market_variance_percent < -5 ? 'text-emerald-600' :
                          unit.market_variance_percent > 5 ? 'text-red-600' :
                          'text-gray-600'
                        }`}>
                          {unit.market_variance_percent > 0 ? '+' : ''}{unit.market_variance_percent.toFixed(1)}%
                        </span>
                        <p className="text-xs text-gray-500">
                          {formatCurrency(Math.abs(unit.market_variance))}
                        </p>
                      </td>
                      <td className="px-4 py-4 text-center">
                        {unit.last_increase_date ? (
                          <div>
                            <p className="text-sm text-gray-600">
                              {format(parseISO(unit.last_increase_date), 'MMM yyyy')}
                            </p>
                            <p className="text-xs text-gray-400">{unit.months_since_increase} months ago</p>
                          </div>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                      <td className="px-4 py-4 text-center">
                        <Badge className={rec.color}>
                          <RecIcon size={12} className="mr-1" />
                          {rec.label}
                        </Badge>
                        {unit.recommended_increase_percent && (
                          <p className="text-xs text-gray-500 mt-1">
                            +{unit.recommended_increase_percent.toFixed(1)}%
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => {
                              setSelectedUnit(unit);
                              setShowCalculatorModal(true);
                            }}
                            className="px-3 py-1.5 text-sm bg-violet-100 text-violet-700 rounded-lg hover:bg-violet-200"
                          >
                            Calculate
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {sortedUnitStatuses.length === 0 && (
              <div className="text-center py-12">
                <Calculator className="mx-auto text-gray-300 mb-4" size={48} />
                <h3 className="font-semibold text-gray-900">No Units Found</h3>
                <p className="text-gray-500 mt-1">Add properties to see rent analysis</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Adjustments Tab */}
      {activeTab === 'adjustments' && (
        <>
          {/* Filters */}
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="text"
                  placeholder="Search adjustments..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                />
              </div>

              <div className="flex items-center gap-2">
                {['all', 'pending_approval', 'notice_sent', 'applied'].map(status => (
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

          {/* Adjustments Table */}
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Property / Tenant</th>
                  <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Current Rent</th>
                  <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Proposed Rent</th>
                  <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Increase</th>
                  <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Effective Date</th>
                  <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Status</th>
                  <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredAdjustments.map(adjustment => {
                  const status = statusConfig[adjustment.status];
                  
                  return (
                    <tr key={adjustment.id} className="hover:bg-gray-50">
                      <td className="px-4 py-4">
                        <div>
                          <p className="font-medium text-gray-900">{adjustment.property_name}</p>
                          {adjustment.unit_number && (
                            <p className="text-sm text-gray-500">Unit {adjustment.unit_number}</p>
                          )}
                          <p className="text-sm text-gray-500">{adjustment.tenant_name}</p>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <p className="font-semibold text-gray-900">{formatCurrency(adjustment.current_rent)}</p>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <p className="font-semibold text-emerald-600">{formatCurrency(adjustment.proposed_rent)}</p>
                      </td>
                      <td className="px-4 py-4 text-center">
                        <p className={`font-medium ${adjustment.adjustment_type === 'increase' ? 'text-emerald-600' : 'text-red-600'}`}>
                          {adjustment.adjustment_type === 'increase' ? '+' : ''}{formatCurrency(adjustment.adjustment_amount)}
                        </p>
                        <p className="text-xs text-gray-500">
                          {adjustment.adjustment_type === 'increase' ? '+' : ''}{adjustment.adjustment_percent.toFixed(1)}%
                        </p>
                      </td>
                      <td className="px-4 py-4 text-center">
                        <p className="text-gray-600">
                          {format(parseISO(adjustment.effective_date), 'MMM d, yyyy')}
                        </p>
                      </td>
                      <td className="px-4 py-4 text-center">
                        <Badge className={status.color}>{status.label}</Badge>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center justify-end gap-1">
                          {adjustment.status === 'pending_approval' && (
                            <button
                              onClick={() => handleApprove(adjustment)}
                              className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                            >
                              Approve
                            </button>
                          )}
                          {adjustment.status === 'approved' && (
                            <button
                              onClick={() => handleSendNotice(adjustment)}
                              className="px-3 py-1.5 text-sm bg-violet-600 text-white rounded-lg hover:bg-violet-700"
                            >
                              Send Notice
                            </button>
                          )}
                          {adjustment.status === 'accepted' && (
                            <button
                              onClick={() => handleApply(adjustment)}
                              className="px-3 py-1.5 text-sm bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
                            >
                              Apply
                            </button>
                          )}
                          <button
                            onClick={() => setSelectedAdjustment(adjustment)}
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

            {filteredAdjustments.length === 0 && (
              <div className="text-center py-12">
                <Calculator className="mx-auto text-gray-300 mb-4" size={48} />
                <h3 className="font-semibold text-gray-900">No Adjustments Found</h3>
                <p className="text-gray-500 mt-1">Create your first rent adjustment</p>
              </div>
            )}
          </div>
        </>
      )}

      {/* Create Modal */}
      {showCreateModal && (
        <CreateAdjustmentModal
          onClose={() => setShowCreateModal(false)}
          onCreated={() => {
            setShowCreateModal(false);
            loadData();
          }}
        />
      )}

      {/* Calculator Modal */}
      {showCalculatorModal && selectedUnit && (
        <RentCalculatorModal
          unit={selectedUnit}
          onClose={() => {
            setShowCalculatorModal(false);
            setSelectedUnit(null);
          }}
          onCreateAdjustment={() => {
            setShowCalculatorModal(false);
            setSelectedUnit(null);
            setShowCreateModal(true);
          }}
        />
      )}

      {/* Detail Modal */}
      {selectedAdjustment && (
        <AdjustmentDetailModal
          adjustment={selectedAdjustment}
          onClose={() => setSelectedAdjustment(null)}
          onApprove={() => {
            handleApprove(selectedAdjustment);
            setSelectedAdjustment(null);
          }}
          onSendNotice={() => {
            handleSendNotice(selectedAdjustment);
            setSelectedAdjustment(null);
          }}
        />
      )}
    </div>
  );
};

// Create Adjustment Modal
interface CreateAdjustmentModalProps {
  onClose: () => void;
  onCreated: () => void;
}

const CreateAdjustmentModal: React.FC<CreateAdjustmentModalProps> = ({ onClose, onCreated }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    property_id: '',
    unit_id: '',
    tenant_id: '',
    current_rent: '',
    proposed_rent: '',
    effective_date: '',
    justification: ''
  });

  const adjustmentAmount = parseFloat(formData.proposed_rent || '0') - parseFloat(formData.current_rent || '0');
  const adjustmentPercent = formData.current_rent ? (adjustmentAmount / parseFloat(formData.current_rent)) * 100 : 0;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      await rentApi.createAdjustment({
        ...formData,
        current_rent: parseFloat(formData.current_rent),
        proposed_rent: parseFloat(formData.proposed_rent),
        adjustment_amount: adjustmentAmount,
        adjustment_percent: adjustmentPercent,
        adjustment_type: adjustmentAmount > 0 ? 'increase' : adjustmentAmount < 0 ? 'decrease' : 'no_change'
      });
      showToast('Adjustment created', 'success');
      onCreated();
    } catch (error) {
      showToast('Failed to create adjustment', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Create Rent Adjustment" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Property *</label>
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
            <label className="block text-sm font-medium text-gray-700 mb-1">Unit *</label>
            <select
              value={formData.unit_id}
              onChange={(e) => setFormData(prev => ({ ...prev, unit_id: e.target.value }))}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              <option value="">Select unit...</option>
              <option value="101">Unit 101 - John Smith</option>
              <option value="102">Unit 102 - Sarah Johnson</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Current Rent *</label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="number"
                value={formData.current_rent}
                onChange={(e) => setFormData(prev => ({ ...prev, current_rent: e.target.value }))}
                required
                className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Proposed Rent *</label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="number"
                value={formData.proposed_rent}
                onChange={(e) => setFormData(prev => ({ ...prev, proposed_rent: e.target.value }))}
                required
                className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
            </div>
          </div>
        </div>

        {formData.current_rent && formData.proposed_rent && (
          <div className={`p-4 rounded-lg ${adjustmentAmount >= 0 ? 'bg-emerald-50' : 'bg-red-50'}`}>
            <div className="flex justify-between items-center">
              <span className={adjustmentAmount >= 0 ? 'text-emerald-700' : 'text-red-700'}>
                {adjustmentAmount >= 0 ? 'Increase' : 'Decrease'}
              </span>
              <div className="text-right">
                <p className={`text-xl font-bold ${adjustmentAmount >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>
                  {adjustmentAmount >= 0 ? '+' : ''}{formatCurrency(adjustmentAmount)}/mo
                </p>
                <p className={`text-sm ${adjustmentAmount >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                  {adjustmentAmount >= 0 ? '+' : ''}{adjustmentPercent.toFixed(1)}%
                </p>
              </div>
            </div>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Effective Date *</label>
          <input
            type="date"
            value={formData.effective_date}
            onChange={(e) => setFormData(prev => ({ ...prev, effective_date: e.target.value }))}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Justification</label>
          <textarea
            value={formData.justification}
            onChange={(e) => setFormData(prev => ({ ...prev, justification: e.target.value }))}
            rows={3}
            placeholder="Reason for rent adjustment..."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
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
            Create Adjustment
          </button>
        </div>
      </form>
    </Modal>
  );
};

// Rent Calculator Modal
interface RentCalculatorModalProps {
  unit: UnitRentStatus;
  onClose: () => void;
  onCreateAdjustment: () => void;
}

const RentCalculatorModal: React.FC<RentCalculatorModalProps> = ({ unit, onClose, onCreateAdjustment }) => {
  const [increasePercent, setIncreasePercent] = useState(
    unit.recommended_increase_percent?.toString() || '5'
  );
  
  const currentRent = unit.current_rent;
  const proposedRent = currentRent * (1 + parseFloat(increasePercent || '0') / 100);
  const monthlyIncrease = proposedRent - currentRent;
  const annualIncrease = monthlyIncrease * 12;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Rent Calculator" size="md">
      <div className="space-y-6">
        {/* Unit Info */}
        <div className="p-4 bg-gray-50 rounded-lg">
          <h4 className="font-medium text-gray-900">{unit.property_name}</h4>
          <p className="text-sm text-gray-500">Unit {unit.unit_number} • {unit.tenant_name || 'Vacant'}</p>
        </div>

        {/* Current vs Market */}
        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 border rounded-lg">
            <p className="text-sm text-gray-500">Current Rent</p>
            <p className="text-2xl font-bold text-gray-900">{formatCurrency(currentRent)}</p>
          </div>
          <div className="p-4 border rounded-lg">
            <p className="text-sm text-gray-500">Market Rent</p>
            <p className="text-2xl font-bold text-blue-600">{formatCurrency(unit.market_rent)}</p>
            <p className={`text-sm ${unit.market_variance_percent < 0 ? 'text-emerald-600' : 'text-red-600'}`}>
              {unit.market_variance_percent > 0 ? '+' : ''}{unit.market_variance_percent.toFixed(1)}% from market
            </p>
          </div>
        </div>

        {/* Calculator */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Increase Percentage
          </label>
          <div className="flex items-center gap-4">
            <input
              type="range"
              min="0"
              max="20"
              step="0.5"
              value={increasePercent}
              onChange={(e) => setIncreasePercent(e.target.value)}
              className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
            <div className="w-20">
              <div className="relative">
                <input
                  type="number"
                  value={increasePercent}
                  onChange={(e) => setIncreasePercent(e.target.value)}
                  step="0.5"
                  className="w-full px-2 py-1 pr-6 border border-gray-300 rounded-lg text-right"
                />
                <Percent className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
              </div>
            </div>
          </div>
        </div>

        {/* Result */}
        <div className="p-6 bg-violet-50 rounded-xl">
          <div className="text-center">
            <p className="text-sm text-violet-600 mb-1">Proposed New Rent</p>
            <p className="text-4xl font-bold text-violet-700">{formatCurrency(proposedRent)}</p>
            <p className="text-sm text-violet-600 mt-2">
              {formatCurrency(monthlyIncrease)}/mo • {formatCurrency(annualIncrease)}/yr increase
            </p>
          </div>
        </div>

        {/* Quick Options */}
        <div className="grid grid-cols-4 gap-2">
          {[3, 5, 7, 10].map(pct => (
            <button
              key={pct}
              onClick={() => setIncreasePercent(pct.toString())}
              className={`px-3 py-2 text-sm rounded-lg ${
                parseFloat(increasePercent) === pct
                  ? 'bg-violet-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {pct}%
            </button>
          ))}
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            Cancel
          </button>
          <button
            onClick={onCreateAdjustment}
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
          >
            <Plus size={16} />
            Create Adjustment
          </button>
        </div>
      </div>
    </Modal>
  );
};

// Adjustment Detail Modal
interface AdjustmentDetailModalProps {
  adjustment: RentAdjustment;
  onClose: () => void;
  onApprove: () => void;
  onSendNotice: () => void;
}

const AdjustmentDetailModal: React.FC<AdjustmentDetailModalProps> = ({
  adjustment,
  onClose,
  onApprove,
  onSendNotice
}) => {
  const status = statusConfig[adjustment.status];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Adjustment Details" size="lg">
      <div className="space-y-6 max-h-[70vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between p-4 bg-gray-50 rounded-lg">
          <div>
            <h3 className="font-semibold text-gray-900">{adjustment.property_name}</h3>
            {adjustment.unit_number && (
              <p className="text-sm text-gray-500">Unit {adjustment.unit_number}</p>
            )}
            <p className="text-sm text-gray-500">{adjustment.tenant_name}</p>
          </div>
          <Badge className={status.color}>{status.label}</Badge>
        </div>

        {/* Rent Change */}
        <div className="grid grid-cols-3 gap-4">
          <div className="p-4 bg-gray-50 rounded-lg text-center">
            <p className="text-sm text-gray-500">Current Rent</p>
            <p className="text-xl font-bold text-gray-900">{formatCurrency(adjustment.current_rent)}</p>
          </div>
          <div className="p-4 bg-violet-50 rounded-lg text-center flex items-center justify-center">
            <ArrowRight className="text-violet-600" size={32} />
          </div>
          <div className="p-4 bg-emerald-50 rounded-lg text-center">
            <p className="text-sm text-emerald-600">Proposed Rent</p>
            <p className="text-xl font-bold text-emerald-700">{formatCurrency(adjustment.proposed_rent)}</p>
            <p className="text-sm text-emerald-600">
              +{adjustment.adjustment_percent.toFixed(1)}%
            </p>
          </div>
        </div>

        {/* Details */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-3">
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-500">Effective Date</span>
              <span className="font-medium text-gray-900">
                {format(parseISO(adjustment.effective_date), 'MMM d, yyyy')}
              </span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-500">Notice Period</span>
              <span className="font-medium text-gray-900">{adjustment.notice_period_days} days</span>
            </div>
            {adjustment.notice_date && (
              <div className="flex justify-between py-2 border-b">
                <span className="text-gray-500">Notice Sent</span>
                <span className="font-medium text-gray-900">
                  {format(parseISO(adjustment.notice_date), 'MMM d, yyyy')}
                </span>
              </div>
            )}
          </div>
          <div className="space-y-3">
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-500">Monthly Increase</span>
              <span className="font-medium text-emerald-600">
                +{formatCurrency(adjustment.adjustment_amount)}
              </span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-500">Annual Increase</span>
              <span className="font-medium text-emerald-600">
                +{formatCurrency(adjustment.adjustment_amount * 12)}
              </span>
            </div>
          </div>
        </div>

        {/* Justification */}
        {adjustment.justification && (
          <div>
            <h4 className="font-medium text-gray-900 mb-2">Justification</h4>
            <p className="text-gray-600 p-3 bg-gray-50 rounded-lg">{adjustment.justification}</p>
          </div>
        )}

        {/* Market Comparison */}
        {adjustment.market_comparison && (
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Market Comparison</h4>
            <div className="p-4 border rounded-lg">
              <div className="flex items-center justify-between mb-3">
                <span className="text-gray-500">Average Market Rent</span>
                <span className="font-bold text-gray-900">
                  {formatCurrency(adjustment.market_comparison.avg_market_rent)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Market Position</span>
                <Badge className={
                  adjustment.market_comparison.market_position === 'below' ? 'bg-emerald-100 text-emerald-700' :
                  adjustment.market_comparison.market_position === 'above' ? 'bg-red-100 text-red-700' :
                  'bg-gray-100 text-gray-600'
                }>
                  {adjustment.market_comparison.position_percent > 0 ? '+' : ''}
                  {adjustment.market_comparison.position_percent.toFixed(1)}% {adjustment.market_comparison.market_position}
                </Badge>
              </div>
            </div>
          </div>
        )}

        {/* Compliance */}
        {adjustment.regulatory_compliance && (
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Regulatory Compliance</h4>
            <div className={`p-4 rounded-lg ${
              adjustment.regulatory_compliance.is_compliant ? 'bg-emerald-50' : 'bg-red-50'
            }`}>
              <div className="flex items-center gap-2 mb-2">
                {adjustment.regulatory_compliance.is_compliant ? (
                  <CheckCircle className="text-emerald-600" size={20} />
                ) : (
                  <AlertTriangle className="text-red-600" size={20} />
                )}
                <span className={`font-medium ${
                  adjustment.regulatory_compliance.is_compliant ? 'text-emerald-700' : 'text-red-700'
                }`}>
                  {adjustment.regulatory_compliance.is_compliant ? 'Compliant' : 'Compliance Issues'}
                </span>
              </div>
              {adjustment.regulatory_compliance.rent_control_applicable && (
                <p className="text-sm text-gray-600">
                  Max allowed increase: {adjustment.regulatory_compliance.max_increase_percent}%
                  ({formatCurrency(adjustment.regulatory_compliance.max_increase_amount || 0)})
                </p>
              )}
              {adjustment.regulatory_compliance.compliance_issues?.map((issue, i) => (
                <p key={i} className="text-sm text-red-600 mt-1">• {issue}</p>
              ))}
            </div>
          </div>
        )}

        {/* Tenant Response */}
        {adjustment.tenant_response && (
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Tenant Response</h4>
            <div className={`p-4 rounded-lg ${
              adjustment.tenant_response.response === 'accepted' ? 'bg-emerald-50' :
              adjustment.tenant_response.response === 'rejected' ? 'bg-red-50' :
              'bg-amber-50'
            }`}>
              <Badge className={
                adjustment.tenant_response.response === 'accepted' ? 'bg-emerald-100 text-emerald-700' :
                adjustment.tenant_response.response === 'rejected' ? 'bg-red-100 text-red-700' :
                'bg-amber-100 text-amber-700'
              }>
                {adjustment.tenant_response.response.charAt(0).toUpperCase() + adjustment.tenant_response.response.slice(1)}
              </Badge>
              {adjustment.tenant_response.counter_offer && (
                <p className="text-sm mt-2">
                  Counter offer: {formatCurrency(adjustment.tenant_response.counter_offer)}
                </p>
              )}
              {adjustment.tenant_response.notes && (
                <p className="text-sm text-gray-600 mt-2">{adjustment.tenant_response.notes}</p>
              )}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-between pt-4 border-t">
          <div className="flex items-center gap-2">
            {adjustment.status === 'pending_approval' && (
              <button
                onClick={onApprove}
                className="px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700"
              >
                Approve
              </button>
            )}
            {adjustment.status === 'approved' && (
              <button
                onClick={onSendNotice}
                className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
              >
                <Send size={16} />
                Send Notice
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

export default RentAdjustmentCalculator;
