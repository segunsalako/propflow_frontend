// Property Inspection Management
// src/features/inspections/InspectionsPage.tsx

import { useState, useEffect } from 'react';
import { PageHeader } from '../../components/layout/Layout';
import { Card, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Modal, ModalFooter } from '../../components/ui/Modal';
import { Tabs, TabList, Tab, TabPanel } from '../../components/ui/Tabs';
import { formatDate, formatRelativeTime } from '../../lib/utils';

interface Inspection {
  id: string;
  type: 'move_in' | 'move_out' | 'routine' | 'annual' | 'pre_lease' | 'drive_by';
  property_id: string;
  property_name: string;
  unit_id?: string;
  unit_number?: string;
  scheduled_date: string;
  completed_date?: string;
  inspector: string;
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  overall_condition: 'excellent' | 'good' | 'fair' | 'poor' | null;
  items_flagged: number;
  photos_count: number;
  tenant_name?: string;
  notes: string;
}

interface InspectionTemplate {
  id: string;
  name: string;
  type: string;
  sections: Array<{
    name: string;
    items: Array<{
      name: string;
      type: 'condition' | 'yes_no' | 'text' | 'photo';
    }>;
  }>;
}

interface InspectionItem {
  id: string;
  section: string;
  item: string;
  condition: 'excellent' | 'good' | 'fair' | 'poor' | 'na';
  notes: string;
  photos: string[];
  flagged: boolean;
}

