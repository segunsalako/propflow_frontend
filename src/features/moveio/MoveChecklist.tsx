// Move In/Out Checklist Page
// src/features/moveio/MoveChecklist.tsx

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  CheckCircle,
  Circle,
  Clock,
  User,
  Building,
  Calendar,
  Key,
  Camera,
  FileText,
  DollarSign,
  Wrench,
  Clipboard,
  ChevronRight,
  ChevronDown,
  Loader2,
  ArrowLeft,
  Plus,
  Trash2,
  Edit2,
  Save,
  AlertTriangle
} from 'lucide-react';
import { format } from 'date-fns';
import { leasingApi } from '../../api/leasingApi';
import { formatCurrency } from '../../utils/formatters';
import { useToast } from '../../hooks/useToast';
import { Badge } from '../../components/common';

interface ChecklistItem {
  id: string;
  category: string;
  title: string;
  description?: string;
  required: boolean;
  completed: boolean;
  completed_at?: string;
  completed_by?: string;
  notes?: string;
  order: number;
}

interface MoveEvent {
  id: string;
  type: 'move_in' | 'move_out';
  lease_id: string;
  tenant: {
    id: string;
    name: string;
    email: string;
    phone: string;
  };
  unit: {
    id: string;
    unit_number: string;
    property_name: string;
    address: string;
  };
  scheduled_date: string;
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  checklist: ChecklistItem[];
  notes?: string;
  created_at: string;
}

const categoryIcons: Record<string, React.ElementType> = {
  documentation: FileText,
  financial: DollarSign,
  keys: Key,
  inspection: Camera,
  utilities: Wrench,
  general: Clipboard
};

const defaultMoveInChecklist: Omit<ChecklistItem, 'id' | 'completed' | 'completed_at' | 'completed_by'>[] = [
  { category: 'documentation', title: 'Lease signed', required: true, order: 1 },
  { category: 'documentation', title: 'Tenant identification verified', required: true, order: 2 },
  { category: 'documentation', title: 'Emergency contact form completed', required: true, order: 3 },
  { category: 'documentation', title: 'Move-in condition report signed', required: true, order: 4 },
  { category: 'financial', title: 'First month rent collected', required: true, order: 5 },
  { category: 'financial', title: 'Security deposit collected', required: true, order: 6 },
  { category: 'financial', title: 'Renters insurance verified', required: false, order: 7 },
  { category: 'keys', title: 'Keys issued', required: true, order: 8, description: 'Record key numbers' },
  { category: 'keys', title: 'Access cards/fobs issued', required: false, order: 9 },
  { category: 'keys', title: 'Mailbox key issued', required: false, order: 10 },
  { category: 'keys', title: 'Parking pass issued', required: false, order: 11 },
  { category: 'inspection', title: 'Move-in inspection completed', required: true, order: 12 },
  { category: 'inspection', title: 'Photos taken', required: true, order: 13 },
  { category: 'utilities', title: 'Utilities transferred to tenant', required: true, order: 14 },
  { category: 'general', title: 'Building rules provided', required: true, order: 15 },
  { category: 'general', title: 'Tenant portal access set up', required: false, order: 16 }
];

const defaultMoveOutChecklist: Omit<ChecklistItem, 'id' | 'completed' | 'completed_at' | 'completed_by'>[] = [
  { category: 'documentation', title: 'Notice to vacate received', required: true, order: 1 },
  { category: 'documentation', title: 'Forwarding address collected', required: true, order: 2 },
  { category: 'keys', title: 'All keys returned', required: true, order: 3 },
  { category: 'keys', title: 'Access cards/fobs returned', required: false, order: 4 },
  { category: 'keys', title: 'Parking pass returned', required: false, order: 5 },
  { category: 'inspection', title: 'Move-out inspection scheduled', required: true, order: 6 },
  { category: 'inspection', title: 'Move-out inspection completed', required: true, order: 7 },
  { category: 'inspection', title: 'Photos taken', required: true, order: 8 },
  { category: 'inspection', title: 'Damage assessment completed', required: true, order: 9 },
  { category: 'financial', title: 'Final utility reading taken', required: true, order: 10 },
  { category: 'financial', title: 'Deposit disposition prepared', required: true, order: 11 },
  { category: 'financial', title: 'Deposit refund processed', required: true, order: 12 },
  { category: 'utilities', title: 'Utilities transferred back', required: true, order: 13 },
  { category: 'general', title: 'Unit cleaned', required: false, order: 14 },
  { category: 'general', title: 'Make-ready work ordered', required: false, order: 15 }
];

