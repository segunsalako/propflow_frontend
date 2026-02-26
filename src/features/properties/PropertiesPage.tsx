// Properties List Page
// src/features/properties/PropertiesPage.tsx

import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PageHeader } from '../../components/layout/Layout';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { Table, Pagination } from '../../components/ui/Table';
import { Modal, ModalFooter } from '../../components/ui/Modal';
import { Select } from '../../components/ui/Select';
import { propertiesApi } from '../../api/endpoints';
import { formatCurrency, formatPercent } from '../../lib/utils';
import type { Property } from '../../types';

export function PropertiesPage() {
  const navigate = useNavigate();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [showAddModal, setShowAddModal] = useState(false);

  useEffect(() => {
    loadProperties();
  }, [page, search]);

  const loadProperties = async () => {
    try {
      setLoading(true);
      const response = await propertiesApi.getAll({ page, search, limit: 10 });
      setProperties(response.data);
      setTotalPages(response.meta.totalPages);
      setTotal(response.meta.total);
    } catch (error) {
      console.error('Failed to load properties:', error);
      // Demo data
      setProperties([
        { id: '1', name: 'Sunset Apartments', property_type: 'multifamily', address_line1: '123 Sunset Blvd', city: 'Los Angeles', state: 'CA', zip: '90028', total_units: 48, stats: { occupancy_rate: 94.2, avg_rent: 1850, open_work_orders: 3 } },
        { id: '2', name: 'Oak Valley Residences', property_type: 'multifamily', address_line1: '456 Oak St', city: 'Pasadena', state: 'CA', zip: '91101', total_units: 32, stats: { occupancy_rate: 96.8, avg_rent: 2100, open_work_orders: 1 } },
        { id: '3', name: 'Downtown Lofts', property_type: 'mixed_use', address_line1: '789 Main St', city: 'Los Angeles', state: 'CA', zip: '90012', total_units: 24, stats: { occupancy_rate: 91.7, avg_rent: 2450, open_work_orders: 5 } },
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
      header: 'Property',
      render: (property: Property) => (
        <div>
          <p className="font-medium text-gray-900">{property.name}</p>
          <p className="text-sm text-gray-500">{property.address_line1}, {property.city}</p>
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Type',
      render: (property: Property) => (
        <Badge variant="gray">
          {property.property_type?.replace('_', ' ')}
        </Badge>
      ),
    },
    {
      key: 'units',
      header: 'Units',
      render: (property: Property) => property.total_units || 0,
    },
    {
      key: 'occupancy',
      header: 'Occupancy',
      render: (property: Property) => (
        <span className={(property.stats?.occupancy_rate || 0) >= 90 ? 'text-green-600' : 'text-yellow-600'}>
          {formatPercent(property.stats?.occupancy_rate || 0)}
        </span>
      ),
    },
    {
      key: 'avg_rent',
      header: 'Avg Rent',
      render: (property: Property) => formatCurrency(property.stats?.avg_rent || 0),
    },
    {
      key: 'work_orders',
      header: 'Open WOs',
      render: (property: Property) => (
        <span className={property.stats?.open_work_orders > 0 ? 'text-yellow-600' : ''}>
          {property.stats?.open_work_orders || 0}
        </span>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Properties"
        description="Manage your property portfolio"
        actions={
          <Button onClick={() => setShowAddModal(true)}>
            + Add Property
          </Button>
        }
      />

      <Card>
        {/* Search and Filters */}
        <div className="flex items-center gap-4 mb-6">
          <div className="flex-1 max-w-sm">
            <Input
              placeholder="Search properties..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select
            options={[
              { value: '', label: 'All Types' },
              { value: 'multifamily', label: 'Multifamily' },
              { value: 'single_family', label: 'Single Family' },
              { value: 'commercial', label: 'Commercial' },
              { value: 'mixed_use', label: 'Mixed Use' },
            ]}
            className="w-40"
          />
        </div>

        {/* Table */}
        <Table
          columns={columns}
          data={properties}
          keyExtractor={(p) => p.id}
          onRowClick={(p) => navigate(`/properties/${p.id}`)}
          loading={loading}
          emptyMessage="No properties found"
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

      {/* Add Property Modal */}
      <AddPropertyModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSuccess={() => {
          setShowAddModal(false);
          loadProperties();
        }}
      />
    </div>
  );
}

// Add Property Modal
function AddPropertyModal({
  isOpen,
  onClose,
  onSuccess,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    property_type: 'multifamily',
    address_line1: '',
    city: '',
    state: '',
    zip: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await propertiesApi.create(formData);
      onSuccess();
    } catch (error) {
      console.error('Failed to create property:', error);
      alert('Failed to create property');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add Property" size="lg">
      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <Input
              label="Property Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>
          <Select
            label="Property Type"
            options={[
              { value: 'multifamily', label: 'Multifamily' },
              { value: 'single_family', label: 'Single Family' },
              { value: 'commercial', label: 'Commercial' },
              { value: 'mixed_use', label: 'Mixed Use' },
            ]}
            value={formData.property_type}
            onChange={(e) => setFormData({ ...formData, property_type: e.target.value })}
            required
          />
          <div></div>
          <div className="col-span-2">
            <Input
              label="Address"
              value={formData.address_line1}
              onChange={(e) => setFormData({ ...formData, address_line1: e.target.value })}
              required
            />
          </div>
          <Input
            label="City"
            value={formData.city}
            onChange={(e) => setFormData({ ...formData, city: e.target.value })}
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="State"
              value={formData.state}
              onChange={(e) => setFormData({ ...formData, state: e.target.value })}
              maxLength={2}
              required
            />
            <Input
              label="ZIP"
              value={formData.zip}
              onChange={(e) => setFormData({ ...formData, zip: e.target.value })}
              required
            />
          </div>
        </div>

        <ModalFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            Create Property
          </Button>
        </ModalFooter>
      </form>
    </Modal>
  );
}
