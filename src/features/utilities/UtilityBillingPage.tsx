// Utility Billing & RUBS (Ratio Utility Billing System)
// src/features/utilities/UtilityBillingPage.tsx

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

interface UtilityAccount {
  id: string;
  utility_type: 'electric' | 'gas' | 'water' | 'sewer' | 'trash' | 'internet';
  provider: string;
  account_number: string;
  property_id: string;
  property_name: string;
  billing_method: 'owner_paid' | 'tenant_paid' | 'rubs' | 'submetered';
  status: 'active' | 'inactive';
  last_bill_amount?: number;
  last_bill_date?: string;
}

interface UtilityBill {
  id: string;
  account_id: string;
  utility_type: string;
  provider: string;
  property_name: string;
  service_period_start: string;
  service_period_end: string;
  due_date: string;
  total_amount: number;
  usage?: number;
  usage_unit?: string;
  status: 'pending' | 'allocated' | 'billed' | 'paid';
  allocations?: Array<{
    unit_id: string;
    unit_number: string;
    tenant_name: string;
    amount: number;
    method: string;
  }>;
}

interface RUBSConfig {
  property_id: string;
  property_name: string;
  allocation_methods: {
    electric: 'sqft' | 'occupants' | 'equal' | 'none';
    gas: 'sqft' | 'occupants' | 'equal' | 'none';
    water: 'sqft' | 'occupants' | 'equal' | 'none';
    sewer: 'sqft' | 'occupants' | 'equal' | 'none';
    trash: 'sqft' | 'occupants' | 'equal' | 'none';
  };
  common_area_deduction: number;
  vacancy_handling: 'owner' | 'spread';
}

