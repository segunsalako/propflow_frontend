// Budgets & Forecasting
// src/features/budgets/BudgetsPage.tsx

import { useState, useEffect } from 'react';
import { PageHeader } from '../../components/layout/Layout';
import { Card, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Modal, ModalFooter } from '../../components/ui/Modal';
import { Tabs, TabList, Tab, TabPanel } from '../../components/ui/Tabs';
import { formatCurrency, formatPercent } from '../../lib/utils';

interface BudgetCategory {
  id: string;
  name: string;
  type: 'income' | 'expense';
  monthly_amounts: number[];
  annual_budget: number;
  actual_ytd: number;
}

interface PropertyBudget {
  id: string;
  property_id: string;
  property_name: string;
  year: number;
  status: 'draft' | 'approved' | 'active';
  categories: BudgetCategory[];
  total_income: number;
  total_expenses: number;
  noi: number;
}

export function BudgetsPage() {
  const [activeTab, setActiveTab] = useState('overview');
  const [budgets, setBudgets] = useState<PropertyBudget[]>([]);
  const [selectedBudget, setSelectedBudget] = useState<PropertyBudget | null>(null);
  const [loading, setLoading] = useState(true);
  const [showBudgetModal, setShowBudgetModal] = useState(false);
  const [selectedYear, setSelectedYear] = useState(2026);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const monthlyRent = Array(12).fill(89500);
      const monthlyMaintenance = [4500, 3200, 5100, 4800, 3500, 4200, 5500, 4100, 3800, 4500, 4000, 6200];
      
      setBudgets([
        {
          id: '1',
          property_id: '1',
          property_name: 'Sunset Apartments',
          year: 2026,
          status: 'active',
          categories: [
            { id: '1', name: 'Rental Income', type: 'income', monthly_amounts: Array(12).fill(52800), annual_budget: 633600, actual_ytd: 52800 },
            { id: '2', name: 'Late Fees', type: 'income', monthly_amounts: Array(12).fill(200), annual_budget: 2400, actual_ytd: 180 },
            { id: '3', name: 'Pet Fees', type: 'income', monthly_amounts: Array(12).fill(400), annual_budget: 4800, actual_ytd: 400 },
            { id: '4', name: 'Repairs & Maintenance', type: 'expense', monthly_amounts: monthlyMaintenance, annual_budget: 53600, actual_ytd: 4500 },
            { id: '5', name: 'Property Management', type: 'expense', monthly_amounts: Array(12).fill(4224), annual_budget: 50688, actual_ytd: 4224 },
            { id: '6', name: 'Insurance', type: 'expense', monthly_amounts: Array(12).fill(1800), annual_budget: 21600, actual_ytd: 1800 },
            { id: '7', name: 'Property Tax', type: 'expense', monthly_amounts: [8500, 0, 0, 0, 0, 0, 8500, 0, 0, 0, 0, 0], annual_budget: 17000, actual_ytd: 8500 },
            { id: '8', name: 'Utilities', type: 'expense', monthly_amounts: Array(12).fill(2400), annual_budget: 28800, actual_ytd: 2400 },
          ],
          total_income: 640800,
          total_expenses: 171688,
          noi: 469112,
        },
        {
          id: '2',
          property_id: '2',
          property_name: 'Parkview Residences',
          year: 2026,
          status: 'active',
          categories: [],
          total_income: 316800,
          total_expenses: 89400,
          noi: 227400,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const currentMonth = new Date().getMonth();

  const totalBudgetedIncome = budgets.reduce((sum, b) => sum + b.total_income, 0);
  const totalBudgetedExpenses = budgets.reduce((sum, b) => sum + b.total_expenses, 0);
  const totalBudgetedNOI = budgets.reduce((sum, b) => sum + b.noi, 0);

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
        title="Budgets & Forecasting"
        description="Annual budgets, variance analysis, and financial projections"
        actions={
          <div className="flex gap-2">
            <Select
              options={[
                { value: '2026', label: '2026' },
                { value: '2025', label: '2025' },
                { value: '2024', label: '2024' },
              ]}
              value={selectedYear.toString()}
              onChange={(e) => setSelectedYear(parseInt(e.target.value))}
              className="w-24"
            />
            <Button onClick={() => setShowBudgetModal(true)}>
              + Create Budget
            </Button>
          </div>
        }
      />

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Card className="text-center">
          <p className="text-sm text-gray-500">Budgeted Income</p>
          <p className="text-2xl font-bold text-green-600">{formatCurrency(totalBudgetedIncome)}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Budgeted Expenses</p>
          <p className="text-2xl font-bold text-red-600">{formatCurrency(totalBudgetedExpenses)}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Budgeted NOI</p>
          <p className="text-2xl font-bold text-blue-600">{formatCurrency(totalBudgetedNOI)}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">NOI Margin</p>
          <p className="text-2xl font-bold">{formatPercent((totalBudgetedNOI / totalBudgetedIncome) * 100)}</p>
        </Card>
      </div>

      <Tabs value={activeTab} onChange={setActiveTab}>
        <TabList>
          <Tab value="overview">Overview</Tab>
          <Tab value="budgets">Property Budgets</Tab>
          <Tab value="variance">Variance Analysis</Tab>
          <Tab value="forecast">Forecast</Tab>
        </TabList>

        {/* Overview Tab */}
        <TabPanel value="overview">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader title="Budget vs Actual YTD" />
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-sm font-medium">Income</span>
                    <span className="text-sm text-gray-500">
                      {formatCurrency(53380)} / {formatCurrency(totalBudgetedIncome / 12)} (monthly avg)
                    </span>
                  </div>
                  <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                    <div className="h-full bg-green-500 rounded-full" style={{ width: '102%' }} />
                  </div>
                  <p className="text-xs text-green-600 mt-1">+2% over budget</p>
                </div>
                
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-sm font-medium">Expenses</span>
                    <span className="text-sm text-gray-500">
                      {formatCurrency(21424)} / {formatCurrency(totalBudgetedExpenses / 12)} (monthly avg)
                    </span>
                  </div>
                  <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                    <div className="h-full bg-red-400 rounded-full" style={{ width: '95%' }} />
                  </div>
                  <p className="text-xs text-green-600 mt-1">-5% under budget</p>
                </div>
              </div>
            </Card>

            <Card>
              <CardHeader title="Monthly Trend" />
              <div className="h-48 bg-gray-50 rounded-lg flex items-center justify-center">
                <p className="text-gray-400">📈 Budget vs Actual trend chart</p>
              </div>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader title="Property Budget Summary" />
              <table className="w-full">
                <thead>
                  <tr className="text-left text-sm text-gray-500 border-b">
                    <th className="pb-3 font-medium">Property</th>
                    <th className="pb-3 font-medium text-right">Budgeted Income</th>
                    <th className="pb-3 font-medium text-right">Budgeted Expenses</th>
                    <th className="pb-3 font-medium text-right">Budgeted NOI</th>
                    <th className="pb-3 font-medium text-right">YTD Variance</th>
                    <th className="pb-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {budgets.map((budget) => (
                    <tr key={budget.id} className="hover:bg-gray-50">
                      <td className="py-3 font-medium">{budget.property_name}</td>
                      <td className="py-3 text-right text-green-600">{formatCurrency(budget.total_income)}</td>
                      <td className="py-3 text-right text-red-600">{formatCurrency(budget.total_expenses)}</td>
                      <td className="py-3 text-right font-medium">{formatCurrency(budget.noi)}</td>
                      <td className="py-3 text-right">
                        <span className="text-green-600">+$2,450</span>
                      </td>
                      <td className="py-3">
                        <Badge variant={budget.status === 'active' ? 'success' : 'warning'}>
                          {budget.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          </div>
        </TabPanel>

        {/* Property Budgets Tab */}
        <TabPanel value="budgets">
          <Card>
            <CardHeader 
              title="Property Budgets"
              action={
                <Select
                  options={budgets.map(b => ({ value: b.id, label: b.property_name }))}
                  value={selectedBudget?.id || budgets[0]?.id}
                  onChange={(e) => setSelectedBudget(budgets.find(b => b.id === e.target.value) || null)}
                  className="w-48"
                />
              }
            />

            {(selectedBudget || budgets[0]) && (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1000px]">
                  <thead>
                    <tr className="text-left text-sm text-gray-500 border-b">
                      <th className="pb-3 font-medium sticky left-0 bg-white">Category</th>
                      {months.map((month, i) => (
                        <th key={month} className={`pb-3 font-medium text-right w-20 ${i <= currentMonth ? 'text-gray-700' : 'text-gray-400'}`}>
                          {month}
                        </th>
                      ))}
                      <th className="pb-3 font-medium text-right">Annual</th>
                      <th className="pb-3 font-medium text-right">Actual YTD</th>
                    </tr>
                  </thead>
                  <tbody>
                    {/* Income Section */}
                    <tr className="bg-green-50">
                      <td colSpan={15} className="py-2 px-3 font-semibold text-green-700">Income</td>
                    </tr>
                    {(selectedBudget || budgets[0]).categories.filter(c => c.type === 'income').map((category) => (
                      <tr key={category.id} className="hover:bg-gray-50">
                        <td className="py-2 sticky left-0 bg-white">{category.name}</td>
                        {category.monthly_amounts.map((amount, i) => (
                          <td key={i} className={`py-2 text-right text-sm ${i <= currentMonth ? '' : 'text-gray-400'}`}>
                            {formatCurrency(amount)}
                          </td>
                        ))}
                        <td className="py-2 text-right font-medium">{formatCurrency(category.annual_budget)}</td>
                        <td className="py-2 text-right text-green-600">{formatCurrency(category.actual_ytd)}</td>
                      </tr>
                    ))}
                    
                    {/* Expense Section */}
                    <tr className="bg-red-50">
                      <td colSpan={15} className="py-2 px-3 font-semibold text-red-700">Expenses</td>
                    </tr>
                    {(selectedBudget || budgets[0]).categories.filter(c => c.type === 'expense').map((category) => (
                      <tr key={category.id} className="hover:bg-gray-50">
                        <td className="py-2 sticky left-0 bg-white">{category.name}</td>
                        {category.monthly_amounts.map((amount, i) => (
                          <td key={i} className={`py-2 text-right text-sm ${i <= currentMonth ? '' : 'text-gray-400'}`}>
                            {amount > 0 ? formatCurrency(amount) : '-'}
                          </td>
                        ))}
                        <td className="py-2 text-right font-medium">{formatCurrency(category.annual_budget)}</td>
                        <td className="py-2 text-right text-red-600">{formatCurrency(category.actual_ytd)}</td>
                      </tr>
                    ))}

                    {/* Totals */}
                    <tr className="border-t-2 font-bold">
                      <td className="py-3 sticky left-0 bg-white">Net Operating Income</td>
                      {months.map((_, i) => {
                        const budget = selectedBudget || budgets[0];
                        const income = budget.categories.filter(c => c.type === 'income').reduce((sum, c) => sum + c.monthly_amounts[i], 0);
                        const expense = budget.categories.filter(c => c.type === 'expense').reduce((sum, c) => sum + c.monthly_amounts[i], 0);
                        return (
                          <td key={i} className={`py-3 text-right ${i <= currentMonth ? 'text-blue-600' : 'text-gray-400'}`}>
                            {formatCurrency(income - expense)}
                          </td>
                        );
                      })}
                      <td className="py-3 text-right text-blue-600">{formatCurrency((selectedBudget || budgets[0]).noi)}</td>
                      <td className="py-3 text-right text-blue-600">
                        {formatCurrency(
                          (selectedBudget || budgets[0]).categories.filter(c => c.type === 'income').reduce((sum, c) => sum + c.actual_ytd, 0) -
                          (selectedBudget || budgets[0]).categories.filter(c => c.type === 'expense').reduce((sum, c) => sum + c.actual_ytd, 0)
                        )}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </TabPanel>

        {/* Variance Analysis Tab */}
        <TabPanel value="variance">
          <Card>
            <CardHeader title="Budget Variance Analysis - YTD" />
            <table className="w-full">
              <thead>
                <tr className="text-left text-sm text-gray-500 border-b">
                  <th className="pb-3 font-medium">Category</th>
                  <th className="pb-3 font-medium text-right">Budget YTD</th>
                  <th className="pb-3 font-medium text-right">Actual YTD</th>
                  <th className="pb-3 font-medium text-right">Variance $</th>
                  <th className="pb-3 font-medium text-right">Variance %</th>
                  <th className="pb-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {[
                  { category: 'Rental Income', budget: 52800, actual: 53200, favorable: true },
                  { category: 'Late Fees', budget: 200, actual: 180, favorable: false },
                  { category: 'Repairs & Maintenance', budget: 4500, actual: 4200, favorable: true },
                  { category: 'Property Management', budget: 4224, actual: 4224, favorable: true },
                  { category: 'Insurance', budget: 1800, actual: 1800, favorable: true },
                  { category: 'Property Tax', budget: 8500, actual: 8500, favorable: true },
                  { category: 'Utilities', budget: 2400, actual: 2650, favorable: false },
                ].map((item) => {
                  const variance = item.actual - item.budget;
                  const variancePct = (variance / item.budget) * 100;
                  const isGood = item.category.includes('Income') || item.category.includes('Fee') 
                    ? variance >= 0 
                    : variance <= 0;
                  
                  return (
                    <tr key={item.category} className="hover:bg-gray-50">
                      <td className="py-3">{item.category}</td>
                      <td className="py-3 text-right">{formatCurrency(item.budget)}</td>
                      <td className="py-3 text-right">{formatCurrency(item.actual)}</td>
                      <td className={`py-3 text-right ${isGood ? 'text-green-600' : 'text-red-600'}`}>
                        {variance >= 0 ? '+' : ''}{formatCurrency(variance)}
                      </td>
                      <td className={`py-3 text-right ${isGood ? 'text-green-600' : 'text-red-600'}`}>
                        {variancePct >= 0 ? '+' : ''}{variancePct.toFixed(1)}%
                      </td>
                      <td className="py-3">
                        <Badge variant={isGood ? 'success' : Math.abs(variancePct) < 5 ? 'warning' : 'danger'}>
                          {isGood ? 'Favorable' : 'Unfavorable'}
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Card>
        </TabPanel>

        {/* Forecast Tab */}
        <TabPanel value="forecast">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader title="12-Month Forecast" />
              <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
                <p className="text-gray-400">📈 Revenue & expense forecast chart</p>
              </div>
            </Card>

            <Card>
              <CardHeader title="Scenario Analysis" />
              <div className="space-y-4">
                {[
                  { scenario: 'Base Case', occupancy: 95, rent_growth: 3, noi: 469112 },
                  { scenario: 'Optimistic', occupancy: 98, rent_growth: 5, noi: 512000 },
                  { scenario: 'Conservative', occupancy: 90, rent_growth: 0, noi: 420000 },
                ].map((s) => (
                  <div key={s.scenario} className="p-4 border rounded-lg">
                    <h4 className="font-medium mb-2">{s.scenario}</h4>
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-gray-500">Occupancy</p>
                        <p className="font-medium">{s.occupancy}%</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Rent Growth</p>
                        <p className="font-medium">{s.rent_growth}%</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Projected NOI</p>
                        <p className="font-medium text-blue-600">{formatCurrency(s.noi)}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader title="Key Assumptions" />
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-500">Occupancy Rate</p>
                  <p className="text-xl font-bold">95%</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-500">Rent Growth</p>
                  <p className="text-xl font-bold">3%</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-500">Expense Growth</p>
                  <p className="text-xl font-bold">2.5%</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-500">Cap Rate</p>
                  <p className="text-xl font-bold">5.2%</p>
                </div>
              </div>
            </Card>
          </div>
        </TabPanel>
      </Tabs>

      {/* Create Budget Modal */}
      <Modal 
        isOpen={showBudgetModal} 
        onClose={() => setShowBudgetModal(false)}
        title="Create Budget"
      >
        <div className="space-y-4">
          <Select
            label="Property *"
            options={[
              { value: '', label: 'Select property...' },
              { value: '1', label: 'Sunset Apartments' },
              { value: '2', label: 'Parkview Residences' },
              { value: '3', label: 'Downtown Lofts' },
            ]}
          />
          <Select
            label="Year *"
            options={[
              { value: '2026', label: '2026' },
              { value: '2027', label: '2027' },
            ]}
          />
          <Select
            label="Base On"
            options={[
              { value: 'blank', label: 'Start from scratch' },
              { value: 'previous', label: 'Previous year budget' },
              { value: 'actual', label: 'Previous year actuals' },
            ]}
          />
          <Input label="Rent Growth %" type="number" defaultValue="3" />
          <Input label="Expense Growth %" type="number" defaultValue="2.5" />
          <ModalFooter>
            <Button variant="outline" onClick={() => setShowBudgetModal(false)}>Cancel</Button>
            <Button>Create Budget</Button>
          </ModalFooter>
        </div>
      </Modal>
    </div>
  );
}

export default BudgetsPage;
