// Appliance Tracking
// src/features/appliances/ApplianceTrackingPage.tsx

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

interface Appliance {
  id: string;
  property_id: string;
  property_name: string;
  unit_id?: string;
  unit_number?: string;
  type: 'refrigerator' | 'stove' | 'dishwasher' | 'washer' | 'dryer' | 'microwave' | 'hvac' | 'water_heater' | 'garbage_disposal' | 'other';
  brand: string;
  model: string;
  serial_number?: string;
  purchase_date?: string;
  purchase_price?: number;
  warranty_expiry?: string;
  expected_lifespan: number;
  age: number;
  condition: 'excellent' | 'good' | 'fair' | 'poor' | 'replace_soon';
  last_service_date?: string;
  next_service_date?: string;
  service_history: Array<{
    date: string;
    type: string;
    cost: number;
    notes?: string;
  }>;
  total_repair_cost: number;
  status: 'active' | 'needs_repair' | 'out_of_service' | 'replaced';
  notes?: string;
}

export function ApplianceTrackingPage() {
  const [activeTab, setActiveTab] = useState('inventory');
  const [appliances, setAppliances] = useState<Appliance[]>([]);
  const [loading, setLoading] = useState(true);
  const [showApplianceModal, setShowApplianceModal] = useState(false);
  const [showServiceModal, setShowServiceModal] = useState(false);
  const [selectedAppliance, setSelectedAppliance] = useState<Appliance | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setAppliances([
        {
          id: '1',
          property_id: '1',
          property_name: 'Sunset Apartments',
          unit_id: '1',
          unit_number: '101',
          type: 'refrigerator',
          brand: 'Samsung',
          model: 'RF28R7551SR',
          serial_number: 'SN12345678',
          purchase_date: '2022-03-15',
          purchase_price: 1899,
          warranty_expiry: '2027-03-15',
          expected_lifespan: 15,
          age: 4,
          condition: 'excellent',
          last_service_date: '2025-06-01',
          service_history: [
            { date: '2025-06-01', type: 'Routine Maintenance', cost: 75, notes: 'Cleaned coils, checked seals' },
          ],
          total_repair_cost: 75,
          status: 'active',
        },
        {
          id: '2',
          property_id: '1',
          property_name: 'Sunset Apartments',
          unit_id: '1',
          unit_number: '101',
          type: 'stove',
          brand: 'GE',
          model: 'JB655SKSS',
          serial_number: 'GE87654321',
          purchase_date: '2020-01-10',
          purchase_price: 799,
          warranty_expiry: '2025-01-10',
          expected_lifespan: 15,
          age: 6,
          condition: 'good',
          service_history: [],
          total_repair_cost: 0,
          status: 'active',
        },
        {
          id: '3',
          property_id: '1',
          property_name: 'Sunset Apartments',
          unit_id: '2',
          unit_number: '203',
          type: 'dishwasher',
          brand: 'Bosch',
          model: 'SHPM88Z75N',
          purchase_date: '2019-06-20',
          purchase_price: 1249,
          expected_lifespan: 12,
          age: 7,
          condition: 'fair',
          last_service_date: '2025-11-15',
          service_history: [
            { date: '2024-03-10', type: 'Pump Replacement', cost: 250, notes: 'Water not draining' },
            { date: '2025-11-15', type: 'Spray Arm Repair', cost: 120, notes: 'Poor cleaning performance' },
          ],
          total_repair_cost: 370,
          status: 'active',
          notes: 'Consider replacing in next 1-2 years',
        },
        {
          id: '4',
          property_id: '1',
          property_name: 'Sunset Apartments',
          unit_id: '3',
          unit_number: '305',
          type: 'hvac',
          brand: 'Carrier',
          model: '24ACC636A003',
          purchase_date: '2018-04-01',
          purchase_price: 4500,
          warranty_expiry: '2028-04-01',
          expected_lifespan: 20,
          age: 8,
          condition: 'good',
          last_service_date: '2025-10-01',
          next_service_date: '2026-04-01',
          service_history: [
            { date: '2024-04-01', type: 'Annual Maintenance', cost: 150, notes: 'Filter replaced, coolant check' },
            { date: '2025-10-01', type: 'Annual Maintenance', cost: 175, notes: 'Cleaned, checked refrigerant' },
          ],
          total_repair_cost: 325,
          status: 'active',
        },
        {
          id: '5',
          property_id: '2',
          property_name: 'Parkview Residences',
          unit_id: '5',
          unit_number: '105',
          type: 'water_heater',
          brand: 'Rheem',
          model: 'PROG50-38N RH67',
          purchase_date: '2015-08-15',
          purchase_price: 850,
          expected_lifespan: 12,
          age: 11,
          condition: 'poor',
          last_service_date: '2025-08-01',
          service_history: [
            { date: '2023-02-10', type: 'Thermostat Replacement', cost: 180 },
            { date: '2024-06-20', type: 'Anode Rod Replacement', cost: 200 },
            { date: '2025-08-01', type: 'Inspection', cost: 75, notes: 'Tank showing signs of corrosion' },
          ],
          total_repair_cost: 455,
          status: 'needs_repair',
          notes: 'Recommended for replacement - near end of life',
        },
        {
          id: '6',
          property_id: '1',
          property_name: 'Sunset Apartments',
          unit_id: '4',
          unit_number: '402',
          type: 'washer',
          brand: 'LG',
          model: 'WM4000HWA',
          purchase_date: '2023-09-01',
          purchase_price: 899,
          warranty_expiry: '2025-09-01',
          expected_lifespan: 11,
          age: 2,
          condition: 'excellent',
          service_history: [],
          total_repair_cost: 0,
          status: 'active',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getTypeIcon = (type: Appliance['type']) => {
    const icons: Record<string, string> = {
      refrigerator: '🧊',
      stove: '🔥',
      dishwasher: '🍽️',
      washer: '🧺',
      dryer: '👕',
      microwave: '📻',
      hvac: '❄️',
      water_heater: '🚿',
      garbage_disposal: '🗑️',
      other: '🔧',
    };
    return icons[type];
  };

  const getConditionBadge = (condition: Appliance['condition']) => {
    const config: Record<string, { variant: 'success' | 'warning' | 'info' | 'gray' | 'danger'; label: string }> = {
      excellent: { variant: 'success', label: 'Excellent' },
      good: { variant: 'info', label: 'Good' },
      fair: { variant: 'warning', label: 'Fair' },
      poor: { variant: 'danger', label: 'Poor' },
      replace_soon: { variant: 'danger', label: 'Replace Soon' },
    };
    return config[condition];
  };

  const needsAttention = appliances.filter(a => a.condition === 'poor' || a.status === 'needs_repair');
  const expiringWarranties = appliances.filter(a => {
    if (!a.warranty_expiry) return false;
    const daysUntil = Math.ceil((new Date(a.warranty_expiry).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    return daysUntil > 0 && daysUntil <= 90;
  });
  const totalValue = appliances.reduce((sum, a) => sum + (a.purchase_price || 0), 0);
  const totalRepairCosts = appliances.reduce((sum, a) => sum + a.total_repair_cost, 0);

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
        title="Appliance Tracking"
        description="Track appliances, warranties, and service history"
        actions={
          <Button onClick={() => setShowApplianceModal(true)}>
            + Add Appliance
          </Button>
        }
      />

      {/* Alerts */}
      {(needsAttention.length > 0 || expiringWarranties.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {needsAttention.length > 0 && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
              <span className="text-2xl">⚠️</span>
              <div>
                <p className="font-medium text-red-800">{needsAttention.length} Appliance(s) Need Attention</p>
                <p className="text-sm text-red-600">Poor condition or needs repair</p>
              </div>
            </div>
          )}
          {expiringWarranties.length > 0 && (
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg flex items-center gap-3">
              <span className="text-2xl">📋</span>
              <div>
                <p className="font-medium text-yellow-800">{expiringWarranties.length} Warranty(ies) Expiring Soon</p>
                <p className="text-sm text-yellow-600">Within next 90 days</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <Card className="text-center">
          <p className="text-sm text-gray-500">Total Appliances</p>
          <p className="text-2xl font-bold">{appliances.length}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Asset Value</p>
          <p className="text-2xl font-bold">{formatCurrency(totalValue)}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Repair Costs (Total)</p>
          <p className="text-2xl font-bold text-red-600">{formatCurrency(totalRepairCosts)}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Needs Attention</p>
          <p className="text-2xl font-bold text-yellow-600">{needsAttention.length}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Avg Age</p>
          <p className="text-2xl font-bold">{Math.round(appliances.reduce((sum, a) => sum + a.age, 0) / appliances.length)} yrs</p>
        </Card>
      </div>

      <Tabs value={activeTab} onChange={setActiveTab}>
        <TabList>
          <Tab value="inventory">Inventory</Tab>
          <Tab value="service">Service Schedule</Tab>
          <Tab value="warranties">Warranties</Tab>
          <Tab value="reports">Reports</Tab>
        </TabList>

        {/* Inventory Tab */}
        <TabPanel value="inventory">
          <Card>
            <CardHeader 
              title="Appliance Inventory"
              action={
                <div className="flex gap-2">
                  <Select
                    options={[
                      { value: 'all', label: 'All Types' },
                      { value: 'refrigerator', label: '🧊 Refrigerator' },
                      { value: 'stove', label: '🔥 Stove' },
                      { value: 'hvac', label: '❄️ HVAC' },
                      { value: 'water_heater', label: '🚿 Water Heater' },
                    ]}
                    className="w-40"
                  />
                  <Select
                    options={[
                      { value: 'all', label: 'All Properties' },
                      { value: '1', label: 'Sunset Apartments' },
                      { value: '2', label: 'Parkview Residences' },
                    ]}
                    className="w-40"
                  />
                </div>
              }
            />
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Type</TableHeader>
                  <TableHeader>Brand / Model</TableHeader>
                  <TableHeader>Location</TableHeader>
                  <TableHeader>Age</TableHeader>
                  <TableHeader>Condition</TableHeader>
                  <TableHeader>Repair Costs</TableHeader>
                  <TableHeader>Warranty</TableHeader>
                  <TableHeader></TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {appliances.map((appliance) => {
                  const conditionConfig = getConditionBadge(appliance.condition);
                  const warrantyExpired = appliance.warranty_expiry && new Date(appliance.warranty_expiry) < new Date();
                  const lifespanPercent = (appliance.age / appliance.expected_lifespan) * 100;
                  
                  return (
                    <TableRow key={appliance.id} className={appliance.status === 'needs_repair' ? 'bg-red-50' : ''}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className="text-xl">{getTypeIcon(appliance.type)}</span>
                          <span className="capitalize">{appliance.type.replace('_', ' ')}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{appliance.brand}</p>
                          <p className="text-sm text-gray-500">{appliance.model}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p>{appliance.property_name}</p>
                          {appliance.unit_number && (
                            <p className="text-sm text-gray-500">Unit {appliance.unit_number}</p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p>{appliance.age} years</p>
                          <div className="w-16 h-1.5 bg-gray-200 rounded-full overflow-hidden mt-1">
                            <div 
                              className={`h-full rounded-full ${
                                lifespanPercent > 80 ? 'bg-red-500' :
                                lifespanPercent > 60 ? 'bg-yellow-500' : 'bg-green-500'
                              }`}
                              style={{ width: `${Math.min(lifespanPercent, 100)}%` }}
                            />
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={conditionConfig.variant}>{conditionConfig.label}</Badge>
                      </TableCell>
                      <TableCell>
                        {appliance.total_repair_cost > 0 ? (
                          <span className={appliance.total_repair_cost > (appliance.purchase_price || 0) * 0.5 ? 'text-red-600' : ''}>
                            {formatCurrency(appliance.total_repair_cost)}
                          </span>
                        ) : '-'}
                      </TableCell>
                      <TableCell>
                        {appliance.warranty_expiry ? (
                          <span className={warrantyExpired ? 'text-red-600' : ''}>
                            {warrantyExpired ? 'Expired' : formatDate(appliance.warranty_expiry)}
                          </span>
                        ) : '-'}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => {
                              setSelectedAppliance(appliance);
                              setShowServiceModal(true);
                            }}
                          >
                            Service
                          </Button>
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

        {/* Service Schedule Tab */}
        <TabPanel value="service">
          <Card>
            <CardHeader title="Upcoming Service" />
            <div className="space-y-4">
              {appliances.filter(a => a.next_service_date).map((appliance) => (
                <div key={appliance.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-4">
                    <span className="text-2xl">{getTypeIcon(appliance.type)}</span>
                    <div>
                      <p className="font-medium">{appliance.brand} {appliance.model}</p>
                      <p className="text-sm text-gray-500">
                        {appliance.property_name} - Unit {appliance.unit_number}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{formatDate(appliance.next_service_date!)}</p>
                    <p className="text-sm text-gray-500">Next Service</p>
                  </div>
                  <Button variant="outline" size="sm">Schedule</Button>
                </div>
              ))}
            </div>
          </Card>
        </TabPanel>

        {/* Warranties Tab */}
        <TabPanel value="warranties">
          <Card>
            <CardHeader title="Warranty Status" />
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Appliance</TableHeader>
                  <TableHeader>Location</TableHeader>
                  <TableHeader>Purchase Date</TableHeader>
                  <TableHeader>Warranty Expiry</TableHeader>
                  <TableHeader>Status</TableHeader>
                  <TableHeader></TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {appliances.filter(a => a.warranty_expiry).map((appliance) => {
                  const warrantyExpired = new Date(appliance.warranty_expiry!) < new Date();
                  const daysUntil = Math.ceil((new Date(appliance.warranty_expiry!).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
                  
                  return (
                    <TableRow key={appliance.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span>{getTypeIcon(appliance.type)}</span>
                          <span>{appliance.brand} {appliance.model}</span>
                        </div>
                      </TableCell>
                      <TableCell>{appliance.property_name} - Unit {appliance.unit_number}</TableCell>
                      <TableCell>{appliance.purchase_date ? formatDate(appliance.purchase_date) : '-'}</TableCell>
                      <TableCell>{formatDate(appliance.warranty_expiry!)}</TableCell>
                      <TableCell>
                        <Badge variant={
                          warrantyExpired ? 'danger' :
                          daysUntil <= 90 ? 'warning' : 'success'
                        }>
                          {warrantyExpired ? 'Expired' : daysUntil <= 90 ? `${daysUntil} days left` : 'Active'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button variant="ghost" size="sm">View Details</Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </Card>
        </TabPanel>

        {/* Reports Tab */}
        <TabPanel value="reports">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { name: 'Appliance Depreciation', icon: '📉', desc: 'Track asset value over time' },
              { name: 'Repair Cost Analysis', icon: '💰', desc: 'Cost breakdown by appliance type' },
              { name: 'Replacement Forecast', icon: '📅', desc: 'Upcoming replacement needs' },
              { name: 'Service History', icon: '🔧', desc: 'Complete maintenance records' },
              { name: 'Warranty Expiration', icon: '📋', desc: 'Upcoming warranty expirations' },
              { name: 'Cost per Unit', icon: '🏠', desc: 'Appliance costs by unit' },
            ].map((report) => (
              <Card key={report.name} className="cursor-pointer hover:border-blue-300">
                <div className="flex items-start gap-3">
                  <span className="text-2xl">{report.icon}</span>
                  <div>
                    <h4 className="font-medium">{report.name}</h4>
                    <p className="text-sm text-gray-500">{report.desc}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </TabPanel>
      </Tabs>

      {/* Add Appliance Modal */}
      <Modal 
        isOpen={showApplianceModal} 
        onClose={() => setShowApplianceModal(false)}
        title="Add Appliance"
        size="lg"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Property *"
              options={[
                { value: '', label: 'Select property...' },
                { value: '1', label: 'Sunset Apartments' },
                { value: '2', label: 'Parkview Residences' },
              ]}
            />
            <Select
              label="Unit"
              options={[
                { value: '', label: 'Common Area' },
                { value: '1', label: 'Unit 101' },
                { value: '2', label: 'Unit 203' },
              ]}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Type *"
              options={[
                { value: 'refrigerator', label: '🧊 Refrigerator' },
                { value: 'stove', label: '🔥 Stove' },
                { value: 'dishwasher', label: '🍽️ Dishwasher' },
                { value: 'washer', label: '🧺 Washer' },
                { value: 'dryer', label: '👕 Dryer' },
                { value: 'hvac', label: '❄️ HVAC' },
                { value: 'water_heater', label: '🚿 Water Heater' },
              ]}
            />
            <Input label="Brand *" placeholder="e.g., Samsung" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Model *" placeholder="e.g., RF28R7551SR" />
            <Input label="Serial Number" placeholder="Optional" />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <Input label="Purchase Date" type="date" />
            <Input label="Purchase Price" type="number" placeholder="$" />
            <Input label="Warranty Expiry" type="date" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Expected Lifespan (years)" type="number" defaultValue="10" />
            <Select
              label="Condition *"
              options={[
                { value: 'excellent', label: 'Excellent' },
                { value: 'good', label: 'Good' },
                { value: 'fair', label: 'Fair' },
                { value: 'poor', label: 'Poor' },
              ]}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
            <textarea className="w-full p-2 border rounded-lg" rows={2} />
          </div>
          <ModalFooter>
            <Button variant="outline" onClick={() => setShowApplianceModal(false)}>Cancel</Button>
            <Button>Add Appliance</Button>
          </ModalFooter>
        </div>
      </Modal>

      {/* Service Modal */}
      <Modal 
        isOpen={showServiceModal} 
        onClose={() => { setShowServiceModal(false); setSelectedAppliance(null); }}
        title="Record Service"
      >
        {selectedAppliance && (
          <div className="space-y-4">
            <div className="p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{getTypeIcon(selectedAppliance.type)}</span>
                <div>
                  <p className="font-medium">{selectedAppliance.brand} {selectedAppliance.model}</p>
                  <p className="text-sm text-gray-500">
                    {selectedAppliance.property_name} - Unit {selectedAppliance.unit_number}
                  </p>
                </div>
              </div>
            </div>

            <Input label="Service Date *" type="date" defaultValue={new Date().toISOString().split('T')[0]} />
            <Select
              label="Service Type *"
              options={[
                { value: 'routine', label: 'Routine Maintenance' },
                { value: 'repair', label: 'Repair' },
                { value: 'inspection', label: 'Inspection' },
                { value: 'replacement', label: 'Part Replacement' },
              ]}
            />
            <Input label="Cost" type="number" placeholder="$" />
            <Input label="Performed By" placeholder="Technician or vendor name" />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
              <textarea className="w-full p-2 border rounded-lg" rows={3} placeholder="Service details..." />
            </div>
            <Input label="Next Service Date" type="date" />

            <ModalFooter>
              <Button variant="outline" onClick={() => { setShowServiceModal(false); setSelectedAppliance(null); }}>Cancel</Button>
              <Button>Record Service</Button>
            </ModalFooter>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default ApplianceTrackingPage;
