// Late Fee Management
// src/features/latefees/LateFeesPage.tsx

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

interface LateFee {
  id: string;
  tenant_id: string;
  tenant_name: string;
  property_name: string;
  unit: string;
  rent_due_date: string;
  rent_amount: number;
  days_late: number;
  fee_amount: number;
  fee_type: 'flat' | 'percentage' | 'daily';
  status: 'pending' | 'charged' | 'waived' | 'paid' | 'partial';
  charged_date?: string;
  waived_reason?: string;
  waived_by?: string;
  paid_amount?: number;
  notes?: string;
}

interface LateFeePolicy {
  id: string;
  property_id?: string;
  property_name?: string;
  grace_period: number;
  fee_type: 'flat' | 'percentage' | 'daily';
  flat_amount?: number;
  percentage?: number;
  daily_amount?: number;
  max_fee?: number;
  auto_charge: boolean;
  notification_days: number[];
  applies_to: 'all' | 'residential' | 'commercial';
}

export function LateFeesPage() {
  const [activeTab, setActiveTab] = useState('current');
  const [lateFees, setLateFees] = useState<LateFee[]>([]);
  const [policies, setPolicies] = useState<LateFeePolicy[]>([]);
  const [loading, setLoading] = useState(true);
  const [showWaiveModal, setShowWaiveModal] = useState(false);
  const [showPolicyModal, setShowPolicyModal] = useState(false);
  const [selectedFee, setSelectedFee] = useState<LateFee | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLateFees([
        {
          id: '1',
          tenant_id: '1',
          tenant_name: 'John Smith',
          property_name: 'Sunset Apartments',
          unit: '101',
          rent_due_date: '2026-01-01',
          rent_amount: 3100,
          days_late: 12,
          fee_amount: 155,
          fee_type: 'percentage',
          status: 'pending',
        },
        {
          id: '2',
          tenant_id: '5',
          tenant_name: 'Tom Wilson',
          property_name: 'Sunset Apartments',
          unit: '305',
          rent_due_date: '2026-01-01',
          rent_amount: 3200,
          days_late: 12,
          fee_amount: 160,
          fee_type: 'percentage',
          status: 'charged',
          charged_date: '2026-01-06',
        },
        {
          id: '3',
          tenant_id: '3',
          tenant_name: 'Mike Brown',
          property_name: 'Parkview Residences',
          unit: '105',
          rent_due_date: '2026-01-01',
          rent_amount: 2800,
          days_late: 12,
          fee_amount: 75,
          fee_type: 'flat',
          status: 'waived',
          waived_reason: 'First-time occurrence - good payment history',
          waived_by: 'Jane Admin',
        },
        {
          id: '4',
          tenant_id: '4',
          tenant_name: 'Emily Chen',
          property_name: 'Downtown Lofts',
          unit: '401',
          rent_due_date: '2025-12-01',
          rent_amount: 4200,
          days_late: 15,
          fee_amount: 210,
          fee_type: 'percentage',
          status: 'paid',
          charged_date: '2025-12-06',
          paid_amount: 210,
        },
      ]);

      setPolicies([
        {
          id: '1',
          property_name: 'Default Policy',
          grace_period: 5,
          fee_type: 'percentage',
          percentage: 5,
          max_fee: 500,
          auto_charge: true,
          notification_days: [1, 3, 5],
          applies_to: 'all',
        },
        {
          id: '2',
          property_id: '1',
          property_name: 'Sunset Apartments',
          grace_period: 5,
          fee_type: 'percentage',
          percentage: 5,
          max_fee: 300,
          auto_charge: true,
          notification_days: [1, 3, 5],
          applies_to: 'residential',
        },
        {
          id: '3',
          property_id: '2',
          property_name: 'Parkview Residences',
          grace_period: 3,
          fee_type: 'flat',
          flat_amount: 75,
          auto_charge: false,
          notification_days: [1, 3],
          applies_to: 'residential',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: LateFee['status']) => {
    const config: Record<string, { variant: 'success' | 'warning' | 'info' | 'gray' | 'danger'; label: string }> = {
      pending: { variant: 'warning', label: 'Pending' },
      charged: { variant: 'info', label: 'Charged' },
      waived: { variant: 'gray', label: 'Waived' },
      paid: { variant: 'success', label: 'Paid' },
      partial: { variant: 'warning', label: 'Partial' },
    };
    return config[status];
  };

  const pendingFees = lateFees.filter(f => f.status === 'pending');
  const totalPending = pendingFees.reduce((sum, f) => sum + f.fee_amount, 0);
  const totalCollected = lateFees.filter(f => f.status === 'paid').reduce((sum, f) => sum + (f.paid_amount || 0), 0);
  const totalWaived = lateFees.filter(f => f.status === 'waived').reduce((sum, f) => sum + f.fee_amount, 0);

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
        title="Late Fees"
        description="Manage late rent payments and fees"
        actions={
          <div className="flex gap-2">
            <Button variant="outline">📧 Send Reminders</Button>
            <Button onClick={() => setShowPolicyModal(true)}>
              ⚙️ Fee Policies
            </Button>
          </div>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <Card className="text-center">
          <p className="text-sm text-gray-500">Late Payments</p>
          <p className="text-2xl font-bold text-red-600">{pendingFees.length}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Pending Fees</p>
          <p className="text-2xl font-bold text-yellow-600">{formatCurrency(totalPending)}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Collected (YTD)</p>
          <p className="text-2xl font-bold text-green-600">{formatCurrency(totalCollected)}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Waived (YTD)</p>
          <p className="text-2xl font-bold text-gray-500">{formatCurrency(totalWaived)}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Avg Days Late</p>
          <p className="text-2xl font-bold">
            {Math.round(lateFees.reduce((sum, f) => sum + f.days_late, 0) / lateFees.length)}
          </p>
        </Card>
      </div>

      <Tabs value={activeTab} onChange={setActiveTab}>
        <TabList>
          <Tab value="current">Current Late ({pendingFees.length})</Tab>
          <Tab value="history">History</Tab>
          <Tab value="policies">Fee Policies</Tab>
        </TabList>

        {/* Current Late Tab */}
        <TabPanel value="current">
          <Card>
            <CardHeader 
              title="Currently Late Payments"
              action={
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">Charge All Pending</Button>
                  <Select
                    options={[
                      { value: 'all', label: 'All Properties' },
                      { value: '1', label: 'Sunset Apartments' },
                      { value: '2', label: 'Parkview Residences' },
                    ]}
                    className="w-40"
                  />
                </div>
              }
            />
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Tenant</TableHeader>
                  <TableHeader>Property / Unit</TableHeader>
                  <TableHeader>Rent Due</TableHeader>
                  <TableHeader>Rent Amount</TableHeader>
                  <TableHeader>Days Late</TableHeader>
                  <TableHeader>Fee Amount</TableHeader>
                  <TableHeader>Status</TableHeader>
                  <TableHeader></TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {lateFees.filter(f => f.status === 'pending' || f.status === 'charged').map((fee) => {
                  const statusConfig = getStatusBadge(fee.status);
                  return (
                    <TableRow key={fee.id} className={fee.days_late >= 30 ? 'bg-red-50' : fee.days_late >= 15 ? 'bg-yellow-50' : ''}>
                      <TableCell className="font-medium">{fee.tenant_name}</TableCell>
                      <TableCell>
                        <div>
                          <p>{fee.property_name}</p>
                          <p className="text-sm text-gray-500">Unit {fee.unit}</p>
                        </div>
                      </TableCell>
                      <TableCell>{formatDate(fee.rent_due_date)}</TableCell>
                      <TableCell>{formatCurrency(fee.rent_amount)}</TableCell>
                      <TableCell>
                        <span className={fee.days_late >= 30 ? 'text-red-600 font-bold' : fee.days_late >= 15 ? 'text-yellow-600 font-bold' : ''}>
                          {fee.days_late} days
                        </span>
                      </TableCell>
                      <TableCell className="font-medium">{formatCurrency(fee.fee_amount)}</TableCell>
                      <TableCell>
                        <Badge variant={statusConfig.variant}>{statusConfig.label}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {fee.status === 'pending' && (
                            <>
                              <Button variant="outline" size="sm">Charge</Button>
                              <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => {
                                  setSelectedFee(fee);
                                  setShowWaiveModal(true);
                                }}
                              >
                                Waive
                              </Button>
                            </>
                          )}
                          <Button variant="ghost" size="sm">Contact</Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </Card>
        </TabPanel>

        {/* History Tab */}
        <TabPanel value="history">
          <Card>
            <CardHeader 
              title="Late Fee History"
              action={
                <div className="flex gap-2">
                  <Input type="month" className="w-40" />
                  <Select
                    options={[
                      { value: 'all', label: 'All Status' },
                      { value: 'paid', label: 'Paid' },
                      { value: 'waived', label: 'Waived' },
                    ]}
                    className="w-32"
                  />
                  <Button variant="outline" size="sm">Export</Button>
                </div>
              }
            />
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Tenant</TableHeader>
                  <TableHeader>Property / Unit</TableHeader>
                  <TableHeader>Rent Due Date</TableHeader>
                  <TableHeader>Days Late</TableHeader>
                  <TableHeader>Fee Amount</TableHeader>
                  <TableHeader>Status</TableHeader>
                  <TableHeader>Notes</TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {lateFees.filter(f => f.status === 'paid' || f.status === 'waived').map((fee) => {
                  const statusConfig = getStatusBadge(fee.status);
                  return (
                    <TableRow key={fee.id}>
                      <TableCell className="font-medium">{fee.tenant_name}</TableCell>
                      <TableCell>
                        <div>
                          <p>{fee.property_name}</p>
                          <p className="text-sm text-gray-500">Unit {fee.unit}</p>
                        </div>
                      </TableCell>
                      <TableCell>{formatDate(fee.rent_due_date)}</TableCell>
                      <TableCell>{fee.days_late} days</TableCell>
                      <TableCell>
                        {fee.status === 'waived' ? (
                          <span className="text-gray-400 line-through">{formatCurrency(fee.fee_amount)}</span>
                        ) : (
                          formatCurrency(fee.fee_amount)
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant={statusConfig.variant}>{statusConfig.label}</Badge>
                      </TableCell>
                      <TableCell className="text-sm text-gray-500 max-w-xs truncate">
                        {fee.waived_reason || '-'}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </Card>
        </TabPanel>

        {/* Policies Tab */}
        <TabPanel value="policies">
          <div className="space-y-4">
            {policies.map((policy) => (
              <Card key={policy.id}>
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h4 className="font-semibold text-lg">
                      {policy.property_name || 'Default Policy'}
                      {!policy.property_id && <Badge variant="info" size="sm" className="ml-2">Default</Badge>}
                    </h4>
                    <p className="text-sm text-gray-500">
                      Applies to: {policy.applies_to === 'all' ? 'All units' : policy.applies_to}
                    </p>
                  </div>
                  <Button variant="outline" size="sm">Edit</Button>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-500">Grace Period</p>
                    <p className="font-medium">{policy.grace_period} days</p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-500">Fee Type</p>
                    <p className="font-medium capitalize">{policy.fee_type}</p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-500">Fee Amount</p>
                    <p className="font-medium">
                      {policy.fee_type === 'flat' && formatCurrency(policy.flat_amount || 0)}
                      {policy.fee_type === 'percentage' && `${policy.percentage}% of rent`}
                      {policy.fee_type === 'daily' && `${formatCurrency(policy.daily_amount || 0)}/day`}
                    </p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-500">Max Fee</p>
                    <p className="font-medium">{policy.max_fee ? formatCurrency(policy.max_fee) : 'No limit'}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 mt-4 pt-4 border-t text-sm">
                  <span className={`flex items-center gap-1 ${policy.auto_charge ? 'text-green-600' : 'text-gray-400'}`}>
                    {policy.auto_charge ? '✓' : '✗'} Auto-charge
                  </span>
                  <span className="text-gray-500">
                    Reminders: Day {policy.notification_days.join(', ')}
                  </span>
                </div>
              </Card>
            ))}

            <Card className="border-dashed">
              <Button variant="ghost" className="w-full py-8" onClick={() => setShowPolicyModal(true)}>
                + Create Property-Specific Policy
              </Button>
            </Card>
          </div>
        </TabPanel>
      </Tabs>

      {/* Waive Fee Modal */}
      <Modal 
        isOpen={showWaiveModal} 
        onClose={() => { setShowWaiveModal(false); setSelectedFee(null); }}
        title="Waive Late Fee"
      >
        {selectedFee && (
          <div className="space-y-4">
            <div className="p-4 bg-gray-50 rounded-lg">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Tenant</p>
                  <p className="font-medium">{selectedFee.tenant_name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Fee Amount</p>
                  <p className="font-medium">{formatCurrency(selectedFee.fee_amount)}</p>
                </div>
              </div>
            </div>

            <Select
              label="Reason for Waiving *"
              options={[
                { value: '', label: 'Select reason...' },
                { value: 'first_time', label: 'First-time occurrence' },
                { value: 'good_history', label: 'Good payment history' },
                { value: 'hardship', label: 'Financial hardship' },
                { value: 'bank_error', label: 'Bank/Processing error' },
                { value: 'other', label: 'Other' },
              ]}
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Additional Notes</label>
              <textarea className="w-full p-2 border rounded-lg" rows={3} placeholder="Document the reason..." />
            </div>

            <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-sm">
              <p className="text-yellow-800">
                ⚠️ Waived fees will be recorded in the tenant's history but will not be charged.
              </p>
            </div>

            <ModalFooter>
              <Button variant="outline" onClick={() => { setShowWaiveModal(false); setSelectedFee(null); }}>Cancel</Button>
              <Button>Waive Fee</Button>
            </ModalFooter>
          </div>
        )}
      </Modal>

      {/* Policy Modal */}
      <Modal 
        isOpen={showPolicyModal} 
        onClose={() => setShowPolicyModal(false)}
        title="Late Fee Policy"
      >
        <div className="space-y-4">
          <Select
            label="Apply To"
            options={[
              { value: '', label: 'All Properties (Default)' },
              { value: '1', label: 'Sunset Apartments' },
              { value: '2', label: 'Parkview Residences' },
            ]}
          />
          <Input label="Grace Period (days)" type="number" defaultValue="5" />
          <Select
            label="Fee Type"
            options={[
              { value: 'flat', label: 'Flat Amount' },
              { value: 'percentage', label: 'Percentage of Rent' },
              { value: 'daily', label: 'Daily Amount' },
            ]}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Amount/Percentage" type="number" defaultValue="5" />
            <Input label="Maximum Fee" type="number" placeholder="No limit" />
          </div>
          <div>
            <label className="flex items-center gap-2">
              <input type="checkbox" defaultChecked className="rounded" />
              <span className="text-sm">Auto-charge after grace period</span>
            </label>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Send Reminders</label>
            <div className="flex gap-2">
              {[1, 3, 5, 7].map((day) => (
                <label key={day} className="flex items-center gap-1 text-sm">
                  <input type="checkbox" defaultChecked={day <= 5} className="rounded" />
                  Day {day}
                </label>
              ))}
            </div>
          </div>
          <ModalFooter>
            <Button variant="outline" onClick={() => setShowPolicyModal(false)}>Cancel</Button>
            <Button>Save Policy</Button>
          </ModalFooter>
        </div>
      </Modal>
    </div>
  );
}

export default LateFeesPage;
