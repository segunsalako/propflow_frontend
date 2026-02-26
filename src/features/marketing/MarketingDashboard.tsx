// Marketing & ILS Dashboard
// frontend/src/features/marketing/MarketingDashboard.tsx

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  TrendingUp,
  Users,
  DollarSign,
  Target,
  ExternalLink,
  RefreshCw,
  CheckCircle,
  XCircle,
  AlertCircle,
  BarChart3,
  PieChart,
  Calendar,
  Globe,
  Megaphone,
  MousePointer,
  UserPlus,
  Home,
  Clock,
  Settings,
  Play,
  Pause,
} from 'lucide-react';
import { marketingAPI } from '../../services/api';

interface MarketingDashboardProps {
  propertyId: string;
}

const ILS_PROVIDERS = [
  { id: 'apartments_com', name: 'Apartments.com', logo: '🏢', color: '#FF6B35' },
  { id: 'zillow', name: 'Zillow', logo: '🏠', color: '#006AFF' },
  { id: 'zumper', name: 'Zumper', logo: '🔑', color: '#00D084' },
  { id: 'realtor_com', name: 'Realtor.com', logo: '🏡', color: '#D92228' },
  { id: 'hotpads', name: 'HotPads', logo: '📍', color: '#13A89E' },
  { id: 'rent_com', name: 'Rent.com', logo: '🏘️', color: '#00B67A' },
  { id: 'facebook', name: 'Facebook Marketplace', logo: '📱', color: '#1877F2' },
];

