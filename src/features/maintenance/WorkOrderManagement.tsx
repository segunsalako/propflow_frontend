// Work Order Management Component
// src/features/maintenance/WorkOrderManagement.tsx

import React, { useState, useEffect } from 'react';
import {
  Wrench,
  Plus,
  Search,
  Filter,
  Clock,
  CheckCircle,
  AlertTriangle,
  XCircle,
  User,
  Building,
  Calendar,
  DollarSign,
  MessageSquare,
  Paperclip,
  ChevronRight,
  Loader2,
  Play,
  Pause,
  Timer,
  Camera,
  MapPin,
  Phone,
  Mail,
  Star,
  MoreVertical
} from 'lucide-react';
import { format, parseISO, formatDistanceToNow, differenceInHours } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface WorkOrder {
  id: string;
  number: string;
  title: string;
  description: string;
  category: 'plumbing' | 'electrical' | 'hvac' | 'appliance' | 'structural' | 'pest' | 'general' | 'emergency';
  priority: 'low' | 'medium' | 'high' | 'emergency';
  status: 'open' | 'assigned' | 'in_progress' | 'on_hold' | 'completed' | 'cancelled';
  property_id: string;
  property_name: string;
  unit_id?: string;
  unit_number?: string;
  tenant_id?: string;
  tenant_name?: string;
  tenant_phone?: string;
  tenant_email?: string;
  assigned_to?: string;
  technician_name?: string;
  vendor_id?: string;
  vendor_name?: string;
  scheduled_date?: string;
  completed_date?: string;
  estimated_cost?: number;
  actual_cost?: number;
  time_spent?: number;
  photos: WorkOrderPhoto[];
  notes: WorkOrderNote[];
  parts: WorkOrderPart[];
  access_instructions?: string;
  permission_to_enter: boolean;
  recurring?: boolean;
  recurrence_pattern?: string;
  sla_due_date?: string;
  created_at: string;
  updated_at: string;
  created_by: string;
}

interface WorkOrderPhoto {
  id: string;
  url: string;
  caption?: string;
  type: 'before' | 'after' | 'during';
  uploaded_at: string;
}

interface WorkOrderNote {
  id: string;
  content: string;
  author: string;
  created_at: string;
  is_internal: boolean;
}

interface WorkOrderPart {
  id: string;
  name: string;
  quantity: number;
  unit_cost: number;
  total_cost: number;
}

const workOrderApi = {
  getWorkOrders: async (filters?: Record<string, string>): Promise<WorkOrder[]> => {
    const response = await apiClient.get('/work-orders', { params: filters });
    return response.data;
  },
  getWorkOrder: async (id: string): Promise<WorkOrder> => {
    const response = await apiClient.get(`/work-orders/${id}`);
    return response.data;
  },
  createWorkOrder: async (data: Partial<WorkOrder>): Promise<WorkOrder> => {
    const response = await apiClient.post('/work-orders', data);
    return response.data;
  },
  updateWorkOrder: async (id: string, data: Partial<WorkOrder>): Promise<WorkOrder> => {
    const response = await apiClient.patch(`/work-orders/${id}`, data);
    return response.data;
  },
  updateStatus: async (id: string, status: string, notes?: string): Promise<void> => {
    await apiClient.post(`/work-orders/${id}/status`, { status, notes });
  },
  assignTechnician: async (id: string, technicianId: string): Promise<void> => {
    await apiClient.post(`/work-orders/${id}/assign`, { technician_id: technicianId });
  },
  addNote: async (id: string, content: string, isInternal: boolean): Promise<WorkOrderNote> => {
    const response = await apiClient.post(`/work-orders/${id}/notes`, { content, is_internal: isInternal });
    return response.data;
  },
  addPart: async (id: string, part: Partial<WorkOrderPart>): Promise<WorkOrderPart> => {
    const response = await apiClient.post(`/work-orders/${id}/parts`, part);
    return response.data;
  },
  uploadPhoto: async (id: string, file: File, type: string, caption?: string): Promise<WorkOrderPhoto> => {
    const formData = new FormData();
    formData.append('photo', file);
    formData.append('type', type);
    if (caption) formData.append('caption', caption);
    const response = await apiClient.post(`/work-orders/${id}/photos`, formData);
    return response.data;
  }
};

