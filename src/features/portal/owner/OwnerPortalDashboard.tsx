// Owner Portal - Dashboard
// src/features/portal/owner/OwnerPortalDashboard.tsx

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardHeader } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import { Badge } from '../../../components/ui/Badge';
import { formatCurrency, formatDate, formatPercent } from '../../../lib/utils';

interface OwnerDashboardData {
  owner: {
    id: string;
    name: string;
    email: string;
  };
  portfolio_summary: {
    total_properties: number;
    total_units: number;
    occupied_units: number;
    occupancy_rate: number;
    total_value: number;
    monthly_income: number;
    ytd_income: number;
    ytd_expenses: number;
    ytd_noi: number;
    pending_distributions: number;
  };
  properties: Array<{
    id: string;
    name: string;
    address: string;
    units: number;
    occupied: number;
    monthly_income: number;
    occupancy_rate: number;
  }>;
  recent_transactions: Array<{
    id: string;
    date: string;
    description: string;
    property: string;
    amount: number;
    type: 'income' | 'expense';
  }>;
  distributions: Array<{
    id: string;
    date: string;
    amount: number;
    status: string;
    method: string;
  }>;
  documents: Array<{
    id: string;
    name: string;
    type: string;
    date: string;
  }>;
}

export function OwnerPortalDashboard() {
  const [data, setData] = useState<OwnerDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState('ytd');

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      // Demo data
      setData({
        owner: {
          id: '1',
          name: 'Robert Chen',
          email: 'robert.chen@email.com',
        },
        portfolio_summary: {
          total_properties: 3,
          total_units: 45,
          occupied_units: 42,
          occupancy_rate: 93.3,
          total_value: 12500000,
          monthly_income: 89500,
          ytd_income: 1074000,
          ytd_expenses: 428600,
          ytd_noi: 645400,
          pending_distributions: 53780,
        },
        properties: [
          { id: '1', name: 'Sunset Apartments', address: '456 Sunset Blvd', units: 24, occupied: 23, monthly_income: 52800, occupancy_rate: 95.8 },
          { id: '2', name: 'Parkview Residences', address: '789 Park Ave', units: 12, occupied: 11, monthly_income: 26400, occupancy_rate: 91.7 },
          { id: '3', name: 'Downtown Lofts', address: '123 Main St', units: 9, occupied: 8, monthly_income: 10300, occupancy_rate: 88.9 },
        ],
        recent_transactions: [
          { id: '1', date: '2026-01-10', description: 'Rent Collection', property: 'Sunset Apartments', amount: 52800, type: 'income' },
          { id: '2', date: '2026-01-08', description: 'Property Insurance', property: 'All Properties', amount: -4200, type: 'expense' },
          { id: '3', date: '2026-01-05', description: 'Maintenance - HVAC Repair', property: 'Parkview Residences', amount: -1850, type: 'expense' },
          { id: '4', date: '2026-01-03', description: 'Rent Collection', property: 'Parkview Residences', amount: 26400, type: 'income' },
          { id: '5', date: '2026-01-02', description: 'Property Management Fee', property: 'All Properties', amount: -7160, type: 'expense' },
        ],
        distributions: [
          { id: '1', date: '2026-01-15', amount: 53780, status: 'pending', method: 'ACH' },
          { id: '2', date: '2025-12-15', amount: 51200, status: 'completed', method: 'ACH' },
          { id: '3', date: '2025-11-15', amount: 49800, status: 'completed', method: 'ACH' },
        ],
        documents: [
          { id: '1', name: 'December 2025 Owner Statement', type: 'statement', date: '2026-01-05' },
          { id: '2', name: 'Q4 2025 Financial Report', type: 'report', date: '2026-01-02' },
          { id: '3', name: '2025 Annual Summary', type: 'report', date: '2026-01-01' },
          { id: '4', name: '1099-MISC Tax Form', type: 'tax', date: '2026-01-15' },
        ],
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">P</span>
              </div>
              <div>
                <h1 className="font-semibold text-gray-900">Owner Portal</h1>
                <p className="text-xs text-gray-500">Investment Dashboard</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600">Welcome, {data.owner.name}</span>
              <Button variant="ghost" size="sm">Sign Out</Button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-8">
            {[
              { label: 'Dashboard', href: '/owner-portal', active: true },
              { label: 'Properties', href: '/owner-portal/properties' },
              { label: 'Financials', href: '/owner-portal/financials' },
              { label: 'Distributions', href: '/owner-portal/distributions' },
              { label: 'Documents', href: '/owner-portal/documents' },
              { label: 'Reports', href: '/owner-portal/reports' },
            ].map((item) => (
              <Link
                key={item.href}
                to={item.href}
                className={`py-4 text-sm font-medium border-b-2 ${
                  item.active
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Portfolio Summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-8">
          {[
            { label: 'Properties', value: data.portfolio_summary.total_properties, format: 'number' },
            { label: 'Total Units', value: data.portfolio_summary.total_units, format: 'number' },
            { label: 'Occupancy', value: data.portfolio_summary.occupancy_rate, format: 'percent', color: 'text-green-600' },
            { label: 'Monthly Income', value: data.portfolio_summary.monthly_income, format: 'currency' },
            { label: 'YTD NOI', value: data.portfolio_summary.ytd_noi, format: 'currency', color: 'text-green-600' },
            { label: 'Portfolio Value', value: data.portfolio_summary.total_value, format: 'currency' },
          ].map((stat) => (
            <Card key={stat.label} className="text-center">
              <p className="text-sm text-gray-500">{stat.label}</p>
              <p className={`text-2xl font-bold ${stat.color || 'text-gray-900'}`}>
                {stat.format === 'currency' ? formatCurrency(stat.value) :
                 stat.format === 'percent' ? formatPercent(stat.value) :
                 stat.value}
              </p>
            </Card>
          ))}
        </div>

        {/* Pending Distribution Alert */}
        {data.portfolio_summary.pending_distributions > 0 && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-8 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                <span className="text-green-600 text-xl">💰</span>
              </div>
              <div>
                <p className="font-medium text-green-800">Distribution Pending</p>
                <p className="text-sm text-green-600">
                  {formatCurrency(data.portfolio_summary.pending_distributions)} scheduled for Jan 15, 2026
                </p>
              </div>
            </div>
            <Button size="sm">View Details</Button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Financial Performance */}
            <Card>
              <CardHeader 
                title="Financial Performance" 
                action={
                  <select 
                    className="text-sm border rounded px-2 py-1"
                    value={selectedPeriod}
                    onChange={(e) => setSelectedPeriod(e.target.value)}
                  >
                    <option value="ytd">Year to Date</option>
                    <option value="q4">Q4 2025</option>
                    <option value="q3">Q3 2025</option>
                    <option value="12m">Last 12 Months</option>
                  </select>
                }
              />
              <div className="grid grid-cols-3 gap-6">
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Gross Income</p>
                  <p className="text-2xl font-bold text-green-600">{formatCurrency(data.portfolio_summary.ytd_income)}</p>
                </div>
                <div className="text-center p-4 bg-red-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Operating Expenses</p>
                  <p className="text-2xl font-bold text-red-600">{formatCurrency(data.portfolio_summary.ytd_expenses)}</p>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Net Operating Income</p>
                  <p className="text-2xl font-bold text-blue-600">{formatCurrency(data.portfolio_summary.ytd_noi)}</p>
                </div>
              </div>
              
              {/* Simple Chart Placeholder */}
              <div className="mt-6 h-48 bg-gray-50 rounded-lg flex items-center justify-center">
                <p className="text-gray-400">📊 Revenue vs Expenses Chart</p>
              </div>
            </Card>

            {/* Properties Performance */}
            <Card>
              <CardHeader title="Property Performance" action={<Link to="/owner-portal/properties" className="text-sm text-blue-600">View All</Link>} />
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="text-left text-sm text-gray-500 border-b">
                      <th className="pb-3 font-medium">Property</th>
                      <th className="pb-3 font-medium">Units</th>
                      <th className="pb-3 font-medium">Occupancy</th>
                      <th className="pb-3 font-medium text-right">Monthly Income</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {data.properties.map((property) => (
                      <tr key={property.id} className="hover:bg-gray-50">
                        <td className="py-3">
                          <p className="font-medium">{property.name}</p>
                          <p className="text-sm text-gray-500">{property.address}</p>
                        </td>
                        <td className="py-3">
                          {property.occupied}/{property.units}
                        </td>
                        <td className="py-3">
                          <div className="flex items-center gap-2">
                            <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-green-500 rounded-full"
                                style={{ width: `${property.occupancy_rate}%` }}
                              />
                            </div>
                            <span className="text-sm">{formatPercent(property.occupancy_rate)}</span>
                          </div>
                        </td>
                        <td className="py-3 text-right font-medium">
                          {formatCurrency(property.monthly_income)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            {/* Recent Transactions */}
            <Card>
              <CardHeader title="Recent Transactions" action={<Link to="/owner-portal/financials" className="text-sm text-blue-600">View All</Link>} />
              <div className="divide-y">
                {data.recent_transactions.map((tx) => (
                  <div key={tx.id} className="py-3 flex items-center justify-between">
                    <div>
                      <p className="font-medium">{tx.description}</p>
                      <p className="text-sm text-gray-500">{tx.property} • {formatDate(tx.date)}</p>
                    </div>
                    <p className={`font-medium ${tx.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                      {tx.type === 'income' ? '+' : ''}{formatCurrency(tx.amount)}
                    </p>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Distribution History */}
            <Card>
              <CardHeader title="Distributions" action={<Link to="/owner-portal/distributions" className="text-sm text-blue-600">View All</Link>} />
              <div className="space-y-3">
                {data.distributions.map((dist) => (
                  <div key={dist.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium">{formatCurrency(dist.amount)}</p>
                      <p className="text-sm text-gray-500">{formatDate(dist.date)}</p>
                    </div>
                    <Badge variant={dist.status === 'completed' ? 'success' : 'warning'}>
                      {dist.status === 'completed' ? 'Paid' : 'Pending'}
                    </Badge>
                  </div>
                ))}
              </div>
            </Card>

            {/* Documents */}
            <Card>
              <CardHeader title="Recent Documents" action={<Link to="/owner-portal/documents" className="text-sm text-blue-600">View All</Link>} />
              <div className="space-y-2">
                {data.documents.map((doc) => (
                  <div key={doc.id} className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg cursor-pointer">
                    <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                      <span>{doc.type === 'tax' ? '📋' : doc.type === 'statement' ? '📄' : '📊'}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{doc.name}</p>
                      <p className="text-xs text-gray-500">{formatDate(doc.date)}</p>
                    </div>
                    <Button variant="ghost" size="sm">↓</Button>
                  </div>
                ))}
              </div>
            </Card>

            {/* Quick Links */}
            <Card>
              <CardHeader title="Quick Actions" />
              <div className="space-y-2">
                <Button variant="outline" className="w-full justify-start">
                  📊 Download Tax Documents
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  📈 Generate Custom Report
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  💳 Update Payment Info
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  📧 Contact Property Manager
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}

export default OwnerPortalDashboard;
