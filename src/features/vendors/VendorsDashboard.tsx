// Vendor Management Dashboard
// Vendors, W-9 tracking, insurance, performance
// frontend/src/features/vendors/VendorsDashboard.tsx

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Users,
  Plus,
  Search,
  Filter,
  FileText,
  Shield,
  AlertTriangle,
  CheckCircle,
  Clock,
  Star,
  Phone,
  Mail,
  MapPin,
  DollarSign,
  Briefcase,
  Calendar,
  Download,
  Upload,
  Building2,
  Wrench,
  Zap,
  Droplet,
  Leaf,
  Snowflake,
  Paintbrush,
} from 'lucide-react';
import { format, addDays } from 'date-fns';
import api from '../../services/api';

interface Vendor {
  id: string;
  name: string;
  company_name: string;
  category: string;
  email: string;
  phone: string;
  status: string;
  w9_on_file: boolean;
  insurance_verified: boolean;
  overall_rating: number;
  total_ratings: number;
  is_preferred: boolean;
  compliance?: {
    compliant: boolean;
    issues: any[];
  };
  performance?: {
    total_jobs: number;
    avg_completion_days: number;
    on_time_rate: string;
    total_spend: number;
  };
}

interface VendorInsurance {
  id: string;
  insurance_type: string;
  carrier_name: string;
  policy_number: string;
  coverage_amount: number;
  expiration_date: string;
  verified: boolean;
}

const CATEGORY_ICONS: Record<string, any> = {
  plumbing: Droplet,
  electrical: Zap,
  hvac: Snowflake,
  landscaping: Leaf,
  general: Wrench,
  painting: Paintbrush,
  default: Briefcase,
};

const CATEGORY_COLORS: Record<string, string> = {
  plumbing: 'bg-blue-100 text-blue-600',
  electrical: 'bg-yellow-100 text-yellow-600',
  hvac: 'bg-cyan-100 text-cyan-600',
  landscaping: 'bg-green-100 text-green-600',
  general: 'bg-gray-100 text-gray-600',
  painting: 'bg-purple-100 text-purple-600',
};