const categoryConfig = {
  plumbing: { label: 'Plumbing', icon: '🚿', color: 'bg-blue-100 text-blue-700' },
  electrical: { label: 'Electrical', icon: '⚡', color: 'bg-amber-100 text-amber-700' },
  hvac: { label: 'HVAC', icon: '❄️', color: 'bg-cyan-100 text-cyan-700' },
  appliance: { label: 'Appliance', icon: '🔧', color: 'bg-gray-100 text-gray-700' },
  structural: { label: 'Structural', icon: '🏠', color: 'bg-violet-100 text-violet-700' },
  pest: { label: 'Pest Control', icon: '🐜', color: 'bg-green-100 text-green-700' },
  general: { label: 'General', icon: '🔨', color: 'bg-slate-100 text-slate-700' },
  emergency: { label: 'Emergency', icon: '🚨', color: 'bg-red-100 text-red-700' }
};

const priorityConfig = {
  low: { label: 'Low', color: 'bg-gray-100 text-gray-700' },
  medium: { label: 'Medium', color: 'bg-blue-100 text-blue-700' },
  high: { label: 'High', color: 'bg-amber-100 text-amber-700' },
  emergency: { label: 'Emergency', color: 'bg-red-100 text-red-700' }
};

const statusConfig = {
  open: { label: 'Open', color: 'bg-blue-100 text-blue-700', icon: Clock },
  assigned: { label: 'Assigned', color: 'bg-violet-100 text-violet-700', icon: User },
  in_progress: { label: 'In Progress', color: 'bg-amber-100 text-amber-700', icon: Play },
  on_hold: { label: 'On Hold', color: 'bg-orange-100 text-orange-700', icon: Pause },
  completed: { label: 'Completed', color: 'bg-emerald-100 text-emerald-700', icon: CheckCircle },
  cancelled: { label: 'Cancelled', color: 'bg-gray-100 text-gray-500', icon: XCircle }
};

