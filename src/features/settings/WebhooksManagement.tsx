// Webhooks Management Component
// src/features/settings/WebhooksManagement.tsx

import React, { useState, useEffect } from 'react';
import {
  Webhook,
  Plus,
  Trash2,
  Edit2,
  Check,
  X,
  AlertTriangle,
  Loader2,
  RefreshCw,
  Copy,
  Eye,
  EyeOff,
  Play,
  Clock,
  ChevronDown,
  ChevronRight,
  ExternalLink
} from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { webhooksApi, WebhookEndpoint, WebhookEvent } from '../../api/webhooksApi';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';

const availableEvents = [
  { id: 'payment.received', name: 'Payment Received', description: 'When a payment is successfully processed' },
  { id: 'payment.failed', name: 'Payment Failed', description: 'When a payment attempt fails' },
  { id: 'lease.created', name: 'Lease Created', description: 'When a new lease is created' },
  { id: 'lease.signed', name: 'Lease Signed', description: 'When a lease is signed by all parties' },
  { id: 'lease.expiring', name: 'Lease Expiring', description: 'When a lease is about to expire' },
  { id: 'tenant.created', name: 'Tenant Created', description: 'When a new tenant is added' },
  { id: 'tenant.moved_out', name: 'Tenant Moved Out', description: 'When a tenant completes move-out' },
  { id: 'maintenance.created', name: 'Work Order Created', description: 'When a new work order is submitted' },
  { id: 'maintenance.completed', name: 'Work Order Completed', description: 'When a work order is completed' },
  { id: 'application.received', name: 'Application Received', description: 'When a new rental application is submitted' },
  { id: 'application.approved', name: 'Application Approved', description: 'When an application is approved' },
  { id: 'inspection.completed', name: 'Inspection Completed', description: 'When an inspection is completed' }
];

