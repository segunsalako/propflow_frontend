// Property Detail Page
// src/features/properties/PropertyDetailPage.tsx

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
import { propertiesApi, unitsApi } from '../../api/endpoints';
import { formatCurrency, formatPercent, formatDate, getStatusColor, formatStatus } from '../../lib/utils';
import type { Property, Unit, User } from '../../types';

export function PropertyDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [property, setProperty] = useState<Property | null>(null);
  const [units, setUnits] = useState<Unit[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [showEditModal, setShowEditModal] = useState(false);
  const [showAddUnitModal, setShowAddUnitModal] = useState(false);

  useEffect(() => {
    if (id) loadProperty();
  }, [id]);

  const loadProperty = async () => {
    try {
      setLoading(true);
      const [propertyData, unitsData] = await Promise.all([
        propertiesApi.getById(id!),
        unitsApi.getAll({ property_id: id, limit: 100 }),
      ]);
      setProperty(propertyData);
      setUnits(unitsData.data);
    } catch (error) {
      console.error('Failed to load property:', error);
      // Demo data
      setProperty({
        id: id!,
        name: 'Sunset Apartments',
        property_type: 'multifamily',
        address_line1: '456 Sunset Blvd',
        city: 'San Francisco',
        state: 'CA',
        zip: '94122',
        year_built: 1985,
        total_units: 24,
        total_sqft: 28000,
        amenities: ['pool', 'gym', 'laundry', 'parking'],
        description: 'Beautiful apartment complex with modern amenities and stunning views.',
        stats: {
          total_units: 24,
          occupied_units: 20,
          vacant_units: 4,
          notice_units: 2,
          occupancy_rate: 83.3,
          avg_rent: 2150,
          potential_rent: 51600,
          current_revenue: 43000,
          open_work_orders: 3,
        },
        managers: [
          { id: '1', first_name: 'Sarah', last_name: 'Manager', email: 'sarah@demo.com', role: 'property_manager' } as User,
        ],
      } as Property);
      setUnits([
        { id: '1', unit_number: '101', bedrooms: 1, bathrooms: 1, sqft: 650, market_rent: 2200, status: 'occupied', tenant_name: 'John Smith' },
        { id: '2', unit_number: '102', bedrooms: 2, bathrooms: 1, sqft: 850, market_rent: 2800, status: 'occupied', tenant_name: 'Jane Doe' },
        { id: '3', unit_number: '103', bedrooms: 1, bathrooms: 1, sqft: 650, market_rent: 2200, status: 'vacant' },
        { id: '4', unit_number: '104', bedrooms: 2, bathrooms: 2, sqft: 950, market_rent: 3200, status: 'notice', tenant_name: 'Bob Wilson' },
        { id: '5', unit_number: '201', bedrooms: 1, bathrooms: 1, sqft: 650, market_rent: 2200, status: 'occupied', tenant_name: 'Alice Brown' },
        { id: '6', unit_number: '202', bedrooms: 2, bathrooms: 1, sqft: 850, market_rent: 2800, status: 'occupied', tenant_name: 'Charlie Davis' },
      ] as any);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !property) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  const stats = property.stats;

  return (
    <div>
      <PageHeader
        title={property.name}
        description={`${property.address_line1}, ${property.city}, ${property.state} ${property.zip}`}
        breadcrumbs={[
          { label: 'Properties', href: '/properties' },
          { label: property.name },
        ]}
        actions={
          <div className="flex items-center gap-3">
            <Button variant="outline" onClick={() => setShowEditModal(true)}>
              Edit Property
            </Button>
            <Button onClick={() => setShowAddUnitModal(true)}>
              + Add Unit
            </Button>
          </div>
        }
      />

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-6">
        <StatsCard
          title="Occupancy"
          value={formatPercent(stats?.occupancy_rate || 0)}
          color={(stats?.occupancy_rate || 0) >= 90 ? 'green' : 'yellow'}
        />
        <StatsCard
          title="Occupied"
          value={`${stats?.occupied_units || 0}/${stats?.total_units || 0}`}
          color="blue"
        />
        <StatsCard
          title="Vacant"
          value={stats?.vacant_units || 0}
          color="purple"
        />
        <StatsCard
          title="On Notice"
          value={stats?.notice_units || 0}
          color="yellow"
        />
        <StatsCard
          title="Monthly Revenue"
          value={formatCurrency(stats?.current_revenue || 0)}
          color="green"
        />
        <StatsCard
          title="Open Work Orders"
          value={stats?.open_work_orders || 0}
          color="red"
        />
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onChange={setActiveTab}>
        <TabList>
          <Tab value="overview">Overview</Tab>
          <Tab value="units">Units ({units.length})</Tab>
          <Tab value="financials">Financials</Tab>
          <Tab value="maintenance">Maintenance</Tab>
          <Tab value="documents">Documents</Tab>
        </TabList>

        <TabPanel value="overview">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Property Details */}
            <Card className="lg:col-span-2">
              <CardHeader title="Property Details" />
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <p className="text-sm text-gray-500">Property Type</p>
                  <p className="font-medium capitalize">{property.property_type?.replace('_', ' ')}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Year Built</p>
                  <p className="font-medium">{property.year_built || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Total Units</p>
                  <p className="font-medium">{property.total_units}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Total Sq Ft</p>
                  <p className="font-medium">{property.total_sqft?.toLocaleString() || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Average Rent</p>
                  <p className="font-medium">{formatCurrency(stats?.avg_rent || 0)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Potential Revenue</p>
                  <p className="font-medium">{formatCurrency(stats?.potential_rent || 0)}/mo</p>
                </div>
              </div>

              {property.description && (
                <div className="mt-6 pt-6 border-t">
                  <p className="text-sm text-gray-500 mb-2">Description</p>
                  <p className="text-gray-700">{property.description}</p>
                </div>
              )}

              {property.amenities && property.amenities.length > 0 && (
                <div className="mt-6 pt-6 border-t">
                  <p className="text-sm text-gray-500 mb-3">Amenities</p>
                  <div className="flex flex-wrap gap-2">
                    {property.amenities.map((amenity, i) => (
                      <Badge key={i} variant="info">{amenity}</Badge>
                    ))}
                  </div>
                </div>
              )}
            </Card>

            {/* Property Managers */}
            <Card>
              <CardHeader 
                title="Property Managers" 
                action={<Button variant="ghost" size="sm">+ Add</Button>}
              />
              <div className="space-y-4">
                {property.managers && property.managers.length > 0 ? (
                  property.managers.map((manager) => (
                    <div key={manager.id} className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-medium">
                        {manager.first_name[0]}{manager.last_name[0]}
                      </div>
                      <div>
                        <p className="font-medium">{manager.first_name} {manager.last_name}</p>
                        <p className="text-sm text-gray-500">{manager.email}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 text-sm">No managers assigned</p>
                )}
              </div>
            </Card>
          </div>

          {/* Unit Mix Summary */}
          <Card className="mt-6">
            <CardHeader title="Unit Mix Summary" />
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Unit Type</th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-gray-500">Count</th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-gray-500">Avg Sq Ft</th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-gray-500">Market Rent</th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-gray-500">Occupied</th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-gray-500">Occupancy</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { type: 'Studio', count: 4, sqft: 450, rent: 1800, occupied: 4 },
                    { type: '1 Bedroom', count: 10, sqft: 650, rent: 2200, occupied: 8 },
                    { type: '2 Bed / 1 Bath', count: 6, sqft: 850, rent: 2800, occupied: 5 },
                    { type: '2 Bed / 2 Bath', count: 4, sqft: 950, rent: 3200, occupied: 3 },
                  ].map((mix, i) => (
                    <tr key={i} className="border-b last:border-0">
                      <td className="py-3 px-4 font-medium">{mix.type}</td>
                      <td className="py-3 px-4 text-right">{mix.count}</td>
                      <td className="py-3 px-4 text-right">{mix.sqft}</td>
                      <td className="py-3 px-4 text-right">{formatCurrency(mix.rent)}</td>
                      <td className="py-3 px-4 text-right">{mix.occupied}</td>
                      <td className="py-3 px-4 text-right">
                        <span className={mix.occupied / mix.count >= 0.9 ? 'text-green-600' : 'text-yellow-600'}>
                          {formatPercent((mix.occupied / mix.count) * 100)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </TabPanel>

        <TabPanel value="units">
          <Card padding="none">
            <div className="p-4 border-b flex items-center justify-between">
              <div className="flex gap-2">
                <Button variant="outline" size="sm">All</Button>
                <Button variant="ghost" size="sm">Occupied</Button>
                <Button variant="ghost" size="sm">Vacant</Button>
                <Button variant="ghost" size="sm">Notice</Button>
              </div>
              <Input placeholder="Search units..." className="w-64" />
            </div>
            <Table
              columns={[
                { key: 'unit_number', header: 'Unit', render: (u: Unit) => (
                  <span className="font-medium">Unit {u.unit_number}</span>
                )},
                { key: 'type', header: 'Type', render: (u: Unit) => `${u.bedrooms}BR / ${u.bathrooms}BA` },
                { key: 'sqft', header: 'Sq Ft', render: (u: Unit) => u.sqft?.toLocaleString() || '-' },
                { key: 'rent', header: 'Market Rent', render: (u: Unit) => formatCurrency(u.market_rent || 0) },
                { key: 'status', header: 'Status', render: (u: Unit) => (
                  <Badge variant={getStatusColor(u.status)}>{formatStatus(u.status)}</Badge>
                )},
                { key: 'tenant', header: 'Tenant', render: (u: any) => u.tenant_name || <span className="text-gray-400">—</span> },
              ]}
              data={units}
              keyExtractor={(u) => u.id}
              onRowClick={(u) => navigate(`/units/${u.id}`)}
            />
          </Card>
        </TabPanel>

        <TabPanel value="financials">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader title="Revenue Summary" />
              <div className="space-y-4">
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-600">Potential Gross Income</span>
                  <span className="font-medium">{formatCurrency(51600)}/mo</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-600">Vacancy Loss</span>
                  <span className="font-medium text-red-600">-{formatCurrency(8600)}/mo</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-600">Concessions</span>
                  <span className="font-medium text-red-600">-{formatCurrency(0)}/mo</span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="font-semibold">Effective Gross Income</span>
                  <span className="font-bold text-green-600">{formatCurrency(43000)}/mo</span>
                </div>
              </div>
            </Card>

            <Card>
              <CardHeader title="Collections (Last 30 Days)" />
              <div className="space-y-4">
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-600">Total Charged</span>
                  <span className="font-medium">{formatCurrency(43000)}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-600">Total Collected</span>
                  <span className="font-medium text-green-600">{formatCurrency(41200)}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-600">Outstanding</span>
                  <span className="font-medium text-red-600">{formatCurrency(1800)}</span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="font-semibold">Collection Rate</span>
                  <span className="font-bold text-green-600">95.8%</span>
                </div>
              </div>
            </Card>
          </div>
        </TabPanel>

        <TabPanel value="maintenance">
          <Card>
            <CardHeader 
              title="Work Orders" 
              action={<Button size="sm">+ New Work Order</Button>}
            />
            <Table
              columns={[
                { key: 'number', header: 'WO #', render: (wo: any) => <span className="font-mono text-sm">{wo.number}</span> },
                { key: 'title', header: 'Issue' },
                { key: 'unit', header: 'Unit' },
                { key: 'priority', header: 'Priority', render: (wo: any) => <Badge variant={getStatusColor(wo.priority)}>{wo.priority}</Badge> },
                { key: 'status', header: 'Status', render: (wo: any) => <Badge variant={getStatusColor(wo.status)}>{formatStatus(wo.status)}</Badge> },
                { key: 'created', header: 'Created', render: (wo: any) => formatDate(wo.created) },
              ]}
              data={[
                { id: '1', number: 'WO-0001', title: 'Leaky faucet', unit: '203', priority: 'normal', status: 'open', created: new Date() },
                { id: '2', number: 'WO-0002', title: 'AC not cooling', unit: '105', priority: 'high', status: 'in_progress', created: new Date() },
              ]}
              keyExtractor={(wo) => wo.id}
              onRowClick={(wo) => navigate(`/maintenance/${wo.id}`)}
              emptyMessage="No work orders"
            />
          </Card>
        </TabPanel>

        <TabPanel value="documents">
          <Card>
            <CardHeader 
              title="Documents" 
              action={<Button size="sm">+ Upload</Button>}
            />
            <div className="text-center py-12 text-gray-500">
              <svg className="w-12 h-12 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <p>No documents uploaded yet</p>
              <Button variant="outline" size="sm" className="mt-4">Upload Document</Button>
            </div>
          </Card>
        </TabPanel>
      </Tabs>

      {/* Edit Property Modal */}
      <EditPropertyModal
        property={property}
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        onSuccess={() => {
          setShowEditModal(false);
          loadProperty();
        }}
      />

      {/* Add Unit Modal */}
      <AddUnitModal
        propertyId={property.id}
        isOpen={showAddUnitModal}
        onClose={() => setShowAddUnitModal(false)}
        onSuccess={() => {
          setShowAddUnitModal(false);
          loadProperty();
        }}
      />
    </div>
  );
}

// Edit Property Modal
function EditPropertyModal({ property, isOpen, onClose, onSuccess }: {
  property: Property;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: property.name,
    property_type: property.property_type,
    address_line1: property.address_line1,
    city: property.city,
    state: property.state,
    zip: property.zip,
    year_built: property.year_built?.toString() || '',
    description: property.description || '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await propertiesApi.update(property.id, {
        ...formData,
        year_built: formData.year_built ? parseInt(formData.year_built) : undefined,
      });
      onSuccess();
    } catch (error) {
      console.error('Failed to update property:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Property" size="lg">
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
            onChange={(e) => setFormData({ ...formData, property_type: e.target.value as any })}
          />
          <Input
            label="Year Built"
            type="number"
            value={formData.year_built}
            onChange={(e) => setFormData({ ...formData, year_built: e.target.value })}
          />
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
          <div className="col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>
        </div>
        <ModalFooter>
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={loading}>Save Changes</Button>
        </ModalFooter>
      </form>
    </Modal>
  );
}

// Add Unit Modal
function AddUnitModal({ propertyId, isOpen, onClose, onSuccess }: {
  propertyId: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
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
        property_id: propertyId,
        unit_number: formData.unit_number,
        bedrooms: parseFloat(formData.bedrooms),
        bathrooms: parseFloat(formData.bathrooms),
        sqft: formData.sqft ? parseInt(formData.sqft) : undefined,
        market_rent: formData.market_rent ? parseFloat(formData.market_rent) : undefined,
        status: 'vacant',
      });
      onSuccess();
      setFormData({ unit_number: '', bedrooms: '1', bathrooms: '1', sqft: '', market_rent: '' });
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
            placeholder="e.g., 101, A1, PH01"
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Bedrooms"
              options={[
                { value: '0', label: 'Studio' },
                { value: '1', label: '1 Bedroom' },
                { value: '2', label: '2 Bedrooms' },
                { value: '3', label: '3 Bedrooms' },
                { value: '4', label: '4 Bedrooms' },
              ]}
              value={formData.bedrooms}
              onChange={(e) => setFormData({ ...formData, bedrooms: e.target.value })}
            />
            <Select
              label="Bathrooms"
              options={[
                { value: '1', label: '1 Bath' },
                { value: '1.5', label: '1.5 Baths' },
                { value: '2', label: '2 Baths' },
                { value: '2.5', label: '2.5 Baths' },
                { value: '3', label: '3 Baths' },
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
              value={formData.market_rent}
              onChange={(e) => setFormData({ ...formData, market_rent: e.target.value })}
              placeholder="0.00"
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

export default PropertyDetailPage;
