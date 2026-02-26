// Appliance & Equipment Tracker Component
// src/features/equipment/ApplianceEquipmentTracker.tsx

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
  AlertTriangle,
  CheckCircle,
  Clock,
  Loader2,
  Download,
  Calendar,
  DollarSign,
  Wrench,
  FileText,
  Settings,
  Shield,
  ThermometerSun,
  Waves,
  Wind,
  Flame,
  Zap,
  WashingMachine,
  Microwave,
  AirVent,
  Heater,
  Droplets,
  History,
  BarChart3,
  TrendingUp
} from 'lucide-react';
import { format, parseISO, differenceInDays, addYears, addMonths } from 'date-fns';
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
  appliance_type: ApplianceType;
  brand: string;
  model: string;
  serial_number?: string;
  purchase_date?: string;
  purchase_price?: number;
  installation_date?: string;
  expected_lifespan_years?: number;
  condition: 'excellent' | 'good' | 'fair' | 'poor' | 'needs_replacement';
  status: 'operational' | 'needs_repair' | 'under_repair' | 'decommissioned';
  warranty?: WarrantyInfo;
  maintenance_schedule?: MaintenanceSchedule;
  service_history: ServiceRecord[];
  location?: string;
  notes?: string;
  photos?: string[];
  created_at: string;
  updated_at: string;
}

type ApplianceType = 
  | 'refrigerator' | 'stove' | 'oven' | 'microwave' | 'dishwasher'
  | 'washer' | 'dryer' | 'hvac' | 'water_heater' | 'garbage_disposal'
  | 'range_hood' | 'furnace' | 'ac_unit' | 'ceiling_fan' | 'smoke_detector'
  | 'co_detector' | 'fire_extinguisher' | 'other';

interface WarrantyInfo {
  provider: string;
  type: 'manufacturer' | 'extended' | 'home_warranty';
  start_date: string;
  end_date: string;
  coverage_details?: string;
  contact_phone?: string;
  claim_number?: string;
  is_active: boolean;
}

interface MaintenanceSchedule {
  frequency: 'monthly' | 'quarterly' | 'semi_annual' | 'annual';
  last_maintenance?: string;
  next_maintenance?: string;
  tasks: string[];
}

interface ServiceRecord {
  id: string;
  date: string;
  type: 'repair' | 'maintenance' | 'inspection' | 'replacement' | 'installation';
  description: string;
  technician?: string;
  vendor?: string;
  cost: number;
  parts_replaced?: string[];
  notes?: string;
  invoice_url?: string;
}

interface EquipmentSummary {
  total_appliances: number;
  operational: number;
  needs_repair: number;
  warranties_expiring: number;
  maintenance_due: number;
  total_value: number;
  avg_age_years: number;
  repair_costs_ytd: number;
}

const equipmentApi = {
  getAppliances: async (propertyId?: string): Promise<Appliance[]> => {
    const response = await apiClient.get('/equipment/appliances', { params: { property_id: propertyId } });
    return response.data;
  },
  getAppliance: async (id: string): Promise<Appliance> => {
    const response = await apiClient.get(`/equipment/appliances/${id}`);
    return response.data;
  },
  createAppliance: async (data: Partial<Appliance>): Promise<Appliance> => {
    const response = await apiClient.post('/equipment/appliances', data);
    return response.data;
  },
  updateAppliance: async (id: string, data: Partial<Appliance>): Promise<Appliance> => {
    const response = await apiClient.patch(`/equipment/appliances/${id}`, data);
    return response.data;
  },
  deleteAppliance: async (id: string): Promise<void> => {
    await apiClient.delete(`/equipment/appliances/${id}`);
  },
  addServiceRecord: async (applianceId: string, record: Partial<ServiceRecord>): Promise<ServiceRecord> => {
    const response = await apiClient.post(`/equipment/appliances/${applianceId}/service`, record);
    return response.data;
  },
  updateWarranty: async (applianceId: string, warranty: Partial<WarrantyInfo>): Promise<void> => {
    await apiClient.patch(`/equipment/appliances/${applianceId}/warranty`, warranty);
  },
  getSummary: async (): Promise<EquipmentSummary> => {
    const response = await apiClient.get('/equipment/summary');
    return response.data;
  },
  exportInventory: async (): Promise<string> => {
    const response = await apiClient.get('/equipment/export');
    return response.data;
  }
};

