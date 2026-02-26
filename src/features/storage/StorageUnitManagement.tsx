// Storage Unit Management Component
// src/features/storage/StorageUnitManagement.tsx

import React, { useState, useEffect, useMemo } from 'react';
import {
  Package,
  Plus,
  Search,
  Filter,
  Eye,
  Edit,
  Trash2,
  Building,
  User,
  DollarSign,
  Calendar,
  AlertTriangle,
  CheckCircle,
  Clock,
  Loader2,
  Key,
  Lock,
  Unlock,
  Warehouse,
  Thermometer,
  Shield,
  FileText,
  Download,
  ArrowUpDown,
  MoreVertical
} from 'lucide-react';
import { format, parseISO, differenceInDays, addMonths } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface StorageUnit {
  id: string;
  property_id: string;
  property_name: string;
  unit_number: string;
  size: StorageSize;
  floor?: string;
  location_notes?: string;
  features: StorageFeature[];
  monthly_rate: number;
  status: 'available' | 'rented' | 'reserved' | 'maintenance';
  current_rental?: StorageRental;
  access_code?: string;
  climate_controlled: boolean;
  has_electricity: boolean;
  has_drive_up: boolean;
  created_at: string;
  updated_at: string;
}

interface StorageSize {
  width_ft: number;
  depth_ft: number;
  height_ft: number;
  sqft: number;
  label: string;
}

type StorageFeature = 'climate_controlled' | 'drive_up' | 'elevator_access' | 'ground_floor' | 'electricity' | '24_hour_access' | 'security_camera';

interface StorageRental {
  id: string;
  unit_id: string;
  tenant_id: string;
  tenant_name: string;
  tenant_email: string;
  tenant_phone?: string;
  residential_unit?: string;
  start_date: string;
  end_date?: string;
  monthly_rate: number;
  deposit_amount: number;
  deposit_paid: boolean;
  promo_code?: string;
  discount_percent?: number;
  auto_renew: boolean;
  access_code: string;
  insurance?: {
    provider: string;
    coverage_amount: number;
    policy_number: string;
    expiration_date: string;
  };
  move_out_scheduled?: string;
  notes?: string;
  created_at: string;
}

interface StorageWaitlist {
  id: string;
  property_id: string;
  tenant_id: string;
  tenant_name: string;
  tenant_email: string;
  preferred_size: string;
  preferred_features: StorageFeature[];
  max_monthly_rate?: number;
  notes?: string;
  added_date: string;
  status: 'waiting' | 'notified' | 'fulfilled' | 'cancelled';
}

interface StorageSummary {
  total_units: number;
  available: number;
  rented: number;
  reserved: number;
  occupancy_rate: number;
  monthly_revenue: number;
  avg_rate_per_sqft: number;
  waitlist_count: number;
  expiring_this_month: number;
}

const storageApi = {
  getUnits: async (propertyId?: string): Promise<StorageUnit[]> => {
    const response = await apiClient.get('/storage/units', { params: { property_id: propertyId } });
    return response.data;
  },
  getUnit: async (id: string): Promise<StorageUnit> => {
    const response = await apiClient.get(`/storage/units/${id}`);
    return response.data;
  },
  createUnit: async (data: Partial<StorageUnit>): Promise<StorageUnit> => {
    const response = await apiClient.post('/storage/units', data);
    return response.data;
  },
  updateUnit: async (id: string, data: Partial<StorageUnit>): Promise<StorageUnit> => {
    const response = await apiClient.patch(`/storage/units/${id}`, data);
    return response.data;
  },
  deleteUnit: async (id: string): Promise<void> => {
    await apiClient.delete(`/storage/units/${id}`);
  },
  rentUnit: async (unitId: string, rental: Partial<StorageRental>): Promise<StorageRental> => {
    const response = await apiClient.post(`/storage/units/${unitId}/rent`, rental);
    return response.data;
  },
  endRental: async (unitId: string, moveOutDate?: string): Promise<void> => {
    await apiClient.post(`/storage/units/${unitId}/end-rental`, { move_out_date: moveOutDate });
  },
  getWaitlist: async (): Promise<StorageWaitlist[]> => {
    const response = await apiClient.get('/storage/waitlist');
    return response.data;
  },
  addToWaitlist: async (data: Partial<StorageWaitlist>): Promise<StorageWaitlist> => {
    const response = await apiClient.post('/storage/waitlist', data);
    return response.data;
  },
  getSummary: async (): Promise<StorageSummary> => {
    const response = await apiClient.get('/storage/summary');
    return response.data;
  },
  generateAccessCode: async (unitId: string): Promise<string> => {
    const response = await apiClient.post(`/storage/units/${unitId}/generate-code`);
    return response.data.code;
  }
};

