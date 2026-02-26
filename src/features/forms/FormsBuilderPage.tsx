// Custom Forms Builder
// src/features/forms/FormsBuilderPage.tsx

import { useState, useEffect } from 'react';
import { PageHeader } from '../../components/layout/Layout';
import { Card, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Modal, ModalFooter } from '../../components/ui/Modal';
import { Table, TableHead, TableRow, TableHeader, TableBody, TableCell } from '../../components/ui/Table';
import { Tabs, TabList, Tab, TabPanel } from '../../components/ui/Tabs';
import { formatDate, formatRelativeTime } from '../../lib/utils';

interface FormTemplate {
  id: string;
  name: string;
  description: string;
  category: 'application' | 'maintenance' | 'inspection' | 'lease' | 'survey' | 'other';
  fields: FormField[];
  status: 'draft' | 'active' | 'archived';
  responses_count: number;
  created_at: string;
  updated_at: string;
  created_by: string;
}

interface FormField {
  id: string;
  type: 'text' | 'textarea' | 'number' | 'email' | 'phone' | 'date' | 'select' | 'radio' | 'checkbox' | 'file' | 'signature';
  label: string;
  placeholder?: string;
  required: boolean;
  options?: string[];
  validation?: string;
}

interface FormResponse {
  id: string;
  form_id: string;
  form_name: string;
  submitted_by: string;
  submitted_at: string;
  property_name?: string;
  unit?: string;
  status: 'new' | 'reviewed' | 'processed';
  data: Record<string, any>;
}

