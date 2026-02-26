// Lease Detail Page
// src/features/leases/LeaseDetailPage.tsx

import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { PageHeader, StatsCard } from '../../components/layout/Layout';
import { Card, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Modal, ModalFooter } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { leasesApi } from '../../api/endpoints';
import { formatCurrency, formatDate, getStatusColor, formatStatus, cn } from '../../lib/utils';
import type { Lease } from '../../types';

export function LeaseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [lease, setLease] = useState<Lease | null>(null);
  const [loading, setLoading] = useState(true);
  const [showRenewModal, setShowRenewModal] = useState(false);
  const [showTerminateModal, setShowTerminateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  useEffect(() => {
    if (id) loadLease();
  }, [id]);

  const loadLease = async () => {
    try {
      setLoading(true);
      const data = await leasesApi.getById(id!);
      setLease(data);
    } catch (error) {
      console.error('Failed to load lease:', error);
      // Demo data
      setLease({
        id: id!,
        lease_number: 'L-2024-0042',
        unit_id: '1',
        property_id: '1',
        tenant_id: '1',
        unit_number: '101',
        property_name: 'Sunset Apartments',
        tenant_name: 'John Smith',
        tenant_email: 'john.smith@email.com',
        tenant_first_name: 'John',
        tenant_last_name: 'Smith',
        lease_type: 'fixed',
        start_date: '2024-06-01',
        end_date: '2025-05-31',
        move_in_date: '2024-06-01',
        rent_amount: 1850,
        rent_due_day: 1,
        late_fee_amount: 50,
        late_fee_grace_days: 5,
        security_deposit: 1850,
        pet_deposit: 500,
        pet_rent: 50,
        status: 'active',
        signed_at: '2024-05-28',
        document_url: null,
        notes: 'Standard 12-month lease agreement.',
      } as any);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !lease) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  const daysRemaining = Math.ceil(
    (new Date(lease.end_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  );

  const isExpiringSoon = daysRemaining > 0 && daysRemaining <= 60;
  const isExpired = daysRemaining <= 0;

  return (
    <div>
      <PageHeader
        title={`Lease ${lease.lease_number}`}
        description={`${lease.tenant_name} • Unit ${lease.unit_number} at ${lease.property_name}`}
        breadcrumbs={[
          { label: 'Leases', href: '/leases' },
          { label: lease.lease_number || 'Lease Details' },
        ]}
        actions={
          <div className="flex items-center gap-3">
            {lease.status === 'active' && (
              <>
                <Button variant="outline" onClick={() => setShowRenewModal(true)}>
                  Renew Lease
                </Button>
                <Button variant="danger" onClick={() => setShowTerminateModal(true)}>
                  Terminate
                </Button>
              </>
            )}
            {lease.status === 'draft' && (
              <Button onClick={() => leasesApi.activate(lease.id).then(loadLease)}>
                Activate Lease
              </Button>
            )}
            <Button variant="outline" onClick={() => setShowEditModal(true)}>
              Edit
            </Button>
          </div>
        }
      />

      {/* Status Banner */}
      {isExpiringSoon && !isExpired && (
        <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg flex items-center gap-3">
          <span className="text-yellow-600 text-xl">⚠️</span>
          <div>
            <p className="font-medium text-yellow-800">Lease Expiring Soon</p>
            <p className="text-sm text-yellow-700">
              This lease expires in {daysRemaining} days on {formatDate(lease.end_date)}.
              Consider sending a renewal offer.
            </p>
          </div>
          <Button size="sm" className="ml-auto" onClick={() => setShowRenewModal(true)}>
            Send Renewal
          </Button>
        </div>
      )}

      {isExpired && lease.status !== 'month_to_month' && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
          <span className="text-red-600 text-xl">🔴</span>
          <div>
            <p className="font-medium text-red-800">Lease Expired</p>
            <p className="text-sm text-red-700">
              This lease expired on {formatDate(lease.end_date)}. Update the status or create a renewal.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Lease Details Card */}
          <Card>
            <CardHeader title="Lease Details" />
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              <div>
                <p className="text-sm text-gray-500">Status</p>
                <Badge variant={getStatusColor(lease.status)} className="mt-1">
                  {formatStatus(lease.status)}
                </Badge>
              </div>
              <div>
                <p className="text-sm text-gray-500">Lease Type</p>
                <p className="font-medium capitalize">{lease.lease_type?.replace('_', ' ')}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Lease Number</p>
                <p className="font-mono font-medium">{lease.lease_number}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Start Date</p>
                <p className="font-medium">{formatDate(lease.start_date)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">End Date</p>
                <p className="font-medium">{formatDate(lease.end_date)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Days Remaining</p>
                <p className={cn(
                  'font-medium',
                  isExpired ? 'text-red-600' : isExpiringSoon ? 'text-yellow-600' : 'text-green-600'
                )}>
                  {isExpired ? 'Expired' : `${daysRemaining} days`}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Move-in Date</p>
                <p className="font-medium">{formatDate(lease.move_in_date)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Signed Date</p>
                <p className="font-medium">{lease.signed_at ? formatDate(lease.signed_at) : '-'}</p>
              </div>
            </div>
          </Card>

          {/* Financial Details */}
          <Card>
            <CardHeader title="Financial Details" />
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              <div>
                <p className="text-sm text-gray-500">Monthly Rent</p>
                <p className="text-xl font-bold text-gray-900">{formatCurrency(lease.rent_amount)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Rent Due Day</p>
                <p className="font-medium">{lease.rent_due_day || 1}st of month</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Late Fee</p>
                <p className="font-medium">
                  {formatCurrency(lease.late_fee_amount || 0)} after {lease.late_fee_grace_days || 5} days
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Security Deposit</p>
                <p className="font-medium">{formatCurrency(lease.security_deposit || 0)}</p>
              </div>
              {lease.pet_deposit && (
                <div>
                  <p className="text-sm text-gray-500">Pet Deposit</p>
                  <p className="font-medium">{formatCurrency(lease.pet_deposit)}</p>
                </div>
              )}
              {lease.pet_rent && (
                <div>
                  <p className="text-sm text-gray-500">Pet Rent</p>
                  <p className="font-medium">{formatCurrency(lease.pet_rent)}/mo</p>
                </div>
              )}
              {lease.parking_rent && (
                <div>
                  <p className="text-sm text-gray-500">Parking</p>
                  <p className="font-medium">{formatCurrency(lease.parking_rent)}/mo</p>
                </div>
              )}
            </div>

            <div className="mt-6 pt-6 border-t">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Total Monthly Charges</span>
                <span className="text-xl font-bold">
                  {formatCurrency(
                    lease.rent_amount +
                    (lease.pet_rent || 0) +
                    (lease.parking_rent || 0)
                  )}
                </span>
              </div>
            </div>
          </Card>

          {/* Lease Document */}
          <Card>
            <CardHeader 
              title="Lease Document" 
              action={<Button variant="outline" size="sm">Upload New</Button>}
            />
            {lease.document_url ? (
              <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                  <span className="text-red-600 font-bold text-sm">PDF</span>
                </div>
                <div className="flex-1">
                  <p className="font-medium">Lease Agreement.pdf</p>
                  <p className="text-sm text-gray-500">Uploaded {formatDate(lease.signed_at)}</p>
                </div>
                <Button variant="outline" size="sm">Download</Button>
                <Button variant="ghost" size="sm">View</Button>
              </div>
            ) : (
              <div className="text-center py-8">
                <svg className="w-12 h-12 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <p className="text-gray-500 mb-4">No lease document uploaded</p>
                <Button variant="outline">Upload Document</Button>
              </div>
            )}
          </Card>

          {/* Notes */}
          {lease.notes && (
            <Card>
              <CardHeader title="Notes" />
              <p className="text-gray-600 whitespace-pre-wrap">{lease.notes}</p>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Tenant Info */}
          <Card>
            <CardHeader title="Tenant" />
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-lg font-semibold">
                {lease.tenant_first_name?.[0]}{lease.tenant_last_name?.[0]}
              </div>
              <div>
                <Link 
                  to={`/tenants/${lease.tenant_id}`}
                  className="font-medium text-blue-600 hover:text-blue-700"
                >
                  {lease.tenant_name}
                </Link>
                <p className="text-sm text-gray-500">{lease.tenant_email}</p>
              </div>
            </div>
          </Card>

          {/* Unit Info */}
          <Card>
            <CardHeader title="Unit" />
            <div className="space-y-3">
              <div>
                <Link 
                  to={`/units/${lease.unit_id}`}
                  className="font-medium text-blue-600 hover:text-blue-700"
                >
                  Unit {lease.unit_number}
                </Link>
              </div>
              <div>
                <Link
                  to={`/properties/${lease.property_id}`}
                  className="text-sm text-gray-500 hover:text-gray-700"
                >
                  {lease.property_name}
                </Link>
              </div>
            </div>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader title="Quick Actions" />
            <div className="space-y-2">
              <Button variant="outline" className="w-full justify-start" onClick={() => navigate(`/tenants/${lease.tenant_id}`)}>
                <span className="mr-2">👤</span> View Tenant
              </Button>
              <Button variant="outline" className="w-full justify-start" onClick={() => navigate(`/payments?tenant_id=${lease.tenant_id}`)}>
                <span className="mr-2">💳</span> View Payments
              </Button>
              <Button variant="outline" className="w-full justify-start" onClick={() => navigate(`/maintenance?unit_id=${lease.unit_id}`)}>
                <span className="mr-2">🔧</span> Work Orders
              </Button>
            </div>
          </Card>

          {/* Renewal History */}
          <Card>
            <CardHeader title="Lease History" />
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-green-500 rounded-full" />
                <div className="flex-1">
                  <p className="text-sm font-medium">Current Lease</p>
                  <p className="text-xs text-gray-500">{formatDate(lease.start_date)} - {formatDate(lease.end_date)}</p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Renew Modal */}
      <RenewLeaseModal
        lease={lease}
        isOpen={showRenewModal}
        onClose={() => setShowRenewModal(false)}
        onSuccess={() => {
          setShowRenewModal(false);
          loadLease();
        }}
      />

      {/* Terminate Modal */}
      <TerminateLeaseModal
        lease={lease}
        isOpen={showTerminateModal}
        onClose={() => setShowTerminateModal(false)}
        onSuccess={() => {
          setShowTerminateModal(false);
          navigate('/leases');
        }}
      />
    </div>
  );
}

// Renew Lease Modal
function RenewLeaseModal({ lease, isOpen, onClose, onSuccess }: {
  lease: Lease;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    term_months: '12',
    new_rent: lease.rent_amount.toString(),
    start_date: '',
  });

  useEffect(() => {
    // Set start date to day after current lease ends
    const endDate = new Date(lease.end_date);
    endDate.setDate(endDate.getDate() + 1);
    setFormData(prev => ({
      ...prev,
      start_date: endDate.toISOString().split('T')[0],
    }));
  }, [lease.end_date]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await leasesApi.renew(lease.id, {
        term_months: parseInt(formData.term_months),
        new_rent: parseFloat(formData.new_rent),
        start_date: formData.start_date,
      });
      onSuccess();
    } catch (error) {
      console.error('Failed to renew lease:', error);
    } finally {
      setLoading(false);
    }
  };

  const rentChange = parseFloat(formData.new_rent) - lease.rent_amount;
  const rentChangePercent = ((rentChange / lease.rent_amount) * 100).toFixed(1);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Renew Lease" size="md">
      <form onSubmit={handleSubmit}>
        <div className="space-y-4">
          <div className="p-4 bg-blue-50 rounded-lg">
            <p className="text-sm text-blue-800">
              Current lease for {lease.tenant_name} expires on {formatDate(lease.end_date)}.
            </p>
          </div>

          <Select
            label="Renewal Term"
            options={[
              { value: '6', label: '6 Months' },
              { value: '12', label: '12 Months' },
              { value: '18', label: '18 Months' },
              { value: '24', label: '24 Months' },
            ]}
            value={formData.term_months}
            onChange={(e) => setFormData({ ...formData, term_months: e.target.value })}
          />

          <Input
            label="New Start Date"
            type="date"
            value={formData.start_date}
            onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
          />

          <div>
            <Input
              label="New Monthly Rent"
              type="number"
              step="0.01"
              value={formData.new_rent}
              onChange={(e) => setFormData({ ...formData, new_rent: e.target.value })}
            />
            {rentChange !== 0 && (
              <p className={`text-sm mt-1 ${rentChange > 0 ? 'text-green-600' : 'text-red-600'}`}>
                {rentChange > 0 ? '+' : ''}{formatCurrency(rentChange)} ({rentChange > 0 ? '+' : ''}{rentChangePercent}%)
              </p>
            )}
          </div>
        </div>

        <ModalFooter>
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={loading}>Create Renewal</Button>
        </ModalFooter>
      </form>
    </Modal>
  );
}

// Terminate Lease Modal
function TerminateLeaseModal({ lease, isOpen, onClose, onSuccess }: {
  lease: Lease;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    termination_date: '',
    move_out_date: '',
    reason: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await leasesApi.terminate(lease.id, formData);
      onSuccess();
    } catch (error) {
      console.error('Failed to terminate lease:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Terminate Lease" size="md">
      <form onSubmit={handleSubmit}>
        <div className="space-y-4">
          <div className="p-4 bg-red-50 rounded-lg">
            <p className="text-sm text-red-800">
              <strong>Warning:</strong> This will terminate the lease for {lease.tenant_name} in Unit {lease.unit_number}.
            </p>
          </div>

          <Input
            label="Termination Date"
            type="date"
            value={formData.termination_date}
            onChange={(e) => setFormData({ ...formData, termination_date: e.target.value })}
            required
          />

          <Input
            label="Move-out Date"
            type="date"
            value={formData.move_out_date}
            onChange={(e) => setFormData({ ...formData, move_out_date: e.target.value })}
            required
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Reason</label>
            <textarea
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={3}
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              placeholder="Reason for termination..."
            />
          </div>
        </div>

        <ModalFooter>
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="danger" loading={loading}>Terminate Lease</Button>
        </ModalFooter>
      </form>
    </Modal>
  );
}

export default LeaseDetailPage;
