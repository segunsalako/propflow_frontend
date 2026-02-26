// Work Order Detail Page
// src/features/maintenance/WorkOrderDetail.tsx

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Wrench,
  User,
  Building,
  Calendar,
  Clock,
  DollarSign,
  Camera,
  MessageSquare,
  FileText,
  ChevronRight,
  Loader2,
  ArrowLeft,
  Edit,
  Trash2,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Phone,
  Mail,
  Send,
  Plus,
  Play,
  Pause,
  RotateCcw
} from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { maintenanceApi, WorkOrder, WorkOrderNote, WorkOrderPhoto } from '../../api/maintenanceApi';
import { formatCurrency } from '../../utils/formatters';
import { useToast } from '../../hooks/useToast';
import { Badge } from '../../components/common';
import { ActivityTimeline } from '../../components/common/ActivityTimeline';

const statusConfig: Record<string, { color: string; bg: string; label: string }> = {
  new: { color: 'text-blue-700', bg: 'bg-blue-100', label: 'New' },
  assigned: { color: 'text-violet-700', bg: 'bg-violet-100', label: 'Assigned' },
  in_progress: { color: 'text-amber-700', bg: 'bg-amber-100', label: 'In Progress' },
  on_hold: { color: 'text-gray-700', bg: 'bg-gray-100', label: 'On Hold' },
  completed: { color: 'text-emerald-700', bg: 'bg-emerald-100', label: 'Completed' },
  cancelled: { color: 'text-red-700', bg: 'bg-red-100', label: 'Cancelled' }
};

const priorityConfig: Record<string, { color: string; bg: string; label: string }> = {
  emergency: { color: 'text-red-700', bg: 'bg-red-100', label: 'Emergency' },
  high: { color: 'text-orange-700', bg: 'bg-orange-100', label: 'High' },
  medium: { color: 'text-amber-700', bg: 'bg-amber-100', label: 'Medium' },
  low: { color: 'text-blue-700', bg: 'bg-blue-100', label: 'Low' }
};

