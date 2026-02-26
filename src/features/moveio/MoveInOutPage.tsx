// Move-in / Move-out Management
// src/features/moveio/MoveInOutPage.tsx

import { useState, useEffect } from 'react';
import { PageHeader } from '../../components/layout/Layout';
import { Card, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Modal, ModalFooter } from '../../components/ui/Modal';
import { Tabs, TabList, Tab, TabPanel } from '../../components/ui/Tabs';
import { Avatar } from '../../components/ui/Avatar';
import { formatCurrency, formatDate } from '../../lib/utils';

interface MoveEvent {
  id: string;
  type: 'move_in' | 'move_out';
  tenant_name: string;
  tenant_email: string;
  tenant_phone: string;
  property_name: string;
  unit_number: string;
  scheduled_date: string;
  scheduled_time?: string;
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  checklist_progress: number;
  deposit_amount?: number;
  deposit_status?: 'pending' | 'collected' | 'refunded' | 'partial_refund';
  refund_amount?: number;
  deductions?: Array<{ item: string; amount: number; reason: string }>;
  key_status?: 'pending' | 'received' | 'returned';
  utility_transfer?: boolean;
  inspection_completed?: boolean;
  notes?: string;
  created_at: string;
}

interface ChecklistItem {
  id: string;
  category: string;
  item: string;
  required: boolean;
  completed: boolean;
  completed_by?: string;
  completed_at?: string;
  notes?: string;
}

