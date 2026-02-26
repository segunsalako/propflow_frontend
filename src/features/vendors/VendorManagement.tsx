// Vendor Management Page
// src/features/vendors/VendorManagement.tsx

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Search,
  Plus,
  Filter,
  MoreVertical,
  Phone,
  Mail,
  MapPin,
  Star,
  StarOff,
  CheckCircle,
  XCircle,
  Clock,
  Wrench,
  DollarSign,
  FileText,
  Edit,
  Trash2,
  ChevronRight,
  Loader2,
  ExternalLink
} from 'lucide-react';
import { format } from 'date-fns';
import { vendorApi, Vendor } from '../../api/vendorApi';
import { formatCurrency } from '../../utils/formatters';
import { useToast } from '../../hooks/useToast';
import { Badge } from '../../components/common';

const statusColors: Record<string, { bg: string; text: string }> = {
  active: { bg: 'bg-emerald-100', text: 'text-emerald-700' },
  inactive: { bg: 'bg-gray-100', text: 'text-gray-700' },
  pending: { bg: 'bg-amber-100', text: 'text-amber-700' },
  suspended: { bg: 'bg-red-100', text: 'text-red-700' }
};

const categoryOptions = [
  'Plumbing',
  'Electrical',
  'HVAC',
  'Appliance Repair',
  'General Maintenance',
  'Landscaping',
  'Cleaning',
  'Painting',
  'Roofing',
  'Flooring',
  'Pest Control',
  'Locksmith',
  'Pool Service',
  'Snow Removal',
  'Security',
  'Other'
];