export const WorkOrderDetail: React.FC = () => {
  const { workOrderId } = useParams<{ workOrderId: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  
  const [loading, setLoading] = useState(true);
  const [workOrder, setWorkOrder] = useState<WorkOrder | null>(null);
  const [notes, setNotes] = useState<WorkOrderNote[]>([]);
  const [photos, setPhotos] = useState<WorkOrderPhoto[]>([]);
  const [newNote, setNewNote] = useState('');
  const [sendingNote, setSendingNote] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<WorkOrderPhoto | null>(null);

  useEffect(() => {
    loadWorkOrder();
  }, [workOrderId]);

  const loadWorkOrder = async () => {
    try {
      setLoading(true);
      const [woData, notesData, photosData] = await Promise.all([
        maintenanceApi.getWorkOrder(workOrderId!),
        maintenanceApi.getWorkOrderNotes(workOrderId!),
        maintenanceApi.getWorkOrderPhotos(workOrderId!)
      ]);
      setWorkOrder(woData);
      setNotes(notesData);
      setPhotos(photosData);
    } catch (error) {
      showToast('Failed to load work order', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAddNote = async () => {
    if (!newNote.trim()) return;
    
    try {
      setSendingNote(true);
      await maintenanceApi.addWorkOrderNote(workOrderId!, { content: newNote });
      setNewNote('');
      const notesData = await maintenanceApi.getWorkOrderNotes(workOrderId!);
      setNotes(notesData);
      showToast('Note added', 'success');
    } catch (error) {
      showToast('Failed to add note', 'error');
    } finally {
      setSendingNote(false);
    }
  };

  const handleStatusChange = async (newStatus: string) => {
    try {
      await maintenanceApi.updateWorkOrder(workOrderId!, { status: newStatus });
      setShowStatusModal(false);
      loadWorkOrder();
      showToast('Status updated', 'success');
    } catch (error) {
      showToast('Failed to update status', 'error');
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    
    try {
      for (const file of Array.from(files)) {
        await maintenanceApi.uploadWorkOrderPhoto(workOrderId!, file);
      }
      const photosData = await maintenanceApi.getWorkOrderPhotos(workOrderId!);
      setPhotos(photosData);
      showToast('Photos uploaded', 'success');
    } catch (error) {
      showToast('Failed to upload photos', 'error');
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
          <Wrench className="mx-auto text-gray-300 mb-4" size={48} />
          <p className="text-gray-500">Work order not found</p>
        </div>
      </div>
    );
  }

  const status = statusConfig[workOrder.status];
  const priority = priorityConfig[workOrder.priority];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-4"
          >
            <ArrowLeft size={20} />
            Back
          </button>
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-2xl font-bold text-gray-900">WO-{workOrder.number}</h1>
                <Badge className={`${status.bg} ${status.color}`}>{status.label}</Badge>
                <Badge className={`${priority.bg} ${priority.color}`}>{priority.label}</Badge>
              </div>
              <h2 className="text-lg text-gray-700">{workOrder.title}</h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowStatusModal(true)}
                className="px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 flex items-center gap-2"
              >
                <RotateCcw size={18} />
                Change Status
              </button>
              <Link
                to={`/maintenance/${workOrderId}/edit`}
                className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
              >
                <Edit size={18} />
                Edit
              </Link>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="col-span-2 space-y-6">
            {/* Description */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="font-semibold text-gray-900 mb-3">Description</h3>
              <p className="text-gray-700 whitespace-pre-wrap">{workOrder.description}</p>
            </div>

            {/* Photos */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900">Photos ({photos.length})</h3>
                <label className="px-3 py-1.5 text-sm bg-violet-50 text-violet-600 font-medium rounded-lg hover:bg-violet-100 cursor-pointer flex items-center gap-1">
                  <Plus size={16} />
                  Add Photos
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
              </div>
              {photos.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Camera className="mx-auto text-gray-300 mb-2" size={32} />
                  <p>No photos uploaded</p>
                </div>
              ) : (
                <div className="grid grid-cols-4 gap-3">
                  {photos.map(photo => (
                    <button
                      key={photo.id}
                      onClick={() => setSelectedPhoto(photo)}
                      className="aspect-square rounded-lg overflow-hidden hover:opacity-90 transition"
                    >
                      <img 
                        src={photo.thumbnail_url || photo.url} 
                        alt={photo.caption || 'Work order photo'}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Notes & Activity */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Notes & Activity</h3>
              
              {/* Add Note */}
              <div className="flex gap-3 mb-6">
                <input
                  type="text"
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="Add a note..."
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500"
                  onKeyDown={(e) => e.key === 'Enter' && handleAddNote()}
                />
                <button
                  onClick={handleAddNote}
                  disabled={sendingNote || !newNote.trim()}
                  className="px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700 disabled:opacity-50 flex items-center gap-2"
                >
                  {sendingNote ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                </button>
              </div>

              {/* Notes List */}
              <div className="space-y-4">
                {notes.map(note => (
                  <div key={note.id} className="flex gap-3">
                    <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-xs font-medium text-gray-600">
                        {note.author?.name?.charAt(0) || '?'}
                      </span>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-gray-900 text-sm">{note.author?.name || 'Unknown'}</span>
                        <span className="text-xs text-gray-400">
                          {formatDistanceToNow(new Date(note.created_at), { addSuffix: true })}
                        </span>
                      </div>
                      <p className="text-sm text-gray-700">{note.content}</p>
                    </div>
                  </div>
                ))}
                {notes.length === 0 && (
                  <p className="text-center text-gray-500 py-4">No notes yet</p>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Property & Unit */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Location</h3>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                  <Building className="text-gray-400" size={24} />
                </div>
                <div>
                  <p className="font-medium text-gray-900">{workOrder.property?.name}</p>
                  <p className="text-sm text-gray-500">Unit {workOrder.unit?.unit_number}</p>
                </div>
              </div>
              <p className="text-sm text-gray-600">{workOrder.property?.address}</p>
            </div>

            {/* Tenant */}
            {workOrder.tenant && (
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Tenant</h3>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
                    <User className="text-gray-500" size={24} />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">
                      {workOrder.tenant.first_name} {workOrder.tenant.last_name}
                    </p>
                    <p className="text-sm text-gray-500">Primary Tenant</p>
                  </div>
                </div>
                <div className="space-y-2 text-sm">
                  <a href={`tel:${workOrder.tenant.phone}`} className="flex items-center gap-2 text-gray-600 hover:text-violet-600">
                    <Phone size={16} />
                    {workOrder.tenant.phone}
                  </a>
                  <a href={`mailto:${workOrder.tenant.email}`} className="flex items-center gap-2 text-gray-600 hover:text-violet-600">
                    <Mail size={16} />
                    {workOrder.tenant.email}
                  </a>
                </div>
              </div>
            )}

            {/* Assigned Tech */}
            {workOrder.assigned_to && (
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Assigned To</h3>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-violet-100 rounded-full flex items-center justify-center">
                    <Wrench className="text-violet-600" size={24} />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{workOrder.assigned_to.name}</p>
                    <p className="text-sm text-gray-500">{workOrder.assigned_to.specialty || 'Technician'}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Details */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Details</h3>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Category</span>
                  <span className="text-sm font-medium text-gray-900 capitalize">
                    {workOrder.category?.replace('_', ' ')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Created</span>
                  <span className="text-sm font-medium text-gray-900">
                    {format(new Date(workOrder.created_at), 'MMM d, yyyy')}
                  </span>
                </div>
                {workOrder.scheduled_date && (
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">Scheduled</span>
                    <span className="text-sm font-medium text-gray-900">
                      {format(new Date(workOrder.scheduled_date), 'MMM d, yyyy')}
                    </span>
                  </div>
                )}
                {workOrder.completed_date && (
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">Completed</span>
                    <span className="text-sm font-medium text-gray-900">
                      {format(new Date(workOrder.completed_date), 'MMM d, yyyy')}
                    </span>
                  </div>
                )}
                {workOrder.estimated_cost && (
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">Est. Cost</span>
                    <span className="text-sm font-medium text-gray-900">
                      {formatCurrency(workOrder.estimated_cost)}
                    </span>
                  </div>
                )}
                {workOrder.actual_cost && (
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">Actual Cost</span>
                    <span className="text-sm font-medium text-gray-900">
                      {formatCurrency(workOrder.actual_cost)}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Status Change Modal */}
      {showStatusModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowStatusModal(false)} />
          <div className="relative bg-white rounded-xl shadow-2xl p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Change Status</h3>
            <div className="space-y-2">
              {Object.entries(statusConfig).map(([key, config]) => (
                <button
                  key={key}
                  onClick={() => handleStatusChange(key)}
                  disabled={workOrder.status === key}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg border transition ${
                    workOrder.status === key
                      ? 'border-violet-500 bg-violet-50'
                      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <span className={`px-2 py-1 rounded text-xs font-medium ${config.bg} ${config.color}`}>
                    {config.label}
                  </span>
                  {workOrder.status === key && (
                    <span className="ml-auto text-xs text-violet-600">Current</span>
                  )}
                </button>
              ))}
            </div>
            <button
              onClick={() => setShowStatusModal(false)}
              className="mt-4 w-full px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Photo Lightbox */}
      {selectedPhoto && (
        <div 
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center"
          onClick={() => setSelectedPhoto(null)}
        >
          <img 
            src={selectedPhoto.url}
            alt={selectedPhoto.caption || 'Work order photo'}
            className="max-w-full max-h-full object-contain"
          />
        </div>
      )}
    </div>
  );
};

export default WorkOrderDetail;
