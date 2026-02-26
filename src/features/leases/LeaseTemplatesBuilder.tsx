// Lease Templates Builder Component
// src/features/leases/LeaseTemplatesBuilder.tsx

import React, { useState, useEffect, useRef } from 'react';
import {
  FileText,
  Plus,
  Edit,
  Trash2,
  Copy,
  Download,
  Eye,
  Search,
  Filter,
  Save,
  Settings,
  Tag,
  Calendar,
  DollarSign,
  Building,
  User,
  Home,
  Clock,
  CheckCircle,
  AlertTriangle,
  Loader2,
  ChevronDown,
  ChevronRight,
  GripVertical,
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  AlignLeft,
  AlignCenter,
  Type,
  Hash,
  AtSign,
  Code,
  Braces,
  X,
  MoreVertical
} from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface LeaseTemplate {
  id: string;
  name: string;
  description?: string;
  category: TemplateCategory;
  state?: string;
  is_default: boolean;
  is_active: boolean;
  version: number;
  sections: TemplateSection[];
  variables: TemplateVariable[];
  created_by: string;
  created_at: string;
  updated_at: string;
  last_used?: string;
  usage_count: number;
}

interface TemplateSection {
  id: string;
  title: string;
  content: string;
  order: number;
  is_required: boolean;
  is_editable: boolean;
  conditions?: SectionCondition[];
}

interface SectionCondition {
  variable: string;
  operator: 'equals' | 'not_equals' | 'contains' | 'greater_than' | 'less_than';
  value: string;
}

interface TemplateVariable {
  id: string;
  name: string;
  label: string;
  type: 'text' | 'number' | 'date' | 'currency' | 'boolean' | 'select' | 'computed';
  default_value?: string;
  options?: string[];
  formula?: string;
  is_required: boolean;
  category: 'property' | 'tenant' | 'lease' | 'financial' | 'custom';
}

type TemplateCategory = 'residential' | 'commercial' | 'short_term' | 'month_to_month' | 'renewal' | 'addendum';

