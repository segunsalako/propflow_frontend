// Inspection Checklist Component
// src/features/inspections/InspectionChecklist.tsx

import React, { useState, useEffect } from 'react';
import {
  ClipboardCheck,
  Camera,
  Plus,
  Check,
  X,
  AlertTriangle,
  ChevronRight,
  ChevronDown,
  Save,
  Loader2,
  Upload,
  Trash2,
  Edit,
  Copy,
  FileText,
  Building,
  Home,
  Calendar,
  User
} from 'lucide-react';
import { format } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface InspectionTemplate {
  id: string;
  name: string;
  description: string;
  type: 'move_in' | 'move_out' | 'routine' | 'annual';
  sections: InspectionSection[];
  is_default: boolean;
  created_at: string;
}

interface InspectionSection {
  id: string;
  name: string;
  order: number;
  items: InspectionItem[];
}

interface InspectionItem {
  id: string;
  name: string;
  description?: string;
  condition_options: string[];
  requires_photo: boolean;
  order: number;
}

interface Inspection {
  id: string;
  template_id: string;
  template_name: string;
  property_id: string;
  property_name: string;
  unit_id: string;
  unit_number: string;
  type: 'move_in' | 'move_out' | 'routine' | 'annual';
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  scheduled_date: string;
  completed_date?: string;
  inspector_name: string;
  tenant_name?: string;
  tenant_present: boolean;
  overall_condition: 'excellent' | 'good' | 'fair' | 'poor';
  results: InspectionResult[];
  notes?: string;
  signature_tenant?: string;
  signature_inspector?: string;
}

interface InspectionResult {
  section_id: string;
  section_name: string;
  items: InspectionItemResult[];
}

interface InspectionItemResult {
  item_id: string;
  item_name: string;
  condition: string;
  notes?: string;
  photos: string[];
  has_issue: boolean;
}

const inspectionApi = {
  getTemplates: async (): Promise<InspectionTemplate[]> => {
    const response = await apiClient.get('/inspection-templates');
    return response.data;
  },
  createTemplate: async (template: Partial<InspectionTemplate>): Promise<InspectionTemplate> => {
    const response = await apiClient.post('/inspection-templates', template);
    return response.data;
  },
  getInspections: async (status?: string): Promise<Inspection[]> => {
    const response = await apiClient.get('/inspections', { params: { status } });
    return response.data;
  },
  getInspection: async (id: string): Promise<Inspection> => {
    const response = await apiClient.get(`/inspections/${id}`);
    return response.data;
  },
  updateInspection: async (id: string, data: Partial<Inspection>): Promise<Inspection> => {
    const response = await apiClient.patch(`/inspections/${id}`, data);
    return response.data;
  },
  uploadPhoto: async (inspectionId: string, itemId: string, photo: File): Promise<string> => {
    const formData = new FormData();
    formData.append('photo', photo);
    const response = await apiClient.post(`/inspections/${inspectionId}/items/${itemId}/photos`, formData);
    return response.data.url;
  },
  generateReport: async (id: string): Promise<{ url: string }> => {
    const response = await apiClient.post(`/inspections/${id}/report`);
    return response.data;
  }
};

const typeConfig = {
  move_in: { label: 'Move-In', color: 'bg-emerald-100 text-emerald-700' },
  move_out: { label: 'Move-Out', color: 'bg-amber-100 text-amber-700' },
  routine: { label: 'Routine', color: 'bg-blue-100 text-blue-700' },
  annual: { label: 'Annual', color: 'bg-violet-100 text-violet-700' }
};

const statusConfig = {
  scheduled: { label: 'Scheduled', color: 'bg-gray-100 text-gray-700' },
  in_progress: { label: 'In Progress', color: 'bg-blue-100 text-blue-700' },
  completed: { label: 'Completed', color: 'bg-emerald-100 text-emerald-700' },
  cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-700' }
};

const conditionColors: Record<string, string> = {
  excellent: 'bg-emerald-100 text-emerald-700 border-emerald-300',
  good: 'bg-blue-100 text-blue-700 border-blue-300',
  fair: 'bg-amber-100 text-amber-700 border-amber-300',
  poor: 'bg-red-100 text-red-700 border-red-300',
  'n/a': 'bg-gray-100 text-gray-500 border-gray-300'
};