export default function VendorsDashboard() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showOnlyPreferred, setShowOnlyPreferred] = useState(false);
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'expiring' | 'missing'>('overview');

  const queryClient = useQueryClient();

  // Fetch vendors
  const { data: vendors, isLoading } = useQuery<Vendor[]>({
    queryKey: ['vendors', selectedCategory, showOnlyPreferred],
    queryFn: () =>
      api.get('/vendors', {
        params: {
          category: selectedCategory !== 'all' ? selectedCategory : undefined,
          preferred_only: showOnlyPreferred || undefined,
        },
      }).then((res) => res.data),
  });

  // Fetch expiring insurance
  const { data: expiringInsurance } = useQuery({
    queryKey: ['expiring-insurance'],
    queryFn: () => api.get('/vendors/insurance/expiring').then((res) => res.data),
  });

  // Fetch vendors missing W-9
  const { data: missingW9 } = useQuery({
    queryKey: ['missing-w9'],
    queryFn: () => api.get('/vendors/missing-w9').then((res) => res.data),
  });

  const filteredVendors = vendors?.filter((v) =>
    v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    v.company_name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount || 0);
  };

  const renderStars = (rating: number, total: number) => {
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={14}
            className={star <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}
          />
        ))}
        {total > 0 && (
          <span className="text-sm text-gray-500 ml-1">({total})</span>
        )}
      </div>
    );
  };

  const openVendorDetail = async (vendor: Vendor) => {
    try {
      const response = await api.get(`/vendors/${vendor.id}`);
      setSelectedVendor(response.data);
      setShowDetailModal(true);
    } catch (error) {
      console.error('Failed to load vendor details');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-500 to-amber-500 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold">Vendor Management</h1>
              <p className="mt-1 text-orange-100">
                Manage vendors, compliance, and performance
              </p>
            </div>
            <div className="flex gap-3">
              <button className="flex items-center gap-2 px-4 py-2 bg-white/10 rounded-lg hover:bg-white/20 transition">
                <Download size={18} />
                Export
              </button>
              <button
                onClick={() => setShowAddModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg text-orange-600 hover:bg-orange-50 transition"
              >
                <Plus size={18} />
                Add Vendor
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                <Users className="text-orange-600" size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Vendors</p>
                <p className="text-xl font-bold text-gray-900">{vendors?.length || 0}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <CheckCircle className="text-green-600" size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-500">Fully Compliant</p>
                <p className="text-xl font-bold text-gray-900">
                  {vendors?.filter((v) => v.compliance?.compliant).length || 0}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
                <AlertTriangle className="text-yellow-600" size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-500">Expiring Insurance</p>
                <p className="text-xl font-bold text-gray-900">
                  {expiringInsurance?.length || 0}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                <FileText className="text-red-600" size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-500">Missing W-9</p>
                <p className="text-xl font-bold text-gray-900">
                  {missingW9?.length || 0}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <div className="border-b border-gray-200 mb-6">
          <nav className="flex gap-8">
            {[
              { id: 'overview', label: 'All Vendors' },
              { id: 'expiring', label: `Expiring Insurance (${expiringInsurance?.length || 0})` },
              { id: 'missing', label: `Missing W-9 (${missingW9?.length || 0})` },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`pb-4 text-sm font-medium border-b-2 transition ${
                  activeTab === tab.id
                    ? 'border-orange-500 text-orange-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {activeTab === 'overview' && (
          <>
            {/* Filters */}
            <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex-1 min-w-[200px]">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    <input
                      type="text"
                      placeholder="Search vendors..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    />
                  </div>
                </div>

                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-orange-500"
                >
                  <option value="all">All Categories</option>
                  <option value="plumbing">Plumbing</option>
                  <option value="electrical">Electrical</option>
                  <option value="hvac">HVAC</option>
                  <option value="landscaping">Landscaping</option>
                  <option value="general">General Maintenance</option>
                  <option value="painting">Painting</option>
                </select>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showOnlyPreferred}
                    onChange={(e) => setShowOnlyPreferred(e.target.checked)}
                    className="rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                  />
                  <span className="text-sm text-gray-600">Preferred only</span>
                </label>
              </div>
            </div>

            {/* Vendors Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {isLoading ? (
                <div className="col-span-full text-center py-12 text-gray-500">
                  Loading vendors...
                </div>
              ) : filteredVendors?.length === 0 ? (
                <div className="col-span-full text-center py-12 text-gray-500">
                  No vendors found
                </div>
              ) : (
                filteredVendors?.map((vendor) => {
                  const CategoryIcon = CATEGORY_ICONS[vendor.category] || CATEGORY_ICONS.default;
                  const categoryColor = CATEGORY_COLORS[vendor.category] || CATEGORY_COLORS.general;

                  return (
                    <div
                      key={vendor.id}
                      className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition cursor-pointer"
                      onClick={() => openVendorDetail(vendor)}
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${categoryColor}`}>
                            <CategoryIcon size={24} />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="font-semibold text-gray-900">
                                {vendor.company_name || vendor.name}
                              </h3>
                              {vendor.is_preferred && (
                                <Star className="text-yellow-400 fill-yellow-400" size={14} />
                              )}
                            </div>
                            <p className="text-sm text-gray-500 capitalize">{vendor.category}</p>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2 mb-4">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Mail size={14} />
                          <span className="truncate">{vendor.email}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Phone size={14} />
                          <span>{vendor.phone}</span>
                        </div>
                      </div>

                      {/* Rating */}
                      <div className="mb-4">
                        {vendor.total_ratings > 0 ? (
                          renderStars(vendor.overall_rating, vendor.total_ratings)
                        ) : (
                          <span className="text-sm text-gray-400">No ratings yet</span>
                        )}
                      </div>

                      {/* Compliance Status */}
                      <div className="flex items-center gap-4 pt-4 border-t border-gray-100">
                        <div className="flex items-center gap-1">
                          <FileText
                            size={14}
                            className={vendor.w9_on_file ? 'text-green-500' : 'text-red-500'}
                          />
                          <span className="text-xs text-gray-500">W-9</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Shield
                            size={14}
                            className={vendor.insurance_verified ? 'text-green-500' : 'text-red-500'}
                          />
                          <span className="text-xs text-gray-500">Insurance</span>
                        </div>
                        {vendor.compliance?.compliant ? (
                          <span className="ml-auto text-xs text-green-600 font-medium">Compliant</span>
                        ) : (
                          <span className="ml-auto text-xs text-red-600 font-medium">
                            {vendor.compliance?.issues?.length || 0} Issues
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </>
        )}

        {activeTab === 'expiring' && (
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">
                Insurance Certificates Expiring Within 30 Days
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Vendor
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Insurance Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Carrier
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Coverage
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Expires
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {expiringInsurance?.map((item: any) => (
                    <tr key={item.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <p className="font-medium text-gray-900">{item.vendor_name}</p>
                        <p className="text-sm text-gray-500">{item.vendor_email}</p>
                      </td>
                      <td className="px-6 py-4 text-gray-600 capitalize">
                        {item.insurance_type.replace('_', ' ')}
                      </td>
                      <td className="px-6 py-4 text-gray-600">{item.carrier_name}</td>
                      <td className="px-6 py-4 text-gray-600">
                        {formatCurrency(item.coverage_amount)}
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-red-600 font-medium">
                          {format(new Date(item.expiration_date), 'MMM d, yyyy')}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button className="text-orange-600 hover:text-orange-700 text-sm font-medium">
                          Send Reminder
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'missing' && (
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">
                Vendors Missing W-9
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Vendor
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Category
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Contact
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {missingW9?.map((vendor: any) => (
                    <tr key={vendor.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <p className="font-medium text-gray-900">
                          {vendor.company_name || vendor.name}
                        </p>
                      </td>
                      <td className="px-6 py-4 text-gray-600 capitalize">{vendor.category}</td>
                      <td className="px-6 py-4 text-gray-600">{vendor.email}</td>
                      <td className="px-6 py-4 text-right">
                        <button className="text-orange-600 hover:text-orange-700 text-sm font-medium mr-4">
                          Request W-9
                        </button>
                        <button className="text-gray-600 hover:text-gray-700 text-sm font-medium">
                          Upload
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Vendor Detail Modal */}
      {showDetailModal && selectedVendor && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 sticky top-0 bg-white">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    {selectedVendor.company_name || selectedVendor.name}
                  </h2>
                  <p className="text-gray-500 capitalize">{selectedVendor.category}</p>
                </div>
                <button
                  onClick={() => setShowDetailModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="p-6">
              {/* Performance Stats */}
              {selectedVendor.performance && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  <div className="bg-gray-50 rounded-lg p-4 text-center">
                    <p className="text-2xl font-bold text-gray-900">
                      {selectedVendor.performance.total_jobs}
                    </p>
                    <p className="text-sm text-gray-500">Total Jobs</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4 text-center">
                    <p className="text-2xl font-bold text-gray-900">
                      {selectedVendor.performance.avg_completion_days} days
                    </p>
                    <p className="text-sm text-gray-500">Avg Completion</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4 text-center">
                    <p className="text-2xl font-bold text-gray-900">
                      {selectedVendor.performance.on_time_rate}%
                    </p>
                    <p className="text-sm text-gray-500">On-Time Rate</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4 text-center">
                    <p className="text-2xl font-bold text-gray-900">
                      {formatCurrency(selectedVendor.performance.total_spend)}
                    </p>
                    <p className="text-sm text-gray-500">Total Spend</p>
                  </div>
                </div>
              )}

              {/* Compliance */}
              <div className="mb-6">
                <h3 className="font-semibold text-gray-900 mb-3">Compliance Status</h3>
                <div className="space-y-2">
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <FileText size={18} className="text-gray-400" />
                      <span>W-9 on File</span>
                    </div>
                    {selectedVendor.w9_on_file ? (
                      <CheckCircle className="text-green-500" size={20} />
                    ) : (
                      <AlertTriangle className="text-red-500" size={20} />
                    )}
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Shield size={18} className="text-gray-400" />
                      <span>Insurance Verified</span>
                    </div>
                    {selectedVendor.insurance_verified ? (
                      <CheckCircle className="text-green-500" size={20} />
                    ) : (
                      <AlertTriangle className="text-red-500" size={20} />
                    )}
                  </div>
                </div>
              </div>

              {/* Contact Info */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">Contact Information</h3>
                <div className="space-y-2">
                  <div className="flex items-center gap-3 text-gray-600">
                    <Mail size={18} />
                    <span>{selectedVendor.email}</span>
                  </div>
                  <div className="flex items-center gap-3 text-gray-600">
                    <Phone size={18} />
                    <span>{selectedVendor.phone}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
