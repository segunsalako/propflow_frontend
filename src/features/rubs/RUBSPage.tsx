// Utility Management (RUBS - Ratio Utility Billing System)
// src/features/rubs/RUBSPage.tsx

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

interface UtilityBill {
  id: string;
  property_id: string;
  property_name: string;
  utility_type: 'water' | 'electric' | 'gas' | 'trash' | 'sewer' | 'internet';
  billing_period_start: string;
  billing_period_end: string;
  total_amount: number;
  usage_amount?: number;
  usage_unit?: string;
  status: 'pending' | 'allocated' | 'billed' | 'collected';
  due_date: string;
  vendor_name: string;
  account_number?: string;
}

interface UnitAllocation {
  unit_id: string;
  unit_number: string;
  tenant_name: string;
  occupants: number;
  sqft: number;
  allocation_percentage: number;
  allocated_amount: number;
  billed: boolean;
  paid: boolean;
}

interface RUBSConfig {
  property_id: string;
  property_name: string;
  utility_type: string;
  allocation_method: 'sqft' | 'occupants' | 'equal' | 'hybrid';
  admin_fee_type: 'flat' | 'percentage';
  admin_fee_amount: number;
  common_area_deduction: number;
  vacant_unit_handling: 'owner' | 'split' | 'exclude';
  billing_day: number;
}

