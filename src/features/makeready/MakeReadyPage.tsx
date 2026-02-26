// Make Ready / Unit Turn Management
// src/features/makeready/MakeReadyPage.tsx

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

interface MakeReadyProject {
  id: string;
  property_id: string;
  property_name: string;
  unit_id: string;
  unit_number: string;
  previous_tenant?: string;
  move_out_date: string;
  target_ready_date: string;
  actual_ready_date?: string;
  status: 'pending' | 'in_progress' | 'inspection' | 'complete' | 'delayed';
  condition: 'light' | 'standard' | 'heavy';
  tasks: MakeReadyTask[];
  total_budget: number;
  actual_cost: number;
  days_vacant: number;
  assigned_to?: string;
  notes?: string;
}

interface MakeReadyTask {
  id: string;
  name: string;
  category: 'cleaning' | 'painting' | 'flooring' | 'appliances' | 'plumbing' | 'electrical' | 'hvac' | 'general';
  status: 'pending' | 'in_progress' | 'complete' | 'skipped';
  estimated_cost: number;
  actual_cost?: number;
  assigned_to?: string;
  completed_date?: string;
  notes?: string;
}

interface MakeReadyTemplate {
  id: string;
  name: string;
  condition: 'light' | 'standard' | 'heavy';
  tasks: Array<{
    name: string;
    category: string;
    estimated_cost: number;
  }>;
  total_estimated_cost: number;
}