const applianceTypeConfig: Record<ApplianceType, { label: string; icon: any; color: string }> = {
  refrigerator: { label: 'Refrigerator', icon: Refrigerator, color: 'bg-blue-100 text-blue-700' },
  stove: { label: 'Stove', icon: Flame, color: 'bg-orange-100 text-orange-700' },
  oven: { label: 'Oven', icon: Heater, color: 'bg-red-100 text-red-700' },
  microwave: { label: 'Microwave', icon: Microwave, color: 'bg-gray-100 text-gray-700' },
  dishwasher: { label: 'Dishwasher', icon: Droplets, color: 'bg-cyan-100 text-cyan-700' },
  washer: { label: 'Washer', icon: WashingMachine, color: 'bg-blue-100 text-blue-700' },
  dryer: { label: 'Dryer', icon: Wind, color: 'bg-amber-100 text-amber-700' },
  hvac: { label: 'HVAC System', icon: AirVent, color: 'bg-emerald-100 text-emerald-700' },
  water_heater: { label: 'Water Heater', icon: ThermometerSun, color: 'bg-red-100 text-red-700' },
  garbage_disposal: { label: 'Garbage Disposal', icon: Settings, color: 'bg-gray-100 text-gray-700' },
  range_hood: { label: 'Range Hood', icon: Wind, color: 'bg-slate-100 text-slate-700' },
  furnace: { label: 'Furnace', icon: Flame, color: 'bg-orange-100 text-orange-700' },
  ac_unit: { label: 'AC Unit', icon: Waves, color: 'bg-sky-100 text-sky-700' },
  ceiling_fan: { label: 'Ceiling Fan', icon: Wind, color: 'bg-violet-100 text-violet-700' },
  smoke_detector: { label: 'Smoke Detector', icon: AlertTriangle, color: 'bg-red-100 text-red-700' },
  co_detector: { label: 'CO Detector', icon: AlertTriangle, color: 'bg-amber-100 text-amber-700' },
  fire_extinguisher: { label: 'Fire Extinguisher', icon: Flame, color: 'bg-red-100 text-red-700' },
  other: { label: 'Other', icon: Settings, color: 'bg-gray-100 text-gray-700' }
};

const conditionConfig = {
  excellent: { label: 'Excellent', color: 'bg-emerald-100 text-emerald-700' },
  good: { label: 'Good', color: 'bg-blue-100 text-blue-700' },
  fair: { label: 'Fair', color: 'bg-amber-100 text-amber-700' },
  poor: { label: 'Poor', color: 'bg-orange-100 text-orange-700' },
  needs_replacement: { label: 'Needs Replacement', color: 'bg-red-100 text-red-700' }
};

const statusConfig = {
  operational: { label: 'Operational', color: 'bg-emerald-100 text-emerald-700' },
  needs_repair: { label: 'Needs Repair', color: 'bg-amber-100 text-amber-700' },
  under_repair: { label: 'Under Repair', color: 'bg-blue-100 text-blue-700' },
  decommissioned: { label: 'Decommissioned', color: 'bg-gray-100 text-gray-500' }
};

