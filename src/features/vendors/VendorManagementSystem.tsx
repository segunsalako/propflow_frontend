// Vendor Management System Component
// src/features/vendors/VendorManagementSystem.tsx

import React, { useState, useEffect } from 'react';
import {
  Users,
  Plus,
  Search,
  Filter,
  Edit,
  Trash2,
  Phone,
  Mail,
  MapPin,
  Star,
  StarOff,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  Building,
  Wrench,
  FileText,
  DollarSign,
  Calendar,
  ChevronRight,
  ChevronDown,
  Loader2,
  ExternalLink,
  Eye,
  Download,
  Send,
  Briefcase,
  Award,
  Shield,
  Zap,
  Droplet,
  Wind,
  Flame,
  Lock,
  Bug,
  Home,
  Truck,
  Paintbrush,
  Scissors,
  MoreVertical
} from 'lucide-react';
import { format, parseISO, formatDistanceToNow, differenceInDays } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface Vendor {
  id: string;
  name: string;
  company_name?: string;
  categories: string[];
  status: 'active' | 'inactive' | 'pending' | 'suspended';
  is_preferred: boolean;
  contact: {
    email: string;
    phone: string;
    address?: string;
    city?: string;
    state?: string;
    zip?: string;
  };
  billing: {
    hourly_rate?: number;
    flat_rate?: number;
    payment_terms: string;
    tax_id?: string;
  };
  insurance: {
    has_insurance: boolean;
    policy_number?: string;
    expiration_date?: string;
    coverage_amount?: number;
  };
  license: {
    has_license: boolean;
    license_number?: string;
    expiration_date?: string;
    state?: string;
  };
  rating: number;
  total_jobs: number;
  completed_jobs: number;
  average_response_time?: number;
  notes?: string;
  documents: VendorDocument[];
  created_at: string;
  updated_at: string;
}

interface VendorDocument {
  id: string;
  name: string;
  type: 'insurance' | 'license' | 'contract' | 'w9' | 'other';
  url: string;
  expiration_date?: string;
  uploaded_at: string;
}

interface VendorJob {
  id: string;
  vendor_id: string;
  property_name: string;
  unit_number?: string;
  description: string;
  status: 'assigned' | 'in_progress' | 'completed' | 'cancelled';
  scheduled_date?: string;
  completed_date?: string;
  cost?: number;
  rating?: number;
  feedback?: string;
  created_at: string;
}

const vendorApi = {
  getVendors: async (category?: string, status?: string): Promise<Vendor[]> => {
    const response = await apiClient.get('/vendors', { params: { category, status } });
    return response.data;
  },
  getVendor: async (id: string): Promise<Vendor> => {
    const response = await apiClient.get(`/vendors/${id}`);
    return response.data;
  },
  createVendor: async (data: Partial<Vendor>): Promise<Vendor> => {
    const response = await apiClient.post('/vendors', data);
    return response.data;
  },
  updateVendor: async (id: string, data: Partial<Vendor>): Promise<Vendor> => {
    const response = await apiClient.patch(`/vendors/${id}`, data);
    return response.data;
  },
  deleteVendor: async (id: string): Promise<void> => {
    await apiClient.delete(`/vendors/${id}`);
  },
  togglePreferred: async (id: string): Promise<void> => {
    await apiClient.post(`/vendors/${id}/toggle-preferred`);
  },
  getJobs: async (vendorId: string): Promise<VendorJob[]> => {
    const response = await apiClient.get(`/vendors/${vendorId}/jobs`);
    return response.data;
  },
  uploadDocument: async (vendorId: string, file: File, type: string): Promise<VendorDocument> => {
    const formData = new FormData();
    formData.append('document', file);
    formData.append('type', type);
    const response = await apiClient.post(`/vendors/${vendorId}/documents`, formData);
    return response.data;
  },
  sendInvite: async (email: string): Promise<void> => {
    await apiClient.post('/vendors/invite', { email });
  }
};

