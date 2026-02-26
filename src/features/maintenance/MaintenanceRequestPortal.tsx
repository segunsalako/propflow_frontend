// Maintenance Request Portal Component
// src/features/maintenance/MaintenanceRequestPortal.tsx

import React, { useState, useEffect, useRef } from 'react';
import {
  Wrench,
  Plus,
  Search,
  Filter,
  Upload,
  Camera,
  Image,
  X,
  CheckCircle,
  Clock,
  AlertTriangle,
  AlertCircle,
  User,
  Calendar,
  MessageSquare,
  Send,
  Paperclip,
  ChevronRight,
  ChevronDown,
  Loader2,
  Home,
  Zap,
  Droplet,
  Wind,
  Flame,
  Lock,
  Bug,
  Trash2,
  Settings,
  Phone,
  Star,
  ThumbsUp,
  ThumbsDown
} from 'lucide-react';
import { format, parseISO, formatDistanceToNow } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface MaintenanceRequest {
  id: string;
  tenant_id: string;
  property_id: string;
  property_name: string;
  unit_number: string;
  category: string;
  subcategory: string;
  title: string;
  description: string;
  priority: 'emergency' | 'high' | 'medium' | 'low';
  status: 'submitted' | 'acknowledged' | 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  permission_to_enter: boolean;
  preferred_times: string[];
  photos: RequestPhoto[];
  created_at: string;
  updated_at: string;
  scheduled_date?: string;
  scheduled_time?: string;
  assigned_to?: string;
  assigned_vendor?: string;
  completion_notes?: string;
  completed_at?: string;
  rating?: number;
  feedback?: string;
  messages: RequestMessage[];
}

interface RequestPhoto {
  id: string;
  url: string;
  thumbnail_url: string;
  uploaded_at: string;
}

interface RequestMessage {
  id: string;
  sender_type: 'tenant' | 'staff' | 'vendor';
  sender_name: string;
  message: string;
  attachments?: string[];
  created_at: string;
}

