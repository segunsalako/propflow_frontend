// API Keys Management Component
// src/features/settings/ApiKeysManagement.tsx

import React, { useState, useEffect } from 'react';
import {
  Key,
  Plus,
  Copy,
  Trash2,
  Eye,
  EyeOff,
  Clock,
  Check,
  AlertTriangle,
  Loader2,
  Shield,
  RefreshCw,
  Calendar
} from 'lucide-react';
import { format, formatDistanceToNow, addDays } from 'date-fns';
import { settingsApi } from '../../api/settingsApi';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';

interface ApiKey {
  id: string;
  name: string;
  key_preview: string;
  scopes: string[];
  last_used?: string;
  expires_at?: string;
  created_at: string;
}

const availableScopes = [
  { id: 'properties:read', name: 'Properties (Read)', description: 'View properties and units' },
  { id: 'properties:write', name: 'Properties (Write)', description: 'Create and update properties' },
  { id: 'tenants:read', name: 'Tenants (Read)', description: 'View tenant information' },
  { id: 'tenants:write', name: 'Tenants (Write)', description: 'Create and update tenants' },
  { id: 'leases:read', name: 'Leases (Read)', description: 'View lease agreements' },
  { id: 'leases:write', name: 'Leases (Write)', description: 'Create and manage leases' },
  { id: 'payments:read', name: 'Payments (Read)', description: 'View payment history' },
  { id: 'payments:write', name: 'Payments (Write)', description: 'Record payments' },
  { id: 'maintenance:read', name: 'Maintenance (Read)', description: 'View work orders' },
  { id: 'maintenance:write', name: 'Maintenance (Write)', description: 'Create and update work orders' },
  { id: 'reports:read', name: 'Reports (Read)', description: 'Generate and view reports' },
  { id: 'webhooks:manage', name: 'Webhooks', description: 'Manage webhook subscriptions' }
];

