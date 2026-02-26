// Key & Access Management
// src/features/access/KeyAccessManagementPage.tsx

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

interface KeySet {
  id: string;
  property_id: string;
  property_name: string;
  unit_id?: string;
  unit_number?: string;
  key_type: 'unit' | 'mailbox' | 'storage' | 'pool' | 'gym' | 'gate' | 'master';
  key_code: string;
  quantity: number;
  assigned_to?: string;
  assigned_type?: 'tenant' | 'staff' | 'vendor';
  assigned_date?: string;
  location?: string;
  status: 'available' | 'assigned' | 'lost' | 'replacement_ordered';
  notes?: string;
}

interface AccessCode {
  id: string;
  property_id: string;
  property_name: string;
  location: string;
  code_type: 'gate' | 'building' | 'garage' | 'amenity' | 'unit';
  current_code: string;
  last_changed: string;
  change_frequency: 'monthly' | 'quarterly' | 'annually' | 'never';
  next_change?: string;
  notify_tenants: boolean;
}

interface SmartLock {
  id: string;
  property_name: string;
  unit_number: string;
  device_name: string;
  device_type: 'yale' | 'schlage' | 'august' | 'kwikset';
  battery_level: number;
  status: 'online' | 'offline' | 'low_battery';
  last_activity?: string;
  last_activity_type?: string;
}

interface AccessLog {
  id: string;
  property_name: string;
  location: string;
  access_type: 'key' | 'code' | 'smart_lock' | 'fob';
  user_name: string;
  user_type: 'tenant' | 'staff' | 'vendor' | 'guest';
  action: 'entry' | 'exit' | 'denied';
  timestamp: string;
  method?: string;
}

