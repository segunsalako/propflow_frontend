// Owner Distributions
// src/features/distributions/OwnerDistributionsPage.tsx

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
import { formatCurrency, formatDate } from '../../lib/utils';

interface Owner {
  id: string;
  name: string;
  email: string;
  phone?: string;
  tax_id: string;
  address: string;
  payment_method: 'ach' | 'check' | 'wire';
  bank_account?: {
    bank_name: string;
    account_type: string;
    last_four: string;
  };
  properties: Array<{
    property_id: string;
    property_name: string;
    ownership_percentage: number;
  }>;
  ytd_distributions: number;
  pending_balance: number;
}

interface Distribution {
  id: string;
  owner_id: string;
  owner_name: string;
  period: string;
  properties: Array<{
    property_name: string;
    gross_income: number;
    expenses: number;
    management_fee: number;
    net_income: number;
    ownership_percentage: number;
    owner_share: number;
  }>;
  total_amount: number;
  management_fee_total: number;
  reserve_contribution?: number;
  adjustments?: number;
  final_amount: number;
  status: 'pending' | 'approved' | 'processing' | 'paid' | 'failed';
  payment_method: string;
  scheduled_date?: string;
  paid_date?: string;
  reference_number?: string;
  created_at: string;
}

interface DistributionSchedule {
  id: string;
  name: string;
  frequency: 'monthly' | 'quarterly';
  day_of_month: number;
  owner_ids: string[];
  property_ids: string[];
  reserve_percentage: number;
  auto_approve: boolean;
  status: 'active' | 'paused';
}

