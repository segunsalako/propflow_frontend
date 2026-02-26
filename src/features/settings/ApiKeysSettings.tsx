// API Keys Management Component
// src/features/settings/ApiKeysSettings.tsx

import React, { useState, useEffect } from 'react';
import {
  Key,
  Plus,
  Copy,
  Trash2,
  Eye,
  EyeOff,
  AlertTriangle,
  Check,
  Loader2,
  Clock,
  Shield
} from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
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
  { id: 'properties:read', name: 'Properties', description: 'Read property data' },
  { id: 'properties:write', name: 'Properties', description: 'Create/update properties' },
  { id: 'tenants:read', name: 'Tenants', description: 'Read tenant data' },
  { id: 'tenants:write', name: 'Tenants', description: 'Create/update tenants' },
  { id: 'leases:read', name: 'Leases', description: 'Read lease data' },
  { id: 'leases:write', name: 'Leases', description: 'Create/update leases' },
  { id: 'payments:read', name: 'Payments', description: 'Read payment data' },
  { id: 'payments:write', name: 'Payments', description: 'Record payments' },
  { id: 'maintenance:read', name: 'Maintenance', description: 'Read work orders' },
  { id: 'maintenance:write', name: 'Maintenance', description: 'Create/update work orders' },
  { id: 'reports:read', name: 'Reports', description: 'Generate reports' }
];

