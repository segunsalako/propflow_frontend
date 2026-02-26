// Email Templates Management Component
// src/features/settings/EmailTemplates.tsx

import React, { useState, useEffect } from 'react';
import {
  Mail,
  Plus,
  Edit,
  Trash2,
  Copy,
  Eye,
  Code,
  Search,
  Filter,
  Loader2,
  Check,
  FileText,
  Tag,
  AlertTriangle,
  ChevronDown,
  Send
} from 'lucide-react';
import { format } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  body_html: string;
  body_text?: string;
  category: string;
  variables: string[];
  is_system: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

const templateCategories = [
  { id: 'all', label: 'All Templates' },
  { id: 'lease', label: 'Lease' },
  { id: 'payment', label: 'Payments' },
  { id: 'maintenance', label: 'Maintenance' },
  { id: 'application', label: 'Applications' },
  { id: 'notification', label: 'Notifications' },
  { id: 'marketing', label: 'Marketing' },
  { id: 'custom', label: 'Custom' }
];

const availableVariables = {
  tenant: ['tenant_name', 'tenant_email', 'tenant_phone'],
  property: ['property_name', 'property_address', 'unit_number'],
  lease: ['lease_start_date', 'lease_end_date', 'monthly_rent', 'security_deposit'],
  payment: ['payment_amount', 'payment_due_date', 'payment_method', 'balance_due'],
  maintenance: ['work_order_id', 'issue_description', 'scheduled_date', 'technician_name'],
  company: ['company_name', 'company_phone', 'company_email', 'company_address']
};

const emailTemplatesApi = {
  getTemplates: async (): Promise<EmailTemplate[]> => {
    const response = await apiClient.get('/email-templates');
    return response.data;
  },
  createTemplate: async (template: Partial<EmailTemplate>): Promise<EmailTemplate> => {
    const response = await apiClient.post('/email-templates', template);
    return response.data;
  },
  updateTemplate: async (id: string, template: Partial<EmailTemplate>): Promise<EmailTemplate> => {
    const response = await apiClient.patch(`/email-templates/${id}`, template);
    return response.data;
  },
  deleteTemplate: async (id: string): Promise<void> => {
    await apiClient.delete(`/email-templates/${id}`);
  },
  duplicateTemplate: async (id: string): Promise<EmailTemplate> => {
    const response = await apiClient.post(`/email-templates/${id}/duplicate`);
    return response.data;
  },
  sendTestEmail: async (id: string, email: string): Promise<void> => {
    await apiClient.post(`/email-templates/${id}/test`, { email });
  }
};