export function RUBSPage() {
  const [activeTab, setActiveTab] = useState('bills');
  const [bills, setBills] = useState<UtilityBill[]>([]);
  const [allocations, setAllocations] = useState<UnitAllocation[]>([]);
  const [configs, setConfigs] = useState<RUBSConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [showBillModal, setShowBillModal] = useState(false);
  const [showAllocateModal, setShowAllocateModal] = useState(false);
  const [selectedBill, setSelectedBill] = useState<UtilityBill | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setBills([
        {
          id: '1',
          property_id: '1',
          property_name: 'Sunset Apartments',
          utility_type: 'water',
          billing_period_start: '2025-12-01',
          billing_period_end: '2025-12-31',
          total_amount: 2450.75,
          usage_amount: 48500,
          usage_unit: 'gallons',
          status: 'allocated',
          due_date: '2026-01-15',
          vendor_name: 'City Water Services',
          account_number: '****4521',
        },
        {
          id: '2',
          property_id: '1',
          property_name: 'Sunset Apartments',
          utility_type: 'trash',
          billing_period_start: '2025-12-01',
          billing_period_end: '2025-12-31',
          total_amount: 890.00,
          status: 'billed',
          due_date: '2026-01-10',
          vendor_name: 'Waste Management',
          account_number: '****7832',
        },
        {
          id: '3',
          property_id: '1',
          property_name: 'Sunset Apartments',
          utility_type: 'sewer',
          billing_period_start: '2025-12-01',
          billing_period_end: '2025-12-31',
          total_amount: 1230.50,
          status: 'allocated',
          due_date: '2026-01-15',
          vendor_name: 'City Sewer District',
          account_number: '****9012',
        },
        {
          id: '4',
          property_id: '2',
          property_name: 'Parkview Residences',
          utility_type: 'water',
          billing_period_start: '2025-12-01',
          billing_period_end: '2025-12-31',
          total_amount: 980.25,
          usage_amount: 21200,
          usage_unit: 'gallons',
          status: 'pending',
          due_date: '2026-01-20',
          vendor_name: 'City Water Services',
          account_number: '****6543',
        },
        {
          id: '5',
          property_id: '1',
          property_name: 'Sunset Apartments',
          utility_type: 'electric',
          billing_period_start: '2025-12-01',
          billing_period_end: '2025-12-31',
          total_amount: 3200.00,
          usage_amount: 24000,
          usage_unit: 'kWh',
          status: 'collected',
          due_date: '2025-12-28',
          vendor_name: 'Pacific Gas & Electric',
          account_number: '****2345',
        },
      ]);

      setAllocations([
        { unit_id: '1', unit_number: '101', tenant_name: 'John Smith', occupants: 2, sqft: 850, allocation_percentage: 8.5, allocated_amount: 208.31, billed: true, paid: true },
        { unit_id: '2', unit_number: '102', tenant_name: 'Jane Doe', occupants: 1, sqft: 750, allocation_percentage: 7.5, allocated_amount: 183.81, billed: true, paid: true },
        { unit_id: '3', unit_number: '203', tenant_name: 'Sarah Johnson', occupants: 3, sqft: 1100, allocation_percentage: 11.0, allocated_amount: 269.58, billed: true, paid: false },
        { unit_id: '4', unit_number: '305', tenant_name: 'Tom Wilson', occupants: 2, sqft: 900, allocation_percentage: 9.0, allocated_amount: 220.57, billed: true, paid: true },
        { unit_id: '5', unit_number: '401', tenant_name: 'Emily Chen', occupants: 1, sqft: 1200, allocation_percentage: 12.0, allocated_amount: 294.09, billed: false, paid: false },
      ]);

      setConfigs([
        {
          property_id: '1',
          property_name: 'Sunset Apartments',
          utility_type: 'water',
          allocation_method: 'occupants',
          admin_fee_type: 'percentage',
          admin_fee_amount: 10,
          common_area_deduction: 5,
          vacant_unit_handling: 'owner',
          billing_day: 5,
        },
        {
          property_id: '1',
          property_name: 'Sunset Apartments',
          utility_type: 'trash',
          allocation_method: 'equal',
          admin_fee_type: 'flat',
          admin_fee_amount: 5,
          common_area_deduction: 0,
          vacant_unit_handling: 'split',
          billing_day: 5,
        },
        {
          property_id: '2',
          property_name: 'Parkview Residences',
          utility_type: 'water',
          allocation_method: 'sqft',
          admin_fee_type: 'percentage',
          admin_fee_amount: 8,
          common_area_deduction: 3,
          vacant_unit_handling: 'owner',
          billing_day: 1,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getUtilityIcon = (type: UtilityBill['utility_type']) => {
    const icons: Record<string, string> = {
      water: '💧',
      electric: '⚡',
      gas: '🔥',
      trash: '🗑️',
      sewer: '🚰',
      internet: '📶',
    };
    return icons[type];
  };

  const getStatusBadge = (status: UtilityBill['status']) => {
    const config: Record<string, { variant: 'success' | 'warning' | 'info' | 'gray'; label: string }> = {
      pending: { variant: 'gray', label: 'Pending' },
      allocated: { variant: 'info', label: 'Allocated' },
      billed: { variant: 'warning', label: 'Billed' },
      collected: { variant: 'success', label: 'Collected' },
    };
    return config[status];
  };

  const totalBilled = bills.reduce((sum, b) => sum + b.total_amount, 0);
  const pendingBills = bills.filter(b => b.status === 'pending').length;
  const pendingAllocation = bills.filter(b => b.status === 'pending').reduce((sum, b) => sum + b.total_amount, 0);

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
        title="Utility Billing (RUBS)"
        description="Ratio Utility Billing System for cost recovery"
        actions={
          <Button onClick={() => setShowBillModal(true)}>
            + Add Utility Bill
          </Button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <Card className="text-center">
          <p className="text-sm text-gray-500">Total Billed (MTD)</p>
          <p className="text-2xl font-bold">{formatCurrency(totalBilled)}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Pending Allocation</p>
          <p className="text-2xl font-bold text-yellow-600">{formatCurrency(pendingAllocation)}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Collected (MTD)</p>
          <p className="text-2xl font-bold text-green-600">
            {formatCurrency(bills.filter(b => b.status === 'collected').reduce((sum, b) => sum + b.total_amount, 0))}
          </p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Pending Bills</p>
          <p className="text-2xl font-bold text-blue-600">{pendingBills}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Recovery Rate</p>
          <p className="text-2xl font-bold text-green-600">94.2%</p>
        </Card>
      </div>

      <Tabs value={activeTab} onChange={setActiveTab}>
        <TabList>
          <Tab value="bills">Utility Bills</Tab>
          <Tab value="allocations">Unit Allocations</Tab>
          <Tab value="configuration">Configuration</Tab>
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
                      { value: 'all', label: 'All Utilities' },
                      { value: 'water', label: '💧 Water' },
                      { value: 'electric', label: '⚡ Electric' },
                      { value: 'gas', label: '🔥 Gas' },
                      { value: 'trash', label: '🗑️ Trash' },
                    ]}
                    className="w-36"
                  />
                  <Select
                    options={[
                      { value: 'all', label: 'All Properties' },
                      { value: '1', label: 'Sunset Apartments' },
                      { value: '2', label: 'Parkview Residences' },
                    ]}
                    className="w-44"
                  />
                </div>
              }
            />
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Property</TableHeader>
                  <TableHeader>Utility</TableHeader>
                  <TableHeader>Period</TableHeader>
                  <TableHeader>Usage</TableHeader>
                  <TableHeader>Amount</TableHeader>
                  <TableHeader>Due Date</TableHeader>
                  <TableHeader>Status</TableHeader>
                  <TableHeader></TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {bills.map((bill) => {
                  const statusConfig = getStatusBadge(bill.status);
                  const isOverdue = new Date(bill.due_date) < new Date() && bill.status !== 'collected';
                  
                  return (
                    <TableRow key={bill.id} className={bill.status === 'pending' ? 'bg-yellow-50' : ''}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{bill.property_name}</p>
                          <p className="text-xs text-gray-500">{bill.vendor_name}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="flex items-center gap-2">
                          {getUtilityIcon(bill.utility_type)}
                          <span className="capitalize">{bill.utility_type}</span>
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <p>{formatDate(bill.billing_period_start)}</p>
                          <p className="text-gray-500">to {formatDate(bill.billing_period_end)}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        {bill.usage_amount ? (
                          <span>{bill.usage_amount.toLocaleString()} {bill.usage_unit}</span>
                        ) : '-'}
                      </TableCell>
                      <TableCell className="font-medium">{formatCurrency(bill.total_amount)}</TableCell>
                      <TableCell className={isOverdue ? 'text-red-600' : ''}>
                        {formatDate(bill.due_date)}
                        {isOverdue && <span className="text-xs block">Overdue</span>}
                      </TableCell>
                      <TableCell>
                        <Badge variant={statusConfig.variant}>{statusConfig.label}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {bill.status === 'pending' && (
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => {
                                setSelectedBill(bill);
                                setShowAllocateModal(true);
                              }}
                            >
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
                  );
                })}
              </TableBody>
            </Table>
          </Card>
        </TabPanel>

        {/* Allocations Tab */}
        <TabPanel value="allocations">
          <Card>
            <CardHeader 
              title="Unit Allocations - December 2025 Water Bill"
              action={
                <Select
                  options={[
                    { value: '1', label: 'Dec 2025 - Water' },
                    { value: '2', label: 'Dec 2025 - Trash' },
                    { value: '3', label: 'Dec 2025 - Sewer' },
                  ]}
                  className="w-48"
                />
              }
            />
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Unit</TableHeader>
                  <TableHeader>Tenant</TableHeader>
                  <TableHeader>Occupants</TableHeader>
                  <TableHeader>Sq Ft</TableHeader>
                  <TableHeader>Allocation %</TableHeader>
                  <TableHeader>Amount</TableHeader>
                  <TableHeader>Billed</TableHeader>
                  <TableHeader>Paid</TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {allocations.map((alloc) => (
                  <TableRow key={alloc.unit_id}>
                    <TableCell className="font-medium">{alloc.unit_number}</TableCell>
                    <TableCell>{alloc.tenant_name}</TableCell>
                    <TableCell>{alloc.occupants}</TableCell>
                    <TableCell>{alloc.sqft.toLocaleString()}</TableCell>
                    <TableCell>{alloc.allocation_percentage}%</TableCell>
                    <TableCell className="font-medium">{formatCurrency(alloc.allocated_amount)}</TableCell>
                    <TableCell>
                      {alloc.billed ? (
                        <Badge variant="success" size="sm">Yes</Badge>
                      ) : (
                        <Badge variant="gray" size="sm">No</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      {alloc.paid ? (
                        <Badge variant="success" size="sm">Paid</Badge>
                      ) : (
                        <Badge variant="warning" size="sm">Pending</Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
              <tfoot>
                <tr className="bg-gray-50 font-bold">
                  <td className="py-3 px-4" colSpan={4}>Total</td>
                  <td className="py-3 px-4">100%</td>
                  <td className="py-3 px-4">{formatCurrency(allocations.reduce((sum, a) => sum + a.allocated_amount, 0))}</td>
                  <td className="py-3 px-4" colSpan={2}></td>
                </tr>
              </tfoot>
            </Table>
          </Card>
        </TabPanel>

        {/* Configuration Tab */}
        <TabPanel value="configuration">
          <div className="space-y-4">
            {configs.map((config) => (
              <Card key={`${config.property_id}-${config.utility_type}`}>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{getUtilityIcon(config.utility_type as any)}</span>
                    <div>
                      <h4 className="font-semibold">{config.property_name}</h4>
                      <p className="text-sm text-gray-500 capitalize">{config.utility_type} Configuration</p>
                    </div>
                  </div>
                  <Button variant="outline" size="sm">Edit</Button>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-500">Allocation Method</p>
                    <p className="font-medium capitalize">{config.allocation_method}</p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-500">Admin Fee</p>
                    <p className="font-medium">
                      {config.admin_fee_type === 'flat' 
                        ? formatCurrency(config.admin_fee_amount)
                        : `${config.admin_fee_amount}%`}
                    </p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-500">Common Area Deduction</p>
                    <p className="font-medium">{config.common_area_deduction}%</p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-500">Vacant Unit Handling</p>
                    <p className="font-medium capitalize">{config.vacant_unit_handling}</p>
                  </div>
                </div>
              </Card>
            ))}

            <Card className="border-dashed">
              <Button variant="ghost" className="w-full py-8">
                + Add Utility Configuration
              </Button>
            </Card>
          </div>
        </TabPanel>

        {/* Reports Tab */}
        <TabPanel value="reports">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { name: 'RUBS Summary', icon: '📊', desc: 'Monthly billing summary by property' },
              { name: 'Cost Recovery', icon: '💰', desc: 'Owner vs tenant cost breakdown' },
              { name: 'Usage Trends', icon: '📈', desc: 'Utility usage over time' },
              { name: 'Variance Report', icon: '📉', desc: 'Month-over-month comparison' },
              { name: 'Delinquency Report', icon: '⚠️', desc: 'Unpaid utility charges' },
              { name: 'Allocation Audit', icon: '🔍', desc: 'Verify calculation accuracy' },
            ].map((report) => (
              <Card key={report.name} className="cursor-pointer hover:border-blue-300">
                <div className="flex items-start gap-3">
                  <span className="text-2xl">{report.icon}</span>
                  <div>
                    <h4 className="font-medium">{report.name}</h4>
                    <p className="text-sm text-gray-500">{report.desc}</p>
                  </div>
                </div>
                <Button variant="outline" size="sm" className="w-full mt-4">Generate</Button>
              </Card>
            ))}
          </div>
        </TabPanel>
      </Tabs>

      {/* Add Bill Modal */}
      <Modal 
        isOpen={showBillModal} 
        onClose={() => setShowBillModal(false)}
        title="Add Utility Bill"
        size="lg"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Property *"
              options={[
                { value: '', label: 'Select property...' },
                { value: '1', label: 'Sunset Apartments' },
                { value: '2', label: 'Parkview Residences' },
              ]}
            />
            <Select
              label="Utility Type *"
              options={[
                { value: 'water', label: '💧 Water' },
                { value: 'electric', label: '⚡ Electric' },
                { value: 'gas', label: '🔥 Gas' },
                { value: 'trash', label: '🗑️ Trash' },
                { value: 'sewer', label: '🚰 Sewer' },
              ]}
            />
          </div>
          <Input label="Vendor Name *" placeholder="e.g., City Water Services" />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Period Start *" type="date" />
            <Input label="Period End *" type="date" />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <Input label="Bill Amount *" type="number" placeholder="$" />
            <Input label="Usage Amount" type="number" placeholder="e.g., 48500" />
            <Input label="Usage Unit" placeholder="e.g., gallons, kWh" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Due Date *" type="date" />
            <Input label="Account Number" placeholder="Last 4 digits" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Upload Bill</label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
              <p className="text-gray-500">Drop file or click to upload</p>
            </div>
          </div>
          <ModalFooter>
            <Button variant="outline" onClick={() => setShowBillModal(false)}>Cancel</Button>
            <Button>Add Bill</Button>
          </ModalFooter>
        </div>
      </Modal>

      {/* Allocate Modal */}
      <Modal 
        isOpen={showAllocateModal} 
        onClose={() => { setShowAllocateModal(false); setSelectedBill(null); }}
        title="Allocate Utility Bill"
        size="lg"
      >
        {selectedBill && (
          <div className="space-y-4">
            <div className="p-4 bg-gray-50 rounded-lg">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Property</p>
                  <p className="font-medium">{selectedBill.property_name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Utility</p>
                  <p className="font-medium flex items-center gap-1">
                    {getUtilityIcon(selectedBill.utility_type)}
                    <span className="capitalize">{selectedBill.utility_type}</span>
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Total Amount</p>
                  <p className="font-medium text-lg">{formatCurrency(selectedBill.total_amount)}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Select
                label="Allocation Method"
                options={[
                  { value: 'occupants', label: 'By Occupants' },
                  { value: 'sqft', label: 'By Square Footage' },
                  { value: 'equal', label: 'Equal Split' },
                  { value: 'hybrid', label: 'Hybrid (50% Occupants, 50% SqFt)' },
                ]}
              />
              <Input label="Common Area Deduction (%)" type="number" defaultValue="5" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Select
                label="Admin Fee Type"
                options={[
                  { value: 'percentage', label: 'Percentage' },
                  { value: 'flat', label: 'Flat Amount' },
                ]}
              />
              <Input label="Admin Fee Amount" type="number" defaultValue="10" />
            </div>

            <div className="p-4 bg-blue-50 rounded-lg">
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <p className="text-gray-500">Bill Amount</p>
                  <p className="font-medium">{formatCurrency(selectedBill.total_amount)}</p>
                </div>
                <div>
                  <p className="text-gray-500">Common Area (5%)</p>
                  <p className="font-medium text-red-600">-{formatCurrency(selectedBill.total_amount * 0.05)}</p>
                </div>
                <div>
                  <p className="text-gray-500">Admin Fee (10%)</p>
                  <p className="font-medium text-green-600">+{formatCurrency(selectedBill.total_amount * 0.10)}</p>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-blue-200 flex justify-between">
                <span className="font-medium">Total to Allocate:</span>
                <span className="font-bold">{formatCurrency(selectedBill.total_amount * 1.05)}</span>
              </div>
            </div>

            <div className="max-h-48 overflow-y-auto border rounded-lg">
              <Table>
                <TableHead>
                  <TableRow>
                    <TableHeader>Unit</TableHeader>
                    <TableHeader>Tenant</TableHeader>
                    <TableHeader>Factor</TableHeader>
                    <TableHeader>%</TableHeader>
                    <TableHeader>Amount</TableHeader>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {allocations.slice(0, 5).map((alloc) => (
                    <TableRow key={alloc.unit_id}>
                      <TableCell>{alloc.unit_number}</TableCell>
                      <TableCell>{alloc.tenant_name}</TableCell>
                      <TableCell>{alloc.occupants} occ</TableCell>
                      <TableCell>{alloc.allocation_percentage}%</TableCell>
                      <TableCell>{formatCurrency(alloc.allocated_amount)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <ModalFooter>
              <Button variant="outline" onClick={() => { setShowAllocateModal(false); setSelectedBill(null); }}>Cancel</Button>
              <Button variant="outline">Preview Allocation</Button>
              <Button>Allocate & Bill</Button>
            </ModalFooter>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default RUBSPage;
