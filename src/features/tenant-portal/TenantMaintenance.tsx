// Tenant Maintenance Page
// src/features/tenant-portal/TenantMaintenance.tsx

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Wrench,
  Plus,
  Search,
  Filter,
  Clock,
  CheckCircle,
  AlertCircle,
  Camera,
  Send,
  MessageSquare,
  ChevronRight,
  X,
  Upload,
  Loader2,
  AlertTriangle,
  Droplets,
  Zap,
  Thermometer,
  Lock,
  Bug,
  Paintbrush,
  Home,
  Trash2
} from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { tenantApi } from '../../api/tenantApi';
import { useToast } from '../../hooks/useToast';

interface WorkOrder {
  id: string;
  title: string;
  description: string;
  category: string;
  priority: string;
  status: string;
  location: string;
  created_at: string;
  updated_at: string;
  scheduled_date?: string;
  completed_at?: string;
  photos?: { url: string; description?: string }[];
  updates?: { comment: string; user_name: string; created_at: string }[];
  assigned_technician?: { name: string; phone: string };
}

const CATEGORIES = [
  { id: 'plumbing', name: 'Plumbing', icon: Droplets, color: 'bg-blue-100 text-blue-600' },
  { id: 'electrical', name: 'Electrical', icon: Zap, color: 'bg-amber-100 text-amber-600' },
  { id: 'hvac', name: 'HVAC / Climate', icon: Thermometer, color: 'bg-red-100 text-red-600' },
  { id: 'appliance', name: 'Appliances', icon: Home, color: 'bg-purple-100 text-purple-600' },
  { id: 'locks_security', name: 'Locks & Security', icon: Lock, color: 'bg-slate-100 text-slate-600' },
  { id: 'pest', name: 'Pest Control', icon: Bug, color: 'bg-green-100 text-green-600' },
  { id: 'general', name: 'General Repair', icon: Wrench, color: 'bg-gray-100 text-gray-600' },
  { id: 'cosmetic', name: 'Cosmetic / Paint', icon: Paintbrush, color: 'bg-pink-100 text-pink-600' }
];

const LOCATIONS = [
  'Kitchen',
  'Living Room',
  'Bedroom',
  'Bathroom',
  'Balcony / Patio',
  'Garage',
  'Laundry',
  'Hallway',
  'Entry',
  'Exterior',
  'Other'
];

const STATUS_CONFIG = {
  open: { label: 'Open', color: 'bg-blue-100 text-blue-700', icon: AlertCircle },
  in_progress: { label: 'In Progress', color: 'bg-amber-100 text-amber-700', icon: Clock },
  scheduled: { label: 'Scheduled', color: 'bg-purple-100 text-purple-700', icon: Clock },
  completed: { label: 'Completed', color: 'bg-emerald-100 text-emerald-700', icon: CheckCircle },
  cancelled: { label: 'Cancelled', color: 'bg-gray-100 text-gray-700', icon: X }
};

