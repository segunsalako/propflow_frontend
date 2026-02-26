// Tenant Detail Page
// src/features/tenants/TenantDetailPage.tsx

import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { PageHeader, StatsCard } from '../../components/layout/Layout';
import { Card, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Modal, ModalFooter } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Table } from '../../components/ui/Table';
import { Tabs, TabList, Tab, TabPanel } from '../../components/ui/Tabs';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { tenantsApi, paymentsApi } from '../../api/endpoints';
import { formatCurrency, formatDate, formatPhone, getStatusColor, formatStatus, getInitials } from '../../lib/utils';
import type { Tenant, Payment, Charge } from '../../types';

export function TenantDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [ledger, setLedger] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showChargeModal, setShowChargeModal] = useState(false);

  useEffect(() => {
    if (id) loadTenant();
  }, [id]);

  const loadTenant = async () => {
    try {
      setLoading(true);
      const [tenantData, ledgerData] = await Promise.all([
        tenantsApi.getById(id!),
        tenantsApi.getLedger(id!),
      ]);
      setTenant(tenantData);
      setLedger(ledgerData);
    } catch (error) {
      console.error('Failed to load tenant:', error);
      // Demo data
      setTenant({
        id: id!,
        first_name: 'John',
        last_name: 'Smith',
        email: 'john.smith@email.com',
        phone: '3105551234',
        phone_secondary: '3105559876',
        date_of_birth: '1985-06-15',
        emergency_contact_name: 'Jane Smith',
        emergency_contact_phone: '3105554321',
        employer_name: 'Tech Corp Inc.',
        monthly_income: 8500,
        unit_number: '101',
        property_name: 'Sunset Apartments',
        property_id: '1',
        current_rent: 1850,
        lease_start: '2024-06-01',
        lease_end: '2025-05-31',
        balance: 1850,
        autopay_enabled: true,
        status: 'active',
        move_in_date: '2024-06-01',
        notes: 'Great tenant, always pays on time.',
      } as any);
      setLedger({
        tenant_id: id,
        balance: 1850,
        charges: [
          { id: '1', description: 'January 2026 Rent', amount: 1850, due_date: '2026-01-01', status: 'pending', charge_type: 'rent' },
          { id: '2', description: 'December 2025 Rent', amount: 1850, due_date: '2025-12-01', status: 'paid', charge_type: 'rent', amount_paid: 1850 },
          { id: '3', description: 'November 2025 Rent', amount: 1850, due_date: '2025-11-01', status: 'paid', charge_type: 'rent', amount_paid: 1850 },
        ],
        payments: [
          { id: '1', amount: 1850, payment_date: '2025-12-01', payment_method: 'ach', payment_type: 'rent', status: 'completed' },
          { id: '2', amount: 1850, payment_date: '2025-11-02', payment_method: 'ach', payment_type: 'rent', status: 'completed' },
          { id: '3', amount: 1850, payment_date: '2025-10-01', payment_method: 'credit_card', payment_type: 'rent', status: 'completed' },
        ],
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading || !tenant) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title={`${tenant.first_name} ${tenant.last_name}`}
        description={tenant.email || 'No email on file'}
        breadcrumbs={[
          { label: 'Tenants', href: '/tenants' },
          { label: `${tenant.first_name} ${tenant.last_name}` },
        ]}
        actions={
          <div className="flex items-center gap-3">
            <Button variant="outline" onClick={() => setShowEditModal(true)}>
              Edit Tenant
            </Button>
            <Button variant="outline" onClick={() => setShowChargeModal(true)}>
              Add Charge
            </Button>
            <Button onClick={() => setShowPaymentModal(true)}>
              Record Payment
            </Button>
          </div>
        }
      />

      {/* Tenant Header Card */}
      <Card className="mb-6">
        <div className="flex items-start gap-6">
          {/* Avatar */}
          <div className="w-20 h-20 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-2xl font-semibold">
            {getInitials(tenant.first_name, tenant.last_name)}
          </div>

          {/* Info */}
          <div className="flex-1 grid grid-cols-2 md:grid-cols-4 gap-6">
            <div>
              <p className="text-sm text-gray-500">Unit</p>
              <Link to={`/units/${tenant.current_unit_id}`} className="font-medium text-blue-600 hover:text-blue-700">
                Unit {tenant.unit_number}
              </Link>
              <p className="text-sm text-gray-500">{tenant.property_name}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Monthly Rent</p>
              <p className="font-medium">{formatCurrency(tenant.current_rent || 0)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Current Balance</p>
              <p className={`text-xl font-bold ${tenant.balance > 0 ? 'text-red-600' : 'text-green-600'}`}>
                {tenant.balance > 0 ? formatCurrency(tenant.balance) : '$0.00'}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Lease Status</p>
              <Badge variant={getStatusColor(tenant.status || 'active')}>
                {formatStatus(tenant.status || 'active')}
              </Badge>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-col gap-2">
            <Button variant="ghost" size="sm">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              Email
            </Button>
            <Button variant="ghost" size="sm">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
              Call
            </Button>
          </div>
        </div>
      </Card>

      {/* Tabs */}
      <Tabs value={activeTab} onChange={setActiveTab}>
        <TabList>
          <Tab value="overview">Overview</Tab>
          <Tab value="ledger">Ledger</Tab>
          <Tab value="payments">Payments</Tab>
          <Tab value="documents">Documents</Tab>
          <Tab value="history">History</Tab>
        </TabList>

        <TabPanel value="overview">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Contact Information */}
            <Card>
              <CardHeader title="Contact Information" />
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-500">Phone</p>
                  <p className="font-medium">{formatPhone(tenant.phone)}</p>
                </div>
                {tenant.phone_secondary && (
                  <div>
                    <p className="text-sm text-gray-500">Secondary Phone</p>
                    <p className="font-medium">{formatPhone(tenant.phone_secondary)}</p>
                  </div>
                )}
                <div>
                  <p className="text-sm text-gray-500">Email</p>
                  <p className="font-medium">{tenant.email || '-'}</p>
                </div>
                {tenant.date_of_birth && (
                  <div>
                    <p className="text-sm text-gray-500">Date of Birth</p>
                    <p className="font-medium">{formatDate(tenant.date_of_birth)}</p>
                  </div>
                )}
              </div>
            </Card>

            {/* Emergency Contact */}
            <Card>
              <CardHeader title="Emergency Contact" />
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-500">Name</p>
                  <p className="font-medium">{tenant.emergency_contact_name || '-'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Phone</p>
                  <p className="font-medium">{formatPhone(tenant.emergency_contact_phone) || '-'}</p>
                </div>
              </div>
            </Card>

            {/* Employment */}
            <Card>
              <CardHeader title="Employment" />
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-500">Employer</p>
                  <p className="font-medium">{tenant.employer_name || '-'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Monthly Income</p>
                  <p className="font-medium">{tenant.monthly_income ? formatCurrency(tenant.monthly_income) : '-'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Rent-to-Income Ratio</p>
                  <p className="font-medium">
                    {tenant.monthly_income && tenant.current_rent
                      ? `${((tenant.current_rent / tenant.monthly_income) * 100).toFixed(1)}%`
                      : '-'}
                  </p>
                </div>
              </div>
            </Card>

            {/* Lease Information */}
            <Card className="lg:col-span-2">
              <CardHeader 
                title="Lease Information" 
                action={<Link to={`/leases/${tenant.current_lease_id}`} className="text-sm text-blue-600 hover:text-blue-700">View Lease</Link>}
              />
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div>
                  <p className="text-sm text-gray-500">Move-in Date</p>
                  <p className="font-medium">{formatDate(tenant.move_in_date)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Lease Start</p>
                  <p className="font-medium">{formatDate(tenant.lease_start)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Lease End</p>
                  <p className="font-medium">{formatDate(tenant.lease_end)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Auto-Pay</p>
                  <Badge variant={tenant.autopay_enabled ? 'success' : 'gray'}>
                    {tenant.autopay_enabled ? 'Enabled' : 'Disabled'}
                  </Badge>
                </div>
              </div>
            </Card>

            {/* Notes */}
            <Card>
              <CardHeader title="Notes" action={<Button variant="ghost" size="sm">Edit</Button>} />
              <p className="text-gray-600">{tenant.notes || 'No notes'}</p>
            </Card>
          </div>
        </TabPanel>

        <TabPanel value="ledger">
          <Card padding="none">
            <div className="p-4 border-b flex items-center justify-between">
              <div>
                <span className="text-lg font-semibold">Current Balance: </span>
                <span className={`text-lg font-bold ${ledger?.balance > 0 ? 'text-red-600' : 'text-green-600'}`}>
                  {formatCurrency(ledger?.balance || 0)}
                </span>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setShowChargeModal(true)}>
                  Add Charge
                </Button>
                <Button size="sm" onClick={() => setShowPaymentModal(true)}>
                  Record Payment
                </Button>
              </div>
            </div>
            <Table
              columns={[
                { key: 'date', header: 'Date', render: (item: any) => formatDate(item.due_date || item.payment_date) },
                { key: 'description', header: 'Description', render: (item: any) => (
                  <div>
                    <p className="font-medium">{item.description || `${formatStatus(item.payment_type)} Payment`}</p>
                    {item.charge_type && <p className="text-xs text-gray-500">{formatStatus(item.charge_type)}</p>}
                  </div>
                )},
                { key: 'charges', header: 'Charges', className: 'text-right', render: (item: any) => (
                  item.amount && !item.payment_method ? (
                    <span className="text-red-600">{formatCurrency(item.amount)}</span>
                  ) : '-'
                )},
                { key: 'payments', header: 'Payments', className: 'text-right', render: (item: any) => (
                  item.payment_method ? (
                    <span className="text-green-600">-{formatCurrency(item.amount)}</span>
                  ) : '-'
                )},
                { key: 'status', header: 'Status', render: (item: any) => (
                  <Badge variant={getStatusColor(item.status)}>{formatStatus(item.status)}</Badge>
                )},
              ]}
              data={[...(ledger?.charges || []), ...(ledger?.payments || [])].sort((a, b) => 
                new Date(b.due_date || b.payment_date).getTime() - new Date(a.due_date || a.payment_date).getTime()
              )}
              keyExtractor={(item) => item.id}
              emptyMessage="No transactions"
            />
          </Card>
        </TabPanel>

        <TabPanel value="payments">
          <Card padding="none">
            <Table
              columns={[
                { key: 'date', header: 'Date', render: (p: Payment) => formatDate(p.payment_date) },
                { key: 'amount', header: 'Amount', render: (p: Payment) => (
                  <span className="font-medium text-green-600">{formatCurrency(p.amount)}</span>
                )},
                { key: 'method', header: 'Method', render: (p: Payment) => (
                  <Badge variant="gray">{p.payment_method?.toUpperCase()}</Badge>
                )},
                { key: 'type', header: 'Type', render: (p: Payment) => formatStatus(p.payment_type) },
                { key: 'status', header: 'Status', render: (p: Payment) => (
                  <Badge variant={getStatusColor(p.status)}>{formatStatus(p.status)}</Badge>
                )},
                { key: 'reference', header: 'Reference', render: (p: Payment) => (
                  <span className="font-mono text-sm text-gray-500">{p.reference_number || '-'}</span>
                )},
              ]}
              data={ledger?.payments || []}
              keyExtractor={(p) => p.id}
              emptyMessage="No payments recorded"
            />
          </Card>
        </TabPanel>

        <TabPanel value="documents">
          <Card>
            <CardHeader title="Documents" action={<Button size="sm">+ Upload</Button>} />
            <div className="text-center py-12 text-gray-500">
              <svg className="w-12 h-12 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <p>No documents uploaded</p>
            </div>
          </Card>
        </TabPanel>

        <TabPanel value="history">
          <Card>
            <CardHeader title="Activity History" />
            <div className="space-y-4">
              {[
                { action: 'Payment received', detail: '$1,850 via ACH', date: '2 days ago', type: 'payment' },
                { action: 'Rent charged', detail: 'January 2026 rent', date: '12 days ago', type: 'charge' },
                { action: 'Work order created', detail: 'Leaky faucet in bathroom', date: '1 month ago', type: 'maintenance' },
                { action: 'Lease signed', detail: '12-month fixed term', date: '7 months ago', type: 'lease' },
              ].map((activity, i) => (
                <div key={i} className="flex items-start gap-4 pb-4 border-b last:border-0">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    activity.type === 'payment' ? 'bg-green-100 text-green-600' :
                    activity.type === 'charge' ? 'bg-red-100 text-red-600' :
                    activity.type === 'maintenance' ? 'bg-yellow-100 text-yellow-600' :
                    'bg-blue-100 text-blue-600'
                  }`}>
                    {activity.type === 'payment' && <span className="text-lg">$</span>}
                    {activity.type === 'charge' && <span className="text-lg">$</span>}
                    {activity.type === 'maintenance' && <span className="text-lg">🔧</span>}
                    {activity.type === 'lease' && <span className="text-lg">📄</span>}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{activity.action}</p>
                    <p className="text-sm text-gray-500">{activity.detail}</p>
                  </div>
                  <span className="text-sm text-gray-400">{activity.date}</span>
                </div>
              ))}
            </div>
          </Card>
        </TabPanel>
      </Tabs>

      {/* Record Payment Modal */}
      <RecordPaymentModal
        tenantId={tenant.id}
        currentBalance={tenant.balance}
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        onSuccess={() => {
          setShowPaymentModal(false);
          loadTenant();
        }}
      />

      {/* Add Charge Modal */}
      <AddChargeModal
        tenantId={tenant.id}
        isOpen={showChargeModal}
        onClose={() => setShowChargeModal(false)}
        onSuccess={() => {
          setShowChargeModal(false);
          loadTenant();
        }}
      />
    </div>
  );
}

// Record Payment Modal
function RecordPaymentModal({ tenantId, currentBalance, isOpen, onClose, onSuccess }: {
  tenantId: string;
  currentBalance: number;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    amount: currentBalance.toString(),
    payment_method: 'ach',
    payment_type: 'rent',
    payment_date: new Date().toISOString().split('T')[0],
    reference_number: '',
    memo: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await paymentsApi.create({
        tenant_id: tenantId,
        amount: parseFloat(formData.amount),
        payment_method: formData.payment_method as any,
        payment_type: formData.payment_type as any,
        payment_date: formData.payment_date,
        reference_number: formData.reference_number || undefined,
        memo: formData.memo || undefined,
      });
      onSuccess();
    } catch (error) {
      console.error('Failed to record payment:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Record Payment">
      <form onSubmit={handleSubmit}>
        <div className="space-y-4">
          <Input
            label="Amount"
            type="number"
            step="0.01"
            value={formData.amount}
            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Payment Method</label>
              <select
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                value={formData.payment_method}
                onChange={(e) => setFormData({ ...formData, payment_method: e.target.value })}
              >
                <option value="ach">ACH</option>
                <option value="check">Check</option>
                <option value="credit_card">Credit Card</option>
                <option value="debit_card">Debit Card</option>
                <option value="cash">Cash</option>
                <option value="money_order">Money Order</option>
              </select>
            </div>
            <Input
              label="Date"
              type="date"
              value={formData.payment_date}
              onChange={(e) => setFormData({ ...formData, payment_date: e.target.value })}
              required
            />
          </div>
          <Input
            label="Reference Number"
            value={formData.reference_number}
            onChange={(e) => setFormData({ ...formData, reference_number: e.target.value })}
            placeholder="Check #, Transaction ID, etc."
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Memo</label>
            <textarea
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              rows={2}
              value={formData.memo}
              onChange={(e) => setFormData({ ...formData, memo: e.target.value })}
            />
          </div>
        </div>
        <ModalFooter>
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={loading}>Record Payment</Button>
        </ModalFooter>
      </form>
    </Modal>
  );
}

// Add Charge Modal
function AddChargeModal({ tenantId, isOpen, onClose, onSuccess }: {
  tenantId: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    charge_type: 'rent',
    amount: '',
    description: '',
    due_date: new Date().toISOString().split('T')[0],
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // API call would go here
      await new Promise(resolve => setTimeout(resolve, 500));
      onSuccess();
    } catch (error) {
      console.error('Failed to add charge:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add Charge">
      <form onSubmit={handleSubmit}>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Charge Type</label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              value={formData.charge_type}
              onChange={(e) => setFormData({ ...formData, charge_type: e.target.value })}
            >
              <option value="rent">Rent</option>
              <option value="late_fee">Late Fee</option>
              <option value="utility">Utility</option>
              <option value="pet_rent">Pet Rent</option>
              <option value="parking">Parking</option>
              <option value="fee">Other Fee</option>
            </select>
          </div>
          <Input
            label="Amount"
            type="number"
            step="0.01"
            value={formData.amount}
            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
            required
          />
          <Input
            label="Description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="e.g., January 2026 Rent"
            required
          />
          <Input
            label="Due Date"
            type="date"
            value={formData.due_date}
            onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
            required
          />
        </div>
        <ModalFooter>
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={loading}>Add Charge</Button>
        </ModalFooter>
      </form>
    </Modal>
  );
}

export default TenantDetailPage;
