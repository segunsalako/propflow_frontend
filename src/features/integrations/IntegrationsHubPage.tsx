// API Integrations Hub
// src/features/integrations/IntegrationsPage.tsx

import { useState, useEffect } from 'react';
import { PageHeader } from '../../components/layout/Layout';
import { Card, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';
import { Modal, ModalFooter } from '../../components/ui/Modal';
import { Tabs, TabList, Tab, TabPanel } from '../../components/ui/Tabs';
import { formatDate, formatRelativeTime } from '../../lib/utils';

interface Integration {
  id: string;
  name: string;
  category: 'payments' | 'accounting' | 'screening' | 'marketing' | 'communication' | 'utilities' | 'other';
  logo: string;
  description: string;
  status: 'connected' | 'available' | 'coming_soon';
  connected_at?: string;
  last_sync?: string;
  features: string[];
  setup_url?: string;
}

interface WebhookEndpoint {
  id: string;
  url: string;
  events: string[];
  status: 'active' | 'inactive' | 'failing';
  last_triggered?: string;
  success_rate: number;
  created_at: string;
}

interface APIKey {
  id: string;
  name: string;
  key_prefix: string;
  permissions: string[];
  last_used?: string;
  created_at: string;
  expires_at?: string;
}

export function IntegrationsHubPage() {
  const [activeTab, setActiveTab] = useState('marketplace');
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [webhooks, setWebhooks] = useState<WebhookEndpoint[]>([]);
  const [apiKeys, setApiKeys] = useState<APIKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [showWebhookModal, setShowWebhookModal] = useState(false);
  const [showAPIKeyModal, setShowAPIKeyModal] = useState(false);
  const [selectedIntegration, setSelectedIntegration] = useState<Integration | null>(null);
  const [categoryFilter, setCategoryFilter] = useState('all');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIntegrations([
        // Payments
        { id: '1', name: 'Stripe', category: 'payments', logo: '💳', description: 'Online rent payments, ACH, and card processing', status: 'connected', connected_at: '2025-06-15', last_sync: new Date(Date.now() - 5 * 60 * 1000).toISOString(), features: ['ACH payments', 'Card payments', 'Autopay', 'Payment links'] },
        { id: '2', name: 'Plaid', category: 'payments', logo: '🏦', description: 'Bank account verification and connections', status: 'connected', connected_at: '2025-06-15', last_sync: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(), features: ['Bank verification', 'Balance checks', 'Income verification'] },
        { id: '3', name: 'PayNearMe', category: 'payments', logo: '💵', description: 'Cash and retail payment acceptance', status: 'available', features: ['Cash payments', '7-Eleven', 'Walmart', 'CVS'] },
        
        // Accounting
        { id: '4', name: 'QuickBooks', category: 'accounting', logo: '📊', description: 'Sync transactions and financial data', status: 'connected', connected_at: '2025-08-10', last_sync: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), features: ['Transaction sync', 'Chart of accounts', 'Reports', 'Invoices'] },
        { id: '5', name: 'Xero', category: 'accounting', logo: '📈', description: 'Cloud accounting integration', status: 'available', features: ['Transaction sync', 'Bank reconciliation', 'Reports'] },
        { id: '6', name: 'AppFolio', category: 'accounting', logo: '🏢', description: 'Property management data import', status: 'available', features: ['Data migration', 'Tenant import', 'Lease import'] },
        
        // Screening
        { id: '7', name: 'TransUnion', category: 'screening', logo: '🔒', description: 'Credit and background checks', status: 'connected', connected_at: '2025-06-20', last_sync: new Date(Date.now() - 30 * 60 * 1000).toISOString(), features: ['Credit reports', 'Criminal background', 'Eviction history'] },
        { id: '8', name: 'Experian', category: 'screening', logo: '📋', description: 'Credit and rental history', status: 'available', features: ['Credit reports', 'RentBureau data'] },
        { id: '9', name: 'Checkr', category: 'screening', logo: '✅', description: 'Background screening API', status: 'available', features: ['Criminal checks', 'Sex offender', 'Terrorist watch'] },
        
        // Marketing
        { id: '10', name: 'Zillow', category: 'marketing', logo: '🏠', description: 'Listing syndication and leads', status: 'connected', connected_at: '2025-07-01', last_sync: new Date(Date.now() - 15 * 60 * 1000).toISOString(), features: ['Listing sync', 'Lead capture', 'Tour scheduling'] },
        { id: '11', name: 'Apartments.com', category: 'marketing', logo: '🏘️', description: 'Listing syndication', status: 'connected', connected_at: '2025-07-01', features: ['Listing sync', 'Lead capture'] },
        { id: '12', name: 'Realtor.com', category: 'marketing', logo: '🔑', description: 'Rental listings', status: 'available', features: ['Listing sync', 'Lead capture'] },
        { id: '13', name: 'Facebook Marketplace', category: 'marketing', logo: '📘', description: 'Social media listings', status: 'available', features: ['Listing sync', 'Lead capture'] },
        
        // Communication
        { id: '14', name: 'Twilio', category: 'communication', logo: '📱', description: 'SMS and voice communications', status: 'connected', connected_at: '2025-06-15', last_sync: new Date().toISOString(), features: ['SMS', 'Voice calls', 'WhatsApp'] },
        { id: '15', name: 'SendGrid', category: 'communication', logo: '✉️', description: 'Email delivery service', status: 'connected', connected_at: '2025-06-15', features: ['Transactional email', 'Email templates', 'Analytics'] },
        { id: '16', name: 'Intercom', category: 'communication', logo: '💬', description: 'Live chat and support', status: 'available', features: ['Live chat', 'Chatbots', 'Help center'] },
        
        // Utilities
        { id: '17', name: 'Conservice', category: 'utilities', logo: '⚡', description: 'Utility billing and RUBS', status: 'available', features: ['Bill processing', 'RUBS', 'Submeter reading'] },
        { id: '18', name: 'SimpleBills', category: 'utilities', logo: '💧', description: 'Utility management', status: 'coming_soon', features: ['Bill processing', 'Usage tracking'] },
        
        // Other
        { id: '19', name: 'DocuSign', category: 'other', logo: '✍️', description: 'Electronic signature', status: 'connected', connected_at: '2025-06-20', features: ['E-signatures', 'Document templates', 'Audit trail'] },
        { id: '20', name: 'Google Calendar', category: 'other', logo: '📅', description: 'Calendar sync and scheduling', status: 'connected', connected_at: '2025-07-15', features: ['Calendar sync', 'Appointment booking'] },
        { id: '21', name: 'Zapier', category: 'other', logo: '⚡', description: 'Connect to 5000+ apps', status: 'available', features: ['Automation', 'Workflows', 'App connections'] },
        { id: '22', name: 'Slack', category: 'other', logo: '💼', description: 'Team notifications', status: 'available', features: ['Notifications', 'Commands', 'Workflows'] },
      ]);

      setWebhooks([
        { id: '1', url: 'https://api.example.com/webhooks/propflow', events: ['payment.received', 'lease.signed'], status: 'active', last_triggered: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), success_rate: 99.5, created_at: '2025-08-01' },
        { id: '2', url: 'https://hooks.zapier.com/hooks/catch/12345', events: ['maintenance.created', 'maintenance.completed'], status: 'active', last_triggered: new Date(Date.now() - 30 * 60 * 1000).toISOString(), success_rate: 100, created_at: '2025-09-15' },
        { id: '3', url: 'https://slack.com/api/webhook/xyz', events: ['lead.created'], status: 'failing', last_triggered: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), success_rate: 45.2, created_at: '2025-10-01' },
      ]);

      setApiKeys([
        { id: '1', name: 'Production API Key', key_prefix: 'pk_live_aBcD', permissions: ['read', 'write'], last_used: new Date(Date.now() - 5 * 60 * 1000).toISOString(), created_at: '2025-06-01' },
        { id: '2', name: 'Reporting Integration', key_prefix: 'pk_live_xYzW', permissions: ['read'], last_used: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), created_at: '2025-08-15' },
        { id: '3', name: 'Test Key', key_prefix: 'pk_test_1234', permissions: ['read', 'write'], created_at: '2025-10-01', expires_at: '2026-01-01' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const categories = [
    { value: 'all', label: 'All Categories' },
    { value: 'payments', label: '💳 Payments' },
    { value: 'accounting', label: '📊 Accounting' },
    { value: 'screening', label: '🔒 Screening' },
    { value: 'marketing', label: '🏠 Marketing' },
    { value: 'communication', label: '📱 Communication' },
    { value: 'utilities', label: '⚡ Utilities' },
    { value: 'other', label: '📦 Other' },
  ];

  const connectedCount = integrations.filter(i => i.status === 'connected').length;
  const filteredIntegrations = categoryFilter === 'all' 
    ? integrations 
    : integrations.filter(i => i.category === categoryFilter);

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
        title="Integrations"
        description="Connect PropFlow to your favorite tools"
        actions={
          <Button variant="outline">
            📖 API Documentation
          </Button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Card className="text-center">
          <p className="text-sm text-gray-500">Connected</p>
          <p className="text-2xl font-bold text-green-600">{connectedCount}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Available</p>
          <p className="text-2xl font-bold">{integrations.filter(i => i.status === 'available').length}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Webhooks</p>
          <p className="text-2xl font-bold">{webhooks.length}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">API Keys</p>
          <p className="text-2xl font-bold">{apiKeys.length}</p>
        </Card>
      </div>

      <Tabs value={activeTab} onChange={setActiveTab}>
        <TabList>
          <Tab value="marketplace">Integration Marketplace</Tab>
          <Tab value="connected">Connected ({connectedCount})</Tab>
          <Tab value="webhooks">Webhooks</Tab>
          <Tab value="api">API Keys</Tab>
        </TabList>

        {/* Marketplace Tab */}
        <TabPanel value="marketplace">
          {/* Category Filter */}
          <div className="flex gap-2 mb-6 flex-wrap">
            {categories.map((cat) => (
              <button
                key={cat.value}
                onClick={() => setCategoryFilter(cat.value)}
                className={`px-3 py-1 rounded-full text-sm ${
                  categoryFilter === cat.value 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredIntegrations.map((integration) => (
              <Card 
                key={integration.id} 
                className={`cursor-pointer transition-all hover:border-blue-300 ${
                  integration.status === 'connected' ? 'border-green-300 bg-green-50' : ''
                }`}
                onClick={() => setSelectedIntegration(integration)}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{integration.logo}</span>
                    <div>
                      <h4 className="font-semibold">{integration.name}</h4>
                      <Badge 
                        variant={
                          integration.status === 'connected' ? 'success' :
                          integration.status === 'available' ? 'info' : 'gray'
                        } 
                        size="sm"
                      >
                        {integration.status === 'connected' ? 'Connected' :
                         integration.status === 'available' ? 'Available' : 'Coming Soon'}
                      </Badge>
                    </div>
                  </div>
                </div>
                <p className="text-sm text-gray-600 mb-3">{integration.description}</p>
                <div className="flex flex-wrap gap-1">
                  {integration.features.slice(0, 3).map((feature, i) => (
                    <Badge key={i} variant="gray" size="sm">{feature}</Badge>
                  ))}
                  {integration.features.length > 3 && (
                    <Badge variant="gray" size="sm">+{integration.features.length - 3}</Badge>
                  )}
                </div>
                {integration.last_sync && (
                  <p className="text-xs text-gray-400 mt-3">
                    Last sync: {formatRelativeTime(integration.last_sync)}
                  </p>
                )}
              </Card>
            ))}
          </div>
        </TabPanel>

        {/* Connected Tab */}
        <TabPanel value="connected">
          <div className="space-y-4">
            {integrations.filter(i => i.status === 'connected').map((integration) => (
              <Card key={integration.id}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <span className="text-3xl">{integration.logo}</span>
                    <div>
                      <h4 className="font-semibold">{integration.name}</h4>
                      <p className="text-sm text-gray-500">{integration.description}</p>
                      <div className="flex items-center gap-4 mt-1 text-xs text-gray-400">
                        <span>Connected {formatDate(integration.connected_at!)}</span>
                        {integration.last_sync && (
                          <span>Last sync: {formatRelativeTime(integration.last_sync)}</span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="success">Active</Badge>
                    <Button variant="outline" size="sm">Configure</Button>
                    <Button variant="ghost" size="sm">Disconnect</Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </TabPanel>

        {/* Webhooks Tab */}
        <TabPanel value="webhooks">
          <Card>
            <CardHeader 
              title="Webhook Endpoints"
              action={<Button size="sm" onClick={() => setShowWebhookModal(true)}>+ Add Endpoint</Button>}
            />
            <div className="space-y-4">
              {webhooks.map((webhook) => (
                <div key={webhook.id} className="p-4 border rounded-lg">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <code className="text-sm bg-gray-100 px-2 py-1 rounded">{webhook.url}</code>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge variant={
                          webhook.status === 'active' ? 'success' :
                          webhook.status === 'failing' ? 'danger' : 'gray'
                        }>
                          {webhook.status}
                        </Badge>
                        <span className="text-sm text-gray-500">
                          {webhook.success_rate}% success rate
                        </span>
                        {webhook.last_triggered && (
                          <span className="text-sm text-gray-400">
                            Last triggered: {formatRelativeTime(webhook.last_triggered)}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm">Test</Button>
                      <Button variant="ghost" size="sm">Edit</Button>
                      <Button variant="ghost" size="sm">Delete</Button>
                    </div>
                  </div>
                  <div className="flex gap-1 mt-2">
                    {webhook.events.map((event) => (
                      <Badge key={event} variant="info" size="sm">{event}</Badge>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="mt-6">
            <CardHeader title="Available Events" />
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { group: 'Payments', events: ['payment.received', 'payment.failed', 'payment.refunded'] },
                { group: 'Leases', events: ['lease.created', 'lease.signed', 'lease.expired', 'lease.renewed'] },
                { group: 'Tenants', events: ['tenant.created', 'tenant.updated', 'tenant.moved_out'] },
                { group: 'Maintenance', events: ['maintenance.created', 'maintenance.assigned', 'maintenance.completed'] },
                { group: 'Leads', events: ['lead.created', 'lead.qualified', 'lead.converted'] },
                { group: 'Applications', events: ['application.submitted', 'application.approved', 'application.denied'] },
              ].map((group) => (
                <div key={group.group} className="p-3 bg-gray-50 rounded-lg">
                  <h5 className="font-medium mb-2">{group.group}</h5>
                  <div className="space-y-1">
                    {group.events.map((event) => (
                      <code key={event} className="block text-xs text-gray-600">{event}</code>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </TabPanel>

        {/* API Keys Tab */}
        <TabPanel value="api">
          <Card>
            <CardHeader 
              title="API Keys"
              action={<Button size="sm" onClick={() => setShowAPIKeyModal(true)}>+ Create Key</Button>}
            />
            <div className="space-y-4">
              {apiKeys.map((key) => (
                <div key={key.id} className="p-4 border rounded-lg">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-medium">{key.name}</h4>
                      <code className="text-sm bg-gray-100 px-2 py-1 rounded mt-1 inline-block">
                        {key.key_prefix}...••••••••
                      </code>
                      <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                        <span>Created {formatDate(key.created_at)}</span>
                        {key.last_used && (
                          <span>Last used: {formatRelativeTime(key.last_used)}</span>
                        )}
                        {key.expires_at && (
                          <Badge variant={new Date(key.expires_at) < new Date() ? 'danger' : 'warning'} size="sm">
                            Expires {formatDate(key.expires_at)}
                          </Badge>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm">Regenerate</Button>
                      <Button variant="ghost" size="sm">Delete</Button>
                    </div>
                  </div>
                  <div className="flex gap-1 mt-2">
                    {key.permissions.map((perm) => (
                      <Badge key={perm} variant="gray" size="sm">{perm}</Badge>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="mt-6">
            <CardHeader title="API Overview" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-blue-50 rounded-lg">
                <h5 className="font-medium mb-2">Base URL</h5>
                <code className="text-sm">https://api.propflow.com/v1</code>
              </div>
              <div className="p-4 bg-green-50 rounded-lg">
                <h5 className="font-medium mb-2">Rate Limit</h5>
                <p className="text-sm">1,000 requests/minute</p>
              </div>
              <div className="p-4 bg-purple-50 rounded-lg">
                <h5 className="font-medium mb-2">API Version</h5>
                <p className="text-sm">v1 (stable)</p>
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <Button variant="outline">📖 View Documentation</Button>
              <Button variant="outline">🔧 API Playground</Button>
              <Button variant="outline">📊 Usage Stats</Button>
            </div>
          </Card>
        </TabPanel>
      </Tabs>

      {/* Integration Detail Modal */}
      {selectedIntegration && (
        <Modal 
          isOpen={true} 
          onClose={() => setSelectedIntegration(null)}
          title={selectedIntegration.name}
          size="lg"
        >
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <span className="text-5xl">{selectedIntegration.logo}</span>
              <div>
                <h3 className="text-xl font-bold">{selectedIntegration.name}</h3>
                <p className="text-gray-600">{selectedIntegration.description}</p>
                <Badge 
                  variant={selectedIntegration.status === 'connected' ? 'success' : 'info'}
                  className="mt-2"
                >
                  {selectedIntegration.status === 'connected' ? 'Connected' : 'Available'}
                </Badge>
              </div>
            </div>

            <div>
              <h4 className="font-medium mb-2">Features</h4>
              <div className="flex flex-wrap gap-2">
                {selectedIntegration.features.map((feature, i) => (
                  <Badge key={i} variant="gray">{feature}</Badge>
                ))}
              </div>
            </div>

            {selectedIntegration.status === 'connected' && (
              <div className="p-4 bg-green-50 rounded-lg">
                <h4 className="font-medium mb-2">Connection Status</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">Connected:</span>{' '}
                    {formatDate(selectedIntegration.connected_at!)}
                  </div>
                  {selectedIntegration.last_sync && (
                    <div>
                      <span className="text-gray-500">Last Sync:</span>{' '}
                      {formatRelativeTime(selectedIntegration.last_sync)}
                    </div>
                  )}
                </div>
              </div>
            )}

            <ModalFooter>
              <Button variant="outline" onClick={() => setSelectedIntegration(null)}>Close</Button>
              {selectedIntegration.status === 'connected' ? (
                <>
                  <Button variant="outline">Configure</Button>
                  <Button variant="ghost" className="text-red-600">Disconnect</Button>
                </>
              ) : selectedIntegration.status === 'available' ? (
                <Button>Connect</Button>
              ) : (
                <Button disabled>Coming Soon</Button>
              )}
            </ModalFooter>
          </div>
        </Modal>
      )}

      {/* Webhook Modal */}
      <Modal 
        isOpen={showWebhookModal} 
        onClose={() => setShowWebhookModal(false)}
        title="Add Webhook Endpoint"
      >
        <div className="space-y-4">
          <Input label="Endpoint URL *" placeholder="https://your-server.com/webhook" />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Events to Subscribe</label>
            <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto p-2 border rounded-lg">
              {['payment.received', 'payment.failed', 'lease.signed', 'lease.expired', 'tenant.created', 'maintenance.created', 'lead.created', 'application.submitted'].map((event) => (
                <label key={event} className="flex items-center gap-2">
                  <input type="checkbox" className="rounded" />
                  <code className="text-sm">{event}</code>
                </label>
              ))}
            </div>
          </div>
          <Input label="Secret Key (Optional)" placeholder="For signature verification" />
          <ModalFooter>
            <Button variant="outline" onClick={() => setShowWebhookModal(false)}>Cancel</Button>
            <Button>Create Endpoint</Button>
          </ModalFooter>
        </div>
      </Modal>

      {/* API Key Modal */}
      <Modal 
        isOpen={showAPIKeyModal} 
        onClose={() => setShowAPIKeyModal(false)}
        title="Create API Key"
      >
        <div className="space-y-4">
          <Input label="Key Name *" placeholder="e.g., Production API Key" />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Permissions</label>
            <div className="space-y-2">
              <label className="flex items-center gap-2">
                <input type="checkbox" className="rounded" defaultChecked />
                <span>Read (view data)</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" className="rounded" />
                <span>Write (create/update data)</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" className="rounded" />
                <span>Delete (remove data)</span>
              </label>
            </div>
          </div>
          <Input label="Expiration Date (Optional)" type="date" />
          <ModalFooter>
            <Button variant="outline" onClick={() => setShowAPIKeyModal(false)}>Cancel</Button>
            <Button>Create Key</Button>
          </ModalFooter>
        </div>
      </Modal>
    </div>
  );
}

export default IntegrationsHubPage;
