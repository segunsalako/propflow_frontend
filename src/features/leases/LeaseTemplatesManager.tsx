// Lease Templates Manager Component
// src/features/leases/LeaseTemplatesManager.tsx

import React, { useState, useEffect } from 'react';
import {
  FileText,
  Plus,
  Search,
  Edit,
  Trash2,
  Copy,
  Download,
  Eye,
  Settings,
  Tag,
  Clock,
  CheckCircle,
  AlertTriangle,
  Loader2,
  ChevronRight,
  ChevronDown,
  Save,
  Undo,
  Redo,
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Link,
  Image,
  Table,
  Code,
  Variable,
  Sparkles,
  Star,
  StarOff
} from 'lucide-react';
import { format, parseISO, formatDistanceToNow } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface LeaseTemplate {
  id: string;
  name: string;
  description?: string;
  category: 'residential' | 'commercial' | 'short_term' | 'month_to_month' | 'student' | 'senior';
  state: string;
  is_default: boolean;
  is_active: boolean;
  version: number;
  content: string;
  variables: TemplateVariable[];
  clauses: TemplateClause[];
  created_at: string;
  updated_at: string;
  created_by: string;
  last_used?: string;
  usage_count: number;
}

interface TemplateVariable {
  id: string;
  name: string;
  key: string;
  type: 'text' | 'number' | 'date' | 'currency' | 'boolean' | 'select';
  required: boolean;
  default_value?: string;
  options?: string[];
  description?: string;
}

interface TemplateClause {
  id: string;
  name: string;
  category: string;
  content: string;
  is_required: boolean;
  is_included: boolean;
  order: number;
}

const templateApi = {
  getTemplates: async (category?: string): Promise<LeaseTemplate[]> => {
    const response = await apiClient.get('/lease-templates', { params: { category } });
    return response.data;
  },
  getTemplate: async (id: string): Promise<LeaseTemplate> => {
    const response = await apiClient.get(`/lease-templates/${id}`);
    return response.data;
  },
  createTemplate: async (data: Partial<LeaseTemplate>): Promise<LeaseTemplate> => {
    const response = await apiClient.post('/lease-templates', data);
    return response.data;
  },
  updateTemplate: async (id: string, data: Partial<LeaseTemplate>): Promise<LeaseTemplate> => {
    const response = await apiClient.patch(`/lease-templates/${id}`, data);
    return response.data;
  },
  deleteTemplate: async (id: string): Promise<void> => {
    await apiClient.delete(`/lease-templates/${id}`);
  },
  duplicateTemplate: async (id: string): Promise<LeaseTemplate> => {
    const response = await apiClient.post(`/lease-templates/${id}/duplicate`);
    return response.data;
  },
  setDefault: async (id: string): Promise<void> => {
    await apiClient.post(`/lease-templates/${id}/set-default`);
  },
  exportTemplate: async (id: string, format: 'pdf' | 'docx'): Promise<Blob> => {
    const response = await apiClient.get(`/lease-templates/${id}/export`, {
      params: { format },
      responseType: 'blob'
    });
    return response.data;
  },
  previewTemplate: async (id: string, variables: Record<string, any>): Promise<string> => {
    const response = await apiClient.post(`/lease-templates/${id}/preview`, { variables });
    return response.data;
  },
  getClauseLibrary: async (): Promise<TemplateClause[]> => {
    const response = await apiClient.get('/lease-templates/clauses');
    return response.data;
  }
};

const categoryConfig = {
  residential: { label: 'Residential', color: 'bg-blue-100 text-blue-700' },
  commercial: { label: 'Commercial', color: 'bg-violet-100 text-violet-700' },
  short_term: { label: 'Short Term', color: 'bg-amber-100 text-amber-700' },
  month_to_month: { label: 'Month-to-Month', color: 'bg-emerald-100 text-emerald-700' },
  student: { label: 'Student Housing', color: 'bg-pink-100 text-pink-700' },
  senior: { label: 'Senior Living', color: 'bg-cyan-100 text-cyan-700' }
};