export function MoveInOutPage() {
  const [activeTab, setActiveTab] = useState('upcoming');
  const [events, setEvents] = useState<MoveEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [showEventModal, setShowEventModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<MoveEvent | null>(null);
  const [showChecklistModal, setShowChecklistModal] = useState(false);

  const [checklist, setChecklist] = useState<ChecklistItem[]>([
    // Move-In Checklist
    { id: '1', category: 'Pre-Move', item: 'Lease signed and fully executed', required: true, completed: false },
    { id: '2', category: 'Pre-Move', item: 'Security deposit collected', required: true, completed: false },
    { id: '3', category: 'Pre-Move', item: 'First month rent collected', required: true, completed: false },
    { id: '4', category: 'Pre-Move', item: 'Renters insurance verified', required: true, completed: false },
    { id: '5', category: 'Pre-Move', item: 'Utility transfer instructions sent', required: false, completed: false },
    { id: '6', category: 'Unit Prep', item: 'Unit professionally cleaned', required: true, completed: false },
    { id: '7', category: 'Unit Prep', item: 'Carpet cleaned/replaced', required: false, completed: false },
    { id: '8', category: 'Unit Prep', item: 'Walls painted/touched up', required: false, completed: false },
    { id: '9', category: 'Unit Prep', item: 'All appliances tested', required: true, completed: false },
    { id: '10', category: 'Unit Prep', item: 'Smoke/CO detectors checked', required: true, completed: false },
    { id: '11', category: 'Unit Prep', item: 'Locks changed/rekeyed', required: true, completed: false },
    { id: '12', category: 'Move-In Day', item: 'Move-in inspection completed', required: true, completed: false },
    { id: '13', category: 'Move-In Day', item: 'Keys issued to tenant', required: true, completed: false },
    { id: '14', category: 'Move-In Day', item: 'Parking pass/fob issued', required: false, completed: false },
    { id: '15', category: 'Move-In Day', item: 'Welcome packet provided', required: false, completed: false },
    { id: '16', category: 'Post-Move', item: 'Tenant portal access verified', required: false, completed: false },
    { id: '17', category: 'Post-Move', item: 'Autopay setup discussed', required: false, completed: false },
  ]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setEvents([
        {
          id: '1',
          type: 'move_in',
          tenant_name: 'Sarah Johnson',
          tenant_email: 'sarah@email.com',
          tenant_phone: '(415) 555-1234',
          property_name: 'Sunset Apartments',
          unit_number: '203',
          scheduled_date: '2026-01-15',
          scheduled_time: '10:00',
          status: 'scheduled',
          checklist_progress: 65,
          deposit_amount: 3400,
          deposit_status: 'collected',
          key_status: 'pending',
          utility_transfer: false,
          inspection_completed: false,
          created_at: '2026-01-08',
        },
        {
          id: '2',
          type: 'move_out',
          tenant_name: 'Mike Brown',
          tenant_email: 'mike@email.com',
          tenant_phone: '(415) 555-2345',
          property_name: 'Parkview Residences',
          unit_number: '105',
          scheduled_date: '2026-01-18',
          scheduled_time: '14:00',
          status: 'scheduled',
          checklist_progress: 30,
          deposit_amount: 2900,
          deposit_status: 'pending',
          key_status: 'pending',
          utility_transfer: true,
          inspection_completed: false,
          created_at: '2025-12-20',
        },
        {
          id: '3',
          type: 'move_out',
          tenant_name: 'Emily Chen',
          tenant_email: 'emily@email.com',
          tenant_phone: '(415) 555-3456',
          property_name: 'Downtown Lofts',
          unit_number: '401',
          scheduled_date: '2026-01-10',
          status: 'completed',
          checklist_progress: 100,
          deposit_amount: 4200,
          deposit_status: 'partial_refund',
          refund_amount: 3850,
          deductions: [
            { item: 'Carpet cleaning', amount: 200, reason: 'Pet stains' },
            { item: 'Wall repair', amount: 150, reason: 'Multiple holes from hanging items' },
          ],
          key_status: 'returned',
          utility_transfer: true,
          inspection_completed: true,
          created_at: '2025-12-01',
        },
        {
          id: '4',
          type: 'move_in',
          tenant_name: 'Tom Wilson',
          tenant_email: 'tom@email.com',
          tenant_phone: '(415) 555-4567',
          property_name: 'Sunset Apartments',
          unit_number: '101',
          scheduled_date: '2026-01-08',
          status: 'completed',
          checklist_progress: 100,
          deposit_amount: 2200,
          deposit_status: 'collected',
          key_status: 'received',
          utility_transfer: true,
          inspection_completed: true,
          created_at: '2025-12-15',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const upcomingEvents = events.filter(e => e.status === 'scheduled' || e.status === 'in_progress');
  const completedEvents = events.filter(e => e.status === 'completed');
  const moveInsThisMonth = events.filter(e => e.type === 'move_in').length;
  const moveOutsThisMonth = events.filter(e => e.type === 'move_out').length;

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
        title="Move-In / Move-Out"
        description="Manage tenant transitions and checklists"
        actions={
          <Button onClick={() => setShowEventModal(true)}>
            + Schedule Move
          </Button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Card className="text-center">
          <p className="text-sm text-gray-500">Upcoming</p>
          <p className="text-2xl font-bold text-blue-600">{upcomingEvents.length}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Move-Ins (MTD)</p>
          <p className="text-2xl font-bold text-green-600">{moveInsThisMonth}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Move-Outs (MTD)</p>
          <p className="text-2xl font-bold text-yellow-600">{moveOutsThisMonth}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Deposits Pending</p>
          <p className="text-2xl font-bold">
            {formatCurrency(events.filter(e => e.deposit_status === 'pending').reduce((sum, e) => sum + (e.deposit_amount || 0), 0))}
          </p>
        </Card>
      </div>

      <Tabs value={activeTab} onChange={setActiveTab}>
        <TabList>
          <Tab value="upcoming">Upcoming ({upcomingEvents.length})</Tab>
          <Tab value="completed">Completed</Tab>
          <Tab value="deposits">Deposit Tracking</Tab>
          <Tab value="templates">Checklists</Tab>
        </TabList>

        {/* Upcoming Tab */}
        <TabPanel value="upcoming">
          <div className="space-y-4">
            {upcomingEvents.length === 0 ? (
              <Card className="text-center py-12">
                <span className="text-4xl">📅</span>
                <h4 className="font-medium mt-4">No Upcoming Moves</h4>
                <p className="text-gray-500">Schedule a move-in or move-out to get started.</p>
              </Card>
            ) : (
              upcomingEvents.map((event) => (
                <Card key={event.id}>
                  <div className="flex items-start gap-4">
                    <div className={`w-14 h-14 rounded-lg flex items-center justify-center ${
                      event.type === 'move_in' ? 'bg-green-100' : 'bg-yellow-100'
                    }`}>
                      <span className="text-2xl">{event.type === 'move_in' ? '📦' : '🚚'}</span>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-semibold">{event.tenant_name}</h4>
                        <Badge variant={event.type === 'move_in' ? 'success' : 'warning'}>
                          {event.type === 'move_in' ? 'Move-In' : 'Move-Out'}
                        </Badge>
                        <Badge variant={event.status === 'in_progress' ? 'info' : 'gray'}>
                          {event.status.replace('_', ' ')}
                        </Badge>
                      </div>
                      <p className="text-gray-600">
                        {event.property_name} - Unit {event.unit_number}
                      </p>
                      <p className="text-sm text-gray-500 mt-1">
                        📅 {formatDate(event.scheduled_date)} {event.scheduled_time && `at ${event.scheduled_time}`}
                      </p>
                      
                      {/* Progress */}
                      <div className="mt-3">
                        <div className="flex items-center justify-between text-sm mb-1">
                          <span className="text-gray-500">Checklist Progress</span>
                          <span className="font-medium">{event.checklist_progress}%</span>
                        </div>
                        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${
                              event.checklist_progress === 100 ? 'bg-green-500' :
                              event.checklist_progress >= 50 ? 'bg-blue-500' : 'bg-yellow-500'
                            }`}
                            style={{ width: `${event.checklist_progress}%` }}
                          />
                        </div>
                      </div>

                      {/* Quick Status */}
                      <div className="flex items-center gap-4 mt-3 text-sm">
                        <span className={event.deposit_status === 'collected' ? 'text-green-600' : 'text-yellow-600'}>
                          💰 Deposit: {event.deposit_status}
                        </span>
                        <span className={event.key_status === 'received' || event.key_status === 'returned' ? 'text-green-600' : 'text-yellow-600'}>
                          🔑 Keys: {event.key_status}
                        </span>
                        <span className={event.inspection_completed ? 'text-green-600' : 'text-gray-400'}>
                          🔍 Inspection: {event.inspection_completed ? 'Done' : 'Pending'}
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      <Button size="sm" onClick={() => {
                        setSelectedEvent(event);
                        setShowChecklistModal(true);
                      }}>
                        View Checklist
                      </Button>
                      <Button variant="outline" size="sm">
                        Contact Tenant
                      </Button>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        </TabPanel>

        {/* Completed Tab */}
        <TabPanel value="completed">
          <Card>
            <CardHeader title="Completed Moves" />
            <table className="w-full">
              <thead>
                <tr className="text-left text-sm text-gray-500 border-b">
                  <th className="pb-3 font-medium">Type</th>
                  <th className="pb-3 font-medium">Tenant</th>
                  <th className="pb-3 font-medium">Property / Unit</th>
                  <th className="pb-3 font-medium">Date</th>
                  <th className="pb-3 font-medium">Deposit</th>
                  <th className="pb-3 font-medium"></th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {completedEvents.map((event) => (
                  <tr key={event.id} className="hover:bg-gray-50">
                    <td className="py-3">
                      <Badge variant={event.type === 'move_in' ? 'success' : 'warning'}>
                        {event.type === 'move_in' ? 'Move-In' : 'Move-Out'}
                      </Badge>
                    </td>
                    <td className="py-3">{event.tenant_name}</td>
                    <td className="py-3">{event.property_name} - Unit {event.unit_number}</td>
                    <td className="py-3">{formatDate(event.scheduled_date)}</td>
                    <td className="py-3">
                      {event.type === 'move_out' ? (
                        <div>
                          {event.deposit_status === 'partial_refund' ? (
                            <>
                              <p className="text-green-600">{formatCurrency(event.refund_amount || 0)} refunded</p>
                              <p className="text-xs text-gray-500">{formatCurrency((event.deposit_amount || 0) - (event.refund_amount || 0))} deducted</p>
                            </>
                          ) : event.deposit_status === 'refunded' ? (
                            <span className="text-green-600">{formatCurrency(event.deposit_amount || 0)} refunded</span>
                          ) : (
                            <span className="text-yellow-600">Pending</span>
                          )}
                        </div>
                      ) : (
                        <span className="text-green-600">{formatCurrency(event.deposit_amount || 0)} collected</span>
                      )}
                    </td>
                    <td className="py-3">
                      <Button variant="ghost" size="sm">View Details</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </TabPanel>

        {/* Deposits Tab */}
        <TabPanel value="deposits">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader title="Deposits Held" />
              <div className="space-y-3">
                {events.filter(e => e.deposit_status === 'collected' && e.type === 'move_in').map((event) => (
                  <div key={event.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">{event.tenant_name}</p>
                      <p className="text-sm text-gray-500">{event.property_name} - Unit {event.unit_number}</p>
                    </div>
                    <span className="font-bold">{formatCurrency(event.deposit_amount || 0)}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t flex justify-between">
                <span className="font-medium">Total Deposits Held</span>
                <span className="font-bold text-lg">
                  {formatCurrency(events.filter(e => e.deposit_status === 'collected').reduce((sum, e) => sum + (e.deposit_amount || 0), 0))}
                </span>
              </div>
            </Card>

            <Card>
              <CardHeader title="Pending Refunds" />
              <div className="space-y-3">
                {events.filter(e => e.type === 'move_out' && e.deposit_status === 'pending').map((event) => (
                  <div key={event.id} className="p-3 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <p className="font-medium">{event.tenant_name}</p>
                        <p className="text-sm text-gray-500">{event.property_name} - Unit {event.unit_number}</p>
                      </div>
                      <span className="font-bold">{formatCurrency(event.deposit_amount || 0)}</span>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" className="flex-1">Process Refund</Button>
                      <Button variant="outline" size="sm">Add Deduction</Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </TabPanel>

        {/* Templates Tab */}
        <TabPanel value="templates">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader title="Move-In Checklist Template" action={<Button size="sm" variant="outline">Edit</Button>} />
              <div className="space-y-4">
                {['Pre-Move', 'Unit Prep', 'Move-In Day', 'Post-Move'].map((category) => (
                  <div key={category}>
                    <h5 className="font-medium text-sm text-gray-500 mb-2">{category}</h5>
                    <div className="space-y-1">
                      {checklist.filter(item => item.category === category).map((item) => (
                        <div key={item.id} className="flex items-center gap-2 py-1">
                          <input type="checkbox" disabled className="rounded" />
                          <span className="text-sm">{item.item}</span>
                          {item.required && <Badge variant="info" size="sm">Required</Badge>}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card>
              <CardHeader title="Move-Out Checklist Template" action={<Button size="sm" variant="outline">Edit</Button>} />
              <div className="space-y-4">
                {[
                  { category: 'Pre-Move Out', items: ['30-day notice received', 'Move-out inspection scheduled', 'Final utility read scheduled', 'Forwarding address collected'] },
                  { category: 'Move-Out Day', items: ['Final walk-through completed', 'Keys returned', 'Parking pass/fob returned', 'Unit photos taken'] },
                  { category: 'Post-Move Out', items: ['Security deposit disposition prepared', 'Damage assessment completed', 'Cleaning scheduled', 'Repairs scheduled'] },
                  { category: 'Deposit Return', items: ['Deductions documented', 'Refund calculated', 'Check issued within 21 days', 'Itemized statement sent'] },
                ].map((section) => (
                  <div key={section.category}>
                    <h5 className="font-medium text-sm text-gray-500 mb-2">{section.category}</h5>
                    <div className="space-y-1">
                      {section.items.map((item, i) => (
                        <div key={i} className="flex items-center gap-2 py-1">
                          <input type="checkbox" disabled className="rounded" />
                          <span className="text-sm">{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </TabPanel>
      </Tabs>

      {/* Schedule Move Modal */}
      <Modal 
        isOpen={showEventModal} 
        onClose={() => setShowEventModal(false)}
        title="Schedule Move"
      >
        <div className="space-y-4">
          <div className="flex gap-4">
            <label className="flex-1 flex items-center gap-2 p-4 border rounded-lg cursor-pointer hover:border-green-300">
              <input type="radio" name="type" value="move_in" defaultChecked />
              <span className="text-2xl">📦</span>
              <span className="font-medium">Move-In</span>
            </label>
            <label className="flex-1 flex items-center gap-2 p-4 border rounded-lg cursor-pointer hover:border-yellow-300">
              <input type="radio" name="type" value="move_out" />
              <span className="text-2xl">🚚</span>
              <span className="font-medium">Move-Out</span>
            </label>
          </div>
          <Select
            label="Property *"
            options={[
              { value: '', label: 'Select property...' },
              { value: '1', label: 'Sunset Apartments' },
              { value: '2', label: 'Parkview Residences' },
            ]}
          />
          <Select
            label="Unit *"
            options={[
              { value: '', label: 'Select unit...' },
              { value: '101', label: 'Unit 101' },
              { value: '203', label: 'Unit 203' },
            ]}
          />
          <Input label="Tenant Name *" placeholder="Full name" />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Email" type="email" />
            <Input label="Phone" type="tel" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Scheduled Date *" type="date" />
            <Input label="Time" type="time" />
          </div>
          <Input label="Security Deposit" type="number" placeholder="$" />
          <ModalFooter>
            <Button variant="outline" onClick={() => setShowEventModal(false)}>Cancel</Button>
            <Button>Schedule Move</Button>
          </ModalFooter>
        </div>
      </Modal>

      {/* Checklist Modal */}
      <Modal 
        isOpen={showChecklistModal} 
        onClose={() => { setShowChecklistModal(false); setSelectedEvent(null); }}
        title={selectedEvent ? `${selectedEvent.type === 'move_in' ? 'Move-In' : 'Move-Out'} Checklist` : 'Checklist'}
        size="lg"
      >
        {selectedEvent && (
          <div>
            <div className="p-3 bg-gray-50 rounded-lg mb-4">
              <div className="flex items-center gap-3">
                <Avatar name={selectedEvent.tenant_name} />
                <div>
                  <p className="font-medium">{selectedEvent.tenant_name}</p>
                  <p className="text-sm text-gray-500">
                    {selectedEvent.property_name} - Unit {selectedEvent.unit_number}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-4 max-h-96 overflow-y-auto">
              {['Pre-Move', 'Unit Prep', 'Move-In Day', 'Post-Move'].map((category) => (
                <div key={category}>
                  <h5 className="font-medium text-sm text-gray-500 mb-2">{category}</h5>
                  <div className="space-y-2">
                    {checklist.filter(item => item.category === category).map((item) => (
                      <label key={item.id} className="flex items-center gap-3 p-2 border rounded-lg cursor-pointer hover:bg-gray-50">
                        <input 
                          type="checkbox" 
                          checked={item.completed}
                          onChange={() => {
                            setChecklist(prev => prev.map(i => 
                              i.id === item.id ? { ...i, completed: !i.completed } : i
                            ));
                          }}
                          className="rounded"
                        />
                        <span className={item.completed ? 'line-through text-gray-400' : ''}>
                          {item.item}
                        </span>
                        {item.required && !item.completed && (
                          <Badge variant="danger" size="sm">Required</Badge>
                        )}
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <ModalFooter>
              <Button variant="outline" onClick={() => { setShowChecklistModal(false); setSelectedEvent(null); }}>
                Close
              </Button>
              <Button>Save Progress</Button>
            </ModalFooter>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default MoveInOutPage;
