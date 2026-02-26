// Property Marketing Manager Component
// src/features/marketing/PropertyMarketingManager.tsx

import React, { useState, useEffect, useRef } from 'react';
import {
  Megaphone,
  Plus,
  Search,
  Image,
  Upload,
  Eye,
  Edit,
  Trash2,
  Copy,
  ExternalLink,
  Share2,
  Calendar,
  MapPin,
  Home,
  DollarSign,
  CheckCircle,
  Clock,
  XCircle,
  AlertTriangle,
  Loader2,
  ChevronRight,
  ChevronDown,
  Globe,
  BarChart3,
  TrendingUp,
  Users,
  Mail,
  Phone,
  MessageSquare,
  Camera,
  Video,
  Star,
  X,
  RefreshCw,
  Send
} from 'lucide-react';
import { format, parseISO, formatDistanceToNow } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface PropertyListing {
  id: string;
  property_id: string;
  property_name: string;
  unit_id?: string;
  unit_number?: string;
  status: 'draft' | 'active' | 'paused' | 'rented' | 'expired';
  listing_title: string;
  description: string;
  monthly_rent: number;
  security_deposit: number;
  bedrooms: number;
  bathrooms: number;
  sqft: number;
  available_date: string;
  lease_term: string;
  pet_policy: string;
  amenities: string[];
  photos: ListingPhoto[];
  virtual_tour_url?: string;
  syndication: SyndicationStatus[];
  views: number;
  inquiries: number;
  applications: number;
  created_at: string;
  updated_at: string;
  published_at?: string;
}

interface ListingPhoto {
  id: string;
  url: string;
  thumbnail_url: string;
  caption?: string;
  is_primary: boolean;
  order: number;
}

interface SyndicationStatus {
  platform: string;
  status: 'pending' | 'active' | 'error' | 'disabled';
  listing_url?: string;
  last_synced?: string;
  error_message?: string;
}

interface ListingInquiry {
  id: string;
  listing_id: string;
  source: string;
  name: string;
  email: string;
  phone?: string;
  message: string;
  move_in_date?: string;
  status: 'new' | 'contacted' | 'scheduled' | 'applied' | 'closed';
  created_at: string;
}

interface MarketingStats {
  total_listings: number;
  active_listings: number;
  total_views: number;
  total_inquiries: number;
  conversion_rate: number;
  avg_days_on_market: number;
}

const marketingApi = {
  getListings: async (status?: string): Promise<PropertyListing[]> => {
    const response = await apiClient.get('/marketing/listings', { params: { status } });
    return response.data;
  },
  getListing: async (id: string): Promise<PropertyListing> => {
    const response = await apiClient.get(`/marketing/listings/${id}`);
    return response.data;
  },
  createListing: async (data: Partial<PropertyListing>): Promise<PropertyListing> => {
    const response = await apiClient.post('/marketing/listings', data);
    return response.data;
  },
  updateListing: async (id: string, data: Partial<PropertyListing>): Promise<PropertyListing> => {
    const response = await apiClient.patch(`/marketing/listings/${id}`, data);
    return response.data;
  },
  deleteListing: async (id: string): Promise<void> => {
    await apiClient.delete(`/marketing/listings/${id}`);
  },
  publishListing: async (id: string): Promise<void> => {
    await apiClient.post(`/marketing/listings/${id}/publish`);
  },
  pauseListing: async (id: string): Promise<void> => {
    await apiClient.post(`/marketing/listings/${id}/pause`);
  },
  uploadPhotos: async (id: string, files: File[]): Promise<ListingPhoto[]> => {
    const formData = new FormData();
    files.forEach(file => formData.append('photos', file));
    const response = await apiClient.post(`/marketing/listings/${id}/photos`, formData);
    return response.data;
  },
  deletePhoto: async (listingId: string, photoId: string): Promise<void> => {
    await apiClient.delete(`/marketing/listings/${listingId}/photos/${photoId}`);
  },
  getInquiries: async (listingId?: string): Promise<ListingInquiry[]> => {
    const response = await apiClient.get('/marketing/inquiries', { params: { listing_id: listingId } });
    return response.data;
  },
  updateInquiry: async (id: string, data: Partial<ListingInquiry>): Promise<void> => {
    await apiClient.patch(`/marketing/inquiries/${id}`, data);
  },
  getStats: async (): Promise<MarketingStats> => {
    const response = await apiClient.get('/marketing/stats');
    return response.data;
  },
  syncPlatform: async (listingId: string, platform: string): Promise<void> => {
    await apiClient.post(`/marketing/listings/${listingId}/sync/${platform}`);
  }
};

