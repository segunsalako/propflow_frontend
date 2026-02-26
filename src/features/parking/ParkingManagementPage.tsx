// Parking Management
// src/features/parking/ParkingManagementPage.tsx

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

interface ParkingSpot {
  id: string;
  spot_number: string;
  property_id: string;
  property_name: string;
  type: 'standard' | 'compact' | 'handicap' | 'covered' | 'garage' | 'ev_charging';
  location: string;
  monthly_rate: number;
  status: 'available' | 'assigned' | 'reserved' | 'maintenance';
  assigned_to?: {
    tenant_id: string;
    tenant_name: string;
    unit_number: string;
  };
  vehicle?: {
    make: string;
    model: string;
    color: string;
    license_plate: string;
  };
  features: string[];
}

interface ParkingPermit {
  id: string;
  permit_number: string;
  type: 'resident' | 'visitor' | 'temporary';
  property_name: string;
  issued_to: string;
  unit_number?: string;
  vehicle?: {
    make: string;
    model: string;
    license_plate: string;
  };
  valid_from: string;
  valid_until?: string;
  status: 'active' | 'expired' | 'revoked';
}

interface ParkingViolation {
  id: string;
  date: string;
  spot_number?: string;
  property_name: string;
  license_plate: string;
  violation_type: string;
  fine_amount: number;
  status: 'issued' | 'paid' | 'disputed' | 'waived';
  notes?: string;
}

