// Security Deposit Tracking
// src/features/deposits/SecurityDepositsPage.tsx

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

interface SecurityDeposit {
  id: string;
  tenant_id: string;
  tenant_name: string;
  property_name: string;
  unit: string;
  deposit_amount: number;
  pet_deposit?: number;
  last_month_rent?: number;
  total_held: number;
  received_date: string;
  bank_account: string;
  interest_rate?: number;
  accrued_interest?: number;
  lease_end_date: string;
  status: 'held' | 'pending_return' | 'partial_return' | 'returned' | 'forfeited';
  deductions?: Array<{
    id: string;
    description: string;
    amount: number;
    category: string;
    photos?: string[];
  }>;
  return_amount?: number;
  return_date?: string;
  notes?: string;
}

interface DepositAccount {
  id: string;
  name: string;
  bank: string;
  account_number: string;
  balance: number;
  property_id?: string;
  property_name?: string;
  interest_bearing: boolean;
  interest_rate?: number;
}

export function SecurityDepositsPage() {
  const [activeTab, setActiveTab] = useState('deposits');
  const [deposits, setDeposits] = useState<SecurityDeposit[]>([]);
  const [accounts, setAccounts] = useState<DepositAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [showReturnModal, setShowReturnModal] = useState(false);
  const [selectedDeposit, setSelectedDeposit] = useState<SecurityDeposit | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setDeposits([
        {
          id: '1',
          tenant_id: '1',
          tenant_name: 'John Smith',
          property_name: 'Sunset Apartments',
          unit: '101',
          deposit_amount: 3100,
          pet_deposit: 500,
          total_held: 3600,
          received_date: '2024-09-01',
          bank_account: 'Security Deposit Trust',
          interest_rate: 0.5,
          accrued_interest: 24.30,
          lease_end_date: '2025-08-31',
          status: 'held',
        },
        {
          id: '2',
          tenant_id: '2',
          tenant_name: 'Sarah Johnson',
          property_name: 'Sunset Apartments',
          unit: '203',
          deposit_amount: 3400,
          total_held: 3400,
          received_date: '2023-06-15',
          bank_account: 'Security Deposit Trust',
          interest_rate: 0.5,
          accrued_interest: 51.00,
          lease_end_date: '2026-06-14',
          status: 'held',
        },
        {
          id: '3',
          tenant_id: '3',
          tenant_name: 'Mike Brown',
          property_name: 'Parkview Residences',
          unit: '105',
          deposit_amount: 2800,
          total_held: 2800,
          received_date: '2024-01-01',
          bank_account: 'Parkview Deposit Account',
          lease_end_date: '2026-01-31',
          status: 'pending_return',
          deductions: [
            { id: '1', description: 'Carpet cleaning', amount: 150, category: 'Cleaning' },
            { id: '2', description: 'Wall repair - holes', amount: 200, category: 'Repairs' },
            { id: '3', description: 'Broken blinds replacement', amount: 85, category: 'Replacement' },
          ],
          return_amount: 2365,
        },
        {
          id: '4',
          tenant_id: '4',
          tenant_name: 'Emily Chen',
          property_name: 'Downtown Lofts',
          unit: '401',
          deposit_amount: 4200,
          pet_deposit: 750,
          total_held: 4950,
          received_date: '2023-03-01',
          bank_account: 'Downtown Deposit Account',
          lease_end_date: '2025-12-31',
          status: 'returned',
          return_amount: 4950,
          return_date: '2026-01-05',
        },
      ]);

      setAccounts([
        {
          id: '1',
          name: 'Security Deposit Trust',
          bank: 'First Republic Bank',
          account_number: '****4521',
          balance: 156000,
          interest_bearing: true,
          interest_rate: 0.5,
        },
        {
          id: '2',
          name: 'Parkview Deposit Account',
          bank: 'Chase Bank',
          account_number: '****8832',
          balance: 42000,
          property_id: '2',
          property_name: 'Parkview Residences',
          interest_bearing: false,
        },
        {
          id: '3',
          name: 'Downtown Deposit Account',
          bank: 'Bank of America',
          account_number: '****2210',
          balance: 68500,
          property_id: '3',
          property_name: 'Downtown Lofts',
          interest_bearing: false,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: SecurityDeposit['status']) => {
    const config: Record<string, { variant: 'success' | 'warning' | 'info' | 'gray' | 'danger'; label: string }> = {
      held: { variant: 'success', label: 'Held' },
      pending_return: { variant: 'warning', label: 'Pending Return' },
      partial_return: { variant: 'info', label: 'Partial Return' },
      returned: { variant: 'gray', label: 'Returned' },
      forfeited: { variant: 'danger', label: 'Forfeited' },
    };
    return config[status];
  };

  const totalHeld = deposits.filter(d => d.status === 'held').reduce((sum, d) => sum + d.total_held, 0);
  const pendingReturns = deposits.filter(d => d.status === 'pending_return').length;
  const totalAccrued = deposits.reduce((sum, d) => sum + (d.accrued_interest || 0), 0);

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
        title="Security Deposits"
        description="Track and manage tenant security deposits"
        actions={
          <Button onClick={() => setShowDepositModal(true)}>
            + Record Deposit
          </Button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Card className="text-center">
          <p className="text-sm text-gray-500">Total Held</p>
          <p className="text-2xl font-bold text-green-600">{formatCurrency(totalHeld)}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Active Deposits</p>
          <p className="text-2xl font-bold">{deposits.filter(d => d.status === 'held').length}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Pending Returns</p>
          <p className="text-2xl font-bold text-yellow-600">{pendingReturns}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Accrued Interest</p>
          <p className="text-2xl font-bold">{formatCurrency(totalAccrued)}</p>
        </Card>
      </div>

      <Tabs value={activeTab} onChange={setActiveTab}>
        <TabList>
          <Tab value="deposits">All Deposits</Tab>
          <Tab value="pending">Pending Returns ({pendingReturns})</Tab>
          <Tab value="accounts">Escrow Accounts</Tab>
          <Tab value="reports">Reports</Tab>
        </TabList>

        {/* All Deposits Tab */}
        <TabPanel value="deposits">
          <Card>
            <CardHeader 
              title="Security Deposits"
              action={
                <div className="flex gap-2">
                  <Select
                    options={[
                      { value: 'all', label: 'All Status' },
                      { value: 'held', label: 'Held' },
                      { value: 'pending_return', label: 'Pending Return' },
                      { value: 'returned', label: 'Returned' },
                    ]}
                    className="w-36"
                  />
                  <Input placeholder="Search tenant..." className="w-48" />
                </div>
              }
            />
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Tenant</TableHeader>
                  <TableHeader>Property / Unit</TableHeader>
                  <TableHeader>Deposit</TableHeader>
                  <TableHeader>Pet Deposit</TableHeader>
                  <TableHeader>Total Held</TableHeader>
                  <TableHeader>Interest</TableHeader>
                  <TableHeader>Lease End</TableHeader>
                  <TableHeader>Status</TableHeader>
                  <TableHeader></TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {deposits.map((deposit) => {
                  const statusConfig = getStatusBadge(deposit.status);
                  const daysUntilEnd = Math.ceil((new Date(deposit.lease_end_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
                  
                  return (
                    <TableRow key={deposit.id}>
                      <TableCell className="font-medium">{deposit.tenant_name}</TableCell>
                      <TableCell>
                        <div>
                          <p>{deposit.property_name}</p>
                          <p className="text-sm text-gray-500">Unit {deposit.unit}</p>
                        </div>
                      </TableCell>
                      <TableCell>{formatCurrency(deposit.deposit_amount)}</TableCell>
                      <TableCell>{deposit.pet_deposit ? formatCurrency(deposit.pet_deposit) : '-'}</TableCell>
                      <TableCell className="font-medium">{formatCurrency(deposit.total_held)}</TableCell>
                      <TableCell>{deposit.accrued_interest ? formatCurrency(deposit.accrued_interest) : '-'}</TableCell>
                      <TableCell>
                        <div>
                          <p>{formatDate(deposit.lease_end_date)}</p>
                          {daysUntilEnd <= 60 && daysUntilEnd > 0 && (
                            <p className="text-xs text-yellow-600">{daysUntilEnd} days left</p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={statusConfig.variant}>{statusConfig.label}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {deposit.status === 'held' && (
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => {
                                setSelectedDeposit(deposit);
                                setShowReturnModal(true);
                              }}
                            >
                              Process Return
                            </Button>
                          )}
                          <Button variant="ghost" size="sm">View</Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </Card>
        </TabPanel>

        {/* Pending Returns Tab */}
        <TabPanel value="pending">
          <div className="space-y-4">
            {deposits.filter(d => d.status === 'pending_return').map((deposit) => (
              <Card key={deposit.id}>
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h4 className="font-semibold text-lg">{deposit.tenant_name}</h4>
                    <p className="text-gray-500">{deposit.property_name} - Unit {deposit.unit}</p>
                    <p className="text-sm text-gray-400">Move-out: {formatDate(deposit.lease_end_date)}</p>
                  </div>
                  <Badge variant="warning">Pending Return</Badge>
                </div>

                <div className="grid grid-cols-4 gap-4 mb-4 p-4 bg-gray-50 rounded-lg">
                  <div>
                    <p className="text-sm text-gray-500">Original Deposit</p>
                    <p className="font-medium">{formatCurrency(deposit.total_held)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Total Deductions</p>
                    <p className="font-medium text-red-600">
                      -{formatCurrency(deposit.deductions?.reduce((sum, d) => sum + d.amount, 0) || 0)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Accrued Interest</p>
                    <p className="font-medium text-green-600">
                      +{formatCurrency(deposit.accrued_interest || 0)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Return Amount</p>
                    <p className="text-xl font-bold text-blue-600">{formatCurrency(deposit.return_amount || 0)}</p>
                  </div>
                </div>

                {deposit.deductions && deposit.deductions.length > 0 && (
                  <div className="mb-4">
                    <h5 className="font-medium mb-2">Deductions</h5>
                    <div className="space-y-2">
                      {deposit.deductions.map((deduction) => (
                        <div key={deduction.id} className="flex items-center justify-between p-2 border rounded">
                          <div className="flex items-center gap-3">
                            <Badge variant="gray" size="sm">{deduction.category}</Badge>
                            <span>{deduction.description}</span>
                          </div>
                          <span className="font-medium text-red-600">-{formatCurrency(deduction.amount)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex gap-2">
                  <Button>Complete Return</Button>
                  <Button variant="outline">Edit Deductions</Button>
                  <Button variant="outline">Generate Statement</Button>
                </div>
              </Card>
            ))}
          </div>
        </TabPanel>

        {/* Escrow Accounts Tab */}
        <TabPanel value="accounts">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {accounts.map((account) => (
              <Card key={account.id}>
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h4 className="font-semibold">{account.name}</h4>
                    <p className="text-sm text-gray-500">{account.bank}</p>
                  </div>
                  {account.interest_bearing && (
                    <Badge variant="success" size="sm">{account.interest_rate}% APY</Badge>
                  )}
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Account:</span>
                    <span className="font-mono">{account.account_number}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Balance:</span>
                    <span className="font-bold text-lg">{formatCurrency(account.balance)}</span>
                  </div>
                  {account.property_name && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">Property:</span>
                      <span>{account.property_name}</span>
                    </div>
                  )}
                </div>
                <div className="flex gap-2 mt-4 pt-4 border-t">
                  <Button variant="outline" size="sm" className="flex-1">View Transactions</Button>
                  <Button variant="ghost" size="sm">Edit</Button>
                </div>
              </Card>
            ))}
            <Card className="border-dashed flex items-center justify-center min-h-[200px] cursor-pointer hover:border-blue-300">
              <div className="text-center text-gray-400">
                <p className="text-3xl mb-2">+</p>
                <p>Add Escrow Account</p>
              </div>
            </Card>
          </div>
        </TabPanel>

        {/* Reports Tab */}
        <TabPanel value="reports">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { name: 'Deposit Summary', icon: '📊', desc: 'Overview of all deposits by property' },
              { name: 'Interest Accrual Report', icon: '💰', desc: 'Interest earned on deposits' },
              { name: 'Upcoming Lease Expirations', icon: '📅', desc: 'Deposits due for return soon' },
              { name: 'Deduction Analysis', icon: '📋', desc: 'Common deductions and amounts' },
              { name: 'State Compliance', icon: '⚖️', desc: 'Verify deposit limit compliance' },
              { name: 'Escrow Reconciliation', icon: '🏦', desc: 'Match deposits to accounts' },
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

      {/* Record Deposit Modal */}
      <Modal 
        isOpen={showDepositModal} 
        onClose={() => setShowDepositModal(false)}
        title="Record Security Deposit"
      >
        <div className="space-y-4">
          <Select
            label="Tenant *"
            options={[
              { value: '', label: 'Select tenant...' },
              { value: '1', label: 'John Smith - Unit 101' },
              { value: '2', label: 'Sarah Johnson - Unit 203' },
            ]}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Security Deposit *" type="number" placeholder="$" />
            <Input label="Pet Deposit" type="number" placeholder="$" />
          </div>
          <Input label="Last Month Rent (if applicable)" type="number" placeholder="$" />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Date Received *" type="date" />
            <Select
              label="Escrow Account *"
              options={accounts.map(a => ({ value: a.id, label: a.name }))}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
            <textarea className="w-full p-2 border rounded-lg" rows={2} placeholder="Additional notes..." />
          </div>
          <ModalFooter>
            <Button variant="outline" onClick={() => setShowDepositModal(false)}>Cancel</Button>
            <Button>Record Deposit</Button>
          </ModalFooter>
        </div>
      </Modal>

      {/* Process Return Modal */}
      <Modal 
        isOpen={showReturnModal} 
        onClose={() => { setShowReturnModal(false); setSelectedDeposit(null); }}
        title="Process Deposit Return"
        size="lg"
      >
        {selectedDeposit && (
          <div className="space-y-4">
            <div className="p-4 bg-gray-50 rounded-lg">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Tenant</p>
                  <p className="font-medium">{selectedDeposit.tenant_name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Unit</p>
                  <p className="font-medium">{selectedDeposit.property_name} - {selectedDeposit.unit}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Total Held</p>
                  <p className="font-bold">{formatCurrency(selectedDeposit.total_held)}</p>
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium">Deductions</h4>
                <Button variant="outline" size="sm">+ Add Deduction</Button>
              </div>
              <div className="space-y-2">
                {['Cleaning', 'Repairs', 'Unpaid rent', 'Other'].map((cat) => (
                  <div key={cat} className="grid grid-cols-3 gap-2 items-end">
                    <Input label={cat} placeholder="Description" />
                    <Input type="number" placeholder="Amount $" />
                    <Button variant="outline" size="sm">Upload Photo</Button>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 bg-blue-50 rounded-lg">
              <div className="flex justify-between items-center">
                <span className="font-medium">Return Amount:</span>
                <span className="text-2xl font-bold text-blue-600">
                  {formatCurrency(selectedDeposit.total_held + (selectedDeposit.accrued_interest || 0))}
                </span>
              </div>
            </div>

            <Input label="Forwarding Address" placeholder="New address for check/deposit" />
            
            <Select
              label="Return Method"
              options={[
                { value: 'check', label: 'Mail Check' },
                { value: 'ach', label: 'ACH Transfer' },
                { value: 'pickup', label: 'In-Person Pickup' },
              ]}
            />

            <ModalFooter>
              <Button variant="outline" onClick={() => { setShowReturnModal(false); setSelectedDeposit(null); }}>Cancel</Button>
              <Button variant="outline">Save Draft</Button>
              <Button>Process Return</Button>
            </ModalFooter>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default SecurityDepositsPage;