const statusConfig = {
  available: { label: 'Available', color: 'bg-emerald-100 text-emerald-700', icon: Unlock },
  rented: { label: 'Rented', color: 'bg-blue-100 text-blue-700', icon: Lock },
  reserved: { label: 'Reserved', color: 'bg-amber-100 text-amber-700', icon: Clock },
  maintenance: { label: 'Maintenance', color: 'bg-red-100 text-red-700', icon: AlertTriangle }
};

const featureConfig: Record<StorageFeature, { label: string; icon: typeof Package }> = {
  climate_controlled: { label: 'Climate Controlled', icon: Thermometer },
  drive_up: { label: 'Drive-Up Access', icon: Package },
  elevator_access: { label: 'Elevator Access', icon: ArrowUpDown },
  ground_floor: { label: 'Ground Floor', icon: Building },
  electricity: { label: 'Electricity', icon: Package },
  '24_hour_access': { label: '24-Hour Access', icon: Clock },
  security_camera: { label: 'Security Camera', icon: Shield }
};

const sizePresets = [
  { label: '5×5', width: 5, depth: 5, height: 8, sqft: 25 },
  { label: '5×10', width: 5, depth: 10, height: 8, sqft: 50 },
  { label: '10×10', width: 10, depth: 10, height: 8, sqft: 100 },
  { label: '10×15', width: 10, depth: 15, height: 8, sqft: 150 },
  { label: '10×20', width: 10, depth: 20, height: 8, sqft: 200 },
  { label: '10×25', width: 10, depth: 25, height: 8, sqft: 250 },
  { label: '10×30', width: 10, depth: 30, height: 8, sqft: 300 }
];

