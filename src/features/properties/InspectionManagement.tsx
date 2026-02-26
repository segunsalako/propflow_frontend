// Inspection Management Component
// src/features/properties/InspectionManagement.tsx

import React, { useState, useEffect } from 'react';
import {
  ClipboardCheck,
  Calendar,
  Building,
  Camera,
  Plus,
  Search,
  Filter,
  CheckCircle,
  Clock,
  AlertTriangle,
  FileText,
  Download,
  Edit,
  Trash2,
  ChevronRight,
  Loader2,
  User,
  Home,
  Star,
  MessageSquare
} from 'lucide-react';
import { format, parseISO, isPast, isFuture, addDays } from 'date-fns';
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
  type: 'move_in' | 'move_out' | 'routine' | 'annual' | 'pre_listing';
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  scheduled_date: string;
  completed_date?: string;
  inspector_id: string;
  inspector_name: string;
  tenant_name?: string;
  overall_rating?: number;
  items: InspectionItem[];
  photos: InspectionPhoto[];
  notes?: string;
  created_at: string;
}

interface InspectionItem {
  id: string;
  area: string;
  item: string;
  condition: 'excellent' | 'good' | 'fair' | 'poor' | 'na';
  notes?: string;
  photos?: string[];
}

interface InspectionPhoto {
  id: string;
  url: string;
  caption?: string;
  area?: string;
  created_at: string;
}

interface InspectionTemplate {
  id: string;
  name: string;
  type: string;
  items: { area: string; items: string[] }[];
}