const statusConfig = {
  draft: { label: 'Draft', color: 'bg-gray-100 text-gray-600', icon: Edit },
  active: { label: 'Active', color: 'bg-emerald-100 text-emerald-700', icon: CheckCircle },
  paused: { label: 'Paused', color: 'bg-amber-100 text-amber-700', icon: Clock },
  rented: { label: 'Rented', color: 'bg-blue-100 text-blue-700', icon: Home },
  expired: { label: 'Expired', color: 'bg-red-100 text-red-700', icon: XCircle }
};

const syndicationPlatforms = [
  { id: 'zillow', name: 'Zillow', icon: '🏠' },
  { id: 'apartments', name: 'Apartments.com', icon: '🏢' },
  { id: 'trulia', name: 'Trulia', icon: '🔍' },
  { id: 'hotpads', name: 'HotPads', icon: '📍' },
  { id: 'rentcom', name: 'Rent.com', icon: '🔑' },
  { id: 'facebook', name: 'Facebook Marketplace', icon: '📘' },
  { id: 'craigslist', name: 'Craigslist', icon: '📋' }
];

export const PropertyMarketingManager: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [listings, setListings] = useState<PropertyListing[]>([]);
  const [stats, setStats] = useState<MarketingStats | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedListing, setSelectedListing] = useState<PropertyListing | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showInquiriesModal, setShowInquiriesModal] = useState(false);

  useEffect(() => {
    loadData();
  }, [statusFilter]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [listingsData, statsData] = await Promise.all([
        marketingApi.getListings(statusFilter !== 'all' ? statusFilter : undefined),
        marketingApi.getStats()
      ]);
      setListings(listingsData);
      setStats(statsData);
    } catch (error) {
      showToast('Failed to load listings', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handlePublish = async (listing: PropertyListing) => {
    try {
      await marketingApi.publishListing(listing.id);
      showToast('Listing published', 'success');
      loadData();
    } catch (error) {
      showToast('Failed to publish listing', 'error');
    }
  };

  const handlePause = async (listing: PropertyListing) => {
    try {
      await marketingApi.pauseListing(listing.id);
      showToast('Listing paused', 'success');
      loadData();
    } catch (error) {
      showToast('Failed to pause listing', 'error');
    }
  };

  const handleDelete = async (listing: PropertyListing) => {
    if (!confirm('Delete this listing?')) return;
    
    try {
      await marketingApi.deleteListing(listing.id);
      showToast('Listing deleted', 'success');
      loadData();
    } catch (error) {
      showToast('Failed to delete listing', 'error');
    }
  };

  const filteredListings = listings.filter(listing => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        listing.property_name.toLowerCase().includes(query) ||
        listing.listing_title.toLowerCase().includes(query)
      );
    }
    return true;
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount);
  };

  if (loading && !stats) {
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
          <h1 className="text-2xl font-bold text-gray-900">Property Marketing</h1>
          <p className="text-gray-500 mt-1">Manage listings and track marketing performance</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
        >
          <Plus size={18} />
          Create Listing
        </button>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-6 gap-4">
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Active Listings</p>
                <p className="text-2xl font-bold text-emerald-600">{stats.active_listings}</p>
              </div>
              <Megaphone className="text-emerald-400" size={24} />
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Views</p>
                <p className="text-2xl font-bold text-blue-600">{stats.total_views.toLocaleString()}</p>
              </div>
              <Eye className="text-blue-400" size={24} />
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Inquiries</p>
                <p className="text-2xl font-bold text-violet-600">{stats.total_inquiries}</p>
              </div>
              <MessageSquare className="text-violet-400" size={24} />
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Conversion Rate</p>
                <p className="text-2xl font-bold text-amber-600">{stats.conversion_rate.toFixed(1)}%</p>
              </div>
              <TrendingUp className="text-amber-400" size={24} />
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Avg Days Listed</p>
                <p className="text-2xl font-bold text-gray-900">{stats.avg_days_on_market}</p>
              </div>
              <Calendar className="text-gray-400" size={24} />
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Listings</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total_listings}</p>
              </div>
              <Home className="text-gray-400" size={24} />
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-4">
        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search listings..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>

          <div className="flex items-center gap-2">
            {['all', 'active', 'draft', 'paused', 'rented'].map(status => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-4 py-2 text-sm rounded-lg transition ${
                  statusFilter === status
                    ? 'bg-violet-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Listings Grid */}
      <div className="grid grid-cols-3 gap-6">
        {filteredListings.map(listing => (
          <ListingCard
            key={listing.id}
            listing={listing}
            onView={() => setSelectedListing(listing)}
            onEdit={() => {
              setSelectedListing(listing);
              setShowEditModal(true);
            }}
            onPublish={() => handlePublish(listing)}
            onPause={() => handlePause(listing)}
            onDelete={() => handleDelete(listing)}
            onViewInquiries={() => {
              setSelectedListing(listing);
              setShowInquiriesModal(true);
            }}
          />
        ))}
      </div>

      {filteredListings.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center">
          <Megaphone className="mx-auto text-gray-300 mb-4" size={48} />
          <h3 className="font-semibold text-gray-900">No Listings Found</h3>
          <p className="text-gray-500 mt-1">Create your first property listing</p>
        </div>
      )}

      {/* Create Modal */}
      {showCreateModal && (
        <ListingFormModal
          onClose={() => setShowCreateModal(false)}
          onSaved={() => {
            setShowCreateModal(false);
            loadData();
          }}
        />
      )}

      {/* Edit Modal */}
      {showEditModal && selectedListing && (
        <ListingFormModal
          listing={selectedListing}
          onClose={() => {
            setShowEditModal(false);
            setSelectedListing(null);
          }}
          onSaved={() => {
            setShowEditModal(false);
            setSelectedListing(null);
            loadData();
          }}
        />
      )}

      {/* Detail Modal */}
      {selectedListing && !showEditModal && !showInquiriesModal && (
        <ListingDetailModal
          listing={selectedListing}
          onClose={() => setSelectedListing(null)}
          onEdit={() => setShowEditModal(true)}
        />
      )}

      {/* Inquiries Modal */}
      {showInquiriesModal && selectedListing && (
        <InquiriesModal
          listing={selectedListing}
          onClose={() => {
            setShowInquiriesModal(false);
            setSelectedListing(null);
          }}
        />
      )}
    </div>
  );
};