export const StorageUnitManagement: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [units, setUnits] = useState<StorageUnit[]>([]);
  const [waitlist, setWaitlist] = useState<StorageWaitlist[]>([]);
  const [summary, setSummary] = useState<StorageSummary | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sizeFilter, setSizeFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUnit, setSelectedUnit] = useState<StorageUnit | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showRentModal, setShowRentModal] = useState(false);
  const [showWaitlistModal, setShowWaitlistModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'units' | 'waitlist'>('units');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [unitsData, waitlistData, summaryData] = await Promise.all([
        storageApi.getUnits(),
        storageApi.getWaitlist(),
        storageApi.getSummary()
      ]);
      setUnits(unitsData);
      setWaitlist(waitlistData);
      setSummary(summaryData);
    } catch (error) {
      showToast('Failed to load storage data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleRent = async (rental: Partial<StorageRental>) => {
    if (!selectedUnit) return;
    
    try {
      await storageApi.rentUnit(selectedUnit.id, rental);
      showToast('Unit rented successfully', 'success');
      setShowRentModal(false);
      setSelectedUnit(null);
      loadData();
    } catch (error) {
      showToast('Failed to rent unit', 'error');
    }
  };

  const handleEndRental = async (unit: StorageUnit) => {
    if (!confirm('End this rental? The unit will be marked as available.')) return;
    
    try {
      await storageApi.endRental(unit.id);
      showToast('Rental ended', 'success');
      loadData();
    } catch (error) {
      showToast('Failed to end rental', 'error');
    }
  };

  const handleDelete = async (unit: StorageUnit) => {
    if (!confirm('Delete this storage unit?')) return;
    
    try {
      await storageApi.deleteUnit(unit.id);
      showToast('Unit deleted', 'success');
      loadData();
    } catch (error) {
      showToast('Failed to delete unit', 'error');
    }
  };

  const filteredUnits = useMemo(() => {
    return units.filter(unit => {
      if (statusFilter !== 'all' && unit.status !== statusFilter) return false;
      if (sizeFilter !== 'all' && unit.size.label !== sizeFilter) return false;
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return (
          unit.unit_number.toLowerCase().includes(query) ||
          unit.property_name.toLowerCase().includes(query) ||
          unit.current_rental?.tenant_name.toLowerCase().includes(query)
        );
      }
      return true;
    });
  }, [units, statusFilter, sizeFilter, searchQuery]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Get unique sizes
  const uniqueSizes = useMemo(() => {
    const sizes = new Set(units.map(u => u.size.label));
    return Array.from(sizes).sort();
  }, [units]);

  // Units with expiring rentals
  const expiringRentals = units.filter(u => {
    if (!u.current_rental?.end_date) return false;
    const daysUntilEnd = differenceInDays(parseISO(u.current_rental.end_date), new Date());
    return daysUntilEnd <= 30 && daysUntilEnd > 0;
  });

  if (loading && !summary) {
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
          <h1 className="text-2xl font-bold text-gray-900">Storage Units</h1>
          <p className="text-gray-500 mt-1">Manage storage units and rentals</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowWaitlistModal(true)}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2"
          >
            <Clock size={18} />
            Add to Waitlist
          </button>
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
          >
            <Plus size={18} />
            Add Unit
          </button>
        </div>
      </div>

      {/* Alerts */}
      {expiringRentals.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Clock className="text-amber-500" size={24} />
              <div>
                <p className="font-medium text-amber-800">
                  {expiringRentals.length} Rental{expiringRentals.length > 1 ? 's' : ''} Expiring Soon
                </p>
                <p className="text-sm text-amber-600">Ending within 30 days</p>
              </div>
            </div>
            <button
              onClick={() => setStatusFilter('rented')}
              className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700"
            >
              View Rentals
            </button>
          </div>
        </div>
      )}

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-6 gap-4">
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Units</p>
                <p className="text-2xl font-bold text-gray-900">{summary.total_units}</p>
              </div>
              <div className="p-3 bg-gray-100 rounded-xl">
                <Warehouse className="text-gray-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Available</p>
                <p className="text-2xl font-bold text-emerald-600">{summary.available}</p>
              </div>
              <div className="p-3 bg-emerald-100 rounded-xl">
                <Unlock className="text-emerald-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Rented</p>
                <p className="text-2xl font-bold text-blue-600">{summary.rented}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-xl">
                <Lock className="text-blue-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Occupancy</p>
                <p className="text-2xl font-bold text-violet-600">{summary.occupancy_rate}%</p>
              </div>
              <div className="p-3 bg-violet-100 rounded-xl">
                <Package className="text-violet-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Monthly Revenue</p>
                <p className="text-2xl font-bold text-emerald-600">{formatCurrency(summary.monthly_revenue)}</p>
              </div>
              <div className="p-3 bg-emerald-100 rounded-xl">
                <DollarSign className="text-emerald-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Waitlist</p>
                <p className="text-2xl font-bold text-amber-600">{summary.waitlist_count}</p>
              </div>
              <div className="p-3 bg-amber-100 rounded-xl">
                <Clock className="text-amber-600" size={20} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-4 border-b">
        <button
          onClick={() => setActiveTab('units')}
          className={`px-4 py-3 font-medium border-b-2 -mb-px ${
            activeTab === 'units'
              ? 'border-violet-500 text-violet-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          Storage Units ({units.length})
        </button>
        <button
          onClick={() => setActiveTab('waitlist')}
          className={`px-4 py-3 font-medium border-b-2 -mb-px flex items-center gap-2 ${
            activeTab === 'waitlist'
              ? 'border-violet-500 text-violet-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          Waitlist
          {waitlist.filter(w => w.status === 'waiting').length > 0 && (
            <span className="px-2 py-0.5 text-xs bg-amber-500 text-white rounded-full">
              {waitlist.filter(w => w.status === 'waiting').length}
            </span>
          )}
        </button>
      </div>

      {/* Units Tab */}
      {activeTab === 'units' && (
        <>
          {/* Filters */}
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="text"
                  placeholder="Search units, tenants..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                />
              </div>

              <select
                value={sizeFilter}
                onChange={(e) => setSizeFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              >
                <option value="all">All Sizes</option>
                {uniqueSizes.map(size => (
                  <option key={size} value={size}>{size}</option>
                ))}
              </select>

              <div className="flex items-center gap-2">
                {['all', 'available', 'rented'].map(status => (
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

          {/* Units Grid */}
          <div className="grid grid-cols-4 gap-4">
            {filteredUnits.map(unit => (
              <StorageUnitCard
                key={unit.id}
                unit={unit}
                onView={() => setSelectedUnit(unit)}
                onRent={() => {
                  setSelectedUnit(unit);
                  setShowRentModal(true);
                }}
                onEndRental={() => handleEndRental(unit)}
                formatCurrency={formatCurrency}
              />
            ))}
          </div>

          {filteredUnits.length === 0 && (
            <div className="bg-white rounded-xl shadow-sm p-12 text-center">
              <Warehouse className="mx-auto text-gray-300 mb-4" size={48} />
              <h3 className="font-semibold text-gray-900">No Storage Units Found</h3>
              <p className="text-gray-500 mt-1">Add your first storage unit</p>
            </div>
          )}
        </>
      )}

      {/* Waitlist Tab */}
      {activeTab === 'waitlist' && (
        <WaitlistTable waitlist={waitlist} onUpdate={loadData} />
      )}

      {/* Create Unit Modal */}
      {showCreateModal && (
        <CreateUnitModal
          onClose={() => setShowCreateModal(false)}
          onCreated={() => {
            setShowCreateModal(false);
            loadData();
          }}
        />
      )}

      {/* Rent Modal */}
      {showRentModal && selectedUnit && (
        <RentUnitModal
          unit={selectedUnit}
          onClose={() => {
            setShowRentModal(false);
            setSelectedUnit(null);
          }}
          onRent={handleRent}
        />
      )}

      {/* Waitlist Modal */}
      {showWaitlistModal && (
        <AddToWaitlistModal
          onClose={() => setShowWaitlistModal(false)}
          onAdded={() => {
            setShowWaitlistModal(false);
            loadData();
          }}
        />
      )}

      {/* Unit Detail Modal */}
      {selectedUnit && !showRentModal && (
        <UnitDetailModal
          unit={selectedUnit}
          onClose={() => setSelectedUnit(null)}
          onRent={() => setShowRentModal(true)}
          onEndRental={() => {
            handleEndRental(selectedUnit);
            setSelectedUnit(null);
          }}
          onDelete={() => {
            handleDelete(selectedUnit);
            setSelectedUnit(null);
          }}
          formatCurrency={formatCurrency}
        />
      )}
    </div>
  );
};

// Storage Unit Card Component
interface StorageUnitCardProps {
  unit: StorageUnit;
  onView: () => void;
  onRent: () => void;
  onEndRental: () => void;
  formatCurrency: (amount: number) => string;
}

const StorageUnitCard: React.FC<StorageUnitCardProps> = ({
  unit,
  onView,
  onRent,
  onEndRental,
  formatCurrency
}) => {
  const status = statusConfig[unit.status];
  const StatusIcon = status.icon;

  return (
    <div
      onClick={onView}
      className={`bg-white rounded-xl shadow-sm p-4 cursor-pointer hover:shadow-md transition border-l-4 ${
        unit.status === 'available' ? 'border-emerald-500' :
        unit.status === 'rented' ? 'border-blue-500' :
        unit.status === 'reserved' ? 'border-amber-500' :
        'border-red-500'
      }`}
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <h4 className="font-bold text-lg text-gray-900">#{unit.unit_number}</h4>
          <p className="text-sm text-gray-500">{unit.property_name}</p>
        </div>
        <Badge className={status.color}>
          <StatusIcon size={14} className="mr-1" />
          {status.label}
        </Badge>
      </div>

      <div className="flex items-center gap-4 mb-3">
        <div className="px-3 py-1 bg-violet-100 text-violet-700 rounded-lg font-bold">
          {unit.size.label}
        </div>
        <span className="text-sm text-gray-500">{unit.size.sqft} sq ft</span>
      </div>

      <div className="flex flex-wrap gap-1 mb-3">
        {unit.climate_controlled && (
          <span className="px-2 py-0.5 text-xs bg-cyan-100 text-cyan-700 rounded">Climate</span>
        )}
        {unit.has_drive_up && (
          <span className="px-2 py-0.5 text-xs bg-amber-100 text-amber-700 rounded">Drive-Up</span>
        )}
        {unit.has_electricity && (
          <span className="px-2 py-0.5 text-xs bg-emerald-100 text-emerald-700 rounded">Electric</span>
        )}
      </div>

      {unit.current_rental && (
        <div className="p-2 bg-blue-50 rounded-lg mb-3">
          <p className="text-sm font-medium text-blue-700">{unit.current_rental.tenant_name}</p>
          <p className="text-xs text-blue-600">
            Since {format(parseISO(unit.current_rental.start_date), 'MMM d, yyyy')}
          </p>
        </div>
      )}

      <div className="flex items-center justify-between pt-3 border-t">
        <span className="font-bold text-lg text-emerald-600">
          {formatCurrency(unit.monthly_rate)}/mo
        </span>
        {unit.status === 'available' ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onRent();
            }}
            className="px-3 py-1.5 text-sm bg-violet-600 text-white rounded-lg hover:bg-violet-700"
          >
            Rent
          </button>
        ) : unit.status === 'rented' ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEndRental();
            }}
            className="px-3 py-1.5 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
          >
            End Rental
          </button>
        ) : null}
      </div>
    </div>
  );
};

