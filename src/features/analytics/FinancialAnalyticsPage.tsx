// Financial Analytics Dashboard
// src/features/analytics/FinancialAnalyticsPage.tsx

import { useState, useEffect } from 'react';
import { PageHeader } from '../../components/layout/Layout';
import { Card, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Select } from '../../components/ui/Select';
import { Tabs, TabList, Tab, TabPanel } from '../../components/ui/Tabs';
import { formatCurrency, formatPercent } from '../../lib/utils';

interface PortfolioMetrics {
  total_revenue: number;
  total_expenses: number;
  noi: number;
  noi_margin: number;
  occupancy_rate: number;
  collection_rate: number;
  avg_rent: number;
  revenue_per_unit: number;
  expense_per_unit: number;
  cap_rate: number;
  cash_on_cash: number;
}

interface PropertyPerformance {
  id: string;
  name: string;
  units: number;
  occupancy: number;
  revenue: number;
  expenses: number;
  noi: number;
  noi_margin: number;
  delinquency_rate: number;
  trend: 'up' | 'down' | 'stable';
}

interface ExpenseBreakdown {
  category: string;
  amount: number;
  percentage: number;
  budget: number;
  variance: number;
}

interface RevenueStream {
  source: string;
  amount: number;
  percentage: number;
  change: number;
}