export function MakeReadyPage() {
  const [activeTab, setActiveTab] = useState('active');
  const [projects, setProjects] = useState<MakeReadyProject[]>([]);
  const [templates, setTemplates] = useState<MakeReadyTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState<MakeReadyProject | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setProjects([
        {
          id: '1',
          property_id: '1',
          property_name: 'Sunset Apartments',
          unit_id: '3',
          unit_number: '105',
          previous_tenant: 'Mike Brown',
          move_out_date: '2026-01-15',
          target_ready_date: '2026-01-25',
          status: 'in_progress',
          condition: 'standard',
          tasks: [
            { id: '1', name: 'Deep Clean', category: 'cleaning', status: 'complete', estimated_cost: 250, actual_cost: 275, completed_date: '2026-01-16' },
            { id: '2', name: 'Touch-up Paint', category: 'painting', status: 'in_progress', estimated_cost: 400, assigned_to: 'ABC Painters' },
            { id: '3', name: 'Carpet Cleaning', category: 'flooring', status: 'pending', estimated_cost: 200 },
            { id: '4', name: 'Replace Blinds', category: 'general', status: 'pending', estimated_cost: 150 },
            { id: '5', name: 'Check Appliances', category: 'appliances', status: 'complete', estimated_cost: 0, actual_cost: 0, completed_date: '2026-01-16' },
            { id: '6', name: 'Final Inspection', category: 'general', status: 'pending', estimated_cost: 0 },
          ],
          total_budget: 1000,
          actual_cost: 275,
          days_vacant: 0,
          assigned_to: 'Mike Rodriguez',
        },
        {
          id: '2',
          property_id: '1',
          property_name: 'Sunset Apartments',
          unit_id: '5',
          unit_number: '302',
          previous_tenant: 'David Lee',
          move_out_date: '2026-01-10',
          target_ready_date: '2026-01-28',
          status: 'in_progress',
          condition: 'heavy',
          tasks: [
            { id: '1', name: 'Deep Clean', category: 'cleaning', status: 'complete', estimated_cost: 350, actual_cost: 400, completed_date: '2026-01-12' },
            { id: '2', name: 'Full Repaint', category: 'painting', status: 'complete', estimated_cost: 1200, actual_cost: 1350, completed_date: '2026-01-18' },
            { id: '3', name: 'Replace Carpet', category: 'flooring', status: 'in_progress', estimated_cost: 1800, assigned_to: 'Floor Masters' },
            { id: '4', name: 'Replace Countertops', category: 'general', status: 'pending', estimated_cost: 800 },
            { id: '5', name: 'New Appliances', category: 'appliances', status: 'pending', estimated_cost: 2500 },
            { id: '6', name: 'Plumbing Repairs', category: 'plumbing', status: 'complete', estimated_cost: 300, actual_cost: 450, completed_date: '2026-01-14' },
          ],
          total_budget: 6950,
          actual_cost: 2200,
          days_vacant: 5,
          assigned_to: 'Sarah Chen',
          notes: 'Major renovation - previous tenant caused significant damage',
        },
        {
          id: '3',
          property_id: '2',
          property_name: 'Parkview Residences',
          unit_id: '8',
          unit_number: '204',
          previous_tenant: 'Lisa Park',
          move_out_date: '2026-01-08',
          target_ready_date: '2026-01-15',
          actual_ready_date: '2026-01-14',
          status: 'complete',
          condition: 'light',
          tasks: [
            { id: '1', name: 'Light Clean', category: 'cleaning', status: 'complete', estimated_cost: 150, actual_cost: 150, completed_date: '2026-01-09' },
            { id: '2', name: 'Touch-up Paint', category: 'painting', status: 'complete', estimated_cost: 200, actual_cost: 175, completed_date: '2026-01-11' },
            { id: '3', name: 'Check Appliances', category: 'appliances', status: 'complete', estimated_cost: 0, actual_cost: 0, completed_date: '2026-01-09' },
            { id: '4', name: 'Final Inspection', category: 'general', status: 'complete', estimated_cost: 0, actual_cost: 0, completed_date: '2026-01-14' },
          ],
          total_budget: 350,
          actual_cost: 325,
          days_vacant: 6,
        },
        {
          id: '4',
          property_id: '1',
          property_name: 'Sunset Apartments',
          unit_id: '10',
          unit_number: '410',
          move_out_date: '2026-01-31',
          target_ready_date: '2026-02-10',
          status: 'pending',
          condition: 'standard',
          tasks: [],
          total_budget: 1200,
          actual_cost: 0,
          days_vacant: 0,
        },
      ]);

      setTemplates([
        {
          id: '1',
          name: 'Light Turn',
          condition: 'light',
          tasks: [
            { name: 'Light Clean', category: 'cleaning', estimated_cost: 150 },
            { name: 'Touch-up Paint', category: 'painting', estimated_cost: 200 },
            { name: 'Check Appliances', category: 'appliances', estimated_cost: 0 },
            { name: 'Final Inspection', category: 'general', estimated_cost: 0 },
          ],
          total_estimated_cost: 350,
        },
        {
          id: '2',
          name: 'Standard Turn',
          condition: 'standard',
          tasks: [
            { name: 'Deep Clean', category: 'cleaning', estimated_cost: 250 },
            { name: 'Touch-up Paint', category: 'painting', estimated_cost: 400 },
            { name: 'Carpet Cleaning', category: 'flooring', estimated_cost: 200 },
            { name: 'Replace Blinds', category: 'general', estimated_cost: 150 },
            { name: 'Check Appliances', category: 'appliances', estimated_cost: 0 },
            { name: 'Final Inspection', category: 'general', estimated_cost: 0 },
          ],
          total_estimated_cost: 1000,
        },
        {
          id: '3',
          name: 'Heavy Turn',
          condition: 'heavy',
          tasks: [
            { name: 'Deep Clean', category: 'cleaning', estimated_cost: 350 },
            { name: 'Full Repaint', category: 'painting', estimated_cost: 1200 },
            { name: 'Replace Carpet', category: 'flooring', estimated_cost: 1800 },
            { name: 'Replace Countertops', category: 'general', estimated_cost: 800 },
            { name: 'Appliance Service', category: 'appliances', estimated_cost: 300 },
            { name: 'General Repairs', category: 'general', estimated_cost: 500 },
            { name: 'Final Inspection', category: 'general', estimated_cost: 0 },
          ],
          total_estimated_cost: 4950,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: MakeReadyProject['status']) => {
    const config: Record<string, { variant: 'success' | 'warning' | 'info' | 'gray' | 'danger'; label: string }> = {
      pending: { variant: 'gray', label: 'Pending' },
      in_progress: { variant: 'info', label: 'In Progress' },
      inspection: { variant: 'warning', label: 'Inspection' },
      complete: { variant: 'success', label: 'Complete' },
      delayed: { variant: 'danger', label: 'Delayed' },
    };
    return config[status];
  };

  const getConditionBadge = (condition: MakeReadyProject['condition']) => {
    const config: Record<string, { variant: 'success' | 'warning' | 'danger'; label: string }> = {
      light: { variant: 'success', label: 'Light' },
      standard: { variant: 'warning', label: 'Standard' },
      heavy: { variant: 'danger', label: 'Heavy' },
    };
    return config[condition];
  };

  const activeProjects = projects.filter(p => !['complete'].includes(p.status));
  const totalBudget = activeProjects.reduce((sum, p) => sum + p.total_budget, 0);
  const totalSpent = activeProjects.reduce((sum, p) => sum + p.actual_cost, 0);
  const avgTurnDays = projects.filter(p => p.status === 'complete').length > 0
    ? Math.round(projects.filter(p => p.status === 'complete').reduce((sum, p) => sum + p.days_vacant, 0) / projects.filter(p => p.status === 'complete').length)
    : 0;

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
        title="Make Ready"
        description="Unit turn and renovation management"
        actions={
          <Button onClick={() => setShowProjectModal(true)}>
            + Start Make Ready
          </Button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <Card className="text-center">
          <p className="text-sm text-gray-500">Active Turns</p>
          <p className="text-2xl font-bold">{activeProjects.length}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Total Budget</p>
          <p className="text-2xl font-bold">{formatCurrency(totalBudget)}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Spent So Far</p>
          <p className="text-2xl font-bold text-blue-600">{formatCurrency(totalSpent)}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Avg Turn Time</p>
          <p className="text-2xl font-bold">{avgTurnDays} days</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Completed (MTD)</p>
          <p className="text-2xl font-bold text-green-600">{projects.filter(p => p.status === 'complete').length}</p>
        </Card>
      </div>

      <Tabs value={activeTab} onChange={setActiveTab}>
        <TabList>
          <Tab value="active">Active ({activeProjects.length})</Tab>
          <Tab value="completed">Completed</Tab>
          <Tab value="templates">Templates</Tab>
          <Tab value="board">Board View</Tab>
        </TabList>

        {/* Active Tab */}
        <TabPanel value="active">
          <div className="space-y-4">
            {activeProjects.map((project) => {
              const statusConfig = getStatusBadge(project.status);
              const conditionConfig = getConditionBadge(project.condition);
              const completedTasks = project.tasks.filter(t => t.status === 'complete').length;
              const progress = project.tasks.length > 0 ? (completedTasks / project.tasks.length) * 100 : 0;
              const daysUntilTarget = Math.ceil((new Date(project.target_ready_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
              
              return (
                <Card key={project.id} className="hover:border-blue-300 transition-colors cursor-pointer" onClick={() => setSelectedProject(project)}>
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <h4 className="font-semibold text-lg">{project.property_name} - Unit {project.unit_number}</h4>
                        <Badge variant={statusConfig.variant}>{statusConfig.label}</Badge>
                        <Badge variant={conditionConfig.variant}>{conditionConfig.label} Turn</Badge>
                      </div>
                      <p className="text-sm text-gray-500">
                        {project.previous_tenant && `Previous: ${project.previous_tenant} | `}
                        Move-out: {formatDate(project.move_out_date)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-500">Target Ready</p>
                      <p className={`font-medium ${daysUntilTarget < 0 ? 'text-red-600' : daysUntilTarget <= 3 ? 'text-yellow-600' : ''}`}>
                        {formatDate(project.target_ready_date)}
                        {daysUntilTarget < 0 && <span className="text-xs block">Overdue</span>}
                        {daysUntilTarget >= 0 && daysUntilTarget <= 3 && <span className="text-xs block">{daysUntilTarget} days left</span>}
                      </p>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mb-4">
                    <div className="flex justify-between text-sm mb-1">
                      <span>{completedTasks} of {project.tasks.length} tasks complete</span>
                      <span>{Math.round(progress)}%</span>
                    </div>
                    <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-blue-600 rounded-full transition-all"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>

                  {/* Tasks Preview */}
                  <div className="flex flex-wrap gap-2 mb-4">
                    {project.tasks.slice(0, 6).map((task) => (
                      <span 
                        key={task.id} 
                        className={`text-xs px-2 py-1 rounded ${
                          task.status === 'complete' ? 'bg-green-100 text-green-700' :
                          task.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
                          'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {task.name}
                      </span>
                    ))}
                    {project.tasks.length > 6 && (
                      <span className="text-xs px-2 py-1 bg-gray-100 rounded">+{project.tasks.length - 6} more</span>
                    )}
                  </div>

                  {/* Budget */}
                  <div className="flex items-center justify-between pt-4 border-t">
                    <div className="flex gap-6 text-sm">
                      <div>
                        <span className="text-gray-500">Budget: </span>
                        <span className="font-medium">{formatCurrency(project.total_budget)}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Spent: </span>
                        <span className={`font-medium ${project.actual_cost > project.total_budget ? 'text-red-600' : ''}`}>
                          {formatCurrency(project.actual_cost)}
                        </span>
                      </div>
                    </div>
                    {project.assigned_to && (
                      <span className="text-sm text-gray-500">Assigned: {project.assigned_to}</span>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        </TabPanel>

        {/* Completed Tab */}
        <TabPanel value="completed">
          <Card>
            <CardHeader title="Completed Make Ready Projects" />
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Property / Unit</TableHeader>
                  <TableHeader>Condition</TableHeader>
                  <TableHeader>Move Out</TableHeader>
                  <TableHeader>Ready Date</TableHeader>
                  <TableHeader>Days Vacant</TableHeader>
                  <TableHeader>Budget</TableHeader>
                  <TableHeader>Actual</TableHeader>
                  <TableHeader>Variance</TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {projects.filter(p => p.status === 'complete').map((project) => {
                  const variance = project.actual_cost - project.total_budget;
                  return (
                    <TableRow key={project.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{project.property_name}</p>
                          <p className="text-sm text-gray-500">Unit {project.unit_number}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={getConditionBadge(project.condition).variant}>
                          {project.condition}
                        </Badge>
                      </TableCell>
                      <TableCell>{formatDate(project.move_out_date)}</TableCell>
                      <TableCell>{project.actual_ready_date ? formatDate(project.actual_ready_date) : '-'}</TableCell>
                      <TableCell>{project.days_vacant} days</TableCell>
                      <TableCell>{formatCurrency(project.total_budget)}</TableCell>
                      <TableCell>{formatCurrency(project.actual_cost)}</TableCell>
                      <TableCell className={variance > 0 ? 'text-red-600' : 'text-green-600'}>
                        {variance > 0 ? '+' : ''}{formatCurrency(variance)}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </Card>
        </TabPanel>

        {/* Templates Tab */}
        <TabPanel value="templates">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {templates.map((template) => (
              <Card key={template.id}>
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-semibold text-lg">{template.name}</h4>
                  <Badge variant={getConditionBadge(template.condition).variant}>
                    {template.condition}
                  </Badge>
                </div>
                
                <div className="space-y-2 mb-4">
                  {template.tasks.map((task, i) => (
                    <div key={i} className="flex justify-between text-sm">
                      <span>{task.name}</span>
                      <span className="text-gray-500">{task.estimated_cost > 0 ? formatCurrency(task.estimated_cost) : '-'}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-4 border-t flex justify-between items-center">
                  <div>
                    <p className="text-sm text-gray-500">Estimated Total</p>
                    <p className="font-bold text-lg">{formatCurrency(template.total_estimated_cost)}</p>
                  </div>
                  <Button variant="outline" size="sm">Edit</Button>
                </div>
              </Card>
            ))}

            <Card className="border-dashed flex items-center justify-center min-h-[300px] cursor-pointer hover:border-blue-300">
              <div className="text-center text-gray-400">
                <p className="text-4xl mb-2">+</p>
                <p className="font-medium">Create Template</p>
              </div>
            </Card>
          </div>
        </TabPanel>

        {/* Board View Tab */}
        <TabPanel value="board">
          <div className="grid grid-cols-4 gap-4">
            {['pending', 'in_progress', 'inspection', 'complete'].map((status) => {
              const statusProjects = projects.filter(p => p.status === status);
              const statusConfig = getStatusBadge(status as any);
              
              return (
                <div key={status} className="bg-gray-100 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium capitalize">{status.replace('_', ' ')}</h4>
                    <Badge variant={statusConfig.variant}>{statusProjects.length}</Badge>
                  </div>
                  <div className="space-y-2">
                    {statusProjects.map((project) => (
                      <div 
                        key={project.id}
                        className="bg-white p-3 rounded-lg shadow-sm cursor-pointer hover:shadow-md"
                        onClick={() => setSelectedProject(project)}
                      >
                        <p className="font-medium text-sm">{project.unit_number}</p>
                        <p className="text-xs text-gray-500">{project.property_name}</p>
                        <div className="flex justify-between mt-2 text-xs">
                          <Badge variant={getConditionBadge(project.condition).variant} size="sm">
                            {project.condition}
                          </Badge>
                          <span className="text-gray-400">{formatDate(project.target_ready_date)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </TabPanel>
      </Tabs>

      {/* Start Make Ready Modal */}
      <Modal 
        isOpen={showProjectModal} 
        onClose={() => setShowProjectModal(false)}
        title="Start Make Ready"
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
              label="Unit *"
              options={[
                { value: '', label: 'Select unit...' },
                { value: '410', label: 'Unit 410' },
                { value: '205', label: 'Unit 205' },
              ]}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Move-Out Date *" type="date" />
            <Input label="Target Ready Date *" type="date" />
          </div>
          <Select
            label="Turn Condition *"
            options={[
              { value: 'light', label: 'Light - Minor touch-ups ($350 est.)' },
              { value: 'standard', label: 'Standard - Normal turnover ($1,000 est.)' },
              { value: 'heavy', label: 'Heavy - Major renovation ($4,950+ est.)' },
            ]}
          />
          <Select
            label="Use Template"
            options={[
              { value: '', label: 'Select template or create custom...' },
              { value: '1', label: 'Light Turn Template' },
              { value: '2', label: 'Standard Turn Template' },
              { value: '3', label: 'Heavy Turn Template' },
            ]}
          />
          <Input label="Assign To" placeholder="Staff member name" />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
            <textarea className="w-full p-2 border rounded-lg" rows={3} placeholder="Any special instructions or damage notes..." />
          </div>
          <ModalFooter>
            <Button variant="outline" onClick={() => setShowProjectModal(false)}>Cancel</Button>
            <Button>Start Make Ready</Button>
          </ModalFooter>
        </div>
      </Modal>

      {/* Project Detail Drawer */}
      {selectedProject && (
        <div className="fixed inset-y-0 right-0 w-[500px] bg-white shadow-xl border-l z-50 overflow-y-auto">
          <div className="p-4 border-b flex items-center justify-between">
            <div>
              <h3 className="font-semibold">Unit {selectedProject.unit_number}</h3>
              <p className="text-sm text-gray-500">{selectedProject.property_name}</p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setSelectedProject(null)}>✕</Button>
          </div>
          
          <div className="p-4 space-y-4">
            <div className="flex gap-2">
              <Badge variant={getStatusBadge(selectedProject.status).variant}>
                {getStatusBadge(selectedProject.status).label}
              </Badge>
              <Badge variant={getConditionBadge(selectedProject.condition).variant}>
                {selectedProject.condition} turn
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-500">Move-Out</p>
                <p className="font-medium">{formatDate(selectedProject.move_out_date)}</p>
              </div>
              <div>
                <p className="text-gray-500">Target Ready</p>
                <p className="font-medium">{formatDate(selectedProject.target_ready_date)}</p>
              </div>
              <div>
                <p className="text-gray-500">Budget</p>
                <p className="font-medium">{formatCurrency(selectedProject.total_budget)}</p>
              </div>
              <div>
                <p className="text-gray-500">Spent</p>
                <p className={`font-medium ${selectedProject.actual_cost > selectedProject.total_budget ? 'text-red-600' : ''}`}>
                  {formatCurrency(selectedProject.actual_cost)}
                </p>
              </div>
            </div>

            {/* Tasks */}
            <div className="border-t pt-4">
              <div className="flex justify-between items-center mb-3">
                <h4 className="font-medium">Tasks</h4>
                <Button variant="ghost" size="sm">+ Add Task</Button>
              </div>
              <div className="space-y-2">
                {selectedProject.tasks.map((task) => (
                  <div key={task.id} className="flex items-center gap-3 p-2 border rounded-lg">
                    <input 
                      type="checkbox" 
                      checked={task.status === 'complete'} 
                      className="rounded"
                      readOnly
                    />
                    <div className="flex-1">
                      <p className={`text-sm ${task.status === 'complete' ? 'line-through text-gray-400' : ''}`}>
                        {task.name}
                      </p>
                      {task.assigned_to && (
                        <p className="text-xs text-gray-400">{task.assigned_to}</p>
                      )}
                    </div>
                    <span className="text-sm">
                      {task.actual_cost !== undefined ? formatCurrency(task.actual_cost) : formatCurrency(task.estimated_cost)}
                    </span>
                    <Badge 
                      variant={
                        task.status === 'complete' ? 'success' :
                        task.status === 'in_progress' ? 'info' : 'gray'
                      }
                      size="sm"
                    >
                      {task.status.replace('_', ' ')}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-2 pt-4 border-t">
              {selectedProject.status === 'in_progress' && (
                <Button className="w-full">Mark Ready for Inspection</Button>
              )}
              {selectedProject.status === 'inspection' && (
                <Button className="w-full">Complete Make Ready</Button>
              )}
              <Button variant="outline" className="w-full">Add Expense</Button>
              <Button variant="outline" className="w-full">Upload Photos</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MakeReadyPage;
