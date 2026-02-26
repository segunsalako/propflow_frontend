// Property Inspection Checklist Component
// src/features/inspections/PropertyInspectionChecklist.tsx

import React, { useState, useEffect, useRef } from 'react';
import {
  ClipboardCheck,
  Plus,
  Search,
  Camera,
  Image,
  X,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Clock,
  Save,
  Send,
  Download,
  ChevronRight,
  ChevronDown,
  Loader2,
  Building,
  Home,
  Calendar,
  User,
  Edit,
  Trash2,
  Eye,
  FileText,
  Printer,
  Upload,
  MessageSquare,
  Check,
  Minus,
  AlertCircle
} from 'lucide-react';
import { format, parseISO, formatDistanceToNow } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface Inspection {
  id: string;
  property_id: string;
  property_name: string;
  unit_id?: string;
  unit_number?: string;
  type: 'move_in' | 'move_out' | 'routine' | 'annual' | 'pre_listing' | 'safety';
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  scheduled_date: string;
  scheduled_time?: string;
  inspector_id: string;
  inspector_name: string;
  tenant_id?: string;
  tenant_name?: string;
  tenant_present: boolean;
  template_id: string;
  sections: InspectionSection[];
  overall_condition?: 'excellent' | 'good' | 'fair' | 'poor';
  overall_notes?: string;
  signature_tenant?: string;
  signature_inspector?: string;
  created_at: string;
  completed_at?: string;
  photos: InspectionPhoto[];
}

interface InspectionSection {
  id: string;
  name: string;
  order: number;
  items: InspectionItem[];
  expanded?: boolean;
}

interface InspectionItem {
  id: string;
  name: string;
  description?: string;
  condition?: 'good' | 'fair' | 'poor' | 'na';
  notes?: string;
  photos?: string[];
  is_required: boolean;
}

interface InspectionPhoto {
  id: string;
  url: string;
  thumbnail_url: string;
  section_id?: string;
  item_id?: string;
  caption?: string;
  uploaded_at: string;
}

interface InspectionTemplate {
  id: string;
  name: string;
  type: string;
  sections: {
    name: string;
    items: { name: string; description?: string; is_required: boolean }[];
  }[];
}

const inspectionApi = {
  getInspections: async (status?: string): Promise<Inspection[]> => {
    const response = await apiClient.get('/inspections', { params: { status } });
    return response.data;
  },
  getInspection: async (id: string): Promise<Inspection> => {
    const response = await apiClient.get(`/inspections/${id}`);
    return response.data;
  },
  createInspection: async (data: Partial<Inspection>): Promise<Inspection> => {
    const response = await apiClient.post('/inspections', data);
    return response.data;
  },
  updateInspection: async (id: string, data: Partial<Inspection>): Promise<Inspection> => {
    const response = await apiClient.patch(`/inspections/${id}`, data);
    return response.data;
  },
  updateItem: async (inspectionId: string, itemId: string, data: Partial<InspectionItem>): Promise<void> => {
    await apiClient.patch(`/inspections/${inspectionId}/items/${itemId}`, data);
  },
  uploadPhoto: async (inspectionId: string, file: File, itemId?: string): Promise<InspectionPhoto> => {
    const formData = new FormData();
    formData.append('photo', file);
    if (itemId) formData.append('item_id', itemId);
    const response = await apiClient.post(`/inspections/${inspectionId}/photos`, formData);
    return response.data;
  },
  completeInspection: async (id: string, data: { overall_condition: string; overall_notes?: string }): Promise<void> => {
    await apiClient.post(`/inspections/${id}/complete`, data);
  },
  exportReport: async (id: string): Promise<Blob> => {
    const response = await apiClient.get(`/inspections/${id}/export`, {
      responseType: 'blob'
    });
    return response.data;
  },
  getTemplates: async (): Promise<InspectionTemplate[]> => {
    const response = await apiClient.get('/inspections/templates');
    return response.data;
  }
};

const typeConfig = {
  move_in: { label: 'Move-In', color: 'bg-emerald-100 text-emerald-700' },
  move_out: { label: 'Move-Out', color: 'bg-amber-100 text-amber-700' },
  routine: { label: 'Routine', color: 'bg-blue-100 text-blue-700' },
  annual: { label: 'Annual', color: 'bg-violet-100 text-violet-700' },
  pre_listing: { label: 'Pre-Listing', color: 'bg-pink-100 text-pink-700' },
  safety: { label: 'Safety', color: 'bg-red-100 text-red-700' }
};