export function FinancialAnalyticsPage() {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedPeriod, setSelectedPeriod] = useState('ytd');
  const [metrics, setMetrics] = useState<PortfolioMetrics | null>(null);
  const [propertyPerformance, setPropertyPerformance] = useState<PropertyPerformance[]>([]);
  const [expenseBreakdown, setExpenseBreakdown] = useState<ExpenseBreakdown[]>([]);
  const [revenueStreams, setRevenueStreams] = useState<RevenueStream[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [selectedPeriod]);

  const loadData = async () => {
    try {
      setMetrics({
        total_revenue: 1284000,
        total_expenses: 385200,
        noi: 898800,
        noi_margin: 70.0,
        occupancy_rate: 94.5,
        collection_rate: 97.8,
        avg_rent: 3150,
        revenue_per_unit: 2850,
        expense_per_unit: 856,
        cap_rate: 6.2,
        cash_on_cash: 8.5,
      });

      setPropertyPerformance([
        { id: '1', name: 'Sunset Apartments', units: 24, occupancy: 95.8, revenue: 892800, expenses: 267840, noi: 624960, noi_margin: 70.0, delinquency_rate: 2.1, trend: 'up' },
        { id: '2', name: 'Parkview Residences', units: 12, occupancy: 91.7, revenue: 369600, expenses: 110880, noi: 258720, noi_margin: 70.0, delinquency_rate: 4.2, trend: 'stable' },
        { id: '3', name: 'Downtown Lofts', units: 8, occupancy: 100, revenue: 403200, expenses: 120960, noi: 282240, noi_margin: 70.0, delinquency_rate: 0, trend: 'up' },
      ]);

      setExpenseBreakdown([
        { category: 'Property Taxes', amount: 96300, percentage: 25.0, budget: 100000, variance: -3.7 },
        { category: 'Insurance', amount: 38520, percentage: 10.0, budget: 40000, variance: -3.7 },
        { category: 'Repairs & Maintenance', amount: 57780, percentage: 15.0, budget: 50000, variance: 15.6 },
        { category: 'Utilities', amount: 46224, percentage: 12.0, budget: 45000, variance: 2.7 },
        { category: 'Management Fees', amount: 77040, percentage: 20.0, budget: 77000, variance: 0.1 },
        { category: 'Landscaping', amount: 23112, percentage: 6.0, budget: 25000, variance: -7.6 },
        { category: 'Cleaning', amount: 19260, percentage: 5.0, budget: 20000, variance: -3.7 },
        { category: 'Other', amount: 26964, percentage: 7.0, budget: 30000, variance: -10.1 },
      ]);

      setRevenueStreams([
        { source: 'Base Rent', amount: 1155600, percentage: 90.0, change: 3.2 },
        { source: 'Parking', amount: 51360, percentage: 4.0, change: 5.0 },
        { source: 'Pet Fees', amount: 25680, percentage: 2.0, change: 8.5 },
        { source: 'Late Fees', amount: 19260, percentage: 1.5, change: -12.0 },
        { source: 'Application Fees', amount: 12840, percentage: 1.0, change: 15.0 },
        { source: 'Other Income', amount: 19260, percentage: 1.5, change: 2.0 },
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !metrics) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Financial Analytics"
        description="Portfolio performance and financial insights"
        actions={
          <div className="flex gap-2">
            <Select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              options={[
                { value: 'mtd', label: 'Month to Date' },
                { value: 'qtd', label: 'Quarter to Date' },
                { value: 'ytd', label: 'Year to Date' },
                { value: 'last_year', label: 'Last 12 Months' },
              ]}
              className="w-40"
            />
            <Button variant="outline">📊 Export Report</Button>
          </div>
        }
      />

      {/* Key Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-6">
        <Card className="text-center">
          <p className="text-sm text-gray-500">Total Revenue</p>
          <p className="text-xl font-bold text-green-600">{formatCurrency(metrics.total_revenue)}</p>
          <p className="text-xs text-green-500">↑ 4.2% vs LY</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Total Expenses</p>
          <p className="text-xl font-bold text-red-600">{formatCurrency(metrics.total_expenses)}</p>
          <p className="text-xs text-red-500">↑ 2.8% vs LY</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">NOI</p>
          <p className="text-xl font-bold">{formatCurrency(metrics.noi)}</p>
          <p className="text-xs text-green-500">↑ 5.1% vs LY</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">NOI Margin</p>
          <p className="text-xl font-bold">{formatPercent(metrics.noi_margin)}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Occupancy</p>
          <p className="text-xl font-bold">{formatPercent(metrics.occupancy_rate)}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Collection Rate</p>
          <p className="text-xl font-bold text-green-600">{formatPercent(metrics.collection_rate)}</p>
        </Card>
      </div>

      <Tabs value={activeTab} onChange={setActiveTab}>
        <TabList>
          <Tab value="overview">Overview</Tab>
          <Tab value="properties">By Property</Tab>
          <Tab value="revenue">Revenue Analysis</Tab>
          <Tab value="expenses">Expense Analysis</Tab>
          <Tab value="trends">Trends</Tab>
        </TabList>

        {/* Overview Tab */}
        <TabPanel value="overview">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* P&L Summary */}
            <Card>
              <CardHeader title="Profit & Loss Summary" />
              <div className="space-y-3">
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="font-medium">Total Revenue</span>
                  <span className="text-green-600 font-bold">{formatCurrency(metrics.total_revenue)}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="font-medium">Total Expenses</span>
                  <span className="text-red-600 font-bold">({formatCurrency(metrics.total_expenses)})</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="font-medium">Net Operating Income</span>
                  <span className="font-bold">{formatCurrency(metrics.noi)}</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="font-medium">NOI Margin</span>
                  <span className="font-bold">{formatPercent(metrics.noi_margin)}</span>
                </div>
              </div>
            </Card>

            {/* Key Ratios */}
            <Card>
              <CardHeader title="Key Performance Ratios" />
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-gray-50 rounded-lg text-center">
                  <p className="text-sm text-gray-500">Cap Rate</p>
                  <p className="text-2xl font-bold">{formatPercent(metrics.cap_rate)}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg text-center">
                  <p className="text-sm text-gray-500">Cash-on-Cash</p>
                  <p className="text-2xl font-bold">{formatPercent(metrics.cash_on_cash)}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg text-center">
                  <p className="text-sm text-gray-500">Revenue/Unit</p>
                  <p className="text-2xl font-bold">{formatCurrency(metrics.revenue_per_unit)}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg text-center">
                  <p className="text-sm text-gray-500">Expense/Unit</p>
                  <p className="text-2xl font-bold">{formatCurrency(metrics.expense_per_unit)}</p>
                </div>
              </div>
            </Card>

            {/* Revenue Breakdown */}
            <Card>
              <CardHeader title="Revenue Breakdown" />
              <div className="space-y-3">
                {revenueStreams.map((stream) => (
                  <div key={stream.source} className="flex items-center gap-4">
                    <div className="flex-1">
                      <div className="flex justify-between mb-1">
                        <span className="text-sm">{stream.source}</span>
                        <span className="text-sm font-medium">{formatCurrency(stream.amount)}</span>
                      </div>
                      <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-blue-500 rounded-full"
                          style={{ width: `${stream.percentage}%` }}
                        />
                      </div>
                    </div>
                    <span className={`text-xs ${stream.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {stream.change >= 0 ? '↑' : '↓'} {Math.abs(stream.change)}%
                    </span>
                  </div>
                ))}
              </div>
            </Card>

            {/* Expense Breakdown */}
            <Card>
              <CardHeader title="Expense Breakdown" />
              <div className="space-y-3">
                {expenseBreakdown.slice(0, 5).map((expense) => (
                  <div key={expense.category} className="flex items-center gap-4">
                    <div className="flex-1">
                      <div className="flex justify-between mb-1">
                        <span className="text-sm">{expense.category}</span>
                        <span className="text-sm font-medium">{formatCurrency(expense.amount)}</span>
                      </div>
                      <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-red-400 rounded-full"
                          style={{ width: `${expense.percentage}%` }}
                        />
                      </div>
                    </div>
                    <span className={`text-xs ${expense.variance <= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {expense.variance <= 0 ? '↓' : '↑'} {Math.abs(expense.variance)}%
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </TabPanel>

        {/* By Property Tab */}
        <TabPanel value="properties">
          <Card>
            <CardHeader title="Property Performance Comparison" />
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left border-b">
                    <th className="py-3 px-4">Property</th>
                    <th className="py-3 px-4">Units</th>
                    <th className="py-3 px-4">Occupancy</th>
                    <th className="py-3 px-4">Revenue</th>
                    <th className="py-3 px-4">Expenses</th>
                    <th className="py-3 px-4">NOI</th>
                    <th className="py-3 px-4">NOI Margin</th>
                    <th className="py-3 px-4">Delinquency</th>
                    <th className="py-3 px-4">Trend</th>
                  </tr>
                </thead>
                <tbody>
                  {propertyPerformance.map((property) => (
                    <tr key={property.id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4 font-medium">{property.name}</td>
                      <td className="py-3 px-4">{property.units}</td>
                      <td className="py-3 px-4">
                        <Badge variant={property.occupancy >= 95 ? 'success' : property.occupancy >= 90 ? 'warning' : 'danger'}>
                          {formatPercent(property.occupancy)}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-green-600">{formatCurrency(property.revenue)}</td>
                      <td className="py-3 px-4 text-red-600">({formatCurrency(property.expenses)})</td>
                      <td className="py-3 px-4 font-medium">{formatCurrency(property.noi)}</td>
                      <td className="py-3 px-4">{formatPercent(property.noi_margin)}</td>
                      <td className="py-3 px-4">
                        <span className={property.delinquency_rate <= 2 ? 'text-green-600' : property.delinquency_rate <= 5 ? 'text-yellow-600' : 'text-red-600'}>
                          {formatPercent(property.delinquency_rate)}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`text-lg ${property.trend === 'up' ? 'text-green-600' : property.trend === 'down' ? 'text-red-600' : 'text-gray-400'}`}>
                          {property.trend === 'up' ? '↑' : property.trend === 'down' ? '↓' : '→'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-gray-50 font-bold">
                    <td className="py-3 px-4">Total Portfolio</td>
                    <td className="py-3 px-4">44</td>
                    <td className="py-3 px-4">{formatPercent(metrics.occupancy_rate)}</td>
                    <td className="py-3 px-4 text-green-600">{formatCurrency(metrics.total_revenue)}</td>
                    <td className="py-3 px-4 text-red-600">({formatCurrency(metrics.total_expenses)})</td>
                    <td className="py-3 px-4">{formatCurrency(metrics.noi)}</td>
                    <td className="py-3 px-4">{formatPercent(metrics.noi_margin)}</td>
                    <td className="py-3 px-4">2.2%</td>
                    <td className="py-3 px-4"></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </Card>
        </TabPanel>

        {/* Revenue Analysis Tab */}
        <TabPanel value="revenue">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader title="Revenue by Source" />
              <div className="space-y-4">
                {revenueStreams.map((stream) => (
                  <div key={stream.source} className="p-4 border rounded-lg">
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-medium">{stream.source}</span>
                      <span className="text-lg font-bold">{formatCurrency(stream.amount)}</span>
                    </div>
                    <div className="flex justify-between text-sm text-gray-500">
                      <span>{formatPercent(stream.percentage)} of total</span>
                      <span className={stream.change >= 0 ? 'text-green-600' : 'text-red-600'}>
                        {stream.change >= 0 ? '+' : ''}{formatPercent(stream.change)} YoY
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card>
              <CardHeader title="Revenue Trends" />
              <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
                <p className="text-gray-400">📈 Monthly revenue trend chart</p>
              </div>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader title="Rent Roll Analysis" />
              <div className="grid grid-cols-4 gap-4">
                <div className="p-4 bg-blue-50 rounded-lg text-center">
                  <p className="text-sm text-gray-500">Average Rent</p>
                  <p className="text-2xl font-bold">{formatCurrency(metrics.avg_rent)}</p>
                </div>
                <div className="p-4 bg-green-50 rounded-lg text-center">
                  <p className="text-sm text-gray-500">Potential Rent</p>
                  <p className="text-2xl font-bold">{formatCurrency(3280)}</p>
                </div>
                <div className="p-4 bg-yellow-50 rounded-lg text-center">
                  <p className="text-sm text-gray-500">Loss to Vacancy</p>
                  <p className="text-2xl font-bold text-yellow-600">{formatCurrency(18400)}</p>
                </div>
                <div className="p-4 bg-red-50 rounded-lg text-center">
                  <p className="text-sm text-gray-500">Loss to Delinquency</p>
                  <p className="text-2xl font-bold text-red-600">{formatCurrency(12600)}</p>
                </div>
              </div>
            </Card>
          </div>
        </TabPanel>

        {/* Expense Analysis Tab */}
        <TabPanel value="expenses">
          <Card>
            <CardHeader title="Expense Details" />
            <table className="w-full">
              <thead>
                <tr className="text-left border-b">
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Actual</th>
                  <th className="py-3 px-4">Budget</th>
                  <th className="py-3 px-4">Variance</th>
                  <th className="py-3 px-4">% of Total</th>
                  <th className="py-3 px-4">Per Unit</th>
                </tr>
              </thead>
              <tbody>
                {expenseBreakdown.map((expense) => (
                  <tr key={expense.category} className="border-b hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium">{expense.category}</td>
                    <td className="py-3 px-4">{formatCurrency(expense.amount)}</td>
                    <td className="py-3 px-4 text-gray-500">{formatCurrency(expense.budget)}</td>
                    <td className="py-3 px-4">
                      <span className={expense.variance <= 0 ? 'text-green-600' : 'text-red-600'}>
                        {expense.variance <= 0 ? '' : '+'}{formatPercent(expense.variance)}
                      </span>
                    </td>
                    <td className="py-3 px-4">{formatPercent(expense.percentage)}</td>
                    <td className="py-3 px-4">{formatCurrency(expense.amount / 44)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-gray-50 font-bold">
                  <td className="py-3 px-4">Total</td>
                  <td className="py-3 px-4">{formatCurrency(metrics.total_expenses)}</td>
                  <td className="py-3 px-4">{formatCurrency(387000)}</td>
                  <td className="py-3 px-4 text-green-600">-0.5%</td>
                  <td className="py-3 px-4">100%</td>
                  <td className="py-3 px-4">{formatCurrency(metrics.expense_per_unit)}</td>
                </tr>
              </tfoot>
            </table>
          </Card>
        </TabPanel>

        {/* Trends Tab */}
        <TabPanel value="trends">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader title="NOI Trend (12 Months)" />
              <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
                <p className="text-gray-400">📈 NOI monthly trend chart</p>
              </div>
            </Card>
            <Card>
              <CardHeader title="Occupancy Trend (12 Months)" />
              <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
                <p className="text-gray-400">📈 Occupancy trend chart</p>
              </div>
            </Card>
            <Card>
              <CardHeader title="Collection Rate Trend" />
              <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
                <p className="text-gray-400">📈 Collection rate trend chart</p>
              </div>
            </Card>
            <Card>
              <CardHeader title="Expense Ratio Trend" />
              <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
                <p className="text-gray-400">📈 Expense ratio trend chart</p>
              </div>
            </Card>
          </div>
        </TabPanel>
      </Tabs>
    </div>
  );
}

export default FinancialAnalyticsPage;