export const ApplianceEquipmentTracker: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [appliances, setAppliances] = useState<Appliance[]>([]);
  const [summary, setSummary] = useState<EquipmentSummary | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [propertyFilter, setPropertyFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAppliance, setSelectedAppliance] = useState<Appliance | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showServiceModal, setShowServiceModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'inventory' | 'warranties' | 'maintenance'>('inventory');

  useEffect(() => {
    loadData();
  }, [propertyFilter]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [appliancesData, summaryData] = await Promise.all([
        equipmentApi.getAppliances(propertyFilter !== 'all' ? propertyFilter : undefined),
        equipmentApi.getSummary()
      ]);
      setAppliances(appliancesData);
      setSummary(summaryData);
    } catch (error) {
      showToast('Failed to load equipment data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (appliance: Appliance) => {
    if (!confirm(`Delete ${appliance.brand} ${appliance.model}?`)) return;
    
    try {
      await equipmentApi.deleteAppliance(appliance.id);
      showToast('Appliance deleted', 'success');
      loadData();
    } catch (error) {
      showToast('Failed to delete appliance', 'error');
    }
  };

  const handleExport = async () => {
    try {
      await equipmentApi.exportInventory();
      showToast('Export started', 'success');
    } catch (error) {
      showToast('Failed to export', 'error');
    }
  };

  const filteredAppliances = useMemo(() => {
    return appliances.filter(appliance => {
      if (statusFilter !== 'all' && appliance.status !== statusFilter) return false;
      if (typeFilter !== 'all' && appliance.appliance_type !== typeFilter) return false;
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return (
          appliance.brand.toLowerCase().includes(query) ||
          appliance.model.toLowerCase().includes(query) ||
          appliance.property_name.toLowerCase().includes(query) ||
          appliance.serial_number?.toLowerCase().includes(query)
        );
      }
      return true;
    });
  }, [appliances, statusFilter, typeFilter, searchQuery]);

  // Get unique properties
  const properties = useMemo(() => {
    const unique = new Map<string, string>();
    appliances.forEach(a => unique.set(a.property_id, a.property_name));
    return Array.from(unique.entries());
  }, [appliances]);

  // Warranties expiring soon
  const expiringWarranties = appliances.filter(a => {
    if (!a.warranty?.end_date || !a.warranty.is_active) return false;
    const daysUntilExpiry = differenceInDays(parseISO(a.warranty.end_date), new Date());
    return daysUntilExpiry <= 30 && daysUntilExpiry > 0;
  });

  // Maintenance due
  const maintenanceDue = appliances.filter(a => {
    if (!a.maintenance_schedule?.next_maintenance) return false;
    const daysUntilDue = differenceInDays(parseISO(a.maintenance_schedule.next_maintenance), new Date());
    return daysUntilDue <= 7;
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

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
          <h1 className="text-2xl font-bold text-gray-900">Appliance & Equipment Tracker</h1>
          <p className="text-gray-500 mt-1">Manage appliances, warranties, and maintenance</p>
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
                <p className="text-sm text-amber-600">Will expire within 30 days</p>
              </div>
            </div>
            <button
              onClick={() => setActiveTab('warranties')}
              className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700"
            >
              View Warranties
            </button>
          </div>
        </div>
      )}

      {maintenanceDue.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Wrench className="text-blue-500" size={24} />
              <div>
                <p className="font-medium text-blue-800">
                  {maintenanceDue.length} Maintenance Task{maintenanceDue.length > 1 ? 's' : ''} Due
                </p>
                <p className="text-sm text-blue-600">Scheduled within 7 days</p>
              </div>
            </div>
            <button
              onClick={() => setActiveTab('maintenance')}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              View Maintenance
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
                <p className="text-sm text-gray-500">Total Items</p>
                <p className="text-2xl font-bold text-gray-900">{summary.total_appliances}</p>
              </div>
              <div className="p-3 bg-gray-100 rounded-xl">
                <Settings className="text-gray-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Operational</p>
                <p className="text-2xl font-bold text-emerald-600">{summary.operational}</p>
              </div>
              <div className="p-3 bg-emerald-100 rounded-xl">
                <CheckCircle className="text-emerald-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Needs Repair</p>
                <p className="text-2xl font-bold text-amber-600">{summary.needs_repair}</p>
              </div>
              <div className="p-3 bg-amber-100 rounded-xl">
                <Wrench className="text-amber-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Value</p>
                <p className="text-2xl font-bold text-blue-600">{formatCurrency(summary.total_value)}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-xl">
                <DollarSign className="text-blue-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Avg Age</p>
                <p className="text-2xl font-bold text-violet-600">{summary.avg_age_years.toFixed(1)} yrs</p>
              </div>
              <div className="p-3 bg-violet-100 rounded-xl">
                <Clock className="text-violet-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Repairs YTD</p>
                <p className="text-2xl font-bold text-red-600">{formatCurrency(summary.repair_costs_ytd)}</p>
              </div>
              <div className="p-3 bg-red-100 rounded-xl">
                <TrendingUp className="text-red-600" size={20} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-4 border-b">
        <button
          onClick={() => setActiveTab('inventory')}
          className={`px-4 py-3 font-medium border-b-2 -mb-px ${
            activeTab === 'inventory'
              ? 'border-violet-500 text-violet-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          Inventory ({appliances.length})
        </button>
        <button
          onClick={() => setActiveTab('warranties')}
          className={`px-4 py-3 font-medium border-b-2 -mb-px flex items-center gap-2 ${
            activeTab === 'warranties'
              ? 'border-violet-500 text-violet-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          Warranties
          {expiringWarranties.length > 0 && (
            <span className="px-2 py-0.5 text-xs bg-amber-500 text-white rounded-full">
              {expiringWarranties.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('maintenance')}
          className={`px-4 py-3 font-medium border-b-2 -mb-px flex items-center gap-2 ${
            activeTab === 'maintenance'
              ? 'border-violet-500 text-violet-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          Maintenance
          {maintenanceDue.length > 0 && (
            <span className="px-2 py-0.5 text-xs bg-blue-500 text-white rounded-full">
              {maintenanceDue.length}
            </span>
          )}
        </button>
      </div>

      {/* Inventory Tab */}
      {activeTab === 'inventory' && (
        <>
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
                value={propertyFilter}
                onChange={(e) => setPropertyFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              >
                <option value="all">All Properties</option>
                {properties.map(([id, name]) => (
                  <option key={id} value={id}>{name}</option>
                ))}
              </select>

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

              <div className="flex items-center gap-2">
                {['all', 'operational', 'needs_repair'].map(status => (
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

          {/* Inventory Table */}
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Appliance</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Location</th>
                  <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Condition</th>
                  <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Warranty</th>
                  <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Value</th>
                  <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Status</th>
                  <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredAppliances.map(appliance => {
                  const typeConfig = applianceTypeConfig[appliance.appliance_type];
                  const TypeIcon = typeConfig.icon;
                  const condition = conditionConfig[appliance.condition];
                  const status = statusConfig[appliance.status];
                  const hasActiveWarranty = appliance.warranty?.is_active && 
                    differenceInDays(parseISO(appliance.warranty.end_date), new Date()) > 0;

                  return (
                    <tr key={appliance.id} className="hover:bg-gray-50">
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg ${typeConfig.color}`}>
                            <TypeIcon size={20} />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{appliance.brand} {appliance.model}</p>
                            <p className="text-sm text-gray-500">{typeConfig.label}</p>
                            {appliance.serial_number && (
                              <p className="text-xs text-gray-400">SN: {appliance.serial_number}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <p className="text-gray-900">{appliance.property_name}</p>
                        {appliance.unit_number && (
                          <p className="text-sm text-gray-500">Unit {appliance.unit_number}</p>
                        )}
                        {appliance.location && (
                          <p className="text-xs text-gray-400">{appliance.location}</p>
                        )}
                      </td>
                      <td className="px-4 py-4 text-center">
                        <Badge className={condition.color}>{condition.label}</Badge>
                      </td>
                      <td className="px-4 py-4 text-center">
                        {hasActiveWarranty ? (
                          <div>
                            <Badge className="bg-emerald-100 text-emerald-700">
                              <Shield size={12} className="mr-1" />
                              Active
                            </Badge>
                            <p className="text-xs text-gray-500 mt-1">
                              Exp: {format(parseISO(appliance.warranty!.end_date), 'MMM yyyy')}
                            </p>
                          </div>
                        ) : (
                          <Badge className="bg-gray-100 text-gray-500">No Warranty</Badge>
                        )}
                      </td>
                      <td className="px-4 py-4 text-right">
                        {appliance.purchase_price ? (
                          <p className="font-medium text-gray-900">{formatCurrency(appliance.purchase_price)}</p>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                      <td className="px-4 py-4 text-center">
                        <Badge className={status.color}>{status.label}</Badge>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => {
                              setSelectedAppliance(appliance);
                              setShowServiceModal(true);
                            }}
                            className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
                            title="Add service record"
                          >
                            <Wrench size={16} />
                          </button>
                          <button
                            onClick={() => setSelectedAppliance(appliance)}
                            className="p-2 text-gray-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg"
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
                <Refrigerator className="mx-auto text-gray-300 mb-4" size={48} />
                <h3 className="font-semibold text-gray-900">No Appliances Found</h3>
                <p className="text-gray-500 mt-1">Add your first appliance to track</p>
              </div>
            )}
          </div>
        </>
      )}

      {/* Warranties Tab */}
      {activeTab === 'warranties' && (
        <WarrantiesTable appliances={appliances.filter(a => a.warranty)} />
      )}

      {/* Maintenance Tab */}
      {activeTab === 'maintenance' && (
        <MaintenanceTable appliances={appliances.filter(a => a.maintenance_schedule)} />
      )}

      {/* Create Modal */}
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
        <AddServiceRecordModal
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
          onAddService={() => setShowServiceModal(true)}
        />
      )}
    </div>
  );
};

