// Integrations Page Component
// src/features/integrations/IntegrationsPage.tsx

import React, { useState, useEffect } from 'react';
import {
  Plug,
  Search,
  CheckCircle,
  XCircle,
  AlertTriangle,
  ExternalLink,
  Settings,
  RefreshCw,
  Loader2,
  ChevronRight,
  Zap,
  Building,
  CreditCard,
  MessageSquare,
  BarChart3,
  Shield,
  Home,
  FileText,
  Phone
} from 'lucide-react';
import { integrationsApi, Integration, IntegrationCategory } from '../../api/integrationsApi';
import { useToast } from '../../hooks/useToast';
import { formatRelativeTime } from '../../utils/formatters';

const categoryIcons: Record<string, React.ElementType> = {
  accounting: Building,
  banking: CreditCard,
  communications: MessageSquare,
  analytics: BarChart3,
  screening: Shield,
  payments: CreditCard,
  smart_home: Home,
  documents: FileText,
  marketing: Phone
};

const statusConfig: Record<string, { color: string; bg: string; icon: React.ElementType }> = {
  connected: { color: 'text-emerald-700', bg: 'bg-emerald-100', icon: CheckCircle },
  disconnected: { color: 'text-gray-500', bg: 'bg-gray-100', icon: XCircle },
  error: { color: 'text-red-700', bg: 'bg-red-100', icon: AlertTriangle },
  pending: { color: 'text-amber-700', bg: 'bg-amber-100', icon: RefreshCw }
};