// Listing Card
interface ListingCardProps {
  listing: PropertyListing;
  onView: () => void;
  onEdit: () => void;
  onPublish: () => void;
  onPause: () => void;
  onDelete: () => void;
  onViewInquiries: () => void;
}

const ListingCard: React.FC<ListingCardProps> = ({
  listing,
  onView,
  onEdit,
  onPublish,
  onPause,
  onDelete,
  onViewInquiries
}) => {
  const status = statusConfig[listing.status];
  const StatusIcon = status.icon;
  const primaryPhoto = listing.photos.find(p => p.is_primary) || listing.photos[0];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount);
  };

  const activeSyndications = listing.syndication.filter(s => s.status === 'active').length;

  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition">
      {/* Photo */}
      <div className="relative aspect-video bg-gray-100">
        {primaryPhoto ? (
          <img
            src={primaryPhoto.url}
            alt={listing.listing_title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="flex items-center justify-center h-full">
            <Camera className="text-gray-300" size={48} />
          </div>
        )}
        <div className="absolute top-3 left-3">
          <Badge className={status.color}>
            <StatusIcon size={14} className="mr-1" />
            {status.label}
          </Badge>
        </div>
        <div className="absolute top-3 right-3">
          <span className="px-2 py-1 bg-black/70 text-white text-xs rounded-lg">
            {listing.photos.length} photos
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-semibold text-gray-900 line-clamp-1">{listing.listing_title}</h3>
            <p className="text-sm text-gray-500">{listing.property_name}</p>
          </div>
          <p className="text-xl font-bold text-violet-600">{formatCurrency(listing.monthly_rent)}</p>
        </div>

        <div className="flex items-center gap-4 mt-3 text-sm text-gray-500">
          <span>{listing.bedrooms} bed</span>
          <span>{listing.bathrooms} bath</span>
          <span>{listing.sqft.toLocaleString()} sqft</span>
        </div>

        <div className="flex items-center gap-3 mt-3 text-sm text-gray-500">
          <span className="flex items-center gap-1">
            <Calendar size={14} />
            Available {format(parseISO(listing.available_date), 'MMM d')}
          </span>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-4 mt-4 pt-4 border-t">
          <div className="flex items-center gap-1 text-sm text-gray-500">
            <Eye size={14} />
            <span>{listing.views}</span>
          </div>
          <div className="flex items-center gap-1 text-sm text-gray-500">
            <MessageSquare size={14} />
            <span>{listing.inquiries}</span>
          </div>
          <div className="flex items-center gap-1 text-sm text-gray-500">
            <Globe size={14} />
            <span>{activeSyndications} platforms</span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="px-4 py-3 bg-gray-50 flex items-center justify-between">
        <div className="flex items-center gap-1">
          {listing.status === 'draft' && (
            <button
              onClick={onPublish}
              className="px-3 py-1.5 text-sm bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
            >
              Publish
            </button>
          )}
          {listing.status === 'active' && (
            <button
              onClick={onPause}
              className="px-3 py-1.5 text-sm bg-amber-600 text-white rounded-lg hover:bg-amber-700"
            >
              Pause
            </button>
          )}
          {listing.status === 'paused' && (
            <button
              onClick={onPublish}
              className="px-3 py-1.5 text-sm bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
            >
              Resume
            </button>
          )}
        </div>
        <div className="flex items-center gap-1">
          {listing.inquiries > 0 && (
            <button
              onClick={onViewInquiries}
              className="p-2 text-gray-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg relative"
            >
              <MessageSquare size={16} />
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                {listing.inquiries}
              </span>
            </button>
          )}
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

// Listing Form Modal
interface ListingFormModalProps {
  listing?: PropertyListing;
  onClose: () => void;
  onSaved: () => void;
}

const ListingFormModal: React.FC<ListingFormModalProps> = ({ listing, onClose, onSaved }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'details' | 'photos' | 'syndication'>('details');
  const [formData, setFormData] = useState({
    property_id: listing?.property_id || '',
    unit_id: listing?.unit_id || '',
    listing_title: listing?.listing_title || '',
    description: listing?.description || '',
    monthly_rent: listing?.monthly_rent || 0,
    security_deposit: listing?.security_deposit || 0,
    bedrooms: listing?.bedrooms || 1,
    bathrooms: listing?.bathrooms || 1,
    sqft: listing?.sqft || 0,
    available_date: listing?.available_date || '',
    lease_term: listing?.lease_term || '12 months',
    pet_policy: listing?.pet_policy || 'no_pets',
    amenities: listing?.amenities || [],
    virtual_tour_url: listing?.virtual_tour_url || ''
  });

  const availableAmenities = [
    'Air Conditioning', 'Heating', 'Washer/Dryer', 'In-Unit Laundry',
    'Dishwasher', 'Parking', 'Garage', 'Pool', 'Gym', 'Storage',
    'Balcony', 'Patio', 'Hardwood Floors', 'Carpet', 'Fireplace',
    'Walk-in Closet', 'Central Air', 'EV Charging', 'Pet Friendly'
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      if (listing) {
        await marketingApi.updateListing(listing.id, formData);
        showToast('Listing updated', 'success');
      } else {
        await marketingApi.createListing(formData);
        showToast('Listing created', 'success');
      }
      onSaved();
    } catch (error) {
      showToast('Failed to save listing', 'error');
    } finally {
      setLoading(false);
    }
  };

  const toggleAmenity = (amenity: string) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter(a => a !== amenity)
        : [...prev.amenities, amenity]
    }));
  };

  return (
    <Modal isOpen={true} onClose={onClose} title={listing ? 'Edit Listing' : 'Create Listing'} size="xl">
      <div className="space-y-6">
        {/* Tabs */}
        <div className="flex border-b">
          {['details', 'photos', 'syndication'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`px-4 py-2 font-medium border-b-2 -mb-px capitalize ${
                activeTab === tab
                  ? 'border-violet-500 text-violet-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          {activeTab === 'details' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Property *</label>
                  <select
                    value={formData.property_id}
                    onChange={(e) => setFormData(prev => ({ ...prev, property_id: e.target.value }))}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                  >
                    <option value="">Select property...</option>
                    <option value="1">Sunset Apartments</option>
                    <option value="2">Downtown Plaza</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Unit</label>
                  <select
                    value={formData.unit_id}
                    onChange={(e) => setFormData(prev => ({ ...prev, unit_id: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                  >
                    <option value="">Select unit...</option>
                    <option value="101">Unit 101</option>
                    <option value="102">Unit 102</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Listing Title *</label>
                <input
                  type="text"
                  value={formData.listing_title}
                  onChange={(e) => setFormData(prev => ({ ...prev, listing_title: e.target.value }))}
                  required
                  placeholder="e.g., Spacious 2BR with Modern Finishes"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  required
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                />
              </div>

              <div className="grid grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Monthly Rent *</label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    <input
                      type="number"
                      value={formData.monthly_rent}
                      onChange={(e) => setFormData(prev => ({ ...prev, monthly_rent: parseFloat(e.target.value) }))}
                      required
                      className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Security Deposit</label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    <input
                      type="number"
                      value={formData.security_deposit}
                      onChange={(e) => setFormData(prev => ({ ...prev, security_deposit: parseFloat(e.target.value) }))}
                      className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Available Date *</label>
                  <input
                    type="date"
                    value={formData.available_date}
                    onChange={(e) => setFormData(prev => ({ ...prev, available_date: e.target.value }))}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Lease Term</label>
                  <select
                    value={formData.lease_term}
                    onChange={(e) => setFormData(prev => ({ ...prev, lease_term: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                  >
                    <option value="month_to_month">Month-to-Month</option>
                    <option value="6_months">6 Months</option>
                    <option value="12_months">12 Months</option>
                    <option value="24_months">24 Months</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Bedrooms *</label>
                  <input
                    type="number"
                    value={formData.bedrooms}
                    onChange={(e) => setFormData(prev => ({ ...prev, bedrooms: parseInt(e.target.value) }))}
                    required
                    min={0}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Bathrooms *</label>
                  <input
                    type="number"
                    value={formData.bathrooms}
                    onChange={(e) => setFormData(prev => ({ ...prev, bathrooms: parseFloat(e.target.value) }))}
                    required
                    min={0}
                    step={0.5}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Square Feet</label>
                  <input
                    type="number"
                    value={formData.sqft}
                    onChange={(e) => setFormData(prev => ({ ...prev, sqft: parseInt(e.target.value) }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Pet Policy</label>
                  <select
                    value={formData.pet_policy}
                    onChange={(e) => setFormData(prev => ({ ...prev, pet_policy: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                  >
                    <option value="no_pets">No Pets</option>
                    <option value="cats_only">Cats Only</option>
                    <option value="dogs_only">Dogs Only</option>
                    <option value="cats_dogs">Cats & Dogs</option>
                    <option value="all_pets">All Pets Welcome</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Amenities</label>
                <div className="flex flex-wrap gap-2">
                  {availableAmenities.map(amenity => (
                    <button
                      key={amenity}
                      type="button"
                      onClick={() => toggleAmenity(amenity)}
                      className={`px-3 py-1.5 text-sm rounded-lg border transition ${
                        formData.amenities.includes(amenity)
                          ? 'border-violet-500 bg-violet-50 text-violet-700'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      {amenity}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Virtual Tour URL</label>
                <input
                  type="url"
                  value={formData.virtual_tour_url}
                  onChange={(e) => setFormData(prev => ({ ...prev, virtual_tour_url: e.target.value }))}
                  placeholder="https://..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                />
              </div>
            </div>
          )}

          {activeTab === 'photos' && (
            <div className="space-y-4">
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                <Upload className="mx-auto text-gray-400 mb-4" size={48} />
                <p className="font-medium text-gray-900">Drop photos here or click to upload</p>
                <p className="text-sm text-gray-500 mt-1">PNG, JPG up to 10MB each</p>
                <input type="file" multiple accept="image/*" className="hidden" />
              </div>

              {listing?.photos && listing.photos.length > 0 && (
                <div className="grid grid-cols-4 gap-4">
                  {listing.photos.map(photo => (
                    <div key={photo.id} className="relative group">
                      <img
                        src={photo.thumbnail_url}
                        alt=""
                        className="w-full aspect-video object-cover rounded-lg"
                      />
                      {photo.is_primary && (
                        <Badge className="absolute top-2 left-2 bg-violet-600 text-white">Primary</Badge>
                      )}
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2">
                        <button className="p-2 bg-white rounded-lg text-gray-700">
                          <Star size={16} />
                        </button>
                        <button className="p-2 bg-white rounded-lg text-red-600">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'syndication' && (
            <div className="space-y-4">
              <p className="text-sm text-gray-500">
                Choose where to list your property. Active syndications will automatically update when you make changes.
              </p>
              <div className="space-y-3">
                {syndicationPlatforms.map(platform => {
                  const syndication = listing?.syndication?.find(s => s.platform === platform.id);
                  return (
                    <div key={platform.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{platform.icon}</span>
                        <div>
                          <p className="font-medium text-gray-900">{platform.name}</p>
                          {syndication?.listing_url && (
                            <a
                              href={syndication.listing_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-sm text-blue-600 hover:underline flex items-center gap-1"
                            >
                              View listing <ExternalLink size={12} />
                            </a>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        {syndication?.status === 'active' && (
                          <Badge className="bg-emerald-100 text-emerald-700">Active</Badge>
                        )}
                        {syndication?.status === 'error' && (
                          <Badge className="bg-red-100 text-red-700">Error</Badge>
                        )}
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={syndication?.status === 'active'}
                            onChange={() => {}}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:ring-2 peer-focus:ring-violet-500 rounded-full peer peer-checked:after:translate-x-full peer-checked:bg-violet-600 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
                        </label>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-6 border-t">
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
              {listing ? 'Update Listing' : 'Create Listing'}
            </button>
          </div>
        </form>
      </div>
    </Modal>
  );
};

// Listing Detail Modal
interface ListingDetailModalProps {
  listing: PropertyListing;
  onClose: () => void;
  onEdit: () => void;
}

const ListingDetailModal: React.FC<ListingDetailModalProps> = ({ listing, onClose, onEdit }) => {
  const status = statusConfig[listing.status];
  const StatusIcon = status.icon;
  const primaryPhoto = listing.photos.find(p => p.is_primary) || listing.photos[0];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount);
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Listing Details" size="xl">
      <div className="space-y-6 max-h-[70vh] overflow-y-auto">
        {/* Photo Gallery */}
        <div className="grid grid-cols-4 gap-2">
          {primaryPhoto && (
            <div className="col-span-2 row-span-2">
              <img
                src={primaryPhoto.url}
                alt=""
                className="w-full h-full object-cover rounded-lg"
              />
            </div>
          )}
          {listing.photos.slice(1, 5).map(photo => (
            <div key={photo.id}>
              <img
                src={photo.thumbnail_url}
                alt=""
                className="w-full aspect-video object-cover rounded-lg"
              />
            </div>
          ))}
        </div>

        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">{listing.listing_title}</h2>
            <p className="text-gray-500 flex items-center gap-1 mt-1">
              <MapPin size={16} />
              {listing.property_name}
            </p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold text-violet-600">{formatCurrency(listing.monthly_rent)}</p>
            <p className="text-sm text-gray-500">/month</p>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="flex items-center gap-6 p-4 bg-gray-50 rounded-lg">
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">{listing.bedrooms}</p>
            <p className="text-sm text-gray-500">Beds</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">{listing.bathrooms}</p>
            <p className="text-sm text-gray-500">Baths</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">{listing.sqft.toLocaleString()}</p>
            <p className="text-sm text-gray-500">Sq Ft</p>
          </div>
          <div className="flex-1 text-right">
            <Badge className={status.color}>
              <StatusIcon size={14} className="mr-1" />
              {status.label}
            </Badge>
          </div>
        </div>

        {/* Performance */}
        <div className="grid grid-cols-4 gap-4">
          <div className="p-4 border rounded-lg text-center">
            <Eye className="mx-auto text-gray-400 mb-2" size={20} />
            <p className="text-xl font-bold text-gray-900">{listing.views}</p>
            <p className="text-sm text-gray-500">Views</p>
          </div>
          <div className="p-4 border rounded-lg text-center">
            <MessageSquare className="mx-auto text-gray-400 mb-2" size={20} />
            <p className="text-xl font-bold text-gray-900">{listing.inquiries}</p>
            <p className="text-sm text-gray-500">Inquiries</p>
          </div>
          <div className="p-4 border rounded-lg text-center">
            <Users className="mx-auto text-gray-400 mb-2" size={20} />
            <p className="text-xl font-bold text-gray-900">{listing.applications}</p>
            <p className="text-sm text-gray-500">Applications</p>
          </div>
          <div className="p-4 border rounded-lg text-center">
            <Globe className="mx-auto text-gray-400 mb-2" size={20} />
            <p className="text-xl font-bold text-gray-900">
              {listing.syndication.filter(s => s.status === 'active').length}
            </p>
            <p className="text-sm text-gray-500">Platforms</p>
          </div>
        </div>

        {/* Description */}
        <div>
          <h3 className="font-medium text-gray-900 mb-2">Description</h3>
          <p className="text-gray-600">{listing.description}</p>
        </div>

        {/* Amenities */}
        {listing.amenities.length > 0 && (
          <div>
            <h3 className="font-medium text-gray-900 mb-2">Amenities</h3>
            <div className="flex flex-wrap gap-2">
              {listing.amenities.map(amenity => (
                <Badge key={amenity} className="bg-gray-100 text-gray-700">{amenity}</Badge>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t">
          <button
            onClick={onEdit}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2"
          >
            <Edit size={16} />
            Edit
          </button>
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

// Inquiries Modal
interface InquiriesModalProps {
  listing: PropertyListing;
  onClose: () => void;
}

const InquiriesModal: React.FC<InquiriesModalProps> = ({ listing, onClose }) => {
  const { showToast } = useToast();
  const [inquiries, setInquiries] = useState<ListingInquiry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadInquiries();
  }, [listing.id]);

  const loadInquiries = async () => {
    try {
      const data = await marketingApi.getInquiries(listing.id);
      setInquiries(data);
    } catch (error) {
      showToast('Failed to load inquiries', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (inquiry: ListingInquiry, status: string) => {
    try {
      await marketingApi.updateInquiry(inquiry.id, { status: status as any });
      showToast('Status updated', 'success');
      loadInquiries();
    } catch (error) {
      showToast('Failed to update status', 'error');
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title={`Inquiries - ${listing.listing_title}`} size="lg">
      <div className="space-y-4 max-h-[60vh] overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="animate-spin text-violet-600" size={24} />
          </div>
        ) : inquiries.length > 0 ? (
          inquiries.map(inquiry => (
            <div key={inquiry.id} className="p-4 border rounded-lg">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-medium text-gray-900">{inquiry.name}</p>
                  <div className="flex items-center gap-3 mt-1 text-sm text-gray-500">
                    <span className="flex items-center gap-1">
                      <Mail size={14} />
                      {inquiry.email}
                    </span>
                    {inquiry.phone && (
                      <span className="flex items-center gap-1">
                        <Phone size={14} />
                        {inquiry.phone}
                      </span>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <Badge className={
                    inquiry.status === 'new' ? 'bg-blue-100 text-blue-700' :
                    inquiry.status === 'contacted' ? 'bg-amber-100 text-amber-700' :
                    inquiry.status === 'scheduled' ? 'bg-violet-100 text-violet-700' :
                    inquiry.status === 'applied' ? 'bg-emerald-100 text-emerald-700' :
                    'bg-gray-100 text-gray-600'
                  }>
                    {inquiry.status}
                  </Badge>
                  <p className="text-xs text-gray-400 mt-1">
                    {formatDistanceToNow(parseISO(inquiry.created_at), { addSuffix: true })}
                  </p>
                </div>
              </div>
              <p className="mt-3 text-gray-600">{inquiry.message}</p>
              <div className="flex items-center gap-2 mt-3">
                <select
                  value={inquiry.status}
                  onChange={(e) => handleUpdateStatus(inquiry, e.target.value)}
                  className="px-3 py-1.5 text-sm border rounded-lg"
                >
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="scheduled">Scheduled</option>
                  <option value="applied">Applied</option>
                  <option value="closed">Closed</option>
                </select>
                <button className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg">
                  <Mail size={16} />
                </button>
                <button className="p-2 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg">
                  <Phone size={16} />
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-8">
            <MessageSquare className="mx-auto text-gray-300 mb-4" size={48} />
            <p className="text-gray-500">No inquiries yet</p>
          </div>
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
    </Modal>
  );
};

export default PropertyMarketingManager;
