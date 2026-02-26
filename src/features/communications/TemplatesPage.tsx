// Communication Templates Page
// src/features/communications/TemplatesPage.tsx

import React, { useState, useEffect } from 'react';
import {
  FileText,
  Search,
  Plus,
  Filter,
  Mail,
  MessageSquare,
  Bell,
  Edit,
  Trash2,
  Copy,
  Eye,
  ChevronRight,
  Loader2,
  Tag,
  Clock,
  Check,
  X
} from 'lucide-react';
import { format } from 'date-fns';
import { communicationsApi, Template } from '../../api/communicationsApi';
import { useToast } from '../../hooks/useToast';
import { Badge } from '../../components/common';
import { RichTextEditor } from '../../components/common/RichTextEditor';

const typeIcons: Record<string, React.ElementType> = {
  email: Mail,
  sms: MessageSquare,
  push: Bell
};

const categoryColors: Record<string, string> = {
  leasing: 'bg-blue-100 text-blue-700',
  maintenance: 'bg-amber-100 text-amber-700',
  payment: 'bg-emerald-100 text-emerald-700',
  renewal: 'bg-violet-100 text-violet-700',
  general: 'bg-gray-100 text-gray-700',
  move_in: 'bg-cyan-100 text-cyan-700',
  move_out: 'bg-orange-100 text-orange-700'
};

const variableTags = [
  { key: '{{tenant_name}}', label: 'Tenant Name' },
  { key: '{{tenant_first_name}}', label: 'First Name' },
  { key: '{{tenant_email}}', label: 'Tenant Email' },
  { key: '{{property_name}}', label: 'Property Name' },
  { key: '{{unit_number}}', label: 'Unit Number' },
  { key: '{{property_address}}', label: 'Property Address' },
  { key: '{{rent_amount}}', label: 'Rent Amount' },
  { key: '{{due_date}}', label: 'Due Date' },
  { key: '{{balance_due}}', label: 'Balance Due' },
  { key: '{{lease_start_date}}', label: 'Lease Start' },
  { key: '{{lease_end_date}}', label: 'Lease End' },
  { key: '{{work_order_number}}', label: 'Work Order #' },
  { key: '{{company_name}}', label: 'Company Name' },
  { key: '{{company_phone}}', label: 'Company Phone' },
  { key: '{{portal_link}}', label: 'Portal Link' }
];