export const EmailTemplates: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [templates, setTemplates] = useState<EmailTemplate[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showEditor, setShowEditor] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<EmailTemplate | null>(null);
  const [previewTemplate, setPreviewTemplate] = useState<EmailTemplate | null>(null);

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    try {
      setLoading(true);
      const data = await emailTemplatesApi.getTemplates();
      setTemplates(data);
    } catch (error) {
      showToast('Failed to load email templates', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (template: EmailTemplate) => {
    if (template.is_system) {
      showToast('System templates cannot be deleted', 'error');
      return;
    }
    
    if (!confirm(`Delete template "${template.name}"?`)) return;

    try {
      await emailTemplatesApi.deleteTemplate(template.id);
      setTemplates(prev => prev.filter(t => t.id !== template.id));
      showToast('Template deleted', 'success');
    } catch (error) {
      showToast('Failed to delete template', 'error');
    }
  };

  const handleDuplicate = async (template: EmailTemplate) => {
    try {
      const newTemplate = await emailTemplatesApi.duplicateTemplate(template.id);
      setTemplates(prev => [...prev, newTemplate]);
      showToast('Template duplicated', 'success');
    } catch (error) {
      showToast('Failed to duplicate template', 'error');
    }
  };

  const handleToggleActive = async (template: EmailTemplate) => {
    try {
      await emailTemplatesApi.updateTemplate(template.id, { is_active: !template.is_active });
      setTemplates(prev => prev.map(t => 
        t.id === template.id ? { ...t, is_active: !t.is_active } : t
      ));
    } catch (error) {
      showToast('Failed to update template', 'error');
    }
  };

  const filteredTemplates = templates.filter(template => {
    const matchesCategory = selectedCategory === 'all' || template.category === selectedCategory;
    const matchesSearch = 
      template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.subject.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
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
          <h2 className="text-xl font-bold text-gray-900">Email Templates</h2>
          <p className="text-gray-500 mt-1">Customize email communications sent to tenants and vendors</p>
        </div>
        <button
          onClick={() => {
            setEditingTemplate(null);
            setShowEditor(true);
          }}
          className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
        >
          <Plus size={18} />
          New Template
        </button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4">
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
          {templateCategories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition ${
                selectedCategory === cat.id
                  ? 'bg-violet-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-2 gap-4">
        {filteredTemplates.map(template => (
          <div
            key={template.id}
            className={`bg-white rounded-xl shadow-sm overflow-hidden ${
              !template.is_active ? 'opacity-60' : ''
            }`}
          >
            <div className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-violet-100 rounded-lg">
                    <Mail className="text-violet-600" size={20} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-gray-900">{template.name}</h3>
                      {template.is_system && (
                        <Badge className="bg-blue-100 text-blue-700" size="sm">System</Badge>
                      )}
                    </div>
                    <p className="text-sm text-gray-500 mt-1">{template.subject}</p>
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={template.is_active}
                    onChange={() => handleToggleActive(template)}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-violet-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-violet-600"></div>
                </label>
              </div>

              {/* Variables */}
              {template.variables.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1">
                  {template.variables.slice(0, 5).map(variable => (
                    <code
                      key={variable}
                      className="px-2 py-0.5 bg-gray-100 rounded text-xs text-gray-600"
                    >
                      {`{{${variable}}}`}
                    </code>
                  ))}
                  {template.variables.length > 5 && (
                    <span className="text-xs text-gray-400">
                      +{template.variables.length - 5} more
                    </span>
                  )}
                </div>
              )}

              {/* Category & Date */}
              <div className="mt-4 flex items-center justify-between text-sm">
                <Badge variant="secondary" size="sm" className="capitalize">
                  {template.category}
                </Badge>
                <span className="text-gray-400">
                  Updated {format(new Date(template.updated_at), 'MMM d, yyyy')}
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="px-6 py-3 bg-gray-50 border-t flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPreviewTemplate(template)}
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
                {!template.is_system && (
                  <button
                    onClick={() => handleDelete(template)}
                    className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                    title="Delete"
                  >
                    <Trash2 size={18} />
                  </button>
                )}
              </div>
              <TestEmailButton templateId={template.id} />
            </div>
          </div>
        ))}
      </div>

      {filteredTemplates.length === 0 && (
        <div className="text-center py-12 bg-white rounded-xl shadow-sm">
          <Mail className="mx-auto text-gray-300 mb-4" size={48} />
          <h3 className="font-semibold text-gray-900">No Templates Found</h3>
          <p className="text-gray-500 mt-1">No templates match your search criteria</p>
        </div>
      )}

      {/* Editor Modal */}
      <TemplateEditorModal
        isOpen={showEditor}
        onClose={() => {
          setShowEditor(false);
          setEditingTemplate(null);
        }}
        template={editingTemplate}
        onSave={() => {
          setShowEditor(false);
          setEditingTemplate(null);
          loadTemplates();
        }}
      />

      {/* Preview Modal */}
      {previewTemplate && (
        <TemplatePreviewModal
          template={previewTemplate}
          onClose={() => setPreviewTemplate(null)}
        />
      )}
    </div>
  );
};

// Test Email Button
const TestEmailButton: React.FC<{ templateId: string }> = ({ templateId }) => {
  const { showToast } = useToast();
  const [sending, setSending] = useState(false);

  const handleSendTest = async () => {
    const email = prompt('Enter email address for test:');
    if (!email) return;

    try {
      setSending(true);
      await emailTemplatesApi.sendTestEmail(templateId, email);
      showToast('Test email sent', 'success');
    } catch (error) {
      showToast('Failed to send test email', 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <button
      onClick={handleSendTest}
      disabled={sending}
      className="text-sm text-violet-600 hover:text-violet-700 flex items-center gap-1"
    >
      {sending ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
      Send Test
    </button>
  );
};

// Template Editor Modal
interface TemplateEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  template: EmailTemplate | null;
  onSave: () => void;
}

const TemplateEditorModal: React.FC<TemplateEditorModalProps> = ({
  isOpen,
  onClose,
  template,
  onSave
}) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'visual' | 'html'>('visual');
  const [formData, setFormData] = useState({
    name: '',
    subject: '',
    body_html: '',
    category: 'custom'
  });

  useEffect(() => {
    if (template) {
      setFormData({
        name: template.name,
        subject: template.subject,
        body_html: template.body_html,
        category: template.category
      });
    } else {
      setFormData({
        name: '',
        subject: '',
        body_html: getDefaultTemplate(),
        category: 'custom'
      });
    }
  }, [template]);

  const getDefaultTemplate = () => `<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: #7c3aed; color: white; padding: 20px; text-align: center; }
    .content { padding: 20px; background: #f9fafb; }
    .footer { padding: 20px; text-align: center; color: #666; font-size: 12px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>{{company_name}}</h1>
    </div>
    <div class="content">
      <p>Hello {{tenant_name}},</p>
      <p>Your email content here...</p>
    </div>
    <div class="footer">
      <p>{{company_name}} | {{company_address}}</p>
    </div>
  </div>
</body>
</html>`;

  const insertVariable = (variable: string) => {
    const variableText = `{{${variable}}}`;
    setFormData(prev => ({
      ...prev,
      body_html: prev.body_html + variableText
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      if (template) {
        await emailTemplatesApi.updateTemplate(template.id, formData);
        showToast('Template updated', 'success');
      } else {
        await emailTemplatesApi.createTemplate(formData);
        showToast('Template created', 'success');
      }
      onSave();
    } catch (error) {
      showToast('Failed to save template', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={template ? 'Edit Template' : 'Create Template'} size="xl">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Template Name
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              placeholder="e.g., Welcome Email"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Category
            </label>
            <select
              value={formData.category}
              onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              {templateCategories.filter(c => c.id !== 'all').map(cat => (
                <option key={cat.id} value={cat.id}>{cat.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Email Subject
          </label>
          <input
            type="text"
            value={formData.subject}
            onChange={(e) => setFormData(prev => ({ ...prev, subject: e.target.value }))}
            placeholder="e.g., Welcome to {{property_name}}"
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        {/* Variables Quick Insert */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Insert Variables
          </label>
          <div className="flex flex-wrap gap-2 p-3 bg-gray-50 rounded-lg max-h-32 overflow-y-auto">
            {Object.entries(availableVariables).map(([group, vars]) => (
              <React.Fragment key={group}>
                {vars.map(variable => (
                  <button
                    key={variable}
                    type="button"
                    onClick={() => insertVariable(variable)}
                    className="px-2 py-1 bg-white border rounded text-xs font-mono hover:bg-violet-50 hover:border-violet-300"
                  >
                    {`{{${variable}}}`}
                  </button>
                ))}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Editor Tabs */}
        <div>
          <div className="flex items-center gap-2 border-b mb-3">
            <button
              type="button"
              onClick={() => setActiveTab('visual')}
              className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition ${
                activeTab === 'visual'
                  ? 'border-violet-600 text-violet-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <Eye size={16} className="inline mr-1" />
              Visual
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('html')}
              className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition ${
                activeTab === 'html'
                  ? 'border-violet-600 text-violet-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <Code size={16} className="inline mr-1" />
              HTML
            </button>
          </div>

          {activeTab === 'html' ? (
            <textarea
              value={formData.body_html}
              onChange={(e) => setFormData(prev => ({ ...prev, body_html: e.target.value }))}
              rows={15}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono text-sm focus:ring-2 focus:ring-violet-500"
            />
          ) : (
            <div 
              className="border rounded-lg p-4 min-h-[300px] bg-white overflow-auto"
              dangerouslySetInnerHTML={{ __html: formData.body_html }}
            />
          )}
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t">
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
            {template ? 'Save Changes' : 'Create Template'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

// Template Preview Modal
interface TemplatePreviewModalProps {
  template: EmailTemplate;
  onClose: () => void;
}

const TemplatePreviewModal: React.FC<TemplatePreviewModalProps> = ({
  template,
  onClose
}) => {
  // Replace variables with sample data
  const sampleData: Record<string, string> = {
    tenant_name: 'John Smith',
    tenant_email: 'john@example.com',
    property_name: 'Sunset Apartments',
    property_address: '123 Main St, Los Angeles, CA 90001',
    unit_number: '101',
    company_name: 'PropFlow Properties',
    company_email: 'contact@propflow.com',
    company_phone: '(555) 123-4567',
    company_address: '456 Business Ave, Los Angeles, CA 90001',
    monthly_rent: '$1,500',
    lease_start_date: 'January 1, 2026',
    lease_end_date: 'December 31, 2026'
  };

  let previewHtml = template.body_html;
  Object.entries(sampleData).forEach(([key, value]) => {
    previewHtml = previewHtml.replace(new RegExp(`{{${key}}}`, 'g'), value);
  });

  return (
    <Modal isOpen={true} onClose={onClose} title="Template Preview" size="lg">
      <div className="space-y-4">
        <div className="bg-gray-50 rounded-lg p-4">
          <p className="text-sm text-gray-500">Subject</p>
          <p className="font-medium text-gray-900">{template.subject}</p>
        </div>
        
        <div className="border rounded-lg overflow-hidden">
          <iframe
            srcDoc={previewHtml}
            className="w-full h-96"
            title="Email Preview"
          />
        </div>

        <div className="flex justify-end">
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

export default EmailTemplates;