export default function MarketingDashboard({ propertyId }: MarketingDashboardProps) {
  const queryClient = useQueryClient();
  const [dateRange, setDateRange] = useState('30d');
  const [activeTab, setActiveTab] = useState<'overview' | 'sources' | 'ils' | 'campaigns'>('overview');

  // Fetch marketing data
  const { data: metrics, isLoading: loadingMetrics } = useQuery({
    queryKey: ['marketingMetrics', propertyId, dateRange],
    queryFn: () => marketingAPI.getMetrics(propertyId, dateRange),
  });

  const { data: leadSources } = useQuery({
    queryKey: ['leadSources', propertyId, dateRange],
    queryFn: () => marketingAPI.getLeadSources(propertyId, dateRange),
  });

  const { data: ilsStatus } = useQuery({
    queryKey: ['ilsStatus', propertyId],
    queryFn: () => marketingAPI.getILSStatus(propertyId),
  });

  const { data: costPerLead } = useQuery({
    queryKey: ['costPerLead', propertyId, dateRange],
    queryFn: () => marketingAPI.getCostPerLead(propertyId, dateRange),
  });

  // Publish to ILS mutation
  const publishMutation = useMutation({
    mutationFn: ({ providerId }: { providerId: string }) =>
      marketingAPI.publishToILS(propertyId, providerId),
    onSuccess: () => {
      queryClient.invalidateQueries(['ilsStatus']);
    },
  });

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'sources', label: 'Lead Sources', icon: Target },
    { id: 'ils', label: 'ILS Syndication', icon: Globe },
    { id: 'campaigns', label: 'Campaigns', icon: Megaphone },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Marketing Dashboard</h1>
          <p className="text-gray-500">Track leads, campaigns, and listing performance</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="ytd">Year to date</option>
          </select>
          <button
            onClick={() => queryClient.invalidateQueries(['marketingMetrics', 'leadSources', 'ilsStatus'])}
            className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            <RefreshCw className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <div className="flex gap-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-3 font-medium border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Metric Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard
              title="Total Leads"
              value={metrics?.total_leads || 0}
              change={metrics?.leads_change}
              icon={Users}
              color="blue"
            />
            <MetricCard
              title="Conversion Rate"
              value={`${metrics?.conversion_rate || 0}%`}
              change={metrics?.conversion_change}
              icon={Target}
              color="green"
            />
            <MetricCard
              title="Avg. Cost Per Lead"
              value={`$${metrics?.avg_cost_per_lead || 0}`}
              change={metrics?.cpl_change}
              icon={DollarSign}
              color="purple"
              invertChange
            />
            <MetricCard
              title="Marketing Spend"
              value={`$${metrics?.total_spend?.toLocaleString() || 0}`}
              subtitle="this period"
              icon={TrendingUp}
              color="orange"
            />
          </div>

          {/* Funnel & Performance */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Lead Funnel */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Lead Funnel</h3>
              <div className="space-y-4">
                <FunnelStage
                  label="Website Visits"
                  value={metrics?.funnel?.visits || 0}
                  percentage={100}
                  color="bg-blue-500"
                />
                <FunnelStage
                  label="Inquiries"
                  value={metrics?.funnel?.inquiries || 0}
                  percentage={metrics?.funnel?.inquiry_rate || 0}
                  color="bg-indigo-500"
                />
                <FunnelStage
                  label="Tours Scheduled"
                  value={metrics?.funnel?.tours || 0}
                  percentage={metrics?.funnel?.tour_rate || 0}
                  color="bg-purple-500"
                />
                <FunnelStage
                  label="Applications"
                  value={metrics?.funnel?.applications || 0}
                  percentage={metrics?.funnel?.application_rate || 0}
                  color="bg-pink-500"
                />
                <FunnelStage
                  label="Leases Signed"
                  value={metrics?.funnel?.leases || 0}
                  percentage={metrics?.funnel?.lease_rate || 0}
                  color="bg-green-500"
                />
              </div>
            </div>

            {/* Lead Source Breakdown */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Lead Sources</h3>
              <div className="space-y-3">
                {leadSources?.slice(0, 6).map((source: any, index: number) => (
                  <div key={source.source} className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full bg-${getSourceColor(index)}-500`} />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-900">{source.source}</span>
                        <span className="text-sm text-gray-500">{source.lead_count} leads</span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-2 mt-1">
                        <div
                          className={`h-2 rounded-full bg-${getSourceColor(index)}-500`}
                          style={{ width: `${source.percentage}%` }}
                        />
                      </div>
                    </div>
                    <span className="text-sm font-medium text-gray-600">{source.conversion_rate}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Recent Lead Activity */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Lead Activity</h3>
            <div className="space-y-3">
              {metrics?.recent_leads?.map((lead: any) => (
                <div key={lead.id} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                      <UserPlus className="w-5 h-5 text-indigo-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{lead.name}</p>
                      <p className="text-sm text-gray-500">{lead.source}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-sm font-medium ${getStatusColor(lead.status)}`}>
                      {lead.status}
                    </p>
                    <p className="text-xs text-gray-400">{lead.time_ago}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Lead Sources Tab */}
      {activeTab === 'sources' && (
        <div className="space-y-6">
          {/* Cost Per Lead by Source */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">Cost Per Lead by Source</h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-sm font-medium text-gray-500 border-b">
                    <th className="pb-3">Source</th>
                    <th className="pb-3 text-right">Leads</th>
                    <th className="pb-3 text-right">Spend</th>
                    <th className="pb-3 text-right">CPL</th>
                    <th className="pb-3 text-right">Conversions</th>
                    <th className="pb-3 text-right">Conv. Rate</th>
                    <th className="pb-3 text-right">Cost/Lease</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {costPerLead?.map((source: any) => (
                    <tr key={source.source} className="text-sm">
                      <td className="py-4 font-medium text-gray-900">{source.source}</td>
                      <td className="py-4 text-right text-gray-600">{source.leads}</td>
                      <td className="py-4 text-right text-gray-600">${source.spend.toLocaleString()}</td>
                      <td className="py-4 text-right">
                        <span className={`font-medium ${getCPLColor(source.cpl)}`}>
                          ${source.cpl.toFixed(2)}
                        </span>
                      </td>
                      <td className="py-4 text-right text-gray-600">{source.conversions}</td>
                      <td className="py-4 text-right">
                        <span className={`font-medium ${getConversionColor(source.conversion_rate)}`}>
                          {source.conversion_rate.toFixed(1)}%
                        </span>
                      </td>
                      <td className="py-4 text-right font-medium text-gray-900">
                        ${source.cost_per_lease.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Attribution Details */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">UTM Attribution</h3>
            <p className="text-sm text-gray-500 mb-4">
              Track campaign effectiveness with UTM parameters
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-500 mb-2">Top Campaign</p>
                <p className="font-semibold text-gray-900">{metrics?.top_campaign || 'N/A'}</p>
                <p className="text-sm text-green-600">{metrics?.top_campaign_leads || 0} leads</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-500 mb-2">Top Medium</p>
                <p className="font-semibold text-gray-900">{metrics?.top_medium || 'N/A'}</p>
                <p className="text-sm text-green-600">{metrics?.top_medium_leads || 0} leads</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-500 mb-2">Top Content</p>
                <p className="font-semibold text-gray-900">{metrics?.top_content || 'N/A'}</p>
                <p className="text-sm text-green-600">{metrics?.top_content_leads || 0} leads</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ILS Syndication Tab */}
      {activeTab === 'ils' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <p className="text-gray-600">Manage your listings across Internet Listing Services</p>
            <button
              onClick={() => publishMutation.mutate({ providerId: 'all' })}
              disabled={publishMutation.isLoading}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 disabled:bg-gray-300"
            >
              {publishMutation.isLoading ? 'Publishing...' : 'Publish All'}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {ILS_PROVIDERS.map((provider) => {
              const status = ilsStatus?.find((s: any) => s.provider_id === provider.id);
              return (
                <ILSProviderCard
                  key={provider.id}
                  provider={provider}
                  status={status}
                  onPublish={() => publishMutation.mutate({ providerId: provider.id })}
                  isPublishing={publishMutation.isLoading}
                />
              );
            })}
          </div>

          {/* Recent Sync History */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Sync History</h3>
            <div className="space-y-2">
              {ilsStatus?.sync_history?.slice(0, 10).map((sync: any, index: number) => (
                <div key={index} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                  <div className="flex items-center gap-3">
                    {sync.status === 'success' ? (
                      <CheckCircle className="w-5 h-5 text-green-500" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-500" />
                    )}
                    <span className="font-medium text-gray-900">{sync.provider}</span>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600">{sync.units_synced} units</p>
                    <p className="text-xs text-gray-400">{sync.time_ago}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Campaigns Tab */}
      {activeTab === 'campaigns' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Active Campaigns</h3>
            <p className="text-gray-500 text-sm">Campaign management coming soon...</p>
          </div>
        </div>
      )}
    </div>
  );
}

// Metric Card Component
function MetricCard({ title, value, change, subtitle, icon: Icon, color, invertChange }: any) {
  const colorClasses = {
    blue: 'bg-blue-100 text-blue-600',
    green: 'bg-green-100 text-green-600',
    purple: 'bg-purple-100 text-purple-600',
    orange: 'bg-orange-100 text-orange-600',
  };

  const isPositive = invertChange ? change < 0 : change > 0;

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className="flex items-center justify-between mb-4">
        <div className={`w-12 h-12 rounded-xl ${colorClasses[color as keyof typeof colorClasses]} flex items-center justify-center`}>
          <Icon className="w-6 h-6" />
        </div>
        {change !== undefined && (
          <span className={`text-sm font-medium ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
            {isPositive ? '↑' : '↓'} {Math.abs(change)}%
          </span>
        )}
      </div>
      <p className="text-sm text-gray-500">{title}</p>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      {subtitle && <p className="text-xs text-gray-400 mt-1">{subtitle}</p>}
    </div>
  );
}

// Funnel Stage Component
function FunnelStage({ label, value, percentage, color }: any) {
  return (
    <div className="flex items-center gap-4">
      <div className="w-28 text-sm text-gray-600">{label}</div>
      <div className="flex-1">
        <div className="w-full bg-gray-100 rounded-full h-6 relative">
          <div
            className={`h-6 rounded-full ${color} flex items-center justify-end pr-2`}
            style={{ width: `${Math.max(percentage, 5)}%` }}
          >
            <span className="text-xs text-white font-medium">{percentage.toFixed(1)}%</span>
          </div>
        </div>
      </div>
      <div className="w-16 text-right font-semibold text-gray-900">{value.toLocaleString()}</div>
    </div>
  );
}

// ILS Provider Card Component
function ILSProviderCard({ provider, status, onPublish, isPublishing }: any) {
  const isEnabled = status?.enabled;
  const lastSync = status?.last_sync;
  const syncStatus = status?.status;

  return (
    <div className={`bg-white rounded-xl shadow-sm p-6 border-2 ${
      isEnabled ? 'border-green-200' : 'border-gray-100'
    }`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{provider.logo}</span>
          <div>
            <h4 className="font-semibold text-gray-900">{provider.name}</h4>
            <p className={`text-xs ${isEnabled ? 'text-green-600' : 'text-gray-400'}`}>
              {isEnabled ? 'Active' : 'Disabled'}
            </p>
          </div>
        </div>
        <div className={`w-3 h-3 rounded-full ${
          syncStatus === 'success' ? 'bg-green-500' :
          syncStatus === 'error' ? 'bg-red-500' :
          'bg-gray-300'
        }`} />
      </div>

      {isEnabled && (
        <div className="space-y-2 mb-4">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Units Listed</span>
            <span className="font-medium">{status?.units_listed || 0}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Leads (30d)</span>
            <span className="font-medium">{status?.leads_30d || 0}</span>
          </div>
          {lastSync && (
            <div className="flex items-center gap-1 text-xs text-gray-400">
              <Clock className="w-3 h-3" />
              Last sync: {lastSync}
            </div>
          )}
        </div>
      )}

      <div className="flex gap-2">
        {isEnabled ? (
          <>
            <button
              onClick={onPublish}
              disabled={isPublishing}
              className="flex-1 px-3 py-2 bg-indigo-100 text-indigo-700 rounded-lg text-sm font-medium hover:bg-indigo-200"
            >
              Sync Now
            </button>
            <a
              href={status?.listing_url}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-2 border border-gray-200 rounded-lg hover:bg-gray-50"
            >
              <ExternalLink className="w-4 h-4 text-gray-600" />
            </a>
          </>
        ) : (
          <button className="flex-1 px-3 py-2 border border-gray-200 text-gray-600 rounded-lg text-sm font-medium hover:bg-gray-50">
            Enable
          </button>
        )}
      </div>
    </div>
  );
}

// Helper functions
function getSourceColor(index: number): string {
  const colors = ['blue', 'green', 'purple', 'orange', 'pink', 'indigo'];
  return colors[index % colors.length];
}

function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    new: 'text-blue-600',
    contacted: 'text-yellow-600',
    toured: 'text-purple-600',
    applied: 'text-orange-600',
    converted: 'text-green-600',
    lost: 'text-gray-500',
  };
  return colors[status] || 'text-gray-600';
}

function getCPLColor(cpl: number): string {
  if (cpl < 25) return 'text-green-600';
  if (cpl < 50) return 'text-yellow-600';
  return 'text-red-600';
}

function getConversionColor(rate: number): string {
  if (rate >= 20) return 'text-green-600';
  if (rate >= 10) return 'text-yellow-600';
  return 'text-red-600';
}