export function OwnerDistributionsPage() {
  const [activeTab, setActiveTab] = useState('distributions');
  const [owners, setOwners] = useState<Owner[]>([]);
  const [distributions, setDistributions] = useState<Distribution[]>([]);
  const [schedules, setSchedules] = useState<DistributionSchedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDistributionModal, setShowDistributionModal] = useState(false);
  const [showOwnerModal, setShowOwnerModal] = useState(false);
  const [selectedDistribution, setSelectedDistribution] = useState<Distribution | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setOwners([
        {
          id: '1',
          name: 'Robert Chen',
          email: 'robert@email.com',
          phone: '(415) 555-0101',
          tax_id: '***-**-4521',
          address: '123 Investment Way, San Francisco, CA 94102',
          payment_method: 'ach',
          bank_account: {
            bank_name: 'Chase Bank',
            account_type: 'Checking',
            last_four: '4521',
          },
          properties: [
            { property_id: '1', property_name: 'Sunset Apartments', ownership_percentage: 100 },
            { property_id: '2', property_name: 'Parkview Residences', ownership_percentage: 50 },
          ],
          ytd_distributions: 53780,
          pending_balance: 51200,
        },
        {
          id: '2',
          name: 'Sarah Williams',
          email: 'sarah.w@email.com',
          phone: '(415) 555-0102',
          tax_id: '***-**-8832',
          address: '456 Capital St, San Francisco, CA 94103',
          payment_method: 'ach',
          bank_account: {
            bank_name: 'Wells Fargo',
            account_type: 'Checking',
            last_four: '8832',
          },
          properties: [
            { property_id: '2', property_name: 'Parkview Residences', ownership_percentage: 50 },
          ],
          ytd_distributions: 12500,
          pending_balance: 11800,
        },
      ]);

      setDistributions([
        {
          id: '1',
          owner_id: '1',
          owner_name: 'Robert Chen',
          period: 'December 2025',
          properties: [
            { property_name: 'Sunset Apartments', gross_income: 52800, expenses: 15400, management_fee: 4224, net_income: 33176, ownership_percentage: 100, owner_share: 33176 },
            { property_name: 'Parkview Residences', gross_income: 26400, expenses: 8200, management_fee: 2112, net_income: 16088, ownership_percentage: 50, owner_share: 8044 },
          ],
          total_amount: 41220,
          management_fee_total: 6336,
          reserve_contribution: 2000,
          adjustments: 0,
          final_amount: 39220,
          status: 'paid',
          payment_method: 'ACH',
          scheduled_date: '2026-01-15',
          paid_date: '2026-01-15',
          reference_number: 'ACH-2026-0001',
          created_at: '2026-01-05',
        },
        {
          id: '2',
          owner_id: '1',
          owner_name: 'Robert Chen',
          period: 'January 2026',
          properties: [
            { property_name: 'Sunset Apartments', gross_income: 53200, expenses: 14800, management_fee: 4256, net_income: 34144, ownership_percentage: 100, owner_share: 34144 },
            { property_name: 'Parkview Residences', gross_income: 26400, expenses: 7500, management_fee: 2112, net_income: 16788, ownership_percentage: 50, owner_share: 8394 },
          ],
          total_amount: 42538,
          management_fee_total: 6368,
          reserve_contribution: 2000,
          adjustments: 0,
          final_amount: 40538,
          status: 'approved',
          payment_method: 'ACH',
          scheduled_date: '2026-02-15',
          created_at: '2026-01-12',
        },
        {
          id: '3',
          owner_id: '2',
          owner_name: 'Sarah Williams',
          period: 'January 2026',
          properties: [
            { property_name: 'Parkview Residences', gross_income: 26400, expenses: 7500, management_fee: 2112, net_income: 16788, ownership_percentage: 50, owner_share: 8394 },
          ],
          total_amount: 8394,
          management_fee_total: 2112,
          reserve_contribution: 500,
          adjustments: 0,
          final_amount: 7894,
          status: 'pending',
          payment_method: 'ACH',
          created_at: '2026-01-12',
        },
      ]);

      setSchedules([
        {
          id: '1',
          name: 'Monthly Owner Distributions',
          frequency: 'monthly',
          day_of_month: 15,
          owner_ids: ['1', '2'],
          property_ids: ['1', '2'],
          reserve_percentage: 5,
          auto_approve: false,
          status: 'active',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const pendingTotal = distributions.filter(d => d.status === 'pending').reduce((sum, d) => sum + d.final_amount, 0);
  const approvedTotal = distributions.filter(d => d.status === 'approved').reduce((sum, d) => sum + d.final_amount, 0);
  const paidThisMonth = distributions.filter(d => d.status === 'paid').reduce((sum, d) => sum + d.final_amount, 0);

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
        title="Owner Distributions"
        description="Calculate and process owner distributions"
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setShowOwnerModal(true)}>
              + Add Owner
            </Button>
            <Button onClick={() => setShowDistributionModal(true)}>
              + Calculate Distribution
            </Button>
          </div>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Card className="text-center">
          <p className="text-sm text-gray-500">Pending Approval</p>
          <p className="text-2xl font-bold text-yellow-600">{formatCurrency(pendingTotal)}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Ready to Pay</p>
          <p className="text-2xl font-bold text-blue-600">{formatCurrency(approvedTotal)}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Paid This Month</p>
          <p className="text-2xl font-bold text-green-600">{formatCurrency(paidThisMonth)}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Active Owners</p>
          <p className="text-2xl font-bold">{owners.length}</p>
        </Card>
      </div>

      <Tabs value={activeTab} onChange={setActiveTab}>
        <TabList>
          <Tab value="distributions">Distributions</Tab>
          <Tab value="owners">Owners</Tab>
          <Tab value="schedule">Schedules</Tab>
          <Tab value="reports">Reports</Tab>
        </TabList>

        {/* Distributions Tab */}
        <TabPanel value="distributions">
          <Card>
            <CardHeader 
              title="Distribution History"
              action={
                <div className="flex gap-2">
                  <Select
                    options={[
                      { value: 'all', label: 'All Owners' },
                      ...owners.map(o => ({ value: o.id, label: o.name }))
                    ]}
                    className="w-40"
                  />
                  <Select
                    options={[
                      { value: 'all', label: 'All Status' },
                      { value: 'pending', label: 'Pending' },
                      { value: 'approved', label: 'Approved' },
                      { value: 'paid', label: 'Paid' },
                    ]}
                    className="w-32"
                  />
                </div>
              }
            />

            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Owner</TableHeader>
                  <TableHeader>Period</TableHeader>
                  <TableHeader>Gross</TableHeader>
                  <TableHeader>Expenses</TableHeader>
                  <TableHeader>Mgmt Fee</TableHeader>
                  <TableHeader>Reserve</TableHeader>
                  <TableHeader>Final Amount</TableHeader>
                  <TableHeader>Status</TableHeader>
                  <TableHeader></TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {distributions.map((dist) => (
                  <TableRow key={dist.id}>
                    <TableCell className="font-medium">{dist.owner_name}</TableCell>
                    <TableCell>{dist.period}</TableCell>
                    <TableCell className="text-green-600">
                      {formatCurrency(dist.properties.reduce((sum, p) => sum + p.gross_income, 0))}
                    </TableCell>
                    <TableCell className="text-red-600">
                      {formatCurrency(dist.properties.reduce((sum, p) => sum + p.expenses, 0))}
                    </TableCell>
                    <TableCell className="text-gray-500">
                      {formatCurrency(dist.management_fee_total)}
                    </TableCell>
                    <TableCell className="text-gray-500">
                      {dist.reserve_contribution ? formatCurrency(dist.reserve_contribution) : '-'}
                    </TableCell>
                    <TableCell className="font-bold text-blue-600">
                      {formatCurrency(dist.final_amount)}
                    </TableCell>
                    <TableCell>
                      <Badge variant={
                        dist.status === 'paid' ? 'success' :
                        dist.status === 'approved' ? 'info' :
                        dist.status === 'processing' ? 'warning' : 'gray'
                      }>
                        {dist.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => setSelectedDistribution(dist)}
                        >
                          View
                        </Button>
                        {dist.status === 'pending' && (
                          <Button variant="outline" size="sm">Approve</Button>
                        )}
                        {dist.status === 'approved' && (
                          <Button variant="outline" size="sm">Process</Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabPanel>

        {/* Owners Tab */}
        <TabPanel value="owners">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {owners.map((owner) => (
              <Card key={owner.id}>
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-semibold text-lg">{owner.name}</h3>
                    <p className="text-sm text-gray-500">{owner.email}</p>
                  </div>
                  <Button variant="outline" size="sm">Edit</Button>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-sm text-gray-500">YTD Distributions</p>
                    <p className="text-xl font-bold text-green-600">{formatCurrency(owner.ytd_distributions)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Pending Balance</p>
                    <p className="text-xl font-bold text-blue-600">{formatCurrency(owner.pending_balance)}</p>
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  <p className="text-sm font-medium text-gray-700">Properties</p>
                  {owner.properties.map((prop) => (
                    <div key={prop.property_id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                      <span>{prop.property_name}</span>
                      <Badge variant="info">{prop.ownership_percentage}%</Badge>
                    </div>
                  ))}
                </div>

                <div className="pt-4 border-t">
                  <p className="text-sm text-gray-500 mb-1">Payment Method</p>
                  <div className="flex items-center gap-2">
                    <Badge variant="gray">{owner.payment_method.toUpperCase()}</Badge>
                    {owner.bank_account && (
                      <span className="text-sm text-gray-600">
                        {owner.bank_account.bank_name} ****{owner.bank_account.last_four}
                      </span>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </TabPanel>

        {/* Schedule Tab */}
        <TabPanel value="schedule">
          <Card>
            <CardHeader 
              title="Distribution Schedules"
              action={<Button size="sm">+ Create Schedule</Button>}
            />
            
            {schedules.map((schedule) => (
              <div key={schedule.id} className="p-4 border rounded-lg">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h4 className="font-semibold">{schedule.name}</h4>
                    <p className="text-sm text-gray-500">
                      {schedule.frequency === 'monthly' ? 'Monthly' : 'Quarterly'} on the {schedule.day_of_month}th
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={schedule.status === 'active' ? 'success' : 'gray'}>
                      {schedule.status}
                    </Badge>
                    <Button variant="outline" size="sm">Edit</Button>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-gray-500">Owners</p>
                    <p className="font-medium">{schedule.owner_ids.length} owners</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Reserve %</p>
                    <p className="font-medium">{schedule.reserve_percentage}%</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Auto-Approve</p>
                    <p className="font-medium">{schedule.auto_approve ? 'Yes' : 'No'}</p>
                  </div>
                </div>
              </div>
            ))}
          </Card>
        </TabPanel>

        {/* Reports Tab */}
        <TabPanel value="reports">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { name: 'Owner Statement', icon: '📄', desc: 'Monthly owner statement' },
              { name: 'Distribution Summary', icon: '📊', desc: 'All distributions by period' },
              { name: 'Owner 1099', icon: '📋', desc: 'Year-end 1099 preparation' },
              { name: 'Cash Flow by Owner', icon: '💰', desc: 'Owner cash flow analysis' },
              { name: 'Payment History', icon: '💳', desc: 'Payment transaction history' },
              { name: 'Reserve Account', icon: '🏦', desc: 'Reserve fund balance' },
            ].map((report) => (
              <Card key={report.name} className="cursor-pointer hover:border-blue-300">
                <div className="flex items-start gap-3">
                  <span className="text-2xl">{report.icon}</span>
                  <div>
                    <h4 className="font-medium">{report.name}</h4>
                    <p className="text-sm text-gray-500">{report.desc}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </TabPanel>
      </Tabs>

      {/* Distribution Detail Modal */}
      <Modal 
        isOpen={!!selectedDistribution} 
        onClose={() => setSelectedDistribution(null)}
        title="Distribution Details"
        size="lg"
      >
        {selectedDistribution && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500">Owner</p>
                <p className="font-medium">{selectedDistribution.owner_name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Period</p>
                <p className="font-medium">{selectedDistribution.period}</p>
              </div>
            </div>

            <div>
              <h4 className="font-medium mb-3">Property Breakdown</h4>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableHeader>Property</TableHeader>
                    <TableHeader>Income</TableHeader>
                    <TableHeader>Expenses</TableHeader>
                    <TableHeader>Mgmt Fee</TableHeader>
                    <TableHeader>Net</TableHeader>
                    <TableHeader>Ownership</TableHeader>
                    <TableHeader>Share</TableHeader>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {selectedDistribution.properties.map((prop, i) => (
                    <TableRow key={i}>
                      <TableCell className="font-medium">{prop.property_name}</TableCell>
                      <TableCell className="text-green-600">{formatCurrency(prop.gross_income)}</TableCell>
                      <TableCell className="text-red-600">{formatCurrency(prop.expenses)}</TableCell>
                      <TableCell>{formatCurrency(prop.management_fee)}</TableCell>
                      <TableCell>{formatCurrency(prop.net_income)}</TableCell>
                      <TableCell>{prop.ownership_percentage}%</TableCell>
                      <TableCell className="font-bold">{formatCurrency(prop.owner_share)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <div className="bg-gray-50 rounded-lg p-4">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{formatCurrency(selectedDistribution.total_amount)}</span>
                </div>
                {selectedDistribution.reserve_contribution && (
                  <div className="flex justify-between text-gray-500">
                    <span>Reserve Contribution</span>
                    <span>-{formatCurrency(selectedDistribution.reserve_contribution)}</span>
                  </div>
                )}
                {selectedDistribution.adjustments && (
                  <div className="flex justify-between text-gray-500">
                    <span>Adjustments</span>
                    <span>{formatCurrency(selectedDistribution.adjustments)}</span>
                  </div>
                )}
                <div className="flex justify-between text-lg font-bold pt-2 border-t">
                  <span>Final Distribution</span>
                  <span className="text-blue-600">{formatCurrency(selectedDistribution.final_amount)}</span>
                </div>
              </div>
            </div>

            <ModalFooter>
              <Button variant="outline" onClick={() => setSelectedDistribution(null)}>Close</Button>
              <Button variant="outline">Download PDF</Button>
              {selectedDistribution.status === 'pending' && (
                <Button>Approve Distribution</Button>
              )}
            </ModalFooter>
          </div>
        )}
      </Modal>

      {/* Calculate Distribution Modal */}
      <Modal 
        isOpen={showDistributionModal} 
        onClose={() => setShowDistributionModal(false)}
        title="Calculate Distribution"
      >
        <div className="space-y-4">
          <Select
            label="Owner *"
            options={[
              { value: '', label: 'Select owner...' },
              ...owners.map(o => ({ value: o.id, label: o.name }))
            ]}
          />
          <Select
            label="Period *"
            options={[
              { value: '', label: 'Select period...' },
              { value: '2026-01', label: 'January 2026' },
              { value: '2025-12', label: 'December 2025' },
              { value: '2025-11', label: 'November 2025' },
            ]}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Reserve %" type="number" defaultValue="5" />
            <Input label="Adjustments" type="number" placeholder="$0.00" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
            <textarea className="w-full p-2 border rounded-lg" rows={2} />
          </div>
          <ModalFooter>
            <Button variant="outline" onClick={() => setShowDistributionModal(false)}>Cancel</Button>
            <Button>Calculate</Button>
          </ModalFooter>
        </div>
      </Modal>

      {/* Add Owner Modal */}
      <Modal 
        isOpen={showOwnerModal} 
        onClose={() => setShowOwnerModal(false)}
        title="Add Owner"
      >
        <div className="space-y-4">
          <Input label="Full Name *" />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Email *" type="email" />
            <Input label="Phone" type="tel" />
          </div>
          <Input label="Tax ID / SSN *" placeholder="XXX-XX-XXXX" />
          <Input label="Address *" />
          <Select
            label="Payment Method *"
            options={[
              { value: 'ach', label: 'ACH / Direct Deposit' },
              { value: 'check', label: 'Check' },
              { value: 'wire', label: 'Wire Transfer' },
            ]}
          />
          <div className="p-3 bg-gray-50 rounded-lg">
            <p className="text-sm font-medium mb-2">Bank Account (for ACH)</p>
            <div className="grid grid-cols-2 gap-4">
              <Input placeholder="Bank Name" />
              <Input placeholder="Routing Number" />
              <Input placeholder="Account Number" />
              <Select
                options={[
                  { value: 'checking', label: 'Checking' },
                  { value: 'savings', label: 'Savings' },
                ]}
              />
            </div>
          </div>
          <ModalFooter>
            <Button variant="outline" onClick={() => setShowOwnerModal(false)}>Cancel</Button>
            <Button>Add Owner</Button>
          </ModalFooter>
        </div>
      </Modal>
    </div>
  );
}

export default OwnerDistributionsPage;