export const TemplatesPage: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [showEditor, setShowEditor] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
  const [previewTemplate, setPreviewTemplate] = useState<Template | null>(null);

  // Form state
  const [form, setForm] = useState({
    name: '',
    type: 'email' as 'email' | 'sms' | 'push',
    category: 'general',
    subject: '',
    body: '',
    is_active: true
  });

  useEffect(() => {
    loadTemplates();
  }, [search, selectedType, selectedCategory]);

  const loadTemplates = async () => {
    try {
      setLoading(true);
      const data = await communicationsApi.getTemplates({
        search,
        type: selectedType,
        category: selectedCategory
      });
      setTemplates(data.templates);
    } catch (error) {
      showToast('Failed to load templates', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (template: Template) => {
    setEditingTemplate(template);
    setForm({
      name: template.name,
      type: template.type,
      category: template.category,
      subject: template.subject || '',
      body: template.body,
      is_active: template.is_active
    });
    setShowEditor(true);
  };

  const handleDuplicate = async (template: Template) => {
    try {
      await communicationsApi.createTemplate({
        name: `${template.name} (Copy)`,
        type: template.type,
        category: template.category,
        subject: template.subject,
        body: template.body,
        is_active: false
      });
      showToast('Template duplicated', 'success');
      loadTemplates();
    } catch (error) {
      showToast('Failed to duplicate template', 'error');
    }
  };

  const handleDelete = async (templateId: string) => {
    if (!confirm('Are you sure you want to delete this template?')) return;
    
    try {
      await communicationsApi.deleteTemplate(templateId);
      showToast('Template deleted', 'success');
      loadTemplates();
    } catch (error) {
      showToast('Failed to delete template', 'error');
    }
  };

  const handleSave = async () => {
    if (!form.name || !form.body) {
      showToast('Name and body are required', 'error');
      return;
    }

    try {
      if (editingTemplate) {
        await communicationsApi.updateTemplate(editingTemplate.id, form);
        showToast('Template updated', 'success');
      } else {
        await communicationsApi.createTemplate(form);
        showToast('Template created', 'success');
      }
      setShowEditor(false);
      setEditingTemplate(null);
      setForm({ name: '', type: 'email', category: 'general', subject: '', body: '', is_active: true });
      loadTemplates();
    } catch (error) {
      showToast('Failed to save template', 'error');
    }
  };

  const handleInsertVariable = (variable: string) => {
    setForm(prev => ({
      ...prev,
      body: prev.body + variable
    }));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Communication Templates</h1>
            <p className="text-gray-500 mt-1">Manage email, SMS, and notification templates</p>
          </div>
          <button
            onClick={() => {
              setEditingTemplate(null);
              setForm({ name: '', type: 'email', category: 'general', subject: '', body: '', is_active: true });
              setShowEditor(true);
            }}
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
          >
            <Plus size={18} />
            New Template
          </button>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
          <div className="flex items-center gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search templates..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500"
              />
            </div>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg"
            >
              <option value="">All Types</option>
              <option value="email">Email</option>
              <option value="sms">SMS</option>
              <option value="push">Push Notification</option>
            </select>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg"
            >
              <option value="">All Categories</option>
              <option value="leasing">Leasing</option>
              <option value="maintenance">Maintenance</option>
              <option value="payment">Payment</option>
              <option value="renewal">Renewal</option>
              <option value="move_in">Move In</option>
              <option value="move_out">Move Out</option>
              <option value="general">General</option>
            </select>
          </div>
        </div>

        {/* Templates Grid */}
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="animate-spin text-violet-600" size={32} />
          </div>
        ) : templates.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center">
            <FileText className="mx-auto text-gray-300 mb-4" size={48} />
            <p className="text-gray-500">No templates found</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            {templates.map(template => {
              const TypeIcon = typeIcons[template.type] || FileText;
              const categoryColor = categoryColors[template.category] || categoryColors.general;
              
              return (
                <div
                  key={template.id}
                  className="bg-white rounded-xl shadow-sm p-5 hover:shadow-md transition"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-gray-100 rounded-lg">
                        <TypeIcon className="text-gray-600" size={20} />
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900">{template.name}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <span className={`px-2 py-0.5 text-xs font-medium rounded ${categoryColor}`}>
                            {template.category.replace('_', ' ')}
                          </span>
                          {!template.is_active && (
                            <span className="px-2 py-0.5 text-xs font-medium rounded bg-gray-100 text-gray-500">
                              Inactive
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {template.subject && (
                    <p className="text-sm text-gray-500 mb-2">
                      <span className="font-medium">Subject:</span> {template.subject}
                    </p>
                  )}
                  
                  <p className="text-sm text-gray-600 line-clamp-2 mb-4">
                    {template.body.replace(/<[^>]*>/g, '').substring(0, 150)}...
                  </p>

                  <div className="flex items-center justify-between pt-3 border-t">
                    <span className="text-xs text-gray-400">
                      Updated {format(new Date(template.updated_at), 'MMM d, yyyy')}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setPreviewTemplate(template)}
                        className="p-2 text-gray-400 hover:text-violet-600 rounded-lg hover:bg-gray-50"
                        title="Preview"
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        onClick={() => handleEdit(template)}
                        className="p-2 text-gray-400 hover:text-violet-600 rounded-lg hover:bg-gray-50"
                        title="Edit"
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        onClick={() => handleDuplicate(template)}
                        className="p-2 text-gray-400 hover:text-violet-600 rounded-lg hover:bg-gray-50"
                        title="Duplicate"
                      >
                        <Copy size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(template.id)}
                        className="p-2 text-gray-400 hover:text-red-600 rounded-lg hover:bg-gray-50"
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
        )}
      </div>

      {/* Editor Modal */}
      {showEditor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-auto p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowEditor(false)} />
          <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-auto">
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between z-10">
              <h2 className="text-lg font-semibold text-gray-900">
                {editingTemplate ? 'Edit Template' : 'New Template'}
              </h2>
              <button onClick={() => setShowEditor(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X size={20} />
              </button>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Template Name *
                  </label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g., Welcome Email"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                    <select
                      value={form.type}
                      onChange={(e) => setForm(prev => ({ ...prev, type: e.target.value as any }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    >
                      <option value="email">Email</option>
                      <option value="sms">SMS</option>
                      <option value="push">Push Notification</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                    <select
                      value={form.category}
                      onChange={(e) => setForm(prev => ({ ...prev, category: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    >
                      <option value="general">General</option>
                      <option value="leasing">Leasing</option>
                      <option value="maintenance">Maintenance</option>
                      <option value="payment">Payment</option>
                      <option value="renewal">Renewal</option>
                      <option value="move_in">Move In</option>
                      <option value="move_out">Move Out</option>
                    </select>
                  </div>
                </div>
              </div>

              {form.type === 'email' && (
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Subject Line</label>
                  <input
                    type="text"
                    value={form.subject}
                    onChange={(e) => setForm(prev => ({ ...prev, subject: e.target.value }))}
                    placeholder="e.g., Welcome to {{property_name}}"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
              )}

              {/* Variable Tags */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Insert Variable
                </label>
                <div className="flex flex-wrap gap-2">
                  {variableTags.map(tag => (
                    <button
                      key={tag.key}
                      onClick={() => handleInsertVariable(tag.key)}
                      className="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded hover:bg-violet-100 hover:text-violet-700"
                    >
                      {tag.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Message Body *
                </label>
                {form.type === 'email' ? (
                  <RichTextEditor
                    value={form.body}
                    onChange={(value) => setForm(prev => ({ ...prev, body: value }))}
                    minHeight={250}
                  />
                ) : (
                  <textarea
                    value={form.body}
                    onChange={(e) => setForm(prev => ({ ...prev, body: e.target.value }))}
                    rows={6}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg resize-none"
                    placeholder="Enter message..."
                    maxLength={form.type === 'sms' ? 160 : undefined}
                  />
                )}
                {form.type === 'sms' && (
                  <p className="text-xs text-gray-500 mt-1">
                    {form.body.length}/160 characters
                  </p>
                )}
              </div>

              <label className="flex items-center gap-2 mb-6">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => setForm(prev => ({ ...prev, is_active: e.target.checked }))}
                  className="w-4 h-4 rounded border-gray-300 text-violet-600 focus:ring-violet-500"
                />
                <span className="text-sm text-gray-700">Active template</span>
              </label>

              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowEditor(false)}
                  className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700"
                >
                  {editingTemplate ? 'Update Template' : 'Create Template'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {previewTemplate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => setPreviewTemplate(null)} />
          <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[80vh] overflow-auto mx-4">
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Template Preview</h2>
              <button onClick={() => setPreviewTemplate(null)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X size={20} />
              </button>
            </div>
            <div className="p-6">
              <h3 className="font-medium text-gray-900 mb-2">{previewTemplate.name}</h3>
              {previewTemplate.subject && (
                <p className="text-sm text-gray-500 mb-4">
                  <span className="font-medium">Subject:</span> {previewTemplate.subject}
                </p>
              )}
              <div 
                className="prose prose-sm max-w-none"
                dangerouslySetInnerHTML={{ __html: previewTemplate.body }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TemplatesPage;
