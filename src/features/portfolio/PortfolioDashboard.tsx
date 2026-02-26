// Portfolio Dashboard Component
// src/features/portfolio/PortfolioDashboard.tsx

import React, { useState, useEffect } from 'react';
import {
  Building,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Users,
  Home,
  Calendar,
  AlertTriangle,
  CheckCircle,
  Clock,
  BarChart3,
  PieChart,
  MapPin,
  ArrowUpRight,
  ArrowDownRight,
  Eye,
  Filter,
  Download,
  RefreshCw,
  Loader2,
  Star,
  Percent,
  Wrench,
  FileText,
  ChevronRight
} from 'lucide-react';
import { format, parseISO, subMonths, startOfMonth, endOfMonth } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface PortfolioSummary {
  total_properties: number;
  total_units: number;
  total_sqft: number;
  total_value: number;
  total_equity: number;
  total_debt: number;
  ltv_ratio: number;
  occupancy_rate: number;
  occupied_units: number;
  vacant_units: number;
  units_on_notice: number;
  average_rent: number;
  market_rent_average: number;
  rent_to_market_ratio: number;
}

interface FinancialSummary {
  period: string;
  gross_income: number;
  operating_expenses: number;
  noi: number;
  debt_service: number;
  cash_flow: number;
  cap_rate: number;
  cash_on_cash: number;
  expense_ratio: number;
  income_breakdown: { category: string; amount: number }[];
  expense_breakdown: { category: string; amount: number }[];
  trends: {
    income_change: number;
    expense_change: number;
    noi_change: number;
    occupancy_change: number;
  };
}

interface PropertyPerformance {
  id: string;
  name: string;
  address: string;
  type: string;
  units: number;
  occupancy: number;
  monthly_income: number;
  monthly_expenses: number;
  noi: number;
  cap_rate: number;
  cash_flow: number;
  value: number;
  equity: number;
  roi: number;
  performance_score: number;
  issues: number;
}

interface PortfolioAlert {
  id: string;
  type: 'lease_expiring' | 'rent_delinquent' | 'maintenance_overdue' | 'inspection_due' | 'insurance_expiring' | 'vacancy';
  severity: 'high' | 'medium' | 'low';
  property_name: string;
  unit_number?: string;
  message: string;
  due_date?: string;
  amount?: number;
}

const portfolioApi = {
  getSummary: async (): Promise<PortfolioSummary> => {
    const response = await apiClient.get('/portfolio/summary');
    return response.data;
  },
  getFinancials: async (period: string): Promise<FinancialSummary> => {
    const response = await apiClient.get('/portfolio/financials', { params: { period } });
    return response.data;
  },
  getPropertyPerformance: async (): Promise<PropertyPerformance[]> => {
    const response = await apiClient.get('/portfolio/performance');
    return response.data;
  },
  getAlerts: async (): Promise<PortfolioAlert[]> => {
    const response = await apiClient.get('/portfolio/alerts');
    return response.data;
  },
  getHistoricalData: async (months: number): Promise<any[]> => {
    const response = await apiClient.get('/portfolio/history', { params: { months } });
    return response.data;
  },
  exportReport: async (format: 'pdf' | 'xlsx'): Promise<Blob> => {
    const response = await apiClient.get('/portfolio/export', {
      params: { format },
      responseType: 'blob'
    });
    return response.data;
  }
};

const alertTypeConfig = {
  lease_expiring: { label: 'Lease Expiring', icon: Calendar, color: 'text-amber-600' },
  rent_delinquent: { label: 'Rent Delinquent', icon: DollarSign, color: 'text-red-600' },
  maintenance_overdue: { label: 'Maintenance Overdue', icon: Wrench, color: 'text-orange-600' },
  inspection_due: { label: 'Inspection Due', icon: CheckCircle, color: 'text-blue-600' },
  insurance_expiring: { label: 'Insurance Expiring', icon: FileText, color: 'text-violet-600' },
  vacancy: { label: 'Vacancy', icon: Home, color: 'text-gray-600' }
};