export const VendorManagement: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedVendor, setSelectedVendor] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  useEffect(() => {
    loadVendors();
  }, [search, selectedCategory, selectedStatus, page]);

  const loadVendors = async () => {
    try {
      setLoading(true);
      const data = await vendorApi.getVendors({
        search,
        category: selectedCategory,
        status: selectedStatus,
        page,
        limit: 20
      });
      setVendors(data.vendors);
      setTotal(data.total);
    } catch (error) {
      showToast('Failed to load vendors', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleFavorite = async (vendorId: string, isFavorite: boolean) => {
    try {
      await vendorApi.updateVendor(vendorId, { is_favorite: !isFavorite });
      setVendors(prev => prev.map(v => 
        v.id === vendorId ? { ...v, is_favorite: !isFavorite } : v
      ));
    } catch (error) {
      showToast('Failed to update vendor', 'error');
    }
  };

  const handleDeleteVendor = async (vendorId: string) => {
    if (!confirm('Are you sure you want to delete this vendor?')) return;
    
    try {
      await vendorApi.deleteVendor(vendorId);
      setVendors(prev => prev.filter(v => v.id !== vendorId));
      showToast('Vendor deleted', 'success');
    } catch (error) {
      showToast('Failed to delete vendor', 'error');
    }
  };

  const stats = {
    total: total,
    active: vendors.filter(v => v.status === 'active').length,
    pending: vendors.filter(v => v.status === 'pending').length,
    totalSpend: vendors.reduce((sum, v) => sum + (v.ytd_spend || 0), 0)
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Vendor Management</h1>
            <p className="text-gray-500 mt-1">Manage service providers and contractors</p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
          >
            <Plus size={18} />
            Add Vendor
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Building2 className="text-blue-600" size={20} />
              </div>
              <span className="text-sm text-gray-500">Total Vendors</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-emerald-100 rounded-lg">
                <CheckCircle className="text-emerald-600" size={20} />
              </div>
              <span className="text-sm text-gray-500">Active</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{stats.active}</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-amber-100 rounded-lg">
                <Clock className="text-amber-600" size={20} />
              </div>
              <span className="text-sm text-gray-500">Pending Approval</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{stats.pending}</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-violet-100 rounded-lg">
                <DollarSign className="text-violet-600" size={20} />
              </div>
              <span className="text-sm text-gray-500">YTD Spend</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{formatCurrency(stats.totalSpend)}</p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
          <div className="flex items-center gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search vendors..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500"
              />
            </div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              <option value="">All Categories</option>
              {categoryOptions.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="pending">Pending</option>
              <option value="suspended">Suspended</option>
            </select>
          </div>
        </div>

        {/* Vendors List */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="animate-spin text-violet-600" size={32} />
            </div>
          ) : vendors.length === 0 ? (
            <div className="text-center py-12">
              <Building2 className="mx-auto text-gray-300 mb-4" size={48} />
              <p className="text-gray-500">No vendors found</p>
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Vendor</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Contact</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rating</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">YTD Spend</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {vendors.map(vendor => {
                  const statusStyle = statusColors[vendor.status] || statusColors.inactive;
                  
                  return (
                    <tr key={vendor.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => handleToggleFavorite(vendor.id, vendor.is_favorite || false)}
                            className={`p-1 rounded ${vendor.is_favorite ? 'text-amber-500' : 'text-gray-300 hover:text-amber-400'}`}
                          >
                            {vendor.is_favorite ? <Star size={18} fill="currentColor" /> : <StarOff size={18} />}
                          </button>
                          <div>
                            <Link 
                              to={`/vendors/${vendor.id}`}
                              className="font-medium text-gray-900 hover:text-violet-600"
                            >
                              {vendor.company_name}
                            </Link>
                            {vendor.contact_name && (
                              <p className="text-sm text-gray-500">{vendor.contact_name}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1">
                          {vendor.categories?.slice(0, 2).map((cat, idx) => (
                            <span key={idx} className="px-2 py-0.5 bg-gray-100 text-gray-700 text-xs rounded">
                              {cat}
                            </span>
                          ))}
                          {(vendor.categories?.length || 0) > 2 && (
                            <span className="px-2 py-0.5 bg-gray-100 text-gray-500 text-xs rounded">
                              +{vendor.categories!.length - 2}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-1">
                          {vendor.phone && (
                            <a href={`tel:${vendor.phone}`} className="flex items-center gap-1 text-sm text-gray-600 hover:text-violet-600">
                              <Phone size={14} />
                              {vendor.phone}
                            </a>
                          )}
                          {vendor.email && (
                            <a href={`mailto:${vendor.email}`} className="flex items-center gap-1 text-sm text-gray-600 hover:text-violet-600">
                              <Mail size={14} />
                              {vendor.email}
                            </a>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 text-xs font-medium rounded ${statusStyle.bg} ${statusStyle.text}`}>
                          {vendor.status.charAt(0).toUpperCase() + vendor.status.slice(1)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {vendor.rating ? (
                          <div className="flex items-center gap-1">
                            <Star className="text-amber-500" size={16} fill="currentColor" />
                            <span className="font-medium">{vendor.rating.toFixed(1)}</span>
                            <span className="text-gray-400 text-sm">({vendor.review_count})</span>
                          </div>
                        ) : (
                          <span className="text-gray-400 text-sm">No reviews</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-medium text-gray-900">
                          {formatCurrency(vendor.ytd_spend || 0)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            to={`/vendors/${vendor.id}`}
                            className="p-2 text-gray-400 hover:text-violet-600 rounded-lg hover:bg-gray-100"
                          >
                            <ChevronRight size={18} />
                          </Link>
                          <div className="relative">
                            <button
                              onClick={() => setSelectedVendor(selectedVendor === vendor.id ? null : vendor.id)}
                              className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
                            >
                              <MoreVertical size={18} />
                            </button>
                            {selectedVendor === vendor.id && (
                              <>
                                <div 
                                  className="fixed inset-0 z-10"
                                  onClick={() => setSelectedVendor(null)}
                                />
                                <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-lg shadow-lg border z-20 py-1">
                                  <Link
                                    to={`/vendors/${vendor.id}/edit`}
                                    className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                                  >
                                    <Edit size={16} />
                                    Edit
                                  </Link>
                                  <Link
                                    to={`/maintenance/new?vendor=${vendor.id}`}
                                    className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                                  >
                                    <Wrench size={16} />
                                    Create Work Order
                                  </Link>
                                  <Link
                                    to={`/vendors/${vendor.id}/documents`}
                                    className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                                  >
                                    <FileText size={16} />
                                    Documents
                                  </Link>
                                  <button
                                    onClick={() => handleDeleteVendor(vendor.id)}
                                    className="flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 w-full"
                                  >
                                    <Trash2 size={16} />
                                    Delete
                                  </button>
                                </div>
                              </>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}

          {/* Pagination */}
          {total > 20 && (
            <div className="px-6 py-4 border-t flex items-center justify-between">
              <p className="text-sm text-gray-500">
                Showing {(page - 1) * 20 + 1} to {Math.min(page * 20, total)} of {total}
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-3 py-1 border rounded-lg disabled:opacity-50"
                >
                  Previous
                </button>
                <button
                  onClick={() => setPage(p => p + 1)}
                  disabled={page * 20 >= total}
                  className="px-3 py-1 border rounded-lg disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VendorManagement;
