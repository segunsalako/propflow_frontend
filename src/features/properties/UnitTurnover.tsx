// Unit Turnover Management Component
// src/features/properties/UnitTurnover.tsx

import React, { useState, useEffect } from 'react';
import {
  Home,
  CheckCircle,
  Circle,
  Clock,
  Calendar,
  User,
  DollarSign,
  Wrench,
  Camera,
  FileText,
  ChevronRight,
  Plus,
  Loader2,
  AlertTriangle,
  Play,
  Pause,
  CheckSquare
} from 'lucide-react';
import { format, differenceInDays, addDays } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface TurnoverUnit {
  id: string;
  property_id: string;
  property_name: string;
  unit_number: string;
  previous_tenant: string;
  move_out_date: string;
  expected_ready_date: string;
  actual_ready_date?: string;
  status: 'pending' | 'in_progress' | 'inspection' | 'ready' | 'listed';
  monthly_rent: number;
  tasks: TurnoverTask[];
  inspection?: TurnoverInspection;
  photos?: string[];
  notes?: string;
}

interface TurnoverTask {
  id: string;
  name: string;
  category: 'cleaning' | 'repairs' | 'painting' | 'flooring' | 'appliances' | 'other';
  status: 'pending' | 'in_progress' | 'completed';
  assigned_to?: string;
  estimated_cost?: number;
  actual_cost?: number;
  due_date?: string;
  completed_at?: string;
}

interface TurnoverInspection {
  id: string;
  type: 'move_out' | 'move_in';
  date: string;
  inspector: string;
  condition_rating: 'excellent' | 'good' | 'fair' | 'poor';
  damages: Array<{
    area: string;
    description: string;
    cost: number;
    photo_url?: string;
  }>;
  security_deposit: number;
  deductions: number;
  refund_amount: number;
}

const unitTurnoverApi = {
  getTurnovers: async (): Promise<TurnoverUnit[]> => {
    const response = await apiClient.get('/turnovers');
    return response.data;
  },
  getTurnover: async (id: string): Promise<TurnoverUnit> => {
    const response = await apiClient.get(`/turnovers/${id}`);
    return response.data;
  },
  updateTask: async (turnoverId: string, taskId: string, data: Partial<TurnoverTask>): Promise<void> => {
    await apiClient.patch(`/turnovers/${turnoverId}/tasks/${taskId}`, data);
  },
  addTask: async (turnoverId: string, task: Partial<TurnoverTask>): Promise<TurnoverTask> => {
    const response = await apiClient.post(`/turnovers/${turnoverId}/tasks`, task);
    return response.data;
  },
  markReady: async (turnoverId: string): Promise<void> => {
    await apiClient.post(`/turnovers/${turnoverId}/ready`);
  },
  createListing: async (turnoverId: string): Promise<void> => {
    await apiClient.post(`/turnovers/${turnoverId}/list`);
  }
};

const statusConfig = {
  pending: { label: 'Pending', color: 'bg-gray-100 text-gray-700', icon: Circle },
  in_progress: { label: 'In Progress', color: 'bg-blue-100 text-blue-700', icon: Play },
  inspection: { label: 'Inspection', color: 'bg-amber-100 text-amber-700', icon: Camera },
  ready: { label: 'Ready', color: 'bg-emerald-100 text-emerald-700', icon: CheckCircle },
  listed: { label: 'Listed', color: 'bg-violet-100 text-violet-700', icon: Home }
};

const categoryConfig: Record<string, { label: string; color: string }> = {
  cleaning: { label: 'Cleaning', color: 'bg-cyan-100 text-cyan-700' },
  repairs: { label: 'Repairs', color: 'bg-amber-100 text-amber-700' },
  painting: { label: 'Painting', color: 'bg-violet-100 text-violet-700' },
  flooring: { label: 'Flooring', color: 'bg-emerald-100 text-emerald-700' },
  appliances: { label: 'Appliances', color: 'bg-blue-100 text-blue-700' },
  other: { label: 'Other', color: 'bg-gray-100 text-gray-700' }
};

