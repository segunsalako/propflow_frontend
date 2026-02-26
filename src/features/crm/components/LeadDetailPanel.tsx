// Lead Detail Panel - Slide-over panel for lead details
// src/features/crm/components/LeadDetailPanel.tsx

import React, { useState, useEffect } from 'react';
import {
  X,
  Phone,
  Mail,
  MessageSquare,
  Calendar,
  User,
  Home,
  DollarSign,
  Clock,
  MapPin,
  Briefcase,
  FileText,
  Plus,
  Send,
  CheckCircle,
  AlertCircle,
  Edit2,
  Trash2,
  ChevronRight,
  Star,
  Tag,
  Activity,
  MessageCircle,
  ClipboardList
} from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { crmApi } from '../../../api/crmApi';
import { formatCurrency, formatPhone } from '../../../utils/formatters';
import { useToast } from '../../../hooks/useToast';

interface Lead {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  secondary_phone?: string;
  source: string;
  source_detail?: string;
  stage: string;
  score: number;
  property_id?: string;
  property_name?: string;
  unit_type_preference?: string;
  bedrooms_min?: number;
  bedrooms_max?: number;
  budget_min?: number;
  budget_max?: number;
  move_in_date?: string;
  move_in_flexibility?: string;
  pets?: boolean;
  pet_details?: any;
  occupants?: number;
  current_address?: string;
  employment_status?: string;
  employer?: string;
  income_range?: string;
  special_requirements?: string;
  assigned_to?: string;
  assigned_to_name?: string;
  last_contacted_at?: string;
  created_at: string;
  tags?: string[];
}

interface Activity {
  id: string;
  type: string;
  description: string;
  user_name?: string;
  created_at: string;
  metadata?: any;
}

interface Note {
  id: string;
  content: string;
  user_name: string;
  created_at: string;
}

interface Task {
  id: string;
  type: string;
  description: string;
  due_date: string;
  priority: string;
  status: string;
}

interface LeadDetailPanelProps {
  lead: Lead;
  onClose: () => void;
  onUpdate: (lead: Lead) => void;
  onQuickAction: (leadId: string, action: string) => void;
}

const TABS = [
  { id: 'overview', label: 'Overview', icon: User },
  { id: 'activity', label: 'Activity', icon: Activity },
  { id: 'notes', label: 'Notes', icon: MessageCircle },
  { id: 'tasks', label: 'Tasks', icon: ClipboardList }
];

const PIPELINE_STAGES = [
  { id: 'new', name: 'New Inquiry' },
  { id: 'contacted', name: 'Contacted' },
  { id: 'qualified', name: 'Qualified' },
  { id: 'tour_scheduled', name: 'Tour Scheduled' },
  { id: 'tour_completed', name: 'Tour Completed' },
  { id: 'application_submitted', name: 'Application' },
  { id: 'lease_sent', name: 'Lease Sent' },
  { id: 'lease_signed', name: 'Lease Signed' }
];