const maintenanceApi = {
  getRequests: async (status?: string): Promise<MaintenanceRequest[]> => {
    const response = await apiClient.get('/maintenance/tenant/requests', { params: { status } });
    return response.data;
  },
  getRequest: async (id: string): Promise<MaintenanceRequest> => {
    const response = await apiClient.get(`/maintenance/tenant/requests/${id}`);
    return response.data;
  },
  createRequest: async (data: FormData): Promise<MaintenanceRequest> => {
    const response = await apiClient.post('/maintenance/tenant/requests', data, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  },
  cancelRequest: async (id: string): Promise<void> => {
    await apiClient.post(`/maintenance/tenant/requests/${id}/cancel`);
  },
  sendMessage: async (id: string, message: string, attachments?: File[]): Promise<void> => {
    const formData = new FormData();
    formData.append('message', message);
    attachments?.forEach(file => formData.append('attachments', file));
    await apiClient.post(`/maintenance/tenant/requests/${id}/messages`, formData);
  },
  submitFeedback: async (id: string, rating: number, feedback: string): Promise<void> => {
    await apiClient.post(`/maintenance/tenant/requests/${id}/feedback`, { rating, feedback });
  }
};

const categoryConfig: Record<string, { icon: React.ElementType; color: string; subcategories: string[] }> = {
  plumbing: {
    icon: Droplet,
    color: 'text-blue-600 bg-blue-100',
    subcategories: ['Leaky faucet', 'Clogged drain', 'Running toilet', 'No hot water', 'Water heater', 'Pipe leak', 'Other']
  },
  electrical: {
    icon: Zap,
    color: 'text-amber-600 bg-amber-100',
    subcategories: ['Outlet not working', 'Light fixture', 'Circuit breaker', 'Smoke detector', 'Ceiling fan', 'Other']
  },
  hvac: {
    icon: Wind,
    color: 'text-cyan-600 bg-cyan-100',
    subcategories: ['AC not cooling', 'Heater not working', 'Thermostat', 'Strange noises', 'Air filter', 'Other']
  },
  appliances: {
    icon: Flame,
    color: 'text-orange-600 bg-orange-100',
    subcategories: ['Refrigerator', 'Stove/Oven', 'Dishwasher', 'Washer/Dryer', 'Garbage disposal', 'Microwave', 'Other']
  },
  locks_security: {
    icon: Lock,
    color: 'text-violet-600 bg-violet-100',
    subcategories: ['Door lock', 'Window lock', 'Garage door', 'Intercom/Buzzer', 'Key replacement', 'Other']
  },
  pests: {
    icon: Bug,
    color: 'text-red-600 bg-red-100',
    subcategories: ['Ants', 'Roaches', 'Mice/Rats', 'Bed bugs', 'Other insects', 'Other']
  },
  general: {
    icon: Home,
    color: 'text-gray-600 bg-gray-100',
    subcategories: ['Door/Window repair', 'Flooring', 'Walls/Ceiling', 'Cabinets', 'Countertops', 'Painting', 'Other']
  }
};

const priorityConfig = {
  emergency: { label: 'Emergency', color: 'bg-red-100 text-red-700', description: 'Safety hazard, flooding, no heat in winter' },
  high: { label: 'High', color: 'bg-orange-100 text-orange-700', description: 'Major inconvenience, broken appliance' },
  medium: { label: 'Medium', color: 'bg-amber-100 text-amber-700', description: 'Minor issue affecting daily life' },
  low: { label: 'Low', color: 'bg-gray-100 text-gray-600', description: 'Cosmetic or minor repairs' }
};

const statusConfig = {
  submitted: { label: 'Submitted', color: 'bg-blue-100 text-blue-700', icon: Clock },
  acknowledged: { label: 'Acknowledged', color: 'bg-violet-100 text-violet-700', icon: CheckCircle },
  scheduled: { label: 'Scheduled', color: 'bg-cyan-100 text-cyan-700', icon: Calendar },
  in_progress: { label: 'In Progress', color: 'bg-amber-100 text-amber-700', icon: Wrench },
  completed: { label: 'Completed', color: 'bg-emerald-100 text-emerald-700', icon: CheckCircle },
  cancelled: { label: 'Cancelled', color: 'bg-gray-100 text-gray-500', icon: X }
};

export const MaintenanceRequestPortal: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [requests, setRequests] = useState<MaintenanceRequest[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedRequest, setSelectedRequest] = useState<MaintenanceRequest | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    loadRequests();
  }, [statusFilter]);

  const loadRequests = async () => {
    try {
      setLoading(true);
      const data = await maintenanceApi.getRequests(
        statusFilter !== 'all' ? statusFilter : undefined
      );
      setRequests(data);
    } catch (error) {
      showToast('Failed to load maintenance requests', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (request: MaintenanceRequest) => {
    if (!confirm('Cancel this maintenance request?')) return;
    
    try {
      await maintenanceApi.cancelRequest(request.id);
      showToast('Request cancelled', 'success');
      loadRequests();
      setSelectedRequest(null);
    } catch (error) {
      showToast('Failed to cancel request', 'error');
    }
  };

  const activeRequests = requests.filter(r => !['completed', 'cancelled'].includes(r.status));
  const completedRequests = requests.filter(r => r.status === 'completed');

  if (loading && requests.length === 0) {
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
          <h1 className="text-2xl font-bold text-gray-900">Maintenance Requests</h1>
          <p className="text-gray-500 mt-1">Submit and track repair requests</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
        >
          <Plus size={18} />
          New Request
        </button>
      </div>

      {/* Emergency Notice */}
      <div className="bg-red-50 border border-red-200 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="text-red-500 flex-shrink-0 mt-0.5" size={20} />
          <div>
            <p className="font-medium text-red-800">Emergency Maintenance</p>
            <p className="text-sm text-red-700 mt-1">
              For emergencies such as gas leaks, flooding, or fire hazards, please call our 24/7 emergency line:
              <a href="tel:1-800-555-0123" className="font-bold ml-1 hover:underline">1-800-555-0123</a>
            </p>
          </div>
        </div>
      </div>

      {/* Status Filters */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {['all', 'submitted', 'acknowledged', 'scheduled', 'in_progress', 'completed'].map(status => (
          <button
            key={status}
            onClick={() => setStatusFilter(status)}
            className={`px-4 py-2 text-sm rounded-lg whitespace-nowrap transition ${
              statusFilter === status
                ? 'bg-violet-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {status === 'all' ? 'All Requests' : statusConfig[status as keyof typeof statusConfig]?.label}
          </button>
        ))}
      </div>

      {/* Active Requests */}
      {activeRequests.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-3">Active Requests</h2>
          <div className="space-y-3">
            {activeRequests.map(request => (
              <RequestCard
                key={request.id}
                request={request}
                onClick={() => setSelectedRequest(request)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Completed Requests */}
      {completedRequests.length > 0 && statusFilter !== 'all' && statusFilter !== 'completed' ? null : (
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-3">Past Requests</h2>
          <div className="space-y-3">
            {completedRequests.slice(0, 5).map(request => (
              <RequestCard
                key={request.id}
                request={request}
                onClick={() => setSelectedRequest(request)}
              />
            ))}
          </div>
        </div>
      )}

      {requests.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center">
          <Wrench className="mx-auto text-gray-300 mb-4" size={48} />
          <h3 className="font-semibold text-gray-900">No Maintenance Requests</h3>
          <p className="text-gray-500 mt-1">You haven't submitted any maintenance requests yet</p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="mt-4 px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700"
          >
            Submit a Request
          </button>
        </div>
      )}

      {/* Create Modal */}
      {showCreateModal && (
        <CreateRequestModal
          onClose={() => setShowCreateModal(false)}
          onCreated={() => {
            setShowCreateModal(false);
            loadRequests();
          }}
        />
      )}

      {/* Detail Modal */}
      {selectedRequest && (
        <RequestDetailModal
          request={selectedRequest}
          onClose={() => setSelectedRequest(null)}
          onCancel={() => handleCancel(selectedRequest)}
          onUpdated={loadRequests}
        />
      )}
    </div>
  );
};

// Request Card Component
interface RequestCardProps {
  request: MaintenanceRequest;
  onClick: () => void;
}

const RequestCard: React.FC<RequestCardProps> = ({ request, onClick }) => {
  const category = categoryConfig[request.category];
  const CategoryIcon = category?.icon || Wrench;
  const status = statusConfig[request.status];
  const StatusIcon = status.icon;
  const priority = priorityConfig[request.priority];

  return (
    <button
      onClick={onClick}
      className="w-full bg-white rounded-xl shadow-sm p-4 hover:shadow-md transition text-left"
    >
      <div className="flex items-start gap-4">
        <div className={`p-3 rounded-xl ${category?.color || 'bg-gray-100 text-gray-600'}`}>
          <CategoryIcon size={24} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="font-semibold text-gray-900">{request.title}</h3>
              <p className="text-sm text-gray-500 mt-1 line-clamp-1">{request.description}</p>
            </div>
            <Badge className={status.color}>
              <StatusIcon size={14} className="mr-1" />
              {status.label}
            </Badge>
          </div>
          <div className="flex items-center gap-4 mt-3 text-sm text-gray-500">
            <span className="flex items-center gap-1">
              <Home size={14} />
              Unit {request.unit_number}
            </span>
            <span className="flex items-center gap-1">
              <Calendar size={14} />
              {formatDistanceToNow(parseISO(request.created_at), { addSuffix: true })}
            </span>
            <Badge className={priority.color}>{priority.label}</Badge>
            {request.scheduled_date && (
              <span className="flex items-center gap-1 text-cyan-600">
                <Calendar size={14} />
                Scheduled: {format(parseISO(request.scheduled_date), 'MMM d')}
              </span>
            )}
          </div>
        </div>
        <ChevronRight className="text-gray-400 flex-shrink-0" size={20} />
      </div>
    </button>
  );
};

// Create Request Modal
interface CreateRequestModalProps {
  onClose: () => void;
  onCreated: () => void;
}

const CreateRequestModal: React.FC<CreateRequestModalProps> = ({ onClose, onCreated }) => {
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [photos, setPhotos] = useState<File[]>([]);
  const [photoPreview, setPhotoPreview] = useState<string[]>([]);
  const [formData, setFormData] = useState({
    category: '',
    subcategory: '',
    title: '',
    description: '',
    priority: 'medium' as const,
    permission_to_enter: true,
    preferred_times: [] as string[]
  });

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (photos.length + files.length > 5) {
      showToast('Maximum 5 photos allowed', 'error');
      return;
    }
    
    setPhotos(prev => [...prev, ...files]);
    files.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(prev => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removePhoto = (index: number) => {
    setPhotos(prev => prev.filter((_, i) => i !== index));
    setPhotoPreview(prev => prev.filter((_, i) => i !== index));
  };

  const togglePreferredTime = (time: string) => {
    setFormData(prev => ({
      ...prev,
      preferred_times: prev.preferred_times.includes(time)
        ? prev.preferred_times.filter(t => t !== time)
        : [...prev.preferred_times, time]
    }));
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      const data = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        if (Array.isArray(value)) {
          value.forEach(v => data.append(key, v));
        } else {
          data.append(key, String(value));
        }
      });
      photos.forEach(photo => data.append('photos', photo));
      
      await maintenanceApi.createRequest(data);
      showToast('Request submitted successfully', 'success');
      onCreated();
    } catch (error) {
      showToast('Failed to submit request', 'error');
    } finally {
      setLoading(false);
    }
  };

  const category = formData.category ? categoryConfig[formData.category] : null;

  return (
    <Modal isOpen={true} onClose={onClose} title="Submit Maintenance Request" size="lg">
      <div className="space-y-6">
        {/* Progress Steps */}
        <div className="flex items-center justify-between px-8">
          {[1, 2, 3].map(s => (
            <div key={s} className="flex items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-medium ${
                step >= s ? 'bg-violet-600 text-white' : 'bg-gray-200 text-gray-500'
              }`}>
                {s}
              </div>
              {s < 3 && (
                <div className={`w-24 h-1 mx-2 ${
                  step > s ? 'bg-violet-600' : 'bg-gray-200'
                }`} />
              )}
            </div>
          ))}
        </div>

        {/* Step 1: Category Selection */}
        {step === 1 && (
          <div className="space-y-4">
            <h3 className="font-medium text-gray-900">What type of issue are you experiencing?</h3>
            <div className="grid grid-cols-3 gap-3">
              {Object.entries(categoryConfig).map(([key, config]) => {
                const Icon = config.icon;
                return (
                  <button
                    key={key}
                    onClick={() => setFormData(prev => ({ ...prev, category: key, subcategory: '' }))}
                    className={`p-4 rounded-xl border-2 transition text-center ${
                      formData.category === key
                        ? 'border-violet-500 bg-violet-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className={`w-12 h-12 rounded-full ${config.color} flex items-center justify-center mx-auto mb-2`}>
                      <Icon size={24} />
                    </div>
                    <p className="font-medium text-gray-900 capitalize">{key.replace('_', ' ')}</p>
                  </button>
                );
              })}
            </div>

            {category && (
              <div className="mt-4">
                <h4 className="font-medium text-gray-900 mb-2">Specific issue:</h4>
                <div className="flex flex-wrap gap-2">
                  {category.subcategories.map(sub => (
                    <button
                      key={sub}
                      onClick={() => setFormData(prev => ({ ...prev, subcategory: sub }))}
                      className={`px-4 py-2 rounded-lg border transition ${
                        formData.subcategory === sub
                          ? 'border-violet-500 bg-violet-50 text-violet-700'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      {sub}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Step 2: Details */}
        {step === 2 && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Brief Title *
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                placeholder="e.g., Kitchen sink leaking"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Describe the Problem *
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                rows={4}
                placeholder="Please provide as much detail as possible about the issue..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Priority Level
              </label>
              <div className="grid grid-cols-2 gap-3">
                {Object.entries(priorityConfig).map(([key, config]) => (
                  <button
                    key={key}
                    onClick={() => setFormData(prev => ({ ...prev, priority: key as any }))}
                    className={`p-3 rounded-lg border-2 text-left transition ${
                      formData.priority === key
                        ? 'border-violet-500 bg-violet-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <Badge className={config.color}>{config.label}</Badge>
                    <p className="text-xs text-gray-500 mt-1">{config.description}</p>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Photos (Optional - up to 5)
              </label>
              <div className="flex flex-wrap gap-3">
                {photoPreview.map((src, i) => (
                  <div key={i} className="relative">
                    <img
                      src={src}
                      alt={`Upload ${i + 1}`}
                      className="w-20 h-20 object-cover rounded-lg"
                    />
                    <button
                      onClick={() => removePhoto(i)}
                      className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
                {photos.length < 5 && (
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="w-20 h-20 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center text-gray-400 hover:border-violet-500 hover:text-violet-500"
                  >
                    <Camera size={24} />
                    <span className="text-xs mt-1">Add</span>
                  </button>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </div>
          </div>
        )}

        {/* Step 3: Scheduling */}
        {step === 3 && (
          <div className="space-y-4">
            <div>
              <label className="flex items-center gap-3 p-4 border rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="checkbox"
                  checked={formData.permission_to_enter}
                  onChange={(e) => setFormData(prev => ({ ...prev, permission_to_enter: e.target.checked }))}
                  className="w-5 h-5 rounded text-violet-600 focus:ring-violet-500"
                />
                <div>
                  <p className="font-medium text-gray-900">Permission to Enter</p>
                  <p className="text-sm text-gray-500">
                    Allow maintenance staff to enter when I'm not home
                  </p>
                </div>
              </label>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Preferred Times (Select all that apply)
              </label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  'Weekday Morning (8am-12pm)',
                  'Weekday Afternoon (12pm-5pm)',
                  'Weekend Morning (8am-12pm)',
                  'Weekend Afternoon (12pm-5pm)',
                  'Any Time'
                ].map(time => (
                  <button
                    key={time}
                    onClick={() => togglePreferredTime(time)}
                    className={`p-3 rounded-lg border-2 text-sm text-left transition ${
                      formData.preferred_times.includes(time)
                        ? 'border-violet-500 bg-violet-50 text-violet-700'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    {time}
                  </button>
                ))}
              </div>
            </div>

            {/* Summary */}
            <div className="p-4 bg-gray-50 rounded-lg">
              <h4 className="font-medium text-gray-900 mb-3">Request Summary</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Category:</span>
                  <span className="font-medium text-gray-900 capitalize">{formData.category.replace('_', ' ')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Issue:</span>
                  <span className="font-medium text-gray-900">{formData.subcategory}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Title:</span>
                  <span className="font-medium text-gray-900">{formData.title}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Priority:</span>
                  <Badge className={priorityConfig[formData.priority].color}>
                    {priorityConfig[formData.priority].label}
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Photos:</span>
                  <span className="font-medium text-gray-900">{photos.length} attached</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex justify-between pt-4 border-t">
          <button
            onClick={() => step > 1 ? setStep(step - 1) : onClose()}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            {step === 1 ? 'Cancel' : 'Back'}
          </button>
          <button
            onClick={() => {
              if (step < 3) {
                setStep(step + 1);
              } else {
                handleSubmit();
              }
            }}
            disabled={
              (step === 1 && (!formData.category || !formData.subcategory)) ||
              (step === 2 && (!formData.title || !formData.description)) ||
              loading
            }
            className="px-6 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            {step === 3 ? 'Submit Request' : 'Continue'}
          </button>
        </div>
      </div>
    </Modal>
  );
};

// Request Detail Modal
interface RequestDetailModalProps {
  request: MaintenanceRequest;
  onClose: () => void;
  onCancel: () => void;
  onUpdated: () => void;
}

const RequestDetailModal: React.FC<RequestDetailModalProps> = ({
  request,
  onClose,
  onCancel,
  onUpdated
}) => {
  const { showToast } = useToast();
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState('');

  const category = categoryConfig[request.category];
  const CategoryIcon = category?.icon || Wrench;
  const status = statusConfig[request.status];
  const StatusIcon = status.icon;
  const priority = priorityConfig[request.priority];

  const handleSendMessage = async () => {
    if (!message.trim()) return;
    
    try {
      setSending(true);
      await maintenanceApi.sendMessage(request.id, message);
      setMessage('');
      showToast('Message sent', 'success');
      onUpdated();
    } catch (error) {
      showToast('Failed to send message', 'error');
    } finally {
      setSending(false);
    }
  };

  const handleSubmitFeedback = async () => {
    if (rating === 0) {
      showToast('Please select a rating', 'error');
      return;
    }
    
    try {
      await maintenanceApi.submitFeedback(request.id, rating, feedback);
      showToast('Thank you for your feedback!', 'success');
      setShowFeedback(false);
      onUpdated();
    } catch (error) {
      showToast('Failed to submit feedback', 'error');
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Request Details" size="lg">
      <div className="space-y-6 max-h-[70vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg">
          <div className={`p-3 rounded-xl ${category?.color || 'bg-gray-100 text-gray-600'}`}>
            <CategoryIcon size={24} />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900">{request.title}</h3>
            <p className="text-sm text-gray-500 mt-1">{request.description}</p>
            <div className="flex items-center gap-3 mt-3">
              <Badge className={status.color}>
                <StatusIcon size={14} className="mr-1" />
                {status.label}
              </Badge>
              <Badge className={priority.color}>{priority.label}</Badge>
            </div>
          </div>
        </div>

        {/* Scheduling Info */}
        {request.scheduled_date && (
          <div className="p-4 bg-cyan-50 rounded-lg">
            <div className="flex items-center gap-3">
              <Calendar className="text-cyan-600" size={20} />
              <div>
                <p className="font-medium text-cyan-800">Scheduled Visit</p>
                <p className="text-sm text-cyan-600">
                  {format(parseISO(request.scheduled_date), 'EEEE, MMMM d, yyyy')}
                  {request.scheduled_time && ` at ${request.scheduled_time}`}
                </p>
              </div>
            </div>
            {request.assigned_vendor && (
              <p className="text-sm text-cyan-600 mt-2">
                Assigned to: {request.assigned_vendor}
              </p>
            )}
          </div>
        )}

        {/* Photos */}
        {request.photos.length > 0 && (
          <div>
            <h4 className="font-medium text-gray-900 mb-2">Photos</h4>
            <div className="flex gap-3 overflow-x-auto pb-2">
              {request.photos.map(photo => (
                <img
                  key={photo.id}
                  src={photo.thumbnail_url}
                  alt=""
                  className="w-24 h-24 object-cover rounded-lg flex-shrink-0"
                />
              ))}
            </div>
          </div>
        )}

        {/* Timeline / Messages */}
        <div>
          <h4 className="font-medium text-gray-900 mb-3">Updates & Messages</h4>
          <div className="space-y-4 max-h-64 overflow-y-auto p-4 bg-gray-50 rounded-lg">
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                <Clock className="text-blue-600" size={16} />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">Request Submitted</p>
                <p className="text-xs text-gray-500">
                  {format(parseISO(request.created_at), 'MMM d, yyyy h:mm a')}
                </p>
              </div>
            </div>

            {request.messages.map(msg => (
              <div key={msg.id} className="flex gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                  msg.sender_type === 'tenant' ? 'bg-violet-100' :
                  msg.sender_type === 'staff' ? 'bg-blue-100' :
                  'bg-amber-100'
                }`}>
                  <User className={
                    msg.sender_type === 'tenant' ? 'text-violet-600' :
                    msg.sender_type === 'staff' ? 'text-blue-600' :
                    'text-amber-600'
                  } size={16} />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-gray-900">{msg.sender_name}</p>
                    <span className="text-xs text-gray-400">
                      {formatDistanceToNow(parseISO(msg.created_at), { addSuffix: true })}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">{msg.message}</p>
                </div>
              </div>
            ))}

            {request.status === 'completed' && request.completion_notes && (
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
                  <CheckCircle className="text-emerald-600" size={16} />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">Work Completed</p>
                  <p className="text-sm text-gray-600 mt-1">{request.completion_notes}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {format(parseISO(request.completed_at!), 'MMM d, yyyy h:mm a')}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Send Message */}
        {!['completed', 'cancelled'].includes(request.status) && (
          <div className="flex gap-2">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
            />
            <button
              onClick={handleSendMessage}
              disabled={!message.trim() || sending}
              className="px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700 disabled:opacity-50"
            >
              {sending ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
            </button>
          </div>
        )}

        {/* Feedback Section */}
        {request.status === 'completed' && !request.rating && (
          <div className="p-4 bg-emerald-50 rounded-lg">
            {!showFeedback ? (
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-emerald-800">How was the service?</p>
                  <p className="text-sm text-emerald-600">Your feedback helps us improve</p>
                </div>
                <button
                  onClick={() => setShowFeedback(true)}
                  className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
                >
                  Leave Feedback
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="font-medium text-gray-900">Rate your experience</p>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      key={star}
                      onClick={() => setRating(star)}
                      className={`p-2 ${rating >= star ? 'text-amber-500' : 'text-gray-300'}`}
                    >
                      <Star size={32} fill={rating >= star ? 'currentColor' : 'none'} />
                    </button>
                  ))}
                </div>
                <textarea
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="Additional comments (optional)"
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                />
                <div className="flex gap-2">
                  <button
                    onClick={() => setShowFeedback(false)}
                    className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSubmitFeedback}
                    className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
                  >
                    Submit Feedback
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-between pt-4 border-t">
          {request.status === 'submitted' && (
            <button
              onClick={onCancel}
              className="px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg"
            >
              Cancel Request
            </button>
          )}
          {request.status !== 'submitted' && <div />}
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
          >
            Close
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default MaintenanceRequestPortal;
