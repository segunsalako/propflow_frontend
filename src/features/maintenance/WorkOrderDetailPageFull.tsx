// Work Order Detail Page Component
// src/features/maintenance/WorkOrderDetailPage.tsx

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Wrench,
  ArrowLeft,
  Clock,
  Calendar,
  User,
  Building,
  MapPin,
  Phone,
  Mail,
  Camera,
  Plus,
  Send,
  Edit,
  Trash2,
  CheckCircle,
  AlertCircle,
  AlertTriangle,
  Play,
  Pause,
  XCircle,
  DollarSign,
  FileText,
  MessageSquare,
  Loader2,
  ChevronRight,
  Upload,
  Download,
  MoreVertical
} from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { maintenanceApi, WorkOrder, WorkOrderNote } from '../../api/maintenanceApi';
import { formatCurrency } from '../../utils/formatters';
import { useToast } from '../../hooks/useToast';
import { Badge, Button } from '../../components/common';

const priorityConfig: Record<string, { color: string; bg: string; border: string; icon: React.ElementType }> = {
  emergency: { color: 'text-red-700', bg: 'bg-red-100', border: 'border-red-200', icon: AlertCircle },
  high: { color: 'text-orange-700', bg: 'bg-orange-100', border: 'border-orange-200', icon: AlertTriangle },
  medium: { color: 'text-amber-700', bg: 'bg-amber-100', border: 'border-amber-200', icon: Clock },
  low: { color: 'text-blue-700', bg: 'bg-blue-100', border: 'border-blue-200', icon: CheckCircle }
};

const statusConfig: Record<string, { color: string; bg: string; label: string }> = {
  open: { color: 'text-amber-700', bg: 'bg-amber-100', label: 'Open' },
  assigned: { color: 'text-blue-700', bg: 'bg-blue-100', label: 'Assigned' },
  in_progress: { color: 'text-violet-700', bg: 'bg-violet-100', label: 'In Progress' },
  on_hold: { color: 'text-gray-700', bg: 'bg-gray-100', label: 'On Hold' },
  completed: { color: 'text-emerald-700', bg: 'bg-emerald-100', label: 'Completed' },
  cancelled: { color: 'text-red-700', bg: 'bg-red-100', label: 'Cancelled' }
};

