// Appliance Inventory Component
// src/features/appliances/ApplianceInventory.tsx

import React, { useState, useEffect, useMemo } from 'react';
import {
  Refrigerator,
  Plus,
  Search,
  Filter,
  Eye,
  Edit,
  Trash2,
  Building,
  Calendar,
  AlertTriangle,
  CheckCircle,
  Clock,
  Loader2,
  Download,
  Wrench,
  FileText,
  DollarSign,
  Shield,
  ThermometerSun,
  Wind,
  Droplets,
  Flame,
  Microwave,
  WashingMachine,
  AirVent,
  Heater,
  UtensilsCrossed,
  Package,
  QrCode,
  History
} from 'lucide-react';
import { format, parseISO, differenceInDays, differenceInMonths } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface Appliance {
  id: string;
  property_id: string;
  property_name: string;
  unit_id?: string;
  unit_number?: string;
  location: 'unit' | 'common_area' | 'laundry_room' | 'office';
  appliance_type: ApplianceType;
  brand: string;
  model: string;
  serial_number?: string;
  purchase_date?: string;
  purchase_price?: number;
  installation_date?: string;
  condition: 'excellent' | 'good' | 'fair' | 'poor' | 'needs_replacement';
  status: 'active' | 'maintenance' | 'replaced' | 'disposed';
  warranty?: WarrantyInfo;
  service_history: ServiceRecord[];
  specifications?: Record<string, string>;
  notes?: string;
  photo_url?: string;
  qr_code?: string;
  created_at: string;
  updated_at: string;
}

type ApplianceType = 
  | 'refrigerator' 
  | 'stove' 
  | 'oven' 
  | 'microwave' 
  | 'dishwasher' 
  | 'washer' 
  | 'dryer' 
  | 'hvac' 
  | 'water_heater' 
  | 'garbage_disposal'
  | 'range_hood'
  | 'freezer'
  | 'air_conditioner'
  | 'furnace'
  | 'other';

interface WarrantyInfo {
  provider: string;
  warranty_type: 'manufacturer' | 'extended' | 'home_warranty';
  start_date: string;
  end_date: string;
  coverage_details?: string;
  claim_phone?: string;
  policy_number?: string;
}

interface ServiceRecord {
  id: string;
  date: string;
  type: 'repair' | 'maintenance' | 'inspection' | 'installation' | 'replacement';
  description: string;
  performed_by: string;
  cost: number;
  warranty_claim: boolean;
  parts_replaced?: string[];
  next_service_date?: string;
  notes?: string;
}

interface ApplianceSummary {
  total_appliances: number;
  by_condition: Record<string, number>;
  expiring_warranties: number;
  needs_maintenance: number;
  total_value: number;
  avg_age_months: number;
  service_cost_ytd: number;
}

const applianceApi = {
  getAppliances: async (propertyId?: string): Promise<Appliance[]> => {
    const response = await apiClient.get('/appliances', { params: { property_id: propertyId } });
    return response.data;
  },
  getAppliance: async (id: string): Promise<Appliance> => {
    const response = await apiClient.get(`/appliances/${id}`);
    return response.data;
  },
  createAppliance: async (data: Partial<Appliance>): Promise<Appliance> => {
    const response = await apiClient.post('/appliances', data);
    return response.data;
  },
  updateAppliance: async (id: string, data: Partial<Appliance>): Promise<Appliance> => {
    const response = await apiClient.patch(`/appliances/${id}`, data);
    return response.data;
  },
  deleteAppliance: async (id: string): Promise<void> => {
    await apiClient.delete(`/appliances/${id}`);
  },
  addServiceRecord: async (applianceId: string, record: Partial<ServiceRecord>): Promise<ServiceRecord> => {
    const response = await apiClient.post(`/appliances/${applianceId}/service`, record);
    return response.data;
  },
  getSummary: async (): Promise<ApplianceSummary> => {
    const response = await apiClient.get('/appliances/summary');
    return response.data;
  },
  generateQRCode: async (applianceId: string): Promise<string> => {
    const response = await apiClient.post(`/appliances/${applianceId}/qr-code`);
    return response.data.qr_code;
  },
  exportInventory: async (): Promise<Blob> => {
    const response = await apiClient.get('/appliances/export', { responseType: 'blob' });
    return response.data;
  }
};