export function FormsBuilderPage() {
  const [activeTab, setActiveTab] = useState('templates');
  const [templates, setTemplates] = useState<FormTemplate[]>([]);
  const [responses, setResponses] = useState<FormResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [showBuilderModal, setShowBuilderModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<FormTemplate | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setTemplates([
        {
          id: '1',
          name: 'Maintenance Request',
          description: 'Submit maintenance and repair requests',
          category: 'maintenance',
          fields: [
            { id: '1', type: 'select', label: 'Issue Type', required: true, options: ['Plumbing', 'Electrical', 'HVAC', 'Appliance', 'Other'] },
            { id: '2', type: 'select', label: 'Priority', required: true, options: ['Emergency', 'Urgent', 'Normal', 'Low'] },
            { id: '3', type: 'textarea', label: 'Description', required: true, placeholder: 'Describe the issue in detail...' },
            { id: '4', type: 'checkbox', label: 'Permission to Enter', required: true, options: ['I give permission to enter my unit'] },
            { id: '5', type: 'file', label: 'Photos', required: false },
          ],
          status: 'active',
          responses_count: 156,
          created_at: '2025-01-15',
          updated_at: '2025-06-01',
          created_by: 'System',
        },
        {
          id: '2',
          name: 'Move-Out Checklist',
          description: 'Tenant move-out inspection form',
          category: 'inspection',
          fields: [
            { id: '1', type: 'date', label: 'Move-Out Date', required: true },
            { id: '2', type: 'text', label: 'Forwarding Address', required: true },
            { id: '3', type: 'select', label: 'Keys Returned', required: true, options: ['Yes', 'No'] },
            { id: '4', type: 'textarea', label: 'Condition Notes', required: false },
            { id: '5', type: 'signature', label: 'Tenant Signature', required: true },
          ],
          status: 'active',
          responses_count: 24,
          created_at: '2025-03-01',
          updated_at: '2025-10-15',
          created_by: 'Jane Admin',
        },
        {
          id: '3',
          name: 'Tenant Satisfaction Survey',
          description: 'Annual tenant satisfaction questionnaire',
          category: 'survey',
          fields: [
            { id: '1', type: 'radio', label: 'Overall Satisfaction', required: true, options: ['Very Satisfied', 'Satisfied', 'Neutral', 'Dissatisfied', 'Very Dissatisfied'] },
            { id: '2', type: 'radio', label: 'Maintenance Response', required: true, options: ['Excellent', 'Good', 'Fair', 'Poor'] },
            { id: '3', type: 'radio', label: 'Property Condition', required: true, options: ['Excellent', 'Good', 'Fair', 'Poor'] },
            { id: '4', type: 'textarea', label: 'Comments/Suggestions', required: false },
            { id: '5', type: 'radio', label: 'Would you recommend us?', required: true, options: ['Yes', 'No', 'Maybe'] },
          ],
          status: 'active',
          responses_count: 89,
          created_at: '2025-06-01',
          updated_at: '2025-12-01',
          created_by: 'Jane Admin',
        },
        {
          id: '4',
          name: 'Pet Registration',
          description: 'Register pets living in the unit',
          category: 'other',
          fields: [
            { id: '1', type: 'text', label: 'Pet Name', required: true },
            { id: '2', type: 'select', label: 'Pet Type', required: true, options: ['Dog', 'Cat', 'Bird', 'Fish', 'Other'] },
            { id: '3', type: 'text', label: 'Breed', required: true },
            { id: '4', type: 'number', label: 'Weight (lbs)', required: true },
            { id: '5', type: 'file', label: 'Vaccination Records', required: true },
            { id: '6', type: 'file', label: 'Pet Photo', required: false },
          ],
          status: 'active',
          responses_count: 38,
          created_at: '2025-04-15',
          updated_at: '2025-09-01',
          created_by: 'System',
        },
        {
          id: '5',
          name: 'Guest Registration (Draft)',
          description: 'Extended guest stay notification',
          category: 'other',
          fields: [
            { id: '1', type: 'text', label: 'Guest Name', required: true },
            { id: '2', type: 'date', label: 'Arrival Date', required: true },
            { id: '3', type: 'date', label: 'Departure Date', required: true },
            { id: '4', type: 'text', label: 'Relationship', required: false },
          ],
          status: 'draft',
          responses_count: 0,
          created_at: '2026-01-10',
          updated_at: '2026-01-10',
          created_by: 'Jane Admin',
        },
      ]);

      setResponses([
        { id: '1', form_id: '1', form_name: 'Maintenance Request', submitted_by: 'John Smith', submitted_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), property_name: 'Sunset Apartments', unit: '101', status: 'new', data: { issue_type: 'Plumbing', priority: 'Normal', description: 'Leaky faucet in bathroom' } },
        { id: '2', form_id: '3', form_name: 'Tenant Satisfaction Survey', submitted_by: 'Sarah Johnson', submitted_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), property_name: 'Sunset Apartments', unit: '203', status: 'reviewed', data: { overall: 'Satisfied', maintenance: 'Good' } },
        { id: '3', form_id: '4', form_name: 'Pet Registration', submitted_by: 'Mike Brown', submitted_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), property_name: 'Parkview Residences', unit: '105', status: 'processed', data: { pet_name: 'Buddy', pet_type: 'Dog', breed: 'Labrador' } },
        { id: '4', form_id: '1', form_name: 'Maintenance Request', submitted_by: 'Emily Chen', submitted_at: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(), property_name: 'Downtown Lofts', unit: '401', status: 'new', data: { issue_type: 'HVAC', priority: 'Urgent', description: 'AC not cooling' } },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getCategoryIcon = (category: FormTemplate['category']) => {
    const icons: Record<string, string> = {
      application: '📝',
      maintenance: '🔧',
      inspection: '🔍',
      lease: '📄',
      survey: '📊',
      other: '📋',
    };
    return icons[category];
  };

  const getFieldIcon = (type: FormField['type']) => {
    const icons: Record<string, string> = {
      text: 'Aa',
      textarea: '¶',
      number: '#',
      email: '@',
      phone: '📱',
      date: '📅',
      select: '▼',
      radio: '◉',
      checkbox: '☑',
      file: '📎',
      signature: '✍️',
    };
    return icons[type];
  };

  const activeTemplates = templates.filter(t => t.status === 'active').length;
  const newResponses = responses.filter(r => r.status === 'new').length;
  const totalResponses = templates.reduce((sum, t) => sum + t.responses_count, 0);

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
        title="Forms Builder"
        description="Create and manage custom forms"
        actions={
          <Button onClick={() => setShowBuilderModal(true)}>
            + Create Form
          </Button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Card className="text-center">
          <p className="text-sm text-gray-500">Active Forms</p>
          <p className="text-2xl font-bold">{activeTemplates}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">New Responses</p>
          <p className="text-2xl font-bold text-blue-600">{newResponses}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Total Responses</p>
          <p className="text-2xl font-bold">{totalResponses}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Draft Forms</p>
          <p className="text-2xl font-bold text-gray-500">{templates.filter(t => t.status === 'draft').length}</p>
        </Card>
      </div>

      <Tabs value={activeTab} onChange={setActiveTab}>
        <TabList>
          <Tab value="templates">Form Templates</Tab>
          <Tab value="responses">Responses ({newResponses} new)</Tab>
          <Tab value="library">Template Library</Tab>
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
                      <Badge variant={template.status === 'active' ? 'success' : template.status === 'draft' ? 'gray' : 'warning'} size="sm">
                        {template.status}
                      </Badge>
                    </div>
                  </div>
                </div>
                
                <p className="text-sm text-gray-500 mb-3">{template.description}</p>
                
                <div className="flex items-center gap-4 text-sm text-gray-400 mb-3">
                  <span>{template.fields.length} fields</span>
                  <span>{template.responses_count} responses</span>
                </div>

                <div className="flex flex-wrap gap-1 mb-4">
                  {template.fields.slice(0, 4).map((field) => (
                    <span key={field.id} className="text-xs bg-gray-100 px-2 py-1 rounded">
                      {field.label}
                    </span>
                  ))}
                  {template.fields.length > 4 && (
                    <span className="text-xs bg-gray-100 px-2 py-1 rounded">+{template.fields.length - 4} more</span>
                  )}
                </div>

                <div className="flex gap-2 pt-3 border-t">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="flex-1"
                    onClick={() => {
                      setSelectedTemplate(template);
                      setShowPreviewModal(true);
                    }}
                  >
                    Preview
                  </Button>
                  <Button variant="outline" size="sm" className="flex-1">Edit</Button>
                  <Button variant="ghost" size="sm">⋯</Button>
                </div>
              </Card>
            ))}

            {/* Create New Card */}
            <Card 
              className="border-dashed flex items-center justify-center min-h-[250px] cursor-pointer hover:border-blue-300"
              onClick={() => setShowBuilderModal(true)}
            >
              <div className="text-center text-gray-400">
                <p className="text-4xl mb-2">+</p>
                <p className="font-medium">Create New Form</p>
              </div>
            </Card>
          </div>
        </TabPanel>

        {/* Responses Tab */}
        <TabPanel value="responses">
          <Card>
            <CardHeader 
              title="Form Responses"
              action={
                <div className="flex gap-2">
                  <Select
                    options={[
                      { value: 'all', label: 'All Forms' },
                      ...templates.map(t => ({ value: t.id, label: t.name }))
                    ]}
                    className="w-48"
                  />
                  <Select
                    options={[
                      { value: 'all', label: 'All Status' },
                      { value: 'new', label: 'New' },
                      { value: 'reviewed', label: 'Reviewed' },
                      { value: 'processed', label: 'Processed' },
                    ]}
                    className="w-32"
                  />
                </div>
              }
            />
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Form</TableHeader>
                  <TableHeader>Submitted By</TableHeader>
                  <TableHeader>Property / Unit</TableHeader>
                  <TableHeader>Submitted</TableHeader>
                  <TableHeader>Status</TableHeader>
                  <TableHeader></TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {responses.map((response) => (
                  <TableRow key={response.id} className={response.status === 'new' ? 'bg-blue-50' : ''}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span>{getCategoryIcon(templates.find(t => t.id === response.form_id)?.category || 'other')}</span>
                        <span className="font-medium">{response.form_name}</span>
                      </div>
                    </TableCell>
                    <TableCell>{response.submitted_by}</TableCell>
                    <TableCell>
                      {response.property_name && (
                        <div>
                          <p>{response.property_name}</p>
                          {response.unit && <p className="text-sm text-gray-500">Unit {response.unit}</p>}
                        </div>
                      )}
                    </TableCell>
                    <TableCell>{formatRelativeTime(response.submitted_at)}</TableCell>
                    <TableCell>
                      <Badge variant={
                        response.status === 'new' ? 'info' :
                        response.status === 'reviewed' ? 'warning' : 'success'
                      }>
                        {response.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button variant="outline" size="sm">View</Button>
                        {response.status === 'new' && (
                          <Button variant="ghost" size="sm">Mark Reviewed</Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabPanel>

        {/* Library Tab */}
        <TabPanel value="library">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { name: 'Rental Application', category: 'application', desc: 'Comprehensive rental application with background check authorization', fields: 15 },
              { name: 'Emergency Contact', category: 'other', desc: 'Collect emergency contact information from tenants', fields: 6 },
              { name: 'Move-In Inspection', category: 'inspection', desc: 'Document unit condition at move-in', fields: 20 },
              { name: 'Lease Addendum', category: 'lease', desc: 'Add custom terms to existing lease', fields: 5 },
              { name: 'Vehicle Registration', category: 'other', desc: 'Register vehicles for parking permits', fields: 7 },
              { name: 'HOA Violation Report', category: 'other', desc: 'Report community rule violations', fields: 8 },
            ].map((template) => (
              <Card key={template.name} className="hover:border-blue-300">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xl">{getCategoryIcon(template.category as any)}</span>
                  <h4 className="font-semibold">{template.name}</h4>
                </div>
                <p className="text-sm text-gray-500 mb-3">{template.desc}</p>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-400">{template.fields} fields</span>
                  <Button variant="outline" size="sm">Use Template</Button>
                </div>
              </Card>
            ))}
          </div>
        </TabPanel>
      </Tabs>

      {/* Form Builder Modal */}
      <Modal 
        isOpen={showBuilderModal} 
        onClose={() => setShowBuilderModal(false)}
        title="Create New Form"
        size="lg"
      >
        <div className="space-y-4">
          <Input label="Form Name *" placeholder="e.g., Maintenance Request" />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea className="w-full p-2 border rounded-lg" rows={2} placeholder="Describe the purpose of this form..." />
          </div>
          <Select
            label="Category *"
            options={[
              { value: 'maintenance', label: '🔧 Maintenance' },
              { value: 'inspection', label: '🔍 Inspection' },
              { value: 'application', label: '📝 Application' },
              { value: 'lease', label: '📄 Lease' },
              { value: 'survey', label: '📊 Survey' },
              { value: 'other', label: '📋 Other' },
            ]}
          />

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-gray-700">Form Fields</label>
              <Button variant="outline" size="sm">+ Add Field</Button>
            </div>
            <div className="border rounded-lg p-4 bg-gray-50 min-h-[200px]">
              <div className="space-y-2">
                <div className="flex items-center gap-2 p-2 bg-white rounded border">
                  <span className="text-gray-400">⋮⋮</span>
                  <span className="bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded">Aa Text</span>
                  <span className="flex-1">Field Name</span>
                  <input type="checkbox" className="rounded" />
                  <span className="text-xs text-gray-500">Required</span>
                  <Button variant="ghost" size="sm">✕</Button>
                </div>
                <p className="text-center text-gray-400 py-4">
                  Drag and drop fields here or click "Add Field" to build your form
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <p className="text-sm text-gray-500 w-full">Quick add:</p>
            {['Text', 'Textarea', 'Number', 'Email', 'Date', 'Select', 'Checkbox', 'File', 'Signature'].map((type) => (
              <button
                key={type}
                className="text-xs px-2 py-1 border rounded hover:bg-gray-50"
              >
                {type}
              </button>
            ))}
          </div>

          <ModalFooter>
            <Button variant="outline" onClick={() => setShowBuilderModal(false)}>Cancel</Button>
            <Button variant="outline">Save as Draft</Button>
            <Button>Create & Publish</Button>
          </ModalFooter>
        </div>
      </Modal>

      {/* Preview Modal */}
      <Modal 
        isOpen={showPreviewModal} 
        onClose={() => { setShowPreviewModal(false); setSelectedTemplate(null); }}
        title={selectedTemplate?.name || 'Form Preview'}
        size="lg"
      >
        {selectedTemplate && (
          <div className="space-y-4">
            <p className="text-gray-500">{selectedTemplate.description}</p>
            
            <div className="border rounded-lg p-4 space-y-4">
              {selectedTemplate.fields.map((field) => (
                <div key={field.id}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {field.label} {field.required && <span className="text-red-500">*</span>}
                  </label>
                  {field.type === 'text' && <Input placeholder={field.placeholder} />}
                  {field.type === 'textarea' && <textarea className="w-full p-2 border rounded-lg" rows={3} placeholder={field.placeholder} />}
                  {field.type === 'number' && <Input type="number" />}
                  {field.type === 'email' && <Input type="email" />}
                  {field.type === 'date' && <Input type="date" />}
                  {field.type === 'select' && (
                    <Select options={field.options?.map(o => ({ value: o, label: o })) || []} />
                  )}
                  {field.type === 'radio' && (
                    <div className="space-y-2">
                      {field.options?.map((option) => (
                        <label key={option} className="flex items-center gap-2">
                          <input type="radio" name={field.id} />
                          <span className="text-sm">{option}</span>
                        </label>
                      ))}
                    </div>
                  )}
                  {field.type === 'checkbox' && (
                    <div className="space-y-2">
                      {field.options?.map((option) => (
                        <label key={option} className="flex items-center gap-2">
                          <input type="checkbox" className="rounded" />
                          <span className="text-sm">{option}</span>
                        </label>
                      ))}
                    </div>
                  )}
                  {field.type === 'file' && (
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                      <p className="text-sm text-gray-500">Click or drag files here</p>
                    </div>
                  )}
                  {field.type === 'signature' && (
                    <div className="border rounded-lg p-8 text-center bg-gray-50">
                      <p className="text-gray-400">Sign here</p>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <ModalFooter>
              <Button variant="outline" onClick={() => { setShowPreviewModal(false); setSelectedTemplate(null); }}>Close</Button>
              <Button variant="outline">Copy Link</Button>
              <Button>Edit Form</Button>
            </ModalFooter>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default FormsBuilderPage;