const inspectionApi = {
  getInspections: async (filter?: string): Promise<Inspection[]> => {
    const response = await apiClient.get('/inspections', { params: { status: filter } });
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
  deleteInspection: async (id: string): Promise<void> => {
    await apiClient.delete(`/inspections/${id}`);
  },
  completeInspection: async (id: string, data: { items: InspectionItem[]; notes?: string }): Promise<void> => {
    await apiClient.post(`/inspections/${id}/complete`, data);
  },
  getTemplates: async (): Promise<InspectionTemplate[]> => {
    const response = await apiClient.get('/inspection-templates');
    return response.data;
  },
  exportReport: async (id: string): Promise<Blob> => {
    const response = await apiClient.get(`/inspections/${id}/report`, { responseType: 'blob' });
    return response.data;
  }
};

const typeConfig = {
  move_in: { label: 'Move-In', color: 'bg-emerald-100 text-emerald-700' },
  move_out: { label: 'Move-Out', color: 'bg-amber-100 text-amber-700' },
  routine: { label: 'Routine', color: 'bg-blue-100 text-blue-700' },
  annual: { label: 'Annual', color: 'bg-violet-100 text-violet-700' },
  pre_listing: { label: 'Pre-Listing', color: 'bg-cyan-100 text-cyan-700' }
};

const statusConfig = {
  scheduled: { label: 'Scheduled', color: 'bg-blue-100 text-blue-700', icon: Calendar },
  in_progress: { label: 'In Progress', color: 'bg-amber-100 text-amber-700', icon: Clock },
  completed: { label: 'Completed', color: 'bg-emerald-100 text-emerald-700', icon: CheckCircle },
  cancelled: { label: 'Cancelled', color: 'bg-gray-100 text-gray-500', icon: AlertTriangle }
};

const conditionConfig = {
  excellent: { label: 'Excellent', color: 'bg-emerald-100 text-emerald-700', score: 5 },
  good: { label: 'Good', color: 'bg-blue-100 text-blue-700', score: 4 },
  fair: { label: 'Fair', color: 'bg-amber-100 text-amber-700', score: 3 },
  poor: { label: 'Poor', color: 'bg-red-100 text-red-700', score: 2 },
  na: { label: 'N/A', color: 'bg-gray-100 text-gray-500', score: 0 }
};

export const InspectionManagement: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [inspections, setInspections] = useState<Inspection[]>([]);
  const [filter, setFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedInspection, setSelectedInspection] = useState<Inspection | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showConductModal, setShowConductModal] = useState(false);

  useEffect(() => {
    loadInspections();
  }, [filter]);

  const loadInspections = async () => {
    try {
      setLoading(true);
      const data = await inspectionApi.getInspections(filter === 'all' ? undefined : filter);
      setInspections(data);
    } catch (error) {
      showToast('Failed to load inspections', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleExportReport = async (inspection: Inspection) => {
    try {
      const blob = await inspectionApi.exportReport(inspection.id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `inspection-${inspection.id}-${format(new Date(), 'yyyy-MM-dd')}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Report downloaded', 'success');
    } catch (error) {
      showToast('Failed to export report', 'error');
    }
  };

  const handleDelete = async (inspection: Inspection) => {
    if (!confirm('Are you sure you want to delete this inspection?')) return;
    
    try {
      await inspectionApi.deleteInspection(inspection.id);
      showToast('Inspection deleted', 'success');
      loadInspections();
    } catch (error) {
      showToast('Failed to delete inspection', 'error');
    }
  };

  const filteredInspections = inspections.filter(i => {
    if (typeFilter !== 'all' && i.type !== typeFilter) return false;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        i.property_name.toLowerCase().includes(query) ||
        i.unit_number?.toLowerCase().includes(query) ||
        i.tenant_name?.toLowerCase().includes(query) ||
        i.inspector_name.toLowerCase().includes(query)
      );
    }
    return true;
  });

  const upcomingCount = inspections.filter(i => 
    i.status === 'scheduled' && isFuture(parseISO(i.scheduled_date))
  ).length;

  const overdueCount = inspections.filter(i =>
    i.status === 'scheduled' && isPast(parseISO(i.scheduled_date))
  ).length;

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
          <h1 className="text-2xl font-bold text-gray-900">Inspections</h1>
          <p className="text-gray-500 mt-1">Schedule and manage property inspections</p>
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
          <p className="text-2xl font-bold text-gray-900">{inspections.length}</p>
          <p className="text-sm text-gray-500">Total Inspections</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-2xl font-bold text-blue-600">{upcomingCount}</p>
          <p className="text-sm text-gray-500">Upcoming</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-2xl font-bold text-red-600">{overdueCount}</p>
          <p className="text-sm text-gray-500">Overdue</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-2xl font-bold text-emerald-600">
            {inspections.filter(i => i.status === 'completed').length}
          </p>
          <p className="text-sm text-gray-500">Completed (MTD)</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-4">
        <div className="flex items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search inspections..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">Status:</span>
            {['all', 'scheduled', 'in_progress', 'completed'].map(status => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-3 py-1.5 text-sm rounded-lg transition ${
                  filter === status
                    ? 'bg-violet-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {status === 'all' ? 'All' : statusConfig[status as keyof typeof statusConfig]?.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">Type:</span>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-3 py-1.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              <option value="all">All Types</option>
              {Object.entries(typeConfig).map(([key, config]) => (
                <option key={key} value={key}>{config.label}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Inspections List */}
      <div className="space-y-4">
        {filteredInspections.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center">
            <ClipboardCheck className="mx-auto text-gray-300 mb-4" size={48} />
            <h3 className="font-semibold text-gray-900">No Inspections</h3>
            <p className="text-gray-500 mt-1">No inspections match your filter criteria</p>
          </div>
        ) : (
          filteredInspections.map(inspection => {
            const typeConf = typeConfig[inspection.type];
            const statusConf = statusConfig[inspection.status];
            const StatusIcon = statusConf.icon;
            const isOverdue = inspection.status === 'scheduled' && isPast(parseISO(inspection.scheduled_date));

            return (
              <div
                key={inspection.id}
                className="bg-white rounded-xl shadow-sm overflow-hidden"
              >
                <div className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className="p-3 bg-violet-100 rounded-xl">
                        <ClipboardCheck className="text-violet-600" size={24} />
                      </div>
                      <div>
                        <div className="flex items-center gap-3">
                          <h3 className="font-semibold text-gray-900">
                            {inspection.property_name}
                            {inspection.unit_number && ` - Unit ${inspection.unit_number}`}
                          </h3>
                          <Badge className={typeConf.color}>{typeConf.label}</Badge>
                          <Badge className={`${statusConf.color} ${isOverdue ? 'animate-pulse' : ''}`}>
                            <StatusIcon size={14} className="mr-1" />
                            {isOverdue ? 'Overdue' : statusConf.label}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                          <span className="flex items-center gap-1">
                            <Calendar size={14} />
                            {format(parseISO(inspection.scheduled_date), 'MMM d, yyyy h:mm a')}
                          </span>
                          <span className="flex items-center gap-1">
                            <User size={14} />
                            {inspection.inspector_name}
                          </span>
                          {inspection.tenant_name && (
                            <span className="flex items-center gap-1">
                              <Home size={14} />
                              {inspection.tenant_name}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {inspection.status === 'scheduled' && (
                        <button
                          onClick={() => {
                            setSelectedInspection(inspection);
                            setShowConductModal(true);
                          }}
                          className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700"
                        >
                          Start Inspection
                        </button>
                      )}
                      {inspection.status === 'completed' && (
                        <>
                          <button
                            onClick={() => setSelectedInspection(inspection)}
                            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                          >
                            View Report
                          </button>
                          <button
                            onClick={() => handleExportReport(inspection)}
                            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
                          >
                            <Download size={18} />
                          </button>
                        </>
                      )}
                      <button
                        onClick={() => handleDelete(inspection)}
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>

                  {/* Completed Inspection Summary */}
                  {inspection.status === 'completed' && inspection.overall_rating && (
                    <div className="mt-4 pt-4 border-t">
                      <div className="flex items-center gap-6">
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-gray-500">Overall Rating:</span>
                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map(star => (
                              <Star
                                key={star}
                                size={16}
                                className={star <= inspection.overall_rating! ? 'text-amber-400 fill-amber-400' : 'text-gray-300'}
                              />
                            ))}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Camera size={16} className="text-gray-400" />
                          <span className="text-sm text-gray-600">{inspection.photos.length} photos</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <FileText size={16} className="text-gray-400" />
                          <span className="text-sm text-gray-600">{inspection.items.length} items inspected</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <CreateInspectionModal
          onClose={() => setShowCreateModal(false)}
          onCreated={() => {
            setShowCreateModal(false);
            loadInspections();
          }}
        />
      )}

      {/* Conduct Modal */}
      {showConductModal && selectedInspection && (
        <ConductInspectionModal
          inspection={selectedInspection}
          onClose={() => {
            setShowConductModal(false);
            setSelectedInspection(null);
          }}
          onComplete={() => {
            setShowConductModal(false);
            setSelectedInspection(null);
            loadInspections();
          }}
        />
      )}

      {/* View Report Modal */}
      {selectedInspection && !showConductModal && (
        <InspectionReportModal
          inspection={selectedInspection}
          onClose={() => setSelectedInspection(null)}
          onExport={() => handleExportReport(selectedInspection)}
        />
      )}
    </div>
  );
};

// Create Inspection Modal
interface CreateInspectionModalProps {
  onClose: () => void;
  onCreated: () => void;
}

const CreateInspectionModal: React.FC<CreateInspectionModalProps> = ({ onClose, onCreated }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    property_id: '',
    unit_id: '',
    type: 'routine',
    scheduled_date: '',
    scheduled_time: '09:00',
    inspector_id: '',
    notes: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      await inspectionApi.createInspection({
        ...formData,
        scheduled_date: `${formData.scheduled_date}T${formData.scheduled_time}:00`
      });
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
            Inspection Type
          </label>
          <select
            value={formData.type}
            onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            {Object.entries(typeConfig).map(([key, config]) => (
              <option key={key} value={key}>{config.label}</option>
            ))}
          </select>
        </div>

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
            <option value="">All units / Common areas</option>
            <option value="101">Unit 101</option>
            <option value="102">Unit 102</option>
            <option value="103">Unit 103</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Date
            </label>
            <input
              type="date"
              value={formData.scheduled_date}
              onChange={(e) => setFormData(prev => ({ ...prev, scheduled_date: e.target.value }))}
              required
              min={format(new Date(), 'yyyy-MM-dd')}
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
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Inspector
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
            <option value="3">Mike Davis</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Notes (optional)
          </label>
          <textarea
            value={formData.notes}
            onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
            rows={3}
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
  onComplete: () => void;
}

const ConductInspectionModal: React.FC<ConductInspectionModalProps> = ({
  inspection,
  onClose,
  onComplete
}) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [currentArea, setCurrentArea] = useState(0);
  const [items, setItems] = useState<InspectionItem[]>([]);
  const [notes, setNotes] = useState('');

  const areas = [
    { name: 'Kitchen', items: ['Countertops', 'Cabinets', 'Appliances', 'Sink/Faucet', 'Flooring'] },
    { name: 'Living Room', items: ['Walls/Paint', 'Flooring', 'Windows', 'Lighting', 'Outlets'] },
    { name: 'Bathroom', items: ['Toilet', 'Sink/Vanity', 'Tub/Shower', 'Flooring', 'Ventilation'] },
    { name: 'Bedroom', items: ['Walls/Paint', 'Flooring', 'Closet', 'Windows', 'Lighting'] },
    { name: 'Exterior', items: ['Front Door', 'Locks/Security', 'Patio/Balcony', 'HVAC Unit', 'Smoke Detectors'] }
  ];

  const updateItemCondition = (area: string, item: string, condition: InspectionItem['condition']) => {
    setItems(prev => {
      const existing = prev.find(i => i.area === area && i.item === item);
      if (existing) {
        return prev.map(i => i.area === area && i.item === item ? { ...i, condition } : i);
      }
      return [...prev, { id: `${area}-${item}`, area, item, condition }];
    });
  };

  const getItemCondition = (area: string, item: string): InspectionItem['condition'] | undefined => {
    return items.find(i => i.area === area && i.item === item)?.condition;
  };

  const handleComplete = async () => {
    try {
      setLoading(true);
      await inspectionApi.completeInspection(inspection.id, { items, notes });
      showToast('Inspection completed', 'success');
      onComplete();
    } catch (error) {
      showToast('Failed to complete inspection', 'error');
    } finally {
      setLoading(false);
    }
  };

  const progress = (items.length / areas.reduce((sum, a) => sum + a.items.length, 0)) * 100;

  return (
    <Modal isOpen={true} onClose={onClose} title="Conduct Inspection" size="xl">
      <div className="space-y-6">
        {/* Progress */}
        <div>
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="text-gray-500">Progress</span>
            <span className="font-medium">{items.length}/{areas.reduce((sum, a) => sum + a.items.length, 0)} items</span>
          </div>
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
            <div 
              className="h-full bg-violet-600 rounded-full transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Area Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {areas.map((area, index) => {
            const areaItems = items.filter(i => i.area === area.name);
            const isComplete = areaItems.length === area.items.length;

            return (
              <button
                key={area.name}
                onClick={() => setCurrentArea(index)}
                className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition flex items-center gap-2 ${
                  currentArea === index
                    ? 'bg-violet-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {area.name}
                {isComplete && <CheckCircle size={14} className="text-emerald-300" />}
              </button>
            );
          })}
        </div>

        {/* Current Area Items */}
        <div className="space-y-3">
          {areas[currentArea].items.map(item => {
            const condition = getItemCondition(areas[currentArea].name, item);

            return (
              <div key={item} className="p-4 border rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-gray-900">{item}</span>
                  <div className="flex items-center gap-2">
                    {Object.entries(conditionConfig).map(([key, config]) => (
                      <button
                        key={key}
                        onClick={() => updateItemCondition(areas[currentArea].name, item, key as InspectionItem['condition'])}
                        className={`px-3 py-1 text-sm rounded-lg transition ${
                          condition === key
                            ? config.color
                            : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                        }`}
                      >
                        {config.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => setCurrentArea(prev => Math.max(0, prev - 1))}
            disabled={currentArea === 0}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
          >
            Previous
          </button>
          {currentArea < areas.length - 1 ? (
            <button
              onClick={() => setCurrentArea(prev => prev + 1)}
              className="px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700"
            >
              Next
            </button>
          ) : (
            <button
              onClick={handleComplete}
              disabled={loading || progress < 100}
              className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50 flex items-center gap-2"
            >
              {loading && <Loader2 size={16} className="animate-spin" />}
              Complete Inspection
            </button>
          )}
        </div>
      </div>
    </Modal>
  );
};

// Inspection Report Modal
interface InspectionReportModalProps {
  inspection: Inspection;
  onClose: () => void;
  onExport: () => void;
}

const InspectionReportModal: React.FC<InspectionReportModalProps> = ({
  inspection,
  onClose,
  onExport
}) => {
  const groupedItems = inspection.items.reduce((groups, item) => {
    if (!groups[item.area]) groups[item.area] = [];
    groups[item.area].push(item);
    return groups;
  }, {} as Record<string, InspectionItem[]>);

  return (
    <Modal isOpen={true} onClose={onClose} title="Inspection Report" size="xl">
      <div className="space-y-6">
        {/* Header */}
        <div className="p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-gray-900">
                {inspection.property_name}
                {inspection.unit_number && ` - Unit ${inspection.unit_number}`}
              </h3>
              <p className="text-sm text-gray-500 mt-1">
                {typeConfig[inspection.type].label} Inspection •{' '}
                {format(parseISO(inspection.completed_date || inspection.scheduled_date), 'MMMM d, yyyy')}
              </p>
            </div>
            <div className="text-right">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map(star => (
                  <Star
                    key={star}
                    size={20}
                    className={star <= (inspection.overall_rating || 0) ? 'text-amber-400 fill-amber-400' : 'text-gray-300'}
                  />
                ))}
              </div>
              <p className="text-sm text-gray-500 mt-1">Overall Rating</p>
            </div>
          </div>
        </div>

        {/* Items by Area */}
        <div className="space-y-4">
          {Object.entries(groupedItems).map(([area, items]) => (
            <div key={area} className="border rounded-lg overflow-hidden">
              <div className="px-4 py-3 bg-gray-50 font-medium text-gray-900">{area}</div>
              <div className="divide-y">
                {items.map(item => (
                  <div key={item.id} className="px-4 py-3 flex items-center justify-between">
                    <span className="text-gray-700">{item.item}</span>
                    <Badge className={conditionConfig[item.condition].color}>
                      {conditionConfig[item.condition].label}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Photos */}
        {inspection.photos.length > 0 && (
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Photos</h4>
            <div className="grid grid-cols-4 gap-3">
              {inspection.photos.map(photo => (
                <img
                  key={photo.id}
                  src={photo.url}
                  alt={photo.caption}
                  className="w-full h-24 object-cover rounded-lg"
                />
              ))}
            </div>
          </div>
        )}

        {/* Notes */}
        {inspection.notes && (
          <div>
            <h4 className="font-medium text-gray-900 mb-2">Notes</h4>
            <p className="text-gray-600">{inspection.notes}</p>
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
          <button
            onClick={onExport}
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
          >
            <Download size={16} />
            Export PDF
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default InspectionManagement;
