// Property Compliance Tracker Component
// src/features/compliance/PropertyComplianceTracker.tsx

import React, { useState, useEffect } from 'react';
import {
  Shield,
  Calendar,
  AlertTriangle,
  CheckCircle,
  Clock,
  FileText,
  Building,
  Search,
  Filter,
  Plus,
  Edit,
  Trash2,
  Download,
  Upload,
  Bell,
  RefreshCw,
  Loader2,
  ChevronRight,
  ChevronDown,
  ExternalLink,
  Mail,
  MapPin,
  User,
  DollarSign,
  XCircle
} from 'lucide-react';
import { format, parseISO, differenceInDays, addDays, isPast, isFuture } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface ComplianceItem {
  id: string;
  property_id: string;
  property_name: string;
  property_address: string;
  category: 'license' | 'permit' | 'inspection' | 'insurance' | 'certification' | 'registration';
  name: string;
  description?: string;
  status: 'current' | 'expiring_soon' | 'expired' | 'pending' | 'not_required';
  issue_date?: string;
  expiration_date?: string;
  renewal_date?: string;
  issuing_authority: string;
  document_number?: string;
  document_url?: string;
  cost?: number;
  notes?: string;
  reminder_days: number;
  auto_remind: boolean;
  assigned_to?: string;
  last_updated: string;
}

interface ComplianceStats {
  total: number;
  current: number;
  expiring_soon: number;
  expired: number;
  pending: number;
}

interface ComplianceCategory {
  id: string;
  name: string;
  icon: React.ElementType;
  color: string;
  items: string[];
}

const complianceApi = {
  getItems: async (propertyId?: string, category?: string): Promise<ComplianceItem[]> => {
    const response = await apiClient.get('/compliance', {
      params: { property_id: propertyId, category }
    });
    return response.data;
  },
  getItem: async (id: string): Promise<ComplianceItem> => {
    const response = await apiClient.get(`/compliance/${id}`);
    return response.data;
  },
  createItem: async (data: Partial<ComplianceItem>): Promise<ComplianceItem> => {
    const response = await apiClient.post('/compliance', data);
    return response.data;
  },
  updateItem: async (id: string, data: Partial<ComplianceItem>): Promise<ComplianceItem> => {
    const response = await apiClient.patch(`/compliance/${id}`, data);
    return response.data;
  },
  deleteItem: async (id: string): Promise<void> => {
    await apiClient.delete(`/compliance/${id}`);
  },
  uploadDocument: async (id: string, file: File): Promise<void> => {
    const formData = new FormData();
    formData.append('file', file);
    await apiClient.post(`/compliance/${id}/document`, formData);
  },
  sendReminder: async (id: string): Promise<void> => {
    await apiClient.post(`/compliance/${id}/remind`);
  },
  exportReport: async (format: 'pdf' | 'xlsx'): Promise<Blob> => {
    const response = await apiClient.get('/compliance/export', {
      params: { format },
      responseType: 'blob'
    });
    return response.data;
  }
};

const categoryConfig: Record<string, ComplianceCategory> = {
  license: {
    id: 'license',
    name: 'Business Licenses',
    icon: FileText,
    color: 'bg-blue-100 text-blue-700',
    items: ['Business License', 'Rental License', 'Short-Term Rental License', 'Real Estate License']
  },
  permit: {
    id: 'permit',
    name: 'Permits',
    icon: Shield,
    color: 'bg-violet-100 text-violet-700',
    items: ['Building Permit', 'Occupancy Permit', 'Fire Permit', 'Zoning Permit', 'Pool Permit']
  },
  inspection: {
    id: 'inspection',
    name: 'Inspections',
    icon: CheckCircle,
    color: 'bg-emerald-100 text-emerald-700',
    items: ['Fire Inspection', 'Health Inspection', 'Building Inspection', 'Elevator Inspection', 'Boiler Inspection']
  },
  insurance: {
    id: 'insurance',
    name: 'Insurance',
    icon: Shield,
    color: 'bg-amber-100 text-amber-700',
    items: ['Property Insurance', 'Liability Insurance', 'Flood Insurance', 'Umbrella Policy', 'Workers Comp']
  },
  certification: {
    id: 'certification',
    name: 'Certifications',
    icon: CheckCircle,
    color: 'bg-cyan-100 text-cyan-700',
    items: ['Lead-Based Paint', 'Asbestos', 'ADA Compliance', 'Energy Certification', 'Green Building']
  },
  registration: {
    id: 'registration',
    name: 'Registrations',
    icon: FileText,
    color: 'bg-pink-100 text-pink-700',
    items: ['Property Registration', 'Landlord Registration', 'HOA Registration', 'Tax Registration']
  }
};

