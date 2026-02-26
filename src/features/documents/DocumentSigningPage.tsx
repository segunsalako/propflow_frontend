// E-Signatures & Document Signing
// src/features/documents/DocumentSigningPage.tsx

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

interface SignatureRequest {
  id: string;
  document_name: string;
  document_type: 'lease' | 'amendment' | 'notice' | 'disclosure' | 'other';
  property?: string;
  unit?: string;
  signers: Array<{
    id: string;
    name: string;
    email: string;
    role: string;
    status: 'pending' | 'viewed' | 'signed' | 'declined';
    signed_at?: string;
    viewed_at?: string;
  }>;
  status: 'draft' | 'sent' | 'partial' | 'completed' | 'expired' | 'cancelled';
  created_at: string;
  sent_at?: string;
  expires_at?: string;
  completed_at?: string;
}

interface DocumentTemplate {
  id: string;
  name: string;
  type: string;
  description: string;
  fields: number;
  last_used?: string;
  usage_count: number;
}

export function DocumentSigningPage() {
  const [activeTab, setActiveTab] = useState('requests');
  const [requests, setRequests] = useState<SignatureRequest[]>([]);
  const [templates, setTemplates] = useState<DocumentTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [showSendModal, setShowSendModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<SignatureRequest | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setRequests([
        {
          id: '1',
          document_name: 'Residential Lease Agreement',
          document_type: 'lease',
          property: 'Sunset Apartments',
          unit: '203',
          signers: [
            { id: '1', name: 'Sarah Johnson', email: 'sarah@email.com', role: 'Tenant', status: 'signed', signed_at: '2026-01-12T10:30:00' },
            { id: '2', name: 'Mike Johnson', email: 'mike@email.com', role: 'Co-Tenant', status: 'pending' },
            { id: '3', name: 'John Manager', email: 'john@propflow.com', role: 'Property Manager', status: 'pending' },
          ],
          status: 'partial',
          created_at: '2026-01-10',
          sent_at: '2026-01-10T14:00:00',
          expires_at: '2026-01-20',
        },
        {
          id: '2',
          document_name: 'Lease Renewal Agreement',
          document_type: 'amendment',
          property: 'Parkview Residences',
          unit: '105',
          signers: [
            { id: '4', name: 'Emily Chen', email: 'emily@email.com', role: 'Tenant', status: 'signed', signed_at: '2026-01-11T09:15:00' },
            { id: '5', name: 'Jane Admin', email: 'jane@propflow.com', role: 'Property Manager', status: 'signed', signed_at: '2026-01-11T11:00:00' },
          ],
          status: 'completed',
          created_at: '2026-01-08',
          sent_at: '2026-01-08T10:00:00',
          completed_at: '2026-01-11T11:00:00',
        },
        {
          id: '3',
          document_name: 'Pet Addendum',
          document_type: 'amendment',
          property: 'Sunset Apartments',
          unit: '101',
          signers: [
            { id: '6', name: 'John Smith', email: 'john.smith@email.com', role: 'Tenant', status: 'viewed', viewed_at: '2026-01-12T08:00:00' },
          ],
          status: 'sent',
          created_at: '2026-01-11',
          sent_at: '2026-01-11T16:00:00',
          expires_at: '2026-01-25',
        },
        {
          id: '4',
          document_name: 'Move-Out Notice',
          document_type: 'notice',
          property: 'Downtown Lofts',
          unit: '401',
          signers: [
            { id: '7', name: 'Tom Wilson', email: 'tom@email.com', role: 'Tenant', status: 'pending' },
          ],
          status: 'sent',
          created_at: '2026-01-12',
          sent_at: '2026-01-12T09:00:00',
          expires_at: '2026-01-26',
        },
      ]);

      setTemplates([
        { id: '1', name: 'Standard Residential Lease', type: 'lease', description: '12-month residential lease agreement', fields: 45, usage_count: 156, last_used: '2026-01-10' },
        { id: '2', name: 'Month-to-Month Lease', type: 'lease', description: 'Month-to-month rental agreement', fields: 38, usage_count: 42, last_used: '2026-01-05' },
        { id: '3', name: 'Lease Renewal', type: 'amendment', description: 'Lease renewal with updated terms', fields: 12, usage_count: 89, last_used: '2026-01-08' },
        { id: '4', name: 'Pet Addendum', type: 'amendment', description: 'Pet policy agreement and deposit', fields: 15, usage_count: 67, last_used: '2026-01-11' },
        { id: '5', name: 'Move-Out Notice', type: 'notice', description: '30-day notice to vacate', fields: 8, usage_count: 34, last_used: '2026-01-12' },
        { id: '6', name: 'Rent Increase Notice', type: 'notice', description: 'Notice of rent adjustment', fields: 6, usage_count: 28, last_used: '2025-12-15' },
        { id: '7', name: 'Lead Paint Disclosure', type: 'disclosure', description: 'EPA lead paint disclosure form', fields: 10, usage_count: 156, last_used: '2026-01-10' },
        { id: '8', name: 'Move-In Checklist', type: 'other', description: 'Unit condition checklist', fields: 50, usage_count: 145, last_used: '2026-01-09' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: SignatureRequest['status']) => {
    const config: Record<string, { variant: 'success' | 'warning' | 'info' | 'gray' | 'danger'; label: string }> = {
      draft: { variant: 'gray', label: 'Draft' },
      sent: { variant: 'info', label: 'Sent' },
      partial: { variant: 'warning', label: 'Partially Signed' },
      completed: { variant: 'success', label: 'Completed' },
      expired: { variant: 'danger', label: 'Expired' },
      cancelled: { variant: 'gray', label: 'Cancelled' },
    };
    return config[status];
  };

  const getSignerStatusIcon = (status: string) => {
    switch (status) {
      case 'signed': return '✅';
      case 'viewed': return '👁️';
      case 'declined': return '❌';
      default: return '⏳';
    }
  };

  const pendingCount = requests.filter(r => r.status === 'sent' || r.status === 'partial').length;
  const completedCount = requests.filter(r => r.status === 'completed').length;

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
        title="E-Signatures"
        description="Digital document signing and management"
        actions={
          <Button onClick={() => setShowSendModal(true)}>
            ✍️ Send for Signature
          </Button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Card className="text-center">
          <p className="text-sm text-gray-500">Awaiting Signatures</p>
          <p className="text-2xl font-bold text-yellow-600">{pendingCount}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Completed (30d)</p>
          <p className="text-2xl font-bold text-green-600">{completedCount}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Templates</p>
          <p className="text-2xl font-bold">{templates.length}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Avg. Completion Time</p>
          <p className="text-2xl font-bold">1.2 days</p>
        </Card>
      </div>

      <Tabs value={activeTab} onChange={setActiveTab}>
        <TabList>
          <Tab value="requests">Signature Requests</Tab>
          <Tab value="templates">Templates</Tab>
          <Tab value="completed">Completed Documents</Tab>
        </TabList>

        {/* Signature Requests Tab */}
        <TabPanel value="requests">
          <Card>
            <CardHeader 
              title="Active Requests"
              action={
                <div className="flex gap-2">
                  <Select
                    options={[
                      { value: 'all', label: 'All Status' },
                      { value: 'sent', label: 'Sent' },
                      { value: 'partial', label: 'Partially Signed' },
                      { value: 'draft', label: 'Drafts' },
                    ]}
                    className="w-36"
                  />
                </div>
              }
            />

            <div className="space-y-4">
              {requests.filter(r => r.status !== 'completed').map((request) => {
                const statusConfig = getStatusBadge(request.status);
                const signedCount = request.signers.filter(s => s.status === 'signed').length;
                
                return (
                  <div key={request.id} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold">{request.document_name}</h4>
                          <Badge variant={statusConfig.variant}>{statusConfig.label}</Badge>
                        </div>
                        <p className="text-sm text-gray-500">
                          {request.property} {request.unit && `• Unit ${request.unit}`}
                          {request.sent_at && ` • Sent ${formatRelativeTime(request.sent_at)}`}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm">View</Button>
                        <Button variant="ghost" size="sm">Remind</Button>
                        <Button variant="ghost" size="sm">Cancel</Button>
                      </div>
                    </div>

                    {/* Signers */}
                    <div className="flex items-center gap-4">
                      <span className="text-sm text-gray-500">Signers:</span>
                      <div className="flex gap-3">
                        {request.signers.map((signer) => (
                          <div key={signer.id} className="flex items-center gap-2 px-3 py-1 bg-gray-50 rounded-full">
                            <span>{getSignerStatusIcon(signer.status)}</span>
                            <span className="text-sm">{signer.name}</span>
                            <span className="text-xs text-gray-400">({signer.role})</span>
                          </div>
                        ))}
                      </div>
                      <span className="text-sm text-gray-500 ml-auto">
                        {signedCount}/{request.signers.length} signed
                      </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="mt-3">
                      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-green-500 rounded-full transition-all"
                          style={{ width: `${(signedCount / request.signers.length) * 100}%` }}
                        />
                      </div>
                    </div>

                    {request.expires_at && (
                      <p className="text-xs text-gray-400 mt-2">
                        Expires: {formatDate(request.expires_at)}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>
        </TabPanel>

        {/* Templates Tab */}
        <TabPanel value="templates">
          <Card>
            <CardHeader 
              title="Document Templates"
              action={<Button size="sm">+ Create Template</Button>}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {templates.map((template) => (
                <div key={template.id} className="border rounded-lg p-4 hover:border-blue-300 transition-colors">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">📄</span>
                      <div>
                        <h4 className="font-medium">{template.name}</h4>
                        <Badge variant="info" size="sm">{template.type}</Badge>
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-gray-500 mb-3">{template.description}</p>
                  <div className="flex items-center justify-between text-xs text-gray-400">
                    <span>{template.fields} fields</span>
                    <span>Used {template.usage_count} times</span>
                  </div>
                  <div className="flex gap-2 mt-3 pt-3 border-t">
                    <Button variant="outline" size="sm" className="flex-1" onClick={() => setShowSendModal(true)}>
                      Use Template
                    </Button>
                    <Button variant="ghost" size="sm">Edit</Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </TabPanel>

        {/* Completed Documents Tab */}
        <TabPanel value="completed">
          <Card>
            <CardHeader 
              title="Completed Documents"
              action={
                <Input placeholder="Search documents..." className="w-64" />
              }
            />

            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Document</TableHeader>
                  <TableHeader>Property / Unit</TableHeader>
                  <TableHeader>Signers</TableHeader>
                  <TableHeader>Completed</TableHeader>
                  <TableHeader></TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {requests.filter(r => r.status === 'completed').map((request) => (
                  <TableRow key={request.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span>📄</span>
                        <span className="font-medium">{request.document_name}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {request.property} {request.unit && `• Unit ${request.unit}`}
                    </TableCell>
                    <TableCell>
                      <div className="flex -space-x-2">
                        {request.signers.map((signer, i) => (
                          <div 
                            key={signer.id}
                            className="w-8 h-8 bg-green-100 border-2 border-white rounded-full flex items-center justify-center text-xs font-medium text-green-700"
                            title={signer.name}
                          >
                            {signer.name.split(' ').map(n => n[0]).join('')}
                          </div>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell>{request.completed_at && formatDate(request.completed_at)}</TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="sm">View</Button>
                        <Button variant="ghost" size="sm">Download</Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabPanel>
      </Tabs>

      {/* Send for Signature Modal */}
      <Modal 
        isOpen={showSendModal} 
        onClose={() => setShowSendModal(false)}
        title="Send for Signature"
        size="lg"
      >
        <div className="space-y-4">
          <Select
            label="Template *"
            options={[
              { value: '', label: 'Select a template...' },
              ...templates.map(t => ({ value: t.id, label: t.name }))
            ]}
          />
          
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-sm font-medium mb-2">Or upload a document</p>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
              <p className="text-gray-500 text-sm">Drop PDF here or click to upload</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Property"
              options={[
                { value: '', label: 'Select property...' },
                { value: '1', label: 'Sunset Apartments' },
                { value: '2', label: 'Parkview Residences' },
              ]}
            />
            <Select
              label="Unit"
              options={[
                { value: '', label: 'Select unit...' },
                { value: '1', label: 'Unit 101' },
                { value: '2', label: 'Unit 203' },
              ]}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Signers *</label>
            <div className="space-y-2">
              {[1, 2].map((i) => (
                <div key={i} className="grid grid-cols-4 gap-2">
                  <Input placeholder="Name" />
                  <Input placeholder="Email" type="email" />
                  <Select
                    options={[
                      { value: 'tenant', label: 'Tenant' },
                      { value: 'co_tenant', label: 'Co-Tenant' },
                      { value: 'guarantor', label: 'Guarantor' },
                      { value: 'manager', label: 'Property Manager' },
                      { value: 'owner', label: 'Owner' },
                    ]}
                  />
                  <Button variant="ghost" size="sm">Remove</Button>
                </div>
              ))}
              <Button variant="outline" size="sm">+ Add Signer</Button>
            </div>
          </div>

          <Input label="Expiration Date" type="date" />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Message (Optional)</label>
            <textarea 
              className="w-full p-2 border rounded-lg" 
              rows={3}
              placeholder="Add a personal message to the signing request..."
            />
          </div>

          <div className="space-y-2">
            <label className="flex items-center gap-2">
              <input type="checkbox" defaultChecked className="rounded" />
              <span className="text-sm">Send email reminders</span>
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" className="rounded" />
              <span className="text-sm">Require authentication to sign</span>
            </label>
          </div>

          <ModalFooter>
            <Button variant="outline" onClick={() => setShowSendModal(false)}>Cancel</Button>
            <Button>Send for Signature</Button>
          </ModalFooter>
        </div>
      </Modal>
    </div>
  );
}

export default DocumentSigningPage;
