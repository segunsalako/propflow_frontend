// Rent Increase Management
// src/features/rent/RentIncreaseManagementPage.tsx

import { useState, useEffect } from 'react';
import { PageHeader } from '../../components/layout/Layout';
import { Card, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Modal, ModalFooter } from '../../components/ui/Modal';
import { Table, TableHead, TableRow, TableHeader, TableBody, TableCell } from '../../components/ui/Table';
import { Tabs, TabList, Tab, TabPanel } from '../../components/ui/Tabs';
import { formatCurrency, formatDate, formatPercent } from '../../lib/utils';

interface RentIncrease {
  id: string;
  tenant_id: string;
  tenant_name: string;
  property_name: string;
  unit: string;
  current_rent: number;
  proposed_rent: number;
  increase_amount: number;
  increase_percent: number;
  effective_date: string;
  notice_date?: string;
  notice_period: number; // days required
  reason: string;
  status: 'draft' | 'pending_approval' | 'approved' | 'notice_sent' | 'accepted' | 'declined' | 'effective';
  tenant_response?: 'accepted' | 'declined' | 'counter_offer' | 'pending';
  counter_offer_amount?: number;
  lease_end_date: string;
  market_rent?: number;
  notes?: string;
}

interface MarketAnalysis {
  property_id: string;
  property_name: string;
  unit_type: string;
  current_avg_rent: number;
  market_avg_rent: number;
  variance_percent: number;
  units_below_market: number;
  potential_revenue_increase: number;
}