export const WorkOrderManagement: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedWorkOrder, setSelectedWorkOrder] = useState<WorkOrder | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list');

  useEffect(() => {
    loadWorkOrders();
  }, [statusFilter, priorityFilter]);

  const loadWorkOrders = async () => {
    try {
      setLoading(true);
      const filters: Record<string, string> = {};
      if (statusFilter !== 'all') filters.status = statusFilter;
      if (priorityFilter !== 'all') filters.priority = priorityFilter;
      const data = await workOrderApi.getWorkOrders(filters);
      setWorkOrders(data);
    } catch (error) {
      showToast('Failed to load work orders', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (workOrder: WorkOrder, newStatus: string) => {
    try {
      await workOrderApi.updateStatus(workOrder.id, newStatus);
      showToast('Status updated', 'success');
      loadWorkOrders();
    } catch (error) {
      showToast('Failed to update status', 'error');
    }
  };

  const filteredWorkOrders = workOrders.filter(wo => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        wo.number.toLowerCase().includes(query) ||
        wo.title.toLowerCase().includes(query) ||
        wo.property_name.toLowerCase().includes(query) ||
        wo.tenant_name?.toLowerCase().includes(query)
      );
    }
    return true;
  });

  const stats = {
    total: workOrders.length,
    open: workOrders.filter(wo => wo.status === 'open').length,
    inProgress: workOrders.filter(wo => wo.status === 'in_progress').length,
    overdue: workOrders.filter(wo => 
      wo.sla_due_date && new Date(wo.sla_due_date) < new Date() && 
      !['completed', 'cancelled'].includes(wo.status)
    ).length
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="animate-spin text-violet-600" size={32} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Work Orders</h1>
          <p className="text-gray-500 mt-1">Manage maintenance requests and work orders</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
        >
          <Plus size={18} />
          New Work Order
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
          <p className="text-sm text-gray-500">Total Work Orders</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-2xl font-bold text-blue-600">{stats.open}</p>
          <p className="text-sm text-gray-500">Open</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-2xl font-bold text-amber-600">{stats.inProgress}</p>
          <p className="text-sm text-gray-500">In Progress</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-2xl font-bold text-red-600">{stats.overdue}</p>
          <p className="text-sm text-gray-500">Overdue</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-4">
        <div className="flex items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search work orders..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              <option value="all">All</option>
              {Object.entries(statusConfig).map(([key, config]) => (
                <option key={key} value={key}>{config.label}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">Priority:</span>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              <option value="all">All</option>
              {Object.entries(priorityConfig).map(([key, config]) => (
                <option key={key} value={key}>{config.label}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Work Orders List */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        {filteredWorkOrders.length === 0 ? (
          <div className="text-center py-12">
            <Wrench className="mx-auto text-gray-300 mb-4" size={48} />
            <h3 className="font-semibold text-gray-900">No Work Orders</h3>
            <p className="text-gray-500 mt-1">No work orders match your filter criteria</p>
          </div>
        ) : (
          <div className="divide-y">
            {filteredWorkOrders.map(workOrder => {
              const category = categoryConfig[workOrder.category];
              const priority = priorityConfig[workOrder.priority];
              const status = statusConfig[workOrder.status];
              const StatusIcon = status.icon;
              const isOverdue = workOrder.sla_due_date && 
                new Date(workOrder.sla_due_date) < new Date() &&
                !['completed', 'cancelled'].includes(workOrder.status);
              const hoursOpen = differenceInHours(new Date(), parseISO(workOrder.created_at));

              return (
                <div
                  key={workOrder.id}
                  onClick={() => setSelectedWorkOrder(workOrder)}
                  className="p-6 hover:bg-gray-50 cursor-pointer transition"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className={`p-3 rounded-xl ${category.color}`}>
                        <span className="text-xl">{category.icon}</span>
                      </div>
                      <div>
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-mono text-gray-500">#{workOrder.number}</span>
                          <h3 className="font-semibold text-gray-900">{workOrder.title}</h3>
                          <Badge className={priority.color}>{priority.label}</Badge>
                          <Badge className={status.color}>
                            <StatusIcon size={14} className="mr-1" />
                            {status.label}
                          </Badge>
                          {isOverdue && (
                            <Badge className="bg-red-100 text-red-700 animate-pulse">
                              <AlertTriangle size={14} className="mr-1" />
                              Overdue
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                          <span className="flex items-center gap-1">
                            <Building size={14} />
                            {workOrder.property_name}
                            {workOrder.unit_number && ` #${workOrder.unit_number}`}
                          </span>
                          {workOrder.tenant_name && (
                            <span className="flex items-center gap-1">
                              <User size={14} />
                              {workOrder.tenant_name}
                            </span>
                          )}
                          <span className="flex items-center gap-1">
                            <Clock size={14} />
                            {formatDistanceToNow(parseISO(workOrder.created_at), { addSuffix: true })}
                          </span>
                          {workOrder.scheduled_date && (
                            <span className="flex items-center gap-1">
                              <Calendar size={14} />
                              Scheduled: {format(parseISO(workOrder.scheduled_date), 'MMM d')}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      {workOrder.technician_name && (
                        <div className="text-right">
                          <p className="text-sm text-gray-500">Assigned to</p>
                          <p className="font-medium text-gray-900">{workOrder.technician_name}</p>
                        </div>
                      )}
                      {workOrder.estimated_cost && (
                        <div className="text-right">
                          <p className="text-sm text-gray-500">Est. Cost</p>
                          <p className="font-medium text-gray-900">${workOrder.estimated_cost}</p>
                        </div>
                      )}
                      <ChevronRight className="text-gray-400" size={20} />
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="mt-4 flex items-center gap-2">
                    {workOrder.status === 'open' && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleStatusChange(workOrder, 'in_progress');
                        }}
                        className="px-3 py-1.5 text-sm bg-amber-600 text-white rounded-lg hover:bg-amber-700"
                      >
                        Start Work
                      </button>
                    )}
                    {workOrder.status === 'in_progress' && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleStatusChange(workOrder, 'completed');
                        }}
                        className="px-3 py-1.5 text-sm bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
                      >
                        Mark Complete
                      </button>
                    )}
                    <div className="flex items-center gap-1 text-sm text-gray-500">
                      {workOrder.photos.length > 0 && (
                        <span className="flex items-center gap-1">
                          <Camera size={14} />
                          {workOrder.photos.length}
                        </span>
                      )}
                      {workOrder.notes.length > 0 && (
                        <span className="flex items-center gap-1 ml-2">
                          <MessageSquare size={14} />
                          {workOrder.notes.length}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <CreateWorkOrderModal
          onClose={() => setShowCreateModal(false)}
          onCreated={() => {
            setShowCreateModal(false);
            loadWorkOrders();
          }}
        />
      )}

      {/* Detail Modal */}
      {selectedWorkOrder && (
        <WorkOrderDetailModal
          workOrder={selectedWorkOrder}
          onClose={() => setSelectedWorkOrder(null)}
          onUpdate={() => {
            loadWorkOrders();
          }}
        />
      )}
    </div>
  );
};

// Create Work Order Modal
interface CreateWorkOrderModalProps {
  onClose: () => void;
  onCreated: () => void;
}

const CreateWorkOrderModal: React.FC<CreateWorkOrderModalProps> = ({ onClose, onCreated }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'general',
    priority: 'medium',
    property_id: '',
    unit_id: '',
    scheduled_date: '',
    permission_to_enter: false,
    access_instructions: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      await workOrderApi.createWorkOrder(formData);
      showToast('Work order created', 'success');
      onCreated();
    } catch (error) {
      showToast('Failed to create work order', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="New Work Order" size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Title
          </label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
            required
            placeholder="e.g., Leaky faucet in bathroom"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            rows={3}
            placeholder="Detailed description of the issue..."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Category
            </label>
            <select
              value={formData.category}
              onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              {Object.entries(categoryConfig).map(([key, config]) => (
                <option key={key} value={key}>{config.icon} {config.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Priority
            </label>
            <select
              value={formData.priority}
              onChange={(e) => setFormData(prev => ({ ...prev, priority: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              {Object.entries(priorityConfig).map(([key, config]) => (
                <option key={key} value={key}>{config.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Property
            </label>
            <select
              value={formData.property_id}
              onChange={(e) => setFormData(prev => ({ ...prev, property_id: e.target.value }))}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              <option value="">Select property...</option>
              <option value="1">Sunset Apartments</option>
              <option value="2">Downtown Plaza</option>
              <option value="3">Harbor View Complex</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Unit (optional)
            </label>
            <select
              value={formData.unit_id}
              onChange={(e) => setFormData(prev => ({ ...prev, unit_id: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              <option value="">Common area / No unit</option>
              <option value="101">Unit 101</option>
              <option value="102">Unit 102</option>
              <option value="103">Unit 103</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Scheduled Date (optional)
          </label>
          <input
            type="datetime-local"
            value={formData.scheduled_date}
            onChange={(e) => setFormData(prev => ({ ...prev, scheduled_date: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div className="space-y-3 p-4 bg-gray-50 rounded-lg">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={formData.permission_to_enter}
              onChange={(e) => setFormData(prev => ({ ...prev, permission_to_enter: e.target.checked }))}
              className="rounded text-violet-600 focus:ring-violet-500"
            />
            <span className="text-sm text-gray-700">Permission to enter if tenant not home</span>
          </label>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Access Instructions
            </label>
            <input
              type="text"
              value={formData.access_instructions}
              onChange={(e) => setFormData(prev => ({ ...prev, access_instructions: e.target.value }))}
              placeholder="e.g., Key under mat, call before arriving"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50 flex items-center gap-2"
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            Create Work Order
          </button>
        </div>
      </form>
    </Modal>
  );
};

// Work Order Detail Modal
interface WorkOrderDetailModalProps {
  workOrder: WorkOrder;
  onClose: () => void;
  onUpdate: () => void;
}

const WorkOrderDetailModal: React.FC<WorkOrderDetailModalProps> = ({
  workOrder,
  onClose,
  onUpdate
}) => {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<'details' | 'notes' | 'photos' | 'parts'>('details');
  const [newNote, setNewNote] = useState('');
  const [isInternalNote, setIsInternalNote] = useState(false);

  const category = categoryConfig[workOrder.category];
  const priority = priorityConfig[workOrder.priority];
  const status = statusConfig[workOrder.status];

  const handleAddNote = async () => {
    if (!newNote.trim()) return;
    
    try {
      await workOrderApi.addNote(workOrder.id, newNote, isInternalNote);
      showToast('Note added', 'success');
      setNewNote('');
      onUpdate();
    } catch (error) {
      showToast('Failed to add note', 'error');
    }
  };

  const handleStatusChange = async (newStatus: string) => {
    try {
      await workOrderApi.updateStatus(workOrder.id, newStatus);
      showToast('Status updated', 'success');
      onUpdate();
    } catch (error) {
      showToast('Failed to update status', 'error');
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title={`Work Order #${workOrder.number}`} size="xl">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between p-4 bg-gray-50 rounded-lg">
          <div className="flex items-start gap-4">
            <div className={`p-3 rounded-xl ${category.color}`}>
              <span className="text-2xl">{category.icon}</span>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">{workOrder.title}</h3>
              <div className="flex items-center gap-2 mt-1">
                <Badge className={priority.color}>{priority.label}</Badge>
                <Badge className={status.color}>{status.label}</Badge>
                <Badge className={category.color}>{category.label}</Badge>
              </div>
            </div>
          </div>
          <select
            value={workOrder.status}
            onChange={(e) => handleStatusChange(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            {Object.entries(statusConfig).map(([key, config]) => (
              <option key={key} value={key}>{config.label}</option>
            ))}
          </select>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 border-b">
          {[
            { id: 'details', label: 'Details' },
            { id: 'notes', label: `Notes (${workOrder.notes.length})` },
            { id: 'photos', label: `Photos (${workOrder.photos.length})` },
            { id: 'parts', label: `Parts (${workOrder.parts.length})` }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2 font-medium border-b-2 -mb-px transition ${
                activeTab === tab.id
                  ? 'border-violet-600 text-violet-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        {activeTab === 'details' && (
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-500">Description</p>
                <p className="text-gray-900 mt-1">{workOrder.description || 'No description'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Property</p>
                <p className="text-gray-900 mt-1">
                  {workOrder.property_name}
                  {workOrder.unit_number && ` - Unit ${workOrder.unit_number}`}
                </p>
              </div>
              {workOrder.tenant_name && (
                <div>
                  <p className="text-sm text-gray-500">Tenant</p>
                  <p className="text-gray-900 mt-1">{workOrder.tenant_name}</p>
                  {workOrder.tenant_phone && (
                    <p className="text-sm text-gray-500 flex items-center gap-1">
                      <Phone size={14} /> {workOrder.tenant_phone}
                    </p>
                  )}
                </div>
              )}
              <div>
                <p className="text-sm text-gray-500">Access Instructions</p>
                <p className="text-gray-900 mt-1">
                  {workOrder.access_instructions || 'None provided'}
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  Permission to enter: {workOrder.permission_to_enter ? 'Yes' : 'No'}
                </p>
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-500">Assigned To</p>
                <p className="text-gray-900 mt-1">
                  {workOrder.technician_name || 'Unassigned'}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Scheduled Date</p>
                <p className="text-gray-900 mt-1">
                  {workOrder.scheduled_date 
                    ? format(parseISO(workOrder.scheduled_date), 'MMMM d, yyyy h:mm a')
                    : 'Not scheduled'}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Estimated Cost</p>
                <p className="text-gray-900 mt-1">
                  {workOrder.estimated_cost ? `$${workOrder.estimated_cost}` : 'Not estimated'}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Created</p>
                <p className="text-gray-900 mt-1">
                  {format(parseISO(workOrder.created_at), 'MMMM d, yyyy h:mm a')}
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'notes' && (
          <div className="space-y-4">
            {/* Add Note */}
            <div className="p-4 bg-gray-50 rounded-lg">
              <textarea
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                rows={3}
                placeholder="Add a note..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
              <div className="flex items-center justify-between mt-2">
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={isInternalNote}
                    onChange={(e) => setIsInternalNote(e.target.checked)}
                    className="rounded text-violet-600"
                  />
                  Internal note (not visible to tenant)
                </label>
                <button
                  onClick={handleAddNote}
                  disabled={!newNote.trim()}
                  className="px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700 disabled:opacity-50"
                >
                  Add Note
                </button>
              </div>
            </div>

            {/* Notes List */}
            <div className="space-y-3">
              {workOrder.notes.map(note => (
                <div key={note.id} className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-gray-900">{note.author}</span>
                      {note.is_internal && (
                        <Badge className="bg-gray-100 text-gray-600">Internal</Badge>
                      )}
                    </div>
                    <span className="text-sm text-gray-500">
                      {formatDistanceToNow(parseISO(note.created_at), { addSuffix: true })}
                    </span>
                  </div>
                  <p className="text-gray-700">{note.content}</p>
                </div>
              ))}
              {workOrder.notes.length === 0 && (
                <p className="text-center text-gray-500 py-4">No notes yet</p>
              )}
            </div>
          </div>
        )}

        {activeTab === 'photos' && (
          <div>
            {workOrder.photos.length > 0 ? (
              <div className="grid grid-cols-4 gap-4">
                {workOrder.photos.map(photo => (
                  <div key={photo.id} className="relative group">
                    <img
                      src={photo.url}
                      alt={photo.caption}
                      className="w-full h-32 object-cover rounded-lg"
                    />
                    <Badge className="absolute top-2 left-2 bg-black/50 text-white">
                      {photo.type}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-gray-500 py-4">No photos uploaded</p>
            )}
          </div>
        )}

        {activeTab === 'parts' && (
          <div>
            {workOrder.parts.length > 0 ? (
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Part</th>
                    <th className="px-4 py-2 text-right text-sm font-medium text-gray-500">Qty</th>
                    <th className="px-4 py-2 text-right text-sm font-medium text-gray-500">Unit Cost</th>
                    <th className="px-4 py-2 text-right text-sm font-medium text-gray-500">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {workOrder.parts.map(part => (
                    <tr key={part.id}>
                      <td className="px-4 py-3 text-gray-900">{part.name}</td>
                      <td className="px-4 py-3 text-right text-gray-600">{part.quantity}</td>
                      <td className="px-4 py-3 text-right text-gray-600">${part.unit_cost.toFixed(2)}</td>
                      <td className="px-4 py-3 text-right font-medium text-gray-900">${part.total_cost.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-gray-50">
                  <tr>
                    <td colSpan={3} className="px-4 py-3 text-right font-medium text-gray-900">Total</td>
                    <td className="px-4 py-3 text-right font-bold text-gray-900">
                      ${workOrder.parts.reduce((sum, p) => sum + p.total_cost, 0).toFixed(2)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            ) : (
              <p className="text-center text-gray-500 py-4">No parts added</p>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
};

export default WorkOrderManagement;
