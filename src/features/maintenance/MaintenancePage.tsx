// Maintenance / Work Orders Page
// src/features/maintenance/MaintenancePage.tsx

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader, StatsCard } from '../../components/layout/Layout';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { Select } from '../../components/ui/Select';
import { Table, Pagination } from '../../components/ui/Table';
import { Modal, ModalFooter } from '../../components/ui/Modal';
import { workOrdersApi } from '../../api/endpoints';
import { formatDate, formatRelativeTime, getStatusColor, formatStatus, cn } from '../../lib/utils';
import type { WorkOrder } from '../../types';

export function MaintenancePage() {
  const navigate = useNavigate();
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [showAddModal, setShowAddModal] = useState(false);

  useEffect(() => {
    loadWorkOrders();
    loadStats();
  }, [page, statusFilter, priorityFilter]);

  const loadWorkOrders = async () => {
    try {
      setLoading(true);
      const params: any = { page, limit: 10 };
      if (statusFilter) params.status = statusFilter;
      if (priorityFilter) params.priority = priorityFilter;
      
      const response = await workOrdersApi.getAll(params);
      setWorkOrders(response.data);
      setTotalPages(response.meta.totalPages);
      setTotal(response.meta.total);
    } catch (error) {
      console.error('Failed to load work orders:', error);
      // Demo data
      setWorkOrders([
        { id: '1', work_order_number: 'WO-2601-0001', title: 'HVAC Not Working', category: 'hvac', priority: 'high', status: 'in_progress', property_name: 'Sunset Apartments', unit_number: '203', assigned_to_name: 'Mike Tech', created_at: new Date(Date.now() - 86400000).toISOString() },
        { id: '2', work_order_number: 'WO-2601-0002', title: 'Leaking Faucet', category: 'plumbing', priority: 'normal', status: 'open', property_name: 'Oak Valley', unit_number: '105', assigned_to_name: null, created_at: new Date(Date.now() - 172800000).toISOString() },
        { id: '3', work_order_number: 'WO-2601-0003', title: 'Broken Window', category: 'general', priority: 'normal', status: 'assigned', property_name: 'Sunset Apartments', unit_number: '408', assigned_to_name: 'John Fix', created_at: new Date(Date.now() - 259200000).toISOString() },
        { id: '4', work_order_number: 'WO-2601-0004', title: 'No Hot Water', category: 'plumbing', priority: 'emergency', status: 'open', property_name: 'Downtown Lofts', unit_number: '312', assigned_to_name: null, created_at: new Date(Date.now() - 3600000).toISOString() },
        { id: '5', work_order_number: 'WO-2601-0005', title: 'Light Fixture Replacement', category: 'electrical', priority: 'low', status: 'completed', property_name: 'Oak Valley', unit_number: '201', assigned_to_name: 'Mike Tech', created_at: new Date(Date.now() - 432000000).toISOString(), completed_at: new Date(Date.now() - 86400000).toISOString() },
      ] as any);
      setTotalPages(1);
      setTotal(5);
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const data = await workOrdersApi.getStats();
      setStats(data);
    } catch (error) {
      setStats({ open: 12, in_progress: 8, completed: 156, emergency: 1, avg_completion_hours: 18 });
    }
  };

  const getPriorityIcon = (priority: string) => {
    if (priority === 'emergency') return '🚨';
    if (priority === 'high') return '⚠️';
    return null;
  };

  const columns = [
    {
      key: 'title',
      header: 'Work Order',
      render: (wo: any) => (
        <div>
          <div className="flex items-center gap-2">
            {getPriorityIcon(wo.priority)}
            <p className="font-medium text-gray-900">{wo.title}</p>
          </div>
          <p className="text-xs text-gray-500">{wo.work_order_number}</p>
        </div>
      ),
    },
    {
      key: 'location',
      header: 'Location',
      render: (wo: any) => (
        <div>
          <p className="text-gray-900">Unit {wo.unit_number}</p>
          <p className="text-xs text-gray-500">{wo.property_name}</p>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      render: (wo: any) => (
        <Badge variant="gray">{formatStatus(wo.category)}</Badge>
      ),
    },
    {
      key: 'priority',
      header: 'Priority',
      render: (wo: any) => (
        <Badge variant={getStatusColor(wo.priority)}>
          {formatStatus(wo.priority)}
        </Badge>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (wo: any) => (
        <Badge variant={getStatusColor(wo.status)}>
          {formatStatus(wo.status)}
        </Badge>
      ),
    },
    {
      key: 'assigned',
      header: 'Assigned To',
      render: (wo: any) => wo.assigned_to_name || <span className="text-gray-400">Unassigned</span>,
    },
    {
      key: 'created',
      header: 'Created',
      render: (wo: any) => (
        <span className="text-gray-500">{formatRelativeTime(wo.created_at)}</span>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Maintenance"
        description="Manage work orders and maintenance requests"
        actions={
          <Button onClick={() => setShowAddModal(true)}>
            + New Work Order
          </Button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
        <StatsCard title="Open" value={stats?.open || 0} color="blue" />
        <StatsCard title="In Progress" value={stats?.in_progress || 0} color="yellow" />
        <StatsCard title="Emergency" value={stats?.emergency || 0} color="red" />
        <StatsCard title="Completed (MTD)" value={stats?.completed || 0} color="green" />
        <StatsCard title="Avg Resolution" value={`${stats?.avg_completion_hours || 0}h`} color="purple" />
      </div>

      <Card>
        {/* Filters */}
        <div className="flex flex-wrap items-center gap-4 mb-6">
          <div className="flex-1 min-w-[200px] max-w-sm">
            <Input
              placeholder="Search work orders..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select
            options={[
              { value: '', label: 'All Statuses' },
              { value: 'open', label: 'Open' },
              { value: 'assigned', label: 'Assigned' },
              { value: 'in_progress', label: 'In Progress' },
              { value: 'completed', label: 'Completed' },
            ]}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-40"
          />
          <Select
            options={[
              { value: '', label: 'All Priorities' },
              { value: 'emergency', label: 'Emergency' },
              { value: 'high', label: 'High' },
              { value: 'normal', label: 'Normal' },
              { value: 'low', label: 'Low' },
            ]}
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="w-40"
          />
        </div>

        {/* Table */}
        <Table
          columns={columns}
          data={workOrders}
          keyExtractor={(wo) => wo.id}
          onRowClick={(wo) => navigate(`/maintenance/${wo.id}`)}
          loading={loading}
          emptyMessage="No work orders found"
        />

        {total > 10 && (
          <Pagination
            page={page}
            totalPages={totalPages}
            total={total}
            limit={10}
            onPageChange={setPage}
          />
        )}
      </Card>

      {/* Add Work Order Modal */}
      <AddWorkOrderModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSuccess={() => {
          setShowAddModal(false);
          loadWorkOrders();
          loadStats();
        }}
      />
    </div>
  );
}

function AddWorkOrderModal({ isOpen, onClose, onSuccess }: { isOpen: boolean; onClose: () => void; onSuccess: () => void }) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'general',
    priority: 'normal',
    property_id: '',
    unit_id: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await workOrdersApi.create(formData);
      onSuccess();
    } catch (error) {
      console.error('Failed to create work order:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="New Work Order" size="lg">
      <form onSubmit={handleSubmit}>
        <div className="space-y-4">
          <Input
            label="Title"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="Brief description of the issue"
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Category"
              options={[
                { value: 'plumbing', label: 'Plumbing' },
                { value: 'electrical', label: 'Electrical' },
                { value: 'hvac', label: 'HVAC' },
                { value: 'appliance', label: 'Appliance' },
                { value: 'flooring', label: 'Flooring' },
                { value: 'painting', label: 'Painting' },
                { value: 'general', label: 'General' },
                { value: 'other', label: 'Other' },
              ]}
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            />
            <Select
              label="Priority"
              options={[
                { value: 'low', label: 'Low' },
                { value: 'normal', label: 'Normal' },
                { value: 'high', label: 'High' },
                { value: 'emergency', label: 'Emergency' },
              ]}
              value={formData.priority}
              onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              className="block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              rows={4}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Detailed description of the maintenance issue..."
            />
          </div>
        </div>
        <ModalFooter>
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={loading}>Create Work Order</Button>
        </ModalFooter>
      </form>
    </Modal>
  );
}

export default MaintenancePage;