export function RentIncreaseManagementPage() {
  const [activeTab, setActiveTab] = useState('upcoming');
  const [increases, setIncreases] = useState<RentIncrease[]>([]);
  const [marketAnalysis, setMarketAnalysis] = useState<MarketAnalysis[]>([]);
  const [loading, setLoading] = useState(true);
  const [showIncreaseModal, setShowIncreaseModal] = useState(false);
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [selectedIncrease, setSelectedIncrease] = useState<RentIncrease | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIncreases([
        {
          id: '1',
          tenant_id: '1',
          tenant_name: 'John Smith',
          property_name: 'Sunset Apartments',
          unit: '101',
          current_rent: 3100,
          proposed_rent: 3200,
          increase_amount: 100,
          increase_percent: 3.2,
          effective_date: '2026-03-01',
          notice_date: '2026-01-15',
          notice_period: 60,
          reason: 'Annual adjustment - market rate',
          status: 'notice_sent',
          tenant_response: 'pending',
          lease_end_date: '2026-08-31',
          market_rent: 3350,
        },
        {
          id: '2',
          tenant_id: '2',
          tenant_name: 'Sarah Johnson',
          property_name: 'Sunset Apartments',
          unit: '203',
          current_rent: 3400,
          proposed_rent: 3500,
          increase_amount: 100,
          increase_percent: 2.9,
          effective_date: '2026-04-01',
          notice_period: 60,
          reason: 'Lease renewal',
          status: 'pending_approval',
          lease_end_date: '2026-06-14',
          market_rent: 3600,
        },
        {
          id: '3',
          tenant_id: '3',
          tenant_name: 'Mike Brown',
          property_name: 'Parkview Residences',
          unit: '105',
          current_rent: 2800,
          proposed_rent: 2950,
          increase_amount: 150,
          increase_percent: 5.4,
          effective_date: '2026-02-01',
          notice_date: '2025-12-01',
          notice_period: 60,
          reason: 'Below market rate adjustment',
          status: 'accepted',
          tenant_response: 'accepted',
          lease_end_date: '2026-01-31',
          market_rent: 3100,
        },
        {
          id: '4',
          tenant_id: '4',
          tenant_name: 'Emily Chen',
          property_name: 'Downtown Lofts',
          unit: '401',
          current_rent: 4200,
          proposed_rent: 4400,
          increase_amount: 200,
          increase_percent: 4.8,
          effective_date: '2026-01-01',
          notice_date: '2025-11-01',
          notice_period: 60,
          reason: 'Annual adjustment',
          status: 'effective',
          tenant_response: 'accepted',
          lease_end_date: '2025-12-31',
          market_rent: 4500,
        },
      ]);

      setMarketAnalysis([
        {
          property_id: '1',
          property_name: 'Sunset Apartments',
          unit_type: '1 Bedroom',
          current_avg_rent: 2800,
          market_avg_rent: 3100,
          variance_percent: -9.7,
          units_below_market: 8,
          potential_revenue_increase: 2400,
        },
        {
          property_id: '1',
          property_name: 'Sunset Apartments',
          unit_type: '2 Bedroom',
          current_avg_rent: 3400,
          market_avg_rent: 3550,
          variance_percent: -4.2,
          units_below_market: 5,
          potential_revenue_increase: 750,
        },
        {
          property_id: '2',
          property_name: 'Parkview Residences',
          unit_type: '1 Bedroom',
          current_avg_rent: 2600,
          market_avg_rent: 2850,
          variance_percent: -8.8,
          units_below_market: 6,
          potential_revenue_increase: 1500,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: RentIncrease['status']) => {
    const config: Record<string, { variant: 'success' | 'warning' | 'info' | 'gray' | 'danger'; label: string }> = {
      draft: { variant: 'gray', label: 'Draft' },
      pending_approval: { variant: 'warning', label: 'Pending Approval' },
      approved: { variant: 'info', label: 'Approved' },
      notice_sent: { variant: 'info', label: 'Notice Sent' },
      accepted: { variant: 'success', label: 'Accepted' },
      declined: { variant: 'danger', label: 'Declined' },
      effective: { variant: 'success', label: 'Effective' },
    };
    return config[status];
  };

  const pendingCount = increases.filter(i => ['draft', 'pending_approval', 'approved'].includes(i.status)).length;
  const awaitingResponse = increases.filter(i => i.status === 'notice_sent' && i.tenant_response === 'pending').length;
  const totalMonthlyIncrease = increases.filter(i => i.status === 'effective' || i.status === 'accepted').reduce((sum, i) => sum + i.increase_amount, 0);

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
        title="Rent Increases"
        description="Plan and manage rent adjustments"
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setShowBulkModal(true)}>
              📊 Bulk Increase
            </Button>
            <Button onClick={() => setShowIncreaseModal(true)}>
              + Create Increase
            </Button>
          </div>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Card className="text-center">
          <p className="text-sm text-gray-500">Pending</p>
          <p className="text-2xl font-bold text-yellow-600">{pendingCount}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Awaiting Response</p>
          <p className="text-2xl font-bold text-blue-600">{awaitingResponse}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Approved Monthly Increase</p>
          <p className="text-2xl font-bold text-green-600">{formatCurrency(totalMonthlyIncrease)}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Annual Revenue Impact</p>
          <p className="text-2xl font-bold">{formatCurrency(totalMonthlyIncrease * 12)}</p>
        </Card>
      </div>

      <Tabs value={activeTab} onChange={setActiveTab}>
        <TabList>
          <Tab value="upcoming">Upcoming Increases</Tab>
          <Tab value="market">Market Analysis</Tab>
          <Tab value="history">History</Tab>
          <Tab value="settings">Settings</Tab>
        </TabList>

        {/* Upcoming Increases Tab */}
        <TabPanel value="upcoming">
          <Card>
            <CardHeader 
              title="Rent Increase Queue"
              action={
                <div className="flex gap-2">
                  <Select
                    options={[
                      { value: 'all', label: 'All Status' },
                      { value: 'draft', label: 'Draft' },
                      { value: 'pending_approval', label: 'Pending Approval' },
                      { value: 'notice_sent', label: 'Notice Sent' },
                    ]}
                    className="w-40"
                  />
                </div>
              }
            />
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Tenant / Unit</TableHeader>
                  <TableHeader>Current Rent</TableHeader>
                  <TableHeader>Proposed Rent</TableHeader>
                  <TableHeader>Increase</TableHeader>
                  <TableHeader>Effective Date</TableHeader>
                  <TableHeader>Status</TableHeader>
                  <TableHeader>Response</TableHeader>
                  <TableHeader></TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {increases.filter(i => i.status !== 'effective').map((inc) => {
                  const statusConfig = getStatusBadge(inc.status);
                  return (
                    <TableRow key={inc.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{inc.tenant_name}</p>
                          <p className="text-sm text-gray-500">{inc.property_name} - Unit {inc.unit}</p>
                        </div>
                      </TableCell>
                      <TableCell>{formatCurrency(inc.current_rent)}</TableCell>
                      <TableCell className="font-medium">{formatCurrency(inc.proposed_rent)}</TableCell>
                      <TableCell>
                        <div>
                          <p className="text-green-600">+{formatCurrency(inc.increase_amount)}</p>
                          <p className="text-xs text-gray-500">+{formatPercent(inc.increase_percent)}</p>
                        </div>
                      </TableCell>
                      <TableCell>{formatDate(inc.effective_date)}</TableCell>
                      <TableCell>
                        <Badge variant={statusConfig.variant}>{statusConfig.label}</Badge>
                      </TableCell>
                      <TableCell>
                        {inc.tenant_response ? (
                          <Badge variant={
                            inc.tenant_response === 'accepted' ? 'success' :
                            inc.tenant_response === 'declined' ? 'danger' :
                            inc.tenant_response === 'counter_offer' ? 'warning' : 'gray'
                          }>
                            {inc.tenant_response === 'counter_offer' 
                              ? `Counter: ${formatCurrency(inc.counter_offer_amount || 0)}`
                              : inc.tenant_response}
                          </Badge>
                        ) : '-'}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {inc.status === 'draft' && (
                            <Button variant="outline" size="sm">Submit</Button>
                          )}
                          {inc.status === 'pending_approval' && (
                            <Button variant="outline" size="sm">Approve</Button>
                          )}
                          {inc.status === 'approved' && (
                            <Button variant="outline" size="sm">Send Notice</Button>
                          )}
                          <Button variant="ghost" size="sm" onClick={() => setSelectedIncrease(inc)}>View</Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </Card>
        </TabPanel>

        {/* Market Analysis Tab */}
        <TabPanel value="market">
          <div className="space-y-6">
            {/* Summary */}
            <Card>
              <CardHeader title="Portfolio Rent Analysis" />
              <div className="grid grid-cols-4 gap-4">
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-500">Avg Current Rent</p>
                  <p className="text-2xl font-bold">{formatCurrency(2933)}</p>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-500">Avg Market Rent</p>
                  <p className="text-2xl font-bold">{formatCurrency(3167)}</p>
                </div>
                <div className="text-center p-4 bg-yellow-50 rounded-lg">
                  <p className="text-sm text-gray-500">Below Market</p>
                  <p className="text-2xl font-bold text-yellow-600">-7.4%</p>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <p className="text-sm text-gray-500">Potential Monthly Increase</p>
                  <p className="text-2xl font-bold text-green-600">{formatCurrency(4650)}</p>
                </div>
              </div>
            </Card>

            {/* By Property/Unit Type */}
            <Card>
              <CardHeader title="Market Rate Comparison" />
              <Table>
                <TableHead>
                  <TableRow>
                    <TableHeader>Property</TableHeader>
                    <TableHeader>Unit Type</TableHeader>
                    <TableHeader>Current Avg</TableHeader>
                    <TableHeader>Market Avg</TableHeader>
                    <TableHeader>Variance</TableHeader>
                    <TableHeader>Units Below Market</TableHeader>
                    <TableHeader>Monthly Opportunity</TableHeader>
                    <TableHeader></TableHeader>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {marketAnalysis.map((analysis, i) => (
                    <TableRow key={i}>
                      <TableCell className="font-medium">{analysis.property_name}</TableCell>
                      <TableCell>{analysis.unit_type}</TableCell>
                      <TableCell>{formatCurrency(analysis.current_avg_rent)}</TableCell>
                      <TableCell>{formatCurrency(analysis.market_avg_rent)}</TableCell>
                      <TableCell>
                        <span className={analysis.variance_percent < 0 ? 'text-red-600' : 'text-green-600'}>
                          {formatPercent(analysis.variance_percent)}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge variant="warning">{analysis.units_below_market} units</Badge>
                      </TableCell>
                      <TableCell className="font-medium text-green-600">
                        {formatCurrency(analysis.potential_revenue_increase)}
                      </TableCell>
                      <TableCell>
                        <Button variant="outline" size="sm">Create Increases</Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>

            {/* Rent Growth Chart Placeholder */}
            <Card>
              <CardHeader title="Rent Growth Trends" />
              <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
                <p className="text-gray-400">📈 Historical rent growth vs market trends chart</p>
              </div>
            </Card>
          </div>
        </TabPanel>

        {/* History Tab */}
        <TabPanel value="history">
          <Card>
            <CardHeader title="Completed Rent Increases" />
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Tenant</TableHeader>
                  <TableHeader>Unit</TableHeader>
                  <TableHeader>Previous</TableHeader>
                  <TableHeader>New Rent</TableHeader>
                  <TableHeader>Increase</TableHeader>
                  <TableHeader>Effective Date</TableHeader>
                  <TableHeader>Outcome</TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {increases.filter(i => i.status === 'effective').map((inc) => (
                  <TableRow key={inc.id}>
                    <TableCell className="font-medium">{inc.tenant_name}</TableCell>
                    <TableCell>{inc.property_name} - {inc.unit}</TableCell>
                    <TableCell>{formatCurrency(inc.current_rent)}</TableCell>
                    <TableCell>{formatCurrency(inc.proposed_rent)}</TableCell>
                    <TableCell className="text-green-600">+{formatPercent(inc.increase_percent)}</TableCell>
                    <TableCell>{formatDate(inc.effective_date)}</TableCell>
                    <TableCell>
                      <Badge variant="success">Accepted</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabPanel>

        {/* Settings Tab */}
        <TabPanel value="settings">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader title="Default Settings" />
              <div className="space-y-4">
                <Input label="Default Notice Period (days)" type="number" defaultValue="60" />
                <Input label="Max Annual Increase (%)" type="number" defaultValue="10" />
                <Input label="Default Increase (%)" type="number" defaultValue="3" />
                <Select
                  label="Auto-generate for Renewals"
                  options={[
                    { value: 'yes', label: 'Yes - Auto-create draft' },
                    { value: 'no', label: 'No - Manual only' },
                  ]}
                />
              </div>
            </Card>

            <Card>
              <CardHeader title="Compliance Rules" />
              <div className="space-y-4">
                <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="font-medium text-yellow-800">Rent Control Areas</p>
                  <p className="text-sm text-yellow-600">
                    Some properties may be subject to local rent control ordinances.
                    Always verify compliance with local regulations.
                  </p>
                </div>
                <div className="space-y-2">
                  {[
                    { city: 'San Francisco', rule: 'Max 60% of CPI or 10%' },
                    { city: 'Oakland', rule: 'CPI-based cap' },
                    { city: 'Berkeley', rule: 'Rent Board approval required' },
                  ].map((rule) => (
                    <div key={rule.city} className="flex justify-between p-2 border rounded">
                      <span>{rule.city}</span>
                      <span className="text-sm text-gray-500">{rule.rule}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader title="Notice Templates" />
              <div className="grid grid-cols-3 gap-4">
                {['Standard Increase Notice', 'Lease Renewal with Increase', 'Market Rate Adjustment'].map((template) => (
                  <div key={template} className="p-4 border rounded-lg">
                    <h4 className="font-medium mb-2">{template}</h4>
                    <Button variant="outline" size="sm" className="w-full">Edit Template</Button>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </TabPanel>
      </Tabs>

      {/* Create Increase Modal */}
      <Modal 
        isOpen={showIncreaseModal} 
        onClose={() => setShowIncreaseModal(false)}
        title="Create Rent Increase"
      >
        <div className="space-y-4">
          <Select
            label="Tenant *"
            options={[
              { value: '', label: 'Select tenant...' },
              { value: '1', label: 'John Smith - Sunset Apt 101 ($3,100/mo)' },
              { value: '2', label: 'Sarah Johnson - Sunset Apt 203 ($3,400/mo)' },
            ]}
          />
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Current Rent</label>
              <p className="text-lg font-bold">{formatCurrency(3100)}</p>
            </div>
            <Input label="Proposed Rent *" type="number" defaultValue="3200" />
          </div>
          <div className="p-3 bg-green-50 rounded-lg">
            <div className="flex justify-between">
              <span>Increase Amount:</span>
              <span className="font-bold text-green-600">+{formatCurrency(100)} (+3.2%)</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Effective Date *" type="date" />
            <Input label="Notice Period (days)" type="number" defaultValue="60" />
          </div>
          <Select
            label="Reason"
            options={[
              { value: 'annual', label: 'Annual Adjustment' },
              { value: 'renewal', label: 'Lease Renewal' },
              { value: 'market', label: 'Market Rate Adjustment' },
              { value: 'improvements', label: 'Property Improvements' },
              { value: 'other', label: 'Other' },
            ]}
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
            <textarea className="w-full p-2 border rounded-lg" rows={2} />
          </div>
          <ModalFooter>
            <Button variant="outline" onClick={() => setShowIncreaseModal(false)}>Cancel</Button>
            <Button variant="outline">Save as Draft</Button>
            <Button>Submit for Approval</Button>
          </ModalFooter>
        </div>
      </Modal>

      {/* Bulk Increase Modal */}
      <Modal 
        isOpen={showBulkModal} 
        onClose={() => setShowBulkModal(false)}
        title="Bulk Rent Increase"
        size="lg"
      >
        <div className="space-y-4">
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800">
              Create rent increases for multiple units at once based on property, unit type, or custom selection.
            </p>
          </div>
          <Select
            label="Property"
            options={[
              { value: 'all', label: 'All Properties' },
              { value: '1', label: 'Sunset Apartments' },
              { value: '2', label: 'Parkview Residences' },
            ]}
          />
          <Select
            label="Unit Type"
            options={[
              { value: 'all', label: 'All Unit Types' },
              { value: '1br', label: '1 Bedroom' },
              { value: '2br', label: '2 Bedroom' },
            ]}
          />
          <Select
            label="Lease Expiration Range"
            options={[
              { value: 'all', label: 'All Leases' },
              { value: '30', label: 'Expiring in 30 days' },
              { value: '60', label: 'Expiring in 60 days' },
              { value: '90', label: 'Expiring in 90 days' },
            ]}
          />
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Increase Type"
              options={[
                { value: 'percent', label: 'Percentage' },
                { value: 'fixed', label: 'Fixed Amount' },
                { value: 'market', label: 'To Market Rate' },
              ]}
            />
            <Input label="Amount" type="number" defaultValue="3" />
          </div>
          <div className="p-4 bg-gray-50 rounded-lg">
            <h4 className="font-medium mb-2">Preview</h4>
            <p className="text-sm text-gray-600">12 units selected • Average increase: 3.2%</p>
            <p className="text-sm text-gray-600">Monthly revenue impact: +{formatCurrency(1200)}</p>
          </div>
          <ModalFooter>
            <Button variant="outline" onClick={() => setShowBulkModal(false)}>Cancel</Button>
            <Button>Create 12 Increases</Button>
          </ModalFooter>
        </div>
      </Modal>
    </div>
  );
}

export default RentIncreaseManagementPage;
