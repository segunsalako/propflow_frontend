// Lease Templates Management Component
// src/features/leases/LeaseTemplates.tsx

import React, { useState, useEffect } from 'react';
import {
  FileText,
  Plus,
  Edit,
  Trash2,
  Copy,
  Eye,
  Download,
  Search,
  Filter,
  Loader2,
  Check,
  Clock,
  Building,
  Tag,
  Calendar
} from 'lucide-react';
import { format } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface LeaseTemplate {
  id: string;
  name: string;
  description: string;
  type: 'residential' | 'commercial' | 'month_to_month' | 'sublease';
  state: string;
  content: string;
  variables: TemplateVariable[];
  clauses: LeaseClause[];
  is_default: boolean;
  is_active: boolean;
  version: number;
  created_at: string;
  updated_at: string;
  usage_count: number;
}

interface TemplateVariable {
  key: string;
  label: string;
  type: 'text' | 'number' | 'date' | 'currency' | 'select';
  required: boolean;
  default_value?: string;
  options?: string[];
}

interface LeaseClause {
  id: string;
  name: string;
  content: string;
  is_required: boolean;
  is_included: boolean;
  category: string;
}

const leaseTemplatesApi = {
  getTemplates: async (): Promise<LeaseTemplate[]> => {
    const response = await apiClient.get('/lease-templates');
    return response.data;
  },
  getTemplate: async (id: string): Promise<LeaseTemplate> => {
    const response = await apiClient.get(`/lease-templates/${id}`);
    return response.data;
  },
  createTemplate: async (template: Partial<LeaseTemplate>): Promise<LeaseTemplate> => {
    const response = await apiClient.post('/lease-templates', template);
    return response.data;
  },
  updateTemplate: async (id: string, template: Partial<LeaseTemplate>): Promise<LeaseTemplate> => {
    const response = await apiClient.patch(`/lease-templates/${id}`, template);
    return response.data;
  },
  deleteTemplate: async (id: string): Promise<void> => {
    await apiClient.delete(`/lease-templates/${id}`);
  },
  duplicateTemplate: async (id: string): Promise<LeaseTemplate> => {
    const response = await apiClient.post(`/lease-templates/${id}/duplicate`);
    return response.data;
  },
  previewTemplate: async (id: string, data: Record<string, any>): Promise<string> => {
    const response = await apiClient.post(`/lease-templates/${id}/preview`, data);
    return response.data.content;
  },
  downloadTemplate: async (id: string): Promise<Blob> => {
    const response = await apiClient.get(`/lease-templates/${id}/download`, {
      responseType: 'blob'
    });
    return response.data;
  }
};

const typeConfig = {
  residential: { label: 'Residential', color: 'bg-violet-100 text-violet-700' },
  commercial: { label: 'Commercial', color: 'bg-blue-100 text-blue-700' },
  month_to_month: { label: 'Month-to-Month', color: 'bg-amber-100 text-amber-700' },
  sublease: { label: 'Sublease', color: 'bg-emerald-100 text-emerald-700' }
};

const defaultClauses: LeaseClause[] = [
  { id: 'rent', name: 'Rent Payment Terms', content: '', is_required: true, is_included: true, category: 'Payment' },
  { id: 'deposit', name: 'Security Deposit', content: '', is_required: true, is_included: true, category: 'Payment' },
  { id: 'utilities', name: 'Utilities', content: '', is_required: false, is_included: true, category: 'Services' },
  { id: 'maintenance', name: 'Maintenance Responsibilities', content: '', is_required: true, is_included: true, category: 'Maintenance' },
  { id: 'pets', name: 'Pet Policy', content: '', is_required: false, is_included: true, category: 'Rules' },
  { id: 'parking', name: 'Parking', content: '', is_required: false, is_included: true, category: 'Amenities' },
  { id: 'termination', name: 'Early Termination', content: '', is_required: true, is_included: true, category: 'Terms' },
  { id: 'renewal', name: 'Renewal Terms', content: '', is_required: false, is_included: true, category: 'Terms' }
];