export const WorkOrderDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  
  const [loading, setLoading] = useState(true);
  const [workOrder, setWorkOrder] = useState<WorkOrder | null>(null);
  const [newNote, setNewNote] = useState('');
  const [addingNote, setAddingNote] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (id) loadWorkOrder();
  }, [id]);

  const loadWorkOrder = async () => {
    try {
      setLoading(true);
      const data = await maintenanceApi.getWorkOrder(id!);
      setWorkOrder(data);
    } catch (error) {
      showToast('Failed to load work order', 'error');
      navigate('/maintenance');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (status: string) => {
    try {
      await maintenanceApi.updateStatus(id!, status);
      showToast('Status updated', 'success');
      loadWorkOrder();
    } catch (error) {
      showToast('Failed to update status', 'error');
    }
  };

  const handleAddNote = async () => {
    if (!newNote.trim()) return;
    
    try {
      setAddingNote(true);
      await maintenanceApi.addNote(id!, { content: newNote });
      setNewNote('');
      showToast('Note added', 'success');
      loadWorkOrder();
    } catch (error) {
      showToast('Failed to add note', 'error');
    } finally {
      setAddingNote(false);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    try {
      setUploading(true);
      for (const file of Array.from(files)) {
        await maintenanceApi.uploadPhoto(id!, file);
      }
      showToast('Photos uploaded', 'success');
      loadWorkOrder();
    } catch (error) {
      showToast('Failed to upload photos', 'error');
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="animate-spin text-violet-600" size={32} />
      </div>
    );
  }

  if (!workOrder) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="mx-auto text-gray-400 mb-4" size={48} />
          <p className="text-gray-600">Work order not found</p>
          <Link to="/maintenance" className="text-violet-600 hover:text-violet-700 mt-2 inline-block">
            Back to Maintenance
          </Link>
        </div>
      </div>
    );
  }

  const priority = priorityConfig[workOrder.priority] || priorityConfig.medium;
  const status = statusConfig[workOrder.status] || statusConfig.open;
  const PriorityIcon = priority.icon;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-6">
          <button
            onClick={() => navigate('/maintenance')}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeft size={20} />
            Back to Maintenance
          </button>

          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className="font-mono text-gray-500">#{workOrder.work_order_number}</span>
                <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${priority.bg} ${priority.color}`}>
                  <PriorityIcon size={12} />
                  {workOrder.priority}
                </span>
                <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${status.bg} ${status.color}`}>
                  {status.label}
                </span>
              </div>
              <h1 className="text-2xl font-bold text-gray-900">{workOrder.title}</h1>
              <p className="text-gray-500 mt-1">
                Created {formatDistanceToNow(new Date(workOrder.created_at), { addSuffix: true })}
              </p>
            </div>

            <div className="flex items-center gap-2">
              {workOrder.status === 'open' && (
                <Button onClick={() => handleStatusChange('in_progress')} variant="primary">
                  <Play size={16} className="mr-2" />
                  Start Work
                </Button>
              )}
              {workOrder.status === 'in_progress' && (
                <>
                  <Button onClick={() => handleStatusChange('on_hold')} variant="secondary">
                    <Pause size={16} className="mr-2" />
                    Put On Hold
                  </Button>
                  <Button onClick={() => handleStatusChange('completed')} variant="primary">
                    <CheckCircle size={16} className="mr-2" />
                    Complete
                  </Button>
                </>
              )}
              {workOrder.status === 'on_hold' && (
                <Button onClick={() => handleStatusChange('in_progress')} variant="primary">
                  <Play size={16} className="mr-2" />
                  Resume
                </Button>
              )}
              <Button variant="secondary">
                <Edit size={16} className="mr-2" />
                Edit
              </Button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="col-span-2 space-y-6">
            {/* Description */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="font-semibold text-gray-900 mb-4">Description</h2>
              <p className="text-gray-700 whitespace-pre-wrap">{workOrder.description}</p>
            </div>

            {/* Photos */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-gray-900">Photos</h2>
                <label className="cursor-pointer px-3 py-1.5 text-sm font-medium text-violet-600 hover:bg-violet-50 rounded-lg flex items-center gap-1">
                  <Upload size={16} />
                  Upload
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={handlePhotoUpload}
                    disabled={uploading}
                  />
                </label>
              </div>

              {workOrder.photos && workOrder.photos.length > 0 ? (
                <div className="grid grid-cols-4 gap-4">
                  {workOrder.photos.map((photo, idx) => (
                    <div key={idx} className="relative group aspect-square rounded-lg overflow-hidden bg-gray-100">
                      <img
                        src={photo.url}
                        alt={`Photo ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2">
                        <button className="p-2 bg-white rounded-full">
                          <Download size={16} />
                        </button>
                        <button className="p-2 bg-white rounded-full text-red-600">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 border-2 border-dashed rounded-lg">
                  <Camera className="mx-auto text-gray-300 mb-2" size={32} />
                  <p className="text-gray-500 text-sm">No photos yet</p>
                </div>
              )}
            </div>

            {/* Activity & Notes */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="font-semibold text-gray-900 mb-4">Activity & Notes</h2>

              {/* Add Note */}
              <div className="mb-6">
                <textarea
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="Add a note..."
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500 resize-none"
                />
                <div className="flex justify-end mt-2">
                  <Button
                    onClick={handleAddNote}
                    disabled={!newNote.trim() || addingNote}
                    loading={addingNote}
                    size="sm"
                  >
                    <Send size={14} className="mr-1" />
                    Add Note
                  </Button>
                </div>
              </div>

              {/* Notes List */}
              <div className="space-y-4">
                {workOrder.notes && workOrder.notes.length > 0 ? (
                  workOrder.notes.map((note, idx) => (
                    <div key={idx} className="flex gap-4">
                      <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0">
                        <User className="text-gray-500" size={16} />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-gray-900">{note.created_by_name}</span>
                          <span className="text-xs text-gray-500">
                            {format(new Date(note.created_at), 'MMM d, yyyy h:mm a')}
                          </span>
                        </div>
                        <p className="text-gray-700">{note.content}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 text-center py-4">No notes yet</p>
                )}
              </div>
            </div>

            {/* Time & Materials */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="font-semibold text-gray-900 mb-4">Time & Materials</h2>

              <div className="grid grid-cols-2 gap-6">
                {/* Time Entries */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-medium text-gray-700">Time Entries</h3>
                    <button className="text-sm text-violet-600 hover:text-violet-700">+ Add Time</button>
                  </div>
                  {workOrder.time_entries && workOrder.time_entries.length > 0 ? (
                    <div className="space-y-2">
                      {workOrder.time_entries.map((entry, idx) => (
                        <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div>
                            <p className="font-medium text-gray-900">{entry.technician_name}</p>
                            <p className="text-xs text-gray-500">{format(new Date(entry.date), 'MMM d, yyyy')}</p>
                          </div>
                          <p className="font-medium">{entry.hours}h</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-sm">No time entries</p>
                  )}
                </div>

                {/* Parts */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-medium text-gray-700">Parts Used</h3>
                    <button className="text-sm text-violet-600 hover:text-violet-700">+ Add Part</button>
                  </div>
                  {workOrder.parts && workOrder.parts.length > 0 ? (
                    <div className="space-y-2">
                      {workOrder.parts.map((part, idx) => (
                        <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div>
                            <p className="font-medium text-gray-900">{part.name}</p>
                            <p className="text-xs text-gray-500">Qty: {part.quantity}</p>
                          </div>
                          <p className="font-medium">{formatCurrency(part.cost)}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-sm">No parts used</p>
                  )}
                </div>
              </div>

              {/* Total Cost */}
              <div className="mt-6 pt-4 border-t flex items-center justify-between">
                <span className="font-medium text-gray-700">Total Cost</span>
                <span className="text-xl font-bold text-gray-900">
                  {formatCurrency(workOrder.total_cost || 0)}
                </span>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Property Info */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Location</h3>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <Building className="text-gray-400 mt-0.5" size={18} />
                  <div>
                    <p className="font-medium text-gray-900">{workOrder.property_name}</p>
                    {workOrder.unit_number && (
                      <p className="text-sm text-gray-500">Unit {workOrder.unit_number}</p>
                    )}
                  </div>
                </div>
                {workOrder.property_address && (
                  <div className="flex items-start gap-3">
                    <MapPin className="text-gray-400 mt-0.5" size={18} />
                    <p className="text-gray-600">{workOrder.property_address}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Tenant Info */}
            {workOrder.tenant_name && (
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Tenant</h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                      <User className="text-gray-500" size={20} />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{workOrder.tenant_name}</p>
                    </div>
                  </div>
                  {workOrder.tenant_phone && (
                    <a href={`tel:${workOrder.tenant_phone}`} className="flex items-center gap-3 text-gray-600 hover:text-violet-600">
                      <Phone size={18} />
                      {workOrder.tenant_phone}
                    </a>
                  )}
                  {workOrder.tenant_email && (
                    <a href={`mailto:${workOrder.tenant_email}`} className="flex items-center gap-3 text-gray-600 hover:text-violet-600">
                      <Mail size={18} />
                      {workOrder.tenant_email}
                    </a>
                  )}
                </div>
              </div>
            )}

            {/* Assigned Vendor */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900">Assigned To</h3>
                <button
                  onClick={() => setShowAssignModal(true)}
                  className="text-sm text-violet-600 hover:text-violet-700"
                >
                  {workOrder.assigned_vendor_id ? 'Change' : 'Assign'}
                </button>
              </div>

              {workOrder.assigned_vendor_name ? (
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-violet-100 rounded-full flex items-center justify-center">
                    <Wrench className="text-violet-600" size={20} />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{workOrder.assigned_vendor_name}</p>
                    <p className="text-sm text-gray-500">{workOrder.category}</p>
                  </div>
                </div>
              ) : (
                <div className="text-center py-4">
                  <User className="mx-auto text-gray-300 mb-2" size={24} />
                  <p className="text-gray-500 text-sm">Not assigned</p>
                </div>
              )}
            </div>

            {/* Details */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Details</h3>
              <dl className="space-y-3">
                <div className="flex justify-between">
                  <dt className="text-gray-500">Category</dt>
                  <dd className="font-medium text-gray-900 capitalize">{workOrder.category.replace('_', ' ')}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-500">Priority</dt>
                  <dd className={`font-medium capitalize ${priority.color}`}>{workOrder.priority}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-500">Status</dt>
                  <dd className={`font-medium capitalize ${status.color}`}>{status.label}</dd>
                </div>
                {workOrder.due_date && (
                  <div className="flex justify-between">
                    <dt className="text-gray-500">Due Date</dt>
                    <dd className="font-medium text-gray-900">
                      {format(new Date(workOrder.due_date), 'MMM d, yyyy')}
                    </dd>
                  </div>
                )}
                <div className="flex justify-between">
                  <dt className="text-gray-500">Created</dt>
                  <dd className="font-medium text-gray-900">
                    {format(new Date(workOrder.created_at), 'MMM d, yyyy')}
                  </dd>
                </div>
                {workOrder.completed_at && (
                  <div className="flex justify-between">
                    <dt className="text-gray-500">Completed</dt>
                    <dd className="font-medium text-gray-900">
                      {format(new Date(workOrder.completed_at), 'MMM d, yyyy')}
                    </dd>
                  </div>
                )}
              </dl>
            </div>

            {/* Access Instructions */}
            {workOrder.access_instructions && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-6">
                <h3 className="font-semibold text-amber-900 mb-2">Access Instructions</h3>
                <p className="text-amber-800">{workOrder.access_instructions}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default WorkOrderDetailPage;
