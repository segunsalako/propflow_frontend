// Work Order Dispatch & Technician Management
// src/features/maintenance/WorkOrderDispatchPage.tsx

import { useState, useEffect } from 'react';
import { PageHeader } from '../../components/layout/Layout';
import { Card, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Modal, ModalFooter } from '../../components/ui/Modal';
import { Avatar } from '../../components/ui/Avatar';
import { formatCurrency, formatDate, formatRelativeTime } from '../../lib/utils';

interface Technician {
  id: string;
  name: string;
  phone: string;
  email: string;
  specialties: string[];
  status: 'available' | 'busy' | 'offline';
  current_location?: { lat: number; lng: number };
  active_jobs: number;
  completed_today: number;
  rating: number;
  avatar?: string;
}

interface WorkOrder {
  id: string;
  title: string;
  description: string;
  property: string;
  unit: string;
  tenant_name: string;
  tenant_phone: string;
  category: string;
  priority: 'emergency' | 'high' | 'medium' | 'low';
  status: 'pending' | 'assigned' | 'in_progress' | 'completed';
  assigned_to?: string;
  scheduled_date?: string;
  scheduled_time?: string;
  estimated_duration?: number;
  created_at: string;
  photos?: string[];
}

export function WorkOrderDispatchPage() {
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<WorkOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'map' | 'calendar'>('list');
  const [filterPriority, setFilterPriority] = useState('all');
  const [filterStatus, setFilterStatus] = useState('pending');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setTechnicians([
        {
          id: '1',
          name: 'Mike Rodriguez',
          phone: '(415) 555-0201',
          email: 'mike@propflow.com',
          specialties: ['Plumbing', 'HVAC', 'General'],
          status: 'available',
          current_location: { lat: 37.7749, lng: -122.4194 },
          active_jobs: 0,
          completed_today: 3,
          rating: 4.8,
        },
        {
          id: '2',
          name: 'Sarah Chen',
          phone: '(415) 555-0202',
          email: 'sarah@propflow.com',
          specialties: ['Electrical', 'Appliances'],
          status: 'busy',
          current_location: { lat: 37.7849, lng: -122.4094 },
          active_jobs: 2,
          completed_today: 1,
          rating: 4.9,
        },
        {
          id: '3',
          name: 'Tom Wilson',
          phone: '(415) 555-0203',
          email: 'tom@propflow.com',
          specialties: ['HVAC', 'Plumbing'],
          status: 'busy',
          current_location: { lat: 37.7649, lng: -122.4294 },
          active_jobs: 1,
          completed_today: 2,
          rating: 4.6,
        },
        {
          id: '4',
          name: 'Lisa Park',
          phone: '(415) 555-0204',
          email: 'lisa@propflow.com',
          specialties: ['General', 'Landscaping', 'Cleaning'],
          status: 'offline',
          active_jobs: 0,
          completed_today: 0,
          rating: 4.7,
        },
      ]);

      setWorkOrders([
        {
          id: '1',
          title: 'Leaking faucet in kitchen',
          description: 'The kitchen faucet has been dripping constantly. Water is pooling under the sink.',
          property: 'Sunset Apartments',
          unit: '305',
          tenant_name: 'John Smith',
          tenant_phone: '(415) 555-1234',
          category: 'Plumbing',
          priority: 'high',
          status: 'pending',
          created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        },
        {
          id: '2',
          title: 'AC not cooling',
          description: 'Air conditioning unit is running but not producing cold air. Temperature inside is 85°F.',
          property: 'Sunset Apartments',
          unit: '203',
          tenant_name: 'Sarah Johnson',
          tenant_phone: '(415) 555-2345',
          category: 'HVAC',
          priority: 'emergency',
          status: 'assigned',
          assigned_to: '2',
          scheduled_date: '2026-01-12',
          scheduled_time: '14:00',
          estimated_duration: 120,
          created_at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
        },
        {
          id: '3',
          title: 'Broken garbage disposal',
          description: 'Garbage disposal makes a grinding noise but doesn\'t work. Reset button doesn\'t help.',
          property: 'Parkview Residences',
          unit: '105',
          tenant_name: 'Emily Chen',
          tenant_phone: '(415) 555-3456',
          category: 'Appliances',
          priority: 'medium',
          status: 'in_progress',
          assigned_to: '3',
          scheduled_date: '2026-01-12',
          scheduled_time: '10:00',
          estimated_duration: 60,
          created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
          id: '4',
          title: 'Light fixture replacement',
          description: 'Bathroom light fixture is flickering and needs to be replaced.',
          property: 'Downtown Lofts',
          unit: '401',
          tenant_name: 'Tom Wilson',
          tenant_phone: '(415) 555-4567',
          category: 'Electrical',
          priority: 'low',
          status: 'pending',
          created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getPriorityBadge = (priority: WorkOrder['priority']) => {
    const config: Record<string, { variant: 'danger' | 'warning' | 'info' | 'gray'; label: string }> = {
      emergency: { variant: 'danger', label: '🚨 Emergency' },
      high: { variant: 'warning', label: 'High' },
      medium: { variant: 'info', label: 'Medium' },
      low: { variant: 'gray', label: 'Low' },
    };
    return config[priority];
  };

  const getStatusBadge = (status: WorkOrder['status']) => {
    const config: Record<string, { variant: 'warning' | 'info' | 'success' | 'gray'; label: string }> = {
      pending: { variant: 'warning', label: 'Pending' },
      assigned: { variant: 'info', label: 'Assigned' },
      in_progress: { variant: 'info', label: 'In Progress' },
      completed: { variant: 'success', label: 'Completed' },
    };
    return config[status];
  };

  const filteredOrders = workOrders.filter(order => {
    if (filterPriority !== 'all' && order.priority !== filterPriority) return false;
    if (filterStatus !== 'all' && order.status !== filterStatus) return false;
    return true;
  });

  const pendingCount = workOrders.filter(w => w.status === 'pending').length;
  const emergencyCount = workOrders.filter(w => w.priority === 'emergency' && w.status !== 'completed').length;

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
        title="Work Order Dispatch"
        description="Assign and track maintenance technicians"
        actions={
          <div className="flex gap-2">
            <div className="flex border rounded-lg overflow-hidden">
              {(['list', 'map', 'calendar'] as const).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setViewMode(mode)}
                  className={`px-3 py-1 text-sm ${viewMode === mode ? 'bg-blue-600 text-white' : 'bg-white hover:bg-gray-50'}`}
                >
                  {mode === 'list' ? '📋' : mode === 'map' ? '🗺️' : '📅'}
                </button>
              ))}
            </div>
            <Button>+ Create Work Order</Button>
          </div>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <Card className="text-center">
          <p className="text-sm text-gray-500">Pending</p>
          <p className="text-2xl font-bold text-yellow-600">{pendingCount}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Emergency</p>
          <p className="text-2xl font-bold text-red-600">{emergencyCount}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">In Progress</p>
          <p className="text-2xl font-bold text-blue-600">
            {workOrders.filter(w => w.status === 'in_progress').length}
          </p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Completed Today</p>
          <p className="text-2xl font-bold text-green-600">
            {technicians.reduce((sum, t) => sum + t.completed_today, 0)}
          </p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Techs Available</p>
          <p className="text-2xl font-bold">
            {technicians.filter(t => t.status === 'available').length}/{technicians.length}
          </p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Technicians Panel */}
        <Card className="lg:col-span-1">
          <CardHeader title="Technicians" />
          <div className="space-y-3">
            {technicians.map((tech) => (
              <div key={tech.id} className="p-3 border rounded-lg">
                <div className="flex items-center gap-3 mb-2">
                  <div className="relative">
                    <Avatar name={tech.name} size="sm" />
                    <span className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white ${
                      tech.status === 'available' ? 'bg-green-500' :
                      tech.status === 'busy' ? 'bg-yellow-500' : 'bg-gray-400'
                    }`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{tech.name}</p>
                    <p className="text-xs text-gray-500">{tech.specialties.slice(0, 2).join(', ')}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-500">
                    {tech.active_jobs} active • {tech.completed_today} done
                  </span>
                  <span className="flex items-center gap-0.5">
                    <span className="text-yellow-500">★</span>
                    {tech.rating}
                  </span>
                </div>
                {tech.status === 'available' && (
                  <Button variant="outline" size="sm" className="w-full mt-2">Assign Job</Button>
                )}
              </div>
            ))}
          </div>
        </Card>

        {/* Work Orders */}
        <div className="lg:col-span-3">
          <Card>
            <CardHeader 
              title="Work Orders"
              action={
                <div className="flex gap-2">
                  <Select
                    options={[
                      { value: 'all', label: 'All Priority' },
                      { value: 'emergency', label: 'Emergency' },
                      { value: 'high', label: 'High' },
                      { value: 'medium', label: 'Medium' },
                      { value: 'low', label: 'Low' },
                    ]}
                    value={filterPriority}
                    onChange={(e) => setFilterPriority(e.target.value)}
                    className="w-32"
                  />
                  <Select
                    options={[
                      { value: 'all', label: 'All Status' },
                      { value: 'pending', label: 'Pending' },
                      { value: 'assigned', label: 'Assigned' },
                      { value: 'in_progress', label: 'In Progress' },
                    ]}
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="w-32"
                  />
                </div>
              }
            />

            {viewMode === 'list' && (
              <div className="space-y-3">
                {filteredOrders.map((order) => {
                  const priorityConfig = getPriorityBadge(order.priority);
                  const statusConfig = getStatusBadge(order.status);
                  const assignedTech = technicians.find(t => t.id === order.assigned_to);
                  
                  return (
                    <div 
                      key={order.id} 
                      className={`p-4 border rounded-lg hover:border-blue-300 cursor-pointer ${
                        order.priority === 'emergency' ? 'border-red-300 bg-red-50' : ''
                      }`}
                      onClick={() => setSelectedOrder(order)}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-medium">{order.title}</h4>
                            <Badge variant={priorityConfig.variant}>{priorityConfig.label}</Badge>
                            <Badge variant={statusConfig.variant}>{statusConfig.label}</Badge>
                          </div>
                          <p className="text-sm text-gray-500">
                            {order.property} • Unit {order.unit} • {order.tenant_name}
                          </p>
                        </div>
                        <span className="text-xs text-gray-400">
                          {formatRelativeTime(order.created_at)}
                        </span>
                      </div>
                      
                      <p className="text-sm text-gray-600 mb-3 line-clamp-2">{order.description}</p>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Badge variant="info" size="sm">{order.category}</Badge>
                          {order.scheduled_date && (
                            <span className="text-xs text-gray-500">
                              📅 {formatDate(order.scheduled_date)} at {order.scheduled_time}
                            </span>
                          )}
                        </div>
                        
                        {assignedTech ? (
                          <div className="flex items-center gap-2">
                            <Avatar name={assignedTech.name} size="xs" />
                            <span className="text-sm">{assignedTech.name}</span>
                          </div>
                        ) : (
                          <Button 
                            size="sm" 
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedOrder(order);
                              setShowAssignModal(true);
                            }}
                          >
                            Assign
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {viewMode === 'map' && (
              <div className="h-96 bg-gray-100 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <p className="text-4xl mb-2">🗺️</p>
                  <p className="text-gray-500">Interactive map showing technician locations and work orders</p>
                </div>
              </div>
            )}

            {viewMode === 'calendar' && (
              <div className="h-96 bg-gray-50 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <p className="text-4xl mb-2">📅</p>
                  <p className="text-gray-500">Calendar view showing scheduled work orders</p>
                </div>
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* Assign Modal */}
      <Modal 
        isOpen={showAssignModal} 
        onClose={() => setShowAssignModal(false)}
        title="Assign Work Order"
      >
        {selectedOrder && (
          <div className="space-y-4">
            <div className="p-3 bg-gray-50 rounded-lg">
              <h4 className="font-medium">{selectedOrder.title}</h4>
              <p className="text-sm text-gray-500">
                {selectedOrder.property} • Unit {selectedOrder.unit}
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Select Technician</label>
              <div className="space-y-2">
                {technicians.filter(t => t.status !== 'offline').map((tech) => (
                  <label key={tech.id} className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:border-blue-300">
                    <input type="radio" name="technician" value={tech.id} className="text-blue-600" />
                    <Avatar name={tech.name} size="sm" />
                    <div className="flex-1">
                      <p className="font-medium">{tech.name}</p>
                      <p className="text-xs text-gray-500">{tech.specialties.join(', ')}</p>
                    </div>
                    <div className="text-right">
                      <Badge variant={tech.status === 'available' ? 'success' : 'warning'} size="sm">
                        {tech.status}
                      </Badge>
                      <p className="text-xs text-gray-500 mt-1">{tech.active_jobs} active jobs</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Input label="Scheduled Date" type="date" />
              <Input label="Scheduled Time" type="time" />
            </div>

            <Input label="Estimated Duration (minutes)" type="number" defaultValue="60" />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Notes for Technician</label>
              <textarea className="w-full p-2 border rounded-lg" rows={3} placeholder="Special instructions..." />
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-2">
                <input type="checkbox" defaultChecked className="rounded" />
                <span className="text-sm">Notify technician via SMS</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" defaultChecked className="rounded" />
                <span className="text-sm">Notify tenant of scheduled visit</span>
              </label>
            </div>

            <ModalFooter>
              <Button variant="outline" onClick={() => setShowAssignModal(false)}>Cancel</Button>
              <Button>Assign & Schedule</Button>
            </ModalFooter>
          </div>
        )}
      </Modal>

      {/* Work Order Detail Drawer */}
      {selectedOrder && !showAssignModal && (
        <div className="fixed inset-y-0 right-0 w-96 bg-white shadow-xl border-l z-50 overflow-y-auto">
          <div className="p-4 border-b flex items-center justify-between">
            <h3 className="font-semibold">Work Order Details</h3>
            <Button variant="ghost" size="sm" onClick={() => setSelectedOrder(null)}>✕</Button>
          </div>
          <div className="p-4 space-y-4">
            <div>
              <Badge variant={getPriorityBadge(selectedOrder.priority).variant}>
                {getPriorityBadge(selectedOrder.priority).label}
              </Badge>
              <Badge variant={getStatusBadge(selectedOrder.status).variant} className="ml-2">
                {getStatusBadge(selectedOrder.status).label}
              </Badge>
            </div>
            
            <h4 className="text-lg font-medium">{selectedOrder.title}</h4>
            <p className="text-gray-600">{selectedOrder.description}</p>
            
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Property</span>
                <span>{selectedOrder.property}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Unit</span>
                <span>{selectedOrder.unit}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Tenant</span>
                <span>{selectedOrder.tenant_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Phone</span>
                <span>{selectedOrder.tenant_phone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Category</span>
                <span>{selectedOrder.category}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Created</span>
                <span>{formatRelativeTime(selectedOrder.created_at)}</span>
              </div>
            </div>

            {selectedOrder.assigned_to && (
              <div className="p-3 bg-blue-50 rounded-lg">
                <p className="text-sm font-medium text-blue-800">Assigned To</p>
                <div className="flex items-center gap-2 mt-2">
                  <Avatar name={technicians.find(t => t.id === selectedOrder.assigned_to)?.name || ''} size="sm" />
                  <span>{technicians.find(t => t.id === selectedOrder.assigned_to)?.name}</span>
                </div>
                {selectedOrder.scheduled_date && (
                  <p className="text-sm text-blue-600 mt-2">
                    📅 {formatDate(selectedOrder.scheduled_date)} at {selectedOrder.scheduled_time}
                  </p>
                )}
              </div>
            )}

            <div className="space-y-2 pt-4 border-t">
              {!selectedOrder.assigned_to && (
                <Button className="w-full" onClick={() => setShowAssignModal(true)}>
                  Assign Technician
                </Button>
              )}
              <Button variant="outline" className="w-full">Send Update to Tenant</Button>
              <Button variant="outline" className="w-full">Add Note</Button>
              <Button variant="outline" className="w-full">View History</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default WorkOrderDispatchPage;