const templateApi = {
  getTemplates: async (category?: string): Promise<LeaseTemplate[]> => {
    const response = await apiClient.get('/lease-templates', {
      params: { category }
    });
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
  previewTemplate: async (id: string, variables: Record<string, any>): Promise<string> => {
    const response = await apiClient.post(`/lease-templates/${id}/preview`, { variables });
    return response.data;
  },
  exportTemplate: async (id: string, format: 'pdf' | 'docx'): Promise<Blob> => {
    const response = await apiClient.get(`/lease-templates/${id}/export`, {
      params: { format },
      responseType: 'blob'
    });
    return response.data;
  }
};

const categoryConfig: Record<TemplateCategory, { label: string; color: string }> = {
  residential: { label: 'Residential', color: 'bg-blue-100 text-blue-700' },
  commercial: { label: 'Commercial', color: 'bg-violet-100 text-violet-700' },
  short_term: { label: 'Short Term', color: 'bg-amber-100 text-amber-700' },
  month_to_month: { label: 'Month-to-Month', color: 'bg-emerald-100 text-emerald-700' },
  renewal: { label: 'Renewal', color: 'bg-cyan-100 text-cyan-700' },
  addendum: { label: 'Addendum', color: 'bg-pink-100 text-pink-700' }
};

const variableCategoryConfig = {
  property: { label: 'Property', icon: Building, color: 'text-blue-600' },
  tenant: { label: 'Tenant', icon: User, color: 'text-emerald-600' },
  lease: { label: 'Lease', icon: FileText, color: 'text-violet-600' },
  financial: { label: 'Financial', icon: DollarSign, color: 'text-amber-600' },
  custom: { label: 'Custom', icon: Settings, color: 'text-gray-600' }
};

const defaultVariables: TemplateVariable[] = [
  { id: 'v1', name: 'property_address', label: 'Property Address', type: 'text', is_required: true, category: 'property' },
  { id: 'v2', name: 'unit_number', label: 'Unit Number', type: 'text', is_required: false, category: 'property' },
  { id: 'v3', name: 'tenant_name', label: 'Tenant Full Name', type: 'text', is_required: true, category: 'tenant' },
  { id: 'v4', name: 'tenant_email', label: 'Tenant Email', type: 'text', is_required: true, category: 'tenant' },
  { id: 'v5', name: 'lease_start_date', label: 'Lease Start Date', type: 'date', is_required: true, category: 'lease' },
  { id: 'v6', name: 'lease_end_date', label: 'Lease End Date', type: 'date', is_required: true, category: 'lease' },
  { id: 'v7', name: 'monthly_rent', label: 'Monthly Rent', type: 'currency', is_required: true, category: 'financial' },
  { id: 'v8', name: 'security_deposit', label: 'Security Deposit', type: 'currency', is_required: true, category: 'financial' },
  { id: 'v9', name: 'late_fee', label: 'Late Fee', type: 'currency', is_required: false, category: 'financial' },
  { id: 'v10', name: 'grace_period_days', label: 'Grace Period (Days)', type: 'number', default_value: '5', is_required: true, category: 'lease' }
];

export const LeaseTemplatesBuilder: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [templates, setTemplates] = useState<LeaseTemplate[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<LeaseTemplate | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);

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

  const handleDuplicate = async (template: LeaseTemplate) => {
    try {
      await templateApi.duplicateTemplate(template.id);
      showToast('Template duplicated', 'success');
      loadTemplates();
    } catch (error) {
      showToast('Failed to duplicate template', 'error');
    }
  };

  const handleDelete = async (template: LeaseTemplate) => {
    if (!confirm(`Delete "${template.name}"? This cannot be undone.`)) return;
    
    try {
      await templateApi.deleteTemplate(template.id);
      showToast('Template deleted', 'success');
      loadTemplates();
    } catch (error) {
      showToast('Failed to delete template', 'error');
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

  const filteredTemplates = templates.filter(t => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return t.name.toLowerCase().includes(query) ||
        t.description?.toLowerCase().includes(query);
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
          <p className="text-gray-500 mt-1">Create and manage reusable lease documents</p>
        </div>
        <button
          onClick={() => {
            setSelectedTemplate(null);
            setIsEditing(true);
          }}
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
                className={`px-3 py-1.5 text-sm rounded-lg transition ${
                  categoryFilter === cat
                    ? 'bg-violet-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {cat === 'all' ? 'All' : categoryConfig[cat as TemplateCategory].label}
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
            <div key={template.id} className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition">
              <div className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-violet-100 rounded-lg">
                      <FileText className="text-violet-600" size={20} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-gray-900">{template.name}</h3>
                        {template.is_default && (
                          <Badge className="bg-emerald-100 text-emerald-700 text-xs">Default</Badge>
                        )}
                      </div>
                      <Badge className={`${category.color} mt-1`}>{category.label}</Badge>
                    </div>
                  </div>
                  <div className="relative">
                    <button className="p-2 hover:bg-gray-100 rounded-lg">
                      <MoreVertical size={16} />
                    </button>
                  </div>
                </div>

                {template.description && (
                  <p className="text-sm text-gray-500 mt-3 line-clamp-2">{template.description}</p>
                )}

                <div className="mt-4 flex items-center gap-4 text-sm text-gray-500">
                  <span>{template.sections.length} sections</span>
                  <span>{template.variables.length} variables</span>
                  <span>v{template.version}</span>
                </div>

                <div className="mt-4 pt-4 border-t flex items-center justify-between text-sm">
                  <span className="text-gray-500">
                    Used {template.usage_count} times
                  </span>
                  <span className="text-gray-400">
                    {template.state || 'Multi-state'}
                  </span>
                </div>
              </div>

              <div className="px-6 py-3 bg-gray-50 flex items-center justify-between">
                <button
                  onClick={() => {
                    setSelectedTemplate(template);
                    setShowPreviewModal(true);
                  }}
                  className="text-sm text-gray-600 hover:text-gray-900 flex items-center gap-1"
                >
                  <Eye size={14} />
                  Preview
                </button>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setSelectedTemplate(template);
                      setIsEditing(true);
                    }}
                    className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded"
                  >
                    <Edit size={16} />
                  </button>
                  <button
                    onClick={() => handleDuplicate(template)}
                    className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded"
                  >
                    <Copy size={16} />
                  </button>
                  <button
                    onClick={() => handleExport(template, 'pdf')}
                    className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded"
                  >
                    <Download size={16} />
                  </button>
                  <button
                    onClick={() => handleDelete(template)}
                    className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"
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
          <p className="text-gray-500 mt-1">Create your first lease template</p>
        </div>
      )}

      {/* Template Editor */}
      {isEditing && (
        <TemplateEditor
          template={selectedTemplate}
          onClose={() => {
            setIsEditing(false);
            setSelectedTemplate(null);
          }}
          onSaved={() => {
            setIsEditing(false);
            setSelectedTemplate(null);
            loadTemplates();
          }}
        />
      )}

      {/* Preview Modal */}
      {showPreviewModal && selectedTemplate && (
        <TemplatePreviewModal
          template={selectedTemplate}
          onClose={() => {
            setShowPreviewModal(false);
            setSelectedTemplate(null);
          }}
        />
      )}
    </div>
  );
};

// Template Editor
interface TemplateEditorProps {
  template?: LeaseTemplate | null;
  onClose: () => void;
  onSaved: () => void;
}

const TemplateEditor: React.FC<TemplateEditorProps> = ({ template, onClose, onSaved }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'sections' | 'variables' | 'settings'>('sections');
  const [formData, setFormData] = useState({
    name: template?.name || '',
    description: template?.description || '',
    category: template?.category || 'residential' as TemplateCategory,
    state: template?.state || '',
    is_default: template?.is_default || false,
    is_active: template?.is_active ?? true,
    sections: template?.sections || [],
    variables: template?.variables || [...defaultVariables]
  });
  const [selectedSection, setSelectedSection] = useState<string | null>(null);

  const handleAddSection = () => {
    const newSection: TemplateSection = {
      id: `section-${Date.now()}`,
      title: 'New Section',
      content: '',
      order: formData.sections.length,
      is_required: true,
      is_editable: true
    };
    setFormData(prev => ({
      ...prev,
      sections: [...prev.sections, newSection]
    }));
    setSelectedSection(newSection.id);
  };

  const handleUpdateSection = (sectionId: string, updates: Partial<TemplateSection>) => {
    setFormData(prev => ({
      ...prev,
      sections: prev.sections.map(s => 
        s.id === sectionId ? { ...s, ...updates } : s
      )
    }));
  };

  const handleDeleteSection = (sectionId: string) => {
    setFormData(prev => ({
      ...prev,
      sections: prev.sections.filter(s => s.id !== sectionId)
    }));
    if (selectedSection === sectionId) {
      setSelectedSection(null);
    }
  };

  const handleAddVariable = () => {
    const newVariable: TemplateVariable = {
      id: `var-${Date.now()}`,
      name: `custom_field_${formData.variables.length + 1}`,
      label: 'Custom Field',
      type: 'text',
      is_required: false,
      category: 'custom'
    };
    setFormData(prev => ({
      ...prev,
      variables: [...prev.variables, newVariable]
    }));
  };

  const handleUpdateVariable = (varId: string, updates: Partial<TemplateVariable>) => {
    setFormData(prev => ({
      ...prev,
      variables: prev.variables.map(v =>
        v.id === varId ? { ...v, ...updates } : v
      )
    }));
  };

  const handleDeleteVariable = (varId: string) => {
    setFormData(prev => ({
      ...prev,
      variables: prev.variables.filter(v => v.id !== varId)
    }));
  };

  const insertVariable = (variableName: string) => {
    if (!selectedSection) return;
    
    const section = formData.sections.find(s => s.id === selectedSection);
    if (!section) return;

    handleUpdateSection(selectedSection, {
      content: section.content + `{{${variableName}}}`
    });
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      if (template) {
        await templateApi.updateTemplate(template.id, formData);
        showToast('Template updated', 'success');
      } else {
        await templateApi.createTemplate(formData);
        showToast('Template created', 'success');
      }
      onSaved();
    } catch (error) {
      showToast('Failed to save template', 'error');
    } finally {
      setLoading(false);
    }
  };

  const selectedSectionData = formData.sections.find(s => s.id === selectedSection);

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
      <div className="bg-white rounded-xl shadow-xl w-[90vw] h-[90vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
              <X size={20} />
            </button>
            <div>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Template Name"
                className="text-xl font-bold text-gray-900 border-none focus:ring-0 p-0"
              />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={onClose} className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg">
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={loading}
              className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50 flex items-center gap-2"
            >
              {loading && <Loader2 size={16} className="animate-spin" />}
              <Save size={16} />
              Save Template
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="px-6 border-b flex items-center gap-4">
          {[
            { id: 'sections', label: 'Sections', icon: FileText },
            { id: 'variables', label: 'Variables', icon: Braces },
            { id: 'settings', label: 'Settings', icon: Settings }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-3 font-medium border-b-2 -mb-px flex items-center gap-2 transition ${
                activeTab === tab.id
                  ? 'border-violet-600 text-violet-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <tab.icon size={16} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 flex overflow-hidden">
          {activeTab === 'sections' && (
            <>
              {/* Sections List */}
              <div className="w-64 border-r bg-gray-50 overflow-y-auto">
                <div className="p-4">
                  <button
                    onClick={handleAddSection}
                    className="w-full px-4 py-2 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-violet-500 hover:text-violet-600 flex items-center justify-center gap-2"
                  >
                    <Plus size={16} />
                    Add Section
                  </button>
                </div>
                <div className="space-y-1 px-2">
                  {formData.sections.map((section, index) => (
                    <button
                      key={section.id}
                      onClick={() => setSelectedSection(section.id)}
                      className={`w-full px-3 py-2 rounded-lg text-left flex items-center gap-2 ${
                        selectedSection === section.id
                          ? 'bg-violet-100 text-violet-700'
                          : 'hover:bg-gray-100'
                      }`}
                    >
                      <GripVertical size={14} className="text-gray-400" />
                      <span className="flex-1 truncate">{section.title || `Section ${index + 1}`}</span>
                      {section.is_required && (
                        <span className="w-2 h-2 bg-red-500 rounded-full" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Section Editor */}
              <div className="flex-1 overflow-y-auto">
                {selectedSectionData ? (
                  <div className="p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <input
                        type="text"
                        value={selectedSectionData.title}
                        onChange={(e) => handleUpdateSection(selectedSectionData.id, { title: e.target.value })}
                        placeholder="Section Title"
                        className="text-lg font-medium text-gray-900 border-none focus:ring-0 p-0"
                      />
                      <div className="flex items-center gap-2">
                        <label className="flex items-center gap-2 text-sm">
                          <input
                            type="checkbox"
                            checked={selectedSectionData.is_required}
                            onChange={(e) => handleUpdateSection(selectedSectionData.id, { is_required: e.target.checked })}
                            className="rounded text-violet-600"
                          />
                          Required
                        </label>
                        <button
                          onClick={() => handleDeleteSection(selectedSectionData.id)}
                          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>

                    {/* Toolbar */}
                    <div className="flex items-center gap-1 p-2 bg-gray-50 rounded-lg">
                      <button className="p-2 hover:bg-gray-200 rounded"><Bold size={16} /></button>
                      <button className="p-2 hover:bg-gray-200 rounded"><Italic size={16} /></button>
                      <button className="p-2 hover:bg-gray-200 rounded"><Underline size={16} /></button>
                      <div className="w-px h-6 bg-gray-300 mx-2" />
                      <button className="p-2 hover:bg-gray-200 rounded"><List size={16} /></button>
                      <button className="p-2 hover:bg-gray-200 rounded"><ListOrdered size={16} /></button>
                      <div className="w-px h-6 bg-gray-300 mx-2" />
                      <button className="p-2 hover:bg-gray-200 rounded"><AlignLeft size={16} /></button>
                      <button className="p-2 hover:bg-gray-200 rounded"><AlignCenter size={16} /></button>
                    </div>

                    {/* Content Editor */}
                    <textarea
                      value={selectedSectionData.content}
                      onChange={(e) => handleUpdateSection(selectedSectionData.id, { content: e.target.value })}
                      placeholder="Enter section content... Use {{variable_name}} to insert dynamic values."
                      className="w-full h-64 px-4 py-3 border border-gray-300 rounded-lg font-mono text-sm resize-none focus:ring-2 focus:ring-violet-500"
                    />

                    {/* Insert Variable */}
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-2">Insert Variable</p>
                      <div className="flex flex-wrap gap-2">
                        {formData.variables.slice(0, 10).map(v => (
                          <button
                            key={v.id}
                            onClick={() => insertVariable(v.name)}
                            className="px-2 py-1 bg-violet-100 text-violet-700 text-xs rounded hover:bg-violet-200"
                          >
                            {`{{${v.name}}}`}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="h-full flex items-center justify-center text-gray-500">
                    Select a section to edit
                  </div>
                )}
              </div>
            </>
          )}

          {activeTab === 'variables' && (
            <div className="flex-1 overflow-y-auto p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="font-semibold text-gray-900">Template Variables</h3>
                  <p className="text-sm text-gray-500">Define dynamic fields that will be filled when generating leases</p>
                </div>
                <button
                  onClick={handleAddVariable}
                  className="px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700 flex items-center gap-2"
                >
                  <Plus size={16} />
                  Add Variable
                </button>
              </div>

              {Object.entries(variableCategoryConfig).map(([category, config]) => {
                const categoryVars = formData.variables.filter(v => v.category === category);
                if (categoryVars.length === 0) return null;

                return (
                  <div key={category} className="mb-6">
                    <div className="flex items-center gap-2 mb-3">
                      <config.icon size={16} className={config.color} />
                      <h4 className="font-medium text-gray-900">{config.label}</h4>
                    </div>
                    <div className="space-y-2">
                      {categoryVars.map(variable => (
                        <div key={variable.id} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
                          <div className="flex-1 grid grid-cols-4 gap-4">
                            <input
                              type="text"
                              value={variable.label}
                              onChange={(e) => handleUpdateVariable(variable.id, { label: e.target.value })}
                              placeholder="Label"
                              className="px-3 py-1.5 border border-gray-300 rounded text-sm"
                            />
                            <input
                              type="text"
                              value={variable.name}
                              onChange={(e) => handleUpdateVariable(variable.id, { 
                                name: e.target.value.toLowerCase().replace(/\s/g, '_')
                              })}
                              placeholder="variable_name"
                              className="px-3 py-1.5 border border-gray-300 rounded text-sm font-mono"
                            />
                            <select
                              value={variable.type}
                              onChange={(e) => handleUpdateVariable(variable.id, { type: e.target.value as any })}
                              className="px-3 py-1.5 border border-gray-300 rounded text-sm"
                            >
                              <option value="text">Text</option>
                              <option value="number">Number</option>
                              <option value="date">Date</option>
                              <option value="currency">Currency</option>
                              <option value="boolean">Yes/No</option>
                              <option value="select">Dropdown</option>
                            </select>
                            <input
                              type="text"
                              value={variable.default_value || ''}
                              onChange={(e) => handleUpdateVariable(variable.id, { default_value: e.target.value })}
                              placeholder="Default value"
                              className="px-3 py-1.5 border border-gray-300 rounded text-sm"
                            />
                          </div>
                          <label className="flex items-center gap-1 text-sm">
                            <input
                              type="checkbox"
                              checked={variable.is_required}
                              onChange={(e) => handleUpdateVariable(variable.id, { is_required: e.target.checked })}
                              className="rounded text-violet-600"
                            />
                            Required
                          </label>
                          {variable.category === 'custom' && (
                            <button
                              onClick={() => handleDeleteVariable(variable.id)}
                              className="p-1.5 text-gray-400 hover:text-red-600"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="flex-1 overflow-y-auto p-6">
              <div className="max-w-2xl space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    rows={3}
                    placeholder="Describe this template..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value as TemplateCategory }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                    >
                      {Object.entries(categoryConfig).map(([key, config]) => (
                        <option key={key} value={key}>{config.label}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">State (Optional)</label>
                    <select
                      value={formData.state}
                      onChange={(e) => setFormData(prev => ({ ...prev, state: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                    >
                      <option value="">Multi-state</option>
                      <option value="CA">California</option>
                      <option value="NY">New York</option>
                      <option value="TX">Texas</option>
                      <option value="FL">Florida</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={formData.is_active}
                      onChange={(e) => setFormData(prev => ({ ...prev, is_active: e.target.checked }))}
                      className="rounded text-violet-600"
                    />
                    <div>
                      <p className="font-medium text-gray-900">Active</p>
                      <p className="text-sm text-gray-500">Template can be used to create new leases</p>
                    </div>
                  </label>

                  <label className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={formData.is_default}
                      onChange={(e) => setFormData(prev => ({ ...prev, is_default: e.target.checked }))}
                      className="rounded text-violet-600"
                    />
                    <div>
                      <p className="font-medium text-gray-900">Default Template</p>
                      <p className="text-sm text-gray-500">Use this template by default for new leases</p>
                    </div>
                  </label>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Template Preview Modal
interface TemplatePreviewModalProps {
  template: LeaseTemplate;
  onClose: () => void;
}

const TemplatePreviewModal: React.FC<TemplatePreviewModalProps> = ({ template, onClose }) => {
  const category = categoryConfig[template.category];

  return (
    <Modal isOpen={true} onClose={onClose} title="Template Preview" size="xl">
      <div className="space-y-6 max-h-[70vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
          <div>
            <h3 className="font-semibold text-gray-900">{template.name}</h3>
            <div className="flex items-center gap-2 mt-1">
              <Badge className={category.color}>{category.label}</Badge>
              <span className="text-sm text-gray-500">v{template.version}</span>
            </div>
          </div>
        </div>

        {/* Sections */}
        <div className="space-y-4">
          {template.sections.map((section, index) => (
            <div key={section.id} className="border rounded-lg overflow-hidden">
              <div className="px-4 py-2 bg-gray-50 flex items-center justify-between">
                <h4 className="font-medium text-gray-900">
                  {index + 1}. {section.title}
                </h4>
                {section.is_required && (
                  <Badge className="bg-red-100 text-red-700">Required</Badge>
                )}
              </div>
              <div className="p-4">
                <pre className="whitespace-pre-wrap text-sm text-gray-700 font-sans">
                  {section.content || <span className="text-gray-400 italic">No content</span>}
                </pre>
              </div>
            </div>
          ))}
        </div>

        {/* Variables */}
        <div>
          <h4 className="font-medium text-gray-900 mb-3">Variables ({template.variables.length})</h4>
          <div className="grid grid-cols-3 gap-2">
            {template.variables.map(v => (
              <div key={v.id} className="p-2 bg-gray-50 rounded text-sm">
                <code className="text-violet-600">{`{{${v.name}}}`}</code>
                <p className="text-gray-500">{v.label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t">
          <button onClick={onClose} className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg">
            Close
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default LeaseTemplatesBuilder;