export function InspectionsPage() {
  const [activeTab, setActiveTab] = useState('upcoming');
  const [inspections, setInspections] = useState<Inspection[]>([]);
  const [templates, setTemplates] = useState<InspectionTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [selectedInspection, setSelectedInspection] = useState<Inspection | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setInspections([
        {
          id: '1',
          type: 'move_in',
          property_id: '1',
          property_name: 'Sunset Apartments',
          unit_id: '1',
          unit_number: '203',
          scheduled_date: '2026-01-15T10:00:00',
          inspector: 'Jane Admin',
          status: 'scheduled',
          overall_condition: null,
          items_flagged: 0,
          photos_count: 0,
          tenant_name: 'Sarah Johnson',
          notes: 'New tenant move-in inspection',
        },
        {
          id: '2',
          type: 'routine',
          property_id: '1',
          property_name: 'Sunset Apartments',
          unit_id: '2',
          unit_number: '105',
          scheduled_date: '2026-01-16T14:00:00',
          inspector: 'Jane Admin',
          status: 'scheduled',
          overall_condition: null,
          items_flagged: 0,
          photos_count: 0,
          tenant_name: 'Mike Brown',
          notes: 'Annual routine inspection',
        },
        {
          id: '3',
          type: 'move_out',
          property_id: '2',
          property_name: 'Parkview Residences',
          unit_id: '3',
          unit_number: '302',
          scheduled_date: '2026-01-10T11:00:00',
          completed_date: '2026-01-10T12:30:00',
          inspector: 'Jane Admin',
          status: 'completed',
          overall_condition: 'good',
          items_flagged: 3,
          photos_count: 24,
          tenant_name: 'Tom Wilson',
          notes: 'Minor wear noted, deposit deductions recommended',
        },
        {
          id: '4',
          type: 'annual',
          property_id: '1',
          property_name: 'Sunset Apartments',
          scheduled_date: '2026-01-20T09:00:00',
          inspector: 'Jane Admin',
          status: 'scheduled',
          overall_condition: null,
          items_flagged: 0,
          photos_count: 0,
          notes: 'Full property annual inspection',
        },
        {
          id: '5',
          type: 'drive_by',
          property_id: '3',
          property_name: 'Downtown Lofts',
          scheduled_date: '2026-01-08T08:00:00',
          completed_date: '2026-01-08T08:45:00',
          inspector: 'Property Manager',
          status: 'completed',
          overall_condition: 'excellent',
          items_flagged: 0,
          photos_count: 8,
          notes: 'Exterior and common areas look great',
        },
      ]);

      setTemplates([
        {
          id: '1',
          name: 'Move-In / Move-Out Inspection',
          type: 'move_in',
          sections: [
            {
              name: 'Living Room',
              items: [
                { name: 'Walls & Ceiling', type: 'condition' },
                { name: 'Flooring', type: 'condition' },
                { name: 'Windows', type: 'condition' },
                { name: 'Light Fixtures', type: 'condition' },
                { name: 'Outlets & Switches', type: 'yes_no' },
                { name: 'HVAC Vents', type: 'condition' },
              ],
            },
            {
              name: 'Kitchen',
              items: [
                { name: 'Countertops', type: 'condition' },
                { name: 'Cabinets', type: 'condition' },
                { name: 'Sink & Faucet', type: 'condition' },
                { name: 'Refrigerator', type: 'condition' },
                { name: 'Stove/Oven', type: 'condition' },
                { name: 'Dishwasher', type: 'condition' },
                { name: 'Microwave', type: 'condition' },
                { name: 'Garbage Disposal', type: 'yes_no' },
              ],
            },
            {
              name: 'Bathroom(s)',
              items: [
                { name: 'Toilet', type: 'condition' },
                { name: 'Sink & Vanity', type: 'condition' },
                { name: 'Tub/Shower', type: 'condition' },
                { name: 'Tile & Grout', type: 'condition' },
                { name: 'Mirror', type: 'condition' },
                { name: 'Exhaust Fan', type: 'yes_no' },
              ],
            },
            {
              name: 'Bedroom(s)',
              items: [
                { name: 'Walls & Ceiling', type: 'condition' },
                { name: 'Flooring', type: 'condition' },
                { name: 'Closet', type: 'condition' },
                { name: 'Windows', type: 'condition' },
                { name: 'Light Fixtures', type: 'condition' },
              ],
            },
            {
              name: 'Exterior/Other',
              items: [
                { name: 'Entry Door', type: 'condition' },
                { name: 'Patio/Balcony', type: 'condition' },
                { name: 'Parking Space', type: 'condition' },
                { name: 'Storage Unit', type: 'condition' },
                { name: 'Keys Provided', type: 'yes_no' },
              ],
            },
          ],
        },
        {
          id: '2',
          name: 'Routine Property Inspection',
          type: 'routine',
          sections: [
            {
              name: 'General Condition',
              items: [
                { name: 'Overall Cleanliness', type: 'condition' },
                { name: 'Signs of Damage', type: 'yes_no' },
                { name: 'Lease Violations', type: 'yes_no' },
                { name: 'Unauthorized Occupants', type: 'yes_no' },
                { name: 'Pet Policy Compliance', type: 'yes_no' },
              ],
            },
            {
              name: 'Safety',
              items: [
                { name: 'Smoke Detectors Working', type: 'yes_no' },
                { name: 'CO Detectors Working', type: 'yes_no' },
                { name: 'Fire Extinguisher Present', type: 'yes_no' },
                { name: 'No Blocked Exits', type: 'yes_no' },
              ],
            },
            {
              name: 'Maintenance Needs',
              items: [
                { name: 'HVAC Filter Status', type: 'condition' },
                { name: 'Plumbing Leaks', type: 'yes_no' },
                { name: 'Electrical Issues', type: 'yes_no' },
                { name: 'Appliance Condition', type: 'condition' },
              ],
            },
          ],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getTypeIcon = (type: Inspection['type']) => {
    const icons = {
      move_in: '📥',
      move_out: '📤',
      routine: '🔍',
      annual: '📅',
      pre_lease: '🔑',
      drive_by: '🚗',
    };
    return icons[type];
  };

  const getTypeLabel = (type: Inspection['type']) => {
    const labels = {
      move_in: 'Move-In',
      move_out: 'Move-Out',
      routine: 'Routine',
      annual: 'Annual',
      pre_lease: 'Pre-Lease',
      drive_by: 'Drive-By',
    };
    return labels[type];
  };

  const upcomingInspections = inspections.filter(i => i.status === 'scheduled' || i.status === 'in_progress');
  const completedInspections = inspections.filter(i => i.status === 'completed');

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
        title="Inspections"
        description="Property and unit inspection management"
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setShowTemplateModal(true)}>
              Manage Templates
            </Button>
            <Button onClick={() => setShowScheduleModal(true)}>
              + Schedule Inspection
            </Button>
          </div>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Card className="text-center">
          <p className="text-sm text-gray-500">Scheduled</p>
          <p className="text-2xl font-bold text-blue-600">{upcomingInspections.length}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Completed (30d)</p>
          <p className="text-2xl font-bold text-green-600">{completedInspections.length}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Items Flagged</p>
          <p className="text-2xl font-bold text-yellow-600">
            {inspections.reduce((sum, i) => sum + i.items_flagged, 0)}
          </p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Photos Taken</p>
          <p className="text-2xl font-bold text-gray-900">
            {inspections.reduce((sum, i) => sum + i.photos_count, 0)}
          </p>
        </Card>
      </div>

      <Tabs value={activeTab} onChange={setActiveTab}>
        <TabList>
          <Tab value="upcoming">Upcoming ({upcomingInspections.length})</Tab>
          <Tab value="completed">Completed</Tab>
          <Tab value="templates">Templates</Tab>
          <Tab value="reports">Reports</Tab>
        </TabList>

        {/* Upcoming Inspections */}
        <TabPanel value="upcoming">
          <Card>
            <CardHeader title="Scheduled Inspections" />
            <div className="space-y-4">
              {upcomingInspections.length === 0 ? (
                <p className="text-center text-gray-500 py-8">No upcoming inspections</p>
              ) : (
                upcomingInspections.map((inspection) => (
                  <div key={inspection.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                    <div className="flex items-center gap-4">
                      <div className="text-3xl">{getTypeIcon(inspection.type)}</div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold">{getTypeLabel(inspection.type)} Inspection</h4>
                          <Badge variant="info">{inspection.status}</Badge>
                        </div>
                        <p className="text-sm text-gray-600">
                          {inspection.property_name}
                          {inspection.unit_number && ` - Unit ${inspection.unit_number}`}
                        </p>
                        {inspection.tenant_name && (
                          <p className="text-sm text-gray-500">Tenant: {inspection.tenant_name}</p>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">{formatDate(inspection.scheduled_date)}</p>
                      <p className="text-sm text-gray-500">
                        {new Date(inspection.scheduled_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                      <p className="text-sm text-gray-400">{inspection.inspector}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">Reschedule</Button>
                      <Button size="sm" onClick={() => setSelectedInspection(inspection)}>
                        Start
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
        </TabPanel>

        {/* Completed Inspections */}
        <TabPanel value="completed">
          <Card>
            <CardHeader 
              title="Completed Inspections"
              action={
                <div className="flex gap-2">
                  <Select
                    options={[
                      { value: 'all', label: 'All Types' },
                      { value: 'move_in', label: 'Move-In' },
                      { value: 'move_out', label: 'Move-Out' },
                      { value: 'routine', label: 'Routine' },
                      { value: 'annual', label: 'Annual' },
                    ]}
                    className="w-32"
                  />
                  <Input type="date" className="w-36" />
                </div>
              }
            />
            <div className="space-y-4">
              {completedInspections.map((inspection) => (
                <div key={inspection.id} className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{getTypeIcon(inspection.type)}</span>
                      <div>
                        <h4 className="font-semibold">{getTypeLabel(inspection.type)} Inspection</h4>
                        <p className="text-sm text-gray-600">
                          {inspection.property_name}
                          {inspection.unit_number && ` - Unit ${inspection.unit_number}`}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge 
                        variant={
                          inspection.overall_condition === 'excellent' ? 'success' :
                          inspection.overall_condition === 'good' ? 'info' :
                          inspection.overall_condition === 'fair' ? 'warning' : 'danger'
                        }
                      >
                        {inspection.overall_condition?.toUpperCase()}
                      </Badge>
                      <Button variant="outline" size="sm">View Report</Button>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-gray-500">Completed</p>
                      <p className="font-medium">{formatDate(inspection.completed_date!)}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Inspector</p>
                      <p className="font-medium">{inspection.inspector}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Items Flagged</p>
                      <p className={`font-medium ${inspection.items_flagged > 0 ? 'text-yellow-600' : 'text-green-600'}`}>
                        {inspection.items_flagged}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-500">Photos</p>
                      <p className="font-medium">{inspection.photos_count}</p>
                    </div>
                  </div>
                  
                  {inspection.notes && (
                    <p className="mt-3 text-sm text-gray-600 bg-gray-50 p-2 rounded">
                      📝 {inspection.notes}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </Card>
        </TabPanel>

        {/* Templates */}
        <TabPanel value="templates">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {templates.map((template) => (
              <Card key={template.id}>
                <CardHeader 
                  title={template.name}
                  action={<Button variant="ghost" size="sm">Edit</Button>}
                />
                <div className="space-y-3">
                  {template.sections.map((section, i) => (
                    <div key={i} className="p-3 bg-gray-50 rounded-lg">
                      <h4 className="font-medium text-sm mb-2">{section.name}</h4>
                      <div className="flex flex-wrap gap-1">
                        {section.items.map((item, j) => (
                          <span key={j} className="text-xs bg-white px-2 py-1 rounded border">
                            {item.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex justify-between items-center text-sm text-gray-500">
                  <span>{template.sections.reduce((sum, s) => sum + s.items.length, 0)} items total</span>
                  <Button variant="outline" size="sm">Use Template</Button>
                </div>
              </Card>
            ))}
            
            <Card className="flex items-center justify-center min-h-[200px] border-2 border-dashed">
              <Button variant="outline" onClick={() => setShowTemplateModal(true)}>
                + Create New Template
              </Button>
            </Card>
          </div>
        </TabPanel>

        {/* Reports */}
        <TabPanel value="reports">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { name: 'Inspection Summary', desc: 'Overview of all inspections', icon: '📊' },
              { name: 'Condition Report', desc: 'Property condition trends', icon: '📈' },
              { name: 'Flagged Items', desc: 'All items needing attention', icon: '⚠️' },
              { name: 'Move-In/Move-Out Comparison', desc: 'Compare unit condition', icon: '🔄' },
              { name: 'Inspector Activity', desc: 'Inspections by team member', icon: '👤' },
              { name: 'Photo Gallery', desc: 'All inspection photos', icon: '📷' },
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

      {/* Schedule Inspection Modal */}
      <Modal
        isOpen={showScheduleModal}
        onClose={() => setShowScheduleModal(false)}
        title="Schedule Inspection"
      >
        <div className="space-y-4">
          <Select
            label="Inspection Type *"
            options={[
              { value: 'move_in', label: 'Move-In Inspection' },
              { value: 'move_out', label: 'Move-Out Inspection' },
              { value: 'routine', label: 'Routine Inspection' },
              { value: 'annual', label: 'Annual Property Inspection' },
              { value: 'pre_lease', label: 'Pre-Lease Inspection' },
              { value: 'drive_by', label: 'Drive-By Inspection' },
            ]}
          />
          <Select
            label="Property *"
            options={[
              { value: '', label: 'Select property...' },
              { value: '1', label: 'Sunset Apartments' },
              { value: '2', label: 'Parkview Residences' },
              { value: '3', label: 'Downtown Lofts' },
            ]}
          />
          <Select
            label="Unit (optional)"
            options={[
              { value: '', label: 'Entire Property' },
              { value: '1', label: 'Unit 101' },
              { value: '2', label: 'Unit 102' },
              { value: '3', label: 'Unit 103' },
            ]}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Date *" type="date" />
            <Input label="Time *" type="time" />
          </div>
          <Select
            label="Inspector *"
            options={[
              { value: '', label: 'Select inspector...' },
              { value: '1', label: 'Jane Admin' },
              { value: '2', label: 'Property Manager' },
              { value: '3', label: 'Maintenance Tech' },
            ]}
          />
          <Select
            label="Template"
            options={[
              { value: '', label: 'Select template...' },
              ...templates.map(t => ({ value: t.id, label: t.name }))
            ]}
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
            <textarea className="w-full p-2 border rounded-lg" rows={2} />
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" id="notify" className="rounded" />
            <label htmlFor="notify" className="text-sm">Notify tenant of inspection</label>
          </div>
          <ModalFooter>
            <Button variant="outline" onClick={() => setShowScheduleModal(false)}>Cancel</Button>
            <Button>Schedule Inspection</Button>
          </ModalFooter>
        </div>
      </Modal>

      {/* Inspection Detail / Conduct Inspection Modal */}
      <Modal
        isOpen={!!selectedInspection}
        onClose={() => setSelectedInspection(null)}
        title={`${getTypeLabel(selectedInspection?.type || 'routine')} Inspection`}
        size="xl"
      >
        {selectedInspection && (
          <InspectionForm 
            inspection={selectedInspection}
            template={templates[0]}
            onClose={() => setSelectedInspection(null)}
          />
        )}
      </Modal>
    </div>
  );
}

function InspectionForm({ inspection, template, onClose }: { 
  inspection: Inspection; 
  template: InspectionTemplate;
  onClose: () => void;
}) {
  const [activeSection, setActiveSection] = useState(0);
  const [items, setItems] = useState<Record<string, { condition: string; notes: string; flagged: boolean }>>({});

  const updateItem = (itemName: string, field: string, value: any) => {
    setItems(prev => ({
      ...prev,
      [itemName]: {
        ...prev[itemName],
        [field]: value,
      }
    }));
  };

  return (
    <div>
      <div className="bg-gray-50 p-4 rounded-lg mb-4">
        <div className="grid grid-cols-3 gap-4 text-sm">
          <div>
            <p className="text-gray-500">Property</p>
            <p className="font-medium">{inspection.property_name}</p>
          </div>
          <div>
            <p className="text-gray-500">Unit</p>
            <p className="font-medium">{inspection.unit_number || 'Full Property'}</p>
          </div>
          <div>
            <p className="text-gray-500">Tenant</p>
            <p className="font-medium">{inspection.tenant_name || '—'}</p>
          </div>
        </div>
      </div>

      {/* Section Tabs */}
      <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
        {template.sections.map((section, i) => (
          <button
            key={i}
            onClick={() => setActiveSection(i)}
            className={`px-4 py-2 rounded-lg whitespace-nowrap ${
              activeSection === i
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {section.name}
          </button>
        ))}
      </div>

      {/* Current Section Items */}
      <div className="space-y-4 max-h-[400px] overflow-y-auto">
        {template.sections[activeSection].items.map((item, i) => (
          <div key={i} className="p-4 border rounded-lg">
            <div className="flex items-center justify-between mb-3">
              <span className="font-medium">{item.name}</span>
              <label className="flex items-center gap-2 text-sm">
                <input 
                  type="checkbox"
                  checked={items[item.name]?.flagged || false}
                  onChange={(e) => updateItem(item.name, 'flagged', e.target.checked)}
                  className="rounded text-yellow-500"
                />
                <span className="text-yellow-600">Flag for attention</span>
              </label>
            </div>
            
            {item.type === 'condition' && (
              <div className="flex gap-2 mb-3">
                {['excellent', 'good', 'fair', 'poor', 'na'].map((cond) => (
                  <button
                    key={cond}
                    onClick={() => updateItem(item.name, 'condition', cond)}
                    className={`px-3 py-1 rounded text-sm ${
                      items[item.name]?.condition === cond
                        ? cond === 'excellent' ? 'bg-green-600 text-white' :
                          cond === 'good' ? 'bg-blue-600 text-white' :
                          cond === 'fair' ? 'bg-yellow-500 text-white' :
                          cond === 'poor' ? 'bg-red-600 text-white' :
                          'bg-gray-600 text-white'
                        : 'bg-gray-100 hover:bg-gray-200'
                    }`}
                  >
                    {cond === 'na' ? 'N/A' : cond.charAt(0).toUpperCase() + cond.slice(1)}
                  </button>
                ))}
              </div>
            )}
            
            {item.type === 'yes_no' && (
              <div className="flex gap-2 mb-3">
                <button
                  onClick={() => updateItem(item.name, 'condition', 'yes')}
                  className={`px-4 py-1 rounded text-sm ${
                    items[item.name]?.condition === 'yes'
                      ? 'bg-green-600 text-white'
                      : 'bg-gray-100 hover:bg-gray-200'
                  }`}
                >
                  Yes
                </button>
                <button
                  onClick={() => updateItem(item.name, 'condition', 'no')}
                  className={`px-4 py-1 rounded text-sm ${
                    items[item.name]?.condition === 'no'
                      ? 'bg-red-600 text-white'
                      : 'bg-gray-100 hover:bg-gray-200'
                  }`}
                >
                  No
                </button>
              </div>
            )}

            <div className="flex gap-2">
              <Input
                placeholder="Add notes..."
                value={items[item.name]?.notes || ''}
                onChange={(e) => updateItem(item.name, 'notes', e.target.value)}
                className="flex-1"
              />
              <Button variant="outline" size="sm">📷 Photo</Button>
            </div>
          </div>
        ))}
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between mt-6 pt-4 border-t">
        <div className="text-sm text-gray-500">
          Section {activeSection + 1} of {template.sections.length}
        </div>
        <div className="flex gap-2">
          {activeSection > 0 && (
            <Button variant="outline" onClick={() => setActiveSection(activeSection - 1)}>
              ← Previous
            </Button>
          )}
          {activeSection < template.sections.length - 1 ? (
            <Button onClick={() => setActiveSection(activeSection + 1)}>
              Next →
            </Button>
          ) : (
            <Button onClick={onClose}>
              Complete Inspection
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

export default InspectionsPage;