const applianceTypeConfig: Record<ApplianceType, { label: string; icon: typeof Refrigerator; color: string }> = {
  refrigerator: { label: 'Refrigerator', icon: Refrigerator, color: 'bg-cyan-100 text-cyan-700' },
  stove: { label: 'Stove/Range', icon: Flame, color: 'bg-orange-100 text-orange-700' },
  oven: { label: 'Oven', icon: Flame, color: 'bg-red-100 text-red-700' },
  microwave: { label: 'Microwave', icon: Microwave, color: 'bg-violet-100 text-violet-700' },
  dishwasher: { label: 'Dishwasher', icon: Droplets, color: 'bg-blue-100 text-blue-700' },
  washer: { label: 'Washer', icon: WashingMachine, color: 'bg-indigo-100 text-indigo-700' },
  dryer: { label: 'Dryer', icon: Wind, color: 'bg-amber-100 text-amber-700' },
  hvac: { label: 'HVAC', icon: AirVent, color: 'bg-emerald-100 text-emerald-700' },
  water_heater: { label: 'Water Heater', icon: Heater, color: 'bg-rose-100 text-rose-700' },
  garbage_disposal: { label: 'Garbage Disposal', icon: UtensilsCrossed, color: 'bg-gray-100 text-gray-700' },
  range_hood: { label: 'Range Hood', icon: Wind, color: 'bg-slate-100 text-slate-700' },
  freezer: { label: 'Freezer', icon: ThermometerSun, color: 'bg-sky-100 text-sky-700' },
  air_conditioner: { label: 'Air Conditioner', icon: ThermometerSun, color: 'bg-teal-100 text-teal-700' },
  furnace: { label: 'Furnace', icon: Flame, color: 'bg-orange-100 text-orange-700' },
  other: { label: 'Other', icon: Package, color: 'bg-gray-100 text-gray-600' }
};

const conditionConfig = {
  excellent: { label: 'Excellent', color: 'bg-emerald-100 text-emerald-700' },
  good: { label: 'Good', color: 'bg-blue-100 text-blue-700' },
  fair: { label: 'Fair', color: 'bg-amber-100 text-amber-700' },
  poor: { label: 'Poor', color: 'bg-orange-100 text-orange-700' },
  needs_replacement: { label: 'Needs Replacement', color: 'bg-red-100 text-red-700' }
};

const statusConfig = {
  active: { label: 'Active', color: 'bg-emerald-100 text-emerald-700' },
  maintenance: { label: 'In Maintenance', color: 'bg-amber-100 text-amber-700' },
  replaced: { label: 'Replaced', color: 'bg-gray-100 text-gray-500' },
  disposed: { label: 'Disposed', color: 'bg-gray-100 text-gray-500' }
};

