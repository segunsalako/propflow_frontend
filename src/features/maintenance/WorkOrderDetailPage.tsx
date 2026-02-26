// Work Order Detail Page
// src/features/maintenance/WorkOrderDetailPage.tsx

import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { PageHeader, StatsCard } from '../../components/layout/Layout';
import { Card, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Modal, ModalFooter } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { workOrdersApi, teamApi } from '../../api/endpoints';
import { formatCurrency, formatDate, formatDateTime, formatRelativeTime, getStatusColor, formatStatus } from '../../lib/utils';
import type { WorkOrder, User } from '../../types';

export function WorkOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [workOrder, setWorkOrder] = useState<WorkOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  useEffect(() => {
    if (id) loadWorkOrder();
  }, [id]);

  const loadWorkOrder = async () => {
    try {
      setLoading(true);
      const data = await workOrdersApi.getById(id!);
      setWorkOrder(data);
    } catch (error) {
      console.error('Failed to load work order:', error);
      // Demo data
      setWorkOrder({
        id: id!,
        work_order_number: 'WO-2601-0042',
        property_id: '1',
        unit_id: '1',
        property_name: 'Sunset Apartments',
        property_address: '456 Sunset Blvd, San Francisco, CA 94122',
        unit_number: '203',
        location_detail: 'Master bathroom',
        category: 'plumbing',
        priority: 'high',
        title: 'Leaky faucet in bathroom',
        description: 'Tenant reports the bathroom faucet has been dripping constantly for the past week. Water is pooling under the sink cabinet.',
        status: 'in_progress',
        assigned_to: '1',
        assigned_to_name: 'Dave Maintenance',
        assigned_to_email: 'dave@demo.com',
        assigned_to_phone: '555-004-0004',
        assigned_at: '2026-01-10T14:30:00Z',
        scheduled_date: '2026-01-12',
        scheduled_time_start: '09:00',
        scheduled_time_end: '11:00',
        entry_permission: true,
        entry_instructions: 'Tenant will leave key under mat if not home.',
        started_at: '2026-01-12T09:15:00Z',
        tenant_name: 'John Smith',
        tenant_email: 'john@example.com',
        tenant_phone: '555-100-1000',
        created_at: '2026-01-09T10:00:00Z',
      } as any);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (newStatus: string) => {
    try {
      await workOrdersApi.updateStatus(id!, newStatus);
      loadWorkOrder();
    } catch (error) {
      console.error('Failed to update status:', error);
    }
  };

  if (loading || !workOrder) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  const statusSteps = ['open', 'assigned', 'in_progress', 'completed'];
  const currentStep = statusSteps.indexOf(workOrder.status);

  return (
    <div>
      <PageHeader
        title={workOrder.title}
        description={`${workOrder.work_order_number} • ${workOrder.property_name}`}
        breadcrumbs={[
          { label: 'Maintenance', href: '/maintenance' },
          { label: workOrder.work_order_number || 'Work Order' },
        ]}
        actions={
          <div className="flex items-center gap-3">
            {workOrder.status === 'open' && (
              <Button onClick={() => setShowAssignModal(true)}>
                Assign Technician
              </Button>
            )}
            {workOrder.status === 'assigned' && (
              <Button onClick={() => updateStatus('in_progress')}>
                Start Work
              </Button>
            )}
            {workOrder.status === 'in_progress' && (
              <Button onClick={() => setShowCompleteModal(true)}>
                Complete Work Order
              </Button>
            )}
            <Button variant="outline" onClick={() => setShowEditModal(true)}>
              Edit
            </Button>
          </div>
        }
      />

      {/* Status Progress */}
      <Card className="mb-6">
        <div className="flex items-center justify-between">
          {statusSteps.map((step, index) => (
            <div key={step} className="flex items-center flex-1">
              <div className="flex flex-col items-center flex-1">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-medium ${
                  index <= currentStep
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 text-gray-500'
                }`}>
                  {index < currentStep ? (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    index + 1
                  )}
                </div>
                <p className={`mt-2 text-sm font-medium ${
                  index <= currentStep ? 'text-blue-600' : 'text-gray-500'
                }`}>
                  {formatStatus(step)}
                </p>
              </div>
              {index < statusSteps.length - 1 && (
                <div className={`flex-1 h-1 mx-2 ${
                  index < currentStep ? 'bg-blue-600' : 'bg-gray-200'
                }`} />
              )}
            </div>
          ))}
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Work Order Details */}
          <Card>
            <CardHeader title="Details" />
            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-gray-500">Category</p>
                <p className="font-medium capitalize">{workOrder.category}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Priority</p>
                <Badge variant={getStatusColor(workOrder.priority)}>{workOrder.priority}</Badge>
              </div>
              <div>
                <p className="text-sm text-gray-500">Status</p>
                <Badge variant={getStatusColor(workOrder.status)}>{formatStatus(workOrder.status)}</Badge>
              </div>
              <div>
                <p className="text-sm text-gray-500">Created</p>
                <p className="font-medium">{formatRelativeTime(workOrder.created_at!)}</p>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t">
              <p className="text-sm text-gray-500 mb-2">Description</p>
              <p className="text-gray-700 whitespace-pre-wrap">{workOrder.description}</p>
            </div>

            {workOrder.location_detail && (
              <div className="mt-4">
                <p className="text-sm text-gray-500">Location Detail</p>
                <p className="font-medium">{workOrder.location_detail}</p>
              </div>
            )}
          </Card>

          {/* Schedule */}
          {(workOrder.scheduled_date || workOrder.entry_permission !== undefined) && (
            <Card>
              <CardHeader title="Schedule & Access" />
              <div className="grid grid-cols-2 gap-6">
                {workOrder.scheduled_date && (
                  <div>
                    <p className="text-sm text-gray-500">Scheduled Date</p>
                    <p className="font-medium">{formatDate(workOrder.scheduled_date)}</p>
                    {workOrder.scheduled_time_start && (
                      <p className="text-sm text-gray-500">
                        {workOrder.scheduled_time_start} - {workOrder.scheduled_time_end}
                      </p>
                    )}
                  </div>
                )}
                <div>
                  <p className="text-sm text-gray-500">Entry Permission</p>
                  <Badge variant={workOrder.entry_permission ? 'success' : 'warning'}>
                    {workOrder.entry_permission ? 'Permission Granted' : 'Tenant Present Required'}
                  </Badge>
                </div>
              </div>
              {workOrder.entry_instructions && (
                <div className="mt-4">
                  <p className="text-sm text-gray-500">Entry Instructions</p>
                  <p className="text-gray-700">{workOrder.entry_instructions}</p>
                </div>
              )}
            </Card>
          )}

          {/* Costs (if completed) */}
          {workOrder.status === 'completed' && (
            <Card>
              <CardHeader title="Costs" />
              <div className="space-y-3">
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-600">Labor</span>
                  <span className="font-medium">{formatCurrency(workOrder.labor_cost || 0)}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-600">Parts</span>
                  <span className="font-medium">{formatCurrency(workOrder.parts_cost || 0)}</span>
                </div>
                {workOrder.vendor_cost && (
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-gray-600">Vendor</span>
                    <span className="font-medium">{formatCurrency(workOrder.vendor_cost)}</span>
                  </div>
                )}
                <div className="flex justify-between py-2">
                  <span className="font-semibold">Total</span>
                  <span className="font-bold">
                    {formatCurrency(
                      (workOrder.labor_cost || 0) +
                      (workOrder.parts_cost || 0) +
                      (workOrder.vendor_cost || 0)
                    )}
                  </span>
                </div>
                {workOrder.billable_to_tenant && (
                  <p className="text-sm text-yellow-600">⚠️ This work order is billable to tenant</p>
                )}
              </div>
            </Card>
          )}

          {/* Completion Notes */}
          {workOrder.completion_notes && (
            <Card>
              <CardHeader title="Completion Notes" />
              <p className="text-gray-700 whitespace-pre-wrap">{workOrder.completion_notes}</p>
            </Card>
          )}

          {/* Activity Timeline */}
          <Card>
            <CardHeader title="Activity" />
            <div className="space-y-4">
              {workOrder.completed_at && (
                <TimelineItem
                  icon="✅"
                  title="Work order completed"
                  time={formatDateTime(workOrder.completed_at)}
                />
              )}
              {workOrder.started_at && (
                <TimelineItem
                  icon="🔧"
                  title="Work started"
                  subtitle={workOrder.assigned_to_name}
                  time={formatDateTime(workOrder.started_at)}
                />
              )}
              {workOrder.assigned_at && (
                <TimelineItem
                  icon="👤"
                  title={`Assigned to ${workOrder.assigned_to_name}`}
                  time={formatDateTime(workOrder.assigned_at)}
                />
              )}
              <TimelineItem
                icon="📝"
                title="Work order created"
                time={formatDateTime(workOrder.created_at!)}
              />
            </div>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Location */}
          <Card>
            <CardHeader title="Location" />
            <div className="space-y-4">
              <div>
                <Link 
                  to={`/properties/${workOrder.property_id}`}
                  className="font-medium text-blue-600 hover:text-blue-700"
                >
                  {workOrder.property_name}
                </Link>
                <p className="text-sm text-gray-500">{workOrder.property_address}</p>
              </div>
              {workOrder.unit_number && (
                <div>
                  <p className="text-sm text-gray-500">Unit</p>
                  <Link 
                    to={`/units/${workOrder.unit_id}`}
                    className="font-medium text-blue-600 hover:text-blue-700"
                  >
                    Unit {workOrder.unit_number}
                  </Link>
                </div>
              )}
            </div>
          </Card>

          {/* Assigned Tech */}
          {workOrder.assigned_to && (
            <Card>
              <CardHeader title="Assigned Technician" />
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-green-100 text-green-600 flex items-center justify-center text-lg font-semibold">
                  {workOrder.assigned_to_name?.split(' ').map(n => n[0]).join('')}
                </div>
                <div>
                  <p className="font-medium">{workOrder.assigned_to_name}</p>
                  <p className="text-sm text-gray-500">{workOrder.assigned_to_email}</p>
                  {workOrder.assigned_to_phone && (
                    <p className="text-sm text-gray-500">{workOrder.assigned_to_phone}</p>
                  )}
                </div>
              </div>
            </Card>
          )}

          {/* Tenant Contact */}
          {workOrder.tenant_name && (
            <Card>
              <CardHeader title="Tenant Contact" />
              <div className="space-y-3">
                <div>
                  <p className="font-medium">{workOrder.tenant_name}</p>
                </div>
                {workOrder.tenant_email && (
                  <div className="flex items-center gap-2 text-sm">
                    <span>📧</span>
                    <a href={`mailto:${workOrder.tenant_email}`} className="text-blue-600 hover:text-blue-700">
                      {workOrder.tenant_email}
                    </a>
                  </div>
                )}
                {workOrder.tenant_phone && (
                  <div className="flex items-center gap-2 text-sm">
                    <span>📱</span>
                    <a href={`tel:${workOrder.tenant_phone}`} className="text-blue-600 hover:text-blue-700">
                      {workOrder.tenant_phone}
                    </a>
                  </div>
                )}
              </div>
            </Card>
          )}

          {/* Photos */}
          <Card>
            <CardHeader title="Photos" action={<Button variant="ghost" size="sm">+ Add</Button>} />
            <div className="text-center py-8">
              <span className="text-4xl">📷</span>
              <p className="text-gray-500 text-sm mt-2">No photos attached</p>
            </div>
          </Card>
        </div>
      </div>

      {/* Assign Modal */}
      <AssignTechModal
        workOrderId={workOrder.id}
        isOpen={showAssignModal}
        onClose={() => setShowAssignModal(false)}
        onSuccess={() => {
          setShowAssignModal(false);
          loadWorkOrder();
        }}
      />

      {/* Complete Modal */}
      <CompleteWorkOrderModal
        workOrderId={workOrder.id}
        isOpen={showCompleteModal}
        onClose={() => setShowCompleteModal(false)}
        onSuccess={() => {
          setShowCompleteModal(false);
          loadWorkOrder();
        }}
      />
    </div>
  );
}

// Timeline Item Component
function TimelineItem({ icon, title, subtitle, time }: { icon: string; title: string; subtitle?: string; time: string }) {
  return (
    <div className="flex gap-4">
      <div className="flex flex-col items-center">
        <span className="text-lg">{icon}</span>
        <div className="w-px h-full bg-gray-200" />
      </div>
      <div className="flex-1 pb-4">
        <p className="font-medium text-gray-900">{title}</p>
        {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
        <p className="text-xs text-gray-400">{time}</p>
      </div>
    </div>
  );
}

// Assign Technician Modal
function AssignTechModal({ workOrderId, isOpen, onClose, onSuccess }: {
  workOrderId: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [technicians, setTechnicians] = useState<User[]>([]);
  const [selectedTech, setSelectedTech] = useState('');
  const [scheduledDate, setScheduledDate] = useState('');

  useEffect(() => {
    if (isOpen) {
      teamApi.getAll({ role: 'maintenance_tech' }).then(res => {
        setTechnicians(res.data || []);
      }).catch(() => {
        setTechnicians([
          { id: '1', first_name: 'Dave', last_name: 'Maintenance', email: 'dave@demo.com' } as User,
          { id: '2', first_name: 'Mike', last_name: 'Tech', email: 'mike@demo.com' } as User,
        ]);
      });
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await workOrdersApi.assign(workOrderId, selectedTech);
      onSuccess();
    } catch (error) {
      console.error('Failed to assign:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Assign Technician">
      <form onSubmit={handleSubmit}>
        <div className="space-y-4">
          <Select
            label="Technician"
            options={[
              { value: '', label: 'Select a technician...' },
              ...technicians.map(t => ({
                value: t.id,
                label: `${t.first_name} ${t.last_name}`,
              })),
            ]}
            value={selectedTech}
            onChange={(e) => setSelectedTech(e.target.value)}
            required
          />
          <Input
            label="Scheduled Date"
            type="date"
            value={scheduledDate}
            onChange={(e) => setScheduledDate(e.target.value)}
          />
        </div>
        <ModalFooter>
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={loading} disabled={!selectedTech}>Assign</Button>
        </ModalFooter>
      </form>
    </Modal>
  );
}

// Complete Work Order Modal
function CompleteWorkOrderModal({ workOrderId, isOpen, onClose, onSuccess }: {
  workOrderId: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    completion_notes: '',
    labor_cost: '',
    parts_cost: '',
    billable_to_tenant: false,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await workOrdersApi.complete(workOrderId, {
        completion_notes: formData.completion_notes,
        labor_cost: formData.labor_cost ? parseFloat(formData.labor_cost) : 0,
        parts_cost: formData.parts_cost ? parseFloat(formData.parts_cost) : 0,
        billable_to_tenant: formData.billable_to_tenant,
      });
      onSuccess();
    } catch (error) {
      console.error('Failed to complete:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Complete Work Order" size="md">
      <form onSubmit={handleSubmit}>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Completion Notes</label>
            <textarea
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={4}
              value={formData.completion_notes}
              onChange={(e) => setFormData({ ...formData, completion_notes: e.target.value })}
              placeholder="Describe the work completed..."
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Labor Cost"
              type="number"
              step="0.01"
              value={formData.labor_cost}
              onChange={(e) => setFormData({ ...formData, labor_cost: e.target.value })}
              placeholder="0.00"
            />
            <Input
              label="Parts Cost"
              type="number"
              step="0.01"
              value={formData.parts_cost}
              onChange={(e) => setFormData({ ...formData, parts_cost: e.target.value })}
              placeholder="0.00"
            />
          </div>

          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={formData.billable_to_tenant}
              onChange={(e) => setFormData({ ...formData, billable_to_tenant: e.target.checked })}
              className="rounded border-gray-300"
            />
            <span className="text-sm text-gray-700">Bill to tenant</span>
          </label>
        </div>

        <ModalFooter>
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={loading}>Complete Work Order</Button>
        </ModalFooter>
      </form>
    </Modal>
  );
}

export default WorkOrderDetailPage;