export const ApiKeysSettings: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newKeyData, setNewKeyData] = useState<{ id: string; key: string } | null>(null);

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
      await settingsApi.deleteApiKey(id);
      setApiKeys(prev => prev.filter(k => k.id !== id));
      showToast('API key deleted', 'success');
    } catch (error) {
      showToast('Failed to delete API key', 'error');
    }
  };

  const handleKeyCreated = (data: { id: string; key: string }) => {
    setNewKeyData(data);
    loadApiKeys();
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
              API keys provide access to your account data. Never share them publicly or commit them to version control.
            </p>
          </div>
        </div>
      </div>

      {/* API Keys List */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        {apiKeys.length === 0 ? (
          <div className="text-center py-12">
            <Key className="mx-auto text-gray-300 mb-4" size={48} />
            <p className="text-gray-500">No API keys yet</p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="mt-4 text-violet-600 hover:text-violet-700 font-medium"
            >
              Create your first API key
            </button>
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                  Key
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                  Scopes
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                  Last Used
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                  Expires
                </th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {apiKeys.map(key => (
                <tr key={key.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-gray-100 rounded-lg">
                        <Key className="text-gray-600" size={16} />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{key.name}</p>
                        <p className="text-xs text-gray-500">
                          Created {format(new Date(key.created_at), 'MMM d, yyyy')}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <code className="px-2 py-1 bg-gray-100 rounded text-sm font-mono">
                      {key.key_preview}
                    </code>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      {key.scopes.slice(0, 2).map(scope => (
                        <Badge key={scope} variant="secondary" size="sm">
                          {scope.split(':')[0]}
                        </Badge>
                      ))}
                      {key.scopes.length > 2 && (
                        <Badge variant="secondary" size="sm">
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
                  <td className="px-6 py-4 text-sm">
                    {key.expires_at ? (
                      <span className={
                        new Date(key.expires_at) < new Date()
                          ? 'text-red-600'
                          : 'text-gray-500'
                      }>
                        {format(new Date(key.expires_at), 'MMM d, yyyy')}
                      </span>
                    ) : (
                      <span className="text-gray-400">Never</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => handleDelete(key.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Create Modal */}
      <CreateApiKeyModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreated={handleKeyCreated}
      />

      {/* New Key Display Modal */}
      {newKeyData && (
        <NewKeyModal
          keyData={newKeyData}
          onClose={() => setNewKeyData(null)}
        />
      )}
    </div>
  );
};

// Create API Key Modal
interface CreateApiKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: (data: { id: string; key: string }) => void;
}

const CreateApiKeyModal: React.FC<CreateApiKeyModalProps> = ({
  isOpen,
  onClose,
  onCreated
}) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    scopes: [] as string[],
    expires_in_days: 0 // 0 = never expires
  });

  const handleScopeToggle = (scope: string) => {
    setFormData(prev => ({
      ...prev,
      scopes: prev.scopes.includes(scope)
        ? prev.scopes.filter(s => s !== scope)
        : [...prev.scopes, scope]
    }));
  };

  const handleSelectAll = () => {
    const allScopes = availableScopes.map(s => s.id);
    setFormData(prev => ({
      ...prev,
      scopes: prev.scopes.length === allScopes.length ? [] : allScopes
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.scopes.length === 0) {
      showToast('Please select at least one scope', 'error');
      return;
    }

    try {
      setLoading(true);
      const data = await settingsApi.createApiKey({
        name: formData.name,
        scopes: formData.scopes,
        expires_in_days: formData.expires_in_days || undefined
      });
      onCreated(data);
      onClose();
      setFormData({ name: '', scopes: [], expires_in_days: 0 });
    } catch (error) {
      showToast('Failed to create API key', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create API Key" size="lg">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Key Name
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            placeholder="e.g., Production Server"
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        {/* Expiration */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Expiration
          </label>
          <select
            value={formData.expires_in_days}
            onChange={(e) => setFormData(prev => ({ ...prev, expires_in_days: Number(e.target.value) }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            <option value={0}>Never expires</option>
            <option value={30}>30 days</option>
            <option value={60}>60 days</option>
            <option value={90}>90 days</option>
            <option value={180}>6 months</option>
            <option value={365}>1 year</option>
          </select>
        </div>

        {/* Scopes */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-medium text-gray-700">
              Permissions
            </label>
            <button
              type="button"
              onClick={handleSelectAll}
              className="text-sm text-violet-600 hover:text-violet-700"
            >
              {formData.scopes.length === availableScopes.length ? 'Deselect All' : 'Select All'}
            </button>
          </div>
          <div className="border border-gray-200 rounded-lg divide-y max-h-64 overflow-y-auto">
            {availableScopes.map(scope => (
              <label
                key={scope.id}
                className="flex items-center gap-3 p-3 hover:bg-gray-50 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={formData.scopes.includes(scope.id)}
                  onChange={() => handleScopeToggle(scope.id)}
                  className="h-4 w-4 text-violet-600 border-gray-300 rounded focus:ring-violet-500"
                />
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{scope.name}</p>
                  <p className="text-sm text-gray-500">{scope.description}</p>
                </div>
                <Badge variant="secondary" size="sm">
                  {scope.id.split(':')[1]}
                </Badge>
              </label>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4">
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
            Create Key
          </button>
        </div>
      </form>
    </Modal>
  );
};

// New Key Display Modal
interface NewKeyModalProps {
  keyData: { id: string; key: string };
  onClose: () => void;
}

const NewKeyModal: React.FC<NewKeyModalProps> = ({ keyData, onClose }) => {
  const { showToast } = useToast();
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(keyData.key);
    setCopied(true);
    showToast('API key copied to clipboard', 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="API Key Created">
      <div className="space-y-4">
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
          <div className="flex gap-3">
            <AlertTriangle className="text-amber-600 flex-shrink-0" size={20} />
            <div>
              <p className="font-medium text-amber-800">Save your API key now!</p>
              <p className="text-sm text-amber-700 mt-1">
                This is the only time you'll see this key. Copy it and store it securely.
              </p>
            </div>
          </div>
        </div>

        <div className="p-4 bg-gray-900 rounded-lg">
          <div className="flex items-center justify-between">
            <code className="text-emerald-400 font-mono text-sm break-all">
              {keyData.key}
            </code>
            <button
              onClick={handleCopy}
              className="ml-4 p-2 text-gray-400 hover:text-white flex-shrink-0"
            >
              {copied ? <Check size={18} /> : <Copy size={18} />}
            </button>
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700"
          >
            Done
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default ApiKeysSettings;
