// Tasks Page
// src/features/tasks/TasksPage.tsx

import { useState, useEffect } from 'react';
import { PageHeader } from '../../components/layout/Layout';
import { Card, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { Select } from '../../components/ui/Select';
import { Modal, ModalFooter } from '../../components/ui/Modal';
import { tasksApi } from '../../api/endpoints';
import { formatDate, getStatusColor, formatStatus, cn } from '../../lib/utils';
import type { Task } from '../../types';

export function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'today' | 'upcoming' | 'overdue'>('all');
  const [showAddModal, setShowAddModal] = useState(false);

  useEffect(() => {
    loadTasks();
  }, [filter]);

  const loadTasks = async () => {
    try {
      setLoading(true);
      const data = await tasksApi.getMyTasks();
      setTasks(data);
    } catch (error) {
      setTasks([
        { id: '1', title: 'Follow up with Emily Chen', description: 'Discuss lease terms and schedule tour', due_date: new Date().toISOString(), priority: 'high', status: 'pending', property_name: 'Sunset Apartments' },
        { id: '2', title: 'Review lease renewal for Unit 312', description: 'Mike Davis lease expiring Feb 28', due_date: new Date(Date.now() + 86400000).toISOString(), priority: 'normal', status: 'pending', property_name: 'Sunset Apartments' },
        { id: '3', title: 'Schedule property inspection', description: 'Annual inspection for Oak Valley', due_date: new Date(Date.now() + 259200000).toISOString(), priority: 'normal', status: 'pending', property_name: 'Oak Valley' },
        { id: '4', title: 'Update rent roll report', description: 'Monthly report for January', due_date: new Date(Date.now() + 518400000).toISOString(), priority: 'low', status: 'pending', property_name: null },
        { id: '5', title: 'Call vendor about HVAC repair', description: 'Get quote for Unit 203', due_date: new Date(Date.now() - 86400000).toISOString(), priority: 'high', status: 'pending', property_name: 'Sunset Apartments' },
      ] as any);
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async (taskId: string) => {
    try {
      await tasksApi.complete(taskId);
      loadTasks();
    } catch (error) {
      setTasks(tasks.filter(t => t.id !== taskId));
    }
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const filteredTasks = tasks.filter(task => {
    const dueDate = new Date(task.due_date);
    dueDate.setHours(0, 0, 0, 0);

    switch (filter) {
      case 'today':
        return dueDate.getTime() === today.getTime();
      case 'upcoming':
        return dueDate.getTime() > today.getTime();
      case 'overdue':
        return dueDate.getTime() < today.getTime() && task.status !== 'completed';
      default:
        return true;
    }
  });

  const overdueTasks = tasks.filter(t => new Date(t.due_date) < today && t.status !== 'completed');

  return (
    <div>
      <PageHeader
        title="Tasks"
        description="View and manage your task list"
        actions={
          <Button onClick={() => setShowAddModal(true)}>
            + Add Task
          </Button>
        }
      />

      {/* Quick Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <button
          onClick={() => setFilter('all')}
          className={cn(
            'bg-white rounded-lg border p-4 text-left transition-colors',
            filter === 'all' && 'border-blue-500 ring-1 ring-blue-500'
          )}
        >
          <p className="text-sm text-gray-500">All Tasks</p>
          <p className="text-2xl font-bold text-gray-900">{tasks.length}</p>
        </button>
        <button
          onClick={() => setFilter('today')}
          className={cn(
            'bg-white rounded-lg border p-4 text-left transition-colors',
            filter === 'today' && 'border-blue-500 ring-1 ring-blue-500'
          )}
        >
          <p className="text-sm text-gray-500">Due Today</p>
          <p className="text-2xl font-bold text-blue-600">
            {tasks.filter(t => {
              const d = new Date(t.due_date);
              d.setHours(0, 0, 0, 0);
              return d.getTime() === today.getTime();
            }).length}
          </p>
        </button>
        <button
          onClick={() => setFilter('upcoming')}
          className={cn(
            'bg-white rounded-lg border p-4 text-left transition-colors',
            filter === 'upcoming' && 'border-blue-500 ring-1 ring-blue-500'
          )}
        >
          <p className="text-sm text-gray-500">Upcoming</p>
          <p className="text-2xl font-bold text-green-600">
            {tasks.filter(t => new Date(t.due_date) > today).length}
          </p>
        </button>
        <button
          onClick={() => setFilter('overdue')}
          className={cn(
            'bg-white rounded-lg border p-4 text-left transition-colors',
            filter === 'overdue' && 'border-blue-500 ring-1 ring-blue-500'
          )}
        >
          <p className="text-sm text-gray-500">Overdue</p>
          <p className="text-2xl font-bold text-red-600">{overdueTasks.length}</p>
        </button>
      </div>

      <Card>
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <p>No tasks found</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {filteredTasks.map(task => {
              const dueDate = new Date(task.due_date);
              const isOverdue = dueDate < today && task.status !== 'completed';
              const isToday = dueDate.toDateString() === today.toDateString();

              return (
                <div key={task.id} className="flex items-start gap-4 py-4">
                  <button
                    onClick={() => handleComplete(task.id)}
                    className={cn(
                      'w-5 h-5 mt-0.5 rounded border-2 flex-shrink-0 transition-colors',
                      task.status === 'completed'
                        ? 'bg-green-500 border-green-500'
                        : 'border-gray-300 hover:border-blue-500'
                    )}
                  >
                    {task.status === 'completed' && (
                      <svg className="w-full h-full text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className={cn(
                          'font-medium',
                          task.status === 'completed' ? 'text-gray-400 line-through' : 'text-gray-900'
                        )}>
                          {task.title}
                        </p>
                        {task.description && (
                          <p className="text-sm text-gray-500 mt-0.5">{task.description}</p>
                        )}
                        {task.property_name && (
                          <p className="text-xs text-gray-400 mt-1">{task.property_name}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-2 ml-4">
                        <Badge variant={getStatusColor(task.priority)} size="sm">
                          {task.priority}
                        </Badge>
                        <span className={cn(
                          'text-sm',
                          isOverdue ? 'text-red-600 font-medium' : isToday ? 'text-blue-600' : 'text-gray-500'
                        )}>
                          {isOverdue ? 'Overdue' : isToday ? 'Today' : formatDate(task.due_date)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <AddTaskModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSuccess={() => {
          setShowAddModal(false);
          loadTasks();
        }}
      />
    </div>
  );
}

function AddTaskModal({ isOpen, onClose, onSuccess }: { isOpen: boolean; onClose: () => void; onSuccess: () => void }) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    due_date: new Date().toISOString().split('T')[0],
    priority: 'normal',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await tasksApi.create(formData);
      onSuccess();
    } catch (error) {
      console.error('Failed to create task:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add Task">
      <form onSubmit={handleSubmit}>
        <div className="space-y-4">
          <Input
            label="Title"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            required
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Due Date"
              type="date"
              value={formData.due_date}
              onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
            />
            <Select
              label="Priority"
              options={[
                { value: 'low', label: 'Low' },
                { value: 'normal', label: 'Normal' },
                { value: 'high', label: 'High' },
                { value: 'urgent', label: 'Urgent' },
              ]}
              value={formData.priority}
              onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
            />
          </div>
        </div>
        <ModalFooter>
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={loading}>Add Task</Button>
        </ModalFooter>
      </form>
    </Modal>
  );
}

export default TasksPage;