const statusConfig = {
  scheduled: { label: 'Scheduled', color: 'bg-blue-100 text-blue-700', icon: Calendar },
  in_progress: { label: 'In Progress', color: 'bg-amber-100 text-amber-700', icon: Clock },
  completed: { label: 'Completed', color: 'bg-emerald-100 text-emerald-700', icon: CheckCircle },
  cancelled: { label: 'Cancelled', color: 'bg-gray-100 text-gray-500', icon: XCircle }
};

const conditionConfig = {
  good: { label: 'Good', color: 'bg-emerald-500 text-white', icon: CheckCircle },
  fair: { label: 'Fair', color: 'bg-amber-500 text-white', icon: AlertTriangle },
  poor: { label: 'Poor', color: 'bg-red-500 text-white', icon: XCircle },
  na: { label: 'N/A', color: 'bg-gray-400 text-white', icon: Minus }
};

export const PropertyInspectionChecklist: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [inspections, setInspections] = useState<Inspection[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedInspection, setSelectedInspection] = useState<Inspection | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showConductModal, setShowConductModal] = useState(false);

  useEffect(() => {
    loadInspections();
  }, [statusFilter]);

  const loadInspections = async () => {
    try {
      setLoading(true);
      const data = await inspectionApi.getInspections(
        statusFilter !== 'all' ? statusFilter : undefined
      );
      setInspections(data);
    } catch (error) {
      showToast('Failed to load inspections', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleStartInspection = (inspection: Inspection) => {
    setSelectedInspection(inspection);
    setShowConductModal(true);
  };

  const handleExport = async (inspection: Inspection) => {
    try {
      const blob = await inspectionApi.exportReport(inspection.id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `inspection-${inspection.property_name}-${format(parseISO(inspection.scheduled_date), 'yyyy-MM-dd')}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Report exported', 'success');
    } catch (error) {
      showToast('Failed to export report', 'error');
    }
  };

  const filteredInspections = inspections.filter(inspection => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        inspection.property_name.toLowerCase().includes(query) ||
        inspection.unit_number?.toLowerCase().includes(query) ||
        inspection.tenant_name?.toLowerCase().includes(query)
      );
    }
    return true;
  });

  const stats = {
    scheduled: inspections.filter(i => i.status === 'scheduled').length,
    in_progress: inspections.filter(i => i.status === 'in_progress').length,
    completed: inspections.filter(i => i.status === 'completed').length,
    total: inspections.length
  };

  if (loading && inspections.length === 0) {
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
          <h1 className="text-2xl font-bold text-gray-900">Property Inspections</h1>
          <p className="text-gray-500 mt-1">Schedule and conduct property inspections</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
        >
          <Plus size={18} />
          Schedule Inspection
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Scheduled</p>
              <p className="text-2xl font-bold text-blue-600">{stats.scheduled}</p>
            </div>
            <Calendar className="text-blue-400" size={24} />
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">In Progress</p>
              <p className="text-2xl font-bold text-amber-600">{stats.in_progress}</p>
            </div>
            <Clock className="text-amber-400" size={24} />
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Completed</p>
              <p className="text-2xl font-bold text-emerald-600">{stats.completed}</p>
            </div>
            <CheckCircle className="text-emerald-400" size={24} />
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
            </div>
            <ClipboardCheck className="text-gray-400" size={24} />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-4">
        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search properties, units..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>

          <div className="flex items-center gap-2">
            {['all', 'scheduled', 'in_progress', 'completed'].map(status => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-4 py-2 text-sm rounded-lg transition ${
                  statusFilter === status
                    ? 'bg-violet-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {status === 'all' ? 'All' : statusConfig[status as keyof typeof statusConfig]?.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Inspections List */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Property / Unit</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Type</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Scheduled</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Inspector</th>
              <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Status</th>
              <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Condition</th>
              <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filteredInspections.map(inspection => {
              const type = typeConfig[inspection.type];
              const status = statusConfig[inspection.status];
              const StatusIcon = status.icon;

              return (
                <tr key={inspection.id} className="hover:bg-gray-50">
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-violet-100 rounded-lg">
                        <Building className="text-violet-600" size={20} />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{inspection.property_name}</p>
                        <p className="text-sm text-gray-500">
                          {inspection.unit_number ? `Unit ${inspection.unit_number}` : 'Full Property'}
                          {inspection.tenant_name && ` • ${inspection.tenant_name}`}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <Badge className={type.color}>{type.label}</Badge>
                  </td>
                  <td className="px-4 py-4">
                    <p className="text-gray-900">{format(parseISO(inspection.scheduled_date), 'MMM d, yyyy')}</p>
                    {inspection.scheduled_time && (
                      <p className="text-sm text-gray-500">{inspection.scheduled_time}</p>
                    )}
                  </td>
                  <td className="px-4 py-4">
                    <p className="text-gray-600">{inspection.inspector_name}</p>
                  </td>
                  <td className="px-4 py-4 text-center">
                    <Badge className={status.color}>
                      <StatusIcon size={14} className="mr-1" />
                      {status.label}
                    </Badge>
                  </td>
                  <td className="px-4 py-4 text-center">
                    {inspection.overall_condition ? (
                      <Badge className={
                        inspection.overall_condition === 'excellent' ? 'bg-emerald-100 text-emerald-700' :
                        inspection.overall_condition === 'good' ? 'bg-green-100 text-green-700' :
                        inspection.overall_condition === 'fair' ? 'bg-amber-100 text-amber-700' :
                        'bg-red-100 text-red-700'
                      }>
                        {inspection.overall_condition.charAt(0).toUpperCase() + inspection.overall_condition.slice(1)}
                      </Badge>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center justify-end gap-1">
                      {inspection.status === 'scheduled' && (
                        <button
                          onClick={() => handleStartInspection(inspection)}
                          className="px-3 py-1.5 text-sm bg-violet-600 text-white rounded-lg hover:bg-violet-700"
                        >
                          Start
                        </button>
                      )}
                      {inspection.status === 'in_progress' && (
                        <button
                          onClick={() => handleStartInspection(inspection)}
                          className="px-3 py-1.5 text-sm bg-amber-600 text-white rounded-lg hover:bg-amber-700"
                        >
                          Continue
                        </button>
                      )}
                      {inspection.status === 'completed' && (
                        <>
                          <button
                            onClick={() => setSelectedInspection(inspection)}
                            className="p-2 text-gray-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg"
                          >
                            <Eye size={16} />
                          </button>
                          <button
                            onClick={() => handleExport(inspection)}
                            className="p-2 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg"
                          >
                            <Download size={16} />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {filteredInspections.length === 0 && (
          <div className="text-center py-12">
            <ClipboardCheck className="mx-auto text-gray-300 mb-4" size={48} />
            <h3 className="font-semibold text-gray-900">No Inspections Found</h3>
            <p className="text-gray-500 mt-1">Schedule your first property inspection</p>
          </div>
        )}
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <ScheduleInspectionModal
          onClose={() => setShowCreateModal(false)}
          onCreated={() => {
            setShowCreateModal(false);
            loadInspections();
          }}
        />
      )}

      {/* Conduct Inspection Modal */}
      {showConductModal && selectedInspection && (
        <ConductInspectionModal
          inspection={selectedInspection}
          onClose={() => {
            setShowConductModal(false);
            setSelectedInspection(null);
          }}
          onCompleted={() => {
            setShowConductModal(false);
            setSelectedInspection(null);
            loadInspections();
          }}
        />
      )}

      {/* View Inspection Modal */}
      {selectedInspection && !showConductModal && selectedInspection.status === 'completed' && (
        <ViewInspectionModal
          inspection={selectedInspection}
          onClose={() => setSelectedInspection(null)}
          onExport={() => handleExport(selectedInspection)}
        />
      )}
    </div>
  );
};

// Schedule Inspection Modal
interface ScheduleInspectionModalProps {
  onClose: () => void;
  onCreated: () => void;
}

const ScheduleInspectionModal: React.FC<ScheduleInspectionModalProps> = ({ onClose, onCreated }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    property_id: '',
    unit_id: '',
    type: 'routine' as const,
    scheduled_date: '',
    scheduled_time: '',
    inspector_id: '',
    tenant_id: '',
    template_id: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      await inspectionApi.createInspection(formData);
      showToast('Inspection scheduled', 'success');
      onCreated();
    } catch (error) {
      showToast('Failed to schedule inspection', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Schedule Inspection" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Property *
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
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Unit (Optional)
          </label>
          <select
            value={formData.unit_id}
            onChange={(e) => setFormData(prev => ({ ...prev, unit_id: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            <option value="">Full property inspection</option>
            <option value="101">Unit 101</option>
            <option value="102">Unit 102</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Inspection Type *
          </label>
          <div className="grid grid-cols-3 gap-2">
            {Object.entries(typeConfig).map(([key, config]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, type: key as any }))}
                className={`p-3 rounded-lg border-2 text-sm transition ${
                  formData.type === key
                    ? 'border-violet-500 bg-violet-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <Badge className={config.color}>{config.label}</Badge>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Date *
            </label>
            <input
              type="date"
              value={formData.scheduled_date}
              onChange={(e) => setFormData(prev => ({ ...prev, scheduled_date: e.target.value }))}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Time
            </label>
            <input
              type="time"
              value={formData.scheduled_time}
              onChange={(e) => setFormData(prev => ({ ...prev, scheduled_time: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Inspector *
          </label>
          <select
            value={formData.inspector_id}
            onChange={(e) => setFormData(prev => ({ ...prev, inspector_id: e.target.value }))}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            <option value="">Select inspector...</option>
            <option value="1">John Smith</option>
            <option value="2">Sarah Johnson</option>
          </select>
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
            Schedule
          </button>
        </div>
      </form>
    </Modal>
  );
};

// Conduct Inspection Modal
interface ConductInspectionModalProps {
  inspection: Inspection;
  onClose: () => void;
  onCompleted: () => void;
}

const ConductInspectionModal: React.FC<ConductInspectionModalProps> = ({
  inspection,
  onClose,
  onCompleted
}) => {
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [sections, setSections] = useState<InspectionSection[]>(
    inspection.sections.map(s => ({ ...s, expanded: true }))
  );
  const [activeItemId, setActiveItemId] = useState<string | null>(null);
  const [overallCondition, setOverallCondition] = useState<string>(inspection.overall_condition || '');
  const [overallNotes, setOverallNotes] = useState(inspection.overall_notes || '');
  const [tenantPresent, setTenantPresent] = useState(inspection.tenant_present);

  const updateItemCondition = (sectionId: string, itemId: string, condition: string) => {
    setSections(prev => prev.map(section => {
      if (section.id === sectionId) {
        return {
          ...section,
          items: section.items.map(item =>
            item.id === itemId ? { ...item, condition: condition as any } : item
          )
        };
      }
      return section;
    }));
  };

  const updateItemNotes = (sectionId: string, itemId: string, notes: string) => {
    setSections(prev => prev.map(section => {
      if (section.id === sectionId) {
        return {
          ...section,
          items: section.items.map(item =>
            item.id === itemId ? { ...item, notes } : item
          )
        };
      }
      return section;
    }));
  };

  const toggleSection = (sectionId: string) => {
    setSections(prev => prev.map(section =>
      section.id === sectionId ? { ...section, expanded: !section.expanded } : section
    ));
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeItemId) return;

    try {
      const photo = await inspectionApi.uploadPhoto(inspection.id, file, activeItemId);
      setSections(prev => prev.map(section => ({
        ...section,
        items: section.items.map(item =>
          item.id === activeItemId
            ? { ...item, photos: [...(item.photos || []), photo.url] }
            : item
        )
      })));
      showToast('Photo uploaded', 'success');
    } catch (error) {
      showToast('Failed to upload photo', 'error');
    }
  };

  const handleComplete = async () => {
    if (!overallCondition) {
      showToast('Please select overall condition', 'error');
      return;
    }

    // Check required items
    const incompleteItems = sections.flatMap(s => s.items)
      .filter(item => item.is_required && !item.condition);
    
    if (incompleteItems.length > 0) {
      showToast(`${incompleteItems.length} required items need to be completed`, 'error');
      return;
    }

    try {
      setLoading(true);
      
      // Save all items first
      for (const section of sections) {
        for (const item of section.items) {
          if (item.condition) {
            await inspectionApi.updateItem(inspection.id, item.id, {
              condition: item.condition,
              notes: item.notes
            });
          }
        }
      }

      // Complete the inspection
      await inspectionApi.completeInspection(inspection.id, {
        overall_condition: overallCondition,
        overall_notes: overallNotes
      });

      showToast('Inspection completed', 'success');
      onCompleted();
    } catch (error) {
      showToast('Failed to complete inspection', 'error');
    } finally {
      setLoading(false);
    }
  };

  const getProgress = () => {
    const allItems = sections.flatMap(s => s.items);
    const completed = allItems.filter(i => i.condition).length;
    return Math.round((completed / allItems.length) * 100);
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Conduct Inspection" size="xl">
      <div className="space-y-6 max-h-[80vh] overflow-y-auto">
        {/* Header Info */}
        <div className="p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-gray-900">{inspection.property_name}</h3>
              <p className="text-sm text-gray-500">
                {inspection.unit_number ? `Unit ${inspection.unit_number}` : 'Full Property'}
                {' • '}
                <Badge className={typeConfig[inspection.type].color}>
                  {typeConfig[inspection.type].label}
                </Badge>
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">Progress</p>
              <p className="text-xl font-bold text-violet-600">{getProgress()}%</p>
            </div>
          </div>
          <div className="mt-3 h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-violet-500 rounded-full transition-all"
              style={{ width: `${getProgress()}%` }}
            />
          </div>
        </div>

        {/* Tenant Present */}
        <label className="flex items-center gap-3 p-4 border rounded-lg cursor-pointer hover:bg-gray-50">
          <input
            type="checkbox"
            checked={tenantPresent}
            onChange={(e) => setTenantPresent(e.target.checked)}
            className="w-5 h-5 rounded text-violet-600 focus:ring-violet-500"
          />
          <div>
            <p className="font-medium text-gray-900">Tenant Present</p>
            <p className="text-sm text-gray-500">
              {inspection.tenant_name || 'No tenant assigned'}
            </p>
          </div>
        </label>

        {/* Checklist Sections */}
        <div className="space-y-4">
          {sections.map(section => (
            <div key={section.id} className="border rounded-lg overflow-hidden">
              <button
                onClick={() => toggleSection(section.id)}
                className="w-full p-4 flex items-center justify-between bg-gray-50 hover:bg-gray-100"
              >
                <div className="flex items-center gap-3">
                  <h4 className="font-medium text-gray-900">{section.name}</h4>
                  <span className="text-sm text-gray-500">
                    {section.items.filter(i => i.condition).length}/{section.items.length} completed
                  </span>
                </div>
                {section.expanded ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
              </button>

              {section.expanded && (
                <div className="divide-y">
                  {section.items.map(item => (
                    <div key={item.id} className="p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <p className="font-medium text-gray-900">{item.name}</p>
                            {item.is_required && (
                              <span className="text-xs text-red-500">Required</span>
                            )}
                          </div>
                          {item.description && (
                            <p className="text-sm text-gray-500 mt-1">{item.description}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-1">
                          {Object.entries(conditionConfig).map(([key, config]) => {
                            const Icon = config.icon;
                            return (
                              <button
                                key={key}
                                onClick={() => updateItemCondition(section.id, item.id, key)}
                                className={`p-2 rounded-lg transition ${
                                  item.condition === key
                                    ? config.color
                                    : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                                }`}
                                title={config.label}
                              >
                                <Icon size={18} />
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="mt-3 flex items-center gap-2">
                        <input
                          type="text"
                          value={item.notes || ''}
                          onChange={(e) => updateItemNotes(section.id, item.id, e.target.value)}
                          placeholder="Add notes..."
                          className="flex-1 px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                        />
                        <button
                          onClick={() => {
                            setActiveItemId(item.id);
                            fileInputRef.current?.click();
                          }}
                          className="p-2 text-gray-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg"
                        >
                          <Camera size={18} />
                        </button>
                      </div>

                      {item.photos && item.photos.length > 0 && (
                        <div className="mt-2 flex gap-2">
                          {item.photos.map((photo, i) => (
                            <img
                              key={i}
                              src={photo}
                              alt=""
                              className="w-16 h-16 object-cover rounded-lg"
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handlePhotoUpload}
          className="hidden"
        />

        {/* Overall Assessment */}
        <div className="p-4 border rounded-lg">
          <h4 className="font-medium text-gray-900 mb-3">Overall Assessment</h4>
          <div className="grid grid-cols-4 gap-3 mb-4">
            {['excellent', 'good', 'fair', 'poor'].map(condition => (
              <button
                key={condition}
                onClick={() => setOverallCondition(condition)}
                className={`p-3 rounded-lg border-2 text-center capitalize transition ${
                  overallCondition === condition
                    ? 'border-violet-500 bg-violet-50 text-violet-700'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                {condition}
              </button>
            ))}
          </div>
          <textarea
            value={overallNotes}
            onChange={(e) => setOverallNotes(e.target.value)}
            placeholder="Overall notes and observations..."
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        {/* Actions */}
        <div className="flex justify-between pt-4 border-t">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            Save & Exit
          </button>
          <button
            onClick={handleComplete}
            disabled={loading}
            className="px-6 py-2 bg-emerald-600 text-white font-medium rounded-lg hover:bg-emerald-700 disabled:opacity-50 flex items-center gap-2"
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            <CheckCircle size={18} />
            Complete Inspection
          </button>
        </div>
      </div>
    </Modal>
  );
};

// View Inspection Modal
interface ViewInspectionModalProps {
  inspection: Inspection;
  onClose: () => void;
  onExport: () => void;
}

const ViewInspectionModal: React.FC<ViewInspectionModalProps> = ({
  inspection,
  onClose,
  onExport
}) => {
  return (
    <Modal isOpen={true} onClose={onClose} title="Inspection Report" size="lg">
      <div className="space-y-6 max-h-[70vh] overflow-y-auto">
        {/* Header */}
        <div className="p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-gray-900">{inspection.property_name}</h3>
              <p className="text-sm text-gray-500">
                {inspection.unit_number ? `Unit ${inspection.unit_number}` : 'Full Property'}
              </p>
            </div>
            <Badge className={
              inspection.overall_condition === 'excellent' ? 'bg-emerald-100 text-emerald-700' :
              inspection.overall_condition === 'good' ? 'bg-green-100 text-green-700' :
              inspection.overall_condition === 'fair' ? 'bg-amber-100 text-amber-700' :
              'bg-red-100 text-red-700'
            }>
              Overall: {inspection.overall_condition?.charAt(0).toUpperCase()}
              {inspection.overall_condition?.slice(1)}
            </Badge>
          </div>
          <div className="grid grid-cols-3 gap-4 mt-4 text-sm">
            <div>
              <p className="text-gray-500">Type</p>
              <p className="font-medium text-gray-900">{typeConfig[inspection.type].label}</p>
            </div>
            <div>
              <p className="text-gray-500">Inspector</p>
              <p className="font-medium text-gray-900">{inspection.inspector_name}</p>
            </div>
            <div>
              <p className="text-gray-500">Completed</p>
              <p className="font-medium text-gray-900">
                {inspection.completed_at
                  ? format(parseISO(inspection.completed_at), 'MMM d, yyyy')
                  : '-'}
              </p>
            </div>
          </div>
        </div>

        {/* Sections Summary */}
        {inspection.sections.map(section => {
          const goods = section.items.filter(i => i.condition === 'good').length;
          const fairs = section.items.filter(i => i.condition === 'fair').length;
          const poors = section.items.filter(i => i.condition === 'poor').length;

          return (
            <div key={section.id} className="border rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium text-gray-900">{section.name}</h4>
                <div className="flex items-center gap-2 text-sm">
                  <span className="px-2 py-1 bg-emerald-100 text-emerald-700 rounded">{goods} Good</span>
                  <span className="px-2 py-1 bg-amber-100 text-amber-700 rounded">{fairs} Fair</span>
                  <span className="px-2 py-1 bg-red-100 text-red-700 rounded">{poors} Poor</span>
                </div>
              </div>
              <div className="space-y-2">
                {section.items.filter(i => i.condition === 'fair' || i.condition === 'poor' || i.notes).map(item => (
                  <div key={item.id} className="text-sm flex items-start gap-3">
                    <Badge className={conditionConfig[item.condition || 'na'].color}>
                      {conditionConfig[item.condition || 'na'].label}
                    </Badge>
                    <div>
                      <p className="font-medium text-gray-900">{item.name}</p>
                      {item.notes && <p className="text-gray-500">{item.notes}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}

        {/* Overall Notes */}
        {inspection.overall_notes && (
          <div className="p-4 bg-gray-50 rounded-lg">
            <h4 className="font-medium text-gray-900 mb-2">Overall Notes</h4>
            <p className="text-gray-600">{inspection.overall_notes}</p>
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t">
          <button
            onClick={onExport}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2"
          >
            <Download size={18} />
            Export PDF
          </button>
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

export default PropertyInspectionChecklist;
