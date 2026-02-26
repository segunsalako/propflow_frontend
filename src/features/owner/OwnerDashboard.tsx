// Owner Portal Dashboard
// frontend/src/features/owner/OwnerDashboard.tsx

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Building2,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Calendar,
  FileText,
  Download,
  PieChart,
  BarChart3,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  CheckCircle,
  AlertCircle,
  ChevronRight,
  Wallet,
  Home,
  Percent,
  Eye,
  FileCheck
} from 'lucide-react';
import api from '../../services/api';

const OwnerDashboard: React.FC = () => {
  const [selectedProperty, setSelectedProperty] = useState<string | null>(null);
  const [dateRange, setDateRange] = useState('ytd');

  // Fetch owner dashboard data
  const { data: dashboardData, isLoading: dashboardLoading } = useQuery({
    queryKey: ['owner-dashboard'],
    queryFn: () => api.get('/owner/dashboard').then(r => r.data)
  });

  // Fetch distributions
  const { data: distributions } = useQuery({
    queryKey: ['owner-distributions'],
    queryFn: () => api.get('/owner/distributions', { params: { limit: 5 } }).then(r => r.data)
  });

  // Fetch ROI data
  const { data: roiData } = useQuery({
    queryKey: ['owner-roi'],
    queryFn: () => api.get('/owner/roi').then(r => r.data)
  });

  // Fetch pending approvals
  const { data: approvals } = useQuery({
    queryKey: ['owner-approvals'],
    queryFn: () => api.get('/owner/approvals').then(r => r.data)
  });

  if (dashboardLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const portfolioSummary = dashboardData?.portfolio_summary;
  const properties = dashboardData?.properties || [];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-900 text-white">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Owner Portal</h1>
              <p className="text-blue-200 mt-1">Investment Overview & Performance</p>
            </div>
            <div className="flex items-center space-x-4">
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white"
              >
                <option value="mtd" className="text-gray-900">Month to Date</option>
                <option value="qtd" className="text-gray-900">Quarter to Date</option>
                <option value="ytd" className="text-gray-900">Year to Date</option>
                <option value="all" className="text-gray-900">All Time</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Portfolio Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 -mt-16">
          <SummaryCard
            title="Total Equity"
            value={`$${(roiData?.portfolio_summary?.total_equity_value || 0).toLocaleString()}`}
            subtitle="Current market value"
            icon={Wallet}
            color="blue"
          />
          <SummaryCard
            title="YTD Distributions"
            value={`$${(distributions?.summary?.ytd_distributed || 0).toLocaleString()}`}
            subtitle={`${distributions?.summary?.distribution_count || 0} payments`}
            icon={DollarSign}
            color="green"
          />
          <SummaryCard
            title="Portfolio NOI"
            value={`$${(portfolioSummary?.monthly_your_share || 0).toLocaleString()}`}
            subtitle="Your share this month"
            icon={TrendingUp}
            color="indigo"
          />
          <SummaryCard
            title="Portfolio ROI"
            value={`${roiData?.portfolio_summary?.portfolio_roi || 0}%`}
            subtitle="Total return"
            icon={Percent}
            color="purple"
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
          {/* Property Performance */}
          <div className="lg:col-span-2 space-y-6">
            {/* Properties List */}
            <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
              <div className="p-6 border-b">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                    <Building2 className="h-5 w-5 text-blue-600 mr-2" />
                    Property Performance
                  </h2>
                  <span className="text-sm text-gray-500">
                    {properties.length} {properties.length === 1 ? 'property' : 'properties'}
                  </span>
                </div>
              </div>
              <div className="divide-y">
                {properties.map((property: any) => (
                  <PropertyRow key={property.property.id} property={property} />
                ))}
              </div>
            </div>

            {/* Investment Returns Chart */}
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <BarChart3 className="h-5 w-5 text-blue-600 mr-2" />
                Investment Returns
              </h2>
              <div className="space-y-4">
                {roiData?.investments?.map((investment: any) => (
                  <div key={investment.property.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">{investment.property.name}</p>
                      <p className="text-sm text-gray-500">
                        Invested: ${investment.investment.amount.toLocaleString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className={`font-bold ${parseFloat(investment.returns.roi_percent) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {parseFloat(investment.returns.roi_percent) >= 0 ? '+' : ''}{investment.returns.roi_percent}%
                      </p>
                      <p className="text-sm text-gray-500">
                        ${investment.returns.total_return.toLocaleString()} return
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Pending Approvals */}
            {approvals && approvals.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
                <div className="p-4 border-b bg-amber-50">
                  <h3 className="font-semibold text-amber-800 flex items-center">
                    <AlertCircle className="h-5 w-5 mr-2" />
                    Pending Approvals ({approvals.length})
                  </h3>
                </div>
                <div className="divide-y">
                  {approvals.slice(0, 3).map((approval: any) => (
                    <div key={approval.id} className="p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium text-gray-900">{approval.description}</p>
                          <p className="text-sm text-gray-500">{approval.property_name}</p>
                        </div>
                        <p className="font-semibold text-gray-900">
                          ${parseFloat(approval.amount).toLocaleString()}
                        </p>
                      </div>
                      <div className="flex space-x-2 mt-3">
                        <button className="flex-1 px-3 py-1.5 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700">
                          Approve
                        </button>
                        <button className="flex-1 px-3 py-1.5 border border-gray-300 text-gray-700 text-sm rounded-lg hover:bg-gray-50">
                          Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Recent Distributions */}
            <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
              <div className="p-4 border-b">
                <h3 className="font-semibold text-gray-900 flex items-center">
                  <DollarSign className="h-5 w-5 text-green-600 mr-2" />
                  Recent Distributions
                </h3>
              </div>
              <div className="divide-y">
                {distributions?.distributions?.slice(0, 5).map((dist: any) => (
                  <div key={dist.id} className="p-4 flex justify-between items-center">
                    <div>
                      <p className="font-medium text-gray-900">${dist.amount.toLocaleString()}</p>
                      <p className="text-sm text-gray-500">
                        {new Date(dist.distribution_date).toLocaleDateString()}
                      </p>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      dist.status === 'completed' ? 'bg-green-100 text-green-700' :
                      dist.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {dist.status}
                    </span>
                  </div>
                ))}
              </div>
              <div className="p-4 border-t bg-gray-50">
                <a href="/owner/distributions" className="text-sm text-blue-600 hover:text-blue-700 flex items-center justify-center">
                  View All Distributions <ChevronRight className="h-4 w-4 ml-1" />
                </a>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-xl shadow-sm border p-4">
              <h3 className="font-semibold text-gray-900 mb-4">Quick Actions</h3>
              <div className="space-y-2">
                <QuickAction
                  icon={FileText}
                  label="View Statements"
                  href="/owner/statements"
                />
                <QuickAction
                  icon={FileCheck}
                  label="Tax Documents"
                  href="/owner/tax-documents"
                />
                <QuickAction
                  icon={PieChart}
                  label="ROI Analysis"
                  href="/owner/roi"
                />
                <QuickAction
                  icon={Download}
                  label="Download Reports"
                  href="/owner/reports"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Summary Card Component
const SummaryCard: React.FC<{
  title: string;
  value: string;
  subtitle: string;
  icon: React.ElementType;
  color: string;
}> = ({ title, value, subtitle, icon: Icon, color }) => {
  const colorClasses: Record<string, string> = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    indigo: 'bg-indigo-500',
    purple: 'bg-purple-500'
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex items-center justify-between">
        <div className={`p-3 rounded-lg ${colorClasses[color]}`}>
          <Icon className="h-6 w-6 text-white" />
        </div>
      </div>
      <div className="mt-4">
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        <p className="text-sm text-gray-500 mt-1">{title}</p>
        <p className="text-xs text-gray-400 mt-1">{subtitle}</p>
      </div>
    </div>
  );
};

// Property Row Component
const PropertyRow: React.FC<{ property: any }> = ({ property }) => {
  const occupancyRate = parseFloat(property.occupancy.rate);
  const noiChange = property.financials.current_month.noi - (property.financials.ytd.noi / 12);
  const isPositive = noiChange >= 0;

  return (
    <div className="p-6 hover:bg-gray-50 transition">
      <div className="flex items-start justify-between">
        <div className="flex items-start space-x-4">
          <div className="p-3 bg-blue-100 rounded-lg">
            <Building2 className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">{property.property.name}</h3>
            <p className="text-sm text-gray-500">{property.property.address}</p>
            <div className="flex items-center space-x-4 mt-2">
              <span className="text-sm text-gray-600">
                {property.ownership.percentage}% ownership
              </span>
              <span className={`text-sm ${occupancyRate >= 95 ? 'text-green-600' : occupancyRate >= 90 ? 'text-yellow-600' : 'text-red-600'}`}>
                {occupancyRate}% occupied
              </span>
            </div>
          </div>
        </div>
        <div className="text-right">
          <p className="text-lg font-bold text-gray-900">
            ${property.financials.current_month.your_share.toLocaleString()}
          </p>
          <p className="text-sm text-gray-500">Your share this month</p>
          <div className={`flex items-center justify-end mt-1 ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
            {isPositive ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
            <span className="text-sm">${Math.abs(noiChange).toLocaleString()}</span>
          </div>
        </div>
      </div>
      
      {/* Property Stats */}
      <div className="grid grid-cols-4 gap-4 mt-4 pt-4 border-t">
        <div>
          <p className="text-xs text-gray-500">Units</p>
          <p className="font-semibold text-gray-900">
            {property.occupancy.occupied}/{property.occupancy.total}
          </p>
        </div>
        <div>
          <p className="text-xs text-gray-500">Monthly NOI</p>
          <p className="font-semibold text-gray-900">
            ${property.financials.current_month.noi.toLocaleString()}
          </p>
        </div>
        <div>
          <p className="text-xs text-gray-500">YTD NOI</p>
          <p className="font-semibold text-gray-900">
            ${property.financials.ytd.noi.toLocaleString()}
          </p>
        </div>
        <div>
          <p className="text-xs text-gray-500">Cap Rate</p>
          <p className="font-semibold text-gray-900">{property.valuation.cap_rate}%</p>
        </div>
      </div>
    </div>
  );
};

// Quick Action Component
const QuickAction: React.FC<{
  icon: React.ElementType;
  label: string;
  href: string;
}> = ({ icon: Icon, label, href }) => (
  <a
    href={href}
    className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition"
  >
    <div className="flex items-center space-x-3">
      <Icon className="h-5 w-5 text-gray-400" />
      <span className="text-sm text-gray-700">{label}</span>
    </div>
    <ChevronRight className="h-4 w-4 text-gray-400" />
  </a>
);

export default OwnerDashboard;