const standardVariables: TemplateVariable[] = [
  { id: '1', name: 'Tenant Name', key: 'tenant_name', type: 'text', required: true },
  { id: '2', name: 'Landlord Name', key: 'landlord_name', type: 'text', required: true },
  { id: '3', name: 'Property Address', key: 'property_address', type: 'text', required: true },
  { id: '4', name: 'Unit Number', key: 'unit_number', type: 'text', required: false },
  { id: '5', name: 'Monthly Rent', key: 'monthly_rent', type: 'currency', required: true },
  { id: '6', name: 'Security Deposit', key: 'security_deposit', type: 'currency', required: true },
  { id: '7', name: 'Lease Start Date', key: 'lease_start', type: 'date', required: true },
  { id: '8', name: 'Lease End Date', key: 'lease_end', type: 'date', required: true },
  { id: '9', name: 'Rent Due Day', key: 'rent_due_day', type: 'number', required: true, default_value: '1' },
  { id: '10', name: 'Late Fee Amount', key: 'late_fee', type: 'currency', required: true },
  { id: '11', name: 'Grace Period Days', key: 'grace_period', type: 'number', required: true, default_value: '5' },
  { id: '12', name: 'Pets Allowed', key: 'pets_allowed', type: 'boolean', required: true }
];

export const LeaseTemplatesManager: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [templates, setTemplates] = useState<LeaseTemplate[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<LeaseTemplate | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditorModal, setShowEditorModal] = useState(false);

  useEffect(() => {
    loadTemplates();
  }, [categoryFilter]);

  const loadTemplates = async () => {
    try {
      setLoading(true);
      const data = await templateApi.getTemplates(
        categoryFilter !== 'all' ? categoryFilter : undefined
      );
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
      await templateApi.deleteTemplate(template.id);
      showToast('Template deleted', 'success');
      loadTemplates();
    } catch (error) {
      showToast('Failed to delete template', 'error');
    }
  };

  const handleDuplicate = async (template: LeaseTemplate) => {
    try {
      await templateApi.duplicateTemplate(template.id);
      showToast('Template duplicated', 'success');
      loadTemplates();
    } catch (error) {
      showToast('Failed to duplicate template', 'error');
    }
  };

  const handleSetDefault = async (template: LeaseTemplate) => {
    try {
      await templateApi.setDefault(template.id);
      showToast('Default template updated', 'success');
      loadTemplates();
    } catch (error) {
      showToast('Failed to set default', 'error');
    }
  };

  const handleExport = async (template: LeaseTemplate, format: 'pdf' | 'docx') => {
    try {
      const blob = await templateApi.exportTemplate(template.id, format);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${template.name}.${format}`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Template exported', 'success');
    } catch (error) {
      showToast('Failed to export template', 'error');
    }
  };

  const filteredTemplates = templates.filter(template => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        template.name.toLowerCase().includes(query) ||
        template.description?.toLowerCase().includes(query)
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
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
        >
          <Plus size={18} />
          New Template
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-4">
        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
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
            {['all', ...Object.keys(categoryConfig)].map(cat => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-4 py-2 text-sm rounded-lg transition ${
                  categoryFilter === cat
                    ? 'bg-violet-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {cat === 'all' ? 'All' : categoryConfig[cat as keyof typeof categoryConfig]?.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-3 gap-4">
        {filteredTemplates.map(template => {
          const category = categoryConfig[template.category];

          return (
            <div
              key={template.id}
              className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition"
            >
              <div className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-violet-100 rounded-xl">
                      <FileText className="text-violet-600" size={24} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-gray-900">{template.name}</h3>
                        {template.is_default && (
                          <Star className="text-amber-500 fill-amber-500" size={16} />
                        )}
                      </div>
                      <p className="text-sm text-gray-500">{template.state}</p>
                    </div>
                  </div>
                  <Badge className={category?.color}>{category?.label}</Badge>
                </div>

                {template.description && (
                  <p className="text-sm text-gray-600 mt-4 line-clamp-2">
                    {template.description}
                  </p>
                )}

                <div className="mt-4 flex items-center gap-4 text-sm text-gray-500">
                  <span className="flex items-center gap-1">
                    <Variable size={14} />
                    {template.variables.length} variables
                  </span>
                  <span className="flex items-center gap-1">
                    <FileText size={14} />
                    {template.clauses.length} clauses
                  </span>
                </div>

                <div className="mt-4 pt-4 border-t flex items-center justify-between">
                  <div className="text-sm text-gray-500">
                    <p>v{template.version}</p>
                    <p className="text-xs">
                      Updated {formatDistanceToNow(parseISO(template.updated_at), { addSuffix: true })}
                    </p>
                  </div>
                  <div className="text-sm text-gray-500">
                    Used {template.usage_count} times
                  </div>
                </div>
              </div>

              <div className="px-6 py-3 bg-gray-50 flex items-center justify-between">
                <button
                  onClick={() => handleSetDefault(template)}
                  className={`p-2 rounded-lg ${
                    template.is_default 
                      ? 'text-amber-500' 
                      : 'text-gray-400 hover:text-amber-500 hover:bg-amber-50'
                  }`}
                  title={template.is_default ? 'Default Template' : 'Set as Default'}
                >
                  {template.is_default ? (
                    <Star className="fill-current" size={18} />
                  ) : (
                    <StarOff size={18} />
                  )}
                </button>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      setSelectedTemplate(template);
                      setShowEditorModal(true);
                    }}
                    className="p-2 text-gray-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg"
                    title="Edit"
                  >
                    <Edit size={16} />
                  </button>
                  <button
                    onClick={() => handleDuplicate(template)}
                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
                    title="Duplicate"
                  >
                    <Copy size={16} />
                  </button>
                  <button
                    onClick={() => handleExport(template, 'docx')}
                    className="p-2 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg"
                    title="Export"
                  >
                    <Download size={16} />
                  </button>
                  <button
                    onClick={() => handleDelete(template)}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                    title="Delete"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredTemplates.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center">
          <FileText className="mx-auto text-gray-300 mb-4" size={48} />
          <h3 className="font-semibold text-gray-900">No Templates Found</h3>
          <p className="text-gray-500 mt-1">Create your first lease template to get started</p>
        </div>
      )}

      {/* Create Modal */}
      {showCreateModal && (
        <CreateTemplateModal
          onClose={() => setShowCreateModal(false)}
          onCreated={(template) => {
            setShowCreateModal(false);
            setSelectedTemplate(template);
            setShowEditorModal(true);
            loadTemplates();
          }}
        />
      )}

      {/* Editor Modal */}
      {showEditorModal && selectedTemplate && (
        <TemplateEditorModal
          template={selectedTemplate}
          onClose={() => {
            setShowEditorModal(false);
            setSelectedTemplate(null);
          }}
          onSaved={() => {
            setShowEditorModal(false);
            setSelectedTemplate(null);
            loadTemplates();
          }}
        />
      )}
    </div>
  );
};

// Create Template Modal
interface CreateTemplateModalProps {
  onClose: () => void;
  onCreated: (template: LeaseTemplate) => void;
}

const CreateTemplateModal: React.FC<CreateTemplateModalProps> = ({ onClose, onCreated }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: 'residential' as const,
    state: '',
    startFrom: 'blank' as 'blank' | 'standard' | 'existing'
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      const template = await templateApi.createTemplate({
        name: formData.name,
        description: formData.description,
        category: formData.category,
        state: formData.state,
        variables: formData.startFrom === 'standard' ? standardVariables : [],
        clauses: [],
        content: formData.startFrom === 'standard' ? getStandardContent() : ''
      });
      showToast('Template created', 'success');
      onCreated(template);
    } catch (error) {
      showToast('Failed to create template', 'error');
    } finally {
      setLoading(false);
    }
  };

  const getStandardContent = () => {
    return `RESIDENTIAL LEASE AGREEMENT

This Lease Agreement ("Agreement") is entered into on {{lease_start}} between:

LANDLORD: {{landlord_name}}
TENANT: {{tenant_name}}

PROPERTY ADDRESS: {{property_address}} {{unit_number}}

1. TERM
The lease term begins on {{lease_start}} and ends on {{lease_end}}.

2. RENT
Monthly rent: {{monthly_rent}}
Due date: Day {{rent_due_day}} of each month
Late fee: {{late_fee}} after {{grace_period}} day grace period

3. SECURITY DEPOSIT
Amount: {{security_deposit}}

4. OCCUPANTS
Only the named tenant(s) may occupy the premises.

5. PETS
Pets allowed: {{pets_allowed}}

[Additional clauses will be added here]

SIGNATURES

Landlord: _________________________ Date: _________
Tenant: _________________________ Date: _________`;
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Create New Template" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Template Name *
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            required
            placeholder="e.g., California Standard Residential Lease"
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
            placeholder="Brief description of this template"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Category *
            </label>
            <select
              value={formData.category}
              onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value as any }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              {Object.entries(categoryConfig).map(([key, config]) => (
                <option key={key} value={key}>{config.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              State/Jurisdiction *
            </label>
            <input
              type="text"
              value={formData.state}
              onChange={(e) => setFormData(prev => ({ ...prev, state: e.target.value }))}
              required
              placeholder="e.g., California"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Start From
          </label>
          <div className="space-y-2">
            <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
              <input
                type="radio"
                name="startFrom"
                value="standard"
                checked={formData.startFrom === 'standard'}
                onChange={() => setFormData(prev => ({ ...prev, startFrom: 'standard' }))}
                className="text-violet-600 focus:ring-violet-500"
              />
              <div>
                <p className="font-medium text-gray-900">Standard Template</p>
                <p className="text-sm text-gray-500">Start with pre-built structure and common clauses</p>
              </div>
            </label>
            <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
              <input
                type="radio"
                name="startFrom"
                value="blank"
                checked={formData.startFrom === 'blank'}
                onChange={() => setFormData(prev => ({ ...prev, startFrom: 'blank' }))}
                className="text-violet-600 focus:ring-violet-500"
              />
              <div>
                <p className="font-medium text-gray-900">Blank Template</p>
                <p className="text-sm text-gray-500">Start from scratch</p>
              </div>
            </label>
          </div>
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
            Create Template
          </button>
        </div>
      </form>
    </Modal>
  );
};

// Template Editor Modal
interface TemplateEditorModalProps {
  template: LeaseTemplate;
  onClose: () => void;
  onSaved: () => void;
}

const TemplateEditorModal: React.FC<TemplateEditorModalProps> = ({ template, onClose, onSaved }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'content' | 'variables' | 'clauses' | 'preview'>('content');
  const [content, setContent] = useState(template.content);
  const [variables, setVariables] = useState<TemplateVariable[]>(template.variables);
  const [clauses, setClauses] = useState<TemplateClause[]>(template.clauses);
  const [previewHtml, setPreviewHtml] = useState('');

  const handleSave = async () => {
    try {
      setLoading(true);
      await templateApi.updateTemplate(template.id, {
        content,
        variables,
        clauses
      });
      showToast('Template saved', 'success');
      onSaved();
    } catch (error) {
      showToast('Failed to save template', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handlePreview = async () => {
    try {
      const sampleData = variables.reduce((acc, v) => {
        acc[v.key] = v.default_value || `[${v.name}]`;
        return acc;
      }, {} as Record<string, any>);
      
      const html = await templateApi.previewTemplate(template.id, sampleData);
      setPreviewHtml(html);
      setActiveTab('preview');
    } catch (error) {
      showToast('Failed to generate preview', 'error');
    }
  };

  const insertVariable = (variable: TemplateVariable) => {
    const tag = `{{${variable.key}}}`;
    setContent(prev => prev + tag);
  };

  const addVariable = () => {
    const newVar: TemplateVariable = {
      id: Date.now().toString(),
      name: 'New Variable',
      key: 'new_variable',
      type: 'text',
      required: false
    };
    setVariables(prev => [...prev, newVar]);
  };

  const updateVariable = (id: string, updates: Partial<TemplateVariable>) => {
    setVariables(prev => prev.map(v => v.id === id ? { ...v, ...updates } : v));
  };

  const removeVariable = (id: string) => {
    setVariables(prev => prev.filter(v => v.id !== id));
  };

  return (
    <Modal isOpen={true} onClose={onClose} title={`Edit: ${template.name}`} size="xl">
      <div className="space-y-4 max-h-[80vh] overflow-hidden flex flex-col">
        {/* Toolbar */}
        <div className="flex items-center justify-between pb-4 border-b">
          <div className="flex items-center gap-2">
            {['content', 'variables', 'clauses', 'preview'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab as any)}
                className={`px-4 py-2 text-sm font-medium rounded-lg transition ${
                  activeTab === tab
                    ? 'bg-violet-600 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePreview}
              className="px-4 py-2 text-violet-600 hover:bg-violet-50 rounded-lg flex items-center gap-2"
            >
              <Eye size={16} />
              Preview
            </button>
            <button
              onClick={handleSave}
              disabled={loading}
              className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50 flex items-center gap-2"
            >
              {loading && <Loader2 size={16} className="animate-spin" />}
              <Save size={16} />
              Save
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {/* Content Tab */}
          {activeTab === 'content' && (
            <div className="space-y-4">
              {/* Formatting Toolbar */}
              <div className="flex items-center gap-1 p-2 bg-gray-50 rounded-lg">
                <button className="p-2 text-gray-600 hover:bg-gray-200 rounded">
                  <Bold size={16} />
                </button>
                <button className="p-2 text-gray-600 hover:bg-gray-200 rounded">
                  <Italic size={16} />
                </button>
                <button className="p-2 text-gray-600 hover:bg-gray-200 rounded">
                  <Underline size={16} />
                </button>
                <div className="w-px h-6 bg-gray-300 mx-1" />
                <button className="p-2 text-gray-600 hover:bg-gray-200 rounded">
                  <List size={16} />
                </button>
                <button className="p-2 text-gray-600 hover:bg-gray-200 rounded">
                  <ListOrdered size={16} />
                </button>
                <div className="w-px h-6 bg-gray-300 mx-1" />
                <button className="p-2 text-gray-600 hover:bg-gray-200 rounded">
                  <AlignLeft size={16} />
                </button>
                <button className="p-2 text-gray-600 hover:bg-gray-200 rounded">
                  <AlignCenter size={16} />
                </button>
                <button className="p-2 text-gray-600 hover:bg-gray-200 rounded">
                  <AlignRight size={16} />
                </button>
              </div>

              <div className="grid grid-cols-4 gap-4">
                {/* Editor */}
                <div className="col-span-3">
                  <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    className="w-full h-96 px-4 py-3 border border-gray-300 rounded-lg font-mono text-sm focus:ring-2 focus:ring-violet-500"
                    placeholder="Enter lease template content here..."
                  />
                </div>

                {/* Variables Sidebar */}
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Insert Variable</h4>
                    <div className="space-y-1 max-h-80 overflow-y-auto">
                      {variables.map(variable => (
                        <button
                          key={variable.id}
                          onClick={() => insertVariable(variable)}
                          className="w-full text-left px-3 py-2 text-sm bg-gray-50 hover:bg-violet-50 rounded-lg flex items-center gap-2"
                        >
                          <Variable size={14} className="text-violet-500" />
                          <span className="truncate">{variable.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-gray-500">
                    Click to insert variable at cursor position. Variables use format: {'{{variable_key}}'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Variables Tab */}
          {activeTab === 'variables' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500">
                  Define variables that will be replaced when generating leases
                </p>
                <button
                  onClick={addVariable}
                  className="px-3 py-1.5 text-sm bg-violet-600 text-white rounded-lg hover:bg-violet-700 flex items-center gap-1"
                >
                  <Plus size={14} />
                  Add Variable
                </button>
              </div>

              <div className="space-y-3">
                {variables.map(variable => (
                  <div key={variable.id} className="p-4 border rounded-lg">
                    <div className="grid grid-cols-4 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-gray-500 mb-1">Name</label>
                        <input
                          type="text"
                          value={variable.name}
                          onChange={(e) => updateVariable(variable.id, { name: e.target.value })}
                          className="w-full px-2 py-1.5 text-sm border rounded focus:ring-2 focus:ring-violet-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-500 mb-1">Key</label>
                        <input
                          type="text"
                          value={variable.key}
                          onChange={(e) => updateVariable(variable.id, { key: e.target.value })}
                          className="w-full px-2 py-1.5 text-sm border rounded focus:ring-2 focus:ring-violet-500 font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-500 mb-1">Type</label>
                        <select
                          value={variable.type}
                          onChange={(e) => updateVariable(variable.id, { type: e.target.value as any })}
                          className="w-full px-2 py-1.5 text-sm border rounded focus:ring-2 focus:ring-violet-500"
                        >
                          <option value="text">Text</option>
                          <option value="number">Number</option>
                          <option value="date">Date</option>
                          <option value="currency">Currency</option>
                          <option value="boolean">Yes/No</option>
                          <option value="select">Select</option>
                        </select>
                      </div>
                      <div className="flex items-end gap-2">
                        <label className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={variable.required}
                            onChange={(e) => updateVariable(variable.id, { required: e.target.checked })}
                            className="rounded text-violet-600 focus:ring-violet-500"
                          />
                          <span className="text-sm text-gray-600">Required</span>
                        </label>
                        <button
                          onClick={() => removeVariable(variable.id)}
                          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                    {variable.type === 'select' && (
                      <div className="mt-3">
                        <label className="block text-xs font-medium text-gray-500 mb-1">Options (comma separated)</label>
                        <input
                          type="text"
                          value={variable.options?.join(', ') || ''}
                          onChange={(e) => updateVariable(variable.id, { 
                            options: e.target.value.split(',').map(o => o.trim()).filter(Boolean)
                          })}
                          placeholder="Option 1, Option 2, Option 3"
                          className="w-full px-2 py-1.5 text-sm border rounded focus:ring-2 focus:ring-violet-500"
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Clauses Tab */}
          {activeTab === 'clauses' && (
            <div className="space-y-4">
              <p className="text-sm text-gray-500">
                Manage optional clauses that can be included in the lease
              </p>
              <div className="text-center py-12 text-gray-500">
                <FileText className="mx-auto mb-2" size={32} />
                <p>Clause library coming soon</p>
              </div>
            </div>
          )}

          {/* Preview Tab */}
          {activeTab === 'preview' && (
            <div className="p-6 bg-gray-50 rounded-lg">
              {previewHtml ? (
                <div 
                  className="prose max-w-none bg-white p-8 rounded shadow"
                  dangerouslySetInnerHTML={{ __html: previewHtml }}
                />
              ) : (
                <div className="text-center py-12">
                  <Eye className="mx-auto text-gray-300 mb-2" size={32} />
                  <p className="text-gray-500">Click "Preview" to see the rendered template</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};

export default LeaseTemplatesManager;