export function ParkingManagementPage() {
  const [activeTab, setActiveTab] = useState('spots');
  const [spots, setSpots] = useState<ParkingSpot[]>([]);
  const [permits, setPermits] = useState<ParkingPermit[]>([]);
  const [violations, setViolations] = useState<ParkingViolation[]>([]);
  const [loading, setLoading] = useState(true);
  const [showSpotModal, setShowSpotModal] = useState(false);
  const [showPermitModal, setShowPermitModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedSpot, setSelectedSpot] = useState<ParkingSpot | null>(null);
  const [filterProperty, setFilterProperty] = useState('all');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setSpots([
        { id: '1', spot_number: 'A-01', property_id: '1', property_name: 'Sunset Apartments', type: 'covered', location: 'Level A', monthly_rate: 150, status: 'assigned', assigned_to: { tenant_id: '1', tenant_name: 'John Smith', unit_number: '101' }, vehicle: { make: 'Toyota', model: 'Camry', color: 'Silver', license_plate: '7ABC123' }, features: ['Covered', 'Near elevator'] },
        { id: '2', spot_number: 'A-02', property_id: '1', property_name: 'Sunset Apartments', type: 'covered', location: 'Level A', monthly_rate: 150, status: 'assigned', assigned_to: { tenant_id: '2', tenant_name: 'Sarah Johnson', unit_number: '102' }, vehicle: { make: 'Honda', model: 'Civic', color: 'Blue', license_plate: '8XYZ789' }, features: ['Covered'] },
        { id: '3', spot_number: 'A-03', property_id: '1', property_name: 'Sunset Apartments', type: 'covered', location: 'Level A', monthly_rate: 150, status: 'available', features: ['Covered'] },
        { id: '4', spot_number: 'B-01', property_id: '1', property_name: 'Sunset Apartments', type: 'standard', location: 'Level B', monthly_rate: 100, status: 'assigned', assigned_to: { tenant_id: '3', tenant_name: 'Mike Brown', unit_number: '201' }, vehicle: { make: 'Ford', model: 'F-150', color: 'Black', license_plate: '1DEF456' }, features: [] },
        { id: '5', spot_number: 'B-02', property_id: '1', property_name: 'Sunset Apartments', type: 'standard', location: 'Level B', monthly_rate: 100, status: 'available', features: [] },
        { id: '6', spot_number: 'B-03', property_id: '1', property_name: 'Sunset Apartments', type: 'ev_charging', location: 'Level B', monthly_rate: 175, status: 'assigned', assigned_to: { tenant_id: '4', tenant_name: 'Emily Chen', unit_number: '203' }, vehicle: { make: 'Tesla', model: 'Model 3', color: 'White', license_plate: '2GHI789' }, features: ['EV Charging', 'Tesla Connector'] },
        { id: '7', spot_number: 'H-01', property_id: '1', property_name: 'Sunset Apartments', type: 'handicap', location: 'Level A', monthly_rate: 0, status: 'reserved', features: ['Handicap Accessible', 'Near entrance'] },
        { id: '8', spot_number: 'V-01', property_id: '1', property_name: 'Sunset Apartments', type: 'standard', location: 'Visitor', monthly_rate: 0, status: 'available', features: ['Visitor parking'] },
        { id: '9', spot_number: 'P-01', property_id: '2', property_name: 'Parkview Residences', type: 'garage', location: 'Underground', monthly_rate: 200, status: 'assigned', assigned_to: { tenant_id: '5', tenant_name: 'Tom Wilson', unit_number: '101' }, vehicle: { make: 'BMW', model: 'X5', color: 'Gray', license_plate: '3JKL012' }, features: ['Underground', 'Secure'] },
      ]);

      setPermits([
        { id: '1', permit_number: 'R-2026-001', type: 'resident', property_name: 'Sunset Apartments', issued_to: 'John Smith', unit_number: '101', vehicle: { make: 'Toyota', model: 'Camry', license_plate: '7ABC123' }, valid_from: '2026-01-01', status: 'active' },
        { id: '2', permit_number: 'R-2026-002', type: 'resident', property_name: 'Sunset Apartments', issued_to: 'Sarah Johnson', unit_number: '102', vehicle: { make: 'Honda', model: 'Civic', license_plate: '8XYZ789' }, valid_from: '2026-01-01', status: 'active' },
        { id: '3', permit_number: 'V-2026-015', type: 'visitor', property_name: 'Sunset Apartments', issued_to: 'Guest of Unit 101', unit_number: '101', vehicle: { make: 'Chevrolet', model: 'Malibu', license_plate: '4MNO345' }, valid_from: '2026-01-10', valid_until: '2026-01-12', status: 'active' },
        { id: '4', permit_number: 'T-2026-003', type: 'temporary', property_name: 'Sunset Apartments', issued_to: 'ABC Plumbing', vehicle: { make: 'Ford', model: 'Transit', license_plate: '5PQR678' }, valid_from: '2026-01-12', valid_until: '2026-01-12', status: 'active' },
      ]);

      setViolations([
        { id: '1', date: '2026-01-10', spot_number: 'A-03', property_name: 'Sunset Apartments', license_plate: '9UNK999', violation_type: 'Unauthorized parking', fine_amount: 75, status: 'issued', notes: 'No permit displayed' },
        { id: '2', date: '2026-01-08', property_name: 'Sunset Apartments', license_plate: '1DEF456', violation_type: 'Overnight visitor violation', fine_amount: 50, status: 'paid' },
        { id: '3', date: '2026-01-05', spot_number: 'H-01', property_name: 'Sunset Apartments', license_plate: '6STU234', violation_type: 'Handicap spot violation', fine_amount: 250, status: 'disputed' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getSpotTypeIcon = (type: ParkingSpot['type']) => {
    const icons: Record<string, string> = {
      standard: '🅿️',
      compact: '🚗',
      handicap: '♿',
      covered: '🏠',
      garage: '🚘',
      ev_charging: '⚡',
    };
    return icons[type];
  };

  const getStatusBadge = (status: string) => {
    const config: Record<string, { variant: 'success' | 'warning' | 'info' | 'gray' | 'danger'; label: string }> = {
      available: { variant: 'success', label: 'Available' },
      assigned: { variant: 'info', label: 'Assigned' },
      reserved: { variant: 'warning', label: 'Reserved' },
      maintenance: { variant: 'gray', label: 'Maintenance' },
      active: { variant: 'success', label: 'Active' },
      expired: { variant: 'gray', label: 'Expired' },
      revoked: { variant: 'danger', label: 'Revoked' },
      issued: { variant: 'warning', label: 'Issued' },
      paid: { variant: 'success', label: 'Paid' },
      disputed: { variant: 'danger', label: 'Disputed' },
      waived: { variant: 'gray', label: 'Waived' },
    };
    return config[status] || { variant: 'gray', label: status };
  };

  const filteredSpots = filterProperty === 'all' ? spots : spots.filter(s => s.property_name === filterProperty);
  const availableCount = spots.filter(s => s.status === 'available').length;
  const monthlyRevenue = spots.filter(s => s.status === 'assigned').reduce((sum, s) => sum + s.monthly_rate, 0);
  const unpaidFines = violations.filter(v => v.status === 'issued').reduce((sum, v) => sum + v.fine_amount, 0);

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
        title="Parking Management"
        description="Manage parking spots, permits, and violations"
        actions={
          <div className="flex gap-2">
            <Select
              options={[
                { value: 'all', label: 'All Properties' },
                { value: 'Sunset Apartments', label: 'Sunset Apartments' },
                { value: 'Parkview Residences', label: 'Parkview Residences' },
              ]}
              value={filterProperty}
              onChange={(e) => setFilterProperty(e.target.value)}
              className="w-48"
            />
            <Button variant="outline" onClick={() => setShowPermitModal(true)}>
              + Issue Permit
            </Button>
            <Button onClick={() => setShowSpotModal(true)}>
              + Add Spot
            </Button>
          </div>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <Card className="text-center">
          <p className="text-sm text-gray-500">Total Spots</p>
          <p className="text-2xl font-bold">{spots.length}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Available</p>
          <p className="text-2xl font-bold text-green-600">{availableCount}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Assigned</p>
          <p className="text-2xl font-bold text-blue-600">{spots.filter(s => s.status === 'assigned').length}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Monthly Revenue</p>
          <p className="text-2xl font-bold">{formatCurrency(monthlyRevenue)}</p>
        </Card>
        <Card className={`text-center ${unpaidFines > 0 ? 'border-yellow-300 bg-yellow-50' : ''}`}>
          <p className="text-sm text-gray-500">Unpaid Fines</p>
          <p className={`text-2xl font-bold ${unpaidFines > 0 ? 'text-yellow-600' : ''}`}>
            {formatCurrency(unpaidFines)}
          </p>
        </Card>
      </div>

      <Tabs value={activeTab} onChange={setActiveTab}>
        <TabList>
          <Tab value="spots">Parking Spots</Tab>
          <Tab value="map">Map View</Tab>
          <Tab value="permits">Permits</Tab>
          <Tab value="violations">Violations</Tab>
        </TabList>

        {/* Spots Tab */}
        <TabPanel value="spots">
          <Card>
            <CardHeader 
              title="Parking Inventory"
              action={
                <div className="flex gap-2">
                  <Select
                    options={[
                      { value: 'all', label: 'All Types' },
                      { value: 'standard', label: 'Standard' },
                      { value: 'covered', label: 'Covered' },
                      { value: 'garage', label: 'Garage' },
                      { value: 'ev_charging', label: 'EV Charging' },
                      { value: 'handicap', label: 'Handicap' },
                    ]}
                    className="w-32"
                  />
                  <Select
                    options={[
                      { value: 'all', label: 'All Status' },
                      { value: 'available', label: 'Available' },
                      { value: 'assigned', label: 'Assigned' },
                    ]}
                    className="w-32"
                  />
                </div>
              }
            />
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Spot</TableHeader>
                  <TableHeader>Type</TableHeader>
                  <TableHeader>Location</TableHeader>
                  <TableHeader>Rate</TableHeader>
                  <TableHeader>Status</TableHeader>
                  <TableHeader>Assigned To</TableHeader>
                  <TableHeader>Vehicle</TableHeader>
                  <TableHeader></TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredSpots.map((spot) => {
                  const statusConfig = getStatusBadge(spot.status);
                  return (
                    <TableRow key={spot.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span>{getSpotTypeIcon(spot.type)}</span>
                          <span className="font-mono font-medium">{spot.spot_number}</span>
                        </div>
                      </TableCell>
                      <TableCell className="capitalize">{spot.type.replace('_', ' ')}</TableCell>
                      <TableCell>
                        <div>
                          <p>{spot.property_name}</p>
                          <p className="text-sm text-gray-500">{spot.location}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        {spot.monthly_rate > 0 ? formatCurrency(spot.monthly_rate) + '/mo' : 'Free'}
                      </TableCell>
                      <TableCell>
                        <Badge variant={statusConfig.variant}>{statusConfig.label}</Badge>
                      </TableCell>
                      <TableCell>
                        {spot.assigned_to ? (
                          <div>
                            <p>{spot.assigned_to.tenant_name}</p>
                            <p className="text-xs text-gray-500">Unit {spot.assigned_to.unit_number}</p>
                          </div>
                        ) : '-'}
                      </TableCell>
                      <TableCell>
                        {spot.vehicle ? (
                          <div>
                            <p className="text-sm">{spot.vehicle.make} {spot.vehicle.model}</p>
                            <p className="text-xs text-gray-500 font-mono">{spot.vehicle.license_plate}</p>
                          </div>
                        ) : '-'}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {spot.status === 'available' && (
                            <Button variant="outline" size="sm" onClick={() => {
                              setSelectedSpot(spot);
                              setShowAssignModal(true);
                            }}>Assign</Button>
                          )}
                          {spot.status === 'assigned' && (
                            <Button variant="outline" size="sm">Unassign</Button>
                          )}
                          <Button variant="ghost" size="sm">Edit</Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </Card>
        </TabPanel>

        {/* Map View Tab */}
        <TabPanel value="map">
          <Card>
            <CardHeader title="Parking Map" />
            <div className="h-96 bg-gray-100 rounded-lg p-4">
              <div className="grid grid-cols-6 gap-2 mb-4">
                <p className="col-span-6 text-sm font-medium text-gray-500 mb-2">Level A (Covered)</p>
                {spots.filter(s => s.location === 'Level A').map((spot) => (
                  <div 
                    key={spot.id}
                    className={`p-3 rounded-lg text-center cursor-pointer ${
                      spot.status === 'available' ? 'bg-green-100 border-green-300 hover:bg-green-200' :
                      spot.status === 'assigned' ? 'bg-blue-100 border-blue-300' :
                      'bg-yellow-100 border-yellow-300'
                    } border`}
                  >
                    <span>{getSpotTypeIcon(spot.type)}</span>
                    <p className="text-xs font-mono mt-1">{spot.spot_number}</p>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-6 gap-2">
                <p className="col-span-6 text-sm font-medium text-gray-500 mb-2">Level B</p>
                {spots.filter(s => s.location === 'Level B').map((spot) => (
                  <div 
                    key={spot.id}
                    className={`p-3 rounded-lg text-center cursor-pointer ${
                      spot.status === 'available' ? 'bg-green-100 border-green-300 hover:bg-green-200' :
                      spot.status === 'assigned' ? 'bg-blue-100 border-blue-300' :
                      'bg-yellow-100 border-yellow-300'
                    } border`}
                  >
                    <span>{getSpotTypeIcon(spot.type)}</span>
                    <p className="text-xs font-mono mt-1">{spot.spot_number}</p>
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-4 mt-6">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-green-100 border border-green-300 rounded"></div>
                  <span className="text-sm">Available</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-blue-100 border border-blue-300 rounded"></div>
                  <span className="text-sm">Assigned</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-yellow-100 border border-yellow-300 rounded"></div>
                  <span className="text-sm">Reserved</span>
                </div>
              </div>
            </div>
          </Card>
        </TabPanel>

        {/* Permits Tab */}
        <TabPanel value="permits">
          <Card>
            <CardHeader 
              title="Parking Permits"
              action={<Button size="sm" onClick={() => setShowPermitModal(true)}>+ Issue Permit</Button>}
            />
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Permit #</TableHeader>
                  <TableHeader>Type</TableHeader>
                  <TableHeader>Issued To</TableHeader>
                  <TableHeader>Vehicle</TableHeader>
                  <TableHeader>Valid Period</TableHeader>
                  <TableHeader>Status</TableHeader>
                  <TableHeader></TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {permits.map((permit) => {
                  const statusConfig = getStatusBadge(permit.status);
                  return (
                    <TableRow key={permit.id}>
                      <TableCell className="font-mono">{permit.permit_number}</TableCell>
                      <TableCell>
                        <Badge variant={
                          permit.type === 'resident' ? 'info' :
                          permit.type === 'visitor' ? 'warning' : 'gray'
                        }>
                          {permit.type}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p>{permit.issued_to}</p>
                          {permit.unit_number && (
                            <p className="text-xs text-gray-500">Unit {permit.unit_number}</p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {permit.vehicle && (
                          <div>
                            <p className="text-sm">{permit.vehicle.make} {permit.vehicle.model}</p>
                            <p className="text-xs text-gray-500 font-mono">{permit.vehicle.license_plate}</p>
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <p>From: {formatDate(permit.valid_from)}</p>
                          {permit.valid_until && <p>To: {formatDate(permit.valid_until)}</p>}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={statusConfig.variant}>{statusConfig.label}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="sm">Print</Button>
                          <Button variant="ghost" size="sm">Revoke</Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </Card>
        </TabPanel>

        {/* Violations Tab */}
        <TabPanel value="violations">
          <Card>
            <CardHeader 
              title="Parking Violations"
              action={<Button size="sm">+ Report Violation</Button>}
            />
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Date</TableHeader>
                  <TableHeader>Location</TableHeader>
                  <TableHeader>License Plate</TableHeader>
                  <TableHeader>Violation</TableHeader>
                  <TableHeader>Fine</TableHeader>
                  <TableHeader>Status</TableHeader>
                  <TableHeader></TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {violations.map((violation) => {
                  const statusConfig = getStatusBadge(violation.status);
                  return (
                    <TableRow key={violation.id}>
                      <TableCell>{formatDate(violation.date)}</TableCell>
                      <TableCell>
                        <div>
                          <p>{violation.property_name}</p>
                          {violation.spot_number && (
                            <p className="text-xs text-gray-500">Spot {violation.spot_number}</p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="font-mono">{violation.license_plate}</TableCell>
                      <TableCell>{violation.violation_type}</TableCell>
                      <TableCell className="font-medium">{formatCurrency(violation.fine_amount)}</TableCell>
                      <TableCell>
                        <Badge variant={statusConfig.variant}>{statusConfig.label}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {violation.status === 'issued' && (
                            <>
                              <Button variant="outline" size="sm">Mark Paid</Button>
                              <Button variant="ghost" size="sm">Waive</Button>
                            </>
                          )}
                          <Button variant="ghost" size="sm">View</Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </Card>
        </TabPanel>
      </Tabs>

      {/* Add Spot Modal */}
      <Modal 
        isOpen={showSpotModal} 
        onClose={() => setShowSpotModal(false)}
        title="Add Parking Spot"
      >
        <div className="space-y-4">
          <Input label="Spot Number *" placeholder="e.g., A-01" />
          <Select
            label="Property *"
            options={[
              { value: '', label: 'Select property...' },
              { value: '1', label: 'Sunset Apartments' },
              { value: '2', label: 'Parkview Residences' },
            ]}
          />
          <Select
            label="Spot Type *"
            options={[
              { value: 'standard', label: '🅿️ Standard' },
              { value: 'compact', label: '🚗 Compact' },
              { value: 'covered', label: '🏠 Covered' },
              { value: 'garage', label: '🚘 Garage' },
              { value: 'ev_charging', label: '⚡ EV Charging' },
              { value: 'handicap', label: '♿ Handicap' },
            ]}
          />
          <Input label="Location" placeholder="e.g., Level A, Underground" />
          <Input label="Monthly Rate" type="number" placeholder="$" defaultValue="100" />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Features</label>
            <div className="space-y-2">
              {['Covered', 'Near elevator', 'Near entrance', 'EV Charging', 'Oversized'].map((feature) => (
                <label key={feature} className="flex items-center gap-2">
                  <input type="checkbox" className="rounded" />
                  <span className="text-sm">{feature}</span>
                </label>
              ))}
            </div>
          </div>
          <ModalFooter>
            <Button variant="outline" onClick={() => setShowSpotModal(false)}>Cancel</Button>
            <Button>Add Spot</Button>
          </ModalFooter>
        </div>
      </Modal>

      {/* Assign Spot Modal */}
      <Modal 
        isOpen={showAssignModal} 
        onClose={() => { setShowAssignModal(false); setSelectedSpot(null); }}
        title="Assign Parking Spot"
      >
        {selectedSpot && (
          <div className="space-y-4">
            <div className="p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{getSpotTypeIcon(selectedSpot.type)}</span>
                <div>
                  <p className="font-mono font-medium">{selectedSpot.spot_number}</p>
                  <p className="text-sm text-gray-500">{selectedSpot.location} • {formatCurrency(selectedSpot.monthly_rate)}/mo</p>
                </div>
              </div>
            </div>
            <Select
              label="Assign To *"
              options={[
                { value: '', label: 'Select tenant...' },
                { value: '1', label: 'John Smith - Unit 101' },
                { value: '2', label: 'Sarah Johnson - Unit 102' },
                { value: '3', label: 'Mike Brown - Unit 201' },
              ]}
            />
            <div className="border-t pt-4">
              <p className="text-sm font-medium text-gray-700 mb-3">Vehicle Information</p>
              <div className="grid grid-cols-2 gap-4">
                <Input label="Make" placeholder="Toyota" />
                <Input label="Model" placeholder="Camry" />
                <Input label="Color" placeholder="Silver" />
                <Input label="License Plate *" placeholder="7ABC123" />
              </div>
            </div>
            <Input label="Start Date" type="date" defaultValue={new Date().toISOString().split('T')[0]} />
            <ModalFooter>
              <Button variant="outline" onClick={() => { setShowAssignModal(false); setSelectedSpot(null); }}>Cancel</Button>
              <Button>Assign Spot</Button>
            </ModalFooter>
          </div>
        )}
      </Modal>

      {/* Issue Permit Modal */}
      <Modal 
        isOpen={showPermitModal} 
        onClose={() => setShowPermitModal(false)}
        title="Issue Parking Permit"
      >
        <div className="space-y-4">
          <Select
            label="Permit Type *"
            options={[
              { value: 'resident', label: 'Resident' },
              { value: 'visitor', label: 'Visitor' },
              { value: 'temporary', label: 'Temporary' },
            ]}
          />
          <Select
            label="Property *"
            options={[
              { value: '', label: 'Select property...' },
              { value: '1', label: 'Sunset Apartments' },
              { value: '2', label: 'Parkview Residences' },
            ]}
          />
          <Input label="Issued To *" placeholder="Name" />
          <Select
            label="Unit (for resident/visitor)"
            options={[
              { value: '', label: 'Select unit...' },
              { value: '101', label: 'Unit 101' },
              { value: '102', label: 'Unit 102' },
            ]}
          />
          <div className="border-t pt-4">
            <p className="text-sm font-medium text-gray-700 mb-3">Vehicle</p>
            <div className="grid grid-cols-2 gap-4">
              <Input label="Make" placeholder="Toyota" />
              <Input label="Model" placeholder="Camry" />
              <Input label="License Plate *" placeholder="7ABC123" className="col-span-2" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Valid From *" type="date" />
            <Input label="Valid Until" type="date" />
          </div>
          <ModalFooter>
            <Button variant="outline" onClick={() => setShowPermitModal(false)}>Cancel</Button>
            <Button>Issue Permit</Button>
          </ModalFooter>
        </div>
      </Modal>
    </div>
  );
}

export default ParkingManagementPage;