export function KeyAccessManagementPage() {
  const [activeTab, setActiveTab] = useState('keys');
  const [keys, setKeys] = useState<KeySet[]>([]);
  const [accessCodes, setAccessCodes] = useState<AccessCode[]>([]);
  const [smartLocks, setSmartLocks] = useState<SmartLock[]>([]);
  const [accessLogs, setAccessLogs] = useState<AccessLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [showCodeModal, setShowCodeModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setKeys([
        { id: '1', property_id: '1', property_name: 'Sunset Apartments', unit_id: '1', unit_number: '101', key_type: 'unit', key_code: 'SA-101-A', quantity: 2, assigned_to: 'John Smith', assigned_type: 'tenant', assigned_date: '2024-09-01', status: 'assigned' },
        { id: '2', property_id: '1', property_name: 'Sunset Apartments', unit_id: '1', unit_number: '101', key_type: 'mailbox', key_code: 'SA-MB-101', quantity: 2, assigned_to: 'John Smith', assigned_type: 'tenant', assigned_date: '2024-09-01', status: 'assigned' },
        { id: '3', property_id: '1', property_name: 'Sunset Apartments', unit_id: '2', unit_number: '203', key_type: 'unit', key_code: 'SA-203-A', quantity: 2, assigned_to: 'Sarah Johnson', assigned_type: 'tenant', assigned_date: '2023-06-15', status: 'assigned' },
        { id: '4', property_id: '1', property_name: 'Sunset Apartments', key_type: 'master', key_code: 'SA-MASTER-01', quantity: 3, location: 'Office Safe', status: 'available' },
        { id: '5', property_id: '1', property_name: 'Sunset Apartments', key_type: 'pool', key_code: 'SA-POOL-01', quantity: 50, location: 'Key Cabinet', status: 'available', notes: '45 distributed to tenants' },
        { id: '6', property_id: '2', property_name: 'Parkview Residences', unit_id: '5', unit_number: '105', key_type: 'unit', key_code: 'PV-105-A', quantity: 2, status: 'lost', notes: 'Tenant reported lost 01/10' },
      ]);

      setAccessCodes([
        { id: '1', property_id: '1', property_name: 'Sunset Apartments', location: 'Main Gate', code_type: 'gate', current_code: '4521', last_changed: '2026-01-01', change_frequency: 'monthly', next_change: '2026-02-01', notify_tenants: true },
        { id: '2', property_id: '1', property_name: 'Sunset Apartments', location: 'Garage Entry', code_type: 'garage', current_code: '8832', last_changed: '2025-10-01', change_frequency: 'quarterly', next_change: '2026-01-01', notify_tenants: true },
        { id: '3', property_id: '1', property_name: 'Sunset Apartments', location: 'Pool Area', code_type: 'amenity', current_code: '2468', last_changed: '2025-06-01', change_frequency: 'annually', next_change: '2026-06-01', notify_tenants: true },
        { id: '4', property_id: '2', property_name: 'Parkview Residences', location: 'Building Entry', code_type: 'building', current_code: '1234', last_changed: '2025-12-15', change_frequency: 'monthly', next_change: '2026-01-15', notify_tenants: true },
      ]);

      setSmartLocks([
        { id: '1', property_name: 'Downtown Lofts', unit_number: '401', device_name: 'Front Door', device_type: 'yale', battery_level: 85, status: 'online', last_activity: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), last_activity_type: 'Unlocked by tenant' },
        { id: '2', property_name: 'Downtown Lofts', unit_number: '402', device_name: 'Front Door', device_type: 'yale', battery_level: 45, status: 'low_battery', last_activity: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(), last_activity_type: 'Locked manually' },
        { id: '3', property_name: 'Downtown Lofts', unit_number: '403', device_name: 'Front Door', device_type: 'schlage', battery_level: 92, status: 'online', last_activity: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), last_activity_type: 'Unlocked by code' },
        { id: '4', property_name: 'Downtown Lofts', unit_number: '404', device_name: 'Front Door', device_type: 'august', battery_level: 15, status: 'offline', last_activity: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString() },
      ]);

      setAccessLogs([
        { id: '1', property_name: 'Sunset Apartments', location: 'Main Gate', access_type: 'code', user_name: 'John Smith', user_type: 'tenant', action: 'entry', timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString() },
        { id: '2', property_name: 'Downtown Lofts', location: 'Unit 401', access_type: 'smart_lock', user_name: 'Emily Chen', user_type: 'tenant', action: 'entry', timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), method: 'App unlock' },
        { id: '3', property_name: 'Sunset Apartments', location: 'Pool Area', access_type: 'code', user_name: 'Unknown', user_type: 'guest', action: 'denied', timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString() },
        { id: '4', property_name: 'Parkview Residences', location: 'Building Entry', access_type: 'fob', user_name: 'Mike Brown', user_type: 'tenant', action: 'entry', timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString() },
        { id: '5', property_name: 'Downtown Lofts', location: 'Unit 402', access_type: 'smart_lock', user_name: 'ABC Plumbing', user_type: 'vendor', action: 'entry', timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), method: 'Temporary code' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getKeyTypeIcon = (type: KeySet['key_type']) => {
    const icons: Record<string, string> = {
      unit: '🔑',
      mailbox: '📬',
      storage: '📦',
      pool: '🏊',
      gym: '🏋️',
      gate: '🚪',
      master: '🔐',
    };
    return icons[type];
  };

  const getStatusBadge = (status: KeySet['status']) => {
    const config: Record<string, { variant: 'success' | 'warning' | 'info' | 'gray' | 'danger'; label: string }> = {
      available: { variant: 'success', label: 'Available' },
      assigned: { variant: 'info', label: 'Assigned' },
      lost: { variant: 'danger', label: 'Lost' },
      replacement_ordered: { variant: 'warning', label: 'Replacement Ordered' },
    };
    return config[status];
  };

  const lostKeys = keys.filter(k => k.status === 'lost').length;
  const lowBatteryLocks = smartLocks.filter(l => l.status === 'low_battery' || l.battery_level < 20).length;
  const codesNeedingChange = accessCodes.filter(c => {
    if (!c.next_change) return false;
    return new Date(c.next_change) <= new Date();
  }).length;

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
        title="Keys & Access"
        description="Manage keys, access codes, and smart locks"
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setShowCodeModal(true)}>
              🔢 Update Code
            </Button>
            <Button onClick={() => setShowKeyModal(true)}>
              🔑 Add Key
            </Button>
          </div>
        }
      />

      {/* Alerts */}
      {(lostKeys > 0 || lowBatteryLocks > 0 || codesNeedingChange > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {lostKeys > 0 && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
              <span className="text-2xl">⚠️</span>
              <div>
                <p className="font-medium text-red-800">{lostKeys} Lost Key(s)</p>
                <p className="text-sm text-red-600">Replacement needed</p>
              </div>
            </div>
          )}
          {lowBatteryLocks > 0 && (
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg flex items-center gap-3">
              <span className="text-2xl">🔋</span>
              <div>
                <p className="font-medium text-yellow-800">{lowBatteryLocks} Low Battery</p>
                <p className="text-sm text-yellow-600">Smart locks need attention</p>
              </div>
            </div>
          )}
          {codesNeedingChange > 0 && (
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg flex items-center gap-3">
              <span className="text-2xl">🔄</span>
              <div>
                <p className="font-medium text-blue-800">{codesNeedingChange} Code(s) Due</p>
                <p className="text-sm text-blue-600">Scheduled code change</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Card className="text-center">
          <p className="text-sm text-gray-500">Total Key Sets</p>
          <p className="text-2xl font-bold">{keys.length}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Access Codes</p>
          <p className="text-2xl font-bold">{accessCodes.length}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Smart Locks</p>
          <p className="text-2xl font-bold">{smartLocks.length}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Today's Access Events</p>
          <p className="text-2xl font-bold text-blue-600">{accessLogs.length}</p>
        </Card>
      </div>

      <Tabs value={activeTab} onChange={setActiveTab}>
        <TabList>
          <Tab value="keys">Physical Keys</Tab>
          <Tab value="codes">Access Codes</Tab>
          <Tab value="smart">Smart Locks</Tab>
          <Tab value="logs">Access Logs</Tab>
        </TabList>

        {/* Physical Keys Tab */}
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
                      { value: 'master', label: 'Master' },
                    ]}
                    className="w-32"
                  />
                  <Input placeholder="Search..." className="w-48" />
                </div>
              }
            />
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Type</TableHeader>
                  <TableHeader>Key Code</TableHeader>
                  <TableHeader>Property / Unit</TableHeader>
                  <TableHeader>Quantity</TableHeader>
                  <TableHeader>Assigned To</TableHeader>
                  <TableHeader>Location</TableHeader>
                  <TableHeader>Status</TableHeader>
                  <TableHeader></TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {keys.map((key) => {
                  const statusConfig = getStatusBadge(key.status);
                  return (
                    <TableRow key={key.id} className={key.status === 'lost' ? 'bg-red-50' : ''}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span>{getKeyTypeIcon(key.key_type)}</span>
                          <span className="capitalize">{key.key_type}</span>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono">{key.key_code}</TableCell>
                      <TableCell>
                        <div>
                          <p>{key.property_name}</p>
                          {key.unit_number && (
                            <p className="text-sm text-gray-500">Unit {key.unit_number}</p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>{key.quantity}</TableCell>
                      <TableCell>
                        {key.assigned_to ? (
                          <div>
                            <p>{key.assigned_to}</p>
                            <p className="text-xs text-gray-500">{key.assigned_type}</p>
                          </div>
                        ) : '-'}
                      </TableCell>
                      <TableCell>{key.location || '-'}</TableCell>
                      <TableCell>
                        <Badge variant={statusConfig.variant}>{statusConfig.label}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {key.status === 'available' && (
                            <Button variant="outline" size="sm" onClick={() => setShowAssignModal(true)}>
                              Assign
                            </Button>
                          )}
                          {key.status === 'lost' && (
                            <Button variant="outline" size="sm">Order Replacement</Button>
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

        {/* Access Codes Tab */}
        <TabPanel value="codes">
          <Card>
            <CardHeader title="Access Codes" action={<Button size="sm">+ Add Code</Button>} />
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Property</TableHeader>
                  <TableHeader>Location</TableHeader>
                  <TableHeader>Type</TableHeader>
                  <TableHeader>Current Code</TableHeader>
                  <TableHeader>Last Changed</TableHeader>
                  <TableHeader>Next Change</TableHeader>
                  <TableHeader></TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {accessCodes.map((code) => {
                  const needsChange = code.next_change && new Date(code.next_change) <= new Date();
                  return (
                    <TableRow key={code.id} className={needsChange ? 'bg-yellow-50' : ''}>
                      <TableCell className="font-medium">{code.property_name}</TableCell>
                      <TableCell>{code.location}</TableCell>
                      <TableCell>
                        <Badge variant="info">{code.code_type}</Badge>
                      </TableCell>
                      <TableCell>
                        <code className="bg-gray-100 px-2 py-1 rounded">{code.current_code}</code>
                      </TableCell>
                      <TableCell>{formatDate(code.last_changed)}</TableCell>
                      <TableCell>
                        {code.next_change ? (
                          <span className={needsChange ? 'text-red-600 font-medium' : ''}>
                            {needsChange ? 'Overdue' : formatDate(code.next_change)}
                          </span>
                        ) : 'Never'}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button variant="outline" size="sm" onClick={() => setShowCodeModal(true)}>
                            Change Code
                          </Button>
                          <Button variant="ghost" size="sm">History</Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </Card>
        </TabPanel>

        {/* Smart Locks Tab */}
        <TabPanel value="smart">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {smartLocks.map((lock) => (
              <Card key={lock.id} className={lock.status !== 'online' ? 'border-yellow-300' : ''}>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h4 className="font-semibold">{lock.unit_number}</h4>
                    <p className="text-sm text-gray-500">{lock.property_name}</p>
                  </div>
                  <Badge variant={
                    lock.status === 'online' ? 'success' :
                    lock.status === 'low_battery' ? 'warning' : 'danger'
                  }>
                    {lock.status.replace('_', ' ')}
                  </Badge>
                </div>
                
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Device:</span>
                    <span className="capitalize">{lock.device_type} - {lock.device_name}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-500">Battery:</span>
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${
                            lock.battery_level > 50 ? 'bg-green-500' :
                            lock.battery_level > 20 ? 'bg-yellow-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${lock.battery_level}%` }}
                        />
                      </div>
                      <span>{lock.battery_level}%</span>
                    </div>
                  </div>
                  {lock.last_activity && (
                    <div className="pt-2 border-t">
                      <p className="text-xs text-gray-400">
                        Last: {lock.last_activity_type || 'Activity'} • {formatRelativeTime(lock.last_activity)}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex gap-2 mt-4">
                  <Button variant="outline" size="sm" className="flex-1">🔓 Unlock</Button>
                  <Button variant="ghost" size="sm">⚙️</Button>
                </div>
              </Card>
            ))}
          </div>
        </TabPanel>

        {/* Access Logs Tab */}
        <TabPanel value="logs">
          <Card>
            <CardHeader 
              title="Access Log"
              action={
                <div className="flex gap-2">
                  <Input type="date" className="w-36" />
                  <Select
                    options={[
                      { value: 'all', label: 'All Properties' },
                      { value: '1', label: 'Sunset Apartments' },
                      { value: '2', label: 'Parkview Residences' },
                    ]}
                    className="w-40"
                  />
                  <Button variant="outline" size="sm">Export</Button>
                </div>
              }
            />
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Time</TableHeader>
                  <TableHeader>Property</TableHeader>
                  <TableHeader>Location</TableHeader>
                  <TableHeader>User</TableHeader>
                  <TableHeader>Access Type</TableHeader>
                  <TableHeader>Action</TableHeader>
                  <TableHeader>Method</TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {accessLogs.map((log) => (
                  <TableRow key={log.id} className={log.action === 'denied' ? 'bg-red-50' : ''}>
                    <TableCell>{formatRelativeTime(log.timestamp)}</TableCell>
                    <TableCell>{log.property_name}</TableCell>
                    <TableCell>{log.location}</TableCell>
                    <TableCell>
                      <div>
                        <p>{log.user_name}</p>
                        <Badge variant="gray" size="sm">{log.user_type}</Badge>
                      </div>
                    </TableCell>
                    <TableCell className="capitalize">{log.access_type.replace('_', ' ')}</TableCell>
                    <TableCell>
                      <Badge variant={
                        log.action === 'entry' ? 'success' :
                        log.action === 'denied' ? 'danger' : 'info'
                      }>
                        {log.action}
                      </Badge>
                    </TableCell>
                    <TableCell>{log.method || '-'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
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
              { value: '', label: 'N/A (Common area key)' },
              { value: '1', label: 'Unit 101' },
              { value: '2', label: 'Unit 203' },
            ]}
          />
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Key Type *"
              options={[
                { value: 'unit', label: '🔑 Unit Key' },
                { value: 'mailbox', label: '📬 Mailbox' },
                { value: 'storage', label: '📦 Storage' },
                { value: 'pool', label: '🏊 Pool' },
                { value: 'master', label: '🔐 Master' },
              ]}
            />
            <Input label="Quantity" type="number" defaultValue="2" />
          </div>
          <Input label="Key Code/ID *" placeholder="e.g., SA-101-A" />
          <Input label="Storage Location" placeholder="e.g., Office Safe" />
          <ModalFooter>
            <Button variant="outline" onClick={() => setShowKeyModal(false)}>Cancel</Button>
            <Button>Add Key</Button>
          </ModalFooter>
        </div>
      </Modal>

      {/* Update Code Modal */}
      <Modal 
        isOpen={showCodeModal} 
        onClose={() => setShowCodeModal(false)}
        title="Update Access Code"
      >
        <div className="space-y-4">
          <Select
            label="Location *"
            options={accessCodes.map(c => ({
              value: c.id,
              label: `${c.property_name} - ${c.location}`
            }))}
          />
          <Input label="New Code *" placeholder="Enter new code" />
          <div className="p-3 bg-yellow-50 rounded-lg">
            <p className="text-sm text-yellow-800">
              ⚠️ Changing this code will notify all affected tenants via email.
            </p>
          </div>
          <Select
            label="Change Frequency"
            options={[
              { value: 'monthly', label: 'Monthly' },
              { value: 'quarterly', label: 'Quarterly' },
              { value: 'annually', label: 'Annually' },
              { value: 'never', label: 'Never (manual only)' },
            ]}
          />
          <ModalFooter>
            <Button variant="outline" onClick={() => setShowCodeModal(false)}>Cancel</Button>
            <Button>Update & Notify</Button>
          </ModalFooter>
        </div>
      </Modal>

      {/* Assign Key Modal */}
      <Modal 
        isOpen={showAssignModal} 
        onClose={() => setShowAssignModal(false)}
        title="Assign Key"
      >
        <div className="space-y-4">
          <Select
            label="Assign To *"
            options={[
              { value: '', label: 'Select recipient...' },
              { value: 'tenant:1', label: 'John Smith (Tenant - Unit 101)' },
              { value: 'tenant:2', label: 'Sarah Johnson (Tenant - Unit 203)' },
              { value: 'staff:1', label: 'Jane Admin (Staff)' },
              { value: 'vendor:1', label: 'ABC Plumbing (Vendor)' },
            ]}
          />
          <Input label="Quantity" type="number" defaultValue="1" />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
            <textarea className="w-full p-2 border rounded-lg" rows={2} placeholder="Reason for assignment..." />
          </div>
          <div>
            <label className="flex items-center gap-2">
              <input type="checkbox" defaultChecked className="rounded" />
              <span className="text-sm">Require signature/acknowledgment</span>
            </label>
          </div>
          <ModalFooter>
            <Button variant="outline" onClick={() => setShowAssignModal(false)}>Cancel</Button>
            <Button>Assign Key</Button>
          </ModalFooter>
        </div>
      </Modal>
    </div>
  );
}

export default KeyAccessManagementPage;