export const ApplianceInventory: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [appliances, setAppliances] = useState<Appliance[]>([]);
  const [summary, setSummary] = useState<ApplianceSummary | null>(null);
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [conditionFilter, setConditionFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAppliance, setSelectedAppliance] = useState<Appliance | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showServiceModal, setShowServiceModal] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [appliancesData, summaryData] = await Promise.all([
        applianceApi.getAppliances(),
        applianceApi.getSummary()
      ]);
      setAppliances(appliancesData);
      setSummary(summaryData);
    } catch (error) {
      showToast('Failed to load appliance data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (appliance: Appliance) => {
    if (!confirm(`Delete ${applianceTypeConfig[appliance.appliance_type].label} record?`)) return;
    
    try {
      await applianceApi.deleteAppliance(appliance.id);
      showToast('Appliance deleted', 'success');
      loadData();
    } catch (error) {
      showToast('Failed to delete appliance', 'error');
    }
  };

  const handleExport = async () => {
    try {
      const blob = await applianceApi.exportInventory();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `appliance-inventory-${format(new Date(), 'yyyy-MM-dd')}.xlsx`;
      a.click();
      showToast('Inventory exported', 'success');
    } catch (error) {
      showToast('Failed to export', 'error');
    }
  };

  const filteredAppliances = useMemo(() => {
    return appliances.filter(appliance => {
      if (typeFilter !== 'all' && appliance.appliance_type !== typeFilter) return false;
      if (conditionFilter !== 'all' && appliance.condition !== conditionFilter) return false;
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return (
          appliance.brand.toLowerCase().includes(query) ||
          appliance.model.toLowerCase().includes(query) ||
          appliance.property_name.toLowerCase().includes(query) ||
          appliance.serial_number?.toLowerCase().includes(query) ||
          applianceTypeConfig[appliance.appliance_type].label.toLowerCase().includes(query)
        );
      }
      return true;
    });
  }, [appliances, typeFilter, conditionFilter, searchQuery]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Get appliances with expiring warranties
  const expiringWarranties = appliances.filter(a => {
    if (!a.warranty?.end_date) return false;
    const daysUntilExpiry = differenceInDays(parseISO(a.warranty.end_date), new Date());
    return daysUntilExpiry <= 60 && daysUntilExpiry > 0;
  });

  // Get appliances needing attention
  const needsAttention = appliances.filter(a => 
    a.condition === 'poor' || a.condition === 'needs_replacement'
  );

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
          <h1 className="text-2xl font-bold text-gray-900">Appliance Inventory</h1>
          <p className="text-gray-500 mt-1">Track appliances, warranties, and service history</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleExport}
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
            Add Appliance
          </button>
        </div>
      </div>

      {/* Alerts */}
      {expiringWarranties.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Shield className="text-amber-500" size={24} />
              <div>
                <p className="font-medium text-amber-800">
                  {expiringWarranties.length} Warrant{expiringWarranties.length > 1 ? 'ies' : 'y'} Expiring Soon
                </p>
                <p className="text-sm text-amber-600">Within the next 60 days</p>
              </div>
            </div>
            <button className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700">
              View All
            </button>
          </div>
        </div>
      )}

      {needsAttention.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <AlertTriangle className="text-red-500" size={24} />
              <div>
                <p className="font-medium text-red-800">
                  {needsAttention.length} Appliance{needsAttention.length > 1 ? 's' : ''} Need Attention
                </p>
                <p className="text-sm text-red-600">In poor condition or needs replacement</p>
              </div>
            </div>
            <button
              onClick={() => setConditionFilter('poor')}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
            >
              View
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
                <p className="text-sm text-gray-500">Total Appliances</p>
                <p className="text-2xl font-bold text-gray-900">{summary.total_appliances}</p>
              </div>
              <div className="p-3 bg-violet-100 rounded-xl">
                <Package className="text-violet-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Value</p>
                <p className="text-2xl font-bold text-emerald-600">{formatCurrency(summary.total_value)}</p>
              </div>
              <div className="p-3 bg-emerald-100 rounded-xl">
                <DollarSign className="text-emerald-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Service Cost YTD</p>
                <p className="text-2xl font-bold text-blue-600">{formatCurrency(summary.service_cost_ytd)}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-xl">
                <Wrench className="text-blue-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Avg Age</p>
                <p className="text-2xl font-bold text-gray-900">{Math.round(summary.avg_age_months / 12)}y</p>
              </div>
              <div className="p-3 bg-gray-100 rounded-xl">
                <Clock className="text-gray-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Expiring Warranties</p>
                <p className="text-2xl font-bold text-amber-600">{summary.expiring_warranties}</p>
              </div>
              <div className="p-3 bg-amber-100 rounded-xl">
                <Shield className="text-amber-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Needs Maintenance</p>
                <p className="text-2xl font-bold text-red-600">{summary.needs_maintenance}</p>
              </div>
              <div className="p-3 bg-red-100 rounded-xl">
                <AlertTriangle className="text-red-600" size={20} />
              </div>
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
              placeholder="Search appliances..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            <option value="all">All Types</option>
            {Object.entries(applianceTypeConfig).map(([key, config]) => (
              <option key={key} value={key}>{config.label}</option>
            ))}
          </select>

          <select
            value={conditionFilter}
            onChange={(e) => setConditionFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            <option value="all">All Conditions</option>
            {Object.entries(conditionConfig).map(([key, config]) => (
              <option key={key} value={key}>{config.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Appliances Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Appliance</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Location</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Brand / Model</th>
              <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Condition</th>
              <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Warranty</th>
              <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Age</th>
              <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filteredAppliances.map(appliance => {
              const typeConfig = applianceTypeConfig[appliance.appliance_type];
              const TypeIcon = typeConfig.icon;
              const condition = conditionConfig[appliance.condition];
              
              const warrantyExpiring = appliance.warranty?.end_date && 
                differenceInDays(parseISO(appliance.warranty.end_date), new Date()) <= 60 &&
                differenceInDays(parseISO(appliance.warranty.end_date), new Date()) > 0;
              
              const warrantyExpired = appliance.warranty?.end_date && 
                parseISO(appliance.warranty.end_date) < new Date();

              const age = appliance.purchase_date 
                ? differenceInMonths(new Date(), parseISO(appliance.purchase_date))
                : null;

              return (
                <tr key={appliance.id} className="hover:bg-gray-50">
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${typeConfig.color}`}>
                        <TypeIcon size={20} />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{typeConfig.label}</p>
                        {appliance.serial_number && (
                          <p className="text-xs text-gray-400 font-mono">SN: {appliance.serial_number}</p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <p className="text-gray-900">{appliance.property_name}</p>
                    <p className="text-sm text-gray-500">
                      {appliance.unit_number ? `Unit ${appliance.unit_number}` : appliance.location.replace('_', ' ')}
                    </p>
                  </td>
                  <td className="px-4 py-4">
                    <p className="font-medium text-gray-900">{appliance.brand}</p>
                    <p className="text-sm text-gray-500">{appliance.model}</p>
                  </td>
                  <td className="px-4 py-4 text-center">
                    <Badge className={condition.color}>{condition.label}</Badge>
                  </td>
                  <td className="px-4 py-4 text-center">
                    {appliance.warranty ? (
                      <div>
                        <Badge className={
                          warrantyExpired ? 'bg-gray-100 text-gray-500' :
                          warrantyExpiring ? 'bg-amber-100 text-amber-700' :
                          'bg-emerald-100 text-emerald-700'
                        }>
                          {warrantyExpired ? 'Expired' : warrantyExpiring ? 'Expiring' : 'Active'}
                        </Badge>
                        <p className="text-xs text-gray-500 mt-1">
                          {format(parseISO(appliance.warranty.end_date), 'MMM yyyy')}
                        </p>
                      </div>
                    ) : (
                      <span className="text-gray-400">None</span>
                    )}
                  </td>
                  <td className="px-4 py-4 text-right">
                    {age !== null ? (
                      <span className="text-gray-600">
                        {age >= 12 ? `${Math.floor(age / 12)}y` : `${age}mo`}
                      </span>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => {
                          setSelectedAppliance(appliance);
                          setShowServiceModal(true);
                        }}
                        className="p-2 text-gray-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg"
                        title="Log service"
                      >
                        <Wrench size={16} />
                      </button>
                      <button
                        onClick={() => setSelectedAppliance(appliance)}
                        className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
                        title="View details"
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(appliance)}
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

        {filteredAppliances.length === 0 && (
          <div className="text-center py-12">
            <Package className="mx-auto text-gray-300 mb-4" size={48} />
            <h3 className="font-semibold text-gray-900">No Appliances Found</h3>
            <p className="text-gray-500 mt-1">Add your first appliance to the inventory</p>
          </div>
        )}
      </div>

      {/* Create Appliance Modal */}
      {showCreateModal && (
        <CreateApplianceModal
          onClose={() => setShowCreateModal(false)}
          onCreated={() => {
            setShowCreateModal(false);
            loadData();
          }}
        />
      )}

      {/* Service Modal */}
      {showServiceModal && selectedAppliance && (
        <AddServiceModal
          appliance={selectedAppliance}
          onClose={() => {
            setShowServiceModal(false);
            setSelectedAppliance(null);
          }}
          onAdded={() => {
            setShowServiceModal(false);
            setSelectedAppliance(null);
            loadData();
          }}
        />
      )}

      {/* Detail Modal */}
      {selectedAppliance && !showServiceModal && (
        <ApplianceDetailModal
          appliance={selectedAppliance}
          onClose={() => setSelectedAppliance(null)}
          onLogService={() => setShowServiceModal(true)}
          formatCurrency={formatCurrency}
        />
      )}
    </div>
  );
};

// Create Appliance Modal
interface CreateApplianceModalProps {
  onClose: () => void;
  onCreated: () => void;
}

const CreateApplianceModal: React.FC<CreateApplianceModalProps> = ({ onClose, onCreated }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    property_id: '',
    unit_id: '',
    location: 'unit' as const,
    appliance_type: 'refrigerator' as ApplianceType,
    brand: '',
    model: '',
    serial_number: '',
    purchase_date: '',
    purchase_price: '',
    installation_date: '',
    condition: 'good' as const,
    has_warranty: false,
    warranty_provider: '',
    warranty_end_date: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      await applianceApi.createAppliance({
        property_id: formData.property_id,
        unit_id: formData.unit_id || undefined,
        location: formData.location,
        appliance_type: formData.appliance_type,
        brand: formData.brand,
        model: formData.model,
        serial_number: formData.serial_number || undefined,
        purchase_date: formData.purchase_date || undefined,
        purchase_price: formData.purchase_price ? parseFloat(formData.purchase_price) : undefined,
        installation_date: formData.installation_date || undefined,
        condition: formData.condition,
        warranty: formData.has_warranty ? {
          provider: formData.warranty_provider,
          warranty_type: 'manufacturer',
          start_date: formData.purchase_date || format(new Date(), 'yyyy-MM-dd'),
          end_date: formData.warranty_end_date
        } : undefined
      });
      showToast('Appliance added', 'success');
      onCreated();
    } catch (error) {
      showToast('Failed to add appliance', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Add Appliance" size="lg">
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
            <label className="block text-sm font-medium text-gray-700 mb-1">Location *</label>
            <select
              value={formData.location}
              onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value as any }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              <option value="unit">Unit</option>
              <option value="common_area">Common Area</option>
              <option value="laundry_room">Laundry Room</option>
              <option value="office">Office</option>
            </select>
          </div>
        </div>

        {formData.location === 'unit' && (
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
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Appliance Type *</label>
          <div className="grid grid-cols-5 gap-2">
            {Object.entries(applianceTypeConfig).slice(0, 10).map(([key, config]) => {
              const Icon = config.icon;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, appliance_type: key as ApplianceType }))}
                  className={`p-3 rounded-lg border-2 text-center transition ${
                    formData.appliance_type === key
                      ? 'border-violet-500 bg-violet-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <Icon size={20} className="mx-auto mb-1" />
                  <p className="text-xs">{config.label}</p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Brand *</label>
            <input
              type="text"
              value={formData.brand}
              onChange={(e) => setFormData(prev => ({ ...prev, brand: e.target.value }))}
              required
              placeholder="e.g., Samsung"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Model *</label>
            <input
              type="text"
              value={formData.model}
              onChange={(e) => setFormData(prev => ({ ...prev, model: e.target.value }))}
              required
              placeholder="e.g., RF28R7351SR"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Serial Number</label>
            <input
              type="text"
              value={formData.serial_number}
              onChange={(e) => setFormData(prev => ({ ...prev, serial_number: e.target.value }))}
              placeholder="Optional"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Purchase Date</label>
            <input
              type="date"
              value={formData.purchase_date}
              onChange={(e) => setFormData(prev => ({ ...prev, purchase_date: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Purchase Price</label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="number"
                value={formData.purchase_price}
                onChange={(e) => setFormData(prev => ({ ...prev, purchase_price: e.target.value }))}
                className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Condition *</label>
          <select
            value={formData.condition}
            onChange={(e) => setFormData(prev => ({ ...prev, condition: e.target.value as any }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            {Object.entries(conditionConfig).map(([key, config]) => (
              <option key={key} value={key}>{config.label}</option>
            ))}
          </select>
        </div>

        <div className="border-t pt-4">
          <label className="flex items-center gap-3 mb-4">
            <input
              type="checkbox"
              checked={formData.has_warranty}
              onChange={(e) => setFormData(prev => ({ ...prev, has_warranty: e.target.checked }))}
              className="w-5 h-5 rounded text-violet-600 focus:ring-violet-500"
            />
            <span className="font-medium text-gray-700">Has Warranty</span>
          </label>

          {formData.has_warranty && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Warranty Provider</label>
                <input
                  type="text"
                  value={formData.warranty_provider}
                  onChange={(e) => setFormData(prev => ({ ...prev, warranty_provider: e.target.value }))}
                  placeholder="e.g., Samsung"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Warranty End Date</label>
                <input
                  type="date"
                  value={formData.warranty_end_date}
                  onChange={(e) => setFormData(prev => ({ ...prev, warranty_end_date: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                />
              </div>
            </div>
          )}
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
            Add Appliance
          </button>
        </div>
      </form>
    </Modal>
  );
};

// Add Service Modal
interface AddServiceModalProps {
  appliance: Appliance;
  onClose: () => void;
  onAdded: () => void;
}

const AddServiceModal: React.FC<AddServiceModalProps> = ({ appliance, onClose, onAdded }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    date: format(new Date(), 'yyyy-MM-dd'),
    type: 'maintenance' as const,
    description: '',
    performed_by: '',
    cost: '',
    warranty_claim: false,
    parts_replaced: '',
    next_service_date: ''
  });

  const typeConfig = applianceTypeConfig[appliance.appliance_type];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      await applianceApi.addServiceRecord(appliance.id, {
        date: formData.date,
        type: formData.type,
        description: formData.description,
        performed_by: formData.performed_by,
        cost: parseFloat(formData.cost) || 0,
        warranty_claim: formData.warranty_claim,
        parts_replaced: formData.parts_replaced ? formData.parts_replaced.split(',').map(p => p.trim()) : undefined,
        next_service_date: formData.next_service_date || undefined
      });
      showToast('Service record added', 'success');
      onAdded();
    } catch (error) {
      showToast('Failed to add service record', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Log Service" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${typeConfig.color}`}>
              {React.createElement(typeConfig.icon, { size: 20 })}
            </div>
            <div>
              <p className="font-medium text-gray-900">{appliance.brand} {appliance.model}</p>
              <p className="text-sm text-gray-500">{typeConfig.label}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Service Date *</label>
            <input
              type="date"
              value={formData.date}
              onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Service Type *</label>
            <select
              value={formData.type}
              onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value as any }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              <option value="maintenance">Maintenance</option>
              <option value="repair">Repair</option>
              <option value="inspection">Inspection</option>
              <option value="installation">Installation</option>
              <option value="replacement">Replacement</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            required
            rows={3}
            placeholder="Describe the work performed..."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Performed By *</label>
            <input
              type="text"
              value={formData.performed_by}
              onChange={(e) => setFormData(prev => ({ ...prev, performed_by: e.target.value }))}
              required
              placeholder="Technician or company"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Cost</label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="number"
                value={formData.cost}
                onChange={(e) => setFormData(prev => ({ ...prev, cost: e.target.value }))}
                placeholder="0"
                className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
            </div>
          </div>
        </div>

        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={formData.warranty_claim}
            onChange={(e) => setFormData(prev => ({ ...prev, warranty_claim: e.target.checked }))}
            className="w-5 h-5 rounded text-violet-600 focus:ring-violet-500"
          />
          <span className="text-gray-700">Warranty Claim</span>
        </label>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Parts Replaced</label>
          <input
            type="text"
            value={formData.parts_replaced}
            onChange={(e) => setFormData(prev => ({ ...prev, parts_replaced: e.target.value }))}
            placeholder="Comma-separated list (optional)"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Next Service Date</label>
          <input
            type="date"
            value={formData.next_service_date}
            onChange={(e) => setFormData(prev => ({ ...prev, next_service_date: e.target.value }))}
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
            Log Service
          </button>
        </div>
      </form>
    </Modal>
  );
};

// Appliance Detail Modal
interface ApplianceDetailModalProps {
  appliance: Appliance;
  onClose: () => void;
  onLogService: () => void;
  formatCurrency: (amount: number) => string;
}

const ApplianceDetailModal: React.FC<ApplianceDetailModalProps> = ({
  appliance,
  onClose,
  onLogService,
  formatCurrency
}) => {
  const typeConfig = applianceTypeConfig[appliance.appliance_type];
  const TypeIcon = typeConfig.icon;
  const condition = conditionConfig[appliance.condition];
  const status = statusConfig[appliance.status];

  const age = appliance.purchase_date 
    ? differenceInMonths(new Date(), parseISO(appliance.purchase_date))
    : null;

  const totalServiceCost = appliance.service_history.reduce((sum, s) => sum + s.cost, 0);

  return (
    <Modal isOpen={true} onClose={onClose} title="Appliance Details" size="lg">
      <div className="space-y-6 max-h-[70vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center gap-4">
            <div className={`p-4 rounded-xl ${typeConfig.color}`}>
              <TypeIcon size={32} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">{appliance.brand} {appliance.model}</h3>
              <p className="text-gray-500">{typeConfig.label}</p>
              {appliance.serial_number && (
                <p className="text-sm text-gray-400 font-mono">SN: {appliance.serial_number}</p>
              )}
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            <Badge className={condition.color}>{condition.label}</Badge>
            <Badge className={status.color}>{status.label}</Badge>
          </div>
        </div>

        {/* Location & Age */}
        <div className="grid grid-cols-3 gap-4">
          <div className="p-4 border rounded-lg">
            <p className="text-sm text-gray-500">Location</p>
            <p className="font-medium text-gray-900">{appliance.property_name}</p>
            <p className="text-sm text-gray-600">
              {appliance.unit_number ? `Unit ${appliance.unit_number}` : appliance.location.replace('_', ' ')}
            </p>
          </div>
          <div className="p-4 border rounded-lg">
            <p className="text-sm text-gray-500">Age</p>
            <p className="font-medium text-gray-900">
              {age !== null ? (age >= 12 ? `${Math.floor(age / 12)} years` : `${age} months`) : 'Unknown'}
            </p>
            {appliance.purchase_date && (
              <p className="text-sm text-gray-600">
                Purchased {format(parseISO(appliance.purchase_date), 'MMM d, yyyy')}
              </p>
            )}
          </div>
          <div className="p-4 border rounded-lg">
            <p className="text-sm text-gray-500">Value</p>
            <p className="font-medium text-gray-900">
              {appliance.purchase_price ? formatCurrency(appliance.purchase_price) : 'Unknown'}
            </p>
            <p className="text-sm text-gray-600">
              {formatCurrency(totalServiceCost)} in service
            </p>
          </div>
        </div>

        {/* Warranty */}
        {appliance.warranty && (
          <div className={`p-4 rounded-lg ${
            parseISO(appliance.warranty.end_date) < new Date()
              ? 'bg-gray-50'
              : 'bg-emerald-50'
          }`}>
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-medium text-gray-900 flex items-center gap-2">
                <Shield size={18} />
                Warranty
              </h4>
              <Badge className={
                parseISO(appliance.warranty.end_date) < new Date()
                  ? 'bg-gray-100 text-gray-500'
                  : 'bg-emerald-100 text-emerald-700'
              }>
                {parseISO(appliance.warranty.end_date) < new Date() ? 'Expired' : 'Active'}
              </Badge>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-500">Provider</p>
                <p className="font-medium text-gray-900">{appliance.warranty.provider}</p>
              </div>
              <div>
                <p className="text-gray-500">Expires</p>
                <p className="font-medium text-gray-900">
                  {format(parseISO(appliance.warranty.end_date), 'MMM d, yyyy')}
                </p>
              </div>
              {appliance.warranty.policy_number && (
                <div>
                  <p className="text-gray-500">Policy #</p>
                  <p className="font-medium text-gray-900">{appliance.warranty.policy_number}</p>
                </div>
              )}
              {appliance.warranty.claim_phone && (
                <div>
                  <p className="text-gray-500">Claim Phone</p>
                  <p className="font-medium text-gray-900">{appliance.warranty.claim_phone}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Service History */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-medium text-gray-900 flex items-center gap-2">
              <History size={18} />
              Service History
            </h4>
            <button
              onClick={onLogService}
              className="px-3 py-1.5 text-sm bg-violet-100 text-violet-700 rounded-lg hover:bg-violet-200 flex items-center gap-1"
            >
              <Plus size={14} />
              Log Service
            </button>
          </div>
          {appliance.service_history.length > 0 ? (
            <div className="space-y-3">
              {appliance.service_history.map(record => (
                <div key={record.id} className="p-3 border rounded-lg">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <Badge className={
                        record.type === 'repair' ? 'bg-red-100 text-red-700' :
                        record.type === 'maintenance' ? 'bg-blue-100 text-blue-700' :
                        record.type === 'inspection' ? 'bg-violet-100 text-violet-700' :
                        'bg-gray-100 text-gray-700'
                      }>
                        {record.type}
                      </Badge>
                      {record.warranty_claim && (
                        <Badge className="bg-emerald-100 text-emerald-700 ml-2">
                          Warranty
                        </Badge>
                      )}
                    </div>
                    <span className="text-sm text-gray-500">
                      {format(parseISO(record.date), 'MMM d, yyyy')}
                    </span>
                  </div>
                  <p className="text-gray-700 mb-2">{record.description}</p>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">By: {record.performed_by}</span>
                    <span className="font-medium text-gray-900">{formatCurrency(record.cost)}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-4">No service records</p>
          )}
        </div>

        {/* Actions */}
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

export default ApplianceInventory;