export const UnitTurnover: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [turnovers, setTurnovers] = useState<TurnoverUnit[]>([]);
  const [selectedTurnover, setSelectedTurnover] = useState<TurnoverUnit | null>(null);
  const [filter, setFilter] = useState<string>('all');
  const [showTaskModal, setShowTaskModal] = useState(false);

  useEffect(() => {
    loadTurnovers();
  }, []);

  const loadTurnovers = async () => {
    try {
      setLoading(true);
      const data = await unitTurnoverApi.getTurnovers();
      setTurnovers(data);
    } catch (error) {
      showToast('Failed to load turnovers', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleTaskStatusChange = async (turnover: TurnoverUnit, task: TurnoverTask, newStatus: TurnoverTask['status']) => {
    try {
      await unitTurnoverApi.updateTask(turnover.id, task.id, { status: newStatus });
      loadTurnovers();
      showToast('Task updated', 'success');
    } catch (error) {
      showToast('Failed to update task', 'error');
    }
  };

  const filteredTurnovers = turnovers.filter(t => {
    if (filter === 'all') return true;
    return t.status === filter;
  });

  const stats = {
    total: turnovers.length,
    pending: turnovers.filter(t => t.status === 'pending').length,
    inProgress: turnovers.filter(t => t.status === 'in_progress').length,
    ready: turnovers.filter(t => t.status === 'ready' || t.status === 'listed').length,
    vacancyLoss: turnovers.reduce((sum, t) => {
      const days = differenceInDays(new Date(), new Date(t.move_out_date));
      return sum + (days * (t.monthly_rent / 30));
    }, 0)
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
          <h1 className="text-2xl font-bold text-gray-900">Unit Turnover</h1>
          <p className="text-gray-500 mt-1">Manage make-ready process for vacant units</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-5 gap-4">
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
          <p className="text-sm text-gray-500">Total Units</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-2xl font-bold text-amber-600">{stats.pending}</p>
          <p className="text-sm text-gray-500">Pending Start</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-2xl font-bold text-blue-600">{stats.inProgress}</p>
          <p className="text-sm text-gray-500">In Progress</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-2xl font-bold text-emerald-600">{stats.ready}</p>
          <p className="text-sm text-gray-500">Ready/Listed</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-2xl font-bold text-red-600">${stats.vacancyLoss.toLocaleString()}</p>
          <p className="text-sm text-gray-500">Vacancy Loss</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2">
        {['all', 'pending', 'in_progress', 'inspection', 'ready', 'listed'].map(status => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              filter === status
                ? 'bg-violet-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {status === 'all' ? 'All' : statusConfig[status as keyof typeof statusConfig]?.label}
          </button>
        ))}
      </div>

      {/* Turnovers List */}
      <div className="space-y-4">
        {filteredTurnovers.map(turnover => {
          const config = statusConfig[turnover.status];
          const Icon = config.icon;
          const completedTasks = turnover.tasks.filter(t => t.status === 'completed').length;
          const totalTasks = turnover.tasks.length;
          const progress = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
          const daysVacant = differenceInDays(new Date(), new Date(turnover.move_out_date));
          const totalCost = turnover.tasks.reduce((sum, t) => sum + (t.actual_cost || t.estimated_cost || 0), 0);

          return (
            <div
              key={turnover.id}
              className="bg-white rounded-xl shadow-sm overflow-hidden"
            >
              {/* Header */}
              <div className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-gray-100 rounded-xl">
                      <Home className="text-gray-600" size={24} />
                    </div>
                    <div>
                      <div className="flex items-center gap-3">
                        <h3 className="font-semibold text-gray-900">
                          {turnover.property_name} - Unit {turnover.unit_number}
                        </h3>
                        <Badge className={config.color}>
                          <Icon size={14} className="mr-1" />
                          {config.label}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                        <span className="flex items-center gap-1">
                          <User size={14} />
                          Previous: {turnover.previous_tenant}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar size={14} />
                          Move-out: {format(new Date(turnover.move_out_date), 'MMM d, yyyy')}
                        </span>
                        <span className={`flex items-center gap-1 font-medium ${daysVacant > 14 ? 'text-red-600' : ''}`}>
                          <Clock size={14} />
                          {daysVacant} days vacant
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="font-semibold text-gray-900">${turnover.monthly_rent.toLocaleString()}/mo</p>
                    <p className="text-sm text-gray-500 mt-1">
                      Est. cost: ${totalCost.toLocaleString()}
                    </p>
                  </div>
                </div>

                {/* Progress */}
                <div className="mt-4">
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span className="text-gray-500">Task Progress</span>
                    <span className="font-medium text-gray-900">{completedTasks}/{totalTasks} tasks</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-violet-600 rounded-full transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="mt-4 flex items-center gap-3">
                  <button
                    onClick={() => setSelectedTurnover(turnover)}
                    className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700"
                  >
                    View Details
                  </button>
                  {turnover.status === 'in_progress' && (
                    <button
                      onClick={() => {
                        setSelectedTurnover(turnover);
                        setShowTaskModal(true);
                      }}
                      className="px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 flex items-center gap-2"
                    >
                      <Plus size={16} />
                      Add Task
                    </button>
                  )}
                  {turnover.status === 'ready' && (
                    <button
                      onClick={async () => {
                        await unitTurnoverApi.createListing(turnover.id);
                        loadTurnovers();
                        showToast('Listing created', 'success');
                      }}
                      className="px-4 py-2 bg-emerald-600 text-white font-medium rounded-lg hover:bg-emerald-700"
                    >
                      Create Listing
                    </button>
                  )}
                </div>
              </div>

              {/* Tasks Preview */}
              {turnover.tasks.length > 0 && (
                <div className="px-6 pb-6">
                  <div className="border-t pt-4">
                    <h4 className="text-sm font-medium text-gray-700 mb-3">Tasks</h4>
                    <div className="grid grid-cols-2 gap-2">
                      {turnover.tasks.slice(0, 4).map(task => (
                        <div
                          key={task.id}
                          className="flex items-center gap-3 p-2 rounded-lg bg-gray-50"
                        >
                          <button
                            onClick={() => handleTaskStatusChange(
                              turnover,
                              task,
                              task.status === 'completed' ? 'pending' : 'completed'
                            )}
                            className={`p-1 rounded ${
                              task.status === 'completed'
                                ? 'text-emerald-600'
                                : 'text-gray-400 hover:text-gray-600'
                            }`}
                          >
                            {task.status === 'completed' ? (
                              <CheckCircle size={18} />
                            ) : (
                              <Circle size={18} />
                            )}
                          </button>
                          <div className="flex-1 min-w-0">
                            <p className={`text-sm truncate ${
                              task.status === 'completed' ? 'line-through text-gray-400' : 'text-gray-700'
                            }`}>
                              {task.name}
                            </p>
                          </div>
                          <Badge className={categoryConfig[task.category]?.color} size="sm">
                            {task.category}
                          </Badge>
                        </div>
                      ))}
                    </div>
                    {turnover.tasks.length > 4 && (
                      <p className="text-sm text-gray-500 mt-2">
                        +{turnover.tasks.length - 4} more tasks
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {filteredTurnovers.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center">
          <Home className="mx-auto text-gray-300 mb-4" size={48} />
          <h3 className="font-semibold text-gray-900">No Units in Turnover</h3>
          <p className="text-gray-500 mt-1">All units are currently occupied or listed</p>
        </div>
      )}

      {/* Detail Modal */}
      {selectedTurnover && !showTaskModal && (
        <TurnoverDetailModal
          turnover={selectedTurnover}
          onClose={() => setSelectedTurnover(null)}
          onUpdate={loadTurnovers}
        />
      )}

      {/* Add Task Modal */}
      {selectedTurnover && showTaskModal && (
        <AddTaskModal
          turnoverId={selectedTurnover.id}
          onClose={() => {
            setShowTaskModal(false);
            setSelectedTurnover(null);
          }}
          onSave={() => {
            setShowTaskModal(false);
            setSelectedTurnover(null);
            loadTurnovers();
          }}
        />
      )}
    </div>
  );
};

// Turnover Detail Modal
interface TurnoverDetailModalProps {
  turnover: TurnoverUnit;
  onClose: () => void;
  onUpdate: () => void;
}

const TurnoverDetailModal: React.FC<TurnoverDetailModalProps> = ({
  turnover,
  onClose,
  onUpdate
}) => {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<'tasks' | 'inspection' | 'photos'>('tasks');

  const handleTaskToggle = async (task: TurnoverTask) => {
    try {
      await unitTurnoverApi.updateTask(turnover.id, task.id, {
        status: task.status === 'completed' ? 'pending' : 'completed'
      });
      onUpdate();
    } catch (error) {
      showToast('Failed to update task', 'error');
    }
  };

  const totalEstimated = turnover.tasks.reduce((sum, t) => sum + (t.estimated_cost || 0), 0);
  const totalActual = turnover.tasks.reduce((sum, t) => sum + (t.actual_cost || 0), 0);

  return (
    <Modal isOpen={true} onClose={onClose} title="Turnover Details" size="xl">
      <div className="space-y-6">
        {/* Unit Info */}
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
          <div>
            <h3 className="font-semibold text-gray-900">
              {turnover.property_name} - Unit {turnover.unit_number}
            </h3>
            <p className="text-sm text-gray-500">
              Move-out: {format(new Date(turnover.move_out_date), 'MMMM d, yyyy')}
            </p>
          </div>
          <div className="text-right">
            <p className="font-semibold text-gray-900">${turnover.monthly_rent.toLocaleString()}/mo</p>
            <Badge className={statusConfig[turnover.status].color}>
              {statusConfig[turnover.status].label}
            </Badge>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 border-b">
          {[
            { id: 'tasks', label: 'Tasks', icon: CheckSquare },
            { id: 'inspection', label: 'Inspection', icon: Camera },
            { id: 'photos', label: 'Photos', icon: Camera }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px flex items-center gap-2 ${
                activeTab === tab.id
                  ? 'border-violet-600 text-violet-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <tab.icon size={16} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tasks Tab */}
        {activeTab === 'tasks' && (
          <div className="space-y-4">
            {/* Cost Summary */}
            <div className="grid grid-cols-2 gap-4 p-4 bg-violet-50 rounded-lg">
              <div>
                <p className="text-sm text-violet-600">Estimated Cost</p>
                <p className="text-xl font-bold text-violet-900">${totalEstimated.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-sm text-violet-600">Actual Cost</p>
                <p className="text-xl font-bold text-violet-900">${totalActual.toLocaleString()}</p>
              </div>
            </div>

            {/* Task List */}
            <div className="space-y-2">
              {turnover.tasks.map(task => (
                <div
                  key={task.id}
                  className="flex items-center gap-4 p-4 border rounded-lg"
                >
                  <button
                    onClick={() => handleTaskToggle(task)}
                    className={`p-1 rounded ${
                      task.status === 'completed'
                        ? 'text-emerald-600'
                        : 'text-gray-400 hover:text-gray-600'
                    }`}
                  >
                    {task.status === 'completed' ? (
                      <CheckCircle size={20} />
                    ) : (
                      <Circle size={20} />
                    )}
                  </button>
                  <div className="flex-1">
                    <p className={`font-medium ${
                      task.status === 'completed' ? 'line-through text-gray-400' : 'text-gray-900'
                    }`}>
                      {task.name}
                    </p>
                    {task.assigned_to && (
                      <p className="text-sm text-gray-500">Assigned to: {task.assigned_to}</p>
                    )}
                  </div>
                  <Badge className={categoryConfig[task.category]?.color}>
                    {task.category}
                  </Badge>
                  <div className="text-right">
                    {task.actual_cost !== undefined ? (
                      <p className="font-medium text-gray-900">${task.actual_cost}</p>
                    ) : task.estimated_cost ? (
                      <p className="text-gray-500">${task.estimated_cost} est</p>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Inspection Tab */}
        {activeTab === 'inspection' && turnover.inspection && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-500">Condition Rating</p>
                <p className="text-lg font-semibold text-gray-900 capitalize">
                  {turnover.inspection.condition_rating}
                </p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-500">Inspector</p>
                <p className="text-lg font-semibold text-gray-900">
                  {turnover.inspection.inspector}
                </p>
              </div>
            </div>

            {/* Deposit Summary */}
            <div className="p-4 border rounded-lg">
              <h4 className="font-medium text-gray-900 mb-3">Security Deposit</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Deposit Held</span>
                  <span className="font-medium">${turnover.inspection.security_deposit.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-red-600">
                  <span>Deductions</span>
                  <span>-${turnover.inspection.deductions.toLocaleString()}</span>
                </div>
                <div className="flex justify-between pt-2 border-t font-medium">
                  <span className="text-gray-900">Refund Amount</span>
                  <span className="text-emerald-600">${turnover.inspection.refund_amount.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Damages */}
            {turnover.inspection.damages.length > 0 && (
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Damages</h4>
                <div className="space-y-2">
                  {turnover.inspection.damages.map((damage, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                      <div>
                        <p className="font-medium text-gray-900">{damage.area}</p>
                        <p className="text-sm text-gray-500">{damage.description}</p>
                      </div>
                      <p className="font-medium text-red-600">${damage.cost}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Photos Tab */}
        {activeTab === 'photos' && (
          <div>
            {turnover.photos && turnover.photos.length > 0 ? (
              <div className="grid grid-cols-3 gap-4">
                {turnover.photos.map((photo, index) => (
                  <img
                    key={index}
                    src={photo}
                    alt={`Unit photo ${index + 1}`}
                    className="w-full h-40 object-cover rounded-lg"
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-gray-500">
                <Camera className="mx-auto mb-3" size={32} />
                <p>No photos uploaded</p>
              </div>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            Close
          </button>
          {turnover.status === 'in_progress' && (
            <button
              onClick={async () => {
                await unitTurnoverApi.markReady(turnover.id);
                onUpdate();
                onClose();
              }}
              className="px-4 py-2 bg-emerald-600 text-white font-medium rounded-lg hover:bg-emerald-700"
            >
              Mark as Ready
            </button>
          )}
        </div>
      </div>
    </Modal>
  );
};

// Add Task Modal
interface AddTaskModalProps {
  turnoverId: string;
  onClose: () => void;
  onSave: () => void;
}

const AddTaskModal: React.FC<AddTaskModalProps> = ({
  turnoverId,
  onClose,
  onSave
}) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    category: 'repairs',
    estimated_cost: '',
    assigned_to: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      await unitTurnoverApi.addTask(turnoverId, {
        ...formData,
        estimated_cost: formData.estimated_cost ? parseFloat(formData.estimated_cost) : undefined,
        status: 'pending'
      });
      showToast('Task added', 'success');
      onSave();
    } catch (error) {
      showToast('Failed to add task', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Add Task" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Task Name
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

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
              <option key={key} value={key}>{config.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Estimated Cost
          </label>
          <input
            type="number"
            value={formData.estimated_cost}
            onChange={(e) => setFormData(prev => ({ ...prev, estimated_cost: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Assign To
          </label>
          <input
            type="text"
            value={formData.assigned_to}
            onChange={(e) => setFormData(prev => ({ ...prev, assigned_to: e.target.value }))}
            placeholder="Technician or vendor name"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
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
            Add Task
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default UnitTurnover;