const categoryConfig: Record<string, { icon: React.ElementType; color: string }> = {
  plumbing: { icon: Droplet, color: 'bg-blue-100 text-blue-700' },
  electrical: { icon: Zap, color: 'bg-amber-100 text-amber-700' },
  hvac: { icon: Wind, color: 'bg-cyan-100 text-cyan-700' },
  appliances: { icon: Flame, color: 'bg-orange-100 text-orange-700' },
  locksmith: { icon: Lock, color: 'bg-violet-100 text-violet-700' },
  pest_control: { icon: Bug, color: 'bg-red-100 text-red-700' },
  general: { icon: Wrench, color: 'bg-gray-100 text-gray-700' },
  cleaning: { icon: Home, color: 'bg-emerald-100 text-emerald-700' },
  landscaping: { icon: Scissors, color: 'bg-green-100 text-green-700' },
  painting: { icon: Paintbrush, color: 'bg-pink-100 text-pink-700' },
  moving: { icon: Truck, color: 'bg-purple-100 text-purple-700' },
  roofing: { icon: Building, color: 'bg-slate-100 text-slate-700' }
};

const statusConfig = {
  active: { label: 'Active', color: 'bg-emerald-100 text-emerald-700' },
  inactive: { label: 'Inactive', color: 'bg-gray-100 text-gray-500' },
  pending: { label: 'Pending', color: 'bg-amber-100 text-amber-700' },
  suspended: { label: 'Suspended', color: 'bg-red-100 text-red-700' }
};

