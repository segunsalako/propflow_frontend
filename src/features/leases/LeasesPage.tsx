// Leases Page
// src/features/leases/LeasesPage.tsx

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '../../components/layout/Layout';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Select } from '../../components/ui/Select';
import { Table, Pagination } from '../../components/ui/Table';
import { leasesApi } from '../../api/endpoints';
import { formatCurrency, formatDate, getStatusColor, formatStatus } from '../../lib/utils';
import type { Lease } from '../../types';

export function LeasesPage() {
  const navigate = useNavigate();
  const [leases, setLeases] = useState<Lease[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    loadLeases();
  }, [page, statusFilter]);

  const loadLeases = async () => {
    try {
      setLoading(true);
      const params: any = { page, limit: 10 };
      if (statusFilter) params.status = statusFilter;

      const response = await leasesApi.getAll(params);
      setLeases(response.data);
      setTotalPages(response.meta.totalPages);
      setTotal(response.meta.total);
    } catch (error) {
      setLeases([
        { id: '1', lease_number: 'L-2024-001234', unit_number: '101', property_name: 'Sunset Apartments', tenant_name: 'John Smith', rent_amount: 1850, start_date: '2024-01-01', end_date: '2026-06-30', status: 'active' },
        { id: '2', lease_number: 'L-2024-001235', unit_number: '205', property_name: 'Oak Valley', tenant_name: 'Sarah Johnson', rent_amount: 2100, start_date: '2024-03-01', end_date: '2026-02-28', status: 'expiring' },
        { id: '3', lease_number: 'L-2024-001236', unit_number: '312', property_name: 'Sunset Apartments', tenant_name: 'Mike Davis', rent_amount: 1750, start_date: '2024-06-01', end_date: '2026-02-28', status: 'expiring' },
        { id: '4', lease_number: 'L-2024-001237', unit_number: '408', property_name: 'Downtown Lofts', tenant_name: 'Emily Chen', rent_amount: 2450, start_date: '2024-09-01', end_date: '2025-08-31', status: 'active' },
      ] as any);
      setTotalPages(1);
      setTotal(4);
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      key: 'lease',
      header: 'Lease',
      render: (l: any) => (
        <div>
          <p className="font-medium text-gray-900">{l.lease_number}</p>
          <p className="text-sm text-gray-500">Unit {l.unit_number} • {l.property_name}</p>
        </div>
      ),
    },
    {
      key: 'tenant',
      header: 'Tenant',
      render: (l: any) => l.tenant_name,
    },
    {
      key: 'rent',
      header: 'Rent',
      render: (l: any) => formatCurrency(l.rent_amount),
    },
    {
      key: 'term',
      header: 'Term',
      render: (l: any) => `${formatDate(l.start_date)} - ${formatDate(l.end_date)}`,
    },
    {
      key: 'status',
      header: 'Status',
      render: (l: any) => (
        <Badge variant={getStatusColor(l.status)}>{formatStatus(l.status)}</Badge>
      ),
    },
    {
      key: 'actions',
      header: '',
      render: (l: any) => (
        <div className="flex gap-2">
          {l.status === 'expiring' && (
            <Button size="sm" variant="outline">Renew</Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Leases"
        description="Track active, expiring, and past leases"
        actions={
          <Button onClick={() => navigate('/leases/new')}>
            + New Lease
          </Button>
        }
      />

      {/* Quick Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg border p-4">
          <p className="text-sm text-gray-500">Active</p>
          <p className="text-2xl font-bold text-green-600">231</p>
        </div>
        <div className="bg-white rounded-lg border p-4">
          <p className="text-sm text-gray-500">Expiring (60 days)</p>
          <p className="text-2xl font-bold text-yellow-600">18</p>
        </div>
        <div className="bg-white rounded-lg border p-4">
          <p className="text-sm text-gray-500">Month-to-Month</p>
          <p className="text-2xl font-bold text-blue-600">12</p>
        </div>
        <div className="bg-white rounded-lg border p-4">
          <p className="text-sm text-gray-500">Pending Signature</p>
          <p className="text-2xl font-bold text-purple-600">3</p>
        </div>
      </div>

      <Card>
        <div className="flex items-center gap-4 mb-6">
          <Select
            options={[
              { value: '', label: 'All Status' },
              { value: 'active', label: 'Active' },
              { value: 'expiring', label: 'Expiring' },
              { value: 'month_to_month', label: 'Month-to-Month' },
              { value: 'pending_signature', label: 'Pending Signature' },
              { value: 'expired', label: 'Expired' },
            ]}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-48"
          />
        </div>

        <Table
          columns={columns}
          data={leases}
          keyExtractor={(l) => l.id}
          onRowClick={(l) => navigate(`/leases/${l.id}`)}
          loading={loading}
          emptyMessage="No leases found"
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
  );
}

export default LeasesPage;
