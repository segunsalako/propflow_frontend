// Owner Portal - Complete Owner Dashboard
// frontend/src/features/portals/OwnerPortal.tsx

import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import {
  Building,
  DollarSign,
  TrendingUp,
  FileText,
  Download,
  CheckCircle,
  XCircle,
  Calendar,
  PieChart,
  BarChart3,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  AlertCircle,
  Eye,
  ChevronRight,
  Wallet
} from 'lucide-react';
import { format, subMonths } from 'date-fns';
import api from '../../services/api';

const OwnerPortal: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedProperty, setSelectedProperty] = useState<string | null>(null);

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: PieChart },
    { id: 'statements', label: 'Statements', icon: FileText },
    { id: 'distributions', label: 'Distributions', icon: Wallet },
    { id: 'tax', label: 'Tax Documents', icon: FileText },
    { id: 'approvals', label: 'Approvals', icon: CheckCircle },
    { id: 'roi', label: 'ROI Analysis', icon: TrendingUp },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">Owner Portal</h1>
              <p className="text-emerald-100">Investment Performance Dashboard</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex space-x-1 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-4 py-3 text-sm font-medium rounded-t-lg transition ${
                  activeTab === tab.id
                    ? 'bg-white text-emerald-600'
                    : 'text-white/80 hover:text-white hover:bg-white/10'
                }`}
              >
                <tab.icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        {activeTab === 'dashboard' && <DashboardTab />}
        {activeTab === 'statements' && <StatementsTab />}
        {activeTab === 'distributions' && <DistributionsTab />}
        {activeTab === 'tax' && <TaxDocumentsTab />}
        {activeTab === 'approvals' && <ApprovalsTab />}
        {activeTab === 'roi' && <ROITab />}
      </div>
    </div>
  );
};

// ============================================
// DASHBOARD TAB
// ============================================

const DashboardTab: React.FC = () => {
  const { data: performance, isLoading } = useQuery({
    queryKey: ['owner-dashboard'],
    queryFn: () => api.get('/owner/dashboard').then(r => r.data)
  });

  if (isLoading) return <LoadingState />;

  const summary = performance?.portfolio_summary;

  return (
    <div className="space-y-6">
      {/* Portfolio Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard
          title="Total Properties"
          value={performance?.properties?.length || 0}
          icon={Building}
          color="blue"
        />
        <StatCard
          title="Monthly NOI (Your Share)"
          value={`$${(summary?.monthly_your_share || 0).toLocaleString()}`}
          icon={DollarSign}
          color="green"
        />
        <StatCard
          title="YTD Income"
          value={`$${(summary?.ytd_your_share || 0).toLocaleString()}`}
          icon={TrendingUp}
          color="emerald"
        />
        <StatCard
          title="Total Equity"
          value={`$${(summary?.total_equity || 0).toLocaleString()}`}
          icon={Wallet}
          color="purple"
        />
      </div>

      {/* Properties Grid */}
      <div className="bg-white rounded-xl shadow-sm border">
        <div className="p-4 border-b">
          <h3 className="text-lg font-semibold">Your Properties</h3>
        </div>
        <div className="divide-y">
          {performance?.properties?.map((property: any) => (
            <PropertyCard key={property.property.id} property={property} />
          ))}
        </div>
      </div>
    </div>
  );
};

const PropertyCard: React.FC<{ property: any }> = ({ property }) => {
  const { property: prop, ownership, occupancy, financials, valuation } = property;

  return (
    <div className="p-4 hover:bg-gray-50">
      <div className="flex justify-between items-start">
        <div>
          <h4 className="font-semibold text-gray-900">{prop.name}</h4>
          <p className="text-sm text-gray-500">{prop.address}</p>
          <p className="text-sm text-emerald-600 mt-1">{ownership.percentage}% Ownership</p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-gray-900">
            ${financials.current_month.your_share.toLocaleString()}
          </p>
          <p className="text-sm text-gray-500">Your monthly share</p>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4 mt-4">
        <div className="text-center p-2 bg-gray-50 rounded-lg">
          <p className="text-lg font-semibold">{occupancy.rate}%</p>
          <p className="text-xs text-gray-500">Occupancy</p>
        </div>
        <div className="text-center p-2 bg-gray-50 rounded-lg">
          <p className="text-lg font-semibold">${financials.current_month.noi.toLocaleString()}</p>
          <p className="text-xs text-gray-500">Monthly NOI</p>
        </div>
        <div className="text-center p-2 bg-gray-50 rounded-lg">
          <p className="text-lg font-semibold">{valuation.cap_rate}%</p>
          <p className="text-xs text-gray-500">Cap Rate</p>
        </div>
        <div className="text-center p-2 bg-gray-50 rounded-lg">
          <p className="text-lg font-semibold">${(valuation.your_equity / 1000).toFixed(0)}K</p>
          <p className="text-xs text-gray-500">Your Equity</p>
        </div>
      </div>
    </div>
  );
};

// ============================================
// STATEMENTS TAB
// ============================================

const StatementsTab: React.FC = () => {
  const { data: statements } = useQuery({
    queryKey: ['owner-statements'],
    queryFn: () => api.get('/owner/statements', { params: { months: 12 } }).then(r => r.data)
  });

  const downloadStatement = async (propertyId: string, year: number, month: number) => {
    const response = await api.get(`/owner/statements/${propertyId}/${year}/${month}/pdf`, {
      responseType: 'blob'
    });
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `statement-${year}-${month}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border">
      <div className="p-4 border-b">
        <h3 className="text-lg font-semibold">Monthly Statements</h3>
      </div>
      <div className="divide-y">
        {statements?.map((statement: any, i: number) => (
          <div key={i} className="p-4 flex justify-between items-center hover:bg-gray-50">
            <div>
              <p className="font-medium">{statement.property_name}</p>
              <p className="text-sm text-gray-500">{statement.period}</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="font-semibold text-gray-900">
                  ${statement.owner_share?.toLocaleString()}
                </p>
                <p className="text-xs text-gray-500">Your Share</p>
              </div>
              <button
                onClick={() => downloadStatement(statement.property_id, statement.year, statement.month)}
                className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg"
              >
                <Download className="h-5 w-5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ============================================
// DISTRIBUTIONS TAB
// ============================================

const DistributionsTab: React.FC = () => {
  const { data } = useQuery({
    queryKey: ['owner-distributions'],
    queryFn: () => api.get('/owner/distributions').then(r => r.data)
  });

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-6 border">
          <p className="text-sm text-gray-500">Total Distributed</p>
          <p className="text-2xl font-bold text-gray-900">
            ${data?.summary?.total_distributed?.toLocaleString()}
          </p>
        </div>
        <div className="bg-white rounded-xl p-6 border">
          <p className="text-sm text-gray-500">YTD Distributions</p>
          <p className="text-2xl font-bold text-emerald-600">
            ${data?.summary?.ytd_distributed?.toLocaleString()}
          </p>
        </div>
        <div className="bg-white rounded-xl p-6 border">
          <p className="text-sm text-gray-500">Average Distribution</p>
          <p className="text-2xl font-bold text-gray-900">
            ${data?.summary?.avg_distribution?.toLocaleString()}
          </p>
        </div>
        <div className="bg-white rounded-xl p-6 border">
          <p className="text-sm text-gray-500">Total Count</p>
          <p className="text-2xl font-bold text-gray-900">
            {data?.summary?.distribution_count}
          </p>
        </div>
      </div>

      {/* Distribution History */}
      <div className="bg-white rounded-xl shadow-sm border">
        <div className="p-4 border-b">
          <h3 className="text-lg font-semibold">Distribution History</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Date</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Property</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Type</th>
                <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Amount</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {data?.distributions?.map((dist: any) => (
                <tr key={dist.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm">
                    {format(new Date(dist.distribution_date), 'MMM d, yyyy')}
                  </td>
                  <td className="px-4 py-3 text-sm">{dist.property_name}</td>
                  <td className="px-4 py-3 text-sm capitalize">{dist.distribution_type}</td>
                  <td className="px-4 py-3 text-sm text-right font-medium">
                    ${dist.amount.toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      dist.status === 'paid' 
                        ? 'bg-green-100 text-green-700'
                        : 'bg-yellow-100 text-yellow-700'
                    }`}>
                      {dist.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// ============================================
// TAX DOCUMENTS TAB
// ============================================

const TaxDocumentsTab: React.FC = () => {
  const { data } = useQuery({
    queryKey: ['owner-tax-documents'],
    queryFn: () => api.get('/owner/tax-documents').then(r => r.data)
  });

  const documentTypes: Record<string, string> = {
    k1: 'Schedule K-1',
    '1099': 'Form 1099',
    '8825': 'Form 8825',
    annual_statement: 'Annual Statement'
  };

  return (
    <div className="space-y-6">
      {data?.available_years?.map((year: string) => (
        <div key={year} className="bg-white rounded-xl shadow-sm border">
          <div className="p-4 border-b">
            <h3 className="text-lg font-semibold">Tax Year {year}</h3>
          </div>
          <div className="divide-y">
            {data.by_year[year]?.map((doc: any) => (
              <div key={doc.id} className="p-4 flex justify-between items-center hover:bg-gray-50">
                <div className="flex items-center space-x-3">
                  <FileText className="h-8 w-8 text-gray-400" />
                  <div>
                    <p className="font-medium">{documentTypes[doc.document_type] || doc.document_type}</p>
                    <p className="text-sm text-gray-500">{doc.property_name || 'All Properties'}</p>
                  </div>
                </div>
                <button className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg">
                  <Download className="h-5 w-5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

// ============================================
// APPROVALS TAB
// ============================================

const ApprovalsTab: React.FC = () => {
  const { data: approvals, refetch } = useQuery({
    queryKey: ['owner-approvals'],
    queryFn: () => api.get('/owner/approvals').then(r => r.data)
  });

  const approveMutation = useMutation({
    mutationFn: ({ id, decision, notes }: any) => 
      api.post(`/owner/approvals/${id}`, { decision, notes }),
    onSuccess: () => refetch()
  });

  return (
    <div className="bg-white rounded-xl shadow-sm border">
      <div className="p-4 border-b">
        <h3 className="text-lg font-semibold">Pending Expense Approvals</h3>
      </div>
      {approvals?.length === 0 ? (
        <div className="p-8 text-center text-gray-500">
          <CheckCircle className="h-12 w-12 mx-auto mb-4 text-green-400" />
          <p>No pending approvals</p>
        </div>
      ) : (
        <div className="divide-y">
          {approvals?.map((approval: any) => (
            <div key={approval.id} className="p-4">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-medium">{approval.description}</p>
                  <p className="text-sm text-gray-500">{approval.property_name}</p>
                  <p className="text-sm text-gray-500">
                    Category: {approval.category} • Date: {format(new Date(approval.expense_date), 'MMM d, yyyy')}
                  </p>
                </div>
                <p className="text-xl font-bold">${parseFloat(approval.amount).toLocaleString()}</p>
              </div>
              <div className="flex space-x-2 mt-4">
                <button
                  onClick={() => approveMutation.mutate({ id: approval.id, decision: 'approved' })}
                  className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                >
                  <CheckCircle className="h-4 w-4" />
                  <span>Approve</span>
                </button>
                <button
                  onClick={() => approveMutation.mutate({ id: approval.id, decision: 'rejected' })}
                  className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                >
                  <XCircle className="h-4 w-4" />
                  <span>Reject</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ============================================
// ROI TAB
// ============================================

const ROITab: React.FC = () => {
  const { data } = useQuery({
    queryKey: ['owner-roi'],
    queryFn: () => api.get('/owner/roi').then(r => r.data)
  });

  return (
    <div className="space-y-6">
      {/* Portfolio Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-6 border">
          <p className="text-sm text-gray-500">Total Invested</p>
          <p className="text-2xl font-bold text-gray-900">
            ${data?.portfolio_summary?.total_invested?.toLocaleString()}
          </p>
        </div>
        <div className="bg-white rounded-xl p-6 border">
          <p className="text-sm text-gray-500">Total Distributions</p>
          <p className="text-2xl font-bold text-emerald-600">
            ${data?.portfolio_summary?.total_distributions?.toLocaleString()}
          </p>
        </div>
        <div className="bg-white rounded-xl p-6 border">
          <p className="text-sm text-gray-500">Current Equity Value</p>
          <p className="text-2xl font-bold text-blue-600">
            ${data?.portfolio_summary?.total_equity_value?.toLocaleString()}
          </p>
        </div>
        <div className="bg-white rounded-xl p-6 border">
          <p className="text-sm text-gray-500">Portfolio ROI</p>
          <p className="text-2xl font-bold text-purple-600">
            {data?.portfolio_summary?.portfolio_roi}%
          </p>
        </div>
      </div>

      {/* Per-Property ROI */}
      <div className="bg-white rounded-xl shadow-sm border">
        <div className="p-4 border-b">
          <h3 className="text-lg font-semibold">Investment Performance by Property</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Property</th>
                <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Invested</th>
                <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Distributions</th>
                <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Current Value</th>
                <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Total Return</th>
                <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">ROI</th>
                <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Cash-on-Cash</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {data?.investments?.map((inv: any) => (
                <tr key={inv.property.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <p className="font-medium">{inv.property.name}</p>
                    <p className="text-xs text-gray-500">{inv.investment.ownership_percentage}% • {inv.returns.years_held} years</p>
                  </td>
                  <td className="px-4 py-3 text-right">${inv.investment.amount.toLocaleString()}</td>
                  <td className="px-4 py-3 text-right text-emerald-600">
                    ${inv.returns.total_distributions.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-right">${inv.returns.current_equity_value.toLocaleString()}</td>
                  <td className="px-4 py-3 text-right font-medium">
                    ${inv.returns.total_return.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span className={inv.returns.roi_percent >= 0 ? 'text-green-600' : 'text-red-600'}>
                      {inv.returns.roi_percent}%
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right text-purple-600">
                    {inv.returns.cash_on_cash_return}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// ============================================
// HELPER COMPONENTS
// ============================================

const StatCard: React.FC<{
  title: string;
  value: string | number;
  icon: React.ElementType;
  color: string;
}> = ({ title, value, icon: Icon, color }) => (
  <div className="bg-white rounded-xl shadow-sm border p-6">
    <div className="flex items-center justify-between">
      <div className={`p-2 bg-${color}-100 rounded-lg`}>
        <Icon className={`h-5 w-5 text-${color}-600`} />
      </div>
    </div>
    <div className="mt-4">
      <div className="text-2xl font-bold text-gray-900">{value}</div>
      <div className="text-sm text-gray-500">{title}</div>
    </div>
  </div>
);

const LoadingState = () => (
  <div className="animate-pulse space-y-6">
    <div className="grid grid-cols-4 gap-4">
      {[1,2,3,4].map(i => <div key={i} className="h-32 bg-gray-200 rounded-xl" />)}
    </div>
    <div className="h-96 bg-gray-200 rounded-xl" />
  </div>
);

export default OwnerPortal;
