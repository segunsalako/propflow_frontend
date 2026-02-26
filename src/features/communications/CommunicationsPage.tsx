// Communications Center
// src/features/communications/CommunicationsPage.tsx

import { useState, useEffect } from 'react';
import { PageHeader } from '../../components/layout/Layout';
import { Card, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Modal, ModalFooter } from '../../components/ui/Modal';
import { Tabs, TabList, Tab, TabPanel } from '../../components/ui/Tabs';
import { formatDate, formatRelativeTime } from '../../lib/utils';

interface Message {
  id: string;
  type: 'email' | 'sms' | 'in_app';
  direction: 'inbound' | 'outbound';
  subject?: string;
  body: string;
  from: string;
  to: string;
  recipient_type: 'tenant' | 'lead' | 'owner' | 'vendor';
  property?: string;
  unit?: string;
  status: 'sent' | 'delivered' | 'read' | 'failed' | 'pending';
  created_at: string;
  thread_id?: string;
}

interface MessageTemplate {
  id: string;
  name: string;
  category: string;
  subject?: string;
  body: string;
  type: 'email' | 'sms' | 'both';
  variables: string[];
}

interface Announcement {
  id: string;
  title: string;
  message: string;
  type: 'email' | 'sms' | 'both' | 'portal';
  audience: string;
  properties: string[];
  scheduled_at?: string;
  sent_at?: string;
  status: 'draft' | 'scheduled' | 'sent';
  recipients_count: number;
  open_rate?: number;
}