export const TenantMaintenance: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [filter, setFilter] = useState<'all' | 'open' | 'completed'>('all');
  const [showNewRequest, setShowNewRequest] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<WorkOrder | null>(null);
  const [newComment, setNewComment] = useState('');

  useEffect(() => {
    loadWorkOrders();
  }, [filter]);

  const loadWorkOrders = async () => {
    try {
      setLoading(true);
      const data = await tenantApi.getMaintenanceRequests({
        status: filter === 'all' ? undefined : filter === 'open' ? 'open,in_progress,scheduled' : 'completed'
      });
      setWorkOrders(data);
    } catch (error) {
      showToast('Failed to load maintenance requests', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async () => {
    if (!selectedOrder || !newComment.trim()) return;

    try {
      await tenantApi.addMaintenanceComment(selectedOrder.id, newComment);
      setNewComment('');
      loadWorkOrders();
      showToast('Comment added', 'success');
    } catch (error) {
      showToast('Failed to add comment', 'error');
    }
  };

  const getStatusConfig = (status: string) => {
    return STATUS_CONFIG[status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.open;
  };

  const getCategoryConfig = (category: string) => {
    return CATEGORIES.find(c => c.id === category) || CATEGORIES[6]; // Default to general
  };

  const openCount = workOrders.filter(wo => ['open', 'in_progress', 'scheduled'].includes(wo.status)).length;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-5xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Maintenance Requests</h1>
              <p className="text-gray-500">
                {openCount} open request{openCount !== 1 ? 's' : ''}
              </p>
            </div>
            <button
              onClick={() => setShowNewRequest(true)}
              className="flex items-center gap-2 px-4 py-2 bg-violet-600 text-white rounded-lg font-medium hover:bg-violet-700"
            >
              <Plus size={20} />
              New Request
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Filter Tabs */}
        <div className="flex gap-2 mb-6">
          {[
            { id: 'all', label: 'All Requests' },
            { id: 'open', label: 'Open' },
            { id: 'completed', label: 'Completed' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id as any)}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                filter === tab.id
                  ? 'bg-violet-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Work Orders List */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="animate-spin text-violet-600" size={32} />
          </div>
        ) : workOrders.length > 0 ? (
          <div className="space-y-4">
            {workOrders.map(order => {
              const statusConfig = getStatusConfig(order.status);
              const categoryConfig = getCategoryConfig(order.category);
              const StatusIcon = statusConfig.icon;
              const CategoryIcon = categoryConfig.icon;

              return (
                <div
                  key={order.id}
                  className="bg-white rounded-xl shadow-sm hover:shadow-md transition cursor-pointer"
                  onClick={() => setSelectedOrder(order)}
                >
                  <div className="p-6">
                    <div className="flex items-start gap-4">
                      <div className={`p-3 rounded-lg ${categoryConfig.color}`}>
                        <CategoryIcon size={24} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <h3 className="font-semibold text-gray-900">{order.title}</h3>
                            <p className="text-gray-600 text-sm mt-1 line-clamp-2">{order.description}</p>
                          </div>
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusConfig.color}`}>
                            {statusConfig.label}
                          </span>
                        </div>

                        <div className="flex items-center gap-4 mt-3 text-sm text-gray-500">
                          <span className="flex items-center gap-1">
                            <Clock size={14} />
                            {formatDistanceToNow(new Date(order.created_at), { addSuffix: true })}
                          </span>
                          <span>•</span>
                          <span>{order.location}</span>
                          {order.priority === 'emergency' && (
                            <>
                              <span>•</span>
                              <span className="text-red-600 flex items-center gap-1">
                                <AlertTriangle size={14} />
                                Emergency
                              </span>
                            </>
                          )}
                        </div>

                        {order.scheduled_date && (
                          <div className="mt-3 p-3 bg-purple-50 rounded-lg">
                            <p className="text-sm text-purple-800">
                              <strong>Scheduled:</strong> {format(new Date(order.scheduled_date), 'EEEE, MMMM d, yyyy')}
                              {order.assigned_technician && (
                                <span> with {order.assigned_technician.name}</span>
                              )}
                            </p>
                          </div>
                        )}
                      </div>
                      <ChevronRight className="text-gray-400" size={20} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center">
            <Wrench className="mx-auto text-gray-300 mb-4" size={48} />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Maintenance Requests</h3>
            <p className="text-gray-500 mb-6">You haven't submitted any maintenance requests yet.</p>
            <button
              onClick={() => setShowNewRequest(true)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-violet-600 text-white rounded-lg font-medium hover:bg-violet-700"
            >
              <Plus size={20} />
              Create Request
            </button>
          </div>
        )}
      </div>

      {/* New Request Modal */}
      {showNewRequest && (
        <NewRequestModal
          onClose={() => setShowNewRequest(false)}
          onSubmit={() => {
            setShowNewRequest(false);
            loadWorkOrders();
          }}
        />
      )}

      {/* Work Order Detail Panel */}
      {selectedOrder && (
        <WorkOrderDetailPanel
          workOrder={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onAddComment={handleAddComment}
          newComment={newComment}
          setNewComment={setNewComment}
        />
      )}
    </div>
  );
};

// New Request Modal Component
const NewRequestModal: React.FC<{
  onClose: () => void;
  onSubmit: () => void;
}> = ({ onClose, onSubmit }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [photos, setPhotos] = useState<{ file: File; preview: string }[]>([]);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    location: '',
    permission_to_enter: true,
    preferred_times: [] as string[],
    has_pets: false,
    pet_instructions: ''
  });

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newPhotos = Array.from(files).map(file => ({
      file,
      preview: URL.createObjectURL(file)
    }));

    setPhotos(prev => [...prev, ...newPhotos].slice(0, 5));
  };

  const removePhoto = (index: number) => {
    setPhotos(prev => {
      const newPhotos = [...prev];
      URL.revokeObjectURL(newPhotos[index].preview);
      newPhotos.splice(index, 1);
      return newPhotos;
    });
  };

  const handleSubmit = async () => {
    if (!formData.category || !formData.location || !formData.description) {
      showToast('Please fill in all required fields', 'error');
      return;
    }

    try {
      setLoading(true);

      // Upload photos first if any
      const uploadedPhotos = [];
      for (const photo of photos) {
        const formData = new FormData();
        formData.append('file', photo.file);
        const result = await tenantApi.uploadPhoto(formData);
        uploadedPhotos.push({ url: result.url });
      }

      await tenantApi.createMaintenanceRequest({
        ...formData,
        photos: uploadedPhotos
      });

      showToast('Maintenance request submitted!', 'success');
      onSubmit();
    } catch (error) {
      showToast('Failed to submit request', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">New Maintenance Request</h2>
            <p className="text-sm text-gray-500">Step {step} of 3</p>
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 rounded-lg">
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          {/* Step 1: Category & Location */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  What type of issue is it? <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {CATEGORIES.map(cat => (
                    <button
                      key={cat.id}
                      onClick={() => setFormData({ ...formData, category: cat.id })}
                      className={`flex items-center gap-3 p-4 rounded-lg border-2 transition ${
                        formData.category === cat.id
                          ? 'border-violet-500 bg-violet-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className={`p-2 rounded-lg ${cat.color}`}>
                        <cat.icon size={20} />
                      </div>
                      <span className="font-medium">{cat.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Where is the issue? <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {LOCATIONS.map(loc => (
                    <button
                      key={loc}
                      onClick={() => setFormData({ ...formData, location: loc })}
                      className={`px-4 py-2 rounded-lg border transition ${
                        formData.location === loc
                          ? 'border-violet-500 bg-violet-50 text-violet-700'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      {loc}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Description & Photos */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Brief Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500"
                  placeholder="e.g., Kitchen sink leaking"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Describe the Issue <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500 resize-none"
                  rows={4}
                  placeholder="Please provide as much detail as possible..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Photos (Optional)
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {photos.map((photo, index) => (
                    <div key={index} className="relative aspect-square rounded-lg overflow-hidden">
                      <img src={photo.preview} alt="" className="w-full h-full object-cover" />
                      <button
                        onClick={() => removePhoto(index)}
                        className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                  {photos.length < 5 && (
                    <label className="aspect-square rounded-lg border-2 border-dashed border-gray-300 flex flex-col items-center justify-center cursor-pointer hover:border-violet-500 hover:bg-violet-50 transition">
                      <Camera size={24} className="text-gray-400 mb-1" />
                      <span className="text-sm text-gray-500">Add Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        className="hidden"
                        multiple
                      />
                    </label>
                  )}
                </div>
                <p className="text-sm text-gray-500 mt-2">
                  Upload up to 5 photos to help us understand the issue
                </p>
              </div>
            </div>
          )}

          {/* Step 3: Access & Preferences */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <label className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={formData.permission_to_enter}
                    onChange={(e) => setFormData({ ...formData, permission_to_enter: e.target.checked })}
                    className="mt-1 rounded border-gray-300 text-violet-600 focus:ring-violet-500"
                  />
                  <div>
                    <p className="font-medium text-gray-900">Permission to Enter</p>
                    <p className="text-sm text-gray-500">
                      Allow maintenance staff to enter your unit even if you're not home
                    </p>
                  </div>
                </label>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Preferred Times (Select all that apply)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {['Morning (8am-12pm)', 'Afternoon (12pm-5pm)', 'Weekday', 'Weekend'].map(time => (
                    <label
                      key={time}
                      className={`flex items-center gap-2 p-3 rounded-lg border cursor-pointer transition ${
                        formData.preferred_times.includes(time)
                          ? 'border-violet-500 bg-violet-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={formData.preferred_times.includes(time)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setFormData({ ...formData, preferred_times: [...formData.preferred_times, time] });
                          } else {
                            setFormData({ ...formData, preferred_times: formData.preferred_times.filter(t => t !== time) });
                          }
                        }}
                        className="rounded border-gray-300 text-violet-600 focus:ring-violet-500"
                      />
                      <span className="text-sm">{time}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={formData.has_pets}
                    onChange={(e) => setFormData({ ...formData, has_pets: e.target.checked })}
                    className="mt-1 rounded border-gray-300 text-violet-600 focus:ring-violet-500"
                  />
                  <div>
                    <p className="font-medium text-gray-900">I have pets</p>
                    <p className="text-sm text-gray-500">
                      Let maintenance staff know about any pets in your unit
                    </p>
                  </div>
                </label>
              </div>

              {formData.has_pets && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Pet Instructions
                  </label>
                  <textarea
                    value={formData.pet_instructions}
                    onChange={(e) => setFormData({ ...formData, pet_instructions: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500 resize-none"
                    rows={2}
                    placeholder="e.g., Dog is friendly, cat may hide under bed..."
                  />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t bg-gray-50 flex items-center justify-between">
          <button
            onClick={() => step > 1 ? setStep(step - 1) : onClose()}
            className="px-4 py-2 text-gray-700 hover:text-gray-900"
          >
            {step > 1 ? 'Back' : 'Cancel'}
          </button>
          {step < 3 ? (
            <button
              onClick={() => setStep(step + 1)}
              disabled={step === 1 && (!formData.category || !formData.location)}
              className="px-4 py-2 bg-violet-600 text-white rounded-lg font-medium hover:bg-violet-700 disabled:opacity-50"
            >
              Continue
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 bg-violet-600 text-white rounded-lg font-medium hover:bg-violet-700 disabled:opacity-50"
            >
              {loading && <Loader2 size={18} className="animate-spin" />}
              Submit Request
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// Work Order Detail Panel
const WorkOrderDetailPanel: React.FC<{
  workOrder: WorkOrder;
  onClose: () => void;
  onAddComment: () => void;
  newComment: string;
  setNewComment: (value: string) => void;
}> = ({ workOrder, onClose, onAddComment, newComment, setNewComment }) => {
  const statusConfig = STATUS_CONFIG[workOrder.status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.open;
  const categoryConfig = CATEGORIES.find(c => c.id === workOrder.category) || CATEGORIES[6];
  const CategoryIcon = categoryConfig.icon;

  return (
    <div className="fixed inset-y-0 right-0 w-full max-w-lg bg-white shadow-2xl z-50 flex flex-col">
      {/* Header */}
      <div className="px-6 py-4 border-b flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${categoryConfig.color}`}>
            <CategoryIcon size={20} />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">{workOrder.title}</h2>
            <span className={`text-xs px-2 py-0.5 rounded-full ${statusConfig.color}`}>
              {statusConfig.label}
            </span>
          </div>
        </div>
        <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600">
          <X size={20} />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Details */}
        <div>
          <h3 className="text-sm font-medium text-gray-500 mb-2">Description</h3>
          <p className="text-gray-900">{workOrder.description}</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <h3 className="text-sm font-medium text-gray-500 mb-1">Location</h3>
            <p className="text-gray-900">{workOrder.location}</p>
          </div>
          <div>
            <h3 className="text-sm font-medium text-gray-500 mb-1">Priority</h3>
            <p className={`font-medium ${
              workOrder.priority === 'emergency' ? 'text-red-600' :
              workOrder.priority === 'high' ? 'text-amber-600' : 'text-gray-900'
            }`}>
              {workOrder.priority.charAt(0).toUpperCase() + workOrder.priority.slice(1)}
            </p>
          </div>
          <div>
            <h3 className="text-sm font-medium text-gray-500 mb-1">Submitted</h3>
            <p className="text-gray-900">{format(new Date(workOrder.created_at), 'MMM d, yyyy')}</p>
          </div>
          {workOrder.scheduled_date && (
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-1">Scheduled</h3>
              <p className="text-gray-900">{format(new Date(workOrder.scheduled_date), 'MMM d, yyyy')}</p>
            </div>
          )}
        </div>

        {/* Technician Info */}
        {workOrder.assigned_technician && (
          <div className="bg-violet-50 rounded-lg p-4">
            <h3 className="text-sm font-medium text-violet-900 mb-2">Assigned Technician</h3>
            <p className="text-violet-800">{workOrder.assigned_technician.name}</p>
            {workOrder.assigned_technician.phone && (
              <p className="text-sm text-violet-700">{workOrder.assigned_technician.phone}</p>
            )}
          </div>
        )}

        {/* Photos */}
        {workOrder.photos && workOrder.photos.length > 0 && (
          <div>
            <h3 className="text-sm font-medium text-gray-500 mb-2">Photos</h3>
            <div className="grid grid-cols-3 gap-2">
              {workOrder.photos.map((photo, index) => (
                <img
                  key={index}
                  src={photo.url}
                  alt=""
                  className="aspect-square rounded-lg object-cover"
                />
              ))}
            </div>
          </div>
        )}

        {/* Updates */}
        <div>
          <h3 className="text-sm font-medium text-gray-500 mb-3">Updates</h3>
          <div className="space-y-3">
            {workOrder.updates && workOrder.updates.length > 0 ? (
              workOrder.updates.map((update, index) => (
                <div key={index} className="bg-gray-50 rounded-lg p-3">
                  <p className="text-gray-900">{update.comment}</p>
                  <div className="flex items-center gap-2 mt-2 text-xs text-gray-500">
                    <span>{update.user_name}</span>
                    <span>•</span>
                    <span>{formatDistanceToNow(new Date(update.created_at), { addSuffix: true })}</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-sm">No updates yet</p>
            )}
          </div>
        </div>
      </div>

      {/* Add Comment */}
      <div className="px-6 py-4 border-t">
        <div className="flex gap-2">
          <input
            type="text"
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Add a comment..."
            className="flex-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500"
            onKeyPress={(e) => e.key === 'Enter' && onAddComment()}
          />
          <button
            onClick={onAddComment}
            disabled={!newComment.trim()}
            className="px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700 disabled:opacity-50"
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default TenantMaintenance;