export const LeaseTemplates: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [templates, setTemplates] = useState<LeaseTemplate[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [selectedTemplate, setSelectedTemplate] = useState<LeaseTemplate | null>(null);
  const [showEditor, setShowEditor] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<LeaseTemplate | null>(null);

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    try {
      setLoading(true);
      const data = await leaseTemplatesApi.getTemplates();
      setTemplates(data);
    } catch (error) {
      showToast('Failed to load templates', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (template: LeaseTemplate) => {
    if (!confirm(`Delete template "${template.name}"?`)) return;

    try {
      await leaseTemplatesApi.deleteTemplate(template.id);
      setTemplates(prev => prev.filter(t => t.id !== template.id));
      showToast('Template deleted', 'success');
    } catch (error) {
      showToast('Failed to delete template', 'error');
    }
  };

  const handleDuplicate = async (template: LeaseTemplate) => {
    try {
      const newTemplate = await leaseTemplatesApi.duplicateTemplate(template.id);
      setTemplates(prev => [...prev, newTemplate]);
      showToast('Template duplicated', 'success');
    } catch (error) {
      showToast('Failed to duplicate template', 'error');
    }
  };

  const handleDownload = async (template: LeaseTemplate) => {
    try {
      const blob = await leaseTemplatesApi.downloadTemplate(template.id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${template.name.toLowerCase().replace(/\s+/g, '-')}.docx`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      showToast('Failed to download template', 'error');
    }
  };

  const filteredTemplates = templates.filter(t => {
    if (typeFilter !== 'all' && t.type !== typeFilter) return false;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        t.name.toLowerCase().includes(query) ||
        t.description.toLowerCase().includes(query)
      );
    }
    return true;
  });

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
          <h1 className="text-2xl font-bold text-gray-900">Lease Templates</h1>
          <p className="text-gray-500 mt-1">Manage and customize lease agreement templates</p>
        </div>
        <button
          onClick={() => {
            setEditingTemplate(null);
            setShowEditor(true);
          }}
          className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
        >
          <Plus size={18} />
          Create Template
        </button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4 bg-white rounded-xl shadow-sm p-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Search templates..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>
        <div className="flex items-center gap-2">
          {['all', 'residential', 'commercial', 'month_to_month', 'sublease'].map(type => (
            <button
              key={type}
              onClick={() => setTypeFilter(type)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                typeFilter === type
                  ? 'bg-violet-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {type === 'all' ? 'All' : typeConfig[type as keyof typeof typeConfig]?.label}
            </button>
          ))}
        </div>
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-3 gap-4">
        {filteredTemplates.map(template => (
          <div
            key={template.id}
            className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition"
          >
            <div className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-violet-100 rounded-lg">
                    <FileText className="text-violet-600" size={20} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-gray-900">{template.name}</h3>
                      {template.is_default && (
                        <Badge className="bg-emerald-100 text-emerald-700" size="sm">Default</Badge>
                      )}
                    </div>
                    <p className="text-sm text-gray-500 mt-1">{template.description}</p>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-4 text-sm">
                <Badge className={typeConfig[template.type].color}>
                  {typeConfig[template.type].label}
                </Badge>
                <span className="flex items-center gap-1 text-gray-500">
                  <Building size={14} />
                  {template.state}
                </span>
                <span className="flex items-center gap-1 text-gray-500">
                  <Tag size={14} />
                  v{template.version}
                </span>
              </div>

              <div className="mt-4 pt-4 border-t">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">
                    {template.clauses.filter(c => c.is_included).length} clauses
                  </span>
                  <span className="text-gray-500">
                    Used {template.usage_count} times
                  </span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="px-6 py-3 bg-gray-50 border-t flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSelectedTemplate(template)}
                  className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
                  title="Preview"
                >
                  <Eye size={18} />
                </button>
                <button
                  onClick={() => {
                    setEditingTemplate(template);
                    setShowEditor(true);
                  }}
                  className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
                  title="Edit"
                >
                  <Edit size={18} />
                </button>
                <button
                  onClick={() => handleDuplicate(template)}
                  className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
                  title="Duplicate"
                >
                  <Copy size={18} />
                </button>
                <button
                  onClick={() => handleDownload(template)}
                  className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
                  title="Download"
                >
                  <Download size={18} />
                </button>
                {!template.is_default && (
                  <button
                    onClick={() => handleDelete(template)}
                    className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                    title="Delete"
                  >
                    <Trash2 size={18} />
                  </button>
                )}
              </div>
              <span className="text-xs text-gray-400">
                Updated {format(new Date(template.updated_at), 'MMM d, yyyy')}
              </span>
            </div>
          </div>
        ))}
      </div>

      {filteredTemplates.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center">
          <FileText className="mx-auto text-gray-300 mb-4" size={48} />
          <h3 className="font-semibold text-gray-900">No Templates Found</h3>
          <p className="text-gray-500 mt-1">No templates match your search criteria</p>
        </div>
      )}

      {/* Template Editor Modal */}
      {showEditor && (
        <TemplateEditorModal
          template={editingTemplate}
          onClose={() => {
            setShowEditor(false);
            setEditingTemplate(null);
          }}
          onSave={() => {
            setShowEditor(false);
            setEditingTemplate(null);
            loadTemplates();
          }}
        />
      )}

      {/* Preview Modal */}
      {selectedTemplate && (
        <TemplatePreviewModal
          template={selectedTemplate}
          onClose={() => setSelectedTemplate(null)}
        />
      )}
    </div>
  );
};

// Template Editor Modal
interface TemplateEditorModalProps {
  template: LeaseTemplate | null;
  onClose: () => void;
  onSave: () => void;
}

const TemplateEditorModal: React.FC<TemplateEditorModalProps> = ({
  template,
  onClose,
  onSave
}) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'details' | 'clauses' | 'variables'>('details');
  const [formData, setFormData] = useState({
    name: template?.name || '',
    description: template?.description || '',
    type: template?.type || 'residential',
    state: template?.state || 'CA',
    is_default: template?.is_default || false
  });
  const [clauses, setClauses] = useState<LeaseClause[]>(
    template?.clauses || defaultClauses
  );
  const [variables, setVariables] = useState<TemplateVariable[]>(
    template?.variables || []
  );

  const handleSubmit = async () => {
    try {
      setLoading(true);
      const payload = {
        ...formData,
        clauses,
        variables
      };

      if (template) {
        await leaseTemplatesApi.updateTemplate(template.id, payload);
        showToast('Template updated', 'success');
      } else {
        await leaseTemplatesApi.createTemplate(payload);
        showToast('Template created', 'success');
      }
      onSave();
    } catch (error) {
      showToast('Failed to save template', 'error');
    } finally {
      setLoading(false);
    }
  };

  const toggleClause = (id: string) => {
    setClauses(prev => prev.map(c =>
      c.id === id ? { ...c, is_included: !c.is_included } : c
    ));
  };

  const states = ['CA', 'TX', 'FL', 'NY', 'IL', 'PA', 'OH', 'GA', 'NC', 'MI'];

  return (
    <Modal 
      isOpen={true} 
      onClose={onClose} 
      title={template ? 'Edit Template' : 'Create Template'} 
      size="xl"
    >
      <div className="space-y-6">
        {/* Tabs */}
        <div className="flex items-center gap-2 border-b">
          {['details', 'clauses', 'variables'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`px-4 py-2 font-medium border-b-2 -mb-px transition capitalize ${
                activeTab === tab
                  ? 'border-violet-600 text-violet-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Details Tab */}
        {activeTab === 'details' && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Template Name
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Lease Type
                </label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value as any }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                >
                  {Object.entries(typeConfig).map(([key, config]) => (
                    <option key={key} value={key}>{config.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  State
                </label>
                <select
                  value={formData.state}
                  onChange={(e) => setFormData(prev => ({ ...prev, state: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                >
                  {states.map(state => (
                    <option key={state} value={state}>{state}</option>
                  ))}
                </select>
              </div>
            </div>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.is_default}
                onChange={(e) => setFormData(prev => ({ ...prev, is_default: e.target.checked }))}
                className="rounded border-gray-300 text-violet-600 focus:ring-violet-500"
              />
              <span className="text-sm text-gray-700">Set as default template for this type</span>
            </label>
          </div>
        )}

        {/* Clauses Tab */}
        {activeTab === 'clauses' && (
          <div className="space-y-4">
            <p className="text-sm text-gray-500">
              Select which clauses to include in this lease template
            </p>
            <div className="space-y-2">
              {clauses.map(clause => (
                <div
                  key={clause.id}
                  className={`p-4 border rounded-lg cursor-pointer transition ${
                    clause.is_included
                      ? 'border-violet-500 bg-violet-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => !clause.is_required && toggleClause(clause.id)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                        clause.is_included
                          ? 'bg-violet-600 border-violet-600'
                          : 'border-gray-300'
                      }`}>
                        {clause.is_included && <Check size={14} className="text-white" />}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{clause.name}</p>
                        <p className="text-sm text-gray-500">{clause.category}</p>
                      </div>
                    </div>
                    {clause.is_required && (
                      <Badge className="bg-red-100 text-red-700" size="sm">Required</Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Variables Tab */}
        {activeTab === 'variables' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">
                Define variables that will be filled in when generating leases
              </p>
              <button
                onClick={() => setVariables(prev => [...prev, {
                  key: `custom_${Date.now()}`,
                  label: 'New Variable',
                  type: 'text',
                  required: false
                }])}
                className="text-sm text-violet-600 hover:text-violet-700"
              >
                + Add Variable
              </button>
            </div>

            <div className="space-y-3">
              {variables.map((variable, index) => (
                <div key={variable.key} className="flex items-center gap-4 p-3 border rounded-lg">
                  <input
                    type="text"
                    value={variable.label}
                    onChange={(e) => {
                      const newVars = [...variables];
                      newVars[index].label = e.target.value;
                      setVariables(newVars);
                    }}
                    placeholder="Label"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg"
                  />
                  <select
                    value={variable.type}
                    onChange={(e) => {
                      const newVars = [...variables];
                      newVars[index].type = e.target.value as any;
                      setVariables(newVars);
                    }}
                    className="px-3 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="text">Text</option>
                    <option value="number">Number</option>
                    <option value="date">Date</option>
                    <option value="currency">Currency</option>
                  </select>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={variable.required}
                      onChange={(e) => {
                        const newVars = [...variables];
                        newVars[index].required = e.target.checked;
                        setVariables(newVars);
                      }}
                      className="rounded border-gray-300"
                    />
                    <span className="text-sm">Required</span>
                  </label>
                  <button
                    onClick={() => setVariables(prev => prev.filter((_, i) => i !== index))}
                    className="p-2 text-red-400 hover:text-red-600"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50 flex items-center gap-2"
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            {template ? 'Save Changes' : 'Create Template'}
          </button>
        </div>
      </div>
    </Modal>
  );
};

// Template Preview Modal
interface TemplatePreviewModalProps {
  template: LeaseTemplate;
  onClose: () => void;
}

const TemplatePreviewModal: React.FC<TemplatePreviewModalProps> = ({
  template,
  onClose
}) => {
  return (
    <Modal isOpen={true} onClose={onClose} title="Template Preview" size="lg">
      <div className="space-y-4">
        <div className="p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-gray-900">{template.name}</h3>
              <p className="text-sm text-gray-500">{template.description}</p>
            </div>
            <Badge className={typeConfig[template.type].color}>
              {typeConfig[template.type].label}
            </Badge>
          </div>
        </div>

        <div>
          <h4 className="font-medium text-gray-900 mb-3">Included Clauses</h4>
          <div className="space-y-2">
            {template.clauses.filter(c => c.is_included).map(clause => (
              <div key={clause.id} className="flex items-center gap-2 text-sm">
                <Check size={16} className="text-emerald-500" />
                <span>{clause.name}</span>
                <Badge variant="secondary" size="sm">{clause.category}</Badge>
              </div>
            ))}
          </div>
        </div>

        {template.variables.length > 0 && (
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Template Variables</h4>
            <div className="flex flex-wrap gap-2">
              {template.variables.map(variable => (
                <code
                  key={variable.key}
                  className={`px-2 py-1 rounded text-sm ${
                    variable.required ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {`{{${variable.key}}}`}
                </code>
              ))}
            </div>
          </div>
        )}

        <div className="flex justify-end pt-4 border-t">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            Close
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default LeaseTemplates;
