// Unit Detail Page
// src/features/units/UnitDetailPage.tsx

import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { PageHeader, StatsCard } from '../../components/layout/Layout';
import { Card, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Modal, ModalFooter } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Table } from '../../components/ui/Table';
import { Tabs, TabList, Tab, TabPanel } from '../../components/ui/Tabs';
import { unitsApi, leasesApi } from '../../api/endpoints';
import { formatCurrency, formatDate, getStatusColor, formatStatus, formatRelativeTime } from '../../lib/utils';
import type { Unit, Lease, WorkOrder } from '../../types';

export function UnitDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [unit, setUnit] = useState<Unit | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [showEditModal, setShowEditModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);

  useEffect(() => {
    if (id) loadUnit();
  }, [id]);

  const loadUnit = async () => {
    try {
      setLoading(true);
      const data = await unitsApi.getById(id!);
      setUnit(data);
    } catch (error) {
      console.error('Failed to load unit:', error);
      // Demo data
      setUnit({
        id: id!,
        property_id: '1',
        property_name: 'Sunset Apartments',
        property_address: '456 Sunset Blvd, San Francisco, CA 94122',
        unit_number: '203',
        floor: 2,
        building: 'A',
        unit_type: '2BR/2BA',
        bedrooms: 2,
        bathrooms: 2,
        sqft: 950,
        market_rent: 3200,
        features: ['Hardwood Floors', 'In-Unit Laundry', 'Walk-in Closet', 'Balcony'],
        amenities: ['Dishwasher', 'Central AC', 'Garbage Disposal'],
        status: 'occupied',
        current_tenant_id: '1',
        current_lease_id: '1',
        tenant_name: 'John Smith',
        tenant_email: 'john.smith@email.com',
        current_rent: 3100,
        lease_start: '2024-06-01',
        lease_end: '2025-05-31',
      } as any);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !unit) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  const isOccupied = unit.status === 'occupied';
  const lossToLease = (unit.market_rent || 0) - (unit.current_rent || 0);

  return (
    <div>
      <PageHeader
        title={`Unit ${unit.unit_number}`}
        description={unit.property_name}
        breadcrumbs={[
          { label: 'Properties', href: '/properties' },
          { label: unit.property_name || 'Property', href: `/properties/${unit.property_id}` },
          { label: `Unit ${unit.unit_number}` },
        ]}
        actions={
          <div className="flex items-center gap-3">
            <Button variant="outline" onClick={() => setShowStatusModal(true)}>
              Update Status
            </Button>
            <Button variant="outline" onClick={() => setShowEditModal(true)}>
              Edit Unit
            </Button>
            {!isOccupied && (
              <Button onClick={() => navigate('/leads?unit=' + unit.id)}>
                Create Lease
              </Button>
            )}
          </div>
        }
      />

      {/* Status Banner */}
      <div className={`rounded-lg p-4 mb-6 ${
        unit.status === 'occupied' ? 'bg-green-50 border border-green-200' :
        unit.status === 'notice' ? 'bg-yellow-50 border border-yellow-200' :
        'bg-blue-50 border border-blue-200'
      }`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Badge variant={getStatusColor(unit.status)} className="text-sm px-3 py-1">
              {formatStatus(unit.status)}
            </Badge>
            {isOccupied && unit.tenant_name && (
              <span className="text-gray-700">
                Occupied by <Link to={`/tenants/${unit.current_tenant_id}`} className="text-blue-600 hover:text-blue-700 font-medium">{unit.tenant_name}</Link>
              </span>
            )}
            {unit.status === 'notice' && (
              <span className="text-yellow-700">Move-out scheduled for {formatDate(unit.available_date)}</span>
            )}
            {unit.status === 'vacant' && (
              <span className="text-blue-700">Available for lease</span>
            )}
          </div>
          {unit.lease_end && isOccupied && (
            <span className="text-sm text-gray-500">Lease ends {formatDate(unit.lease_end)}</span>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatsCard title="Market Rent" value={formatCurrency(unit.market_rent || 0)} color="blue" />
        <StatsCard title="Current Rent" value={formatCurrency(unit.current_rent || 0)} color="green" />
        <StatsCard 
          title="Loss to Lease" 
          value={lossToLease > 0 ? formatCurrency(lossToLease) : '$0'} 
          color={lossToLease > 0 ? 'red' : 'green'} 
        />
        <StatsCard title="Sq Ft" value={unit.sqft?.toLocaleString() || 'N/A'} color="purple" />
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onChange={setActiveTab}>
        <TabList>
          <Tab value="overview">Overview</Tab>
          <Tab value="lease">Lease History</Tab>
          <Tab value="maintenance">Maintenance</Tab>
          <Tab value="photos">Photos</Tab>
        </TabList>

        <TabPanel value="overview">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Unit Details */}
            <Card className="lg:col-span-2">
              <CardHeader title="Unit Details" />
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                <div>
                  <p className="text-sm text-gray-500">Unit Type</p>
                  <p className="font-medium">{unit.unit_type || `${unit.bedrooms}BR/${unit.bathrooms}BA`}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Bedrooms</p>
                  <p className="font-medium">{unit.bedrooms}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Bathrooms</p>
                  <p className="font-medium">{unit.bathrooms}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Square Feet</p>
                  <p className="font-medium">{unit.sqft?.toLocaleString() || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Floor</p>
                  <p className="font-medium">{unit.floor || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Building</p>
                  <p className="font-medium">{unit.building || 'N/A'}</p>
                </div>
              </div>

              {/* Features */}
              {unit.features && unit.features.length > 0 && (
                <div className="mt-6 pt-6 border-t">
                  <p className="text-sm text-gray-500 mb-3">Features</p>
                  <div className="flex flex-wrap gap-2">
                    {unit.features.map((feature, i) => (
                      <Badge key={i} variant="info">{feature}</Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Amenities */}
              {unit.amenities && unit.amenities.length > 0 && (
                <div className="mt-6 pt-6 border-t">
                  <p className="text-sm text-gray-500 mb-3">Amenities</p>
                  <div className="flex flex-wrap gap-2">
                    {unit.amenities.map((amenity, i) => (
                      <Badge key={i} variant="gray">{amenity}</Badge>
                    ))}
                  </div>
                </div>
              )}
            </Card>

            {/* Current Tenant */}
            <Card>
              <CardHeader title="Current Tenant" />
              {isOccupied && unit.tenant_name ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-medium">
                      {unit.tenant_name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div>
                      <Link to={`/tenants/${unit.current_tenant_id}`} className="font-medium text-blue-600 hover:text-blue-700">
                        {unit.tenant_name}
                      </Link>
                      <p className="text-sm text-gray-500">{unit.tenant_email}</p>
                    </div>
                  </div>
                  <div className="pt-4 border-t space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Monthly Rent</span>
                      <span className="font-medium">{formatCurrency(unit.current_rent || 0)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Lease Start</span>
                      <span>{formatDate(unit.lease_start)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Lease End</span>
                      <span>{formatDate(unit.lease_end)}</span>
                    </div>
                  </div>
                  <Link to={`/leases/${unit.current_lease_id}`}>
                    <Button variant="outline" className="w-full">View Lease</Button>
                  </Link>
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-gray-100 flex items-center justify-center">
                    <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <p className="text-gray-500 mb-4">No tenant assigned</p>
                  <Button size="sm">Create Lease</Button>
                </div>
              )}
            </Card>

            {/* Pricing */}
            <Card>
              <CardHeader title="Pricing" action={<Button variant="ghost" size="sm">Edit</Button>} />
              <div className="space-y-4">
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-600">Market Rent</span>
                  <span className="font-medium">{formatCurrency(unit.market_rent || 0)}</span>
                </div>
                {isOccupied && (
                  <>
                    <div className="flex justify-between py-2 border-b">
                      <span className="text-gray-600">Current Rent</span>
                      <span className="font-medium">{formatCurrency(unit.current_rent || 0)}</span>
                    </div>
                    <div className="flex justify-between py-2">
                      <span className="text-gray-600">Loss to Lease</span>
                      <span className={lossToLease > 0 ? 'text-red-600 font-medium' : 'text-green-600 font-medium'}>
                        {lossToLease > 0 ? `-${formatCurrency(lossToLease)}` : '$0'}
                      </span>
                    </div>
                  </>
                )}
                <div className="flex justify-between py-2 border-t">
                  <span className="text-gray-600">Price/Sq Ft</span>
                  <span className="font-medium">
                    {unit.sqft ? formatCurrency((unit.market_rent || 0) / unit.sqft) : 'N/A'}
                  </span>
                </div>
              </div>
            </Card>

            {/* Property Info */}
            <Card>
              <CardHeader title="Property" />
              <Link to={`/properties/${unit.property_id}`} className="block hover:bg-gray-50 -m-6 p-6 rounded-lg transition-colors">
                <p className="font-medium text-blue-600">{unit.property_name}</p>
                <p className="text-sm text-gray-500 mt-1">{unit.property_address}</p>
              </Link>
            </Card>
          </div>
        </TabPanel>

        <TabPanel value="lease">
          <Card padding="none">
            <div className="p-4 border-b">
              <h3 className="font-medium">Lease History</h3>
            </div>
            <Table
              columns={[
                { key: 'tenant', header: 'Tenant' },
                { key: 'term', header: 'Term', render: (l: any) => `${formatDate(l.start)} - ${formatDate(l.end)}` },
                { key: 'rent', header: 'Rent', render: (l: any) => formatCurrency(l.rent) },
                { key: 'status', header: 'Status', render: (l: any) => <Badge variant={getStatusColor(l.status)}>{formatStatus(l.status)}</Badge> },
              ]}
              data={[
                { id: '1', tenant: 'John Smith', start: '2024-06-01', end: '2025-05-31', rent: 3100, status: 'active' },
                { id: '2', tenant: 'Jane Doe', start: '2023-06-01', end: '2024-05-31', rent: 2950, status: 'expired' },
                { id: '3', tenant: 'Bob Wilson', start: '2022-01-01', end: '2023-05-31', rent: 2800, status: 'expired' },
              ]}
              keyExtractor={(l) => l.id}
              onRowClick={(l) => navigate(`/leases/${l.id}`)}
              emptyMessage="No lease history"
            />
          </Card>
        </TabPanel>

        <TabPanel value="maintenance">
          <Card padding="none">
            <div className="p-4 border-b flex items-center justify-between">
              <h3 className="font-medium">Work Orders</h3>
              <Button size="sm">+ New Work Order</Button>
            </div>
            <Table
              columns={[
                { key: 'title', header: 'Issue' },
                { key: 'category', header: 'Category', render: (wo: any) => <Badge variant="gray">{wo.category}</Badge> },
                { key: 'status', header: 'Status', render: (wo: any) => <Badge variant={getStatusColor(wo.status)}>{formatStatus(wo.status)}</Badge> },
                { key: 'created', header: 'Created', render: (wo: any) => formatRelativeTime(wo.created) },
              ]}
              data={[
                { id: '1', title: 'Leaky faucet in bathroom', category: 'Plumbing', status: 'completed', created: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString() },
                { id: '2', title: 'AC filter replacement', category: 'HVAC', status: 'completed', created: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString() },
              ]}
              keyExtractor={(wo) => wo.id}
              onRowClick={(wo) => navigate(`/maintenance/${wo.id}`)}
              emptyMessage="No work orders"
            />
          </Card>
        </TabPanel>

        <TabPanel value="photos">
          <Card>
            <CardHeader title="Photos" action={<Button size="sm">+ Upload Photos</Button>} />
            <div className="text-center py-12 text-gray-500">
              <svg className="w-12 h-12 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <p>No photos uploaded</p>
              <Button variant="outline" size="sm" className="mt-4">Upload Photos</Button>
            </div>
          </Card>
        </TabPanel>
      </Tabs>

      {/* Edit Unit Modal */}
      <EditUnitModal
        unit={unit}
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        onSuccess={() => {
          setShowEditModal(false);
          loadUnit();
        }}
      />

      {/* Update Status Modal */}
      <UpdateStatusModal
        unit={unit}
        isOpen={showStatusModal}
        onClose={() => setShowStatusModal(false)}
        onSuccess={() => {
          setShowStatusModal(false);
          loadUnit();
        }}
      />
    </div>
  );
}

// Edit Unit Modal
function EditUnitModal({ unit, isOpen, onClose, onSuccess }: {
  unit: Unit;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    unit_number: unit.unit_number,
    bedrooms: unit.bedrooms.toString(),
    bathrooms: unit.bathrooms.toString(),
    sqft: unit.sqft?.toString() || '',
    market_rent: unit.market_rent?.toString() || '',
    floor: unit.floor?.toString() || '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await unitsApi.update(unit.id, {
        ...formData,
        bedrooms: parseFloat(formData.bedrooms),
        bathrooms: parseFloat(formData.bathrooms),
        sqft: formData.sqft ? parseInt(formData.sqft) : undefined,
        market_rent: formData.market_rent ? parseFloat(formData.market_rent) : undefined,
        floor: formData.floor ? parseInt(formData.floor) : undefined,
      });
      onSuccess();
    } catch (error) {
      console.error('Failed to update unit:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Unit">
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
                { value: '1', label: '1' },
                { value: '2', label: '2' },
                { value: '3', label: '3' },
                { value: '4', label: '4+' },
              ]}
              value={formData.bedrooms}
              onChange={(e) => setFormData({ ...formData, bedrooms: e.target.value })}
            />
            <Select
              label="Bathrooms"
              options={[
                { value: '1', label: '1' },
                { value: '1.5', label: '1.5' },
                { value: '2', label: '2' },
                { value: '2.5', label: '2.5' },
                { value: '3', label: '3+' },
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
              label="Floor"
              type="number"
              value={formData.floor}
              onChange={(e) => setFormData({ ...formData, floor: e.target.value })}
            />
          </div>
          <Input
            label="Market Rent"
            type="number"
            step="0.01"
            value={formData.market_rent}
            onChange={(e) => setFormData({ ...formData, market_rent: e.target.value })}
          />
        </div>
        <ModalFooter>
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={loading}>Save Changes</Button>
        </ModalFooter>
      </form>
    </Modal>
  );
}

// Update Status Modal
function UpdateStatusModal({ unit, isOpen, onClose, onSuccess }: {
  unit: Unit;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(unit.status);
  const [availableDate, setAvailableDate] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await unitsApi.updateStatus(unit.id, status, availableDate || undefined);
      onSuccess();
    } catch (error) {
      console.error('Failed to update status:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Update Unit Status">
      <form onSubmit={handleSubmit}>
        <div className="space-y-4">
          <Select
            label="Status"
            options={[
              { value: 'vacant', label: 'Vacant' },
              { value: 'occupied', label: 'Occupied' },
              { value: 'notice', label: 'Notice' },
              { value: 'maintenance', label: 'Maintenance' },
              { value: 'renovation', label: 'Renovation' },
              { value: 'model', label: 'Model' },
              { value: 'down', label: 'Down' },
            ]}
            value={status}
            onChange={(e) => setStatus(e.target.value as any)}
          />
          {(status === 'vacant' || status === 'notice') && (
            <Input
              label="Available Date"
              type="date"
              value={availableDate}
              onChange={(e) => setAvailableDate(e.target.value)}
            />
          )}
        </div>
        <ModalFooter>
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={loading}>Update Status</Button>
        </ModalFooter>
      </form>
    </Modal>
  );
}

export default UnitDetailPage;
