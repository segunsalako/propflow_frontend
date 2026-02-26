// Document Templates Library
// src/features/templates/DocumentTemplatesPage.tsx

import { useState, useEffect } from 'react';
import { PageHeader } from '../../components/layout/Layout';
import { Card, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Modal, ModalFooter } from '../../components/ui/Modal';
import { Tabs, TabList, Tab, TabPanel } from '../../components/ui/Tabs';
import { formatDate } from '../../lib/utils';

interface DocumentTemplate {
  id: string;
  name: string;
  description: string;
  category: 'lease' | 'notice' | 'letter' | 'agreement' | 'form' | 'disclosure' | 'report';
  file_type: 'docx' | 'pdf' | 'html';
  variables: string[];
  last_modified: string;
  modified_by: string;
  usage_count: number;
  is_system: boolean;
  status: 'active' | 'draft' | 'archived';
}

interface GeneratedDocument {
  id: string;
  template_name: string;
  generated_for: string;
  property_name?: string;
  unit?: string;
  created_at: string;
  created_by: string;
  status: 'draft' | 'sent' | 'signed' | 'void';
}

export function DocumentTemplatesPage() {
  const [activeTab, setActiveTab] = useState('templates');
  const [templates, setTemplates] = useState<DocumentTemplate[]>([]);
  const [generatedDocs, setGeneratedDocs] = useState<GeneratedDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<DocumentTemplate | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setTemplates([
        {
          id: '1',
          name: 'Standard Residential Lease',
          description: '12-month residential lease agreement with standard terms',
          category: 'lease',
          file_type: 'docx',
          variables: ['tenant_name', 'property_address', 'unit', 'rent_amount', 'lease_start', 'lease_end', 'security_deposit'],
          last_modified: '2025-11-15',
          modified_by: 'Jane Admin',
          usage_count: 156,
          is_system: true,
          status: 'active',
        },
        {
          id: '2',
          name: 'Month-to-Month Agreement',
          description: 'Month-to-month rental agreement',
          category: 'lease',
          file_type: 'docx',
          variables: ['tenant_name', 'property_address', 'rent_amount', 'start_date'],
          last_modified: '2025-10-01',
          modified_by: 'System',
          usage_count: 45,
          is_system: true,
          status: 'active',
        },
        {
          id: '3',
          name: '3-Day Notice to Pay or Quit',
          description: 'Notice for non-payment of rent',
          category: 'notice',
          file_type: 'pdf',
          variables: ['tenant_name', 'property_address', 'amount_due', 'due_date'],
          last_modified: '2025-09-20',
          modified_by: 'System',
          usage_count: 23,
          is_system: true,
          status: 'active',
        },
        {
          id: '4',
          name: '30-Day Notice to Vacate',
          description: 'Notice of lease termination',
          category: 'notice',
          file_type: 'pdf',
          variables: ['tenant_name', 'property_address', 'vacate_date'],
          last_modified: '2025-09-20',
          modified_by: 'System',
          usage_count: 18,
          is_system: true,
          status: 'active',
        },
        {
          id: '5',
          name: 'Rent Increase Notice',
          description: 'Notice of rent adjustment',
          category: 'notice',
          file_type: 'pdf',
          variables: ['tenant_name', 'property_address', 'current_rent', 'new_rent', 'effective_date'],
          last_modified: '2025-08-15',
          modified_by: 'System',
          usage_count: 67,
          is_system: true,
          status: 'active',
        },
        {
          id: '6',
          name: 'Pet Addendum',
          description: 'Pet policy addendum to lease',
          category: 'agreement',
          file_type: 'docx',
          variables: ['tenant_name', 'pet_type', 'pet_name', 'pet_breed', 'pet_deposit', 'pet_rent'],
          last_modified: '2025-07-01',
          modified_by: 'Jane Admin',
          usage_count: 34,
          is_system: false,
          status: 'active',
        },
        {
          id: '7',
          name: 'Lead Paint Disclosure',
          description: 'EPA-required lead paint disclosure form',
          category: 'disclosure',
          file_type: 'pdf',
          variables: ['tenant_name', 'property_address', 'property_year_built'],
          last_modified: '2025-01-01',
          modified_by: 'System',
          usage_count: 89,
          is_system: true,
          status: 'active',
        },
        {
          id: '8',
          name: 'Move-In/Move-Out Inspection',
          description: 'Property condition inspection checklist',
          category: 'form',
          file_type: 'pdf',
          variables: ['tenant_name', 'property_address', 'inspection_date', 'inspector_name'],
          last_modified: '2025-06-15',
          modified_by: 'System',
          usage_count: 112,
          is_system: true,
          status: 'active',
        },
        {
          id: '9',
          name: 'Maintenance Request Acknowledgment',
          description: 'Confirmation of maintenance request receipt',
          category: 'letter',
          file_type: 'html',
          variables: ['tenant_name', 'work_order_number', 'issue_description', 'scheduled_date'],
          last_modified: '2025-05-01',
          modified_by: 'Jane Admin',
          usage_count: 234,
          is_system: false,
          status: 'active',
        },
      ]);

      setGeneratedDocs([
        { id: '1', template_name: 'Standard Residential Lease', generated_for: 'John Smith', property_name: 'Sunset Apartments', unit: '101', created_at: '2024-08-25', created_by: 'Jane Admin', status: 'signed' },
        { id: '2', template_name: 'Rent Increase Notice', generated_for: 'Sarah Johnson', property_name: 'Sunset Apartments', unit: '203', created_at: '2026-01-10', created_by: 'Jane Admin', status: 'sent' },
        { id: '3', template_name: '3-Day Notice to Pay or Quit', generated_for: 'Tom Wilson', property_name: 'Sunset Apartments', unit: '305', created_at: '2026-01-08', created_by: 'Jane Admin', status: 'sent' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getCategoryIcon = (category: DocumentTemplate['category']) => {
    const icons: Record<string, string> = {
      lease: '📋',
      notice: '📬',
      letter: '✉️',
      agreement: '🤝',
      form: '📝',
      disclosure: '⚖️',
      report: '📊',
    };
    return icons[category];
  };

  const activeTemplates = templates.filter(t => t.status === 'active').length;
  const customTemplates = templates.filter(t => !t.is_system).length;
  const totalUsage = templates.reduce((sum, t) => sum + t.usage_count, 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Document Templates"
        description="Manage and generate documents from templates"
        actions={
          <Button onClick={() => setShowTemplateModal(true)}>
            + Create Template
          </Button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Card className="text-center">
          <p className="text-sm text-gray-500">Active Templates</p>
          <p className="text-2xl font-bold">{activeTemplates}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">System Templates</p>
          <p className="text-2xl font-bold">{templates.filter(t => t.is_system).length}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Custom Templates</p>
          <p className="text-2xl font-bold text-blue-600">{customTemplates}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Total Documents Generated</p>
          <p className="text-2xl font-bold">{totalUsage}</p>
        </Card>
      </div>

      <Tabs value={activeTab} onChange={setActiveTab}>
        <TabList>
          <Tab value="templates">All Templates</Tab>
          <Tab value="generated">Generated Documents</Tab>
          <Tab value="merge_fields">Merge Fields</Tab>
        </TabList>

        {/* Templates Tab */}
        <TabPanel value="templates">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {templates.map((template) => (
              <Card key={template.id} className="hover:border-blue-300 transition-colors">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{getCategoryIcon(template.category)}</span>
                    <div>
                      <h4 className="font-semibold">{template.name}</h4>
                      <div className="flex gap-2 mt-1">
                        <Badge variant={template.is_system ? 'info' : 'success'} size="sm">
                          {template.is_system ? 'System' : 'Custom'}
                        </Badge>
                        <Badge variant="gray" size="sm">{template.file_type.toUpperCase()}</Badge>
                      </div>
                    </div>
                  </div>
                </div>
                
                <p className="text-sm text-gray-500 mb-3">{template.description}</p>
                
                <div className="flex items-center gap-4 text-xs text-gray-400 mb-3">
                  <span>Used {template.usage_count} times</span>
                  <span>Modified {formatDate(template.last_modified)}</span>
                </div>

                <div className="flex flex-wrap gap-1 mb-4">
                  {template.variables.slice(0, 4).map((variable) => (
                    <span key={variable} className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded">
                      {`{{${variable}}}`}
                    </span>
                  ))}
                  {template.variables.length > 4 && (
                    <span className="text-xs bg-gray-100 px-2 py-0.5 rounded">+{template.variables.length - 4}</span>
                  )}
                </div>

                <div className="flex gap-2 pt-3 border-t">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="flex-1"
                    onClick={() => {
                      setSelectedTemplate(template);
                      setShowGenerateModal(true);
                    }}
                  >
                    Generate
                  </Button>
                  <Button variant="outline" size="sm" className="flex-1">Preview</Button>
                  {!template.is_system && (
                    <Button variant="ghost" size="sm">Edit</Button>
                  )}
                </div>
              </Card>
            ))}

            {/* Create New Card */}
            <Card 
              className="border-dashed flex items-center justify-center min-h-[250px] cursor-pointer hover:border-blue-300"
              onClick={() => setShowTemplateModal(true)}
            >
              <div className="text-center text-gray-400">
                <p className="text-4xl mb-2">+</p>
                <p className="font-medium">Create Custom Template</p>
              </div>
            </Card>
          </div>
        </TabPanel>

        {/* Generated Documents Tab */}
        <TabPanel value="generated">
          <Card>
            <CardHeader 
              title="Recently Generated Documents"
              action={
                <div className="flex gap-2">
                  <Input type="date" className="w-36" />
                  <Select
                    options={[
                      { value: 'all', label: 'All Status' },
                      { value: 'draft', label: 'Draft' },
                      { value: 'sent', label: 'Sent' },
                      { value: 'signed', label: 'Signed' },
                    ]}
                    className="w-32"
                  />
                </div>
              }
            />
            <table className="w-full">
              <thead>
                <tr className="text-left border-b">
                  <th className="py-3 px-4">Document</th>
                  <th className="py-3 px-4">Generated For</th>
                  <th className="py-3 px-4">Property / Unit</th>
                  <th className="py-3 px-4">Created</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4"></th>
                </tr>
              </thead>
              <tbody>
                {generatedDocs.map((doc) => (
                  <tr key={doc.id} className="border-b hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium">{doc.template_name}</td>
                    <td className="py-3 px-4">{doc.generated_for}</td>
                    <td className="py-3 px-4">
                      {doc.property_name && (
                        <span>{doc.property_name} {doc.unit && `- Unit ${doc.unit}`}</span>
                      )}
                    </td>
                    <td className="py-3 px-4">{formatDate(doc.created_at)}</td>
                    <td className="py-3 px-4">
                      <Badge variant={
                        doc.status === 'signed' ? 'success' :
                        doc.status === 'sent' ? 'info' :
                        doc.status === 'draft' ? 'gray' : 'danger'
                      }>
                        {doc.status}
                      </Badge>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex gap-1">
                        <Button variant="ghost" size="sm">View</Button>
                        <Button variant="ghost" size="sm">Download</Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </TabPanel>

        {/* Merge Fields Tab */}
        <TabPanel value="merge_fields">
          <Card>
            <CardHeader title="Available Merge Fields" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { group: 'Tenant', fields: ['tenant_name', 'tenant_email', 'tenant_phone', 'tenant_ssn_last4'] },
                { group: 'Property', fields: ['property_name', 'property_address', 'property_city', 'property_state', 'property_zip'] },
                { group: 'Unit', fields: ['unit_number', 'unit_bedrooms', 'unit_bathrooms', 'unit_sqft'] },
                { group: 'Lease', fields: ['lease_start', 'lease_end', 'rent_amount', 'security_deposit', 'lease_term'] },
                { group: 'Payment', fields: ['amount_due', 'due_date', 'payment_date', 'balance'] },
                { group: 'Company', fields: ['company_name', 'company_address', 'company_phone', 'company_email'] },
              ].map((group) => (
                <div key={group.group} className="border rounded-lg p-4">
                  <h4 className="font-medium mb-3">{group.group}</h4>
                  <div className="space-y-1">
                    {group.fields.map((field) => (
                      <div key={field} className="flex items-center justify-between text-sm">
                        <code className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded">{`{{${field}}}`}</code>
                        <Button variant="ghost" size="sm">Copy</Button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </TabPanel>
      </Tabs>

      {/* Create Template Modal */}
      <Modal 
        isOpen={showTemplateModal} 
        onClose={() => setShowTemplateModal(false)}
        title="Create Document Template"
        size="lg"
      >
        <div className="space-y-4">
          <Input label="Template Name *" placeholder="e.g., Custom Lease Addendum" />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea className="w-full p-2 border rounded-lg" rows={2} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Category *"
              options={[
                { value: 'lease', label: '📋 Lease' },
                { value: 'notice', label: '📬 Notice' },
                { value: 'letter', label: '✉️ Letter' },
                { value: 'agreement', label: '🤝 Agreement' },
                { value: 'form', label: '📝 Form' },
                { value: 'disclosure', label: '⚖️ Disclosure' },
              ]}
            />
            <Select
              label="File Type *"
              options={[
                { value: 'docx', label: 'Word Document (.docx)' },
                { value: 'pdf', label: 'PDF' },
                { value: 'html', label: 'HTML Template' },
              ]}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Upload Template File</label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
              <p className="text-gray-500">Drop file here or click to upload</p>
              <p className="text-xs text-gray-400 mt-1">Supports .docx, .pdf, .html</p>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Merge Fields Used</label>
            <p className="text-sm text-gray-500">Fields will be detected automatically from the uploaded template</p>
          </div>
          <ModalFooter>
            <Button variant="outline" onClick={() => setShowTemplateModal(false)}>Cancel</Button>
            <Button>Create Template</Button>
          </ModalFooter>
        </div>
      </Modal>

      {/* Generate Document Modal */}
      <Modal 
        isOpen={showGenerateModal} 
        onClose={() => { setShowGenerateModal(false); setSelectedTemplate(null); }}
        title="Generate Document"
      >
        {selectedTemplate && (
          <div className="space-y-4">
            <div className="p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-2">
                <span className="text-xl">{getCategoryIcon(selectedTemplate.category)}</span>
                <div>
                  <h4 className="font-medium">{selectedTemplate.name}</h4>
                  <p className="text-sm text-gray-500">{selectedTemplate.description}</p>
                </div>
              </div>
            </div>

            <Select
              label="Generate For *"
              options={[
                { value: '', label: 'Select tenant...' },
                { value: '1', label: 'John Smith - Sunset Apt 101' },
                { value: '2', label: 'Sarah Johnson - Sunset Apt 203' },
                { value: '3', label: 'Mike Brown - Parkview 105' },
              ]}
            />

            <div className="border-t pt-4">
              <h4 className="font-medium mb-3">Merge Fields</h4>
              <div className="space-y-3">
                {selectedTemplate.variables.slice(0, 5).map((variable) => (
                  <Input 
                    key={variable} 
                    label={variable.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    placeholder={`Enter ${variable.replace(/_/g, ' ')}`}
                  />
                ))}
              </div>
              {selectedTemplate.variables.length > 5 && (
                <p className="text-sm text-gray-500 mt-2">+ {selectedTemplate.variables.length - 5} more fields (auto-populated from tenant data)</p>
              )}
            </div>

            <ModalFooter>
              <Button variant="outline" onClick={() => { setShowGenerateModal(false); setSelectedTemplate(null); }}>Cancel</Button>
              <Button variant="outline">Preview</Button>
              <Button>Generate & Download</Button>
            </ModalFooter>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default DocumentTemplatesPage;