export const InspectionChecklist: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [inspections, setInspections] = useState<Inspection[]>([]);
  const [templates, setTemplates] = useState<InspectionTemplate[]>([]);
  const [selectedInspection, setSelectedInspection] = useState<Inspection | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [activeTab, setActiveTab] = useState<'inspections' | 'templates'>('inspections');

  useEffect(() => {
    loadData();
  }, [statusFilter]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [inspectionsData, templatesData] = await Promise.all([
        inspectionApi.getInspections(statusFilter === 'all' ? undefined : statusFilter),
        inspectionApi.getTemplates()
      ]);
      setInspections(inspectionsData);
      setTemplates(templatesData);
    } catch (error) {
      showToast('Failed to load data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateReport = async (inspection: Inspection) => {
    try {
      const { url } = await inspectionApi.generateReport(inspection.id);
      window.open(url, '_blank');
      showToast('Report generated', 'success');
    } catch (error) {
      showToast('Failed to generate report', 'error');
    }
  };

  const stats = {
    scheduled: inspections.filter(i => i.status === 'scheduled').length,
    inProgress: inspections.filter(i => i.status === 'in_progress').length,
    completed: inspections.filter(i => i.status === 'completed').length,
    issues: inspections.filter(i => i.status === 'completed')
      .reduce((sum, i) => sum + i.results.reduce((s, r) => 
        s + r.items.filter(item => item.has_issue).length, 0), 0)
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
          <h1 className="text-2xl font-bold text-gray-900">Property Inspections</h1>
          <p className="text-gray-500 mt-1">Manage inspections and checklists</p>
        </div>
        <button className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2">
          <Plus size={18} />
          New Inspection
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-2xl font-bold text-gray-900">{stats.scheduled}</p>
          <p className="text-sm text-gray-500">Scheduled</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-2xl font-bold text-blue-600">{stats.inProgress}</p>
          <p className="text-sm text-gray-500">In Progress</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-2xl font-bold text-emerald-600">{stats.completed}</p>
          <p className="text-sm text-gray-500">Completed (MTD)</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-2xl font-bold text-amber-600">{stats.issues}</p>
          <p className="text-sm text-gray-500">Issues Found</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b">
        <button
          onClick={() => setActiveTab('inspections')}
          className={`px-4 py-2 font-medium border-b-2 -mb-px transition ${
            activeTab === 'inspections'
              ? 'border-violet-600 text-violet-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <ClipboardCheck size={16} className="inline mr-1" />
          Inspections
        </button>
        <button
          onClick={() => setActiveTab('templates')}
          className={`px-4 py-2 font-medium border-b-2 -mb-px transition ${
            activeTab === 'templates'
              ? 'border-violet-600 text-violet-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <FileText size={16} className="inline mr-1" />
          Templates
        </button>
      </div>

      {activeTab === 'inspections' && (
        <>
          {/* Filters */}
          <div className="flex items-center gap-2">
            {['all', 'scheduled', 'in_progress', 'completed'].map(status => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                  statusFilter === status
                    ? 'bg-violet-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {status === 'all' ? 'All' : statusConfig[status as keyof typeof statusConfig]?.label}
              </button>
            ))}
          </div>

          {/* Inspections List */}
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            {inspections.length === 0 ? (
              <div className="text-center py-12">
                <ClipboardCheck className="mx-auto text-gray-300 mb-4" size={48} />
                <h3 className="font-semibold text-gray-900">No Inspections</h3>
                <p className="text-gray-500 mt-1">No inspections match your filter</p>
              </div>
            ) : (
              <div className="divide-y">
                {inspections.map(inspection => (
                  <div
                    key={inspection.id}
                    className="p-6 hover:bg-gray-50 cursor-pointer"
                    onClick={() => setSelectedInspection(inspection)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4">
                        <div className="p-3 bg-gray-100 rounded-xl">
                          <ClipboardCheck className="text-gray-600" size={24} />
                        </div>
                        <div>
                          <div className="flex items-center gap-3">
                            <h3 className="font-semibold text-gray-900">{inspection.template_name}</h3>
                            <Badge className={typeConfig[inspection.type].color}>
                              {typeConfig[inspection.type].label}
                            </Badge>
                            <Badge className={statusConfig[inspection.status].color}>
                              {statusConfig[inspection.status].label}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                            <span className="flex items-center gap-1">
                              <Building size={14} />
                              {inspection.property_name}
                            </span>
                            <span className="flex items-center gap-1">
                              <Home size={14} />
                              Unit {inspection.unit_number}
                            </span>
                            <span className="flex items-center gap-1">
                              <Calendar size={14} />
                              {format(new Date(inspection.scheduled_date), 'MMM d, yyyy')}
                            </span>
                            <span className="flex items-center gap-1">
                              <User size={14} />
                              {inspection.inspector_name}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {inspection.status === 'completed' && (
                          <Badge className={conditionColors[inspection.overall_condition]}>
                            {inspection.overall_condition}
                          </Badge>
                        )}
                        <ChevronRight className="text-gray-400" size={20} />
                      </div>
                    </div>

                    {/* Progress */}
                    {inspection.status === 'in_progress' && (
                      <div className="mt-4 ml-16">
                        <div className="flex items-center justify-between text-sm mb-1">
                          <span className="text-gray-500">Progress</span>
                          <span className="font-medium">
                            {inspection.results.reduce((sum, r) => 
                              sum + r.items.filter(i => i.condition).length, 0)}/
                            {inspection.results.reduce((sum, r) => sum + r.items.length, 0)} items
                          </span>
                        </div>
                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-violet-600 rounded-full"
                            style={{
                              width: `${(inspection.results.reduce((sum, r) => 
                                sum + r.items.filter(i => i.condition).length, 0) /
                                inspection.results.reduce((sum, r) => sum + r.items.length, 0)) * 100}%`
                            }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {activeTab === 'templates' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-gray-500">Manage inspection checklists and templates</p>
            <button className="px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 flex items-center gap-2">
              <Plus size={18} />
              Create Template
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {templates.map(template => (
              <div key={template.id} className="bg-white rounded-xl shadow-sm p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-gray-900">{template.name}</h3>
                      {template.is_default && (
                        <Badge className="bg-violet-100 text-violet-700">Default</Badge>
                      )}
                    </div>
                    <p className="text-sm text-gray-500 mt-1">{template.description}</p>
                    <Badge className={`mt-2 ${typeConfig[template.type].color}`}>
                      {typeConfig[template.type].label}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-1">
                    <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg">
                      <Edit size={16} />
                    </button>
                    <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg">
                      <Copy size={16} />
                    </button>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t">
                  <p className="text-sm text-gray-500">
                    {template.sections.length} sections •{' '}
                    {template.sections.reduce((sum, s) => sum + s.items.length, 0)} items
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {template.sections.slice(0, 4).map(section => (
                      <span
                        key={section.id}
                        className="px-2 py-1 bg-gray-100 rounded text-xs text-gray-600"
                      >
                        {section.name}
                      </span>
                    ))}
                    {template.sections.length > 4 && (
                      <span className="text-xs text-gray-400">
                        +{template.sections.length - 4} more
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Inspection Detail Modal */}
      {selectedInspection && (
        <InspectionDetailModal
          inspection={selectedInspection}
          onClose={() => setSelectedInspection(null)}
          onUpdate={loadData}
          onGenerateReport={() => handleGenerateReport(selectedInspection)}
        />
      )}
    </div>
  );
};

// Inspection Detail Modal
interface InspectionDetailModalProps {
  inspection: Inspection;
  onClose: () => void;
  onUpdate: () => void;
  onGenerateReport: () => void;
}

const InspectionDetailModal: React.FC<InspectionDetailModalProps> = ({
  inspection,
  onClose,
  onUpdate,
  onGenerateReport
}) => {
  const { showToast } = useToast();
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());
  const [results, setResults] = useState(inspection.results);
  const [saving, setSaving] = useState(false);

  const toggleSection = (sectionId: string) => {
    setExpandedSections(prev => {
      const next = new Set(prev);
      if (next.has(sectionId)) {
        next.delete(sectionId);
      } else {
        next.add(sectionId);
      }
      return next;
    });
  };

  const updateItemCondition = (sectionId: string, itemId: string, condition: string) => {
    setResults(prev => prev.map(section => {
      if (section.section_id === sectionId) {
        return {
          ...section,
          items: section.items.map(item => {
            if (item.item_id === itemId) {
              return { ...item, condition, has_issue: condition === 'poor' || condition === 'fair' };
            }
            return item;
          })
        };
      }
      return section;
    }));
  };

  const updateItemNotes = (sectionId: string, itemId: string, notes: string) => {
    setResults(prev => prev.map(section => {
      if (section.section_id === sectionId) {
        return {
          ...section,
          items: section.items.map(item => {
            if (item.item_id === itemId) {
              return { ...item, notes };
            }
            return item;
          })
        };
      }
      return section;
    }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      await inspectionApi.updateInspection(inspection.id, { results });
      showToast('Inspection saved', 'success');
      onUpdate();
    } catch (error) {
      showToast('Failed to save inspection', 'error');
    } finally {
      setSaving(false);
    }
  };

  const conditionOptions = ['excellent', 'good', 'fair', 'poor', 'n/a'];

  return (
    <Modal isOpen={true} onClose={onClose} title="Inspection Details" size="xl">
      <div className="space-y-6 max-h-[70vh] overflow-y-auto">
        {/* Header Info */}
        <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
          <div>
            <p className="text-sm text-gray-500">Property</p>
            <p className="font-medium">{inspection.property_name} - Unit {inspection.unit_number}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Inspector</p>
            <p className="font-medium">{inspection.inspector_name}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Date</p>
            <p className="font-medium">{format(new Date(inspection.scheduled_date), 'MMMM d, yyyy')}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Type</p>
            <Badge className={typeConfig[inspection.type].color}>
              {typeConfig[inspection.type].label}
            </Badge>
          </div>
        </div>

        {/* Checklist Sections */}
        <div className="space-y-4">
          {results.map(section => {
            const isExpanded = expandedSections.has(section.section_id);
            const completedItems = section.items.filter(i => i.condition).length;
            const hasIssues = section.items.some(i => i.has_issue);

            return (
              <div key={section.section_id} className="border rounded-lg overflow-hidden">
                {/* Section Header */}
                <button
                  onClick={() => toggleSection(section.section_id)}
                  className="w-full px-4 py-3 bg-gray-50 flex items-center justify-between hover:bg-gray-100"
                >
                  <div className="flex items-center gap-3">
                    {isExpanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                    <span className="font-medium text-gray-900">{section.section_name}</span>
                    {hasIssues && (
                      <AlertTriangle className="text-amber-500" size={16} />
                    )}
                  </div>
                  <span className="text-sm text-gray-500">
                    {completedItems}/{section.items.length} completed
                  </span>
                </button>

                {/* Section Items */}
                {isExpanded && (
                  <div className="divide-y">
                    {section.items.map(item => (
                      <div key={item.item_id} className="p-4">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <p className="font-medium text-gray-900">{item.item_name}</p>
                            
                            {/* Condition Options */}
                            <div className="flex items-center gap-2 mt-2">
                              {conditionOptions.map(condition => (
                                <button
                                  key={condition}
                                  onClick={() => updateItemCondition(section.section_id, item.item_id, condition)}
                                  className={`
                                    px-3 py-1 rounded-lg text-sm font-medium border transition
                                    ${item.condition === condition
                                      ? conditionColors[condition]
                                      : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'}
                                  `}
                                >
                                  {condition}
                                </button>
                              ))}
                            </div>

                            {/* Notes */}
                            <textarea
                              value={item.notes || ''}
                              onChange={(e) => updateItemNotes(section.section_id, item.item_id, e.target.value)}
                              placeholder="Add notes..."
                              rows={2}
                              className="w-full mt-2 px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-violet-500"
                            />
                          </div>

                          {/* Photos */}
                          <div className="flex flex-col items-center gap-2">
                            <button className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50">
                              <Camera className="text-gray-400" size={20} />
                            </button>
                            {item.photos.length > 0 && (
                              <span className="text-xs text-gray-500">{item.photos.length} photos</span>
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

        {/* Actions */}
        <div className="flex items-center justify-between pt-4 border-t sticky bottom-0 bg-white">
          <button
            onClick={onGenerateReport}
            className="px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 flex items-center gap-2"
          >
            <FileText size={18} />
            Generate Report
          </button>
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50 flex items-center gap-2"
            >
              {saving && <Loader2 size={16} className="animate-spin" />}
              <Save size={16} />
              Save Progress
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default InspectionChecklist;
