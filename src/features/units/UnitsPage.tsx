// Units Page
// src/features/units/UnitsPage.tsx

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '../../components/layout/Layout';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { Select } from '../../components/ui/Select';
import { Table, Pagination } from '../../components/ui/Table';
import { Modal, ModalFooter } from '../../components/ui/Modal';
import { unitsApi } from '../../api/endpoints';
import { formatCurrency, getStatusColor, formatStatus } from '../../lib/utils';
import type { Unit } from '../../types';

export function UnitsPage() {
  const navigate = useNavigate();
  const [units, setUnits] = useState<Unit[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [showAddModal, setShowAddModal] = useState(false);

  useEffect(() => {
    loadUnits();
  }, [page, statusFilter]);

  const loadUnits = async () => {
    try {
      setLoading(true);
      const params: any = { page, limit: 10 };
      if (statusFilter) params.status = statusFilter;

      const response = await unitsApi.getAll(params);
      setUnits(response.data);
      setTotalPages(response.meta.totalPages);
      setTotal(response.meta.total);
    } catch (error) {
      // Demo data
      setUnits([
        { id: '1', unit_number: '101', property_name: 'Sunset Apartments', bedrooms: 2, bathrooms: 1, sqft: 850, market_rent: 1850, status: 'occupied', tenant_name: 'John Smith' },
        { id: '2', unit_number: '102', property_name: 'Sunset Apartments', bedrooms: 1, bathrooms: 1, sqft: 650, market_rent: 1450, status: 'vacant', tenant_name: null },
        { id: '3', unit_number: '205', property_name: 'Oak Valley', bedrooms: 2, bathrooms: 2, sqft: 1100, market_rent: 2100, status: 'occupied', tenant_name: 'Sarah Johnson' },
        { id: '4', unit_number: '312', property_name: 'Sunset Apartments', bedrooms: 3, bathrooms: 2, sqft: 1350, market_rent: 2400, status: 'notice', tenant_name: 'Mike Davis' },
        { id: '5', unit_number: '408', property_name: 'Downtown Lofts', bedrooms: 1, bathrooms: 1, sqft: 800, market_rent: 2450, status: 'vacant', tenant_name: null },
      ] as any);
      setTotalPages(1);
      setTotal(5);
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      key: 'unit',
      header: 'Unit',
      render: (u: any) => (
        <div>
          <p className="font-medium text-gray-900">Unit {u.unit_number}</p>
          <p className="text-sm text-gray-500">{u.property_name}</p>
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Type',
      render: (u: any) => `${u.bedrooms} BR / ${u.bathrooms} BA`,
    },
    {
      key: 'sqft',
      header: 'Sq Ft',
      render: (u: any) => u.sqft?.toLocaleString() || '-',
    },
    {
      key: 'rent',
      header: 'Market Rent',
      render: (u: any) => formatCurrency(u.market_rent),
    },
    {
      key: 'status',
      header: 'Status',
      render: (u: any) => (
        <Badge variant={getStatusColor(u.status)}>{formatStatus(u.status)}</Badge>
      ),
    },
    {
      key: 'tenant',
      header: 'Tenant',
      render: (u: any) => u.tenant_name || <span className="text-gray-400">—</span>,
    },
  ];

  return (
    <div>
      <PageHeader
        title="Units"
        description="View and manage all units across your properties"
        actions={
          <Button onClick={() => setShowAddModal(true)}>
            + Add Unit
          </Button>
        }
      />

      {/* Quick Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg border p-4">
          <p className="text-sm text-gray-500">Total Units</p>
          <p className="text-2xl font-bold text-gray-900">248</p>
        </div>
        <div className="bg-white rounded-lg border p-4">
          <p className="text-sm text-gray-500">Occupied</p>
          <p className="text-2xl font-bold text-green-600">231</p>
        </div>
        <div className="bg-white rounded-lg border p-4">
          <p className="text-sm text-gray-500">Vacant</p>
          <p className="text-2xl font-bold text-blue-600">12</p>
        </div>
        <div className="bg-white rounded-lg border p-4">
          <p className="text-sm text-gray-500">Notice</p>
          <p className="text-2xl font-bold text-yellow-600">5</p>
        </div>
      </div>

      <Card>
        {/* Filters */}
        <div className="flex items-center gap-4 mb-6">
          <div className="flex-1 max-w-sm">
            <Input
              placeholder="Search units..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select
            options={[
              { value: '', label: 'All Status' },
              { value: 'occupied', label: 'Occupied' },
              { value: 'vacant', label: 'Vacant' },
              { value: 'notice', label: 'Notice' },
              { value: 'maintenance', label: 'Maintenance' },
            ]}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-40"
          />
        </div>

        <Table
          columns={columns}
          data={units}
          keyExtractor={(u) => u.id}
          onRowClick={(u) => navigate(`/units/${u.id}`)}
          loading={loading}
          emptyMessage="No units found"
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

      <AddUnitModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSuccess={() => {
          setShowAddModal(false);
          loadUnits();
        }}
      />
    </div>
  );
}

function AddUnitModal({ isOpen, onClose, onSuccess }: { isOpen: boolean; onClose: () => void; onSuccess: () => void }) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    property_id: '',
    unit_number: '',
    bedrooms: '1',
    bathrooms: '1',
    sqft: '',
    market_rent: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await unitsApi.create({
        ...formData,
        bedrooms: parseFloat(formData.bedrooms),
        bathrooms: parseFloat(formData.bathrooms),
        sqft: parseInt(formData.sqft),
        market_rent: parseFloat(formData.market_rent),
      });
      onSuccess();
    } catch (error) {
      console.error('Failed to create unit:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add Unit">
      <form onSubmit={handleSubmit}>
        <div className="space-y-4">
          <Input
            label="Unit Number"
            value={formData.unit_number}
            onChange={(e) => setFormData({ ...formData, unit_number: e.target.value })}
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Bedrooms"
              options={[
                { value: '0', label: 'Studio' },
                { value: '1', label: '1 BR' },
                { value: '2', label: '2 BR' },
                { value: '3', label: '3 BR' },
                { value: '4', label: '4 BR' },
              ]}
              value={formData.bedrooms}
              onChange={(e) => setFormData({ ...formData, bedrooms: e.target.value })}
            />
            <Select
              label="Bathrooms"
              options={[
                { value: '1', label: '1 BA' },
                { value: '1.5', label: '1.5 BA' },
                { value: '2', label: '2 BA' },
                { value: '2.5', label: '2.5 BA' },
                { value: '3', label: '3 BA' },
              ]}
              value={formData.bathrooms}
              onChange={(e) => setFormData({ ...formData, bathrooms: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Square Feet"
              type="number"
              value={formData.sqft}
              onChange={(e) => setFormData({ ...formData, sqft: e.target.value })}
            />
            <Input
              label="Market Rent"
              type="number"
              step="0.01"
              value={formData.market_rent}
              onChange={(e) => setFormData({ ...formData, market_rent: e.target.value })}
            />
          </div>
        </div>
        <ModalFooter>
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={loading}>Add Unit</Button>
        </ModalFooter>
      </form>
    </Modal>
  );
}

export default UnitsPage;