export const WebhooksManagement: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [webhooks, setWebhooks] = useState<WebhookEndpoint[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingWebhook, setEditingWebhook] = useState<WebhookEndpoint | null>(null);
  const [expandedWebhook, setExpandedWebhook] = useState<string | null>(null);
  const [testingWebhook, setTestingWebhook] = useState<string | null>(null);

  useEffect(() => {
    loadWebhooks();
  }, []);

  const loadWebhooks = async () => {
    try {
      setLoading(true);
      const data = await webhooksApi.getWebhooks();
      setWebhooks(data);
    } catch (error) {
      showToast('Failed to load webhooks', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this webhook?')) return;
    
    try {
      await webhooksApi.deleteWebhook(id);
      setWebhooks(prev => prev.filter(w => w.id !== id));
      showToast('Webhook deleted', 'success');
    } catch (error) {
      showToast('Failed to delete webhook', 'error');
    }
  };

  const handleToggle = async (webhook: WebhookEndpoint) => {
    try {
      await webhooksApi.updateWebhook(webhook.id, { enabled: !webhook.enabled });
      setWebhooks(prev => prev.map(w => 
        w.id === webhook.id ? { ...w, enabled: !w.enabled } : w
      ));
      showToast(`Webhook ${webhook.enabled ? 'disabled' : 'enabled'}`, 'success');
    } catch (error) {
      showToast('Failed to update webhook', 'error');
    }
  };

  const handleTest = async (id: string) => {
    try {
      setTestingWebhook(id);
      const result = await webhooksApi.testWebhook(id);
      if (result.success) {
        showToast('Test webhook sent successfully', 'success');
      } else {
        showToast(result.error || 'Test webhook failed', 'error');
      }
    } catch (error) {
      showToast('Failed to send test webhook', 'error');
    } finally {
      setTestingWebhook(null);
    }
  };

  const handleCreated = (webhook: WebhookEndpoint) => {
    setWebhooks(prev => [...prev, webhook]);
    setShowCreateModal(false);
  };

  const handleUpdated = (webhook: WebhookEndpoint) => {
    setWebhooks(prev => prev.map(w => w.id === webhook.id ? webhook : w));
    setEditingWebhook(null);
  };

  const getStatusBadge = (webhook: WebhookEndpoint) => {
    if (!webhook.enabled) {
      return <Badge variant="secondary">Disabled</Badge>;
    }
    if (webhook.last_delivery?.status === 'success') {
      return <Badge variant="success">Active</Badge>;
    }
    if (webhook.last_delivery?.status === 'failed') {
      return <Badge variant="danger">Failing</Badge>;
    }
    return <Badge variant="primary">Active</Badge>;
  };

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
          <h2 className="text-xl font-bold text-gray-900">Webhooks</h2>
          <p className="text-gray-500 mt-1">
            Receive real-time notifications when events occur in your account
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
        >
          <Plus size={18} />
          Add Endpoint
        </button>
      </div>

      {/* Documentation Link */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div className="flex gap-3">
            <Webhook className="text-blue-600 flex-shrink-0" size={20} />
            <div>
              <p className="font-medium text-blue-800">Webhook Documentation</p>
              <p className="text-sm text-blue-700 mt-1">
                Learn how to receive and verify webhook payloads in your application.
              </p>
            </div>
          </div>
          <a
            href="/docs/webhooks"
            target="_blank"
            className="flex items-center gap-1 text-blue-600 hover:text-blue-700 font-medium"
          >
            View Docs
            <ExternalLink size={16} />
          </a>
        </div>
      </div>

      {/* Webhooks List */}
      {webhooks.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center">
          <Webhook className="mx-auto text-gray-300 mb-4" size={48} />
          <p className="text-gray-500">No webhooks configured</p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="mt-4 px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700"
          >
            Add Your First Webhook
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {webhooks.map(webhook => (
            <div
              key={webhook.id}
              className="bg-white rounded-xl shadow-sm overflow-hidden"
            >
              {/* Webhook Header */}
              <div className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setExpandedWebhook(
                      expandedWebhook === webhook.id ? null : webhook.id
                    )}
                    className="p-1 hover:bg-gray-100 rounded"
                  >
                    {expandedWebhook === webhook.id ? (
                      <ChevronDown size={20} className="text-gray-400" />
                    ) : (
                      <ChevronRight size={20} className="text-gray-400" />
                    )}
                  </button>
                  
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-gray-900">{webhook.name}</p>
                      {getStatusBadge(webhook)}
                    </div>
                    <p className="text-sm text-gray-500 font-mono mt-1">{webhook.url}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  {/* Toggle */}
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={webhook.enabled}
                      onChange={() => handleToggle(webhook)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-violet-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-violet-600"></div>
                  </label>
                  
                  {/* Test */}
                  <button
                    onClick={() => handleTest(webhook.id)}
                    disabled={testingWebhook === webhook.id}
                    className="p-2 hover:bg-gray-100 rounded-lg"
                    title="Send test event"
                  >
                    {testingWebhook === webhook.id ? (
                      <Loader2 size={18} className="animate-spin text-gray-500" />
                    ) : (
                      <Play size={18} className="text-gray-500" />
                    )}
                  </button>
                  
                  {/* Edit */}
                  <button
                    onClick={() => setEditingWebhook(webhook)}
                    className="p-2 hover:bg-gray-100 rounded-lg"
                  >
                    <Edit2 size={18} className="text-gray-500" />
                  </button>
                  
                  {/* Delete */}
                  <button
                    onClick={() => handleDelete(webhook.id)}
                    className="p-2 hover:bg-red-50 rounded-lg"
                  >
                    <Trash2 size={18} className="text-red-500" />
                  </button>
                </div>
              </div>

              {/* Expanded Details */}
              {expandedWebhook === webhook.id && (
                <div className="border-t px-4 py-4">
                  <div className="grid grid-cols-2 gap-6">
                    {/* Subscribed Events */}
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Subscribed Events</h4>
                      <div className="flex flex-wrap gap-2">
                        {webhook.events.map(event => (
                          <Badge key={event} size="sm" variant="secondary">
                            {event}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    {/* Last Delivery */}
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Last Delivery</h4>
                      {webhook.last_delivery ? (
                        <div className="text-sm">
                          <div className="flex items-center gap-2">
                            {webhook.last_delivery.status === 'success' ? (
                              <Check size={16} className="text-emerald-500" />
                            ) : (
                              <X size={16} className="text-red-500" />
                            )}
                            <span className={
                              webhook.last_delivery.status === 'success' 
                                ? 'text-emerald-600' 
                                : 'text-red-600'
                            }>
                              {webhook.last_delivery.status === 'success' ? 'Successful' : 'Failed'}
                            </span>
                          </div>
                          <p className="text-gray-500 mt-1">
                            {formatDistanceToNow(new Date(webhook.last_delivery.timestamp), { addSuffix: true })}
                          </p>
                          {webhook.last_delivery.response_code && (
                            <p className="text-gray-500">
                              Response: {webhook.last_delivery.response_code}
                            </p>
                          )}
                        </div>
                      ) : (
                        <p className="text-sm text-gray-500">No deliveries yet</p>
                      )}
                    </div>
                  </div>

                  {/* Secret */}
                  <div className="mt-4">
                    <h4 className="font-medium text-gray-900 mb-2">Signing Secret</h4>
                    <WebhookSecret secret={webhook.secret} />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      <WebhookModal
        isOpen={showCreateModal || !!editingWebhook}
        onClose={() => {
          setShowCreateModal(false);
          setEditingWebhook(null);
        }}
        webhook={editingWebhook}
        onSave={editingWebhook ? handleUpdated : handleCreated}
      />
    </div>
  );
};

// Webhook Secret Component
const WebhookSecret: React.FC<{ secret: string }> = ({ secret }) => {
  const { showToast } = useToast();
  const [visible, setVisible] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(secret);
    showToast('Secret copied to clipboard', 'success');
  };

  return (
    <div className="flex items-center gap-2">
      <code className="flex-1 p-2 bg-gray-100 rounded font-mono text-sm">
        {visible ? secret : '•'.repeat(32)}
      </code>
      <button
        onClick={() => setVisible(!visible)}
        className="p-2 hover:bg-gray-100 rounded"
      >
        {visible ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
      <button
        onClick={handleCopy}
        className="p-2 hover:bg-gray-100 rounded"
      >
        <Copy size={18} />
      </button>
    </div>
  );
};

// Webhook Modal
interface WebhookModalProps {
  isOpen: boolean;
  onClose: () => void;
  webhook?: WebhookEndpoint | null;
  onSave: (webhook: WebhookEndpoint) => void;
}

const WebhookModal: React.FC<WebhookModalProps> = ({
  isOpen,
  onClose,
  webhook,
  onSave
}) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    url: '',
    events: [] as string[]
  });

  useEffect(() => {
    if (webhook) {
      setFormData({
        name: webhook.name,
        url: webhook.url,
        events: webhook.events
      });
    } else {
      setFormData({ name: '', url: '', events: [] });
    }
  }, [webhook]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.events.length === 0) {
      showToast('Please select at least one event', 'error');
      return;
    }

    try {
      setLoading(true);
      
      let result: WebhookEndpoint;
      if (webhook) {
        result = await webhooksApi.updateWebhook(webhook.id, formData);
      } else {
        result = await webhooksApi.createWebhook(formData);
      }
      
      showToast(webhook ? 'Webhook updated' : 'Webhook created', 'success');
      onSave(result);
    } catch (error) {
      showToast('Failed to save webhook', 'error');
    } finally {
      setLoading(false);
    }
  };

  const toggleEvent = (eventId: string) => {
    setFormData(prev => ({
      ...prev,
      events: prev.events.includes(eventId)
        ? prev.events.filter(e => e !== eventId)
        : [...prev.events, eventId]
    }));
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={webhook ? 'Edit Webhook' : 'Add Webhook Endpoint'}
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Name
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            placeholder="e.g., My Server"
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Endpoint URL
          </label>
          <input
            type="url"
            value={formData.url}
            onChange={(e) => setFormData(prev => ({ ...prev, url: e.target.value }))}
            placeholder="https://your-server.com/webhooks"
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
          <p className="text-sm text-gray-500 mt-1">
            Must be a valid HTTPS URL
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Events to Subscribe
          </label>
          <div className="space-y-2 max-h-64 overflow-y-auto border border-gray-200 rounded-lg p-3">
            {availableEvents.map(event => (
              <label
                key={event.id}
                className="flex items-start gap-3 p-2 rounded-lg hover:bg-gray-50 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={formData.events.includes(event.id)}
                  onChange={() => toggleEvent(event.id)}
                  className="mt-1 h-4 w-4 text-violet-600 border-gray-300 rounded focus:ring-violet-500"
                />
                <div>
                  <p className="font-medium text-gray-900">{event.name}</p>
                  <p className="text-sm text-gray-500">{event.description}</p>
                </div>
              </label>
            ))}
          </div>
          <p className="text-sm text-gray-500 mt-2">
            {formData.events.length} event{formData.events.length !== 1 ? 's' : ''} selected
          </p>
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
            {webhook ? 'Save Changes' : 'Create Webhook'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default WebhooksManagement;