export const LeadDetailPanel: React.FC<LeadDetailPanelProps> = ({
  lead,
  onClose,
  onUpdate,
  onQuickAction
}) => {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState('overview');
  const [activities, setActivities] = useState<Activity[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [newNote, setNewNote] = useState('');
  const [showNewTask, setShowNewTask] = useState(false);
  const [newTask, setNewTask] = useState({
    type: 'follow_up',
    description: '',
    due_date: '',
    priority: 'medium'
  });

  useEffect(() => {
    loadLeadData();
  }, [lead.id]);

  const loadLeadData = async () => {
    try {
      setLoading(true);
      const [activityData, noteData, taskData] = await Promise.all([
        crmApi.getActivities(lead.id),
        crmApi.getNotes(lead.id),
        crmApi.getFollowUps(lead.id)
      ]);
      setActivities(activityData);
      setNotes(noteData);
      setTasks(taskData);
    } catch (error) {
      console.error('Failed to load lead data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddNote = async () => {
    if (!newNote.trim()) return;

    try {
      await crmApi.addNote(lead.id, newNote);
      setNewNote('');
      loadLeadData();
      showToast('Note added', 'success');
    } catch (error) {
      showToast('Failed to add note', 'error');
    }
  };

  const handleAddTask = async () => {
    try {
      await crmApi.createFollowUp(lead.id, newTask);
      setShowNewTask(false);
      setNewTask({ type: 'follow_up', description: '', due_date: '', priority: 'medium' });
      loadLeadData();
      showToast('Task created', 'success');
    } catch (error) {
      showToast('Failed to create task', 'error');
    }
  };

  const handleCompleteTask = async (taskId: string) => {
    try {
      await crmApi.completeFollowUp(taskId, { result: 'completed' });
      loadLeadData();
      showToast('Task completed', 'success');
    } catch (error) {
      showToast('Failed to complete task', 'error');
    }
  };

  const handleStageChange = async (newStage: string) => {
    try {
      await crmApi.moveToPipeline(lead.id, newStage);
      onUpdate({ ...lead, stage: newStage });
      loadLeadData();
      showToast('Stage updated', 'success');
    } catch (error) {
      showToast('Failed to update stage', 'error');
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-600 bg-emerald-100';
    if (score >= 60) return 'text-blue-600 bg-blue-100';
    if (score >= 40) return 'text-amber-600 bg-amber-100';
    return 'text-gray-600 bg-gray-100';
  };

  const getActivityIcon = (type: string) => {
    const icons: Record<string, any> = {
      'lead_created': Plus,
      'stage_changed': ChevronRight,
      'email_sent': Mail,
      'email_opened': Mail,
      'call_outbound': Phone,
      'call_inbound': Phone,
      'sms_sent': MessageSquare,
      'tour_scheduled': Calendar,
      'tour_completed': CheckCircle,
      'note_added': FileText,
      'follow_up_completed': CheckCircle
    };
    return icons[type] || Activity;
  };

  const currentStageIndex = PIPELINE_STAGES.findIndex(s => s.id === lead.stage);

  return (
    <div className="fixed inset-y-0 right-0 w-[480px] bg-white shadow-2xl z-50 flex flex-col">
      {/* Header */}
      <div className="px-6 py-4 border-b bg-gray-50">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-violet-100 rounded-full flex items-center justify-center">
              <span className="text-violet-600 font-semibold text-lg">
                {lead.first_name[0]}{lead.last_name[0]}
              </span>
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                {lead.first_name} {lead.last_name}
              </h2>
              <p className="text-sm text-gray-500">{lead.email}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100">
            <X size={20} />
          </button>
        </div>

        {/* Quick Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => onQuickAction(lead.id, 'call')}
            className="flex items-center gap-2 px-3 py-1.5 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 text-sm font-medium"
          >
            <Phone size={16} />
            Call
          </button>
          <button
            onClick={() => onQuickAction(lead.id, 'email')}
            className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 text-sm font-medium"
          >
            <Mail size={16} />
            Email
          </button>
          <button
            onClick={() => onQuickAction(lead.id, 'sms')}
            className="flex items-center gap-2 px-3 py-1.5 bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 text-sm font-medium"
          >
            <MessageSquare size={16} />
            SMS
          </button>
          <button
            onClick={() => onQuickAction(lead.id, 'tour')}
            className="flex items-center gap-2 px-3 py-1.5 bg-amber-50 text-amber-700 rounded-lg hover:bg-amber-100 text-sm font-medium"
          >
            <Calendar size={16} />
            Tour
          </button>
        </div>
      </div>

      {/* Stage Progress */}
      <div className="px-6 py-3 border-b">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">Pipeline Stage</span>
          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getScoreColor(lead.score)}`}>
            Score: {lead.score}
          </span>
        </div>
        <div className="flex gap-1">
          {PIPELINE_STAGES.map((stage, index) => (
            <button
              key={stage.id}
              onClick={() => handleStageChange(stage.id)}
              className={`flex-1 h-2 rounded-full transition ${
                index <= currentStageIndex
                  ? 'bg-violet-500'
                  : 'bg-gray-200 hover:bg-gray-300'
              }`}
              title={stage.name}
            />
          ))}
        </div>
        <div className="flex justify-between mt-1">
          <span className="text-xs text-gray-500">New</span>
          <span className="text-xs font-medium text-violet-600">
            {PIPELINE_STAGES.find(s => s.id === lead.stage)?.name}
          </span>
          <span className="text-xs text-gray-500">Signed</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b px-6">
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition ${
              activeTab === tab.id
                ? 'border-violet-500 text-violet-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <tab.icon size={16} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === 'overview' && (
          <div className="p-6 space-y-6">
            {/* Contact Info */}
            <div>
              <h3 className="text-sm font-semibold text-gray-900 mb-3">Contact Information</h3>
              <div className="space-y-2">
                <div className="flex items-center gap-3 text-sm">
                  <Mail size={16} className="text-gray-400" />
                  <span>{lead.email}</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Phone size={16} className="text-gray-400" />
                  <span>{formatPhone(lead.phone)}</span>
                </div>
                {lead.secondary_phone && (
                  <div className="flex items-center gap-3 text-sm">
                    <Phone size={16} className="text-gray-400" />
                    <span>{formatPhone(lead.secondary_phone)} (secondary)</span>
                  </div>
                )}
              </div>
            </div>

            {/* Preferences */}
            <div>
              <h3 className="text-sm font-semibold text-gray-900 mb-3">Rental Preferences</h3>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-gray-50 rounded-lg p-3">
                  <div className="flex items-center gap-2 text-gray-500 text-xs mb-1">
                    <Home size={14} />
                    Unit Type
                  </div>
                  <div className="font-medium">{lead.unit_type_preference || 'Any'}</div>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <div className="flex items-center gap-2 text-gray-500 text-xs mb-1">
                    <DollarSign size={14} />
                    Budget
                  </div>
                  <div className="font-medium">
                    {lead.budget_max ? `Up to ${formatCurrency(lead.budget_max)}` : 'Not specified'}
                  </div>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <div className="flex items-center gap-2 text-gray-500 text-xs mb-1">
                    <Calendar size={14} />
                    Move-in Date
                  </div>
                  <div className="font-medium">
                    {lead.move_in_date ? format(new Date(lead.move_in_date), 'MMM d, yyyy') : 'Flexible'}
                  </div>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <div className="flex items-center gap-2 text-gray-500 text-xs mb-1">
                    <User size={14} />
                    Occupants
                  </div>
                  <div className="font-medium">{lead.occupants || 'Not specified'}</div>
                </div>
              </div>
            </div>

            {/* Additional Info */}
            {(lead.pets || lead.special_requirements) && (
              <div>
                <h3 className="text-sm font-semibold text-gray-900 mb-3">Additional Information</h3>
                <div className="space-y-2 text-sm">
                  {lead.pets && (
                    <div className="flex items-start gap-2">
                      <span className="text-gray-500">Pets:</span>
                      <span>{lead.pet_details ? JSON.stringify(lead.pet_details) : 'Yes'}</span>
                    </div>
                  )}
                  {lead.special_requirements && (
                    <div className="flex items-start gap-2">
                      <span className="text-gray-500">Requirements:</span>
                      <span>{lead.special_requirements}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Lead Source */}
            <div>
              <h3 className="text-sm font-semibold text-gray-900 mb-3">Lead Source</h3>
              <div className="flex items-center gap-2">
                <span className="px-2 py-1 bg-gray-100 rounded text-sm">{lead.source}</span>
                {lead.source_detail && (
                  <span className="text-sm text-gray-500">{lead.source_detail}</span>
                )}
              </div>
            </div>

            {/* Timeline */}
            <div>
              <h3 className="text-sm font-semibold text-gray-900 mb-3">Timeline</h3>
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Created</span>
                  <span>{format(new Date(lead.created_at), 'MMM d, yyyy h:mm a')}</span>
                </div>
                {lead.last_contacted_at && (
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">Last Contact</span>
                    <span>{formatDistanceToNow(new Date(lead.last_contacted_at), { addSuffix: true })}</span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Assigned To</span>
                  <span>{lead.assigned_to_name || 'Unassigned'}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'activity' && (
          <div className="p-6">
            <div className="space-y-4">
              {activities.map(activity => {
                const Icon = getActivityIcon(activity.type);
                return (
                  <div key={activity.id} className="flex gap-3">
                    <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <Icon size={14} className="text-gray-500" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-gray-900">{activity.description}</p>
                      <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                        {activity.user_name && <span>{activity.user_name}</span>}
                        <span>•</span>
                        <span>{formatDistanceToNow(new Date(activity.created_at), { addSuffix: true })}</span>
                      </div>
                    </div>
                  </div>
                );
              })}

              {activities.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <Activity size={32} className="mx-auto mb-2 opacity-50" />
                  <p>No activity yet</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'notes' && (
          <div className="p-6">
            {/* Add Note */}
            <div className="mb-4">
              <textarea
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="Add a note..."
                className="w-full border rounded-lg px-3 py-2 text-sm resize-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500"
                rows={3}
              />
              <div className="flex justify-end mt-2">
                <button
                  onClick={handleAddNote}
                  disabled={!newNote.trim()}
                  className="flex items-center gap-2 px-3 py-1.5 bg-violet-600 text-white rounded-lg text-sm font-medium hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send size={14} />
                  Add Note
                </button>
              </div>
            </div>

            {/* Notes List */}
            <div className="space-y-3">
              {notes.map(note => (
                <div key={note.id} className="bg-gray-50 rounded-lg p-3">
                  <p className="text-sm text-gray-900 whitespace-pre-wrap">{note.content}</p>
                  <div className="flex items-center gap-2 mt-2 text-xs text-gray-500">
                    <span>{note.user_name}</span>
                    <span>•</span>
                    <span>{formatDistanceToNow(new Date(note.created_at), { addSuffix: true })}</span>
                  </div>
                </div>
              ))}

              {notes.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <FileText size={32} className="mx-auto mb-2 opacity-50" />
                  <p>No notes yet</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'tasks' && (
          <div className="p-6">
            {/* Add Task Button */}
            {!showNewTask && (
              <button
                onClick={() => setShowNewTask(true)}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 border-2 border-dashed rounded-lg text-gray-500 hover:text-gray-700 hover:border-gray-400 mb-4"
              >
                <Plus size={16} />
                Add Task
              </button>
            )}

            {/* New Task Form */}
            {showNewTask && (
              <div className="bg-gray-50 rounded-lg p-4 mb-4">
                <input
                  type="text"
                  placeholder="Task description"
                  value={newTask.description}
                  onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 text-sm mb-3"
                />
                <div className="grid grid-cols-3 gap-2 mb-3">
                  <select
                    value={newTask.type}
                    onChange={(e) => setNewTask({ ...newTask, type: e.target.value })}
                    className="border rounded-lg px-3 py-2 text-sm"
                  >
                    <option value="follow_up">Follow Up</option>
                    <option value="call">Call</option>
                    <option value="email">Email</option>
                    <option value="tour">Schedule Tour</option>
                  </select>
                  <input
                    type="date"
                    value={newTask.due_date}
                    onChange={(e) => setNewTask({ ...newTask, due_date: e.target.value })}
                    className="border rounded-lg px-3 py-2 text-sm"
                  />
                  <select
                    value={newTask.priority}
                    onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
                    className="border rounded-lg px-3 py-2 text-sm"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => setShowNewTask(false)}
                    className="px-3 py-1.5 text-sm text-gray-600 hover:text-gray-800"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAddTask}
                    className="px-3 py-1.5 bg-violet-600 text-white rounded-lg text-sm font-medium hover:bg-violet-700"
                  >
                    Create Task
                  </button>
                </div>
              </div>
            )}

            {/* Tasks List */}
            <div className="space-y-2">
              {tasks.map(task => (
                <div
                  key={task.id}
                  className={`flex items-center gap-3 p-3 rounded-lg border ${
                    task.status === 'completed' ? 'bg-gray-50 opacity-60' : 'bg-white'
                  }`}
                >
                  <button
                    onClick={() => handleCompleteTask(task.id)}
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      task.status === 'completed'
                        ? 'bg-green-500 border-green-500 text-white'
                        : 'border-gray-300 hover:border-green-500'
                    }`}
                  >
                    {task.status === 'completed' && <CheckCircle size={12} />}
                  </button>
                  <div className="flex-1">
                    <p className={`text-sm ${task.status === 'completed' ? 'line-through text-gray-500' : 'text-gray-900'}`}>
                      {task.description}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`text-xs px-1.5 py-0.5 rounded ${
                        task.priority === 'high' ? 'bg-red-100 text-red-700' :
                        task.priority === 'medium' ? 'bg-amber-100 text-amber-700' :
                        'bg-gray-100 text-gray-600'
                      }`}>
                        {task.priority}
                      </span>
                      <span className="text-xs text-gray-500">
                        Due: {format(new Date(task.due_date), 'MMM d')}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              {tasks.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <ClipboardList size={32} className="mx-auto mb-2 opacity-50" />
                  <p>No tasks yet</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Footer Actions */}
      <div className="px-6 py-4 border-t bg-gray-50 flex items-center justify-between">
        <button className="flex items-center gap-2 text-gray-500 hover:text-gray-700 text-sm">
          <Edit2 size={16} />
          Edit Lead
        </button>
        <button
          onClick={() => {
            const nextStageIndex = currentStageIndex + 1;
            if (nextStageIndex < PIPELINE_STAGES.length) {
              handleStageChange(PIPELINE_STAGES[nextStageIndex].id);
            }
          }}
          disabled={currentStageIndex >= PIPELINE_STAGES.length - 1}
          className="flex items-center gap-2 px-4 py-2 bg-violet-600 text-white rounded-lg text-sm font-medium hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Move to Next Stage
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
};

export default LeadDetailPanel;
