// Payments Page
// src/features/payments/PaymentsPage.tsx

import { useState, useEffect } from 'react';
import { PageHeader, StatsCard } from '../../components/layout/Layout';
import { Card, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { Select } from '../../components/ui/Select';
import { Table, Pagination } from '../../components/ui/Table';
import { Modal, ModalFooter } from '../../components/ui/Modal';
import { paymentsApi } from '../../api/endpoints';
import { formatCurrency, formatDate, getStatusColor, formatStatus } from '../../lib/utils';
import type { Payment } from '../../types';

export function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [methodFilter, setMethodFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [showRecordModal, setShowRecordModal] = useState(false);

  useEffect(() => {
    loadPayments();
    loadStats();
  }, [page, statusFilter, methodFilter]);

  const loadPayments = async () => {
    try {
      setLoading(true);
      const params: any = { page, limit: 10 };
      if (statusFilter) params.status = statusFilter;
      if (methodFilter) params.payment_method = methodFilter;
      
      const response = await paymentsApi.getAll(params);
      setPayments(response.data);
      setTotalPages(response.meta.totalPages);
      setTotal(response.meta.total);
    } catch (error) {
      console.error('Failed to load payments:', error);
      // Demo data
      setPayments([
        { id: '1', tenant_name: 'John Smith', unit_number: '101', property_name: 'Sunset Apartments', amount: 1850, payment_date: new Date().toISOString(), payment_method: 'ach', status: 'completed', reference_number: 'PMT-12345678' },
        { id: '2', tenant_name: 'Sarah Johnson', unit_number: '205', property_name: 'Oak Valley', amount: 2100, payment_date: new Date(Date.now() - 86400000).toISOString(), payment_method: 'credit_card', status: 'completed', reference_number: 'PMT-12345679' },
        { id: '3', tenant_name: 'Mike Davis', unit_number: '312', property_name: 'Sunset Apartments', amount: 1750, payment_date: new Date(Date.now() - 172800000).toISOString(), payment_method: 'check', status: 'completed', reference_number: 'PMT-12345680' },
        { id: '4', tenant_name: 'Lisa Park', unit_number: '408', property_name: 'Downtown Lofts', amount: 2450, payment_date: new Date(Date.now() - 259200000).toISOString(), payment_method: 'ach', status: 'pending', reference_number: 'PMT-12345681' },
      ] as any);
      setTotalPages(1);
      setTotal(4);
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const data = await paymentsApi.getStats();
      setStats(data);
    } catch (error) {
      setStats({
        collected: 485000,
        charged: 520000,
        outstanding: 35000,
        outstanding_count: 18,
        collection_rate: 93.3,
      });
    }
  };

  const columns = [
    {
      key: 'tenant',
      header: 'Tenant',
      render: (payment: any) => (
        <div>
          <p className="font-medium text-gray-900">{payment.tenant_name}</p>
          <p className="text-xs text-gray-500">Unit {payment.unit_number} • {payment.property_name}</p>
        </div>
      ),
    },
    {
      key: 'amount',
      header: 'Amount',
      render: (payment: Payment) => (
        <span className="font-medium text-gray-900">{formatCurrency(payment.amount)}</span>
      ),
    },
    {
      key: 'date',
      header: 'Date',
      render: (payment: Payment) => formatDate(payment.payment_date),
    },
    {
      key: 'method',
      header: 'Method',
      render: (payment: Payment) => (
        <Badge variant="gray">{formatStatus(payment.payment_method)}</Badge>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (payment: Payment) => (
        <Badge variant={getStatusColor(payment.status)}>
          {formatStatus(payment.status)}
        </Badge>
      ),
    },
    {
      key: 'reference',
      header: 'Reference',
      render: (payment: any) => (
        <span className="text-sm text-gray-500 font-mono">{payment.reference_number}</span>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Payments"
        description="Track rent payments and manage collections"
        actions={
          <div className="flex gap-3">
            <Button variant="outline">Export</Button>
            <Button onClick={() => setShowRecordModal(true)}>
              + Record Payment
            </Button>
          </div>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <StatsCard
          title="Collected (MTD)"
          value={formatCurrency(stats?.collected || 0)}
          color="green"
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
        <StatsCard
          title="Collection Rate"
          value={`${stats?.collection_rate || 0}%`}
          color="blue"
        />
        <StatsCard
          title="Outstanding"
          value={formatCurrency(stats?.outstanding || 0)}
          color="red"
        />
        <StatsCard
          title="Delinquent Accounts"
          value={stats?.outstanding_count || 0}
          color="yellow"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Payments Table */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader title="Recent Payments" />
            
            {/* Filters */}
            <div className="flex flex-wrap items-center gap-4 mb-4">
              <Select
                options={[
                  { value: '', label: 'All Statuses' },
                  { value: 'completed', label: 'Completed' },
                  { value: 'pending', label: 'Pending' },
                  { value: 'failed', label: 'Failed' },
                ]}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-36"
              />
              <Select
                options={[
                  { value: '', label: 'All Methods' },
                  { value: 'ach', label: 'ACH' },
                  { value: 'credit_card', label: 'Credit Card' },
                  { value: 'check', label: 'Check' },
                  { value: 'cash', label: 'Cash' },
                ]}
                value={methodFilter}
                onChange={(e) => setMethodFilter(e.target.value)}
                className="w-36"
              />
            </div>

            <Table
              columns={columns}
              data={payments}
              keyExtractor={(p) => p.id}
              loading={loading}
              emptyMessage="No payments found"
            />

            {total > 10 && (
              <Pagination
                page={page}
                totalPages={totalPages}
                total={total}
                limit={10}
                onPageChange={setPage}
              />
            )}
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Outstanding Balances */}
          <Card>
            <CardHeader
              title="Outstanding Balances"
              action={<Button variant="ghost" size="sm">View All</Button>}
            />
            <div className="space-y-3">
              {[
                { name: 'Sarah Johnson', unit: '205', property: 'Oak Valley', balance: 2100 },
                { name: 'Robert Kim', unit: '118', property: 'Sunset Apartments', balance: 1850 },
                { name: 'Maria Garcia', unit: '401', property: 'Downtown Lofts', balance: 4900 },
              ].map((tenant, i) => (
                <div key={i} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{tenant.name}</p>
                    <p className="text-xs text-gray-500">Unit {tenant.unit} • {tenant.property}</p>
                  </div>
                  <span className="text-sm font-medium text-red-600">{formatCurrency(tenant.balance)}</span>
                </div>
              ))}
            </div>
          </Card>

          {/* Payment Methods Breakdown */}
          <Card>
            <CardHeader title="Payment Methods (MTD)" />
            <div className="space-y-3">
              {[
                { method: 'ACH', amount: 312000, percent: 64 },
                { method: 'Credit Card', amount: 125000, percent: 26 },
                { method: 'Check', amount: 38000, percent: 8 },
                { method: 'Cash', amount: 10000, percent: 2 },
              ].map((method, i) => (
                <div key={i}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">{method.method}</span>
                    <span className="font-medium">{formatCurrency(method.amount)}</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-500 rounded-full"
                      style={{ width: `${method.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* Record Payment Modal */}
      <RecordPaymentModal
        isOpen={showRecordModal}
        onClose={() => setShowRecordModal(false)}
        onSuccess={() => {
          setShowRecordModal(false);
          loadPayments();
          loadStats();
        }}
      />
    </div>
  );
}

function RecordPaymentModal({ isOpen, onClose, onSuccess }: { isOpen: boolean; onClose: () => void; onSuccess: () => void }) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    tenant_id: '',
    amount: '',
    payment_method: 'check',
    payment_date: new Date().toISOString().split('T')[0],
    memo: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await paymentsApi.create({
        ...formData,
        amount: parseFloat(formData.amount),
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
            placeholder="0.00"
            required
          />
          <Select
            label="Payment Method"
            options={[
              { value: 'check', label: 'Check' },
              { value: 'cash', label: 'Cash' },
              { value: 'money_order', label: 'Money Order' },
              { value: 'ach', label: 'ACH Transfer' },
              { value: 'credit_card', label: 'Credit Card' },
            ]}
            value={formData.payment_method}
            onChange={(e) => setFormData({ ...formData, payment_method: e.target.value })}
          />
          <Input
            label="Payment Date"
            type="date"
            value={formData.payment_date}
            onChange={(e) => setFormData({ ...formData, payment_date: e.target.value })}
            required
          />
          <Input
            label="Memo"
            value={formData.memo}
            onChange={(e) => setFormData({ ...formData, memo: e.target.value })}
            placeholder="Optional note"
          />
        </div>
        <ModalFooter>
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={loading}>Record Payment</Button>
        </ModalFooter>
      </form>
    </Modal>
  );
}

export default PaymentsPage;