export const ApiKeysManagement: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showNewKeyModal, setShowNewKeyModal] = useState(false);
  const [newKey, setNewKey] = useState<{ id: string; key: string } | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    loadApiKeys();
  }, []);

  const loadApiKeys = async () => {
    try {
      setLoading(true);
      const keys = await settingsApi.getApiKeys();
      setApiKeys(keys);
    } catch (error) {
      showToast('Failed to load API keys', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this API key? This action cannot be undone.')) {
      return;
    }

    try {
      setDeletingId(id);
      await settingsApi.deleteApiKey(id);
      setApiKeys(prev => prev.filter(k => k.id !== id));
      showToast('API key deleted', 'success');
    } catch (error) {
      showToast('Failed to delete API key', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  const handleKeyCreated = (keyData: { id: string; key: string }, name: string, scopes: string[], expiresAt?: string) => {
    setNewKey(keyData);
    setShowCreateModal(false);
    setShowNewKeyModal(true);
    
    // Add to list
    setApiKeys(prev => [...prev, {
      id: keyData.id,
      name,
      key_preview: `${keyData.key.slice(0, 8)}...${keyData.key.slice(-4)}`,
      scopes,
      expires_at: expiresAt,
      created_at: new Date().toISOString()
    }]);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    showToast('Copied to clipboard', 'success');
  };

  const isExpired = (expiresAt?: string) => {
    if (!expiresAt) return false;
    return new Date(expiresAt) < new Date();
  };

  const isExpiringSoon = (expiresAt?: string) => {
    if (!expiresAt) return false;
    const expDate = new Date(expiresAt);
    const weekFromNow = addDays(new Date(), 7);
    return expDate > new Date() && expDate < weekFromNow;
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
          <h2 className="text-xl font-bold text-gray-900">API Keys</h2>
          <p className="text-gray-500 mt-1">
            Manage API keys for programmatic access to your account
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
        >
          <Plus size={18} />
          Create API Key
        </button>
      </div>

      {/* Security Notice */}
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
        <div className="flex gap-3">
          <Shield className="text-amber-600 flex-shrink-0" size={20} />
          <div>
            <p className="font-medium text-amber-800">Keep your API keys secure</p>
            <p className="text-sm text-amber-700 mt-1">
              API keys grant programmatic access to your account. Never share them publicly or commit them to version control.
              Use environment variables to store keys securely.
            </p>
          </div>
        </div>
      </div>

      {/* API Keys List */}
      {apiKeys.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center">
          <Key className="mx-auto text-gray-300 mb-4" size={48} />
          <p className="text-gray-500">No API keys created yet</p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="mt-4 px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700"
          >
            Create Your First API Key
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Name</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Key</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Scopes</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Last Used</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Expires</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {apiKeys.map(key => (
                <tr key={key.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <Key className="text-gray-400" size={20} />
                      <div>
                        <p className="font-medium text-gray-900">{key.name}</p>
                        <p className="text-sm text-gray-500">
                          Created {format(new Date(key.created_at), 'MMM d, yyyy')}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <code className="text-sm bg-gray-100 px-2 py-1 rounded font-mono">
                        {key.key_preview}
                      </code>
                      <button
                        onClick={() => copyToClipboard(key.key_preview)}
                        className="p-1 hover:bg-gray-200 rounded"
                        title="Copy preview"
                      >
                        <Copy size={14} className="text-gray-400" />
                      </button>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      {key.scopes.slice(0, 2).map(scope => (
                        <Badge key={scope} size="sm" variant="secondary">
                          {scope.split(':')[0]}
                        </Badge>
                      ))}
                      {key.scopes.length > 2 && (
                        <Badge size="sm" variant="secondary">
                          +{key.scopes.length - 2}
                        </Badge>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {key.last_used 
                      ? formatDistanceToNow(new Date(key.last_used), { addSuffix: true })
                      : 'Never'
                    }
                  </td>
                  <td className="px-6 py-4">
                    {key.expires_at ? (
                      <div className="flex items-center gap-2">
                        {isExpired(key.expires_at) ? (
                          <Badge variant="danger" size="sm">Expired</Badge>
                        ) : isExpiringSoon(key.expires_at) ? (
                          <Badge variant="warning" size="sm">
                            Expires {formatDistanceToNow(new Date(key.expires_at), { addSuffix: true })}
                          </Badge>
                        ) : (
                          <span className="text-sm text-gray-500">
                            {format(new Date(key.expires_at), 'MMM d, yyyy')}
                          </span>
                        )}
                      </div>
                    ) : (
                      <span className="text-sm text-gray-500">Never</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => handleDelete(key.id)}
                      disabled={deletingId === key.id}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg disabled:opacity-50"
                    >
                      {deletingId === key.id ? (
                        <Loader2 size={18} className="animate-spin" />
                      ) : (
                        <Trash2 size={18} />
                      )}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create API Key Modal */}
      <CreateApiKeyModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onKeyCreated={handleKeyCreated}
      />

      {/* New Key Display Modal */}
      {newKey && (
        <NewKeyModal
          isOpen={showNewKeyModal}
          onClose={() => {
            setShowNewKeyModal(false);
            setNewKey(null);
          }}
          apiKey={newKey.key}
        />
      )}
    </div>
  );
};

// Create API Key Modal
interface CreateApiKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onKeyCreated: (keyData: { id: string; key: string }, name: string, scopes: string[], expiresAt?: string) => void;
}

const CreateApiKeyModal: React.FC<CreateApiKeyModalProps> = ({
  isOpen,
  onClose,
  onKeyCreated
}) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState('');
  const [selectedScopes, setSelectedScopes] = useState<Set<string>>(new Set());
  const [expiresInDays, setExpiresInDays] = useState<number | null>(90);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim()) {
      showToast('Please enter a name for the API key', 'error');
      return;
    }
    
    if (selectedScopes.size === 0) {
      showToast('Please select at least one scope', 'error');
      return;
    }

    try {
      setLoading(true);
      const result = await settingsApi.createApiKey({
        name: name.trim(),
        scopes: Array.from(selectedScopes),
        expires_in_days: expiresInDays || undefined
      });
      
      const expiresAt = expiresInDays 
        ? addDays(new Date(), expiresInDays).toISOString() 
        : undefined;
      
      onKeyCreated(result, name.trim(), Array.from(selectedScopes), expiresAt);
      
      // Reset form
      setName('');
      setSelectedScopes(new Set());
      setExpiresInDays(90);
    } catch (error) {
      showToast('Failed to create API key', 'error');
    } finally {
      setLoading(false);
    }
  };

  const toggleScope = (scopeId: string) => {
    setSelectedScopes(prev => {
      const next = new Set(prev);
      if (next.has(scopeId)) {
        next.delete(scopeId);
      } else {
        next.add(scopeId);
      }
      return next;
    });
  };

  const selectAllScopes = () => {
    setSelectedScopes(new Set(availableScopes.map(s => s.id)));
  };

  const clearAllScopes = () => {
    setSelectedScopes(new Set());
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create API Key" size="lg">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Key Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Key Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Production Server, CI/CD Pipeline"
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
          <p className="text-sm text-gray-500 mt-1">
            A descriptive name to help you identify this key
          </p>
        </div>

        {/* Expiration */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Expiration
          </label>
          <select
            value={expiresInDays ?? 'never'}
            onChange={(e) => setExpiresInDays(e.target.value === 'never' ? null : parseInt(e.target.value))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            <option value="30">30 days</option>
            <option value="60">60 days</option>
            <option value="90">90 days</option>
            <option value="180">180 days</option>
            <option value="365">1 year</option>
            <option value="never">Never expire</option>
          </select>
        </div>

        {/* Scopes */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-medium text-gray-700">
              Permissions
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={selectAllScopes}
                className="text-sm text-violet-600 hover:text-violet-700"
              >
                Select all
              </button>
              <span className="text-gray-300">|</span>
              <button
                type="button"
                onClick={clearAllScopes}
                className="text-sm text-violet-600 hover:text-violet-700"
              >
                Clear all
              </button>
            </div>
          </div>
          
          <div className="space-y-2 max-h-64 overflow-y-auto border border-gray-200 rounded-lg p-3">
            {availableScopes.map(scope => (
              <label
                key={scope.id}
                className="flex items-start gap-3 p-2 rounded-lg hover:bg-gray-50 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={selectedScopes.has(scope.id)}
                  onChange={() => toggleScope(scope.id)}
                  className="mt-1 h-4 w-4 text-violet-600 border-gray-300 rounded focus:ring-violet-500"
                />
                <div>
                  <p className="font-medium text-gray-900">{scope.name}</p>
                  <p className="text-sm text-gray-500">{scope.description}</p>
                </div>
              </label>
            ))}
          </div>
          
          <p className="text-sm text-gray-500 mt-2">
            {selectedScopes.size} permission{selectedScopes.size !== 1 ? 's' : ''} selected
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
            Create API Key
          </button>
        </div>
      </form>
    </Modal>
  );
};

// New Key Display Modal
interface NewKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
  apiKey: string;
}

const NewKeyModal: React.FC<NewKeyModalProps> = ({
  isOpen,
  onClose,
  apiKey
}) => {
  const { showToast } = useToast();
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(apiKey);
    setCopied(true);
    showToast('API key copied to clipboard', 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="API Key Created">
      <div className="space-y-4">
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
          <div className="flex gap-3">
            <AlertTriangle className="text-amber-600 flex-shrink-0" size={20} />
            <div>
              <p className="font-medium text-amber-800">Save this key now</p>
              <p className="text-sm text-amber-700 mt-1">
                This is the only time you'll see this API key. Make sure to copy it and store it securely.
              </p>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Your API Key
          </label>
          <div className="flex gap-2">
            <code className="flex-1 p-3 bg-gray-900 text-emerald-400 rounded-lg font-mono text-sm break-all">
              {apiKey}
            </code>
            <button
              onClick={handleCopy}
              className={`px-4 rounded-lg font-medium flex items-center gap-2 ${
                copied 
                  ? 'bg-emerald-100 text-emerald-700' 
                  : 'bg-violet-600 text-white hover:bg-violet-700'
              }`}
            >
              {copied ? <Check size={18} /> : <Copy size={18} />}
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-gray-900 text-white font-medium rounded-lg hover:bg-gray-800"
          >
            I've Saved My Key
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default ApiKeysManagement;
