// Property Marketing Suite Component
// src/features/marketing/PropertyMarketingSuite.tsx

import React, { useState, useEffect, useMemo } from 'react';
import {
  Megaphone,
  Plus,
  Search,
  Filter,
  Eye,
  Edit,
  Trash2,
  Globe,
  Image,
  Video,
  Calendar,
  DollarSign,
  Home,
  Bed,
  Bath,
  Square,
  MapPin,
  Phone,
  Mail,
  User,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  ExternalLink,
  Copy,
  Share2,
  BarChart3,
  TrendingUp,
  Loader2,
  ChevronRight,
  ChevronDown,
  RefreshCw,
  Settings,
  Star,
  MessageSquare,
  Send,
  Play,
  Pause,
  MoreVertical
} from 'lucide-react';
import { format, parseISO, formatDistanceToNow, differenceInDays } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface Listing {
  id: string;
  property_id: string;
  property_name: string;
  unit_id?: string;
  unit_number?: string;
  status: 'draft' | 'active' | 'paused' | 'rented' | 'expired';
  title: string;
  description: string;
  rent_price: number;
  deposit: number;
  available_date: string;
  lease_terms: string[];
  features: string[];
  photos: ListingPhoto[];
  video_url?: string;
  virtual_tour_url?: string;
  address: {
    street: string;
    city: string;
    state: string;
    zip: string;
    lat?: number;
    lng?: number;
  };
  details: {
    bedrooms: number;
    bathrooms: number;
    sqft: number;
    property_type: string;
    year_built?: number;
    parking?: string;
    laundry?: string;
    pets_allowed?: boolean;
    pet_deposit?: number;
  };
  syndication: SyndicationChannel[];
  analytics: ListingAnalytics;
  leads: Lead[];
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

interface SyndicationChannel {
  id: string;
  name: string;
  icon: string;
  status: 'active' | 'pending' | 'error' | 'disabled';
  listing_url?: string;
  last_synced?: string;
  error_message?: string;
}

interface ListingAnalytics {
  total_views: number;
  unique_views: number;
  favorites: number;
  inquiries: number;
  showings_scheduled: number;
  applications_received: number;
  days_on_market: number;
  views_this_week: number;
  views_trend: number;
}

interface Lead {
  id: string;
  listing_id: string;
  name: string;
  email: string;
  phone?: string;
  source: string;
  status: 'new' | 'contacted' | 'showing_scheduled' | 'application_sent' | 'qualified' | 'not_interested';
  message?: string;
  move_in_date?: string;
  notes?: string;
  created_at: string;
  last_contact?: string;
}

const marketingApi = {
  getListings: async (status?: string): Promise<Listing[]> => {
    const response = await apiClient.get('/marketing/listings', { params: { status } });
    return response.data;
  },
  getListing: async (id: string): Promise<Listing> => {
    const response = await apiClient.get(`/marketing/listings/${id}`);
    return response.data;
  },
  createListing: async (data: Partial<Listing>): Promise<Listing> => {
    const response = await apiClient.post('/marketing/listings', data);
    return response.data;
  },
  updateListing: async (id: string, data: Partial<Listing>): Promise<Listing> => {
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
  syncChannels: async (id: string): Promise<void> => {
    await apiClient.post(`/marketing/listings/${id}/sync`);
  },
  getLeads: async (listingId?: string): Promise<Lead[]> => {
    const response = await apiClient.get('/marketing/leads', { params: { listing_id: listingId } });
    return response.data;
  },
  updateLead: async (id: string, data: Partial<Lead>): Promise<Lead> => {
    const response = await apiClient.patch(`/marketing/leads/${id}`, data);
    return response.data;
  },
  uploadPhotos: async (listingId: string, files: File[]): Promise<ListingPhoto[]> => {
    const formData = new FormData();
    files.forEach(file => formData.append('photos', file));
    const response = await apiClient.post(`/marketing/listings/${listingId}/photos`, formData);
    return response.data;
  }
};

const statusConfig = {
  draft: { label: 'Draft', color: 'bg-gray-100 text-gray-600', icon: Edit },
  active: { label: 'Active', color: 'bg-emerald-100 text-emerald-700', icon: CheckCircle },
  paused: { label: 'Paused', color: 'bg-amber-100 text-amber-700', icon: Pause },
  rented: { label: 'Rented', color: 'bg-blue-100 text-blue-700', icon: Home },
  expired: { label: 'Expired', color: 'bg-red-100 text-red-700', icon: XCircle }
};

const leadStatusConfig = {
  new: { label: 'New', color: 'bg-blue-100 text-blue-700' },
  contacted: { label: 'Contacted', color: 'bg-violet-100 text-violet-700' },
  showing_scheduled: { label: 'Showing', color: 'bg-cyan-100 text-cyan-700' },
  application_sent: { label: 'Applied', color: 'bg-amber-100 text-amber-700' },
  qualified: { label: 'Qualified', color: 'bg-emerald-100 text-emerald-700' },
  not_interested: { label: 'Not Interested', color: 'bg-gray-100 text-gray-500' }
};

export const PropertyMarketingSuite: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [listings, setListings] = useState<Listing[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showLeadsModal, setShowLeadsModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'listings' | 'leads'>('listings');

  useEffect(() => {
    loadData();
  }, [statusFilter]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [listingsData, leadsData] = await Promise.all([
        marketingApi.getListings(statusFilter !== 'all' ? statusFilter : undefined),
        marketingApi.getLeads()
      ]);
      setListings(listingsData);
      setLeads(leadsData);
    } catch (error) {
      showToast('Failed to load data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handlePublish = async (listing: Listing) => {
    try {
      await marketingApi.publishListing(listing.id);
      showToast('Listing published', 'success');
      loadData();
    } catch (error) {
      showToast('Failed to publish listing', 'error');
    }
  };

  const handlePause = async (listing: Listing) => {
    try {
      await marketingApi.pauseListing(listing.id);
      showToast('Listing paused', 'success');
      loadData();
    } catch (error) {
      showToast('Failed to pause listing', 'error');
    }
  };

  const handleDelete = async (listing: Listing) => {
    if (!confirm(`Delete listing "${listing.title}"?`)) return;
    
    try {
      await marketingApi.deleteListing(listing.id);
      showToast('Listing deleted', 'success');
      loadData();
    } catch (error) {
      showToast('Failed to delete listing', 'error');
    }
  };

  const handleSyncChannels = async (listing: Listing) => {
    try {
      await marketingApi.syncChannels(listing.id);
      showToast('Syncing to channels...', 'info');
      setTimeout(loadData, 2000);
    } catch (error) {
      showToast('Failed to sync channels', 'error');
    }
  };

  const filteredListings = useMemo(() => {
    return listings.filter(listing => {
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return (
          listing.title.toLowerCase().includes(query) ||
          listing.property_name.toLowerCase().includes(query) ||
          listing.address.city.toLowerCase().includes(query)
        );
      }
      return true;
    });
  }, [listings, searchQuery]);

  const stats = useMemo(() => ({
    active: listings.filter(l => l.status === 'active').length,
    totalViews: listings.reduce((sum, l) => sum + l.analytics.total_views, 0),
    totalLeads: leads.length,
    newLeads: leads.filter(l => l.status === 'new').length
  }), [listings, leads]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(amount);
  };

  if (loading && listings.length === 0) {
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
          <p className="text-gray-500 mt-1">Manage listings, syndication, and leads</p>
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
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Active Listings</p>
              <p className="text-2xl font-bold text-emerald-600">{stats.active}</p>
            </div>
            <div className="p-3 bg-emerald-100 rounded-xl">
              <Megaphone className="text-emerald-600" size={20} />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Views</p>
              <p className="text-2xl font-bold text-blue-600">{stats.totalViews.toLocaleString()}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-xl">
              <Eye className="text-blue-600" size={20} />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Leads</p>
              <p className="text-2xl font-bold text-violet-600">{stats.totalLeads}</p>
            </div>
            <div className="p-3 bg-violet-100 rounded-xl">
              <User className="text-violet-600" size={20} />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">New Leads</p>
              <p className="text-2xl font-bold text-amber-600">{stats.newLeads}</p>
            </div>
            <div className="p-3 bg-amber-100 rounded-xl">
              <Star className="text-amber-600" size={20} />
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-4 border-b">
        <button
          onClick={() => setActiveTab('listings')}
          className={`px-4 py-3 font-medium border-b-2 -mb-px ${
            activeTab === 'listings'
              ? 'border-violet-500 text-violet-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          Listings ({listings.length})
        </button>
        <button
          onClick={() => setActiveTab('leads')}
          className={`px-4 py-3 font-medium border-b-2 -mb-px flex items-center gap-2 ${
            activeTab === 'leads'
              ? 'border-violet-500 text-violet-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          Leads ({leads.length})
          {stats.newLeads > 0 && (
            <span className="px-2 py-0.5 text-xs bg-amber-500 text-white rounded-full">
              {stats.newLeads} new
            </span>
          )}
        </button>
      </div>

      {/* Listings Tab */}
      {activeTab === 'listings' && (
        <>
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
                {['all', 'active', 'draft', 'paused'].map(status => (
                  <button
                    key={status}
                    onClick={() => setStatusFilter(status)}
                    className={`px-4 py-2 text-sm rounded-lg transition ${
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

          {/* Listings Grid */}
          <div className="grid grid-cols-2 gap-6">
            {filteredListings.map(listing => (
              <ListingCard
                key={listing.id}
                listing={listing}
                onView={() => setSelectedListing(listing)}
                onPublish={() => handlePublish(listing)}
                onPause={() => handlePause(listing)}
                onSync={() => handleSyncChannels(listing)}
                onDelete={() => handleDelete(listing)}
              />
            ))}
          </div>

          {filteredListings.length === 0 && (
            <div className="bg-white rounded-xl shadow-sm p-12 text-center">
              <Megaphone className="mx-auto text-gray-300 mb-4" size={48} />
              <h3 className="font-semibold text-gray-900">No Listings Found</h3>
              <p className="text-gray-500 mt-1">Create your first listing to start marketing</p>
            </div>
          )}
        </>
      )}

      {/* Leads Tab */}
      {activeTab === 'leads' && (
        <LeadsTable leads={leads} onUpdate={loadData} />
      )}

      {/* Create Modal */}
      {showCreateModal && (
        <CreateListingModal
          onClose={() => setShowCreateModal(false)}
          onCreated={() => {
            setShowCreateModal(false);
            loadData();
          }}
        />
      )}

      {/* Listing Detail Modal */}
      {selectedListing && (
        <ListingDetailModal
          listing={selectedListing}
          onClose={() => setSelectedListing(null)}
          onPublish={() => {
            handlePublish(selectedListing);
            setSelectedListing(null);
          }}
          onPause={() => {
            handlePause(selectedListing);
            setSelectedListing(null);
          }}
        />
      )}
    </div>
  );
};

// Listing Card Component
interface ListingCardProps {
  listing: Listing;
  onView: () => void;
  onPublish: () => void;
  onPause: () => void;
  onSync: () => void;
  onDelete: () => void;
}

const ListingCard: React.FC<ListingCardProps> = ({
  listing,
  onView,
  onPublish,
  onPause,
  onSync,
  onDelete
}) => {
  const status = statusConfig[listing.status];
  const StatusIcon = status.icon;
  const primaryPhoto = listing.photos.find(p => p.is_primary) || listing.photos[0];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(amount);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition">
      {/* Photo */}
      <div className="relative h-48">
        {primaryPhoto ? (
          <img
            src={primaryPhoto.url}
            alt={listing.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gray-200 flex items-center justify-center">
            <Image className="text-gray-400" size={48} />
          </div>
        )}
        <div className="absolute top-3 left-3">
          <Badge className={status.color}>
            <StatusIcon size={14} className="mr-1" />
            {status.label}
          </Badge>
        </div>
        <div className="absolute top-3 right-3 bg-black/70 text-white px-2 py-1 rounded text-sm font-medium">
          {formatCurrency(listing.rent_price)}/mo
        </div>
        {listing.photos.length > 1 && (
          <div className="absolute bottom-3 right-3 bg-black/70 text-white px-2 py-1 rounded text-xs flex items-center gap-1">
            <Image size={12} />
            {listing.photos.length}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="font-semibold text-gray-900 mb-1">{listing.title}</h3>
        <div className="flex items-center gap-1 text-sm text-gray-500 mb-3">
          <MapPin size={14} />
          {listing.address.city}, {listing.address.state}
        </div>

        <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">
          <span className="flex items-center gap-1">
            <Bed size={14} />
            {listing.details.bedrooms} bed
          </span>
          <span className="flex items-center gap-1">
            <Bath size={14} />
            {listing.details.bathrooms} bath
          </span>
          <span className="flex items-center gap-1">
            <Square size={14} />
            {listing.details.sqft.toLocaleString()} sqft
          </span>
        </div>

        {/* Analytics */}
        <div className="grid grid-cols-4 gap-2 p-3 bg-gray-50 rounded-lg mb-4">
          <div className="text-center">
            <p className="text-lg font-bold text-gray-900">{listing.analytics.total_views}</p>
            <p className="text-xs text-gray-500">Views</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-gray-900">{listing.analytics.favorites}</p>
            <p className="text-xs text-gray-500">Favorites</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-gray-900">{listing.analytics.inquiries}</p>
            <p className="text-xs text-gray-500">Leads</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-gray-900">{listing.analytics.days_on_market}</p>
            <p className="text-xs text-gray-500">Days</p>
          </div>
        </div>

        {/* Syndication Status */}
        <div className="flex items-center gap-2 mb-4">
          {listing.syndication.slice(0, 4).map(channel => (
            <div
              key={channel.id}
              className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                channel.status === 'active' ? 'bg-emerald-100 text-emerald-700' :
                channel.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                channel.status === 'error' ? 'bg-red-100 text-red-700' :
                'bg-gray-100 text-gray-500'
              }`}
              title={`${channel.name}: ${channel.status}`}
            >
              {channel.name.charAt(0)}
            </div>
          ))}
          {listing.syndication.length > 4 && (
            <span className="text-xs text-gray-500">+{listing.syndication.length - 4}</span>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-3 border-t">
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
            <button
              onClick={onSync}
              className="p-2 text-gray-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg"
              title="Sync channels"
            >
              <RefreshCw size={16} />
            </button>
            <button
              onClick={onView}
              className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
              title="View details"
            >
              <Eye size={16} />
            </button>
            <button
              onClick={onDelete}
              className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
              title="Delete"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Leads Table Component
interface LeadsTableProps {
  leads: Lead[];
  onUpdate: () => void;
}

const LeadsTable: React.FC<LeadsTableProps> = ({ leads, onUpdate }) => {
  const { showToast } = useToast();
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const handleUpdateStatus = async (lead: Lead, status: string) => {
    try {
      await marketingApi.updateLead(lead.id, { status: status as any });
      showToast('Lead status updated', 'success');
      onUpdate();
    } catch (error) {
      showToast('Failed to update lead', 'error');
    }
  };

  const filteredLeads = leads.filter(lead => {
    if (statusFilter !== 'all') {
      return lead.status === statusFilter;
    }
    return true;
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        {['all', 'new', 'contacted', 'showing_scheduled', 'qualified'].map(status => (
          <button
            key={status}
            onClick={() => setStatusFilter(status)}
            className={`px-4 py-2 text-sm rounded-lg transition ${
              statusFilter === status
                ? 'bg-violet-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {status === 'all' ? 'All' : leadStatusConfig[status as keyof typeof leadStatusConfig]?.label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Lead</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Listing</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Source</th>
              <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Status</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Received</th>
              <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filteredLeads.map(lead => {
              const status = leadStatusConfig[lead.status];
              return (
                <tr key={lead.id} className="hover:bg-gray-50">
                  <td className="px-4 py-4">
                    <div>
                      <p className="font-medium text-gray-900">{lead.name}</p>
                      <div className="flex items-center gap-3 text-sm text-gray-500">
                        <span className="flex items-center gap-1">
                          <Mail size={12} />
                          {lead.email}
                        </span>
                        {lead.phone && (
                          <span className="flex items-center gap-1">
                            <Phone size={12} />
                            {lead.phone}
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <p className="text-gray-600">{lead.listing_id}</p>
                  </td>
                  <td className="px-4 py-4">
                    <Badge className="bg-gray-100 text-gray-600">{lead.source}</Badge>
                  </td>
                  <td className="px-4 py-4 text-center">
                    <select
                      value={lead.status}
                      onChange={(e) => handleUpdateStatus(lead, e.target.value)}
                      className={`px-2 py-1 text-sm rounded-lg border-0 ${status.color}`}
                    >
                      {Object.entries(leadStatusConfig).map(([key, config]) => (
                        <option key={key} value={key}>{config.label}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-500">
                    {formatDistanceToNow(parseISO(lead.created_at), { addSuffix: true })}
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center justify-end gap-1">
                      <a
                        href={`mailto:${lead.email}`}
                        className="p-2 text-gray-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg"
                      >
                        <Mail size={16} />
                      </a>
                      {lead.phone && (
                        <a
                          href={`tel:${lead.phone}`}
                          className="p-2 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg"
                        >
                          <Phone size={16} />
                        </a>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {filteredLeads.length === 0 && (
          <div className="text-center py-12">
            <User className="mx-auto text-gray-300 mb-4" size={48} />
            <h3 className="font-semibold text-gray-900">No Leads Found</h3>
            <p className="text-gray-500 mt-1">Leads from your listings will appear here</p>
          </div>
        )}
      </div>
    </div>
  );
};

// Create Listing Modal
interface CreateListingModalProps {
  onClose: () => void;
  onCreated: () => void;
}

const CreateListingModal: React.FC<CreateListingModalProps> = ({ onClose, onCreated }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    property_id: '',
    unit_id: '',
    title: '',
    description: '',
    rent_price: '',
    deposit: '',
    available_date: '',
    lease_terms: [] as string[],
    features: [] as string[],
    details: {
      bedrooms: 1,
      bathrooms: 1,
      sqft: '',
      property_type: 'apartment',
      pets_allowed: false
    }
  });

  const handleSubmit = async () => {
    try {
      setLoading(true);
      await marketingApi.createListing({
        ...formData,
        rent_price: parseFloat(formData.rent_price),
        deposit: parseFloat(formData.deposit),
        details: {
          ...formData.details,
          sqft: parseInt(formData.details.sqft)
        }
      });
      showToast('Listing created', 'success');
      onCreated();
    } catch (error) {
      showToast('Failed to create listing', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Create Listing" size="lg">
      <div className="space-y-6">
        {/* Progress */}
        <div className="flex items-center justify-between px-8">
          {[1, 2, 3].map(s => (
            <div key={s} className="flex items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-medium ${
                step >= s ? 'bg-violet-600 text-white' : 'bg-gray-200 text-gray-500'
              }`}>
                {s}
              </div>
              {s < 3 && (
                <div className={`w-24 h-1 mx-2 ${step > s ? 'bg-violet-600' : 'bg-gray-200'}`} />
              )}
            </div>
          ))}
        </div>

        {/* Step 1: Property Selection */}
        {step === 1 && (
          <div className="space-y-4">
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
              <label className="block text-sm font-medium text-gray-700 mb-1">Unit (Optional)</label>
              <select
                value={formData.unit_id}
                onChange={(e) => setFormData(prev => ({ ...prev, unit_id: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              >
                <option value="">Entire property</option>
                <option value="101">Unit 101</option>
                <option value="102">Unit 102</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Listing Title *</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                placeholder="e.g., Spacious 2BR with City Views"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                rows={4}
                placeholder="Describe the property..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
            </div>
          </div>
        )}

        {/* Step 2: Details */}
        {step === 2 && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Monthly Rent *</label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                  <input
                    type="number"
                    value={formData.rent_price}
                    onChange={(e) => setFormData(prev => ({ ...prev, rent_price: e.target.value }))}
                    className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Security Deposit *</label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                  <input
                    type="number"
                    value={formData.deposit}
                    onChange={(e) => setFormData(prev => ({ ...prev, deposit: e.target.value }))}
                    className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Bedrooms</label>
                <select
                  value={formData.details.bedrooms}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    details: { ...prev.details, bedrooms: parseInt(e.target.value) }
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                >
                  <option value="0">Studio</option>
                  <option value="1">1</option>
                  <option value="2">2</option>
                  <option value="3">3</option>
                  <option value="4">4+</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Bathrooms</label>
                <select
                  value={formData.details.bathrooms}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    details: { ...prev.details, bathrooms: parseFloat(e.target.value) }
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                >
                  <option value="1">1</option>
                  <option value="1.5">1.5</option>
                  <option value="2">2</option>
                  <option value="2.5">2.5</option>
                  <option value="3">3+</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Sq Ft</label>
                <input
                  type="number"
                  value={formData.details.sqft}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    details: { ...prev.details, sqft: e.target.value }
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Available Date *</label>
              <input
                type="date"
                value={formData.available_date}
                onChange={(e) => setFormData(prev => ({ ...prev, available_date: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
            </div>

            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={formData.details.pets_allowed}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  details: { ...prev.details, pets_allowed: e.target.checked }
                }))}
                className="w-5 h-5 rounded text-violet-600 focus:ring-violet-500"
              />
              <span className="text-gray-700">Pets Allowed</span>
            </label>
          </div>
        )}

        {/* Step 3: Review */}
        {step === 3 && (
          <div className="space-y-4">
            <div className="p-4 bg-gray-50 rounded-lg">
              <h4 className="font-medium text-gray-900 mb-3">Listing Summary</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Title:</span>
                  <span className="font-medium text-gray-900">{formData.title}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Rent:</span>
                  <span className="font-medium text-gray-900">${formData.rent_price}/mo</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Bedrooms:</span>
                  <span className="font-medium text-gray-900">{formData.details.bedrooms}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Bathrooms:</span>
                  <span className="font-medium text-gray-900">{formData.details.bathrooms}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Available:</span>
                  <span className="font-medium text-gray-900">
                    {formData.available_date ? format(parseISO(formData.available_date), 'MMM d, yyyy') : '-'}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-800">
                After creating the listing, you can add photos and publish it to syndication channels.
              </p>
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex justify-between pt-4 border-t">
          <button
            onClick={() => step > 1 ? setStep(step - 1) : onClose()}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            {step === 1 ? 'Cancel' : 'Back'}
          </button>
          <button
            onClick={() => {
              if (step < 3) {
                setStep(step + 1);
              } else {
                handleSubmit();
              }
            }}
            disabled={loading}
            className="px-6 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50 flex items-center gap-2"
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            {step === 3 ? 'Create Listing' : 'Continue'}
          </button>
        </div>
      </div>
    </Modal>
  );
};

// Listing Detail Modal
interface ListingDetailModalProps {
  listing: Listing;
  onClose: () => void;
  onPublish: () => void;
  onPause: () => void;
}

const ListingDetailModal: React.FC<ListingDetailModalProps> = ({
  listing,
  onClose,
  onPublish,
  onPause
}) => {
  const [activeTab, setActiveTab] = useState<'details' | 'analytics' | 'syndication'>('details');
  const status = statusConfig[listing.status];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(amount);
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Listing Details" size="xl">
      <div className="space-y-6 max-h-[70vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start gap-4">
          <div className="w-32 h-24 rounded-lg overflow-hidden flex-shrink-0">
            {listing.photos[0] ? (
              <img
                src={listing.photos[0].url}
                alt={listing.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                <Image className="text-gray-400" size={24} />
              </div>
            )}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="text-lg font-semibold text-gray-900">{listing.title}</h3>
              <Badge className={status.color}>{status.label}</Badge>
            </div>
            <p className="text-gray-500 flex items-center gap-1">
              <MapPin size={14} />
              {listing.address.street}, {listing.address.city}, {listing.address.state}
            </p>
            <p className="text-2xl font-bold text-violet-600 mt-2">
              {formatCurrency(listing.rent_price)}/mo
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b">
          {['details', 'analytics', 'syndication'].map(tab => (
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

        {/* Details Tab */}
        {activeTab === 'details' && (
          <div className="space-y-4">
            <div className="grid grid-cols-4 gap-4">
              <div className="p-3 bg-gray-50 rounded-lg text-center">
                <Bed className="mx-auto text-gray-400 mb-1" size={20} />
                <p className="font-semibold text-gray-900">{listing.details.bedrooms}</p>
                <p className="text-xs text-gray-500">Bedrooms</p>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg text-center">
                <Bath className="mx-auto text-gray-400 mb-1" size={20} />
                <p className="font-semibold text-gray-900">{listing.details.bathrooms}</p>
                <p className="text-xs text-gray-500">Bathrooms</p>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg text-center">
                <Square className="mx-auto text-gray-400 mb-1" size={20} />
                <p className="font-semibold text-gray-900">{listing.details.sqft.toLocaleString()}</p>
                <p className="text-xs text-gray-500">Sq Ft</p>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg text-center">
                <Calendar className="mx-auto text-gray-400 mb-1" size={20} />
                <p className="font-semibold text-gray-900">
                  {format(parseISO(listing.available_date), 'MMM d')}
                </p>
                <p className="text-xs text-gray-500">Available</p>
              </div>
            </div>

            <div>
              <h4 className="font-medium text-gray-900 mb-2">Description</h4>
              <p className="text-gray-600">{listing.description}</p>
            </div>

            {listing.features.length > 0 && (
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Features</h4>
                <div className="flex flex-wrap gap-2">
                  {listing.features.map(feature => (
                    <Badge key={feature} className="bg-gray-100 text-gray-700">
                      {feature}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="p-4 bg-blue-50 rounded-lg">
                <p className="text-3xl font-bold text-blue-600">{listing.analytics.total_views}</p>
                <p className="text-sm text-blue-600">Total Views</p>
                <p className="text-xs text-blue-400 mt-1">
                  {listing.analytics.views_this_week} this week
                  {listing.analytics.views_trend > 0 ? ' ↑' : ' ↓'}
                </p>
              </div>
              <div className="p-4 bg-violet-50 rounded-lg">
                <p className="text-3xl font-bold text-violet-600">{listing.analytics.inquiries}</p>
                <p className="text-sm text-violet-600">Inquiries</p>
              </div>
              <div className="p-4 bg-emerald-50 rounded-lg">
                <p className="text-3xl font-bold text-emerald-600">{listing.analytics.applications_received}</p>
                <p className="text-sm text-emerald-600">Applications</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 border rounded-lg">
                <p className="text-gray-500 text-sm">Favorites</p>
                <p className="text-2xl font-bold text-gray-900">{listing.analytics.favorites}</p>
              </div>
              <div className="p-4 border rounded-lg">
                <p className="text-gray-500 text-sm">Days on Market</p>
                <p className="text-2xl font-bold text-gray-900">{listing.analytics.days_on_market}</p>
              </div>
            </div>
          </div>
        )}

        {/* Syndication Tab */}
        {activeTab === 'syndication' && (
          <div className="space-y-3">
            {listing.syndication.map(channel => (
              <div
                key={channel.id}
                className="p-4 border rounded-lg flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center font-bold text-gray-600">
                    {channel.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{channel.name}</p>
                    {channel.listing_url && (
                      <a
                        href={channel.listing_url}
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
                  {channel.last_synced && (
                    <span className="text-xs text-gray-500">
                      Synced {formatDistanceToNow(parseISO(channel.last_synced), { addSuffix: true })}
                    </span>
                  )}
                  <Badge className={
                    channel.status === 'active' ? 'bg-emerald-100 text-emerald-700' :
                    channel.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                    channel.status === 'error' ? 'bg-red-100 text-red-700' :
                    'bg-gray-100 text-gray-500'
                  }>
                    {channel.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-between pt-4 border-t">
          <div className="flex items-center gap-2">
            {listing.status === 'draft' && (
              <button
                onClick={onPublish}
                className="px-4 py-2 bg-emerald-600 text-white font-medium rounded-lg hover:bg-emerald-700"
              >
                Publish Listing
              </button>
            )}
            {listing.status === 'active' && (
              <button
                onClick={onPause}
                className="px-4 py-2 bg-amber-600 text-white font-medium rounded-lg hover:bg-amber-700"
              >
                Pause Listing
              </button>
            )}
            {listing.status === 'paused' && (
              <button
                onClick={onPublish}
                className="px-4 py-2 bg-emerald-600 text-white font-medium rounded-lg hover:bg-emerald-700"
              >
                Resume Listing
              </button>
            )}
          </div>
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

export default PropertyMarketingSuite;