export function UtilityBillingPage() {
  const [activeTab, setActiveTab] = useState('bills');
  const [accounts, setAccounts] = useState<UtilityAccount[]>([]);
  const [bills, setBills] = useState<UtilityBill[]>([]);
  const [rubsConfigs, setRubsConfigs] = useState<RUBSConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [showBillModal, setShowBillModal] = useState(false);
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [selectedBill, setSelectedBill] = useState<UtilityBill | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setAccounts([
        { id: '1', utility_type: 'electric', provider: 'PG&E', account_number: '****4521', property_id: '1', property_name: 'Sunset Apartments', billing_method: 'rubs', status: 'active', last_bill_amount: 2450, last_bill_date: '2026-01-05' },
        { id: '2', utility_type: 'gas', provider: 'PG&E', account_number: '****8832', property_id: '1', property_name: 'Sunset Apartments', billing_method: 'rubs', status: 'active', last_bill_amount: 890, last_bill_date: '2026-01-05' },
        { id: '3', utility_type: 'water', provider: 'SF Water', account_number: '****2210', property_id: '1', property_name: 'Sunset Apartments', billing_method: 'rubs', status: 'active', last_bill_amount: 1250, last_bill_date: '2026-01-03' },
        { id: '4', utility_type: 'trash', provider: 'Recology', account_number: '****5567', property_id: '1', property_name: 'Sunset Apartments', billing_method: 'owner_paid', status: 'active', last_bill_amount: 450, last_bill_date: '2026-01-01' },
        { id: '5', utility_type: 'electric', provider: 'PG&E', account_number: '****9912', property_id: '2', property_name: 'Parkview Residences', billing_method: 'tenant_paid', status: 'active' },
      ]);

      setBills([
        {
          id: '1',
          account_id: '1',
          utility_type: 'electric',
          provider: 'PG&E',
          property_name: 'Sunset Apartments',
          service_period_start: '2025-12-01',
          service_period_end: '2025-12-31',
          due_date: '2026-01-20',
          total_amount: 2450,
          usage: 8500,
          usage_unit: 'kWh',
          status: 'allocated',
          allocations: [
            { unit_id: '1', unit_number: '101', tenant_name: 'John Smith', amount: 98, method: 'sqft' },
            { unit_id: '2', unit_number: '102', tenant_name: 'Sarah Johnson', amount: 105, method: 'sqft' },
            { unit_id: '3', unit_number: '103', tenant_name: 'Mike Brown', amount: 92, method: 'sqft' },
            // ... more units
          ],
        },
        {
          id: '2',
          account_id: '2',
          utility_type: 'gas',
          provider: 'PG&E',
          property_name: 'Sunset Apartments',
          service_period_start: '2025-12-01',
          service_period_end: '2025-12-31',
          due_date: '2026-01-20',
          total_amount: 890,
          usage: 450,
          usage_unit: 'therms',
          status: 'pending',
        },
        {
          id: '3',
          account_id: '3',
          utility_type: 'water',
          provider: 'SF Water',
          property_name: 'Sunset Apartments',
          service_period_start: '2025-12-01',
          service_period_end: '2025-12-31',
          due_date: '2026-01-18',
          total_amount: 1250,
          usage: 28500,
          usage_unit: 'gallons',
          status: 'billed',
        },
      ]);

      setRubsConfigs([
        {
          property_id: '1',
          property_name: 'Sunset Apartments',
          allocation_methods: {
            electric: 'sqft',
            gas: 'sqft',
            water: 'occupants',
            sewer: 'occupants',
            trash: 'none',
          },
          common_area_deduction: 10,
          vacancy_handling: 'spread',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getUtilityIcon = (type: string) => {
    const icons: Record<string, string> = {
      electric: '⚡',
      gas: '🔥',
      water: '💧',
      sewer: '🚰',
      trash: '🗑️',
      internet: '📶',
    };
    return icons[type] || '📊';
  };

  const totalPendingBills = bills.filter(b => b.status === 'pending').reduce((sum, b) => sum + b.total_amount, 0);
  const totalAllocated = bills.filter(b => b.status === 'allocated').reduce((sum, b) => sum + b.total_amount, 0);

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
        title="Utility Billing"
        description="Manage utilities and RUBS allocation"
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setShowAccountModal(true)}>
              + Add Account
            </Button>
            <Button onClick={() => setShowBillModal(true)}>
              + Enter Bill
            </Button>
          </div>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Card className="text-center">
          <p className="text-sm text-gray-500">Pending Bills</p>
          <p className="text-2xl font-bold text-yellow-600">{formatCurrency(totalPendingBills)}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Allocated</p>
          <p className="text-2xl font-bold text-blue-600">{formatCurrency(totalAllocated)}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Active Accounts</p>
          <p className="text-2xl font-bold">{accounts.filter(a => a.status === 'active').length}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">RUBS Properties</p>
          <p className="text-2xl font-bold">{rubsConfigs.length}</p>
        </Card>
      </div>

      <Tabs value={activeTab} onChange={setActiveTab}>
        <TabList>
          <Tab value="bills">Utility Bills</Tab>
          <Tab value="accounts">Accounts</Tab>
          <Tab value="rubs">RUBS Configuration</Tab>
          <Tab value="reports">Reports</Tab>
        </TabList>

        {/* Bills Tab */}
        <TabPanel value="bills">
          <Card>
            <CardHeader 
              title="Utility Bills"
              action={
                <div className="flex gap-2">
                  <Select
                    options={[
                      { value: 'all', label: 'All Types' },
                      { value: 'electric', label: '⚡ Electric' },
                      { value: 'gas', label: '🔥 Gas' },
                      { value: 'water', label: '💧 Water' },
                    ]}
                    className="w-32"
                  />
                  <Select
                    options={[
                      { value: 'all', label: 'All Status' },
                      { value: 'pending', label: 'Pending' },
                      { value: 'allocated', label: 'Allocated' },
                      { value: 'billed', label: 'Billed' },
                    ]}
                    className="w-32"
                  />
                </div>
              }
            />

            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Utility</TableHeader>
                  <TableHeader>Property</TableHeader>
                  <TableHeader>Service Period</TableHeader>
                  <TableHeader>Usage</TableHeader>
                  <TableHeader>Amount</TableHeader>
                  <TableHeader>Due Date</TableHeader>
                  <TableHeader>Status</TableHeader>
                  <TableHeader></TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {bills.map((bill) => (
                  <TableRow key={bill.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{getUtilityIcon(bill.utility_type)}</span>
                        <div>
                          <p className="font-medium capitalize">{bill.utility_type}</p>
                          <p className="text-sm text-gray-500">{bill.provider}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{bill.property_name}</TableCell>
                    <TableCell>
                      {formatDate(bill.service_period_start)} - {formatDate(bill.service_period_end)}
                    </TableCell>
                    <TableCell>
                      {bill.usage ? `${bill.usage.toLocaleString()} ${bill.usage_unit}` : '-'}
                    </TableCell>
                    <TableCell className="font-medium">{formatCurrency(bill.total_amount)}</TableCell>
                    <TableCell>{formatDate(bill.due_date)}</TableCell>
                    <TableCell>
                      <Badge variant={
                        bill.status === 'paid' ? 'success' :
                        bill.status === 'billed' ? 'info' :
                        bill.status === 'allocated' ? 'warning' : 'gray'
                      }>
                        {bill.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        {bill.status === 'pending' && (
                          <Button variant="outline" size="sm" onClick={() => setSelectedBill(bill)}>
                            Allocate
                          </Button>
                        )}
                        {bill.status === 'allocated' && (
                          <Button variant="outline" size="sm">Bill Tenants</Button>
                        )}
                        <Button variant="ghost" size="sm">View</Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabPanel>

        {/* Accounts Tab */}
        <TabPanel value="accounts">
          <Card>
            <CardHeader 
              title="Utility Accounts"
              action={<Button size="sm" onClick={() => setShowAccountModal(true)}>+ Add Account</Button>}
            />

            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Utility</TableHeader>
                  <TableHeader>Provider</TableHeader>
                  <TableHeader>Account #</TableHeader>
                  <TableHeader>Property</TableHeader>
                  <TableHeader>Billing Method</TableHeader>
                  <TableHeader>Last Bill</TableHeader>
                  <TableHeader>Status</TableHeader>
                  <TableHeader></TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {accounts.map((account) => (
                  <TableRow key={account.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{getUtilityIcon(account.utility_type)}</span>
                        <span className="capitalize">{account.utility_type}</span>
                      </div>
                    </TableCell>
                    <TableCell>{account.provider}</TableCell>
                    <TableCell className="font-mono">{account.account_number}</TableCell>
                    <TableCell>{account.property_name}</TableCell>
                    <TableCell>
                      <Badge variant={
                        account.billing_method === 'rubs' ? 'info' :
                        account.billing_method === 'submetered' ? 'success' :
                        account.billing_method === 'tenant_paid' ? 'warning' : 'gray'
                      }>
                        {account.billing_method.replace('_', ' ')}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {account.last_bill_amount ? (
                        <div>
                          <p className="font-medium">{formatCurrency(account.last_bill_amount)}</p>
                          <p className="text-xs text-gray-500">{account.last_bill_date && formatDate(account.last_bill_date)}</p>
                        </div>
                      ) : '-'}
                    </TableCell>
                    <TableCell>
                      <Badge variant={account.status === 'active' ? 'success' : 'gray'}>
                        {account.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm">Edit</Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabPanel>

        {/* RUBS Configuration Tab */}
        <TabPanel value="rubs">
          <div className="space-y-6">
            {rubsConfigs.map((config) => (
              <Card key={config.property_id}>
                <CardHeader 
                  title={config.property_name}
                  action={<Button variant="outline" size="sm">Edit Configuration</Button>}
                />
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium mb-3">Allocation Methods</h4>
                    <div className="space-y-2">
                      {Object.entries(config.allocation_methods).map(([utility, method]) => (
                        <div key={utility} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                          <div className="flex items-center gap-2">
                            <span>{getUtilityIcon(utility)}</span>
                            <span className="capitalize">{utility}</span>
                          </div>
                          <Badge variant={method === 'none' ? 'gray' : 'info'}>
                            {method === 'none' ? 'Owner Paid' : method}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium mb-3">Settings</h4>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                        <span>Common Area Deduction</span>
                        <span className="font-medium">{config.common_area_deduction}%</span>
                      </div>
                      <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                        <span>Vacancy Handling</span>
                        <span className="font-medium capitalize">{config.vacancy_handling}</span>
                      </div>
                    </div>

                    <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                      <p className="text-sm text-blue-700">
                        <strong>How RUBS Works:</strong> Utility costs are allocated to tenants based on 
                        the configured method (square footage, occupants, or equal split). 
                        Common area usage is deducted before allocation.
                      </p>
                    </div>
                  </div>
                </div>
              </Card>
            ))}

            <Card className="border-dashed border-2 text-center py-8">
              <p className="text-gray-500 mb-4">Add RUBS configuration for another property</p>
              <Button variant="outline">+ Configure Property</Button>
            </Card>
          </div>
        </TabPanel>

        {/* Reports Tab */}
        <TabPanel value="reports">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { name: 'Utility Cost Summary', icon: '📊', desc: 'Monthly utility costs by property' },
              { name: 'RUBS Allocation Report', icon: '📋', desc: 'Detailed allocation breakdown' },
              { name: 'Tenant Utility Charges', icon: '💰', desc: 'Charges by tenant' },
              { name: 'Usage Trends', icon: '📈', desc: 'Utility usage over time' },
              { name: 'Year-over-Year Comparison', icon: '📉', desc: 'Compare to previous years' },
              { name: 'Utility Variance', icon: '⚡', desc: 'Budget vs actual utility costs' },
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

      {/* Enter Bill Modal */}
      <Modal 
        isOpen={showBillModal} 
        onClose={() => setShowBillModal(false)}
        title="Enter Utility Bill"
      >
        <div className="space-y-4">
          <Select
            label="Utility Account *"
            options={[
              { value: '', label: 'Select account...' },
              ...accounts.map(a => ({ 
                value: a.id, 
                label: `${getUtilityIcon(a.utility_type)} ${a.property_name} - ${a.provider}` 
              }))
            ]}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Service Start *" type="date" />
            <Input label="Service End *" type="date" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Bill Amount *" type="number" placeholder="$" />
            <Input label="Due Date *" type="date" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Usage (Optional)" type="number" />
            <Select
              label="Usage Unit"
              options={[
                { value: 'kwh', label: 'kWh' },
                { value: 'therms', label: 'Therms' },
                { value: 'gallons', label: 'Gallons' },
                { value: 'ccf', label: 'CCF' },
              ]}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Upload Bill (Optional)</label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
              <p className="text-sm text-gray-500">Drop file or click to upload</p>
            </div>
          </div>
          <ModalFooter>
            <Button variant="outline" onClick={() => setShowBillModal(false)}>Cancel</Button>
            <Button>Save Bill</Button>
          </ModalFooter>
        </div>
      </Modal>

      {/* Allocation Modal */}
      <Modal 
        isOpen={!!selectedBill} 
        onClose={() => setSelectedBill(null)}
        title="Allocate Utility Charges"
        size="lg"
      >
        {selectedBill && (
          <AllocationForm bill={selectedBill} onClose={() => setSelectedBill(null)} />
        )}
      </Modal>

      {/* Add Account Modal */}
      <Modal 
        isOpen={showAccountModal} 
        onClose={() => setShowAccountModal(false)}
        title="Add Utility Account"
      >
        <div className="space-y-4">
          <Select
            label="Utility Type *"
            options={[
              { value: '', label: 'Select type...' },
              { value: 'electric', label: '⚡ Electric' },
              { value: 'gas', label: '🔥 Gas' },
              { value: 'water', label: '💧 Water' },
              { value: 'sewer', label: '🚰 Sewer' },
              { value: 'trash', label: '🗑️ Trash' },
              { value: 'internet', label: '📶 Internet' },
            ]}
          />
          <Input label="Provider Name *" placeholder="e.g., PG&E" />
          <Input label="Account Number *" placeholder="Account number" />
          <Select
            label="Property *"
            options={[
              { value: '', label: 'Select property...' },
              { value: '1', label: 'Sunset Apartments' },
              { value: '2', label: 'Parkview Residences' },
            ]}
          />
          <Select
            label="Billing Method *"
            options={[
              { value: 'owner_paid', label: 'Owner Paid' },
              { value: 'tenant_paid', label: 'Tenant Paid (Direct)' },
              { value: 'rubs', label: 'RUBS (Allocated)' },
              { value: 'submetered', label: 'Submetered' },
            ]}
          />
          <ModalFooter>
            <Button variant="outline" onClick={() => setShowAccountModal(false)}>Cancel</Button>
            <Button>Add Account</Button>
          </ModalFooter>
        </div>
      </Modal>
    </div>
  );
}

function AllocationForm({ bill, onClose }: { bill: UtilityBill; onClose: () => void }) {
  const mockUnits = [
    { id: '1', number: '101', sqft: 800, occupants: 2, tenant: 'John Smith' },
    { id: '2', number: '102', sqft: 850, occupants: 1, tenant: 'Sarah Johnson' },
    { id: '3', number: '103', sqft: 750, occupants: 2, tenant: 'Mike Brown' },
    { id: '4', number: '104', sqft: 900, occupants: 3, tenant: 'Emily Chen' },
    { id: '5', number: '105', sqft: 800, occupants: 2, tenant: 'Tom Wilson' },
  ];

  const totalSqft = mockUnits.reduce((sum, u) => sum + u.sqft, 0);
  const commonAreaDeduction = bill.total_amount * 0.1;
  const allocatableAmount = bill.total_amount - commonAreaDeduction;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-4 p-4 bg-gray-50 rounded-lg">
        <div>
          <p className="text-sm text-gray-500">Total Bill</p>
          <p className="text-xl font-bold">{formatCurrency(bill.total_amount)}</p>
        </div>
        <div>
          <p className="text-sm text-gray-500">Common Area (10%)</p>
          <p className="text-xl font-bold text-gray-500">-{formatCurrency(commonAreaDeduction)}</p>
        </div>
        <div>
          <p className="text-sm text-gray-500">To Allocate</p>
          <p className="text-xl font-bold text-blue-600">{formatCurrency(allocatableAmount)}</p>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Allocation Method</label>
        <div className="flex gap-4">
          <label className="flex items-center gap-2">
            <input type="radio" name="method" defaultChecked />
            <span>By Square Footage</span>
          </label>
          <label className="flex items-center gap-2">
            <input type="radio" name="method" />
            <span>By Occupants</span>
          </label>
          <label className="flex items-center gap-2">
            <input type="radio" name="method" />
            <span>Equal Split</span>
          </label>
        </div>
      </div>

      <Table>
        <TableHead>
          <TableRow>
            <TableHeader>Unit</TableHeader>
            <TableHeader>Tenant</TableHeader>
            <TableHeader>Sq Ft</TableHeader>
            <TableHeader>% Share</TableHeader>
            <TableHeader>Amount</TableHeader>
          </TableRow>
        </TableHead>
        <TableBody>
          {mockUnits.map((unit) => {
            const share = (unit.sqft / totalSqft) * 100;
            const amount = (unit.sqft / totalSqft) * allocatableAmount;
            return (
              <TableRow key={unit.id}>
                <TableCell className="font-medium">{unit.number}</TableCell>
                <TableCell>{unit.tenant}</TableCell>
                <TableCell>{unit.sqft}</TableCell>
                <TableCell>{share.toFixed(1)}%</TableCell>
                <TableCell className="font-medium">{formatCurrency(amount)}</TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>

      <ModalFooter>
        <Button variant="outline" onClick={onClose}>Cancel</Button>
        <Button>Confirm Allocation</Button>
      </ModalFooter>
    </div>
  );
}

export default UtilityBillingPage;
