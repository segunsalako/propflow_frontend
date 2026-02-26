// Tenants List Page
// src/features/tenants/TenantsPage.tsx

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '../../components/layout/Layout';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { Table, Pagination } from '../../components/ui/Table';
import { tenantsApi } from '../../api/endpoints';
import { formatCurrency, formatDate, formatPhone, getStatusColor } from '../../lib/utils';
import type { Tenant } from '../../types';

export function TenantsPage() {
  const navigate = useNavigate();
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [filter, setFilter] = useState<'all' | 'active' | 'overdue'>('all');

  useEffect(() => {
    loadTenants();
  }, [page, search, filter]);

  const loadTenants = async () => {
    try {
      setLoading(true);
      const params: any = { page, search, limit: 10 };
      if (filter === 'active') params.status = 'active';
      if (filter === 'overdue') params.has_balance = true;
      
      const response = await tenantsApi.getAll(params);
      setTenants(response.data);
      setTotalPages(response.meta.totalPages);
      setTotal(response.meta.total);
    } catch (error) {
      console.error('Failed to load tenants:', error);
      // Demo data
      setTenants([
        { id: '1', first_name: 'John', last_name: 'Smith', email: 'john.smith@email.com', phone: '3105551234', unit_number: '101', property_name: 'Sunset Apartments', current_rent: 1850, balance: 0, lease_end_date: '2026-06-30', status: 'active' },
        { id: '2', first_name: 'Sarah', last_name: 'Johnson', email: 'sarah.j@email.com', phone: '3105555678', unit_number: '205', property_name: 'Oak Valley', current_rent: 2100, balance: 2100, lease_end_date: '2026-02-20', status: 'active' },
        { id: '3', first_name: 'Mike', last_name: 'Davis', email: 'mike.d@email.com', phone: '3105559012', unit_number: '312', property_name: 'Sunset Apartments', current_rent: 1750, balance: 0, lease_end_date: '2026-02-28', status: 'active' },
      ] as any);
      setTotalPages(1);
      setTotal(3);
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Tenant',
      render: (tenant: Tenant) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-sm font-medium text-gray-600">
            {tenant.first_name[0]}{tenant.last_name[0]}
          </div>
          <div>
            <p className="font-medium text-gray-900">{tenant.first_name} {tenant.last_name}</p>
            <p className="text-sm text-gray-500">{tenant.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'unit',
      header: 'Unit',
      render: (tenant: any) => (
        <div>
          <p className="font-medium text-gray-900">Unit {tenant.unit_number}</p>
          <p className="text-sm text-gray-500">{tenant.property_name}</p>
        </div>
      ),
    },
    {
      key: 'phone',
      header: 'Phone',
      render: (tenant: Tenant) => formatPhone(tenant.phone),
    },
    {
      key: 'rent',
      header: 'Rent',
      render: (tenant: any) => formatCurrency(tenant.current_rent),
    },
    {
      key: 'balance',
      header: 'Balance',
      render: (tenant: Tenant) => (
        <span className={tenant.balance > 0 ? 'text-red-600 font-medium' : 'text-gray-500'}>
          {tenant.balance > 0 ? formatCurrency(tenant.balance) : '-'}
        </span>
      ),
    },
    {
      key: 'lease_end',
      header: 'Lease Ends',
      render: (tenant: any) => {
        const end = new Date(tenant.lease_end_date);
        const now = new Date();
        const daysUntil = Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        return (
          <div>
            <p className="text-gray-900">{formatDate(tenant.lease_end_date)}</p>
            {daysUntil <= 60 && daysUntil > 0 && (
              <p className="text-xs text-yellow-600">{daysUntil} days left</p>
            )}
          </div>
        );
      },
    },
    {
      key: 'status',
      header: 'Status',
      render: (tenant: Tenant) => (
        <Badge variant={getStatusColor(tenant.status || 'active')}>
          {tenant.status || 'Active'}
        </Badge>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Tenants"
        description="Manage your tenants and their accounts"
        actions={
          <Button onClick={() => navigate('/tenants/new')}>
            + Add Tenant
          </Button>
        }
      />

      <Card>
        {/* Search and Filters */}
        <div className="flex items-center gap-4 mb-6">
          <div className="flex-1 max-w-sm">
            <Input
              placeholder="Search tenants..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <Button
              variant={filter === 'all' ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setFilter('all')}
            >
              All
            </Button>
            <Button
              variant={filter === 'active' ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setFilter('active')}
            >
              Active
            </Button>
            <Button
              variant={filter === 'overdue' ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setFilter('overdue')}
            >
              With Balance
            </Button>
          </div>
        </div>

        {/* Table */}
        <Table
          columns={columns}
          data={tenants}
          keyExtractor={(t) => t.id}
          onRowClick={(t) => navigate(`/tenants/${t.id}`)}
          loading={loading}
          emptyMessage="No tenants found"
        />

        {/* Pagination */}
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
