// Key & Access Tracking
// src/features/keys/KeyTrackingPage.tsx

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
import { formatDate, formatRelativeTime } from '../../lib/utils';

interface Key {
  id: string;
  key_type: 'unit' | 'mailbox' | 'storage' | 'common_area' | 'amenity' | 'master' | 'parking';
  key_number: string;
  property_id: string;
  property_name: string;
  unit_id?: string;
  unit_number?: string;
  location?: string;
  status: 'available' | 'issued' | 'lost' | 'retired';
  issued_to?: string;
  issued_to_type?: 'tenant' | 'staff' | 'vendor';
  issued_date?: string;
  copies: number;
  notes?: string;
  created_at: string;
}

interface AccessFob {
  id: string;
  fob_number: string;
  property_id: string;
  property_name: string;
  access_areas: string[];
  status: 'active' | 'deactivated' | 'lost';
  assigned_to?: string;
  assigned_type?: 'tenant' | 'staff' | 'vendor';
  unit_number?: string;
  activated_date?: string;
  last_used?: string;
  created_at: string;
}

interface KeyTransaction {
  id: string;
  key_id: string;
  key_number: string;
  action: 'issued' | 'returned' | 'lost' | 'replaced' | 'created';
  person_name: string;
  person_type: string;
  property_name: string;
  unit_number?: string;
  performed_by: string;
  notes?: string;
  timestamp: string;
}