export const MoveChecklist: React.FC = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [event, setEvent] = useState<MoveEvent | null>(null);
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set(['documentation', 'financial', 'keys', 'inspection', 'utilities', 'general']));
  const [editingItem, setEditingItem] = useState<string | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});

  useEffect(() => {
    loadEvent();
  }, [eventId]);

  const loadEvent = async () => {
    try {
      setLoading(true);
      const data = await leasingApi.getMoveEvent(eventId!);
      setEvent(data);
      
      // Initialize notes
      const notesMap: Record<string, string> = {};
      data.checklist.forEach(item => {
        if (item.notes) notesMap[item.id] = item.notes;
      });
      setNotes(notesMap);
    } catch (error) {
      showToast('Failed to load move event', 'error');
    } finally {
      setLoading(false);
    }
  };

  const toggleCategory = (category: string) => {
    setExpandedCategories(prev => {
      const next = new Set(prev);
      if (next.has(category)) {
        next.delete(category);
      } else {
        next.add(category);
      }
      return next;
    });
  };

  const handleToggleItem = async (itemId: string) => {
    if (!event) return;
    
    try {
      const item = event.checklist.find(i => i.id === itemId);
      if (!item) return;

      await leasingApi.updateChecklistItem(eventId!, itemId, {
        completed: !item.completed,
        notes: notes[itemId]
      });

      setEvent(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          checklist: prev.checklist.map(i => 
            i.id === itemId 
              ? { ...i, completed: !i.completed, completed_at: !i.completed ? new Date().toISOString() : undefined }
              : i
          )
        };
      });
    } catch (error) {
      showToast('Failed to update item', 'error');
    }
  };

  const handleSaveNotes = async (itemId: string) => {
    try {
      await leasingApi.updateChecklistItem(eventId!, itemId, {
        notes: notes[itemId]
      });
      setEditingItem(null);
      showToast('Notes saved', 'success');
    } catch (error) {
      showToast('Failed to save notes', 'error');
    }
  };

  const handleCompleteAll = async () => {
    if (!event) return;
    
    try {
      setSaving(true);
      await leasingApi.completeAllChecklistItems(eventId!);
      showToast('All items marked complete', 'success');
      loadEvent();
    } catch (error) {
      showToast('Failed to complete items', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleMarkEventComplete = async () => {
    if (!event) return;
    
    const incompleteRequired = event.checklist.filter(i => i.required && !i.completed);
    if (incompleteRequired.length > 0) {
      showToast(`${incompleteRequired.length} required items not completed`, 'warning');
      return;
    }

    try {
      setSaving(true);
      await leasingApi.completeMoveEvent(eventId!);
      showToast('Move event marked complete', 'success');
      navigate('/moveio');
    } catch (error) {
      showToast('Failed to complete event', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="animate-spin text-violet-600" size={32} />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Clipboard className="mx-auto text-gray-300 mb-4" size={48} />
          <p className="text-gray-500">Move event not found</p>
        </div>
      </div>
    );
  }

  // Group checklist by category
  const groupedChecklist = event.checklist.reduce((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {} as Record<string, ChecklistItem[]>);

  // Calculate progress
  const totalItems = event.checklist.length;
  const completedItems = event.checklist.filter(i => i.completed).length;
  const requiredItems = event.checklist.filter(i => i.required);
  const completedRequired = requiredItems.filter(i => i.completed).length;
  const progressPercent = totalItems > 0 ? (completedItems / totalItems) * 100 : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/moveio')}
            className="flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-4"
          >
            <ArrowLeft size={20} />
            Back to Move In/Out
          </button>
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold text-gray-900">
                  {event.type === 'move_in' ? 'Move-In' : 'Move-Out'} Checklist
                </h1>
                <Badge variant={event.status === 'completed' ? 'success' : event.status === 'in_progress' ? 'warning' : 'default'}>
                  {event.status.replace('_', ' ').toUpperCase()}
                </Badge>
              </div>
              <p className="text-gray-500 mt-1">
                {event.unit.property_name} - Unit {event.unit.unit_number}
              </p>
            </div>
            {event.status !== 'completed' && (
              <button
                onClick={handleMarkEventComplete}
                disabled={saving}
                className="px-4 py-2 bg-emerald-600 text-white font-medium rounded-lg hover:bg-emerald-700 disabled:opacity-50 flex items-center gap-2"
              >
                {saving && <Loader2 size={16} className="animate-spin" />}
                <CheckCircle size={18} />
                Complete {event.type === 'move_in' ? 'Move-In' : 'Move-Out'}
              </button>
            )}
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-violet-100 rounded-lg">
                <User className="text-violet-600" size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-500">Tenant</p>
                <p className="font-medium text-gray-900">{event.tenant.name}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Calendar className="text-blue-600" size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-500">Scheduled</p>
                <p className="font-medium text-gray-900">
                  {format(new Date(event.scheduled_date), 'MMM d, yyyy')}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-100 rounded-lg">
                <CheckCircle className="text-emerald-600" size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-500">Completed</p>
                <p className="font-medium text-gray-900">{completedItems} / {totalItems}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-amber-100 rounded-lg">
                <AlertTriangle className="text-amber-600" size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-500">Required</p>
                <p className="font-medium text-gray-900">{completedRequired} / {requiredItems.length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Overall Progress</span>
            <span className="text-sm text-gray-500">{Math.round(progressPercent)}%</span>
          </div>
          <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
            <div 
              className="h-full bg-violet-600 rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Checklist */}
        <div className="space-y-4">
          {Object.entries(groupedChecklist).map(([category, items]) => {
            const Icon = categoryIcons[category] || Clipboard;
            const isExpanded = expandedCategories.has(category);
            const categoryCompleted = items.filter(i => i.completed).length;
            
            return (
              <div key={category} className="bg-white rounded-xl shadow-sm overflow-hidden">
                {/* Category Header */}
                <button
                  onClick={() => toggleCategory(category)}
                  className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50"
                >
                  <div className="flex items-center gap-3">
                    <Icon className="text-gray-400" size={20} />
                    <span className="font-medium text-gray-900 capitalize">{category}</span>
                    <span className="text-sm text-gray-500">
                      {categoryCompleted}/{items.length}
                    </span>
                  </div>
                  {isExpanded ? (
                    <ChevronDown size={20} className="text-gray-400" />
                  ) : (
                    <ChevronRight size={20} className="text-gray-400" />
                  )}
                </button>

                {/* Category Items */}
                {isExpanded && (
                  <div className="border-t divide-y">
                    {items.sort((a, b) => a.order - b.order).map(item => (
                      <div key={item.id} className="px-6 py-3">
                        <div className="flex items-start gap-3">
                          <button
                            onClick={() => handleToggleItem(item.id)}
                            className="mt-0.5 flex-shrink-0"
                            disabled={event.status === 'completed'}
                          >
                            {item.completed ? (
                              <CheckCircle className="text-emerald-600" size={20} />
                            ) : (
                              <Circle className="text-gray-300 hover:text-gray-400" size={20} />
                            )}
                          </button>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className={`font-medium ${item.completed ? 'text-gray-400 line-through' : 'text-gray-900'}`}>
                                {item.title}
                              </span>
                              {item.required && (
                                <span className="text-xs text-red-500">Required</span>
                              )}
                            </div>
                            {item.description && (
                              <p className="text-sm text-gray-500 mt-0.5">{item.description}</p>
                            )}
                            {item.completed && item.completed_at && (
                              <p className="text-xs text-gray-400 mt-1">
                                Completed {format(new Date(item.completed_at), 'MMM d, yyyy h:mm a')}
                                {item.completed_by && ` by ${item.completed_by}`}
                              </p>
                            )}
                            
                            {/* Notes Section */}
                            {editingItem === item.id ? (
                              <div className="mt-2 flex items-center gap-2">
                                <input
                                  type="text"
                                  value={notes[item.id] || ''}
                                  onChange={(e) => setNotes(prev => ({ ...prev, [item.id]: e.target.value }))}
                                  placeholder="Add notes..."
                                  className="flex-1 px-3 py-1 text-sm border rounded-lg"
                                  autoFocus
                                />
                                <button
                                  onClick={() => handleSaveNotes(item.id)}
                                  className="p-1 text-emerald-600 hover:bg-emerald-50 rounded"
                                >
                                  <Save size={16} />
                                </button>
                                <button
                                  onClick={() => setEditingItem(null)}
                                  className="p-1 text-gray-400 hover:bg-gray-100 rounded"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            ) : item.notes ? (
                              <button
                                onClick={() => setEditingItem(item.id)}
                                className="mt-1 text-sm text-gray-500 hover:text-violet-600"
                              >
                                Note: {item.notes}
                              </button>
                            ) : (
                              <button
                                onClick={() => setEditingItem(item.id)}
                                className="mt-1 text-sm text-gray-400 hover:text-violet-600 flex items-center gap-1"
                              >
                                <Plus size={14} />
                                Add note
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default MoveChecklist;