// Waitlist Table Component
interface WaitlistTableProps {
  waitlist: StorageWaitlist[];
  onUpdate: () => void;
}

const WaitlistTable: React.FC<WaitlistTableProps> = ({ waitlist, onUpdate }) => {
  const activeWaitlist = waitlist.filter(w => w.status === 'waiting');

  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
      <table className="w-full">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Tenant</th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Preferred Size</th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Features</th>
            <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Max Rate</th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Added</th>
            <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Status</th>
            <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {activeWaitlist.map(entry => (
            <tr key={entry.id} className="hover:bg-gray-50">
              <td className="px-4 py-4">
                <div>
                  <p className="font-medium text-gray-900">{entry.tenant_name}</p>
                  <p className="text-sm text-gray-500">{entry.tenant_email}</p>
                </div>
              </td>
              <td className="px-4 py-4">
                <Badge className="bg-violet-100 text-violet-700">{entry.preferred_size}</Badge>
              </td>
              <td className="px-4 py-4">
                <div className="flex flex-wrap gap-1">
                  {entry.preferred_features.map(f => (
                    <span key={f} className="px-2 py-0.5 text-xs bg-gray-100 text-gray-600 rounded">
                      {featureConfig[f]?.label || f}
                    </span>
                  ))}
                </div>
              </td>
              <td className="px-4 py-4 text-right">
                {entry.max_monthly_rate ? (
                  <span className="font-medium text-gray-900">${entry.max_monthly_rate}/mo</span>
                ) : (
                  <span className="text-gray-400">No limit</span>
                )}
              </td>
              <td className="px-4 py-4">
                <span className="text-gray-600">
                  {format(parseISO(entry.added_date), 'MMM d, yyyy')}
                </span>
              </td>
              <td className="px-4 py-4 text-center">
                <Badge className={
                  entry.status === 'waiting' ? 'bg-amber-100 text-amber-700' :
                  entry.status === 'notified' ? 'bg-blue-100 text-blue-700' :
                  entry.status === 'fulfilled' ? 'bg-emerald-100 text-emerald-700' :
                  'bg-gray-100 text-gray-500'
                }>
                  {entry.status}
                </Badge>
              </td>
              <td className="px-4 py-4">
                <div className="flex items-center justify-end gap-1">
                  <button className="p-2 text-gray-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg">
                    <Eye size={16} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {activeWaitlist.length === 0 && (
        <div className="text-center py-12">
          <Clock className="mx-auto text-gray-300 mb-4" size={48} />
          <h3 className="font-semibold text-gray-900">No One on Waitlist</h3>
          <p className="text-gray-500 mt-1">Waitlist entries will appear here</p>
        </div>
      )}
    </div>
  );
};

// Create Unit Modal
interface CreateUnitModalProps {
  onClose: () => void;
  onCreated: () => void;
}

const CreateUnitModal: React.FC<CreateUnitModalProps> = ({ onClose, onCreated }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    property_id: '',
    unit_number: '',
    size_preset: '',
    monthly_rate: '',
    floor: '',
    climate_controlled: false,
    has_electricity: false,
    has_drive_up: false
  });

  const selectedPreset = sizePresets.find(p => p.label === formData.size_preset);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPreset) return;
    
    try {
      setLoading(true);
      await storageApi.createUnit({
        property_id: formData.property_id,
        unit_number: formData.unit_number,
        size: {
          ...selectedPreset,
          height_ft: selectedPreset.height
        },
        monthly_rate: parseFloat(formData.monthly_rate),
        floor: formData.floor || undefined,
        climate_controlled: formData.climate_controlled,
        has_electricity: formData.has_electricity,
        has_drive_up: formData.has_drive_up
      });
      showToast('Storage unit created', 'success');
      onCreated();
    } catch (error) {
      showToast('Failed to create unit', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Add Storage Unit" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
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
            <label className="block text-sm font-medium text-gray-700 mb-1">Unit Number *</label>
            <input
              type="text"
              value={formData.unit_number}
              onChange={(e) => setFormData(prev => ({ ...prev, unit_number: e.target.value }))}
              required
              placeholder="e.g., S-101"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Size *</label>
          <div className="grid grid-cols-4 gap-2">
            {sizePresets.map(preset => (
              <button
                key={preset.label}
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, size_preset: preset.label }))}
                className={`p-3 rounded-lg border-2 text-center transition ${
                  formData.size_preset === preset.label
                    ? 'border-violet-500 bg-violet-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <p className="font-bold text-gray-900">{preset.label}</p>
                <p className="text-xs text-gray-500">{preset.sqft} sq ft</p>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Monthly Rate *</label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="number"
                value={formData.monthly_rate}
                onChange={(e) => setFormData(prev => ({ ...prev, monthly_rate: e.target.value }))}
                required
                className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Floor/Location</label>
            <input
              type="text"
              value={formData.floor}
              onChange={(e) => setFormData(prev => ({ ...prev, floor: e.target.value }))}
              placeholder="e.g., Ground, 2nd"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
        </div>

        <div className="space-y-3">
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={formData.climate_controlled}
              onChange={(e) => setFormData(prev => ({ ...prev, climate_controlled: e.target.checked }))}
              className="w-5 h-5 rounded text-violet-600 focus:ring-violet-500"
            />
            <span className="text-gray-700">Climate Controlled</span>
          </label>
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={formData.has_electricity}
              onChange={(e) => setFormData(prev => ({ ...prev, has_electricity: e.target.checked }))}
              className="w-5 h-5 rounded text-violet-600 focus:ring-violet-500"
            />
            <span className="text-gray-700">Has Electricity</span>
          </label>
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={formData.has_drive_up}
              onChange={(e) => setFormData(prev => ({ ...prev, has_drive_up: e.target.checked }))}
              className="w-5 h-5 rounded text-violet-600 focus:ring-violet-500"
            />
            <span className="text-gray-700">Drive-Up Access</span>
          </label>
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
            disabled={loading || !formData.size_preset}
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50 flex items-center gap-2"
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            Add Unit
          </button>
        </div>
      </form>
    </Modal>
  );
};

// Rent Unit Modal
interface RentUnitModalProps {
  unit: StorageUnit;
  onClose: () => void;
  onRent: (rental: Partial<StorageRental>) => void;
}

const RentUnitModal: React.FC<RentUnitModalProps> = ({ unit, onClose, onRent }) => {
  const [formData, setFormData] = useState({
    tenant_id: '',
    start_date: format(new Date(), 'yyyy-MM-dd'),
    deposit_amount: unit.monthly_rate.toString(),
    promo_code: '',
    auto_renew: true
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onRent({
      tenant_id: formData.tenant_id,
      start_date: formData.start_date,
      monthly_rate: unit.monthly_rate,
      deposit_amount: parseFloat(formData.deposit_amount),
      deposit_paid: false,
      promo_code: formData.promo_code || undefined,
      auto_renew: formData.auto_renew,
      access_code: Math.random().toString().slice(2, 8)
    });
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Rent Storage Unit" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-4 bg-gray-50 rounded-lg">
          <div className="flex justify-between items-center">
            <div>
              <p className="font-bold text-gray-900">Unit #{unit.unit_number}</p>
              <p className="text-sm text-gray-500">{unit.size.label} ({unit.size.sqft} sq ft)</p>
            </div>
            <p className="text-xl font-bold text-emerald-600">${unit.monthly_rate}/mo</p>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Tenant *</label>
          <select
            value={formData.tenant_id}
            onChange={(e) => setFormData(prev => ({ ...prev, tenant_id: e.target.value }))}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            <option value="">Select tenant...</option>
            <option value="1">John Smith - Unit 101</option>
            <option value="2">Sarah Johnson - Unit 202</option>
            <option value="external">External Renter (Non-Resident)</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Start Date *</label>
            <input
              type="date"
              value={formData.start_date}
              onChange={(e) => setFormData(prev => ({ ...prev, start_date: e.target.value }))}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Deposit</label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="number"
                value={formData.deposit_amount}
                onChange={(e) => setFormData(prev => ({ ...prev, deposit_amount: e.target.value }))}
                className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Promo Code</label>
          <input
            type="text"
            value={formData.promo_code}
            onChange={(e) => setFormData(prev => ({ ...prev, promo_code: e.target.value.toUpperCase() }))}
            placeholder="Enter promo code"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={formData.auto_renew}
            onChange={(e) => setFormData(prev => ({ ...prev, auto_renew: e.target.checked }))}
            className="w-5 h-5 rounded text-violet-600 focus:ring-violet-500"
          />
          <span className="text-gray-700">Auto-renew monthly</span>
        </label>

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
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700"
          >
            Rent Unit
          </button>
        </div>
      </form>
    </Modal>
  );
};

// Add to Waitlist Modal
interface AddToWaitlistModalProps {
  onClose: () => void;
  onAdded: () => void;
}

const AddToWaitlistModal: React.FC<AddToWaitlistModalProps> = ({ onClose, onAdded }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    tenant_id: '',
    preferred_size: '',
    preferred_features: [] as StorageFeature[],
    max_monthly_rate: '',
    notes: ''
  });

  const toggleFeature = (feature: StorageFeature) => {
    setFormData(prev => ({
      ...prev,
      preferred_features: prev.preferred_features.includes(feature)
        ? prev.preferred_features.filter(f => f !== feature)
        : [...prev.preferred_features, feature]
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      await storageApi.addToWaitlist({
        tenant_id: formData.tenant_id,
        preferred_size: formData.preferred_size,
        preferred_features: formData.preferred_features,
        max_monthly_rate: formData.max_monthly_rate ? parseFloat(formData.max_monthly_rate) : undefined,
        notes: formData.notes || undefined
      });
      showToast('Added to waitlist', 'success');
      onAdded();
    } catch (error) {
      showToast('Failed to add to waitlist', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Add to Waitlist" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Tenant *</label>
          <select
            value={formData.tenant_id}
            onChange={(e) => setFormData(prev => ({ ...prev, tenant_id: e.target.value }))}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            <option value="">Select tenant...</option>
            <option value="1">John Smith - Unit 101</option>
            <option value="2">Sarah Johnson - Unit 202</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Preferred Size *</label>
          <div className="grid grid-cols-4 gap-2">
            {sizePresets.slice(0, 4).map(preset => (
              <button
                key={preset.label}
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, preferred_size: preset.label }))}
                className={`p-2 rounded-lg border-2 text-center transition ${
                  formData.preferred_size === preset.label
                    ? 'border-violet-500 bg-violet-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <p className="font-bold text-sm">{preset.label}</p>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Preferred Features</label>
          <div className="grid grid-cols-2 gap-2">
            {(Object.entries(featureConfig) as [StorageFeature, { label: string }][]).slice(0, 4).map(([key, config]) => (
              <label
                key={key}
                className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer ${
                  formData.preferred_features.includes(key)
                    ? 'border-violet-500 bg-violet-50'
                    : 'border-gray-200'
                }`}
              >
                <input
                  type="checkbox"
                  checked={formData.preferred_features.includes(key)}
                  onChange={() => toggleFeature(key)}
                  className="hidden"
                />
                <span className="text-sm">{config.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Maximum Monthly Rate</label>
          <div className="relative">
            <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input
              type="number"
              value={formData.max_monthly_rate}
              onChange={(e) => setFormData(prev => ({ ...prev, max_monthly_rate: e.target.value }))}
              placeholder="No limit"
              className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
          <textarea
            value={formData.notes}
            onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
            rows={2}
            placeholder="Any special requirements..."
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
            disabled={loading || !formData.preferred_size}
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50 flex items-center gap-2"
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            Add to Waitlist
          </button>
        </div>
      </form>
    </Modal>
  );
};

// Unit Detail Modal
interface UnitDetailModalProps {
  unit: StorageUnit;
  onClose: () => void;
  onRent: () => void;
  onEndRental: () => void;
  onDelete: () => void;
  formatCurrency: (amount: number) => string;
}

const UnitDetailModal: React.FC<UnitDetailModalProps> = ({
  unit,
  onClose,
  onRent,
  onEndRental,
  onDelete,
  formatCurrency
}) => {
  const status = statusConfig[unit.status];
  const StatusIcon = status.icon;

  return (
    <Modal isOpen={true} onClose={onClose} title="Storage Unit Details" size="md">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
          <div>
            <h3 className="text-xl font-bold text-gray-900">Unit #{unit.unit_number}</h3>
            <p className="text-gray-500">{unit.property_name}</p>
          </div>
          <Badge className={status.color}>
            <StatusIcon size={14} className="mr-1" />
            {status.label}
          </Badge>
        </div>

        {/* Size & Rate */}
        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 bg-violet-50 rounded-lg text-center">
            <p className="text-3xl font-bold text-violet-700">{unit.size.label}</p>
            <p className="text-sm text-violet-600">{unit.size.sqft} sq ft</p>
            <p className="text-xs text-violet-500">
              {unit.size.width_ft}' × {unit.size.depth_ft}' × {unit.size.height_ft}'
            </p>
          </div>
          <div className="p-4 bg-emerald-50 rounded-lg text-center">
            <p className="text-3xl font-bold text-emerald-700">{formatCurrency(unit.monthly_rate)}</p>
            <p className="text-sm text-emerald-600">per month</p>
            <p className="text-xs text-emerald-500">
              ${(unit.monthly_rate / unit.size.sqft).toFixed(2)}/sq ft
            </p>
          </div>
        </div>

        {/* Features */}
        <div>
          <h4 className="font-medium text-gray-900 mb-2">Features</h4>
          <div className="flex flex-wrap gap-2">
            {unit.climate_controlled && (
              <Badge className="bg-cyan-100 text-cyan-700">
                <Thermometer size={14} className="mr-1" />
                Climate Controlled
              </Badge>
            )}
            {unit.has_drive_up && (
              <Badge className="bg-amber-100 text-amber-700">
                <Package size={14} className="mr-1" />
                Drive-Up Access
              </Badge>
            )}
            {unit.has_electricity && (
              <Badge className="bg-emerald-100 text-emerald-700">
                Electricity
              </Badge>
            )}
            {unit.floor && (
              <Badge className="bg-gray-100 text-gray-600">
                <Building size={14} className="mr-1" />
                {unit.floor}
              </Badge>
            )}
          </div>
        </div>

        {/* Current Rental */}
        {unit.current_rental && (
          <div className="p-4 bg-blue-50 rounded-lg">
            <h4 className="font-medium text-blue-800 mb-3">Current Rental</h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-blue-600">Tenant</p>
                <p className="font-medium text-blue-800">{unit.current_rental.tenant_name}</p>
                <p className="text-blue-600">{unit.current_rental.tenant_email}</p>
              </div>
              <div>
                <p className="text-blue-600">Start Date</p>
                <p className="font-medium text-blue-800">
                  {format(parseISO(unit.current_rental.start_date), 'MMM d, yyyy')}
                </p>
              </div>
              <div>
                <p className="text-blue-600">Access Code</p>
                <p className="font-mono font-bold text-blue-800">{unit.current_rental.access_code}</p>
              </div>
              <div>
                <p className="text-blue-600">Deposit</p>
                <p className="font-medium text-blue-800">
                  ${unit.current_rental.deposit_amount}
                  {unit.current_rental.deposit_paid && <CheckCircle size={14} className="inline ml-1 text-emerald-500" />}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-between pt-4 border-t">
          <button
            onClick={onDelete}
            className="px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg"
          >
            Delete Unit
          </button>
          <div className="flex gap-2">
            {unit.status === 'available' && (
              <button
                onClick={onRent}
                className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700"
              >
                Rent Unit
              </button>
            )}
            {unit.status === 'rented' && (
              <button
                onClick={onEndRental}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
              >
                End Rental
              </button>
            )}
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default StorageUnitManagement;