export const VendorManagementSystem: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  useEffect(() => {
    loadVendors();
  }, [categoryFilter, statusFilter]);

  const loadVendors = async () => {
    try {
      setLoading(true);
      const data = await vendorApi.getVendors(
        categoryFilter !== 'all' ? categoryFilter : undefined,
        statusFilter !== 'all' ? statusFilter : undefined
      );
      setVendors(data);
    } catch (error) {
      showToast('Failed to load vendors', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (vendor: Vendor) => {
    if (!confirm(`Delete vendor "${vendor.name}"?`)) return;
    
    try {
      await vendorApi.deleteVendor(vendor.id);
      showToast('Vendor deleted', 'success');
      loadVendors();
    } catch (error) {
      showToast('Failed to delete vendor', 'error');
    }
  };

  const handleTogglePreferred = async (vendor: Vendor) => {
    try {
      await vendorApi.togglePreferred(vendor.id);
      showToast(vendor.is_preferred ? 'Removed from preferred' : 'Added to preferred', 'success');
      loadVendors();
    } catch (error) {
      showToast('Failed to update preferred status', 'error');
    }
  };

  const filteredVendors = vendors.filter(vendor => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        vendor.name.toLowerCase().includes(query) ||
        vendor.company_name?.toLowerCase().includes(query) ||
        vendor.contact.email.toLowerCase().includes(query)
      );
    }
    return true;
  });

  const stats = {
    total: vendors.length,
    active: vendors.filter(v => v.status === 'active').length,
    preferred: vendors.filter(v => v.is_preferred).length,
    expiringDocs: vendors.filter(v => {
      const insuranceExpiring = v.insurance.expiration_date && 
        differenceInDays(parseISO(v.insurance.expiration_date), new Date()) < 30;
      const licenseExpiring = v.license.expiration_date && 
        differenceInDays(parseISO(v.license.expiration_date), new Date()) < 30;
      return insuranceExpiring || licenseExpiring;
    }).length
  };

  if (loading && vendors.length === 0) {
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
          <h1 className="text-2xl font-bold text-gray-900">Vendor Management</h1>
          <p className="text-gray-500 mt-1">Manage contractors and service providers</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
        >
          <Plus size={18} />
          Add Vendor
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Vendors</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
            </div>
            <Users className="text-gray-400" size={24} />
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Active</p>
              <p className="text-2xl font-bold text-emerald-600">{stats.active}</p>
            </div>
            <CheckCircle className="text-emerald-400" size={24} />
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Preferred</p>
              <p className="text-2xl font-bold text-amber-600">{stats.preferred}</p>
            </div>
            <Star className="text-amber-400" size={24} />
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Expiring Docs</p>
              <p className="text-2xl font-bold text-red-600">{stats.expiringDocs}</p>
            </div>
            <AlertTriangle className="text-red-400" size={24} />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-4">
        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search vendors..."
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
            {Object.keys(categoryConfig).map(cat => (
              <option key={cat} value={cat}>{cat.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase())}</option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            <option value="all">All Status</option>
            {Object.entries(statusConfig).map(([key, config]) => (
              <option key={key} value={key}>{config.label}</option>
            ))}
          </select>

          <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 ${viewMode === 'grid' ? 'bg-violet-100 text-violet-600' : 'text-gray-400 hover:bg-gray-50'}`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
              </svg>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 ${viewMode === 'list' ? 'bg-violet-100 text-violet-600' : 'text-gray-400 hover:bg-gray-50'}`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Vendors Grid */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-3 gap-4">
          {filteredVendors.map(vendor => (
            <VendorCard
              key={vendor.id}
              vendor={vendor}
              onView={() => setSelectedVendor(vendor)}
              onEdit={() => {
                setSelectedVendor(vendor);
                setShowEditModal(true);
              }}
              onDelete={() => handleDelete(vendor)}
              onTogglePreferred={() => handleTogglePreferred(vendor)}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Vendor</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Categories</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Contact</th>
                <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Rating</th>
                <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Jobs</th>
                <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Status</th>
                <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredVendors.map(vendor => (
                <tr key={vendor.id} className="hover:bg-gray-50">
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-violet-100 rounded-full flex items-center justify-center">
                        <span className="font-bold text-violet-600">
                          {vendor.name.charAt(0)}
                        </span>
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-gray-900">{vendor.name}</p>
                          {vendor.is_preferred && (
                            <Star className="text-amber-500 fill-amber-500" size={14} />
                          )}
                        </div>
                        {vendor.company_name && (
                          <p className="text-sm text-gray-500">{vendor.company_name}</p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex flex-wrap gap-1">
                      {vendor.categories.slice(0, 2).map(cat => {
                        const config = categoryConfig[cat];
                        return (
                          <Badge key={cat} className={config?.color || 'bg-gray-100 text-gray-700'}>
                            {cat.replace('_', ' ')}
                          </Badge>
                        );
                      })}
                      {vendor.categories.length > 2 && (
                        <Badge className="bg-gray-100 text-gray-500">
                          +{vendor.categories.length - 2}
                        </Badge>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <p className="text-sm text-gray-600">{vendor.contact.phone}</p>
                    <p className="text-sm text-gray-400">{vendor.contact.email}</p>
                  </td>
                  <td className="px-4 py-4 text-center">
                    <div className="flex items-center justify-center gap-1">
                      <Star className="text-amber-500 fill-amber-500" size={14} />
                      <span className="font-medium text-gray-900">{vendor.rating.toFixed(1)}</span>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-center">
                    <span className="text-gray-600">{vendor.completed_jobs}/{vendor.total_jobs}</span>
                  </td>
                  <td className="px-4 py-4 text-center">
                    <Badge className={statusConfig[vendor.status].color}>
                      {statusConfig[vendor.status].label}
                    </Badge>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => setSelectedVendor(vendor)}
                        className="p-2 text-gray-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg"
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        onClick={() => {
                          setSelectedVendor(vendor);
                          setShowEditModal(true);
                        }}
                        className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(vendor)}
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {filteredVendors.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center">
          <Users className="mx-auto text-gray-300 mb-4" size={48} />
          <h3 className="font-semibold text-gray-900">No Vendors Found</h3>
          <p className="text-gray-500 mt-1">Add your first vendor to get started</p>
        </div>
      )}

      {/* Create Modal */}
      {showCreateModal && (
        <VendorFormModal
          onClose={() => setShowCreateModal(false)}
          onSaved={() => {
            setShowCreateModal(false);
            loadVendors();
          }}
        />
      )}

      {/* Edit Modal */}
      {showEditModal && selectedVendor && (
        <VendorFormModal
          vendor={selectedVendor}
          onClose={() => {
            setShowEditModal(false);
            setSelectedVendor(null);
          }}
          onSaved={() => {
            setShowEditModal(false);
            setSelectedVendor(null);
            loadVendors();
          }}
        />
      )}

      {/* Detail Modal */}
      {selectedVendor && !showEditModal && (
        <VendorDetailModal
          vendor={selectedVendor}
          onClose={() => setSelectedVendor(null)}
          onEdit={() => setShowEditModal(true)}
          onTogglePreferred={() => handleTogglePreferred(selectedVendor)}
        />
      )}
    </div>
  );
};

// Vendor Card Component
interface VendorCardProps {
  vendor: Vendor;
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onTogglePreferred: () => void;
}

const VendorCard: React.FC<VendorCardProps> = ({
  vendor,
  onView,
  onEdit,
  onDelete,
  onTogglePreferred
}) => {
  const hasExpiringDocs = (vendor.insurance.expiration_date && 
    differenceInDays(parseISO(vendor.insurance.expiration_date), new Date()) < 30) ||
    (vendor.license.expiration_date && 
    differenceInDays(parseISO(vendor.license.expiration_date), new Date()) < 30);

  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition">
      <div className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-violet-100 rounded-full flex items-center justify-center">
              <span className="text-lg font-bold text-violet-600">
                {vendor.name.charAt(0)}
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-gray-900">{vendor.name}</h3>
                {vendor.is_preferred && (
                  <Star className="text-amber-500 fill-amber-500" size={16} />
                )}
              </div>
              {vendor.company_name && (
                <p className="text-sm text-gray-500">{vendor.company_name}</p>
              )}
            </div>
          </div>
          <Badge className={statusConfig[vendor.status].color}>
            {statusConfig[vendor.status].label}
          </Badge>
        </div>

        {/* Categories */}
        <div className="flex flex-wrap gap-1 mt-4">
          {vendor.categories.map(cat => {
            const config = categoryConfig[cat];
            const Icon = config?.icon || Wrench;
            return (
              <Badge key={cat} className={config?.color || 'bg-gray-100 text-gray-700'}>
                <Icon size={12} className="mr-1" />
                {cat.replace('_', ' ')}
              </Badge>
            );
          })}
        </div>

        {/* Contact Info */}
        <div className="mt-4 space-y-2 text-sm">
          <div className="flex items-center gap-2 text-gray-600">
            <Phone size={14} />
            {vendor.contact.phone}
          </div>
          <div className="flex items-center gap-2 text-gray-600">
            <Mail size={14} />
            {vendor.contact.email}
          </div>
        </div>

        {/* Stats */}
        <div className="mt-4 flex items-center gap-4">
          <div className="flex items-center gap-1">
            <Star className="text-amber-500 fill-amber-500" size={16} />
            <span className="font-medium text-gray-900">{vendor.rating.toFixed(1)}</span>
          </div>
          <div className="text-sm text-gray-500">
            {vendor.completed_jobs} jobs completed
          </div>
        </div>

        {/* Alerts */}
        {hasExpiringDocs && (
          <div className="mt-4 p-2 bg-amber-50 rounded-lg flex items-center gap-2 text-sm text-amber-700">
            <AlertTriangle size={14} />
            Documents expiring soon
          </div>
        )}

        {/* Compliance Badges */}
        <div className="mt-4 flex items-center gap-2">
          {vendor.insurance.has_insurance && (
            <div className="p-1.5 bg-emerald-100 rounded-full" title="Insured">
              <Shield className="text-emerald-600" size={14} />
            </div>
          )}
          {vendor.license.has_license && (
            <div className="p-1.5 bg-blue-100 rounded-full" title="Licensed">
              <Award className="text-blue-600" size={14} />
            </div>
          )}
        </div>
      </div>

      <div className="px-6 py-3 bg-gray-50 flex items-center justify-between">
        <button
          onClick={onTogglePreferred}
          className={`p-2 rounded-lg ${
            vendor.is_preferred 
              ? 'text-amber-500' 
              : 'text-gray-400 hover:text-amber-500 hover:bg-amber-50'
          }`}
        >
          {vendor.is_preferred ? (
            <Star className="fill-current" size={18} />
          ) : (
            <StarOff size={18} />
          )}
        </button>
        <div className="flex items-center gap-1">
          <button
            onClick={onView}
            className="p-2 text-gray-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg"
          >
            <Eye size={16} />
          </button>
          <button
            onClick={onEdit}
            className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
          >
            <Edit size={16} />
          </button>
          <button
            onClick={onDelete}
            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

// Vendor Form Modal
interface VendorFormModalProps {
  vendor?: Vendor;
  onClose: () => void;
  onSaved: () => void;
}

const VendorFormModal: React.FC<VendorFormModalProps> = ({ vendor, onClose, onSaved }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'basic' | 'billing' | 'compliance'>('basic');
  const [formData, setFormData] = useState({
    name: vendor?.name || '',
    company_name: vendor?.company_name || '',
    categories: vendor?.categories || [],
    status: vendor?.status || 'active',
    contact: {
      email: vendor?.contact.email || '',
      phone: vendor?.contact.phone || '',
      address: vendor?.contact.address || '',
      city: vendor?.contact.city || '',
      state: vendor?.contact.state || '',
      zip: vendor?.contact.zip || ''
    },
    billing: {
      hourly_rate: vendor?.billing.hourly_rate || 0,
      flat_rate: vendor?.billing.flat_rate || 0,
      payment_terms: vendor?.billing.payment_terms || 'net_30',
      tax_id: vendor?.billing.tax_id || ''
    },
    insurance: {
      has_insurance: vendor?.insurance.has_insurance || false,
      policy_number: vendor?.insurance.policy_number || '',
      expiration_date: vendor?.insurance.expiration_date || '',
      coverage_amount: vendor?.insurance.coverage_amount || 0
    },
    license: {
      has_license: vendor?.license.has_license || false,
      license_number: vendor?.license.license_number || '',
      expiration_date: vendor?.license.expiration_date || '',
      state: vendor?.license.state || ''
    },
    notes: vendor?.notes || ''
  });

  const toggleCategory = (cat: string) => {
    setFormData(prev => ({
      ...prev,
      categories: prev.categories.includes(cat)
        ? prev.categories.filter(c => c !== cat)
        : [...prev.categories, cat]
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      if (vendor) {
        await vendorApi.updateVendor(vendor.id, formData);
        showToast('Vendor updated', 'success');
      } else {
        await vendorApi.createVendor(formData);
        showToast('Vendor created', 'success');
      }
      onSaved();
    } catch (error) {
      showToast('Failed to save vendor', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title={vendor ? 'Edit Vendor' : 'Add Vendor'} size="lg">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Tabs */}
        <div className="flex border-b">
          {['basic', 'billing', 'compliance'].map(tab => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab as any)}
              className={`px-4 py-2 font-medium border-b-2 -mb-px ${
                activeTab === tab
                  ? 'border-violet-500 text-violet-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* Basic Info */}
        {activeTab === 'basic' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Contact Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Company Name
                </label>
                <input
                  type="text"
                  value={formData.company_name}
                  onChange={(e) => setFormData(prev => ({ ...prev, company_name: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Service Categories *
              </label>
              <div className="flex flex-wrap gap-2">
                {Object.entries(categoryConfig).map(([key, config]) => {
                  const Icon = config.icon;
                  const isSelected = formData.categories.includes(key);
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => toggleCategory(key)}
                      className={`px-3 py-2 rounded-lg border-2 flex items-center gap-2 transition ${
                        isSelected
                          ? 'border-violet-500 bg-violet-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <Icon size={16} />
                      <span className="capitalize">{key.replace('_', ' ')}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email *
                </label>
                <input
                  type="email"
                  value={formData.contact.email}
                  onChange={(e) => setFormData(prev => ({ 
                    ...prev, 
                    contact: { ...prev.contact, email: e.target.value }
                  }))}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone *
                </label>
                <input
                  type="tel"
                  value={formData.contact.phone}
                  onChange={(e) => setFormData(prev => ({ 
                    ...prev, 
                    contact: { ...prev.contact, phone: e.target.value }
                  }))}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Address
              </label>
              <input
                type="text"
                value={formData.contact.address}
                onChange={(e) => setFormData(prev => ({ 
                  ...prev, 
                  contact: { ...prev.contact, address: e.target.value }
                }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                <input
                  type="text"
                  value={formData.contact.city}
                  onChange={(e) => setFormData(prev => ({ 
                    ...prev, 
                    contact: { ...prev.contact, city: e.target.value }
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
                <input
                  type="text"
                  value={formData.contact.state}
                  onChange={(e) => setFormData(prev => ({ 
                    ...prev, 
                    contact: { ...prev.contact, state: e.target.value }
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">ZIP</label>
                <input
                  type="text"
                  value={formData.contact.zip}
                  onChange={(e) => setFormData(prev => ({ 
                    ...prev, 
                    contact: { ...prev.contact, zip: e.target.value }
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                />
              </div>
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
        )}

        {/* Billing */}
        {activeTab === 'billing' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Hourly Rate
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                  <input
                    type="number"
                    value={formData.billing.hourly_rate}
                    onChange={(e) => setFormData(prev => ({ 
                      ...prev, 
                      billing: { ...prev.billing, hourly_rate: parseFloat(e.target.value) }
                    }))}
                    className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Flat Rate
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                  <input
                    type="number"
                    value={formData.billing.flat_rate}
                    onChange={(e) => setFormData(prev => ({ 
                      ...prev, 
                      billing: { ...prev.billing, flat_rate: parseFloat(e.target.value) }
                    }))}
                    className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Payment Terms
                </label>
                <select
                  value={formData.billing.payment_terms}
                  onChange={(e) => setFormData(prev => ({ 
                    ...prev, 
                    billing: { ...prev.billing, payment_terms: e.target.value }
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                >
                  <option value="on_completion">On Completion</option>
                  <option value="net_15">Net 15</option>
                  <option value="net_30">Net 30</option>
                  <option value="net_45">Net 45</option>
                  <option value="net_60">Net 60</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tax ID / EIN
                </label>
                <input
                  type="text"
                  value={formData.billing.tax_id}
                  onChange={(e) => setFormData(prev => ({ 
                    ...prev, 
                    billing: { ...prev.billing, tax_id: e.target.value }
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                />
              </div>
            </div>
          </div>
        )}

        {/* Compliance */}
        {activeTab === 'compliance' && (
          <div className="space-y-6">
            {/* Insurance */}
            <div className="p-4 border rounded-lg">
              <label className="flex items-center gap-3 mb-4">
                <input
                  type="checkbox"
                  checked={formData.insurance.has_insurance}
                  onChange={(e) => setFormData(prev => ({ 
                    ...prev, 
                    insurance: { ...prev.insurance, has_insurance: e.target.checked }
                  }))}
                  className="w-5 h-5 rounded text-violet-600 focus:ring-violet-500"
                />
                <span className="font-medium text-gray-900">Has Insurance</span>
              </label>
              
              {formData.insurance.has_insurance && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Policy Number</label>
                    <input
                      type="text"
                      value={formData.insurance.policy_number}
                      onChange={(e) => setFormData(prev => ({ 
                        ...prev, 
                        insurance: { ...prev.insurance, policy_number: e.target.value }
                      }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Expiration Date</label>
                    <input
                      type="date"
                      value={formData.insurance.expiration_date}
                      onChange={(e) => setFormData(prev => ({ 
                        ...prev, 
                        insurance: { ...prev.insurance, expiration_date: e.target.value }
                      }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* License */}
            <div className="p-4 border rounded-lg">
              <label className="flex items-center gap-3 mb-4">
                <input
                  type="checkbox"
                  checked={formData.license.has_license}
                  onChange={(e) => setFormData(prev => ({ 
                    ...prev, 
                    license: { ...prev.license, has_license: e.target.checked }
                  }))}
                  className="w-5 h-5 rounded text-violet-600 focus:ring-violet-500"
                />
                <span className="font-medium text-gray-900">Has License</span>
              </label>
              
              {formData.license.has_license && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">License Number</label>
                    <input
                      type="text"
                      value={formData.license.license_number}
                      onChange={(e) => setFormData(prev => ({ 
                        ...prev, 
                        license: { ...prev.license, license_number: e.target.value }
                      }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Expiration Date</label>
                    <input
                      type="date"
                      value={formData.license.expiration_date}
                      onChange={(e) => setFormData(prev => ({ 
                        ...prev, 
                        license: { ...prev.license, expiration_date: e.target.value }
                      }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                    />
                  </div>
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
            </div>
          </div>
        )}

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
            {vendor ? 'Update' : 'Create'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

// Vendor Detail Modal
interface VendorDetailModalProps {
  vendor: Vendor;
  onClose: () => void;
  onEdit: () => void;
  onTogglePreferred: () => void;
}

const VendorDetailModal: React.FC<VendorDetailModalProps> = ({
  vendor,
  onClose,
  onEdit,
  onTogglePreferred
}) => {
  const [jobs, setJobs] = useState<VendorJob[]>([]);
  const [loadingJobs, setLoadingJobs] = useState(true);

  useEffect(() => {
    loadJobs();
  }, [vendor.id]);

  const loadJobs = async () => {
    try {
      const data = await vendorApi.getJobs(vendor.id);
      setJobs(data);
    } catch (error) {
      console.error('Failed to load jobs');
    } finally {
      setLoadingJobs(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Vendor Details" size="lg">
      <div className="space-y-6 max-h-[70vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-violet-100 rounded-full flex items-center justify-center">
              <span className="text-2xl font-bold text-violet-600">
                {vendor.name.charAt(0)}
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-semibold text-gray-900">{vendor.name}</h3>
                {vendor.is_preferred && (
                  <Star className="text-amber-500 fill-amber-500" size={18} />
                )}
              </div>
              {vendor.company_name && (
                <p className="text-gray-500">{vendor.company_name}</p>
              )}
              <Badge className={statusConfig[vendor.status].color}>
                {statusConfig[vendor.status].label}
              </Badge>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onTogglePreferred}
              className={`p-2 rounded-lg ${
                vendor.is_preferred 
                  ? 'bg-amber-100 text-amber-600' 
                  : 'bg-gray-100 text-gray-400 hover:bg-amber-50 hover:text-amber-500'
              }`}
            >
              {vendor.is_preferred ? <Star className="fill-current" size={18} /> : <StarOff size={18} />}
            </button>
            <button
              onClick={onEdit}
              className="p-2 bg-violet-100 text-violet-600 rounded-lg hover:bg-violet-200"
            >
              <Edit size={18} />
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-4">
          <div className="p-4 bg-gray-50 rounded-lg text-center">
            <div className="flex items-center justify-center gap-1 mb-1">
              <Star className="text-amber-500 fill-amber-500" size={16} />
              <span className="text-xl font-bold text-gray-900">{vendor.rating.toFixed(1)}</span>
            </div>
            <p className="text-sm text-gray-500">Rating</p>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg text-center">
            <p className="text-xl font-bold text-gray-900">{vendor.total_jobs}</p>
            <p className="text-sm text-gray-500">Total Jobs</p>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg text-center">
            <p className="text-xl font-bold text-emerald-600">{vendor.completed_jobs}</p>
            <p className="text-sm text-gray-500">Completed</p>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg text-center">
            <p className="text-xl font-bold text-gray-900">
              {vendor.average_response_time ? `${vendor.average_response_time}h` : '-'}
            </p>
            <p className="text-sm text-gray-500">Avg Response</p>
          </div>
        </div>

        {/* Contact & Billing */}
        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 border rounded-lg">
            <h4 className="font-medium text-gray-900 mb-3">Contact Information</h4>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <Mail className="text-gray-400" size={14} />
                <a href={`mailto:${vendor.contact.email}`} className="text-blue-600 hover:underline">
                  {vendor.contact.email}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="text-gray-400" size={14} />
                <a href={`tel:${vendor.contact.phone}`} className="text-blue-600 hover:underline">
                  {vendor.contact.phone}
                </a>
              </div>
              {vendor.contact.address && (
                <div className="flex items-start gap-2">
                  <MapPin className="text-gray-400 mt-0.5" size={14} />
                  <span className="text-gray-600">
                    {vendor.contact.address}, {vendor.contact.city}, {vendor.contact.state} {vendor.contact.zip}
                  </span>
                </div>
              )}
            </div>
          </div>
          <div className="p-4 border rounded-lg">
            <h4 className="font-medium text-gray-900 mb-3">Billing</h4>
            <div className="space-y-2 text-sm">
              {vendor.billing.hourly_rate && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Hourly Rate:</span>
                  <span className="font-medium">${vendor.billing.hourly_rate}/hr</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-500">Payment Terms:</span>
                <span className="font-medium capitalize">{vendor.billing.payment_terms.replace('_', ' ')}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Compliance */}
        <div className="grid grid-cols-2 gap-4">
          <div className={`p-4 border rounded-lg ${vendor.insurance.has_insurance ? 'border-emerald-200 bg-emerald-50' : ''}`}>
            <div className="flex items-center gap-2 mb-2">
              <Shield className={vendor.insurance.has_insurance ? 'text-emerald-600' : 'text-gray-400'} size={18} />
              <h4 className="font-medium text-gray-900">Insurance</h4>
            </div>
            {vendor.insurance.has_insurance ? (
              <div className="text-sm space-y-1">
                <p className="text-gray-600">Policy: {vendor.insurance.policy_number}</p>
                <p className="text-gray-600">
                  Expires: {vendor.insurance.expiration_date 
                    ? format(parseISO(vendor.insurance.expiration_date), 'MMM d, yyyy')
                    : 'Not set'}
                </p>
              </div>
            ) : (
              <p className="text-sm text-gray-500">No insurance on file</p>
            )}
          </div>
          <div className={`p-4 border rounded-lg ${vendor.license.has_license ? 'border-blue-200 bg-blue-50' : ''}`}>
            <div className="flex items-center gap-2 mb-2">
              <Award className={vendor.license.has_license ? 'text-blue-600' : 'text-gray-400'} size={18} />
              <h4 className="font-medium text-gray-900">License</h4>
            </div>
            {vendor.license.has_license ? (
              <div className="text-sm space-y-1">
                <p className="text-gray-600">License: {vendor.license.license_number}</p>
                <p className="text-gray-600">
                  Expires: {vendor.license.expiration_date 
                    ? format(parseISO(vendor.license.expiration_date), 'MMM d, yyyy')
                    : 'Not set'}
                </p>
              </div>
            ) : (
              <p className="text-sm text-gray-500">No license on file</p>
            )}
          </div>
        </div>

        {/* Recent Jobs */}
        <div>
          <h4 className="font-medium text-gray-900 mb-3">Recent Jobs</h4>
          {loadingJobs ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="animate-spin text-violet-600" size={24} />
            </div>
          ) : jobs.length > 0 ? (
            <div className="space-y-2">
              {jobs.slice(0, 5).map(job => (
                <div key={job.id} className="p-3 border rounded-lg flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900">{job.description}</p>
                    <p className="text-sm text-gray-500">
                      {job.property_name} {job.unit_number && `• Unit ${job.unit_number}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    {job.rating && (
                      <div className="flex items-center gap-1">
                        <Star className="text-amber-500 fill-amber-500" size={14} />
                        <span className="text-sm font-medium">{job.rating}</span>
                      </div>
                    )}
                    <Badge className={
                      job.status === 'completed' ? 'bg-emerald-100 text-emerald-700' :
                      job.status === 'in_progress' ? 'bg-amber-100 text-amber-700' :
                      'bg-gray-100 text-gray-600'
                    }>
                      {job.status.replace('_', ' ')}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-4">No jobs yet</p>
          )}
        </div>

        <div className="flex justify-end pt-4 border-t">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
          >
            Close
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default VendorManagementSystem;