export function CommunicationsPage() {
  const [activeTab, setActiveTab] = useState('inbox');
  const [messages, setMessages] = useState<Message[]>([]);
  const [templates, setTemplates] = useState<MessageTemplate[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [showComposeModal, setShowComposeModal] = useState(false);
  const [showAnnouncementModal, setShowAnnouncementModal] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
  const [composeType, setComposeType] = useState<'email' | 'sms'>('email');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setMessages([
        {
          id: '1',
          type: 'email',
          direction: 'inbound',
          subject: 'Question about lease renewal',
          body: 'Hi, I wanted to ask about the lease renewal process. My lease is ending in 2 months and I would like to continue renting. What are my options?',
          from: 'john.smith@email.com',
          to: 'leasing@propflow.com',
          recipient_type: 'tenant',
          property: 'Sunset Apartments',
          unit: '101',
          status: 'read',
          created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          thread_id: 'thread-1',
        },
        {
          id: '2',
          type: 'sms',
          direction: 'inbound',
          body: 'The water heater is making strange noises. Can someone come look at it?',
          from: '+1 (415) 555-0123',
          to: 'PropFlow',
          recipient_type: 'tenant',
          property: 'Parkview Residences',
          unit: '302',
          status: 'delivered',
          created_at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
        },
        {
          id: '3',
          type: 'email',
          direction: 'outbound',
          subject: 'Rent Payment Confirmation',
          body: 'Thank you for your rent payment of $2,100. This email confirms that your payment has been received and processed.',
          from: 'payments@propflow.com',
          to: 'sarah.johnson@email.com',
          recipient_type: 'tenant',
          property: 'Sunset Apartments',
          unit: '203',
          status: 'delivered',
          created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
          id: '4',
          type: 'email',
          direction: 'inbound',
          subject: 'Interested in 2BR apartment',
          body: 'I saw your listing on Zillow and I am very interested in the 2BR apartment. Is it still available? I can move in next month.',
          from: 'prospect@email.com',
          to: 'leasing@propflow.com',
          recipient_type: 'lead',
          property: 'Sunset Apartments',
          status: 'delivered',
          created_at: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
        },
        {
          id: '5',
          type: 'sms',
          direction: 'outbound',
          body: 'Reminder: Your maintenance request for the leaky faucet is scheduled for tomorrow at 10 AM.',
          from: 'PropFlow',
          to: '+1 (415) 555-0124',
          recipient_type: 'tenant',
          property: 'Downtown Lofts',
          unit: '405',
          status: 'delivered',
          created_at: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
        },
      ]);

      setTemplates([
        {
          id: '1',
          name: 'Rent Reminder',
          category: 'Payments',
          subject: 'Friendly Rent Reminder',
          body: 'Hi {{tenant_name}},\n\nThis is a friendly reminder that your rent payment of {{rent_amount}} is due on {{due_date}}.\n\nYou can make a payment through the tenant portal or set up auto-pay for convenience.\n\nThank you,\n{{property_name}} Management',
          type: 'both',
          variables: ['tenant_name', 'rent_amount', 'due_date', 'property_name'],
        },
        {
          id: '2',
          name: 'Late Payment Notice',
          category: 'Payments',
          subject: 'Past Due Rent Notice - Action Required',
          body: 'Dear {{tenant_name}},\n\nOur records indicate that your rent payment of {{rent_amount}} for {{month}} is past due. A late fee of {{late_fee}} has been applied to your account.\n\nPlease submit payment immediately to avoid further action.\n\nCurrent Balance: {{total_balance}}\n\nIf you have already made this payment, please disregard this notice.\n\nSincerely,\n{{property_name}} Management',
          type: 'email',
          variables: ['tenant_name', 'rent_amount', 'month', 'late_fee', 'total_balance', 'property_name'],
        },
        {
          id: '3',
          name: 'Maintenance Scheduled',
          category: 'Maintenance',
          subject: 'Maintenance Visit Scheduled',
          body: 'Hi {{tenant_name}},\n\nYour maintenance request for "{{issue}}" has been scheduled.\n\nDate: {{date}}\nTime: {{time}}\nTechnician: {{technician_name}}\n\nPlease ensure someone is available to provide access.\n\nThank you,\n{{property_name}}',
          type: 'both',
          variables: ['tenant_name', 'issue', 'date', 'time', 'technician_name', 'property_name'],
        },
        {
          id: '4',
          name: 'Lease Renewal Offer',
          category: 'Leases',
          subject: 'Your Lease Renewal Options',
          body: 'Dear {{tenant_name}},\n\nWe hope you have enjoyed living at {{property_name}}! Your current lease expires on {{lease_end_date}}.\n\nWe would love to have you continue as our resident. Here are your renewal options:\n\n• 12-month lease: {{rent_12mo}}/month\n• Month-to-month: {{rent_mtm}}/month\n\nPlease let us know your decision by {{deadline}}.\n\nBest regards,\n{{property_name}} Management',
          type: 'email',
          variables: ['tenant_name', 'property_name', 'lease_end_date', 'rent_12mo', 'rent_mtm', 'deadline'],
        },
        {
          id: '5',
          name: 'Welcome New Tenant',
          category: 'Onboarding',
          subject: 'Welcome to {{property_name}}!',
          body: 'Dear {{tenant_name}},\n\nWelcome to your new home at {{property_name}}!\n\nHere are some important details:\n\n• Move-in Date: {{move_in_date}}\n• Unit: {{unit_number}}\n• Monthly Rent: {{rent_amount}}\n\nTenant Portal: {{portal_link}}\n\nPlease don\'t hesitate to reach out if you have any questions.\n\nWelcome home!\n{{property_name}} Team',
          type: 'email',
          variables: ['tenant_name', 'property_name', 'move_in_date', 'unit_number', 'rent_amount', 'portal_link'],
        },
        {
          id: '6',
          name: 'Quick SMS Reminder',
          category: 'General',
          body: 'Hi {{tenant_name}}, reminder: {{message}}. Reply STOP to unsubscribe.',
          type: 'sms',
          variables: ['tenant_name', 'message'],
        },
      ]);

      setAnnouncements([
        {
          id: '1',
          title: 'Pool Maintenance Notice',
          message: 'The pool will be closed for annual maintenance from Feb 15-16. We apologize for any inconvenience.',
          type: 'both',
          audience: 'All Tenants',
          properties: ['Sunset Apartments'],
          sent_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
          status: 'sent',
          recipients_count: 24,
          open_rate: 68,
        },
        {
          id: '2',
          title: 'Holiday Office Hours',
          message: 'Our office will be closed on Monday, January 20th for MLK Day. For emergencies, please call our 24/7 maintenance line.',
          type: 'email',
          audience: 'All Tenants',
          properties: ['All Properties'],
          scheduled_at: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
          status: 'scheduled',
          recipients_count: 42,
        },
        {
          id: '3',
          title: 'Parking Lot Resurfacing',
          message: 'The parking lot will be resurfaced next week. Please relocate vehicles by 7 AM on the scheduled day.',
          type: 'both',
          audience: 'All Tenants',
          properties: ['Parkview Residences'],
          status: 'draft',
          recipients_count: 12,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const inboundMessages = messages.filter(m => m.direction === 'inbound');
  const outboundMessages = messages.filter(m => m.direction === 'outbound');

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
        title="Communications"
        description="Manage all tenant, lead, and owner communications"
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setShowAnnouncementModal(true)}>
              📢 Announcement
            </Button>
            <Button onClick={() => setShowComposeModal(true)}>
              ✉️ Compose
            </Button>
          </div>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Card className="text-center">
          <p className="text-sm text-gray-500">Unread Messages</p>
          <p className="text-2xl font-bold text-blue-600">
            {inboundMessages.filter(m => m.status !== 'read').length}
          </p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Sent Today</p>
          <p className="text-2xl font-bold text-green-600">
            {outboundMessages.filter(m => 
              new Date(m.created_at).toDateString() === new Date().toDateString()
            ).length}
          </p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">SMS This Month</p>
          <p className="text-2xl font-bold text-purple-600">156</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Email Open Rate</p>
          <p className="text-2xl font-bold text-gray-900">72%</p>
        </Card>
      </div>

      <Tabs value={activeTab} onChange={setActiveTab}>
        <TabList>
          <Tab value="inbox">
            Inbox
            {inboundMessages.filter(m => m.status !== 'read').length > 0 && (
              <span className="ml-2 px-2 py-0.5 text-xs bg-blue-600 text-white rounded-full">
                {inboundMessages.filter(m => m.status !== 'read').length}
              </span>
            )}
          </Tab>
          <Tab value="sent">Sent</Tab>
          <Tab value="announcements">Announcements</Tab>
          <Tab value="templates">Templates</Tab>
          <Tab value="settings">Settings</Tab>
        </TabList>

        {/* Inbox */}
        <TabPanel value="inbox">
          <Card>
            <CardHeader 
              title="Inbox"
              action={
                <div className="flex gap-2">
                  <Select
                    options={[
                      { value: 'all', label: 'All Types' },
                      { value: 'email', label: 'Email' },
                      { value: 'sms', label: 'SMS' },
                    ]}
                    className="w-28"
                  />
                  <Input placeholder="Search messages..." className="w-48" />
                </div>
              }
            />
            <div className="divide-y">
              {inboundMessages.map((message) => (
                <div 
                  key={message.id}
                  onClick={() => setSelectedMessage(message)}
                  className={`p-4 cursor-pointer hover:bg-gray-50 ${message.status !== 'read' ? 'bg-blue-50' : ''}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        message.type === 'email' ? 'bg-blue-100' : 'bg-green-100'
                      }`}>
                        {message.type === 'email' ? '✉️' : '💬'}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`font-medium ${message.status !== 'read' ? 'text-gray-900' : 'text-gray-700'}`}>
                            {message.from}
                          </span>
                          <Badge variant="gray" size="sm">{message.recipient_type}</Badge>
                          {message.property && (
                            <span className="text-xs text-gray-400">
                              {message.property} {message.unit && `• Unit ${message.unit}`}
                            </span>
                          )}
                        </div>
                        {message.subject && (
                          <p className={`text-sm ${message.status !== 'read' ? 'font-medium' : ''}`}>
                            {message.subject}
                          </p>
                        )}
                        <p className="text-sm text-gray-500 line-clamp-1">{message.body}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-400">{formatRelativeTime(message.created_at)}</p>
                      {message.status !== 'read' && (
                        <div className="w-2 h-2 bg-blue-600 rounded-full ml-auto mt-1" />
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </TabPanel>

        {/* Sent */}
        <TabPanel value="sent">
          <Card>
            <CardHeader title="Sent Messages" />
            <div className="divide-y">
              {outboundMessages.map((message) => (
                <div 
                  key={message.id}
                  className="p-4 hover:bg-gray-50 cursor-pointer"
                  onClick={() => setSelectedMessage(message)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        message.type === 'email' ? 'bg-blue-100' : 'bg-green-100'
                      }`}>
                        {message.type === 'email' ? '✉️' : '💬'}
                      </div>
                      <div>
                        <p className="font-medium">To: {message.to}</p>
                        {message.subject && (
                          <p className="text-sm">{message.subject}</p>
                        )}
                        <p className="text-sm text-gray-500 line-clamp-1">{message.body}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-400">{formatRelativeTime(message.created_at)}</p>
                      <Badge 
                        variant={message.status === 'delivered' ? 'success' : message.status === 'sent' ? 'info' : 'danger'}
                        size="sm"
                      >
                        {message.status}
                      </Badge>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </TabPanel>

        {/* Announcements */}
        <TabPanel value="announcements">
          <Card>
            <CardHeader 
              title="Announcements"
              action={<Button onClick={() => setShowAnnouncementModal(true)}>+ New Announcement</Button>}
            />
            <div className="space-y-4">
              {announcements.map((announcement) => (
                <div key={announcement.id} className="p-4 border rounded-lg">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold">{announcement.title}</h4>
                        <Badge 
                          variant={
                            announcement.status === 'sent' ? 'success' :
                            announcement.status === 'scheduled' ? 'info' : 'gray'
                          }
                        >
                          {announcement.status}
                        </Badge>
                        <Badge variant="gray" size="sm">{announcement.type}</Badge>
                      </div>
                      <p className="text-sm text-gray-500">
                        {announcement.audience} • {announcement.properties.join(', ')}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm">Edit</Button>
                      {announcement.status === 'draft' && (
                        <Button size="sm">Send Now</Button>
                      )}
                    </div>
                  </div>
                  <p className="text-gray-700 text-sm mb-3">{announcement.message}</p>
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <span>👥 {announcement.recipients_count} recipients</span>
                    {announcement.sent_at && (
                      <span>✓ Sent {formatRelativeTime(announcement.sent_at)}</span>
                    )}
                    {announcement.scheduled_at && announcement.status === 'scheduled' && (
                      <span>📅 Scheduled for {formatDate(announcement.scheduled_at)}</span>
                    )}
                    {announcement.open_rate && (
                      <span>📊 {announcement.open_rate}% open rate</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </TabPanel>

        {/* Templates */}
        <TabPanel value="templates">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {templates.map((template) => (
              <Card key={template.id}>
                <CardHeader 
                  title={template.name}
                  action={
                    <div className="flex gap-1">
                      <Badge variant="gray" size="sm">{template.category}</Badge>
                      <Badge variant={template.type === 'email' ? 'info' : template.type === 'sms' ? 'success' : 'purple'} size="sm">
                        {template.type}
                      </Badge>
                    </div>
                  }
                />
                {template.subject && (
                  <p className="text-sm font-medium mb-2">Subject: {template.subject}</p>
                )}
                <p className="text-sm text-gray-600 whitespace-pre-wrap line-clamp-4">{template.body}</p>
                <div className="mt-3 flex flex-wrap gap-1">
                  {template.variables.map((v) => (
                    <span key={v} className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded">
                      {`{{${v}}}`}
                    </span>
                  ))}
                </div>
                <div className="mt-4 flex gap-2">
                  <Button variant="outline" size="sm">Edit</Button>
                  <Button size="sm" onClick={() => {
                    setComposeType(template.type === 'sms' ? 'sms' : 'email');
                    setShowComposeModal(true);
                  }}>
                    Use Template
                  </Button>
                </div>
              </Card>
            ))}
            <Card className="flex items-center justify-center min-h-[200px] border-2 border-dashed">
              <Button variant="outline">+ Create Template</Button>
            </Card>
          </div>
        </TabPanel>

        {/* Settings */}
        <TabPanel value="settings">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader title="Email Settings" />
              <div className="space-y-4">
                <Input label="From Name" defaultValue="PropFlow Property Management" />
                <Input label="Reply-To Email" defaultValue="support@propflow.com" />
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email Signature</label>
                  <textarea className="w-full p-2 border rounded-lg" rows={4} defaultValue="Best regards,\nPropFlow Property Management\n(415) 555-0100" />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Include logo in emails</span>
                  <input type="checkbox" defaultChecked className="rounded" />
                </div>
              </div>
            </Card>

            <Card>
              <CardHeader title="SMS Settings" />
              <div className="space-y-4">
                <Input label="SMS From Number" defaultValue="+1 (415) 555-0100" disabled />
                <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-800">
                  ⚠️ SMS messages are limited to 160 characters. Messages will be split if longer.
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Include opt-out text</span>
                  <input type="checkbox" defaultChecked className="rounded" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">SMS Credits Remaining: <strong>1,247</strong></p>
                  <Button variant="outline" size="sm" className="mt-2">Purchase Credits</Button>
                </div>
              </div>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader title="Auto-Response Rules" />
              <div className="space-y-3">
                {[
                  { trigger: 'New Lead Inquiry', action: 'Send welcome email template', enabled: true },
                  { trigger: 'Maintenance Request', action: 'Send confirmation SMS', enabled: true },
                  { trigger: 'After Hours Message', action: 'Send auto-reply with emergency contact', enabled: true },
                  { trigger: 'Payment Received', action: 'Send receipt email', enabled: true },
                  { trigger: 'Lease Signed', action: 'Send welcome packet email', enabled: false },
                ].map((rule, i) => (
                  <div key={i} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">{rule.trigger}</p>
                      <p className="text-sm text-gray-500">{rule.action}</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" checked={rule.enabled} className="sr-only peer" readOnly />
                      <div className="w-9 h-5 bg-gray-200 peer-checked:bg-blue-600 rounded-full peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all"></div>
                    </label>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </TabPanel>
      </Tabs>

      {/* Compose Modal */}
      <Modal
        isOpen={showComposeModal}
        onClose={() => setShowComposeModal(false)}
        title={composeType === 'email' ? 'Compose Email' : 'Send SMS'}
        size="lg"
      >
        <ComposeForm type={composeType} templates={templates} onClose={() => setShowComposeModal(false)} />
      </Modal>

      {/* Announcement Modal */}
      <Modal
        isOpen={showAnnouncementModal}
        onClose={() => setShowAnnouncementModal(false)}
        title="Create Announcement"
        size="lg"
      >
        <AnnouncementForm onClose={() => setShowAnnouncementModal(false)} />
      </Modal>

      {/* Message Detail Modal */}
      <Modal
        isOpen={!!selectedMessage}
        onClose={() => setSelectedMessage(null)}
        title={selectedMessage?.subject || (selectedMessage?.type === 'sms' ? 'SMS Message' : 'Message')}
      >
        {selectedMessage && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-sm">
              <div>
                <p><span className="text-gray-500">From:</span> {selectedMessage.from}</p>
                <p><span className="text-gray-500">To:</span> {selectedMessage.to}</p>
              </div>
              <div className="text-right">
                <p className="text-gray-500">{formatDate(selectedMessage.created_at)}</p>
                <Badge variant={selectedMessage.type === 'email' ? 'info' : 'success'}>{selectedMessage.type}</Badge>
              </div>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg whitespace-pre-wrap">{selectedMessage.body}</div>
            <div className="flex gap-2">
              <Button className="flex-1">Reply</Button>
              {selectedMessage.recipient_type === 'lead' && (
                <Button variant="outline">Convert to Lead</Button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

function ComposeForm({ type, templates, onClose }: { type: 'email' | 'sms'; templates: MessageTemplate[]; onClose: () => void }) {
  const [recipients, setRecipients] = useState('individual');

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <button
          onClick={() => setRecipients('individual')}
          className={`flex-1 p-3 border rounded-lg ${recipients === 'individual' ? 'border-blue-500 bg-blue-50' : ''}`}
        >
          <p className="font-medium">Individual</p>
          <p className="text-xs text-gray-500">Send to one person</p>
        </button>
        <button
          onClick={() => setRecipients('bulk')}
          className={`flex-1 p-3 border rounded-lg ${recipients === 'bulk' ? 'border-blue-500 bg-blue-50' : ''}`}
        >
          <p className="font-medium">Bulk</p>
          <p className="text-xs text-gray-500">Send to multiple</p>
        </button>
      </div>

      {recipients === 'individual' ? (
        <Select
          label="Recipient"
          options={[
            { value: '', label: 'Select recipient...' },
            { value: '1', label: 'John Smith (Tenant - Unit 101)' },
            { value: '2', label: 'Sarah Johnson (Tenant - Unit 203)' },
            { value: '3', label: 'New Lead - Mike Brown' },
          ]}
        />
      ) : (
        <div className="space-y-3">
          <Select
            label="Recipient Group"
            options={[
              { value: 'all_tenants', label: 'All Tenants' },
              { value: 'property', label: 'Tenants by Property' },
              { value: 'expiring', label: 'Leases Expiring (30 days)' },
              { value: 'balance', label: 'Tenants with Balance' },
              { value: 'leads', label: 'All Leads' },
            ]}
          />
          <Select
            label="Property (optional)"
            options={[
              { value: '', label: 'All Properties' },
              { value: '1', label: 'Sunset Apartments' },
              { value: '2', label: 'Parkview Residences' },
              { value: '3', label: 'Downtown Lofts' },
            ]}
          />
        </div>
      )}

      <Select
        label="Use Template (optional)"
        options={[
          { value: '', label: 'No template' },
          ...templates.filter(t => t.type === type || t.type === 'both').map(t => ({ value: t.id, label: t.name }))
        ]}
      />

      {type === 'email' && (
        <Input label="Subject" />
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
        <textarea 
          className="w-full p-2 border rounded-lg" 
          rows={type === 'sms' ? 3 : 6}
          placeholder={type === 'sms' ? 'SMS message (160 chars max)' : 'Type your message...'}
          maxLength={type === 'sms' ? 160 : undefined}
        />
        {type === 'sms' && (
          <p className="text-xs text-gray-400 mt-1">0/160 characters</p>
        )}
      </div>

      {type === 'email' && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Attachments</label>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center text-sm text-gray-500">
            Drop files or click to upload
          </div>
        </div>
      )}

      <ModalFooter>
        <Button variant="outline" onClick={onClose}>Cancel</Button>
        <Button>Send {type === 'email' ? 'Email' : 'SMS'}</Button>
      </ModalFooter>
    </div>
  );
}

function AnnouncementForm({ onClose }: { onClose: () => void }) {
  return (
    <div className="space-y-4">
      <Input label="Title" placeholder="Announcement title" />
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
        <textarea className="w-full p-2 border rounded-lg" rows={4} placeholder="Announcement message..." />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Select
          label="Send Via"
          options={[
            { value: 'email', label: 'Email Only' },
            { value: 'sms', label: 'SMS Only' },
            { value: 'both', label: 'Email & SMS' },
            { value: 'portal', label: 'Portal Only' },
          ]}
        />
        <Select
          label="Audience"
          options={[
            { value: 'all', label: 'All Tenants' },
            { value: 'property', label: 'By Property' },
            { value: 'owners', label: 'Property Owners' },
          ]}
        />
      </div>

      <Select
        label="Properties"
        options={[
          { value: 'all', label: 'All Properties' },
          { value: '1', label: 'Sunset Apartments' },
          { value: '2', label: 'Parkview Residences' },
          { value: '3', label: 'Downtown Lofts' },
        ]}
      />

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="flex items-center gap-2 mb-2">
            <input type="radio" name="timing" defaultChecked />
            <span className="text-sm">Send Now</span>
          </label>
          <label className="flex items-center gap-2">
            <input type="radio" name="timing" />
            <span className="text-sm">Schedule</span>
          </label>
        </div>
        <Input label="Schedule Date/Time" type="datetime-local" disabled />
      </div>

      <ModalFooter>
        <Button variant="outline" onClick={onClose}>Save as Draft</Button>
        <Button>Send Announcement</Button>
      </ModalFooter>
    </div>
  );
}

export default CommunicationsPage;
