// Preventive Maintenance Scheduling
// src/features/preventive/PreventiveMaintenancePage.tsx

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

interface MaintenanceSchedule {
  id: string;
  name: string;
  description: string;
  category: 'hvac' | 'plumbing' | 'electrical' | 'exterior' | 'interior' | 'safety' | 'landscaping' | 'pest_control';
  frequency: 'monthly' | 'quarterly' | 'biannual' | 'annual';
  property_id?: string;
  property_name?: string;
  scope: 'all' | 'property' | 'unit_type';
  estimated_cost: number;
  estimated_duration: number;
  vendor_id?: string;
  vendor_name?: string;
  last_completed?: string;
  next_due: string;
  status: 'on_schedule' | 'due_soon' | 'overdue' | 'in_progress';
  checklist: string[];
}

interface ScheduledTask {
  id: string;
  schedule_id: string;
  schedule_name: string;
  property_name: string;
  unit?: string;
  due_date: string;
  assigned_to?: string;
  status: 'pending' | 'in_progress' | 'completed' | 'skipped';
  completed_date?: string;
  actual_cost?: number;
  notes?: string;
}

export function PreventiveMaintenancePage() {
  const [activeTab, setActiveTab] = useState('schedules');
  const [schedules, setSchedules] = useState<MaintenanceSchedule[]>([]);
  const [tasks, setTasks] = useState<ScheduledTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState<MaintenanceSchedule | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setSchedules([
        {
          id: '1',
          name: 'HVAC Filter Replacement',
          description: 'Replace HVAC filters in all units',
          category: 'hvac',
          frequency: 'quarterly',
          scope: 'all',
          estimated_cost: 800,
          estimated_duration: 4,
          last_completed: '2025-10-15',
          next_due: '2026-01-15',
          status: 'due_soon',
          checklist: ['Remove old filter', 'Clean vent covers', 'Install new filter', 'Test airflow'],
        },
        {
          id: '2',
          name: 'Fire Safety Inspection',
          description: 'Inspect and test all fire safety equipment',
          category: 'safety',
          frequency: 'annual',
          scope: 'all',
          estimated_cost: 1500,
          estimated_duration: 8,
          vendor_name: 'ABC Fire Safety',
          last_completed: '2025-02-01',
          next_due: '2026-02-01',
          status: 'on_schedule',
          checklist: ['Test smoke detectors', 'Inspect fire extinguishers', 'Test alarm system', 'Check exit signs', 'Inspect sprinklers'],
        },
        {
          id: '3',
          name: 'Gutter Cleaning',
          description: 'Clean all gutters and downspouts',
          category: 'exterior',
          frequency: 'biannual',
          scope: 'all',
          estimated_cost: 600,
          estimated_duration: 6,
          vendor_name: 'Clean Gutters LLC',
          last_completed: '2025-06-01',
          next_due: '2025-12-01',
          status: 'overdue',
          checklist: ['Clear debris from gutters', 'Flush downspouts', 'Check for damage', 'Repair as needed'],
        },
        {
          id: '4',
          name: 'Pest Control Treatment',
          description: 'Quarterly pest control treatment',
          category: 'pest_control',
          frequency: 'quarterly',
          property_id: '1',
          property_name: 'Sunset Apartments',
          scope: 'property',
          estimated_cost: 450,
          estimated_duration: 3,
          vendor_name: 'Pest Away Services',
          last_completed: '2025-10-01',
          next_due: '2026-01-01',
          status: 'overdue',
          checklist: ['Exterior perimeter treatment', 'Common area treatment', 'Check for activity signs'],
        },
        {
          id: '5',
          name: 'Water Heater Flush',
          description: 'Flush water heaters to remove sediment',
          category: 'plumbing',
          frequency: 'annual',
          scope: 'all',
          estimated_cost: 1200,
          estimated_duration: 8,
          last_completed: '2025-03-15',
          next_due: '2026-03-15',
          status: 'on_schedule',
          checklist: ['Turn off heater', 'Connect hose', 'Drain tank', 'Flush until clear', 'Refill and restart'],
        },
        {
          id: '6',
          name: 'Parking Lot Seal Coating',
          description: 'Seal coat parking lot surfaces',
          category: 'exterior',
          frequency: 'biannual',
          property_id: '1',
          property_name: 'Sunset Apartments',
          scope: 'property',
          estimated_cost: 3500,
          estimated_duration: 16,
          vendor_name: 'Asphalt Pros',
          last_completed: '2025-05-01',
          next_due: '2026-05-01',
          status: 'on_schedule',
          checklist: ['Clean surface', 'Fill cracks', 'Apply sealant', 'Stripe lines'],
        },
      ]);

      setTasks([
        { id: '1', schedule_id: '1', schedule_name: 'HVAC Filter Replacement', property_name: 'Sunset Apartments', due_date: '2026-01-15', status: 'pending' },
        { id: '2', schedule_id: '1', schedule_name: 'HVAC Filter Replacement', property_name: 'Parkview Residences', due_date: '2026-01-15', status: 'pending' },
        { id: '3', schedule_id: '3', schedule_name: 'Gutter Cleaning', property_name: 'Sunset Apartments', due_date: '2025-12-01', status: 'pending', notes: 'Overdue - reschedule ASAP' },
        { id: '4', schedule_id: '4', schedule_name: 'Pest Control Treatment', property_name: 'Sunset Apartments', due_date: '2026-01-01', assigned_to: 'Pest Away Services', status: 'in_progress' },
        { id: '5', schedule_id: '2', schedule_name: 'Fire Safety Inspection', property_name: 'Downtown Lofts', due_date: '2025-12-15', status: 'completed', completed_date: '2025-12-14', actual_cost: 550 },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getCategoryIcon = (category: MaintenanceSchedule['category']) => {
    const icons: Record<string, string> = {
      hvac: '❄️',
      plumbing: '🔧',
      electrical: '⚡',
      exterior: '🏠',
      interior: '🪑',
      safety: '🔥',
      landscaping: '🌳',
      pest_control: '🐜',
    };
    return icons[category];
  };

  const getStatusBadge = (status: MaintenanceSchedule['status'] | ScheduledTask['status']) => {
    const config: Record<string, { variant: 'success' | 'warning' | 'info' | 'gray' | 'danger'; label: string }> = {
      on_schedule: { variant: 'success', label: 'On Schedule' },
      due_soon: { variant: 'warning', label: 'Due Soon' },
      overdue: { variant: 'danger', label: 'Overdue' },
      in_progress: { variant: 'info', label: 'In Progress' },
      pending: { variant: 'gray', label: 'Pending' },
      completed: { variant: 'success', label: 'Completed' },
      skipped: { variant: 'gray', label: 'Skipped' },
    };
    return config[status];
  };

  const overdueCount = schedules.filter(s => s.status === 'overdue').length;
  const dueSoonCount = schedules.filter(s => s.status === 'due_soon').length;
  const pendingTasks = tasks.filter(t => t.status === 'pending').length;
  const annualBudget = schedules.reduce((sum, s) => {
    const multiplier = s.frequency === 'monthly' ? 12 : s.frequency === 'quarterly' ? 4 : s.frequency === 'biannual' ? 2 : 1;
    return sum + (s.estimated_cost * multiplier);
  }, 0);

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
        title="Preventive Maintenance"
        description="Schedule and track recurring maintenance tasks"
        actions={
          <Button onClick={() => setShowScheduleModal(true)}>
            + Create Schedule
          </Button>
        }
      />

      {/* Alerts */}
      {overdueCount > 0 && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">⚠️</span>
            <div>
              <p className="font-medium text-red-800">{overdueCount} Overdue Maintenance Schedule(s)</p>
              <p className="text-sm text-red-600">Immediate attention required</p>
            </div>
          </div>
          <Button size="sm">View Overdue</Button>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <Card className="text-center">
          <p className="text-sm text-gray-500">Active Schedules</p>
          <p className="text-2xl font-bold">{schedules.length}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Overdue</p>
          <p className="text-2xl font-bold text-red-600">{overdueCount}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Due Soon</p>
          <p className="text-2xl font-bold text-yellow-600">{dueSoonCount}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Pending Tasks</p>
          <p className="text-2xl font-bold text-blue-600">{pendingTasks}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Annual Budget</p>
          <p className="text-2xl font-bold">{formatCurrency(annualBudget)}</p>
        </Card>
      </div>

      <Tabs value={activeTab} onChange={setActiveTab}>
        <TabList>
          <Tab value="schedules">Maintenance Schedules</Tab>
          <Tab value="tasks">Upcoming Tasks ({pendingTasks})</Tab>
          <Tab value="history">History</Tab>
          <Tab value="calendar">Calendar</Tab>
        </TabList>

        {/* Schedules Tab */}
        <TabPanel value="schedules">
          <Card>
            <CardHeader 
              title="Recurring Maintenance Schedules"
              action={
                <div className="flex gap-2">
                  <Select
                    options={[
                      { value: 'all', label: 'All Categories' },
                      { value: 'hvac', label: '❄️ HVAC' },
                      { value: 'safety', label: '🔥 Safety' },
                      { value: 'exterior', label: '🏠 Exterior' },
                      { value: 'plumbing', label: '🔧 Plumbing' },
                    ]}
                    className="w-40"
                  />
                  <Select
                    options={[
                      { value: 'all', label: 'All Status' },
                      { value: 'overdue', label: 'Overdue' },
                      { value: 'due_soon', label: 'Due Soon' },
                    ]}
                    className="w-32"
                  />
                </div>
              }
            />
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Maintenance Task</TableHeader>
                  <TableHeader>Category</TableHeader>
                  <TableHeader>Frequency</TableHeader>
                  <TableHeader>Scope</TableHeader>
                  <TableHeader>Est. Cost</TableHeader>
                  <TableHeader>Last Completed</TableHeader>
                  <TableHeader>Next Due</TableHeader>
                  <TableHeader>Status</TableHeader>
                  <TableHeader></TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {schedules.map((schedule) => {
                  const statusConfig = getStatusBadge(schedule.status);
                  return (
                    <TableRow key={schedule.id} className={schedule.status === 'overdue' ? 'bg-red-50' : ''}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{schedule.name}</p>
                          <p className="text-sm text-gray-500">{schedule.description}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="flex items-center gap-2">
                          {getCategoryIcon(schedule.category)}
                          <span className="capitalize">{schedule.category.replace('_', ' ')}</span>
                        </span>
                      </TableCell>
                      <TableCell className="capitalize">{schedule.frequency}</TableCell>
                      <TableCell>
                        {schedule.property_name ? schedule.property_name : 'All Properties'}
                      </TableCell>
                      <TableCell>{formatCurrency(schedule.estimated_cost)}</TableCell>
                      <TableCell>
                        {schedule.last_completed ? formatDate(schedule.last_completed) : 'Never'}
                      </TableCell>
                      <TableCell className={schedule.status === 'overdue' ? 'text-red-600 font-medium' : ''}>
                        {formatDate(schedule.next_due)}
                      </TableCell>
                      <TableCell>
                        <Badge variant={statusConfig.variant}>{statusConfig.label}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => {
                              setSelectedSchedule(schedule);
                              setShowTaskModal(true);
                            }}
                          >
                            Create Task
                          </Button>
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

        {/* Tasks Tab */}
        <TabPanel value="tasks">
          <Card>
            <CardHeader title="Upcoming Maintenance Tasks" />
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Task</TableHeader>
                  <TableHeader>Property</TableHeader>
                  <TableHeader>Due Date</TableHeader>
                  <TableHeader>Assigned To</TableHeader>
                  <TableHeader>Status</TableHeader>
                  <TableHeader></TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {tasks.filter(t => t.status !== 'completed').map((task) => {
                  const statusConfig = getStatusBadge(task.status);
                  const isOverdue = new Date(task.due_date) < new Date() && task.status === 'pending';
                  
                  return (
                    <TableRow key={task.id} className={isOverdue ? 'bg-red-50' : ''}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{task.schedule_name}</p>
                          {task.unit && <p className="text-sm text-gray-500">Unit {task.unit}</p>}
                        </div>
                      </TableCell>
                      <TableCell>{task.property_name}</TableCell>
                      <TableCell className={isOverdue ? 'text-red-600 font-medium' : ''}>
                        {formatDate(task.due_date)}
                        {isOverdue && <p className="text-xs text-red-500">Overdue</p>}
                      </TableCell>
                      <TableCell>{task.assigned_to || '-'}</TableCell>
                      <TableCell>
                        <Badge variant={statusConfig.variant}>{statusConfig.label}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {task.status === 'pending' && (
                            <>
                              <Button variant="outline" size="sm">Start</Button>
                              <Button variant="ghost" size="sm">Assign</Button>
                            </>
                          )}
                          {task.status === 'in_progress' && (
                            <Button variant="outline" size="sm">Complete</Button>
                          )}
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
            <CardHeader 
              title="Completed Maintenance"
              action={
                <div className="flex gap-2">
                  <Input type="month" className="w-40" />
                  <Button variant="outline" size="sm">Export</Button>
                </div>
              }
            />
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Task</TableHeader>
                  <TableHeader>Property</TableHeader>
                  <TableHeader>Completed</TableHeader>
                  <TableHeader>Actual Cost</TableHeader>
                  <TableHeader>Notes</TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {tasks.filter(t => t.status === 'completed').map((task) => (
                  <TableRow key={task.id}>
                    <TableCell className="font-medium">{task.schedule_name}</TableCell>
                    <TableCell>{task.property_name}</TableCell>
                    <TableCell>{task.completed_date ? formatDate(task.completed_date) : '-'}</TableCell>
                    <TableCell>{task.actual_cost ? formatCurrency(task.actual_cost) : '-'}</TableCell>
                    <TableCell className="text-sm text-gray-500">{task.notes || '-'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabPanel>

        {/* Calendar Tab */}
        <TabPanel value="calendar">
          <Card>
            <CardHeader title="Maintenance Calendar" />
            <div className="h-96 bg-gray-50 rounded-lg flex items-center justify-center">
              <div className="text-center">
                <p className="text-4xl mb-2">📅</p>
                <p className="text-gray-500">Calendar view showing scheduled maintenance</p>
              </div>
            </div>
          </Card>
        </TabPanel>
      </Tabs>

      {/* Create Schedule Modal */}
      <Modal 
        isOpen={showScheduleModal} 
        onClose={() => setShowScheduleModal(false)}
        title="Create Maintenance Schedule"
        size="lg"
      >
        <div className="space-y-4">
          <Input label="Schedule Name *" placeholder="e.g., HVAC Filter Replacement" />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea className="w-full p-2 border rounded-lg" rows={2} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Category *"
              options={[
                { value: 'hvac', label: '❄️ HVAC' },
                { value: 'plumbing', label: '🔧 Plumbing' },
                { value: 'electrical', label: '⚡ Electrical' },
                { value: 'exterior', label: '🏠 Exterior' },
                { value: 'safety', label: '🔥 Safety' },
                { value: 'landscaping', label: '🌳 Landscaping' },
                { value: 'pest_control', label: '🐜 Pest Control' },
              ]}
            />
            <Select
              label="Frequency *"
              options={[
                { value: 'monthly', label: 'Monthly' },
                { value: 'quarterly', label: 'Quarterly' },
                { value: 'biannual', label: 'Biannual (2x/year)' },
                { value: 'annual', label: 'Annual' },
              ]}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Scope"
              options={[
                { value: 'all', label: 'All Properties' },
                { value: 'property', label: 'Specific Property' },
              ]}
            />
            <Select
              label="Property"
              options={[
                { value: '', label: 'Select property...' },
                { value: '1', label: 'Sunset Apartments' },
                { value: '2', label: 'Parkview Residences' },
              ]}
            />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <Input label="Estimated Cost" type="number" placeholder="$" />
            <Input label="Duration (hours)" type="number" />
            <Input label="First Due Date" type="date" />
          </div>
          <Select
            label="Assigned Vendor"
            options={[
              { value: '', label: 'No vendor assigned' },
              { value: '1', label: 'ABC Fire Safety' },
              { value: '2', label: 'Pest Away Services' },
              { value: '3', label: 'Clean Gutters LLC' },
            ]}
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Checklist Items</label>
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <Input key={i} placeholder={`Step ${i}`} />
              ))}
              <Button variant="ghost" size="sm">+ Add Step</Button>
            </div>
          </div>
          <ModalFooter>
            <Button variant="outline" onClick={() => setShowScheduleModal(false)}>Cancel</Button>
            <Button>Create Schedule</Button>
          </ModalFooter>
        </div>
      </Modal>

      {/* Create Task Modal */}
      <Modal 
        isOpen={showTaskModal} 
        onClose={() => { setShowTaskModal(false); setSelectedSchedule(null); }}
        title="Create Maintenance Task"
      >
        {selectedSchedule && (
          <div className="space-y-4">
            <div className="p-4 bg-gray-50 rounded-lg">
              <h4 className="font-medium">{selectedSchedule.name}</h4>
              <p className="text-sm text-gray-500">{selectedSchedule.description}</p>
            </div>

            <Select
              label="Property *"
              options={[
                { value: '1', label: 'Sunset Apartments' },
                { value: '2', label: 'Parkview Residences' },
                { value: '3', label: 'Downtown Lofts' },
              ]}
            />
            
            <Input label="Due Date *" type="date" defaultValue={selectedSchedule.next_due} />
            
            <Select
              label="Assign To"
              options={[
                { value: '', label: 'Unassigned' },
                { value: 'staff:1', label: 'Mike Rodriguez (Staff)' },
                { value: 'vendor:1', label: selectedSchedule.vendor_name || 'Select vendor...' },
              ]}
            />

            {selectedSchedule.checklist.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Checklist</label>
                <div className="space-y-1">
                  {selectedSchedule.checklist.map((item, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm">
                      <input type="checkbox" disabled className="rounded" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
              <textarea className="w-full p-2 border rounded-lg" rows={2} />
            </div>

            <ModalFooter>
              <Button variant="outline" onClick={() => { setShowTaskModal(false); setSelectedSchedule(null); }}>Cancel</Button>
              <Button>Create Task</Button>
            </ModalFooter>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default PreventiveMaintenancePage;