export function KeyTrackingPage() {
  const [activeTab, setActiveTab] = useState('keys');
  const [keys, setKeys] = useState<Key[]>([]);
  const [fobs, setFobs] = useState<AccessFob[]>([]);
  const [transactions, setTransactions] = useState<KeyTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [showFobModal, setShowFobModal] = useState(false);
  const [showIssueModal, setShowIssueModal] = useState(false);
  const [selectedKey, setSelectedKey] = useState<Key | null>(null);
  const [filterProperty, setFilterProperty] = useState('all');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setKeys([
        { id: '1', key_type: 'unit', key_number: 'K-101-A', property_id: '1', property_name: 'Sunset Apartments', unit_id: '1', unit_number: '101', status: 'issued', issued_to: 'John Smith', issued_to_type: 'tenant', issued_date: '2025-09-01', copies: 2, created_at: '2024-01-01' },
        { id: '2', key_type: 'unit', key_number: 'K-101-B', property_id: '1', property_name: 'Sunset Apartments', unit_id: '1', unit_number: '101', status: 'available', copies: 1, notes: 'Spare key', created_at: '2024-01-01' },
        { id: '3', key_type: 'unit', key_number: 'K-102-A', property_id: '1', property_name: 'Sunset Apartments', unit_id: '2', unit_number: '102', status: 'issued', issued_to: 'Sarah Johnson', issued_to_type: 'tenant', issued_date: '2025-06-15', copies: 2, created_at: '2024-01-01' },
        { id: '4', key_type: 'mailbox', key_number: 'MB-101', property_id: '1', property_name: 'Sunset Apartments', unit_id: '1', unit_number: '101', status: 'issued', issued_to: 'John Smith', issued_to_type: 'tenant', issued_date: '2025-09-01', copies: 1, created_at: '2024-01-01' },
        { id: '5', key_type: 'master', key_number: 'MASTER-SA-01', property_id: '1', property_name: 'Sunset Apartments', status: 'issued', issued_to: 'John Manager', issued_to_type: 'staff', issued_date: '2024-06-01', copies: 1, notes: 'Building master key', created_at: '2024-01-01' },
        { id: '6', key_type: 'common_area', key_number: 'CA-POOL-01', property_id: '1', property_name: 'Sunset Apartments', location: 'Pool Gate', status: 'available', copies: 3, created_at: '2024-01-01' },
        { id: '7', key_type: 'storage', key_number: 'STG-12', property_id: '1', property_name: 'Sunset Apartments', unit_number: '101', status: 'issued', issued_to: 'John Smith', issued_to_type: 'tenant', issued_date: '2025-09-01', copies: 1, created_at: '2024-01-01' },
        { id: '8', key_type: 'unit', key_number: 'K-201-A', property_id: '2', property_name: 'Parkview Residences', unit_id: '5', unit_number: '201', status: 'lost', issued_to: 'Mike Brown', issued_to_type: 'tenant', copies: 0, notes: 'Reported lost 2025-12-15', created_at: '2024-03-01' },
      ]);

      setFobs([
        { id: '1', fob_number: 'FOB-001', property_id: '1', property_name: 'Sunset Apartments', access_areas: ['Building Entry', 'Parking Garage', 'Gym', 'Pool'], status: 'active', assigned_to: 'John Smith', assigned_type: 'tenant', unit_number: '101', activated_date: '2025-09-01', last_used: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), created_at: '2024-01-01' },
        { id: '2', fob_number: 'FOB-002', property_id: '1', property_name: 'Sunset Apartments', access_areas: ['Building Entry', 'Parking Garage', 'Gym', 'Pool'], status: 'active', assigned_to: 'Sarah Johnson', assigned_type: 'tenant', unit_number: '102', activated_date: '2025-06-15', last_used: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), created_at: '2024-01-01' },
        { id: '3', fob_number: 'FOB-003', property_id: '1', property_name: 'Sunset Apartments', access_areas: ['Building Entry', 'Parking Garage', 'Gym', 'Pool', 'Maintenance Room'], status: 'active', assigned_to: 'John Manager', assigned_type: 'staff', activated_date: '2024-06-01', last_used: new Date(Date.now() - 30 * 60 * 1000).toISOString(), created_at: '2024-01-01' },
        { id: '4', fob_number: 'FOB-010', property_id: '1', property_name: 'Sunset Apartments', access_areas: ['Building Entry', 'Parking Garage'], status: 'deactivated', assigned_to: 'Former Tenant', assigned_type: 'tenant', created_at: '2024-03-01' },
        { id: '5', fob_number: 'FOB-015', property_id: '1', property_name: 'Sunset Apartments', access_areas: ['Building Entry', 'Gym', 'Pool'], status: 'lost', assigned_to: 'Mike Brown', assigned_type: 'tenant', unit_number: '201', created_at: '2024-06-01' },
      ]);

      setTransactions([
        { id: '1', key_id: '1', key_number: 'K-101-A', action: 'issued', person_name: 'John Smith', person_type: 'tenant', property_name: 'Sunset Apartments', unit_number: '101', performed_by: 'John Manager', timestamp: '2025-09-01T10:00:00' },
        { id: '2', key_id: '4', key_number: 'MB-101', action: 'issued', person_name: 'John Smith', person_type: 'tenant', property_name: 'Sunset Apartments', unit_number: '101', performed_by: 'John Manager', timestamp: '2025-09-01T10:00:00' },
        { id: '3', key_id: '8', key_number: 'K-201-A', action: 'lost', person_name: 'Mike Brown', person_type: 'tenant', property_name: 'Parkview Residences', unit_number: '201', performed_by: 'Jane Admin', notes: 'Tenant reported key lost', timestamp: '2025-12-15T14:30:00' },
        { id: '4', key_id: '3', key_number: 'K-102-A', action: 'issued', person_name: 'Sarah Johnson', person_type: 'tenant', property_name: 'Sunset Apartments', unit_number: '102', performed_by: 'John Manager', timestamp: '2025-06-15T11:00:00' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getKeyTypeIcon = (type: Key['key_type']) => {
    const icons: Record<string, string> = {
      unit: '🔑',
      mailbox: '📬',
      storage: '📦',
      common_area: '🚪',
      amenity: '🏊',
      master: '🗝️',
      parking: '🅿️',
    };
    return icons[type];
  };

  const getStatusBadge = (status: string) => {
    const config: Record<string, { variant: 'success' | 'warning' | 'danger' | 'gray'; label: string }> = {
      available: { variant: 'success', label: 'Available' },
      issued: { variant: 'warning', label: 'Issued' },
      active: { variant: 'success', label: 'Active' },
      deactivated: { variant: 'gray', label: 'Deactivated' },
      lost: { variant: 'danger', label: 'Lost' },
      retired: { variant: 'gray', label: 'Retired' },
    };
    return config[status] || { variant: 'gray', label: status };
  };

  const filteredKeys = filterProperty === 'all' ? keys : keys.filter(k => k.property_name === filterProperty);
  const filteredFobs = filterProperty === 'all' ? fobs : fobs.filter(f => f.property_name === filterProperty);
  const lostCount = keys.filter(k => k.status === 'lost').length + fobs.filter(f => f.status === 'lost').length;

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
        title="Key & Access Tracking"
        description="Manage keys, fobs, and access control"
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
            <Button variant="outline" onClick={() => setShowFobModal(true)}>
              + Add Fob
            </Button>
            <Button onClick={() => setShowKeyModal(true)}>
              + Add Key
            </Button>
          </div>
        }
      />

      {/* Alerts */}
      {lostCount > 0 && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg mb-6">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🚨</span>
            <div>
              <p className="font-medium text-red-800">Lost Keys/Fobs Alert</p>
              <p className="text-sm text-red-600">{lostCount} keys or fobs reported lost. Consider rekeying affected units.</p>
            </div>
            <Button size="sm" className="ml-auto">View Details</Button>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <Card className="text-center">
          <p className="text-sm text-gray-500">Total Keys</p>
          <p className="text-2xl font-bold">{keys.length}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Keys Issued</p>
          <p className="text-2xl font-bold text-blue-600">{keys.filter(k => k.status === 'issued').length}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Active Fobs</p>
          <p className="text-2xl font-bold text-green-600">{fobs.filter(f => f.status === 'active').length}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Available</p>
          <p className="text-2xl font-bold">{keys.filter(k => k.status === 'available').length}</p>
        </Card>
        <Card className={`text-center ${lostCount > 0 ? 'border-red-300 bg-red-50' : ''}`}>
          <p className="text-sm text-gray-500">Lost</p>
          <p className={`text-2xl font-bold ${lostCount > 0 ? 'text-red-600' : ''}`}>{lostCount}</p>
        </Card>
      </div>

      <Tabs value={activeTab} onChange={setActiveTab}>
        <TabList>
          <Tab value="keys">Keys</Tab>
          <Tab value="fobs">Access Fobs</Tab>
          <Tab value="history">Transaction History</Tab>
          <Tab value="inventory">Inventory</Tab>
        </TabList>

        {/* Keys Tab */}
        <TabPanel value="keys">
          <Card>
            <CardHeader 
              title="Key Inventory"
              action={
                <div className="flex gap-2">
                  <Select
                    options={[
                      { value: 'all', label: 'All Types' },
                      { value: 'unit', label: 'Unit Keys' },
                      { value: 'mailbox', label: 'Mailbox' },
                      { value: 'storage', label: 'Storage' },
                      { value: 'master', label: 'Master' },
                    ]}
                    className="w-32"
                  />
                  <Input placeholder="Search keys..." className="w-48" />
                </div>
              }
            />
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Type</TableHeader>
                  <TableHeader>Key #</TableHeader>
                  <TableHeader>Property / Unit</TableHeader>
                  <TableHeader>Status</TableHeader>
                  <TableHeader>Issued To</TableHeader>
                  <TableHeader>Copies</TableHeader>
                  <TableHeader></TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredKeys.map((key) => {
                  const statusConfig = getStatusBadge(key.status);
                  return (
                    <TableRow key={key.id} className={key.status === 'lost' ? 'bg-red-50' : ''}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span>{getKeyTypeIcon(key.key_type)}</span>
                          <span className="capitalize">{key.key_type.replace('_', ' ')}</span>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono">{key.key_number}</TableCell>
                      <TableCell>
                        <div>
                          <p>{key.property_name}</p>
                          {key.unit_number && <p className="text-sm text-gray-500">Unit {key.unit_number}</p>}
                          {key.location && <p className="text-sm text-gray-500">{key.location}</p>}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={statusConfig.variant}>{statusConfig.label}</Badge>
                      </TableCell>
                      <TableCell>
                        {key.issued_to ? (
                          <div>
                            <p>{key.issued_to}</p>
                            <p className="text-xs text-gray-500 capitalize">{key.issued_to_type}</p>
                          </div>
                        ) : '-'}
                      </TableCell>
                      <TableCell>{key.copies}</TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {key.status === 'available' && (
                            <Button variant="outline" size="sm" onClick={() => {
                              setSelectedKey(key);
                              setShowIssueModal(true);
                            }}>Issue</Button>
                          )}
                          {key.status === 'issued' && (
                            <Button variant="outline" size="sm">Return</Button>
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

        {/* Fobs Tab */}
        <TabPanel value="fobs">
          <Card>
            <CardHeader 
              title="Access Fobs"
              action={
                <div className="flex gap-2">
                  <Select
                    options={[
                      { value: 'all', label: 'All Status' },
                      { value: 'active', label: 'Active' },
                      { value: 'deactivated', label: 'Deactivated' },
                      { value: 'lost', label: 'Lost' },
                    ]}
                    className="w-32"
                  />
                </div>
              }
            />
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Fob #</TableHeader>
                  <TableHeader>Property</TableHeader>
                  <TableHeader>Assigned To</TableHeader>
                  <TableHeader>Access Areas</TableHeader>
                  <TableHeader>Status</TableHeader>
                  <TableHeader>Last Used</TableHeader>
                  <TableHeader></TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredFobs.map((fob) => {
                  const statusConfig = getStatusBadge(fob.status);
                  return (
                    <TableRow key={fob.id} className={fob.status === 'lost' ? 'bg-red-50' : ''}>
                      <TableCell className="font-mono">{fob.fob_number}</TableCell>
                      <TableCell>
                        <div>
                          <p>{fob.property_name}</p>
                          {fob.unit_number && <p className="text-sm text-gray-500">Unit {fob.unit_number}</p>}
                        </div>
                      </TableCell>
                      <TableCell>
                        {fob.assigned_to ? (
                          <div>
                            <p>{fob.assigned_to}</p>
                            <p className="text-xs text-gray-500 capitalize">{fob.assigned_type}</p>
                          </div>
                        ) : '-'}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {fob.access_areas.slice(0, 2).map((area, i) => (
                            <Badge key={i} variant="gray" size="sm">{area}</Badge>
                          ))}
                          {fob.access_areas.length > 2 && (
                            <Badge variant="gray" size="sm">+{fob.access_areas.length - 2}</Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={statusConfig.variant}>{statusConfig.label}</Badge>
                      </TableCell>
                      <TableCell>
                        {fob.last_used ? formatRelativeTime(fob.last_used) : '-'}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {fob.status === 'active' && (
                            <Button variant="outline" size="sm">Deactivate</Button>
                          )}
                          {fob.status === 'deactivated' && (
                            <Button variant="outline" size="sm">Reactivate</Button>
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

        {/* History Tab */}
        <TabPanel value="history">
          <Card>
            <CardHeader title="Transaction History" />
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Date</TableHeader>
                  <TableHeader>Action</TableHeader>
                  <TableHeader>Key/Fob</TableHeader>
                  <TableHeader>Property / Unit</TableHeader>
                  <TableHeader>Person</TableHeader>
                  <TableHeader>Performed By</TableHeader>
                  <TableHeader>Notes</TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {transactions.map((txn) => (
                  <TableRow key={txn.id}>
                    <TableCell>{formatDate(txn.timestamp)}</TableCell>
                    <TableCell>
                      <Badge variant={
                        txn.action === 'issued' ? 'success' :
                        txn.action === 'returned' ? 'info' :
                        txn.action === 'lost' ? 'danger' : 'gray'
                      }>
                        {txn.action}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono">{txn.key_number}</TableCell>
                    <TableCell>
                      {txn.property_name} {txn.unit_number && `- Unit ${txn.unit_number}`}
                    </TableCell>
                    <TableCell>
                      <div>
                        <p>{txn.person_name}</p>
                        <p className="text-xs text-gray-500 capitalize">{txn.person_type}</p>
                      </div>
                    </TableCell>
                    <TableCell>{txn.performed_by}</TableCell>
                    <TableCell className="text-sm text-gray-500">{txn.notes || '-'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabPanel>

        {/* Inventory Tab */}
        <TabPanel value="inventory">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader title="Key Inventory Summary" />
              <div className="space-y-4">
                {['unit', 'mailbox', 'storage', 'master', 'common_area'].map((type) => {
                  const typeKeys = keys.filter(k => k.key_type === type);
                  const available = typeKeys.filter(k => k.status === 'available').length;
                  const issued = typeKeys.filter(k => k.status === 'issued').length;
                  return (
                    <div key={type} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <span className="text-xl">{getKeyTypeIcon(type as Key['key_type'])}</span>
                        <span className="capitalize font-medium">{type.replace('_', ' ')} Keys</span>
                      </div>
                      <div className="flex items-center gap-4 text-sm">
                        <span className="text-green-600">{available} available</span>
                        <span className="text-blue-600">{issued} issued</span>
                        <span className="text-gray-500">{typeKeys.length} total</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>

            <Card>
              <CardHeader title="Quick Actions" />
              <div className="grid grid-cols-2 gap-4">
                <Button variant="outline" className="h-20 flex-col gap-1">
                  <span className="text-2xl">🔑</span>
                  <span>Issue Key</span>
                </Button>
                <Button variant="outline" className="h-20 flex-col gap-1">
                  <span className="text-2xl">↩️</span>
                  <span>Return Key</span>
                </Button>
                <Button variant="outline" className="h-20 flex-col gap-1">
                  <span className="text-2xl">🚨</span>
                  <span>Report Lost</span>
                </Button>
                <Button variant="outline" className="h-20 flex-col gap-1">
                  <span className="text-2xl">🔄</span>
                  <span>Rekey Unit</span>
                </Button>
              </div>
            </Card>
          </div>
        </TabPanel>
      </Tabs>

      {/* Add Key Modal */}
      <Modal 
        isOpen={showKeyModal} 
        onClose={() => setShowKeyModal(false)}
        title="Add Key"
      >
        <div className="space-y-4">
          <Select
            label="Key Type *"
            options={[
              { value: 'unit', label: '🔑 Unit Key' },
              { value: 'mailbox', label: '📬 Mailbox Key' },
              { value: 'storage', label: '📦 Storage Key' },
              { value: 'master', label: '🗝️ Master Key' },
              { value: 'common_area', label: '🚪 Common Area Key' },
              { value: 'parking', label: '🅿️ Parking Key' },
            ]}
          />
          <Input label="Key Number *" placeholder="e.g., K-101-A" />
          <Select
            label="Property *"
            options={[
              { value: '', label: 'Select property...' },
              { value: '1', label: 'Sunset Apartments' },
              { value: '2', label: 'Parkview Residences' },
            ]}
          />
          <Select
            label="Unit (if applicable)"
            options={[
              { value: '', label: 'Select unit...' },
              { value: '101', label: 'Unit 101' },
              { value: '102', label: 'Unit 102' },
            ]}
          />
          <Input label="Number of Copies" type="number" defaultValue="1" />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
            <textarea className="w-full p-2 border rounded-lg" rows={2} />
          </div>
          <ModalFooter>
            <Button variant="outline" onClick={() => setShowKeyModal(false)}>Cancel</Button>
            <Button>Add Key</Button>
          </ModalFooter>
        </div>
      </Modal>

      {/* Issue Key Modal */}
      <Modal 
        isOpen={showIssueModal} 
        onClose={() => { setShowIssueModal(false); setSelectedKey(null); }}
        title="Issue Key"
      >
        {selectedKey && (
          <div className="space-y-4">
            <div className="p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-2">
                <span>{getKeyTypeIcon(selectedKey.key_type)}</span>
                <span className="font-mono">{selectedKey.key_number}</span>
              </div>
              <p className="text-sm text-gray-500 mt-1">
                {selectedKey.property_name} {selectedKey.unit_number && `- Unit ${selectedKey.unit_number}`}
              </p>
            </div>
            <Select
              label="Issue To Type *"
              options={[
                { value: 'tenant', label: 'Tenant' },
                { value: 'staff', label: 'Staff' },
                { value: 'vendor', label: 'Vendor' },
              ]}
            />
            <Select
              label="Person *"
              options={[
                { value: '', label: 'Select person...' },
                { value: '1', label: 'John Smith (Tenant - Unit 101)' },
                { value: '2', label: 'Sarah Johnson (Tenant - Unit 102)' },
                { value: '3', label: 'John Manager (Staff)' },
              ]}
            />
            <Input label="Issue Date" type="date" defaultValue={new Date().toISOString().split('T')[0]} />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
              <textarea className="w-full p-2 border rounded-lg" rows={2} />
            </div>
            <div>
              <label className="flex items-center gap-2">
                <input type="checkbox" className="rounded" />
                <span className="text-sm">Require signature acknowledgment</span>
              </label>
            </div>
            <ModalFooter>
              <Button variant="outline" onClick={() => { setShowIssueModal(false); setSelectedKey(null); }}>Cancel</Button>
              <Button>Issue Key</Button>
            </ModalFooter>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default KeyTrackingPage;