export const PortfolioDashboard: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState<PortfolioSummary | null>(null);
  const [financials, setFinancials] = useState<FinancialSummary | null>(null);
  const [properties, setProperties] = useState<PropertyPerformance[]>([]);
  const [alerts, setAlerts] = useState<PortfolioAlert[]>([]);
  const [period, setPeriod] = useState(format(new Date(), 'yyyy-MM'));
  const [sortBy, setSortBy] = useState<'noi' | 'occupancy' | 'roi' | 'issues'>('noi');

  useEffect(() => {
    loadData();
  }, [period]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [summaryData, financialsData, propertiesData, alertsData] = await Promise.all([
        portfolioApi.getSummary(),
        portfolioApi.getFinancials(period),
        portfolioApi.getPropertyPerformance(),
        portfolioApi.getAlerts()
      ]);
      setSummary(summaryData);
      setFinancials(financialsData);
      setProperties(propertiesData);
      setAlerts(alertsData);
    } catch (error) {
      showToast('Failed to load portfolio data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async (format: 'pdf' | 'xlsx') => {
    try {
      const blob = await portfolioApi.exportReport(format);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `portfolio-report.${format}`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Report exported', 'success');
    } catch (error) {
      showToast('Failed to export report', 'error');
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatPercent = (value: number) => {
    return `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`;
  };

  const sortedProperties = [...properties].sort((a, b) => {
    switch (sortBy) {
      case 'noi': return b.noi - a.noi;
      case 'occupancy': return b.occupancy - a.occupancy;
      case 'roi': return b.roi - a.roi;
      case 'issues': return b.issues - a.issues;
      default: return 0;
    }
  });

  const highPriorityAlerts = alerts.filter(a => a.severity === 'high');

  if (loading && !summary) {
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
          <h1 className="text-2xl font-bold text-gray-900">Portfolio Dashboard</h1>
          <p className="text-gray-500 mt-1">Overview of your property portfolio performance</p>
        </div>
        <div className="flex items-center gap-3">
          <input
            type="month"
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
          <button
            onClick={() => handleExport('pdf')}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2"
          >
            <Download size={18} />
            Export
          </button>
          <button
            onClick={loadData}
            className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            <RefreshCw size={18} />
          </button>
        </div>
      </div>

      {/* Alerts Banner */}
      {highPriorityAlerts.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <AlertTriangle className="text-red-500" size={24} />
              <div>
                <p className="font-medium text-red-800">
                  {highPriorityAlerts.length} High Priority Alert{highPriorityAlerts.length > 1 ? 's' : ''}
                </p>
                <p className="text-sm text-red-600">
                  {highPriorityAlerts[0].message}
                  {highPriorityAlerts.length > 1 && ` (+${highPriorityAlerts.length - 1} more)`}
                </p>
              </div>
            </div>
            <button className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">
              View All
            </button>
          </div>
        </div>
      )}

      {/* Portfolio Summary */}
      {summary && (
        <div className="grid grid-cols-6 gap-4">
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Properties</p>
                <p className="text-2xl font-bold text-gray-900">{summary.total_properties}</p>
                <p className="text-xs text-gray-400">{summary.total_units} units</p>
              </div>
              <div className="p-3 bg-violet-100 rounded-xl">
                <Building className="text-violet-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Occupancy</p>
                <p className="text-2xl font-bold text-emerald-600">{summary.occupancy_rate.toFixed(1)}%</p>
                <p className="text-xs text-gray-400">{summary.occupied_units}/{summary.total_units} units</p>
              </div>
              <div className="p-3 bg-emerald-100 rounded-xl">
                <Users className="text-emerald-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Portfolio Value</p>
                <p className="text-2xl font-bold text-gray-900">{formatCurrency(summary.total_value)}</p>
                <p className="text-xs text-gray-400">{formatCurrency(summary.total_equity)} equity</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-xl">
                <TrendingUp className="text-blue-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">LTV Ratio</p>
                <p className="text-2xl font-bold text-amber-600">{summary.ltv_ratio.toFixed(1)}%</p>
                <p className="text-xs text-gray-400">{formatCurrency(summary.total_debt)} debt</p>
              </div>
              <div className="p-3 bg-amber-100 rounded-xl">
                <Percent className="text-amber-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Avg Rent</p>
                <p className="text-2xl font-bold text-gray-900">{formatCurrency(summary.average_rent)}</p>
                <p className="text-xs text-gray-400">{formatCurrency(summary.market_rent_average)} market</p>
              </div>
              <div className="p-3 bg-gray-100 rounded-xl">
                <DollarSign className="text-gray-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Vacant</p>
                <p className="text-2xl font-bold text-red-600">{summary.vacant_units}</p>
                <p className="text-xs text-gray-400">{summary.units_on_notice} on notice</p>
              </div>
              <div className="p-3 bg-red-100 rounded-xl">
                <Home className="text-red-600" size={20} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Financial Performance */}
      {financials && (
        <div className="grid grid-cols-3 gap-4">
          {/* Key Metrics */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Monthly Performance</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Gross Income</span>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">{formatCurrency(financials.gross_income)}</p>
                  <p className={`text-xs flex items-center gap-1 ${financials.trends.income_change >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                    {financials.trends.income_change >= 0 ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                    {formatPercent(financials.trends.income_change)}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Operating Expenses</span>
                <div className="text-right">
                  <p className="font-semibold text-red-600">{formatCurrency(financials.operating_expenses)}</p>
                  <p className={`text-xs flex items-center gap-1 ${financials.trends.expense_change <= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                    {financials.trends.expense_change <= 0 ? <ArrowDownRight size={12} /> : <ArrowUpRight size={12} />}
                    {formatPercent(financials.trends.expense_change)}
                  </p>
                </div>
              </div>
              <div className="border-t pt-4 flex items-center justify-between">
                <span className="font-medium text-gray-900">NOI</span>
                <div className="text-right">
                  <p className="font-bold text-emerald-600 text-lg">{formatCurrency(financials.noi)}</p>
                  <p className={`text-xs flex items-center gap-1 ${financials.trends.noi_change >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                    {financials.trends.noi_change >= 0 ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                    {formatPercent(financials.trends.noi_change)} vs last month
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Debt Service</span>
                <p className="font-semibold text-gray-900">{formatCurrency(financials.debt_service)}</p>
              </div>
              <div className="border-t pt-4 flex items-center justify-between">
                <span className="font-medium text-gray-900">Cash Flow</span>
                <p className={`font-bold text-lg ${financials.cash_flow >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                  {formatCurrency(financials.cash_flow)}
                </p>
              </div>
            </div>
          </div>

          {/* Key Ratios */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Key Ratios</h3>
            <div className="space-y-6">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-600">Cap Rate</span>
                  <span className="font-bold text-gray-900">{financials.cap_rate.toFixed(2)}%</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-violet-500 rounded-full"
                    style={{ width: `${Math.min(financials.cap_rate * 10, 100)}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-600">Cash-on-Cash Return</span>
                  <span className="font-bold text-gray-900">{financials.cash_on_cash.toFixed(2)}%</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-emerald-500 rounded-full"
                    style={{ width: `${Math.min(financials.cash_on_cash * 5, 100)}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-600">Expense Ratio</span>
                  <span className="font-bold text-gray-900">{financials.expense_ratio.toFixed(1)}%</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full ${financials.expense_ratio < 40 ? 'bg-emerald-500' : financials.expense_ratio < 50 ? 'bg-amber-500' : 'bg-red-500'}`}
                    style={{ width: `${financials.expense_ratio}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-600">Occupancy Rate</span>
                  <span className="font-bold text-gray-900">{summary?.occupancy_rate.toFixed(1)}%</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full ${(summary?.occupancy_rate || 0) >= 95 ? 'bg-emerald-500' : (summary?.occupancy_rate || 0) >= 90 ? 'bg-amber-500' : 'bg-red-500'}`}
                    style={{ width: `${summary?.occupancy_rate || 0}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Income/Expense Breakdown */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Income Breakdown</h3>
            <div className="space-y-3">
              {financials.income_breakdown.map(item => (
                <div key={item.category} className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">{item.category}</span>
                  <span className="font-medium text-gray-900">{formatCurrency(item.amount)}</span>
                </div>
              ))}
            </div>
            <div className="border-t my-4" />
            <h3 className="font-semibold text-gray-900 mb-4">Top Expenses</h3>
            <div className="space-y-3">
              {financials.expense_breakdown.slice(0, 5).map(item => (
                <div key={item.category} className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">{item.category}</span>
                  <span className="font-medium text-red-600">{formatCurrency(item.amount)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Property Performance Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="p-4 border-b flex items-center justify-between">
          <h3 className="font-semibold text-gray-900">Property Performance</h3>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-violet-500"
            >
              <option value="noi">NOI</option>
              <option value="occupancy">Occupancy</option>
              <option value="roi">ROI</option>
              <option value="issues">Issues</option>
            </select>
          </div>
        </div>
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Property</th>
              <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Units</th>
              <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Occupancy</th>
              <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Income</th>
              <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Expenses</th>
              <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">NOI</th>
              <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Cap Rate</th>
              <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">ROI</th>
              <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Score</th>
              <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {sortedProperties.map(property => (
              <tr key={property.id} className="hover:bg-gray-50">
                <td className="px-4 py-4">
                  <div>
                    <p className="font-medium text-gray-900">{property.name}</p>
                    <p className="text-sm text-gray-500 flex items-center gap-1">
                      <MapPin size={12} />
                      {property.address}
                    </p>
                  </div>
                </td>
                <td className="px-4 py-4 text-center text-gray-600">{property.units}</td>
                <td className="px-4 py-4 text-center">
                  <span className={`font-medium ${
                    property.occupancy >= 95 ? 'text-emerald-600' :
                    property.occupancy >= 90 ? 'text-amber-600' :
                    'text-red-600'
                  }`}>
                    {property.occupancy.toFixed(1)}%
                  </span>
                </td>
                <td className="px-4 py-4 text-right text-emerald-600 font-medium">
                  {formatCurrency(property.monthly_income)}
                </td>
                <td className="px-4 py-4 text-right text-red-600">
                  {formatCurrency(property.monthly_expenses)}
                </td>
                <td className="px-4 py-4 text-right font-semibold text-gray-900">
                  {formatCurrency(property.noi)}
                </td>
                <td className="px-4 py-4 text-center text-gray-600">
                  {property.cap_rate.toFixed(2)}%
                </td>
                <td className="px-4 py-4 text-center">
                  <span className={property.roi >= 0 ? 'text-emerald-600' : 'text-red-600'}>
                    {property.roi.toFixed(1)}%
                  </span>
                </td>
                <td className="px-4 py-4 text-center">
                  <div className="flex items-center justify-center">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold ${
                      property.performance_score >= 80 ? 'bg-emerald-500' :
                      property.performance_score >= 60 ? 'bg-amber-500' :
                      'bg-red-500'
                    }`}>
                      {property.performance_score}
                    </div>
                  </div>
                </td>
                <td className="px-4 py-4">
                  <div className="flex items-center justify-end gap-2">
                    {property.issues > 0 && (
                      <Badge className="bg-red-100 text-red-700">
                        {property.issues} issues
                      </Badge>
                    )}
                    <button className="p-2 text-gray-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg">
                      <Eye size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Alerts Section */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="p-4 border-b flex items-center justify-between">
          <h3 className="font-semibold text-gray-900">Portfolio Alerts</h3>
          <Badge className="bg-gray-100 text-gray-700">{alerts.length} total</Badge>
        </div>
        <div className="divide-y max-h-96 overflow-y-auto">
          {alerts.slice(0, 10).map(alert => {
            const config = alertTypeConfig[alert.type];
            const Icon = config.icon;

            return (
              <div key={alert.id} className="p-4 hover:bg-gray-50 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={`p-2 rounded-lg ${
                    alert.severity === 'high' ? 'bg-red-100' :
                    alert.severity === 'medium' ? 'bg-amber-100' :
                    'bg-gray-100'
                  }`}>
                    <Icon className={config.color} size={20} />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{alert.message}</p>
                    <p className="text-sm text-gray-500">
                      {alert.property_name}
                      {alert.unit_number && ` - Unit ${alert.unit_number}`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  {alert.amount && (
                    <span className="font-medium text-gray-900">{formatCurrency(alert.amount)}</span>
                  )}
                  {alert.due_date && (
                    <span className="text-sm text-gray-500">
                      Due {format(parseISO(alert.due_date), 'MMM d')}
                    </span>
                  )}
                  <Badge className={
                    alert.severity === 'high' ? 'bg-red-100 text-red-700' :
                    alert.severity === 'medium' ? 'bg-amber-100 text-amber-700' :
                    'bg-gray-100 text-gray-600'
                  }>
                    {alert.severity}
                  </Badge>
                  <ChevronRight className="text-gray-400" size={20} />
                </div>
              </div>
            );
          })}
        </div>
        {alerts.length > 10 && (
          <div className="p-4 border-t text-center">
            <button className="text-violet-600 hover:underline">
              View all {alerts.length} alerts
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default PortfolioDashboard;
