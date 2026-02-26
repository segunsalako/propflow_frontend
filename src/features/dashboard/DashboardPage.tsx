// Dashboard Page
// src/features/dashboard/DashboardPage.tsx

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader, StatsCard } from '../../components/layout/Layout';
import { Card, CardHeader } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { dashboardApi } from '../../api/endpoints';
import { formatCurrency, formatDate, getStatusColor, formatStatus } from '../../lib/utils';

interface DashboardStats {
  total_properties: number;
  total_units: number;
  occupied_units: number;
  occupancy_rate: number;
  total_tenants: number;
  active_leases: number;
  expiring_leases: number;
  open_work_orders: number;
  collected_this_month: number;
  outstanding_balance: number;
  new_leads: number;
  pending_tasks: number;
}

export function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const data = await dashboardApi.getSummary();
      setStats(data.stats);
      setRecentActivity(data.recent_activity || []);
    } catch (error) {
      console.error('Failed to load dashboard:', error);
      // Set demo data for now
      setStats({
        total_properties: 12,
        total_units: 248,
        occupied_units: 231,
        occupancy_rate: 93.1,
        total_tenants: 245,
        active_leases: 231,
        expiring_leases: 18,
        open_work_orders: 24,
        collected_this_month: 485000,
        outstanding_balance: 12450,
        new_leads: 34,
        pending_tasks: 15,
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <div>
      <PageHeader 
        title="Dashboard" 
        description="Overview of your property portfolio"
      />

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatsCard
          title="Occupancy Rate"
          value={`${stats?.occupancy_rate || 0}%`}
          change={{ value: 2.5, trend: 'up' }}
          color="green"
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
        <StatsCard
          title="Collected This Month"
          value={formatCurrency(stats?.collected_this_month || 0)}
          change={{ value: 8.2, trend: 'up' }}
          color="blue"
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
        <StatsCard
          title="Open Work Orders"
          value={stats?.open_work_orders || 0}
          color="yellow"
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
            </svg>
          }
        />
        <StatsCard
          title="Outstanding Balance"
          value={formatCurrency(stats?.outstanding_balance || 0)}
          color="red"
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
      </div>

      {/* Quick Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-8">
        <QuickStat label="Properties" value={stats?.total_properties || 0} href="/properties" />
        <QuickStat label="Units" value={stats?.total_units || 0} href="/units" />
        <QuickStat label="Tenants" value={stats?.total_tenants || 0} href="/tenants" />
        <QuickStat label="Active Leases" value={stats?.active_leases || 0} href="/leases" />
        <QuickStat label="New Leads" value={stats?.new_leads || 0} href="/leads" />
        <QuickStat label="Pending Tasks" value={stats?.pending_tasks || 0} href="/tasks" />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Expiring Leases */}
        <Card>
          <CardHeader
            title="Expiring Leases"
            description="Leases expiring in the next 60 days"
            action={
              <Link to="/leases?status=expiring" className="text-sm text-blue-600 hover:text-blue-700">
                View all
              </Link>
            }
          />
          <div className="space-y-3">
            {[
              { unit: '101', property: 'Sunset Apartments', tenant: 'John Smith', date: '2026-02-15' },
              { unit: '205', property: 'Oak Valley', tenant: 'Sarah Johnson', date: '2026-02-20' },
              { unit: '312', property: 'Sunset Apartments', tenant: 'Mike Davis', date: '2026-02-28' },
            ].map((lease, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                <div>
                  <p className="text-sm font-medium text-gray-900">Unit {lease.unit}</p>
                  <p className="text-xs text-gray-500">{lease.property} • {lease.tenant}</p>
                </div>
                <Badge variant="warning">{formatDate(lease.date)}</Badge>
              </div>
            ))}
          </div>
        </Card>

        {/* Recent Work Orders */}
        <Card>
          <CardHeader
            title="Open Work Orders"
            description="Recent maintenance requests"
            action={
              <Link to="/maintenance" className="text-sm text-blue-600 hover:text-blue-700">
                View all
              </Link>
            }
          />
          <div className="space-y-3">
            {[
              { title: 'HVAC Not Working', unit: '203', priority: 'high', status: 'in_progress' },
              { title: 'Leaking Faucet', unit: '105', priority: 'normal', status: 'open' },
              { title: 'Broken Window', unit: '408', priority: 'normal', status: 'assigned' },
            ].map((wo, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                <div>
                  <p className="text-sm font-medium text-gray-900">{wo.title}</p>
                  <p className="text-xs text-gray-500">Unit {wo.unit}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={getStatusColor(wo.priority)} size="sm">{wo.priority}</Badge>
                  <Badge variant={getStatusColor(wo.status)} size="sm">{formatStatus(wo.status)}</Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Recent Leads */}
        <Card>
          <CardHeader
            title="New Leads"
            description="Recent prospective tenants"
            action={
              <Link to="/leads" className="text-sm text-blue-600 hover:text-blue-700">
                View all
              </Link>
            }
          />
          <div className="space-y-3">
            {[
              { name: 'Emily Chen', source: 'Zillow', interest: 'Sunset Apartments', stage: 'new' },
              { name: 'Robert Wilson', source: 'Website', interest: 'Oak Valley', stage: 'contacted' },
              { name: 'Lisa Park', source: 'Referral', interest: 'Downtown Lofts', stage: 'tour_scheduled' },
            ].map((lead, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                <div>
                  <p className="text-sm font-medium text-gray-900">{lead.name}</p>
                  <p className="text-xs text-gray-500">{lead.interest} • via {lead.source}</p>
                </div>
                <Badge variant={getStatusColor(lead.stage)} size="sm">{formatStatus(lead.stage)}</Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Tasks and Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        {/* My Tasks */}
        <Card>
          <CardHeader
            title="My Tasks"
            description="Upcoming items to complete"
            action={
              <Link to="/tasks" className="text-sm text-blue-600 hover:text-blue-700">
                View all
              </Link>
            }
          />
          <div className="space-y-3">
            {[
              { title: 'Follow up with Emily Chen', due: 'Today', priority: 'high' },
              { title: 'Review lease renewal for Unit 312', due: 'Tomorrow', priority: 'normal' },
              { title: 'Schedule property inspection', due: 'Jan 15', priority: 'normal' },
              { title: 'Update rent roll report', due: 'Jan 18', priority: 'low' },
            ].map((task, i) => (
              <div key={i} className="flex items-center gap-3 py-2 border-b border-gray-100 last:border-0">
                <input type="checkbox" className="rounded border-gray-300 text-blue-600" />
                <div className="flex-1">
                  <p className="text-sm text-gray-900">{task.title}</p>
                </div>
                <span className="text-xs text-gray-500">{task.due}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader title="Recent Activity" description="Latest updates across your portfolio" />
          <div className="space-y-3">
            {[
              { action: 'Payment received', detail: '$1,850 from John Smith (Unit 101)', time: '2 hours ago', type: 'payment' },
              { action: 'New lead created', detail: 'Emily Chen interested in Sunset Apartments', time: '4 hours ago', type: 'lead' },
              { action: 'Work order completed', detail: 'Fixed leaking pipe in Unit 305', time: '5 hours ago', type: 'maintenance' },
              { action: 'Lease signed', detail: 'Mike Johnson moved into Unit 412', time: 'Yesterday', type: 'lease' },
            ].map((activity, i) => (
              <div key={i} className="flex items-start gap-3 py-2 border-b border-gray-100 last:border-0">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                  activity.type === 'payment' ? 'bg-green-100 text-green-600' :
                  activity.type === 'lead' ? 'bg-blue-100 text-blue-600' :
                  activity.type === 'maintenance' ? 'bg-yellow-100 text-yellow-600' :
                  'bg-purple-100 text-purple-600'
                }`}>
                  {activity.type === 'payment' && (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                    </svg>
                  )}
                  {activity.type === 'lead' && (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                    </svg>
                  )}
                  {activity.type === 'maintenance' && (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    </svg>
                  )}
                  {activity.type === 'lease' && (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900">{activity.action}</p>
                  <p className="text-xs text-gray-500 truncate">{activity.detail}</p>
                </div>
                <span className="text-xs text-gray-400 flex-shrink-0">{activity.time}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

// Quick Stat Component
function QuickStat({ label, value, href }: { label: string; value: number; href: string }) {
  return (
    <Link
      to={href}
      className="bg-white rounded-lg border border-gray-200 p-4 hover:border-blue-300 hover:shadow-sm transition-all"
    >
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      <p className="text-sm text-gray-500">{label}</p>
    </Link>
  );
}