const statusConfig = {
  current: { label: 'Current', color: 'bg-emerald-100 text-emerald-700', icon: CheckCircle },
  expiring_soon: { label: 'Expiring Soon', color: 'bg-amber-100 text-amber-700', icon: Clock },
  expired: { label: 'Expired', color: 'bg-red-100 text-red-700', icon: XCircle },
  pending: { label: 'Pending', color: 'bg-blue-100 text-blue-700', icon: Clock },
  not_required: { label: 'Not Required', color: 'bg-gray-100 text-gray-500', icon: CheckCircle }
};

export const PropertyComplianceTracker: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<ComplianceItem[]>([]);
  const [propertyFilter, setPropertyFilter] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState<ComplianceItem | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [expandedProperties, setExpandedProperties] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadItems();
  }, [propertyFilter, categoryFilter]);

  const loadItems = async () => {
    try {
      setLoading(true);
      const data = await complianceApi.getItems(
        propertyFilter || undefined,
        categoryFilter !== 'all' ? categoryFilter : undefined
      );
      setItems(data);
    } catch (error) {
      showToast('Failed to load compliance items', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (item: ComplianceItem) => {
    if (!confirm(`Delete "${item.name}"?`)) return;
    
    try {
      await complianceApi.deleteItem(item.id);
      showToast('Item deleted', 'success');
      loadItems();
    } catch (error) {
      showToast('Failed to delete item', 'error');
    }
  };

  const handleSendReminder = async (item: ComplianceItem) => {
    try {
      await complianceApi.sendReminder(item.id);
      showToast('Reminder sent', 'success');
    } catch (error) {
      showToast('Failed to send reminder', 'error');
    }
  };

  const handleExport = async (format: 'pdf' | 'xlsx') => {
    try {
      const blob = await complianceApi.exportReport(format);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `compliance-report.${format}`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Report exported', 'success');
    } catch (error) {
      showToast('Failed to export', 'error');
    }
  };

  const toggleProperty = (propertyId: string) => {
    setExpandedProperties(prev => {
      const next = new Set(prev);
      if (next.has(propertyId)) {
        next.delete(propertyId);
      } else {
        next.add(propertyId);
      }
      return next;
    });
  };

  // Filter items
  const filteredItems = items.filter(item => {
    if (statusFilter !== 'all' && item.status !== statusFilter) return false;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        item.name.toLowerCase().includes(query) ||
        item.property_name.toLowerCase().includes(query) ||
        item.issuing_authority.toLowerCase().includes(query)
      );
    }
    return true;
  });

  // Group by property
  const groupedByProperty = filteredItems.reduce((acc, item) => {
    if (!acc[item.property_id]) {
      acc[item.property_id] = {
        property_id: item.property_id,
        property_name: item.property_name,
        property_address: item.property_address,
        items: []
      };
    }
    acc[item.property_id].items.push(item);
    return acc;
  }, {} as Record<string, { property_id: string; property_name: string; property_address: string; items: ComplianceItem[] }>);

  // Calculate stats
  const stats: ComplianceStats = {
    total: items.length,
    current: items.filter(i => i.status === 'current').length,
    expiring_soon: items.filter(i => i.status === 'expiring_soon').length,
    expired: items.filter(i => i.status === 'expired').length,
    pending: items.filter(i => i.status === 'pending').length
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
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
          <h1 className="text-2xl font-bold text-gray-900">Compliance Tracker</h1>
          <p className="text-gray-500 mt-1">Monitor licenses, permits, and inspections</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => handleExport('pdf')}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2"
          >
            <Download size={18} />
            Export
          </button>
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
          >
            <Plus size={18} />
            Add Item
          </button>
        </div>
      </div>

      {/* Alert Banner */}
      {(stats.expired > 0 || stats.expiring_soon > 0) && (
        <div className={`p-4 rounded-lg flex items-center justify-between ${
          stats.expired > 0 ? 'bg-red-50 border border-red-200' : 'bg-amber-50 border border-amber-200'
        }`}>
          <div className="flex items-center gap-3">
            <AlertTriangle className={stats.expired > 0 ? 'text-red-500' : 'text-amber-500'} size={24} />
            <div>
              <p className={`font-medium ${stats.expired > 0 ? 'text-red-800' : 'text-amber-800'}`}>
                Attention Required
              </p>
              <p className={`text-sm ${stats.expired > 0 ? 'text-red-600' : 'text-amber-600'}`}>
                {stats.expired > 0 && `${stats.expired} expired item(s)`}
                {stats.expired > 0 && stats.expiring_soon > 0 && ' and '}
                {stats.expiring_soon > 0 && `${stats.expiring_soon} item(s) expiring soon`}
              </p>
            </div>
          </div>
          <button
            onClick={() => setStatusFilter(stats.expired > 0 ? 'expired' : 'expiring_soon')}
            className={`px-4 py-2 rounded-lg font-medium ${
              stats.expired > 0 
                ? 'bg-red-600 text-white hover:bg-red-700' 
                : 'bg-amber-600 text-white hover:bg-amber-700'
            }`}
          >
            View Items
          </button>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-5 gap-4">
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-sm text-gray-500">Total Items</p>
          <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-sm text-gray-500">Current</p>
          <p className="text-2xl font-bold text-emerald-600">{stats.current}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-sm text-gray-500">Expiring Soon</p>
          <p className="text-2xl font-bold text-amber-600">{stats.expiring_soon}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-sm text-gray-500">Expired</p>
          <p className="text-2xl font-bold text-red-600">{stats.expired}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-sm text-gray-500">Pending</p>
          <p className="text-2xl font-bold text-blue-600">{stats.pending}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-4">
        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search compliance items..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            <option value="all">All Categories</option>
            {Object.entries(categoryConfig).map(([key, config]) => (
              <option key={key} value={key}>{config.name}</option>
            ))}
          </select>

          <div className="flex items-center gap-2">
            {['all', 'current', 'expiring_soon', 'expired', 'pending'].map(status => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 text-sm rounded-lg transition ${
                  statusFilter === status
                    ? 'bg-violet-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {status === 'all' ? 'All' : statusConfig[status as keyof typeof statusConfig]?.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grouped by Property */}
      <div className="space-y-4">
        {Object.values(groupedByProperty).length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center">
            <Shield className="mx-auto text-gray-300 mb-4" size={48} />
            <h3 className="font-semibold text-gray-900">No Compliance Items</h3>
            <p className="text-gray-500 mt-1">Add your first compliance item to get started</p>
          </div>
        ) : (
          Object.values(groupedByProperty).map(group => {
            const isExpanded = expandedProperties.has(group.property_id);
            const expiredCount = group.items.filter(i => i.status === 'expired').length;
            const expiringSoonCount = group.items.filter(i => i.status === 'expiring_soon').length;

            return (
              <div key={group.property_id} className="bg-white rounded-xl shadow-sm overflow-hidden">
                <button
                  onClick={() => toggleProperty(group.property_id)}
                  className="w-full p-4 flex items-center justify-between hover:bg-gray-50"
                >
                  <div className="flex items-center gap-4">
                    <Building className="text-violet-600" size={24} />
                    <div className="text-left">
                      <h3 className="font-semibold text-gray-900">{group.property_name}</h3>
                      <p className="text-sm text-gray-500 flex items-center gap-1">
                        <MapPin size={14} />
                        {group.property_address}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    {expiredCount > 0 && (
                      <Badge className="bg-red-100 text-red-700">
                        {expiredCount} expired
                      </Badge>
                    )}
                    {expiringSoonCount > 0 && (
                      <Badge className="bg-amber-100 text-amber-700">
                        {expiringSoonCount} expiring
                      </Badge>
                    )}
                    <span className="text-sm text-gray-500">{group.items.length} items</span>
                    {isExpanded ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                  </div>
                </button>

                {isExpanded && (
                  <div className="border-t">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Item</th>
                          <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Category</th>
                          <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Issuing Authority</th>
                          <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Expiration</th>
                          <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Status</th>
                          <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {group.items.map(item => {
                          const category = categoryConfig[item.category];
                          const status = statusConfig[item.status];
                          const StatusIcon = status.icon;
                          const daysUntilExpiry = item.expiration_date 
                            ? differenceInDays(parseISO(item.expiration_date), new Date())
                            : null;

                          return (
                            <tr key={item.id} className="hover:bg-gray-50">
                              <td className="px-4 py-4">
                                <div>
                                  <p className="font-medium text-gray-900">{item.name}</p>
                                  {item.document_number && (
                                    <p className="text-sm text-gray-500">#{item.document_number}</p>
                                  )}
                                </div>
                              </td>
                              <td className="px-4 py-4">
                                <Badge className={category.color}>{category.name}</Badge>
                              </td>
                              <td className="px-4 py-4 text-gray-600">{item.issuing_authority}</td>
                              <td className="px-4 py-4">
                                {item.expiration_date ? (
                                  <div>
                                    <p className="text-gray-900">
                                      {format(parseISO(item.expiration_date), 'MMM d, yyyy')}
                                    </p>
                                    {daysUntilExpiry !== null && (
                                      <p className={`text-sm ${
                                        daysUntilExpiry < 0 ? 'text-red-600' :
                                        daysUntilExpiry <= 30 ? 'text-amber-600' :
                                        'text-gray-500'
                                      }`}>
                                        {daysUntilExpiry < 0 
                                          ? `${Math.abs(daysUntilExpiry)} days overdue`
                                          : `${daysUntilExpiry} days remaining`}
                                      </p>
                                    )}
                                  </div>
                                ) : (
                                  <span className="text-gray-400">No expiration</span>
                                )}
                              </td>
                              <td className="px-4 py-4 text-center">
                                <Badge className={status.color}>
                                  <StatusIcon size={14} className="mr-1" />
                                  {status.label}
                                </Badge>
                              </td>
                              <td className="px-4 py-4">
                                <div className="flex items-center justify-end gap-2">
                                  {item.document_url && (
                                    <a
                                      href={item.document_url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
                                      title="View Document"
                                    >
                                      <ExternalLink size={16} />
                                    </a>
                                  )}
                                  <button
                                    onClick={() => handleSendReminder(item)}
                                    className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
                                    title="Send Reminder"
                                  >
                                    <Bell size={16} />
                                  </button>
                                  <button
                                    onClick={() => setSelectedItem(item)}
                                    className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
                                    title="Edit"
                                  >
                                    <Edit size={16} />
                                  </button>
                                  <button
                                    onClick={() => handleDelete(item)}
                                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                                    title="Delete"
                                  >
                                    <Trash2 size={16} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Create/Edit Modal */}
      {(showCreateModal || selectedItem) && (
        <ComplianceItemModal
          item={selectedItem}
          onClose={() => {
            setShowCreateModal(false);
            setSelectedItem(null);
          }}
          onSaved={() => {
            setShowCreateModal(false);
            setSelectedItem(null);
            loadItems();
          }}
        />
      )}
    </div>
  );
};

// Compliance Item Modal
interface ComplianceItemModalProps {
  item?: ComplianceItem | null;
  onClose: () => void;
  onSaved: () => void;
}

const ComplianceItemModal: React.FC<ComplianceItemModalProps> = ({ item, onClose, onSaved }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    property_id: item?.property_id || '',
    category: item?.category || 'license',
    name: item?.name || '',
    description: item?.description || '',
    status: item?.status || 'pending',
    issue_date: item?.issue_date || '',
    expiration_date: item?.expiration_date || '',
    issuing_authority: item?.issuing_authority || '',
    document_number: item?.document_number || '',
    cost: item?.cost?.toString() || '',
    reminder_days: item?.reminder_days || 30,
    auto_remind: item?.auto_remind ?? true,
    assigned_to: item?.assigned_to || '',
    notes: item?.notes || ''
  });
  const [file, setFile] = useState<File | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      
      const payload = {
        ...formData,
        cost: formData.cost ? parseFloat(formData.cost) : undefined
      };
      
      if (item) {
        await complianceApi.updateItem(item.id, payload);
        if (file) {
          await complianceApi.uploadDocument(item.id, file);
        }
        showToast('Item updated', 'success');
      } else {
        const newItem = await complianceApi.createItem(payload);
        if (file) {
          await complianceApi.uploadDocument(newItem.id, file);
        }
        showToast('Item created', 'success');
      }
      onSaved();
    } catch (error) {
      showToast('Failed to save item', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal 
      isOpen={true} 
      onClose={onClose} 
      title={item ? 'Edit Compliance Item' : 'Add Compliance Item'} 
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Property *
            </label>
            <select
              value={formData.property_id}
              onChange={(e) => setFormData(prev => ({ ...prev, property_id: e.target.value }))}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              <option value="">Select property...</option>
              <option value="1">Sunset Apartments</option>
              <option value="2">Downtown Plaza</option>
              <option value="3">Harbor View Complex</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Category *
            </label>
            <select
              value={formData.category}
              onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value as any }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              {Object.entries(categoryConfig).map(([key, config]) => (
                <option key={key} value={key}>{config.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Item Name *
          </label>
          <select
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            <option value="">Select or enter name...</option>
            {categoryConfig[formData.category]?.items.map(item => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Issuing Authority *
          </label>
          <input
            type="text"
            value={formData.issuing_authority}
            onChange={(e) => setFormData(prev => ({ ...prev, issuing_authority: e.target.value }))}
            required
            placeholder="e.g., City of San Francisco, State of California"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Document Number
            </label>
            <input
              type="text"
              value={formData.document_number}
              onChange={(e) => setFormData(prev => ({ ...prev, document_number: e.target.value }))}
              placeholder="License/permit number"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <select
              value={formData.status}
              onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value as any }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              {Object.entries(statusConfig).map(([key, config]) => (
                <option key={key} value={key}>{config.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Issue Date
            </label>
            <input
              type="date"
              value={formData.issue_date}
              onChange={(e) => setFormData(prev => ({ ...prev, issue_date: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Expiration Date
            </label>
            <input
              type="date"
              value={formData.expiration_date}
              onChange={(e) => setFormData(prev => ({ ...prev, expiration_date: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Cost
            </label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="number"
                value={formData.cost}
                onChange={(e) => setFormData(prev => ({ ...prev, cost: e.target.value }))}
                placeholder="0.00"
                step="0.01"
                className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Reminder Days Before Expiry
            </label>
            <input
              type="number"
              value={formData.reminder_days}
              onChange={(e) => setFormData(prev => ({ ...prev, reminder_days: parseInt(e.target.value) }))}
              min="1"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
        </div>

        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={formData.auto_remind}
            onChange={(e) => setFormData(prev => ({ ...prev, auto_remind: e.target.checked }))}
            className="rounded text-violet-600 focus:ring-violet-500"
          />
          <span className="text-sm text-gray-700">Send automatic email reminders</span>
        </label>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Upload Document (PDF)
          </label>
          <input
            type="file"
            accept=".pdf"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Notes
          </label>
          <textarea
            value={formData.notes}
            onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
            rows={3}
            placeholder="Additional notes..."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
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
            {item ? 'Update' : 'Create'} Item
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default PropertyComplianceTracker;