// Warranties Table Component
interface WarrantiesTableProps {
  appliances: Appliance[];
}

const WarrantiesTable: React.FC<WarrantiesTableProps> = ({ appliances }) => {
  const sortedAppliances = [...appliances].sort((a, b) => {
    if (!a.warranty || !b.warranty) return 0;
    return new Date(a.warranty.end_date).getTime() - new Date(b.warranty.end_date).getTime();
  });

  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
      <table className="w-full">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Appliance</th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Warranty Provider</th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Type</th>
            <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Start Date</th>
            <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">End Date</th>
            <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {sortedAppliances.map(appliance => {
            const typeConfig = applianceTypeConfig[appliance.appliance_type];
            const warranty = appliance.warranty!;
            const daysRemaining = differenceInDays(parseISO(warranty.end_date), new Date());
            const isExpiring = daysRemaining <= 30 && daysRemaining > 0;
            const isExpired = daysRemaining <= 0;

            return (
              <tr key={appliance.id} className={`hover:bg-gray-50 ${isExpiring ? 'bg-amber-50/50' : ''}`}>
                <td className="px-4 py-4">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${typeConfig.color}`}>
                      {React.createElement(typeConfig.icon, { size: 20 })}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{appliance.brand} {appliance.model}</p>
                      <p className="text-sm text-gray-500">{appliance.property_name}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-4">
                  <p className="text-gray-900">{warranty.provider}</p>
                  {warranty.contact_phone && (
                    <p className="text-sm text-gray-500">{warranty.contact_phone}</p>
                  )}
                </td>
                <td className="px-4 py-4">
                  <Badge className={
                    warranty.type === 'manufacturer' ? 'bg-blue-100 text-blue-700' :
                    warranty.type === 'extended' ? 'bg-violet-100 text-violet-700' :
                    'bg-emerald-100 text-emerald-700'
                  }>
                    {warranty.type.replace('_', ' ')}
                  </Badge>
                </td>
                <td className="px-4 py-4 text-center">
                  {format(parseISO(warranty.start_date), 'MMM d, yyyy')}
                </td>
                <td className="px-4 py-4 text-center">
                  <p className={isExpiring ? 'text-amber-600 font-medium' : isExpired ? 'text-red-600' : 'text-gray-600'}>
                    {format(parseISO(warranty.end_date), 'MMM d, yyyy')}
                  </p>
                  {!isExpired && (
                    <p className="text-xs text-gray-500">{daysRemaining} days remaining</p>
                  )}
                </td>
                <td className="px-4 py-4 text-center">
                  <Badge className={
                    isExpired ? 'bg-red-100 text-red-700' :
                    isExpiring ? 'bg-amber-100 text-amber-700' :
                    'bg-emerald-100 text-emerald-700'
                  }>
                    {isExpired ? 'Expired' : isExpiring ? 'Expiring Soon' : 'Active'}
                  </Badge>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {appliances.length === 0 && (
        <div className="text-center py-12">
          <Shield className="mx-auto text-gray-300 mb-4" size={48} />
          <h3 className="font-semibold text-gray-900">No Warranties</h3>
          <p className="text-gray-500 mt-1">Add warranty information to your appliances</p>
        </div>
      )}
    </div>
  );
};

// Maintenance Table Component
interface MaintenanceTableProps {
  appliances: Appliance[];
}

const MaintenanceTable: React.FC<MaintenanceTableProps> = ({ appliances }) => {
  const sortedAppliances = [...appliances].sort((a, b) => {
    if (!a.maintenance_schedule?.next_maintenance || !b.maintenance_schedule?.next_maintenance) return 0;
    return new Date(a.maintenance_schedule.next_maintenance).getTime() - 
           new Date(b.maintenance_schedule.next_maintenance).getTime();
  });

  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
      <table className="w-full">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Appliance</th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Frequency</th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Tasks</th>
            <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Last Maintenance</th>
            <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Next Due</th>
            <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {sortedAppliances.map(appliance => {
            const typeConfig = applianceTypeConfig[appliance.appliance_type];
            const schedule = appliance.maintenance_schedule!;
            const daysUntilDue = schedule.next_maintenance ? 
              differenceInDays(parseISO(schedule.next_maintenance), new Date()) : null;
            const isDue = daysUntilDue !== null && daysUntilDue <= 0;
            const isDueSoon = daysUntilDue !== null && daysUntilDue <= 7 && daysUntilDue > 0;

            return (
              <tr key={appliance.id} className={`hover:bg-gray-50 ${isDueSoon || isDue ? 'bg-blue-50/50' : ''}`}>
                <td className="px-4 py-4">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${typeConfig.color}`}>
                      {React.createElement(typeConfig.icon, { size: 20 })}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{appliance.brand} {appliance.model}</p>
                      <p className="text-sm text-gray-500">{appliance.property_name}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-4">
                  <Badge className="bg-gray-100 text-gray-700 capitalize">
                    {schedule.frequency.replace('_', ' ')}
                  </Badge>
                </td>
                <td className="px-4 py-4">
                  <div className="space-y-1">
                    {schedule.tasks.slice(0, 2).map((task, i) => (
                      <p key={i} className="text-sm text-gray-600">• {task}</p>
                    ))}
                    {schedule.tasks.length > 2 && (
                      <p className="text-xs text-gray-400">+{schedule.tasks.length - 2} more</p>
                    )}
                  </div>
                </td>
                <td className="px-4 py-4 text-center">
                  {schedule.last_maintenance ? (
                    format(parseISO(schedule.last_maintenance), 'MMM d, yyyy')
                  ) : (
                    <span className="text-gray-400">Never</span>
                  )}
                </td>
                <td className="px-4 py-4 text-center">
                  {schedule.next_maintenance ? (
                    <p className={isDue ? 'text-red-600 font-medium' : isDueSoon ? 'text-blue-600 font-medium' : 'text-gray-600'}>
                      {format(parseISO(schedule.next_maintenance), 'MMM d, yyyy')}
                    </p>
                  ) : (
                    <span className="text-gray-400">Not scheduled</span>
                  )}
                </td>
                <td className="px-4 py-4 text-center">
                  <Badge className={
                    isDue ? 'bg-red-100 text-red-700' :
                    isDueSoon ? 'bg-blue-100 text-blue-700' :
                    'bg-emerald-100 text-emerald-700'
                  }>
                    {isDue ? 'Overdue' : isDueSoon ? 'Due Soon' : 'On Schedule'}
                  </Badge>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {appliances.length === 0 && (
        <div className="text-center py-12">
          <Calendar className="mx-auto text-gray-300 mb-4" size={48} />
          <h3 className="font-semibold text-gray-900">No Maintenance Schedules</h3>
          <p className="text-gray-500 mt-1">Add maintenance schedules to your appliances</p>
        </div>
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
    appliance_type: 'refrigerator' as ApplianceType,
    brand: '',
    model: '',
    serial_number: '',
    purchase_date: '',
    purchase_price: '',
    installation_date: '',
    condition: 'good' as const,
    location: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      await equipmentApi.createAppliance({
        ...formData,
        purchase_price: formData.purchase_price ? parseFloat(formData.purchase_price) : undefined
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
            <label className="block text-sm font-medium text-gray-700 mb-1">Unit (Optional)</label>
            <select
              value={formData.unit_id}
              onChange={(e) => setFormData(prev => ({ ...prev, unit_id: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              <option value="">Common area</option>
              <option value="101">Unit 101</option>
              <option value="102">Unit 102</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Appliance Type *</label>
          <select
            value={formData.appliance_type}
            onChange={(e) => setFormData(prev => ({ ...prev, appliance_type: e.target.value as ApplianceType }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            {Object.entries(applianceTypeConfig).map(([key, config]) => (
              <option key={key} value={key}>{config.label}</option>
            ))}
          </select>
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
              placeholder="e.g., RF28T5001SR"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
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
            <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
            <input
              type="text"
              value={formData.location}
              onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
              placeholder="e.g., Kitchen"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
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
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">$</span>
              <input
                type="number"
                value={formData.purchase_price}
                onChange={(e) => setFormData(prev => ({ ...prev, purchase_price: e.target.value }))}
                step="0.01"
                className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Condition</label>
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

// Add Service Record Modal
interface AddServiceRecordModalProps {
  appliance: Appliance;
  onClose: () => void;
  onAdded: () => void;
}

const AddServiceRecordModal: React.FC<AddServiceRecordModalProps> = ({ appliance, onClose, onAdded }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    date: format(new Date(), 'yyyy-MM-dd'),
    type: 'repair' as const,
    description: '',
    technician: '',
    vendor: '',
    cost: '',
    parts_replaced: '',
    notes: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      await equipmentApi.addServiceRecord(appliance.id, {
        ...formData,
        cost: parseFloat(formData.cost || '0'),
        parts_replaced: formData.parts_replaced ? formData.parts_replaced.split(',').map(p => p.trim()) : undefined
      });
      showToast('Service record added', 'success');
      onAdded();
    } catch (error) {
      showToast('Failed to add service record', 'error');
    } finally {
      setLoading(false);
    }
  };

  const typeConfig = applianceTypeConfig[appliance.appliance_type];

  return (
    <Modal isOpen={true} onClose={onClose} title="Add Service Record" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${typeConfig.color}`}>
              {React.createElement(typeConfig.icon, { size: 20 })}
            </div>
            <div>
              <p className="font-medium text-gray-900">{appliance.brand} {appliance.model}</p>
              <p className="text-sm text-gray-500">{appliance.property_name}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date *</label>
            <input
              type="date"
              value={formData.date}
              onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Type *</label>
            <select
              value={formData.type}
              onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value as any }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              <option value="repair">Repair</option>
              <option value="maintenance">Maintenance</option>
              <option value="inspection">Inspection</option>
              <option value="replacement">Part Replacement</option>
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
            placeholder="What was done..."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Technician</label>
            <input
              type="text"
              value={formData.technician}
              onChange={(e) => setFormData(prev => ({ ...prev, technician: e.target.value }))}
              placeholder="Name"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Vendor</label>
            <input
              type="text"
              value={formData.vendor}
              onChange={(e) => setFormData(prev => ({ ...prev, vendor: e.target.value }))}
              placeholder="Company"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Cost *</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">$</span>
              <input
                type="number"
                value={formData.cost}
                onChange={(e) => setFormData(prev => ({ ...prev, cost: e.target.value }))}
                required
                step="0.01"
                className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Parts Replaced</label>
            <input
              type="text"
              value={formData.parts_replaced}
              onChange={(e) => setFormData(prev => ({ ...prev, parts_replaced: e.target.value }))}
              placeholder="Comma separated"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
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
            Add Record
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
  onAddService: () => void;
}

const ApplianceDetailModal: React.FC<ApplianceDetailModalProps> = ({ appliance, onClose, onAddService }) => {
  const typeConfig = applianceTypeConfig[appliance.appliance_type];
  const TypeIcon = typeConfig.icon;
  const condition = conditionConfig[appliance.condition];
  const status = statusConfig[appliance.status];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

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
                <p className="text-sm text-gray-400">SN: {appliance.serial_number}</p>
              )}
            </div>
          </div>
          <div className="flex flex-col gap-2 items-end">
            <Badge className={status.color}>{status.label}</Badge>
            <Badge className={condition.color}>{condition.label}</Badge>
          </div>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-3">
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-500">Property</span>
              <span className="font-medium text-gray-900">{appliance.property_name}</span>
            </div>
            {appliance.unit_number && (
              <div className="flex justify-between py-2 border-b">
                <span className="text-gray-500">Unit</span>
                <span className="font-medium text-gray-900">{appliance.unit_number}</span>
              </div>
            )}
            {appliance.location && (
              <div className="flex justify-between py-2 border-b">
                <span className="text-gray-500">Location</span>
                <span className="font-medium text-gray-900">{appliance.location}</span>
              </div>
            )}
          </div>
          <div className="space-y-3">
            {appliance.purchase_date && (
              <div className="flex justify-between py-2 border-b">
                <span className="text-gray-500">Purchase Date</span>
                <span className="font-medium text-gray-900">
                  {format(parseISO(appliance.purchase_date), 'MMM d, yyyy')}
                </span>
              </div>
            )}
            {appliance.purchase_price && (
              <div className="flex justify-between py-2 border-b">
                <span className="text-gray-500">Purchase Price</span>
                <span className="font-medium text-gray-900">{formatCurrency(appliance.purchase_price)}</span>
              </div>
            )}
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-500">Total Service Cost</span>
              <span className="font-medium text-gray-900">{formatCurrency(totalServiceCost)}</span>
            </div>
          </div>
        </div>

        {/* Warranty */}
        {appliance.warranty && (
          <div className={`p-4 rounded-lg ${
            appliance.warranty.is_active ? 'bg-emerald-50' : 'bg-gray-50'
          }`}>
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-medium text-gray-900 flex items-center gap-2">
                <Shield size={18} />
                Warranty Information
              </h4>
              <Badge className={appliance.warranty.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'}>
                {appliance.warranty.is_active ? 'Active' : 'Expired'}
              </Badge>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-500">Provider</p>
                <p className="font-medium text-gray-900">{appliance.warranty.provider}</p>
              </div>
              <div>
                <p className="text-gray-500">Type</p>
                <p className="font-medium text-gray-900 capitalize">{appliance.warranty.type.replace('_', ' ')}</p>
              </div>
              <div>
                <p className="text-gray-500">Start Date</p>
                <p className="font-medium text-gray-900">
                  {format(parseISO(appliance.warranty.start_date), 'MMM d, yyyy')}
                </p>
              </div>
              <div>
                <p className="text-gray-500">End Date</p>
                <p className="font-medium text-gray-900">
                  {format(parseISO(appliance.warranty.end_date), 'MMM d, yyyy')}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Service History */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-medium text-gray-900 flex items-center gap-2">
              <History size={18} />
              Service History ({appliance.service_history.length})
            </h4>
            <button
              onClick={onAddService}
              className="px-3 py-1.5 text-sm bg-violet-100 text-violet-700 rounded-lg hover:bg-violet-200"
            >
              Add Record
            </button>
          </div>
          
          {appliance.service_history.length > 0 ? (
            <div className="space-y-3">
              {appliance.service_history.slice(0, 5).map(record => (
                <div key={record.id} className="p-3 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Badge className={
                        record.type === 'repair' ? 'bg-red-100 text-red-700' :
                        record.type === 'maintenance' ? 'bg-blue-100 text-blue-700' :
                        record.type === 'inspection' ? 'bg-amber-100 text-amber-700' :
                        'bg-emerald-100 text-emerald-700'
                      }>
                        {record.type}
                      </Badge>
                      <span className="text-sm text-gray-500">
                        {format(parseISO(record.date), 'MMM d, yyyy')}
                      </span>
                    </div>
                    <span className="font-medium text-gray-900">{formatCurrency(record.cost)}</span>
                  </div>
                  <p className="text-sm text-gray-600">{record.description}</p>
                  {record.technician && (
                    <p className="text-xs text-gray-500 mt-1">Technician: {record.technician}</p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-gray-500 py-4">No service records</p>
          )}
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-2 pt-4 border-t">
          <button
            onClick={onAddService}
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
          >
            <Wrench size={16} />
            Add Service Record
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

export default ApplianceEquipmentTracker;