export const IntegrationsPage: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<IntegrationCategory[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedIntegration, setSelectedIntegration] = useState<Integration | null>(null);
  const [connecting, setConnecting] = useState<string | null>(null);

  useEffect(() => {
    loadIntegrations();
  }, []);

  const loadIntegrations = async () => {
    try {
      setLoading(true);
      const data = await integrationsApi.getIntegrationsByCategory();
      setCategories(data);
    } catch (error) {
      showToast('Failed to load integrations', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleConnect = async (integration: Integration) => {
    try {
      setConnecting(integration.id);
      const { url } = await integrationsApi.getOAuthUrl(integration.provider);
      window.location.href = url;
    } catch (error) {
      showToast('Failed to connect integration', 'error');
      setConnecting(null);
    }
  };

  const handleDisconnect = async (integration: Integration) => {
    try {
      await integrationsApi.disconnect(integration.id);
      showToast(`${integration.name} disconnected`, 'success');
      loadIntegrations();
    } catch (error) {
      showToast('Failed to disconnect integration', 'error');
    }
  };

  const handleSync = async (integration: Integration) => {
    try {
      await integrationsApi.sync(integration.id);
      showToast(`Syncing ${integration.name}...`, 'info');
      loadIntegrations();
    } catch (error) {
      showToast('Failed to sync integration', 'error');
    }
  };

  const filteredCategories = categories.map(cat => ({
    ...cat,
    integrations: cat.integrations.filter(int =>
      int.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      int.description.toLowerCase().includes(searchQuery.toLowerCase())
    )
  })).filter(cat => 
    (!selectedCategory || cat.id === selectedCategory) &&
    cat.integrations.length > 0
  );

  const connectedCount = categories.flatMap(c => c.integrations).filter(i => i.status === 'connected').length;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="animate-spin text-violet-600" size={32} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Integrations</h1>
              <p className="text-gray-500 mt-1">
                Connect PropFlow with your favorite tools • {connectedCount} connected
              </p>
            </div>
            <button
              onClick={loadIntegrations}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
            >
              <RefreshCw size={20} />
            </button>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="mb-6 flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search integrations..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500"
            />
          </div>
          <select
            value={selectedCategory || ''}
            onChange={(e) => setSelectedCategory(e.target.value || null)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500"
          >
            <option value="">All Categories</option>
            {categories.map(cat => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
        </div>

        {/* Categories */}
        <div className="space-y-8">
          {filteredCategories.map(category => {
            const CategoryIcon = categoryIcons[category.id] || Plug;
            return (
              <div key={category.id}>
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-violet-100 rounded-lg">
                    <CategoryIcon className="text-violet-600" size={20} />
                  </div>
                  <div>
                    <h2 className="font-semibold text-gray-900">{category.name}</h2>
                    <p className="text-sm text-gray-500">{category.description}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {category.integrations.map(integration => {
                    const status = statusConfig[integration.status] || statusConfig.disconnected;
                    const StatusIcon = status.icon;

                    return (
                      <div
                        key={integration.id}
                        className="bg-white rounded-xl shadow-sm border p-4 hover:shadow-md transition cursor-pointer"
                        onClick={() => setSelectedIntegration(integration)}
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-3">
                            {integration.icon ? (
                              <img src={integration.icon} alt={integration.name} className="w-10 h-10 rounded-lg" />
                            ) : (
                              <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                                <Plug className="text-gray-400" size={20} />
                              </div>
                            )}
                            <div>
                              <h3 className="font-medium text-gray-900">{integration.name}</h3>
                              <span className={`inline-flex items-center gap-1 text-xs font-medium ${status.color}`}>
                                <StatusIcon size={12} />
                                {integration.status}
                              </span>
                            </div>
                          </div>
                          <ChevronRight className="text-gray-400" size={20} />
                        </div>

                        <p className="text-sm text-gray-500 mb-3 line-clamp-2">
                          {integration.description}
                        </p>

                        {integration.status === 'connected' && integration.last_sync && (
                          <p className="text-xs text-gray-400">
                            Last synced {formatRelativeTime(new Date(integration.last_sync))}
                          </p>
                        )}

                        <div className="mt-3 flex gap-2">
                          {integration.status === 'connected' ? (
                            <>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleSync(integration);
                                }}
                                className="flex-1 px-3 py-1.5 text-sm font-medium text-violet-600 border border-violet-200 rounded-lg hover:bg-violet-50"
                              >
                                Sync
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDisconnect(integration);
                                }}
                                className="px-3 py-1.5 text-sm font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50"
                              >
                                Disconnect
                              </button>
                            </>
                          ) : (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleConnect(integration);
                              }}
                              disabled={connecting === integration.id}
                              className="flex-1 px-3 py-1.5 text-sm font-medium text-white bg-violet-600 rounded-lg hover:bg-violet-700 disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                              {connecting === integration.id ? (
                                <Loader2 className="animate-spin" size={16} />
                              ) : (
                                <>
                                  <Zap size={16} />
                                  Connect
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {filteredCategories.length === 0 && (
          <div className="text-center py-12">
            <Plug className="mx-auto text-gray-300 mb-4" size={48} />
            <p className="text-gray-500">No integrations found</p>
          </div>
        )}
      </div>

      {/* Integration Detail Modal */}
      {selectedIntegration && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-start gap-4 mb-6">
                {selectedIntegration.icon ? (
                  <img src={selectedIntegration.icon} alt={selectedIntegration.name} className="w-16 h-16 rounded-xl" />
                ) : (
                  <div className="w-16 h-16 bg-gray-100 rounded-xl flex items-center justify-center">
                    <Plug className="text-gray-400" size={32} />
                  </div>
                )}
                <div className="flex-1">
                  <h2 className="text-xl font-semibold text-gray-900">{selectedIntegration.name}</h2>
                  <p className="text-gray-500 mt-1">{selectedIntegration.description}</p>
                </div>
              </div>

              {selectedIntegration.features && selectedIntegration.features.length > 0 && (
                <div className="mb-6">
                  <h3 className="font-medium text-gray-900 mb-3">Features</h3>
                  <ul className="space-y-2">
                    {selectedIntegration.features.map((feature, idx) => (
                      <li key={idx} className="flex items-center gap-2 text-sm text-gray-600">
                        <CheckCircle className="text-emerald-500" size={16} />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {selectedIntegration.status === 'connected' && (
                <div className="bg-gray-50 rounded-lg p-4 mb-6">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">Connected since</span>
                    <span className="text-gray-900">
                      {selectedIntegration.connected_at 
                        ? new Date(selectedIntegration.connected_at).toLocaleDateString()
                        : 'N/A'
                      }
                    </span>
                  </div>
                  {selectedIntegration.last_sync && (
                    <div className="flex items-center justify-between text-sm mt-2">
                      <span className="text-gray-500">Last sync</span>
                      <span className="text-gray-900">
                        {formatRelativeTime(new Date(selectedIntegration.last_sync))}
                      </span>
                    </div>
                  )}
                </div>
              )}

              <div className="flex gap-3">
                {selectedIntegration.status === 'connected' ? (
                  <>
                    <button
                      onClick={() => handleSync(selectedIntegration)}
                      className="flex-1 px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center justify-center gap-2"
                    >
                      <RefreshCw size={16} />
                      Sync Now
                    </button>
                    <button
                      onClick={() => setSelectedIntegration(null)}
                      className="px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 flex items-center gap-2"
                    >
                      <Settings size={16} />
                      Settings
                    </button>
                    <button
                      onClick={() => {
                        handleDisconnect(selectedIntegration);
                        setSelectedIntegration(null);
                      }}
                      className="px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg"
                    >
                      Disconnect
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => handleConnect(selectedIntegration)}
                      disabled={connecting === selectedIntegration.id}
                      className="flex-1 px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center justify-center gap-2"
                    >
                      {connecting === selectedIntegration.id ? (
                        <Loader2 className="animate-spin" size={16} />
                      ) : (
                        <>
                          <Zap size={16} />
                          Connect
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => setSelectedIntegration(null)}
                      className="px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default IntegrationsPage;
