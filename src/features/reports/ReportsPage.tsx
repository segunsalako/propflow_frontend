// Reports Page
// src/features/reports/ReportsPage.tsx

import { useState } from 'react';
import { PageHeader } from '../../components/layout/Layout';
import { Card, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Select } from '../../components/ui/Select';
import { cn } from '../../lib/utils';

const reports = [
  {
    id: 'rent-roll',
    name: 'Rent Roll',
    description: 'Complete list of units with current rent, tenant info, and lease details',
    category: 'financial',
    icon: '📋',
  },
  {
    id: 'collections',
    name: 'Collections Report',
    description: 'Payment history and outstanding balances by tenant',
    category: 'financial',
    icon: '💰',
  },
  {
    id: 'occupancy',
    name: 'Occupancy Report',
    description: 'Current and historical occupancy rates by property',
    category: 'operations',
    icon: '🏢',
  },
  {
    id: 'delinquency',
    name: 'Delinquency Report',
    description: 'Tenants with outstanding balances and aging analysis',
    category: 'financial',
    icon: '⚠️',
  },
  {
    id: 'lease-expiration',
    name: 'Lease Expiration',
    description: 'Upcoming lease expirations for renewal planning',
    category: 'operations',
    icon: '📅',
  },
  {
    id: 'maintenance',
    name: 'Maintenance Summary',
    description: 'Work order statistics and completion times',
    category: 'operations',
    icon: '🔧',
  },
  {
    id: 'income-statement',
    name: 'Income Statement',
    description: 'Revenue and expenses by property',
    category: 'financial',
    icon: '📊',
  },
  {
    id: 'lead-conversion',
    name: 'Lead Conversion',
    description: 'Lead sources and conversion rates',
    category: 'marketing',
    icon: '📈',
  },
];

export function ReportsPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedProperty, setSelectedProperty] = useState<string>('');

  const filteredReports = selectedCategory === 'all'
    ? reports
    : reports.filter(r => r.category === selectedCategory);

  const handleRunReport = (reportId: string) => {
    console.log('Running report:', reportId);
    // In a real app, this would navigate to the report or open a modal
  };

  return (
    <div>
      <PageHeader
        title="Reports"
        description="Generate and view property management reports"
      />

      {/* Filters */}
      <div className="flex items-center gap-4 mb-6">
        <div className="flex gap-2">
          {['all', 'financial', 'operations', 'marketing'].map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={cn(
                'px-4 py-2 text-sm font-medium rounded-lg transition-colors',
                selectedCategory === cat
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
              )}
            >
              {cat.charAt(0).toUpperCase() + cat.slice(1)}
            </button>
          ))}
        </div>
        <Select
          options={[
            { value: '', label: 'All Properties' },
            { value: '1', label: 'Sunset Apartments' },
            { value: '2', label: 'Oak Valley' },
            { value: '3', label: 'Downtown Lofts' },
          ]}
          value={selectedProperty}
          onChange={(e) => setSelectedProperty(e.target.value)}
          className="w-48"
        />
      </div>

      {/* Reports Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredReports.map(report => (
          <Card key={report.id} className="hover:shadow-md transition-shadow">
            <div className="flex items-start gap-4">
              <div className="text-3xl">{report.icon}</div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900">{report.name}</h3>
                <p className="text-sm text-gray-500 mt-1">{report.description}</p>
                <div className="flex items-center gap-2 mt-4">
                  <Button
                    size="sm"
                    onClick={() => handleRunReport(report.id)}
                  >
                    Run Report
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                  >
                    Schedule
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Scheduled Reports */}
      <div className="mt-12">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Scheduled Reports</h2>
        <Card>
          <div className="divide-y divide-gray-200">
            {[
              { name: 'Weekly Rent Roll', schedule: 'Every Monday', lastRun: '2 days ago', nextRun: 'Jan 15, 2026' },
              { name: 'Monthly Collections', schedule: '1st of month', lastRun: '12 days ago', nextRun: 'Feb 1, 2026' },
              { name: 'Delinquency Alert', schedule: 'Daily', lastRun: '1 hour ago', nextRun: 'Tomorrow' },
            ].map((scheduled, i) => (
              <div key={i} className="flex items-center justify-between py-4">
                <div>
                  <p className="font-medium text-gray-900">{scheduled.name}</p>
                  <p className="text-sm text-gray-500">{scheduled.schedule}</p>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <p className="text-sm text-gray-500">Last run</p>
                    <p className="text-sm text-gray-900">{scheduled.lastRun}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">Next run</p>
                    <p className="text-sm text-gray-900">{scheduled.nextRun}</p>
                  </div>
                  <Button size="sm" variant="ghost">Edit</Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

export default ReportsPage;
