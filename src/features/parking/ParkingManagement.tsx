// Parking Management Component
// src/features/parking/ParkingManagement.tsx

import React, { useState, useEffect, useMemo } from 'react';
import {
  Car,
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
  MapPin,
  Hash,
  Loader2,
  ChevronRight,
  ChevronDown,
  Settings,
  Key,
  Shield,
  Zap,
  ParkingSquare,
  CircleParking,
  Ban,
  RefreshCw,
  Download,
  FileText
} from 'lucide-react';
import { format, parseISO, addMonths, differenceInDays } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface ParkingSpace {
  id: string;
  property_id: string;
  property_name: string;
  space_number: string;
  space_type: 'standard' | 'compact' | 'handicap' | 'ev' | 'motorcycle' | 'reserved' | 'visitor';
  location: string;
  level?: string;
  is_covered: boolean;
  has_ev_charger: boolean;
  monthly_rate: number;
  status: 'available' | 'assigned' | 'reserved' | 'maintenance' | 'blocked';
  current_assignment?: ParkingAssignment;
  notes?: string;
  created_at: string;
  updated_at: string;
}

interface ParkingAssignment {
  id: string;
  space_id: string;
  tenant_id: string;
  tenant_name: string;
  unit_number?: string;
  vehicle: VehicleInfo;
  start_date: string;
  end_date?: string;
  monthly_rate: number;
  is_included_in_rent: boolean;
  permit_number?: string;
  access_device?: string;
  created_at: string;
}

interface VehicleInfo {
  make: string;
  model: string;
  year: number;
  color: string;
  license_plate: string;
  state: string;
}

interface ParkingViolation {
  id: string;
  space_id?: string;
  property_id: string;
  property_name: string;
  violation_type: 'unauthorized' | 'expired_permit' | 'wrong_space' | 'improper_parking' | 'abandoned' | 'other';
  description: string;
  vehicle_info?: Partial<VehicleInfo>;
  photo_urls?: string[];
  status: 'reported' | 'warning_issued' | 'towed' | 'resolved';
  reported_by: string;
  reported_at: string;
  resolved_at?: string;
  resolution_notes?: string;
}

interface ParkingSummary {
  total_spaces: number;
  available: number;
  assigned: number;
  reserved: number;
  maintenance: number;
  monthly_revenue: number;
  occupancy_rate: number;
  pending_violations: number;
  ev_spaces: number;
  handicap_spaces: number;
}

const parkingApi = {
  getSpaces: async (propertyId?: string): Promise<ParkingSpace[]> => {
    const response = await apiClient.get('/parking/spaces', { params: { property_id: propertyId } });
    return response.data;
  },
  getSpace: async (id: string): Promise<ParkingSpace> => {
    const response = await apiClient.get(`/parking/spaces/${id}`);
    return response.data;
  },
  createSpace: async (data: Partial<ParkingSpace>): Promise<ParkingSpace> => {
    const response = await apiClient.post('/parking/spaces', data);
    return response.data;
  },
  updateSpace: async (id: string, data: Partial<ParkingSpace>): Promise<ParkingSpace> => {
    const response = await apiClient.patch(`/parking/spaces/${id}`, data);
    return response.data;
  },
  deleteSpace: async (id: string): Promise<void> => {
    await apiClient.delete(`/parking/spaces/${id}`);
  },
  assignSpace: async (spaceId: string, assignment: Partial<ParkingAssignment>): Promise<ParkingAssignment> => {
    const response = await apiClient.post(`/parking/spaces/${spaceId}/assign`, assignment);
    return response.data;
  },
  unassignSpace: async (spaceId: string): Promise<void> => {
    await apiClient.post(`/parking/spaces/${spaceId}/unassign`);
  },
  getAssignments: async (propertyId?: string): Promise<ParkingAssignment[]> => {
    const response = await apiClient.get('/parking/assignments', { params: { property_id: propertyId } });
    return response.data;
  },
  getViolations: async (): Promise<ParkingViolation[]> => {
    const response = await apiClient.get('/parking/violations');
    return response.data;
  },
  reportViolation: async (violation: Partial<ParkingViolation>): Promise<ParkingViolation> => {
    const response = await apiClient.post('/parking/violations', violation);
    return response.data;
  },
  resolveViolation: async (id: string, notes: string): Promise<void> => {
    await apiClient.post(`/parking/violations/${id}/resolve`, { notes });
  },
  getSummary: async (): Promise<ParkingSummary> => {
    const response = await apiClient.get('/parking/summary');
    return response.data;
  }
};

const spaceTypeConfig = {
  standard: { label: 'Standard', icon: Car, color: 'bg-gray-100 text-gray-700' },
  compact: { label: 'Compact', icon: Car, color: 'bg-blue-100 text-blue-700' },
  handicap: { label: 'Handicap', icon: Shield, color: 'bg-violet-100 text-violet-700' },
  ev: { label: 'EV Charging', icon: Zap, color: 'bg-emerald-100 text-emerald-700' },
  motorcycle: { label: 'Motorcycle', icon: Car, color: 'bg-amber-100 text-amber-700' },
  reserved: { label: 'Reserved', icon: CircleParking, color: 'bg-pink-100 text-pink-700' },
  visitor: { label: 'Visitor', icon: ParkingSquare, color: 'bg-cyan-100 text-cyan-700' }
};

const statusConfig = {
  available: { label: 'Available', color: 'bg-emerald-100 text-emerald-700' },
  assigned: { label: 'Assigned', color: 'bg-blue-100 text-blue-700' },
  reserved: { label: 'Reserved', color: 'bg-violet-100 text-violet-700' },
  maintenance: { label: 'Maintenance', color: 'bg-amber-100 text-amber-700' },
  blocked: { label: 'Blocked', color: 'bg-red-100 text-red-700' }
};

const violationTypeConfig = {
  unauthorized: { label: 'Unauthorized Vehicle', color: 'bg-red-100 text-red-700' },
  expired_permit: { label: 'Expired Permit', color: 'bg-amber-100 text-amber-700' },
  wrong_space: { label: 'Wrong Space', color: 'bg-orange-100 text-orange-700' },
  improper_parking: { label: 'Improper Parking', color: 'bg-pink-100 text-pink-700' },
  abandoned: { label: 'Abandoned Vehicle', color: 'bg-violet-100 text-violet-700' },
  other: { label: 'Other', color: 'bg-gray-100 text-gray-700' }
};

export const ParkingManagement: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [spaces, setSpaces] = useState<ParkingSpace[]>([]);
  const [violations, setViolations] = useState<ParkingViolation[]>([]);
  const [summary, setSummary] = useState<ParkingSummary | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [propertyFilter, setPropertyFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpace, setSelectedSpace] = useState<ParkingSpace | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showViolationModal, setShowViolationModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'spaces' | 'violations'>('spaces');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  useEffect(() => {
    loadData();
  }, [propertyFilter]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [spacesData, summaryData, violationsData] = await Promise.all([
        parkingApi.getSpaces(propertyFilter !== 'all' ? propertyFilter : undefined),
        parkingApi.getSummary(),
        parkingApi.getViolations()
      ]);
      setSpaces(spacesData);
      setSummary(summaryData);
      setViolations(violationsData);
    } catch (error) {
      showToast('Failed to load parking data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAssign = async (assignment: Partial<ParkingAssignment>) => {
    if (!selectedSpace) return;
    
    try {
      await parkingApi.assignSpace(selectedSpace.id, assignment);
      showToast('Space assigned', 'success');
      setShowAssignModal(false);
      setSelectedSpace(null);
      loadData();
    } catch (error) {
      showToast('Failed to assign space', 'error');
    }
  };

  const handleUnassign = async (space: ParkingSpace) => {
    if (!confirm('Unassign this parking space?')) return;
    
    try {
      await parkingApi.unassignSpace(space.id);
      showToast('Space unassigned', 'success');
      loadData();
    } catch (error) {
      showToast('Failed to unassign space', 'error');
    }
  };

  const handleDelete = async (space: ParkingSpace) => {
    if (!confirm('Delete this parking space?')) return;
    
    try {
      await parkingApi.deleteSpace(space.id);
      showToast('Space deleted', 'success');
      loadData();
    } catch (error) {
      showToast('Failed to delete space', 'error');
    }
  };

  const filteredSpaces = useMemo(() => {
    return spaces.filter(space => {
      if (statusFilter !== 'all' && space.status !== statusFilter) return false;
      if (typeFilter !== 'all' && space.space_type !== typeFilter) return false;
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return (
          space.space_number.toLowerCase().includes(query) ||
          space.property_name.toLowerCase().includes(query) ||
          space.location.toLowerCase().includes(query) ||
          space.current_assignment?.tenant_name.toLowerCase().includes(query) ||
          space.current_assignment?.vehicle.license_plate.toLowerCase().includes(query)
        );
      }
      return true;
    });
  }, [spaces, statusFilter, typeFilter, searchQuery]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Get unique properties
  const properties = useMemo(() => {
    const unique = new Map<string, string>();
    spaces.forEach(s => unique.set(s.property_id, s.property_name));
    return Array.from(unique.entries());
  }, [spaces]);

  const pendingViolations = violations.filter(v => v.status !== 'resolved');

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
          <h1 className="text-2xl font-bold text-gray-900">Parking Management</h1>
          <p className="text-gray-500 mt-1">Manage parking spaces and assignments</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowViolationModal(true)}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2"
          >
            <AlertTriangle size={18} />
            Report Violation
          </button>
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
          >
            <Plus size={18} />
            Add Space
          </button>
        </div>
      </div>

      {/* Alerts */}
      {pendingViolations.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <AlertTriangle className="text-red-500" size={24} />
              <div>
                <p className="font-medium text-red-800">
                  {pendingViolations.length} Pending Violation{pendingViolations.length > 1 ? 's' : ''}
                </p>
                <p className="text-sm text-red-600">Require attention</p>
              </div>
            </div>
            <button
              onClick={() => setActiveTab('violations')}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
            >
              View Violations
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
                <p className="text-sm text-gray-500">Total Spaces</p>
                <p className="text-2xl font-bold text-gray-900">{summary.total_spaces}</p>
              </div>
              <div className="p-3 bg-gray-100 rounded-xl">
                <ParkingSquare className="text-gray-600" size={20} />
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
                <CheckCircle className="text-emerald-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Assigned</p>
                <p className="text-2xl font-bold text-blue-600">{summary.assigned}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-xl">
                <Car className="text-blue-600" size={20} />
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
                <CircleParking className="text-violet-600" size={20} />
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
                <p className="text-sm text-gray-500">EV Chargers</p>
                <p className="text-2xl font-bold text-cyan-600">{summary.ev_spaces}</p>
              </div>
              <div className="p-3 bg-cyan-100 rounded-xl">
                <Zap className="text-cyan-600" size={20} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-4 border-b">
        <button
          onClick={() => setActiveTab('spaces')}
          className={`px-4 py-3 font-medium border-b-2 -mb-px ${
            activeTab === 'spaces'
              ? 'border-violet-500 text-violet-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          Parking Spaces ({spaces.length})
        </button>
        <button
          onClick={() => setActiveTab('violations')}
          className={`px-4 py-3 font-medium border-b-2 -mb-px flex items-center gap-2 ${
            activeTab === 'violations'
              ? 'border-violet-500 text-violet-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          Violations
          {pendingViolations.length > 0 && (
            <span className="px-2 py-0.5 text-xs bg-red-500 text-white rounded-full">
              {pendingViolations.length}
            </span>
          )}
        </button>
      </div>

      {/* Spaces Tab */}
      {activeTab === 'spaces' && (
        <>
          {/* Filters */}
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="text"
                  placeholder="Search spaces, tenants, plates..."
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
                {Object.entries(spaceTypeConfig).map(([key, config]) => (
                  <option key={key} value={key}>{config.label}</option>
                ))}
              </select>

              <div className="flex items-center gap-2">
                {['all', 'available', 'assigned'].map(status => (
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

              <div className="flex items-center border rounded-lg overflow-hidden">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 ${viewMode === 'grid' ? 'bg-violet-100 text-violet-600' : 'text-gray-400'}`}
                >
                  <ParkingSquare size={18} />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 ${viewMode === 'list' ? 'bg-violet-100 text-violet-600' : 'text-gray-400'}`}
                >
                  <FileText size={18} />
                </button>
              </div>
            </div>
          </div>

          {/* Grid View */}
          {viewMode === 'grid' && (
            <div className="grid grid-cols-6 gap-4">
              {filteredSpaces.map(space => (
                <SpaceCard
                  key={space.id}
                  space={space}
                  onView={() => setSelectedSpace(space)}
                  onAssign={() => {
                    setSelectedSpace(space);
                    setShowAssignModal(true);
                  }}
                  onUnassign={() => handleUnassign(space)}
                />
              ))}
            </div>
          )}

          {/* List View */}
          {viewMode === 'list' && (
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Space</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Property</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Type</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Tenant / Vehicle</th>
                    <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Rate</th>
                    <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Status</th>
                    <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {filteredSpaces.map(space => {
                    const typeConfig = spaceTypeConfig[space.space_type];
                    const TypeIcon = typeConfig.icon;
                    const status = statusConfig[space.status];

                    return (
                      <tr key={space.id} className="hover:bg-gray-50">
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg ${typeConfig.color}`}>
                              <TypeIcon size={18} />
                            </div>
                            <div>
                              <p className="font-medium text-gray-900">#{space.space_number}</p>
                              <p className="text-sm text-gray-500">{space.location}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <p className="text-gray-600">{space.property_name}</p>
                          {space.level && <p className="text-sm text-gray-500">Level {space.level}</p>}
                        </td>
                        <td className="px-4 py-4">
                          <Badge className={typeConfig.color}>{typeConfig.label}</Badge>
                          <div className="flex items-center gap-1 mt-1">
                            {space.is_covered && <span className="text-xs text-gray-500">Covered</span>}
                            {space.has_ev_charger && <Zap size={12} className="text-emerald-500" />}
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          {space.current_assignment ? (
                            <div>
                              <p className="font-medium text-gray-900">{space.current_assignment.tenant_name}</p>
                              <p className="text-sm text-gray-500">
                                {space.current_assignment.vehicle.year} {space.current_assignment.vehicle.make} {space.current_assignment.vehicle.model}
                              </p>
                              <p className="text-xs text-gray-400">{space.current_assignment.vehicle.license_plate}</p>
                            </div>
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                        </td>
                        <td className="px-4 py-4 text-right">
                          <p className="font-semibold text-gray-900">{formatCurrency(space.monthly_rate)}</p>
                          <p className="text-xs text-gray-500">/month</p>
                        </td>
                        <td className="px-4 py-4 text-center">
                          <Badge className={status.color}>{status.label}</Badge>
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex items-center justify-end gap-1">
                            {space.status === 'available' && (
                              <button
                                onClick={() => {
                                  setSelectedSpace(space);
                                  setShowAssignModal(true);
                                }}
                                className="px-3 py-1.5 text-sm bg-violet-600 text-white rounded-lg hover:bg-violet-700"
                              >
                                Assign
                              </button>
                            )}
                            {space.status === 'assigned' && (
                              <button
                                onClick={() => handleUnassign(space)}
                                className="px-3 py-1.5 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
                              >
                                Unassign
                              </button>
                            )}
                            <button
                              onClick={() => setSelectedSpace(space)}
                              className="p-2 text-gray-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg"
                            >
                              <Eye size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {filteredSpaces.length === 0 && (
                <div className="text-center py-12">
                  <ParkingSquare className="mx-auto text-gray-300 mb-4" size={48} />
                  <h3 className="font-semibold text-gray-900">No Parking Spaces Found</h3>
                  <p className="text-gray-500 mt-1">Add your first parking space</p>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* Violations Tab */}
      {activeTab === 'violations' && (
        <ViolationsTable
          violations={violations}
          onResolve={async (id, notes) => {
            await parkingApi.resolveViolation(id, notes);
            loadData();
          }}
        />
      )}

      {/* Create Modal */}
      {showCreateModal && (
        <CreateSpaceModal
          onClose={() => setShowCreateModal(false)}
          onCreated={() => {
            setShowCreateModal(false);
            loadData();
          }}
        />
      )}

      {/* Assign Modal */}
      {showAssignModal && selectedSpace && (
        <AssignSpaceModal
          space={selectedSpace}
          onClose={() => {
            setShowAssignModal(false);
            setSelectedSpace(null);
          }}
          onAssign={handleAssign}
        />
      )}

      {/* Violation Modal */}
      {showViolationModal && (
        <ReportViolationModal
          onClose={() => setShowViolationModal(false)}
          onReported={() => {
            setShowViolationModal(false);
            loadData();
          }}
        />
      )}

      {/* Detail Modal */}
      {selectedSpace && !showAssignModal && (
        <SpaceDetailModal
          space={selectedSpace}
          onClose={() => setSelectedSpace(null)}
          onAssign={() => setShowAssignModal(true)}
          onUnassign={() => {
            handleUnassign(selectedSpace);
            setSelectedSpace(null);
          }}
          onDelete={() => {
            handleDelete(selectedSpace);
            setSelectedSpace(null);
          }}
        />
      )}
    </div>
  );
};

// Space Card Component
interface SpaceCardProps {
  space: ParkingSpace;
  onView: () => void;
  onAssign: () => void;
  onUnassign: () => void;
}

const SpaceCard: React.FC<SpaceCardProps> = ({ space, onView, onAssign, onUnassign }) => {
  const typeConfig = spaceTypeConfig[space.space_type];
  const TypeIcon = typeConfig.icon;

  return (
    <div
      onClick={onView}
      className={`bg-white rounded-xl shadow-sm p-4 cursor-pointer hover:shadow-md transition border-2 ${
        space.status === 'available' ? 'border-emerald-300' :
        space.status === 'assigned' ? 'border-blue-300' :
        space.status === 'maintenance' ? 'border-amber-300' :
        'border-transparent'
      }`}
    >
      <div className="flex items-center justify-between mb-3">
        <div className={`p-2 rounded-lg ${typeConfig.color}`}>
          <TypeIcon size={20} />
        </div>
        <div className="flex items-center gap-1">
          {space.is_covered && (
            <span className="text-xs text-gray-500 px-1">Covered</span>
          )}
          {space.has_ev_charger && (
            <Zap size={14} className="text-emerald-500" />
          )}
        </div>
      </div>

      <h4 className="font-bold text-lg text-gray-900">#{space.space_number}</h4>
      <p className="text-sm text-gray-500 mb-2">{space.location}</p>

      {space.current_assignment ? (
        <div className="p-2 bg-blue-50 rounded-lg mb-3">
          <p className="text-sm font-medium text-blue-700">{space.current_assignment.tenant_name}</p>
          <p className="text-xs text-blue-600">{space.current_assignment.vehicle.license_plate}</p>
        </div>
      ) : (
        <div className="p-2 bg-emerald-50 rounded-lg mb-3">
          <p className="text-sm font-medium text-emerald-700">Available</p>
        </div>
      )}

      <div className="flex items-center justify-between">
        <span className="font-semibold text-gray-900">
          ${space.monthly_rate}/mo
        </span>
        {space.status === 'available' ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onAssign();
            }}
            className="px-2 py-1 text-xs bg-violet-600 text-white rounded hover:bg-violet-700"
          >
            Assign
          </button>
        ) : space.status === 'assigned' ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onUnassign();
            }}
            className="px-2 py-1 text-xs bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
          >
            Unassign
          </button>
        ) : null}
      </div>
    </div>
  );
};

// Violations Table Component
interface ViolationsTableProps {
  violations: ParkingViolation[];
  onResolve: (id: string, notes: string) => Promise<void>;
}

const ViolationsTable: React.FC<ViolationsTableProps> = ({ violations, onResolve }) => {
  const [resolvingId, setResolvingId] = useState<string | null>(null);
  const [resolveNotes, setResolveNotes] = useState('');

  const handleResolve = async (id: string) => {
    await onResolve(id, resolveNotes);
    setResolvingId(null);
    setResolveNotes('');
  };

  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
      <table className="w-full">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Violation</th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Property</th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Vehicle</th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Reported</th>
            <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Status</th>
            <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {violations.map(violation => {
            const typeConfig = violationTypeConfig[violation.violation_type];
            
            return (
              <tr key={violation.id} className="hover:bg-gray-50">
                <td className="px-4 py-4">
                  <Badge className={typeConfig.color}>{typeConfig.label}</Badge>
                  <p className="text-sm text-gray-600 mt-1">{violation.description}</p>
                </td>
                <td className="px-4 py-4">
                  <p className="text-gray-900">{violation.property_name}</p>
                  {violation.space_id && <p className="text-sm text-gray-500">Space #{violation.space_id}</p>}
                </td>
                <td className="px-4 py-4">
                  {violation.vehicle_info ? (
                    <div>
                      <p className="text-gray-900">
                        {violation.vehicle_info.make} {violation.vehicle_info.model}
                      </p>
                      <p className="text-sm text-gray-500">{violation.vehicle_info.license_plate}</p>
                    </div>
                  ) : (
                    <span className="text-gray-400">Unknown</span>
                  )}
                </td>
                <td className="px-4 py-4">
                  <p className="text-gray-600">
                    {format(parseISO(violation.reported_at), 'MMM d, yyyy')}
                  </p>
                  <p className="text-sm text-gray-500">by {violation.reported_by}</p>
                </td>
                <td className="px-4 py-4 text-center">
                  <Badge className={
                    violation.status === 'resolved' ? 'bg-emerald-100 text-emerald-700' :
                    violation.status === 'towed' ? 'bg-red-100 text-red-700' :
                    violation.status === 'warning_issued' ? 'bg-amber-100 text-amber-700' :
                    'bg-blue-100 text-blue-700'
                  }>
                    {violation.status.replace('_', ' ')}
                  </Badge>
                </td>
                <td className="px-4 py-4">
                  <div className="flex items-center justify-end gap-1">
                    {violation.status !== 'resolved' && (
                      <>
                        {resolvingId === violation.id ? (
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={resolveNotes}
                              onChange={(e) => setResolveNotes(e.target.value)}
                              placeholder="Resolution notes"
                              className="px-2 py-1 text-sm border rounded"
                            />
                            <button
                              onClick={() => handleResolve(violation.id)}
                              className="px-2 py-1 text-sm bg-emerald-600 text-white rounded"
                            >
                              Save
                            </button>
                            <button
                              onClick={() => setResolvingId(null)}
                              className="px-2 py-1 text-sm bg-gray-200 rounded"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setResolvingId(violation.id)}
                            className="px-3 py-1.5 text-sm bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
                          >
                            Resolve
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {violations.length === 0 && (
        <div className="text-center py-12">
          <CheckCircle className="mx-auto text-emerald-300 mb-4" size={48} />
          <h3 className="font-semibold text-gray-900">No Violations</h3>
          <p className="text-gray-500 mt-1">All clear!</p>
        </div>
      )}
    </div>
  );
};

// Create Space Modal
interface CreateSpaceModalProps {
  onClose: () => void;
  onCreated: () => void;
}

const CreateSpaceModal: React.FC<CreateSpaceModalProps> = ({ onClose, onCreated }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    property_id: '',
    space_number: '',
    space_type: 'standard' as const,
    location: '',
    level: '',
    is_covered: false,
    has_ev_charger: false,
    monthly_rate: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      await parkingApi.createSpace({
        ...formData,
        monthly_rate: parseFloat(formData.monthly_rate)
      });
      showToast('Parking space created', 'success');
      onCreated();
    } catch (error) {
      showToast('Failed to create parking space', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Add Parking Space" size="md">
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
            <label className="block text-sm font-medium text-gray-700 mb-1">Space Number *</label>
            <input
              type="text"
              value={formData.space_number}
              onChange={(e) => setFormData(prev => ({ ...prev, space_number: e.target.value }))}
              required
              placeholder="e.g., A-101"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Space Type *</label>
            <select
              value={formData.space_type}
              onChange={(e) => setFormData(prev => ({ ...prev, space_type: e.target.value as any }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              {Object.entries(spaceTypeConfig).map(([key, config]) => (
                <option key={key} value={key}>{config.label}</option>
              ))}
            </select>
          </div>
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
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Location *</label>
            <input
              type="text"
              value={formData.location}
              onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
              required
              placeholder="e.g., Underground Garage"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Level</label>
            <input
              type="text"
              value={formData.level}
              onChange={(e) => setFormData(prev => ({ ...prev, level: e.target.value }))}
              placeholder="e.g., B1"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
        </div>

        <div className="flex items-center gap-6">
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={formData.is_covered}
              onChange={(e) => setFormData(prev => ({ ...prev, is_covered: e.target.checked }))}
              className="w-5 h-5 rounded text-violet-600 focus:ring-violet-500"
            />
            <span className="text-gray-700">Covered Parking</span>
          </label>
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={formData.has_ev_charger}
              onChange={(e) => setFormData(prev => ({ ...prev, has_ev_charger: e.target.checked }))}
              className="w-5 h-5 rounded text-violet-600 focus:ring-violet-500"
            />
            <span className="text-gray-700">EV Charger</span>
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
            disabled={loading}
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50 flex items-center gap-2"
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            Add Space
          </button>
        </div>
      </form>
    </Modal>
  );
};

// Assign Space Modal
interface AssignSpaceModalProps {
  space: ParkingSpace;
  onClose: () => void;
  onAssign: (assignment: Partial<ParkingAssignment>) => void;
}

const AssignSpaceModal: React.FC<AssignSpaceModalProps> = ({ space, onClose, onAssign }) => {
  const [formData, setFormData] = useState({
    tenant_id: '',
    vehicle_make: '',
    vehicle_model: '',
    vehicle_year: '',
    vehicle_color: '',
    license_plate: '',
    license_state: '',
    start_date: format(new Date(), 'yyyy-MM-dd'),
    is_included_in_rent: false
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAssign({
      tenant_id: formData.tenant_id,
      vehicle: {
        make: formData.vehicle_make,
        model: formData.vehicle_model,
        year: parseInt(formData.vehicle_year),
        color: formData.vehicle_color,
        license_plate: formData.license_plate,
        state: formData.license_state
      },
      start_date: formData.start_date,
      monthly_rate: space.monthly_rate,
      is_included_in_rent: formData.is_included_in_rent
    });
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Assign Parking Space" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-4 bg-gray-50 rounded-lg">
          <p className="text-sm text-gray-500">Assigning Space</p>
          <p className="font-semibold text-gray-900">#{space.space_number} - {space.location}</p>
          <p className="text-sm text-gray-500">${space.monthly_rate}/month</p>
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
          </select>
        </div>

        <div className="border-t pt-4">
          <h4 className="font-medium text-gray-900 mb-3">Vehicle Information</h4>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Make *</label>
              <input
                type="text"
                value={formData.vehicle_make}
                onChange={(e) => setFormData(prev => ({ ...prev, vehicle_make: e.target.value }))}
                required
                placeholder="e.g., Toyota"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Model *</label>
              <input
                type="text"
                value={formData.vehicle_model}
                onChange={(e) => setFormData(prev => ({ ...prev, vehicle_model: e.target.value }))}
                required
                placeholder="e.g., Camry"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Year *</label>
              <input
                type="number"
                value={formData.vehicle_year}
                onChange={(e) => setFormData(prev => ({ ...prev, vehicle_year: e.target.value }))}
                required
                placeholder="e.g., 2021"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Color *</label>
              <input
                type="text"
                value={formData.vehicle_color}
                onChange={(e) => setFormData(prev => ({ ...prev, vehicle_color: e.target.value }))}
                required
                placeholder="e.g., Silver"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">License Plate *</label>
              <input
                type="text"
                value={formData.license_plate}
                onChange={(e) => setFormData(prev => ({ ...prev, license_plate: e.target.value.toUpperCase() }))}
                required
                placeholder="e.g., ABC1234"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">State *</label>
              <input
                type="text"
                value={formData.license_state}
                onChange={(e) => setFormData(prev => ({ ...prev, license_state: e.target.value.toUpperCase() }))}
                required
                maxLength={2}
                placeholder="e.g., CA"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
            </div>
          </div>
        </div>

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

        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={formData.is_included_in_rent}
            onChange={(e) => setFormData(prev => ({ ...prev, is_included_in_rent: e.target.checked }))}
            className="w-5 h-5 rounded text-violet-600 focus:ring-violet-500"
          />
          <span className="text-gray-700">Parking included in rent (no additional charge)</span>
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
            Assign Space
          </button>
        </div>
      </form>
    </Modal>
  );
};

// Report Violation Modal
interface ReportViolationModalProps {
  onClose: () => void;
  onReported: () => void;
}

const ReportViolationModal: React.FC<ReportViolationModalProps> = ({ onClose, onReported }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    property_id: '',
    space_id: '',
    violation_type: 'unauthorized' as const,
    description: '',
    vehicle_make: '',
    vehicle_model: '',
    license_plate: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      await parkingApi.reportViolation({
        property_id: formData.property_id,
        space_id: formData.space_id || undefined,
        violation_type: formData.violation_type,
        description: formData.description,
        vehicle_info: formData.vehicle_make ? {
          make: formData.vehicle_make,
          model: formData.vehicle_model,
          license_plate: formData.license_plate
        } : undefined
      });
      showToast('Violation reported', 'success');
      onReported();
    } catch (error) {
      showToast('Failed to report violation', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Report Parking Violation" size="md">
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
            <label className="block text-sm font-medium text-gray-700 mb-1">Space (if known)</label>
            <input
              type="text"
              value={formData.space_id}
              onChange={(e) => setFormData(prev => ({ ...prev, space_id: e.target.value }))}
              placeholder="e.g., A-101"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Violation Type *</label>
          <select
            value={formData.violation_type}
            onChange={(e) => setFormData(prev => ({ ...prev, violation_type: e.target.value as any }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            {Object.entries(violationTypeConfig).map(([key, config]) => (
              <option key={key} value={key}>{config.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            required
            rows={3}
            placeholder="Describe the violation..."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div className="border-t pt-4">
          <h4 className="font-medium text-gray-900 mb-3">Vehicle Information (if known)</h4>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Make</label>
              <input
                type="text"
                value={formData.vehicle_make}
                onChange={(e) => setFormData(prev => ({ ...prev, vehicle_make: e.target.value }))}
                placeholder="e.g., Honda"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Model</label>
              <input
                type="text"
                value={formData.vehicle_model}
                onChange={(e) => setFormData(prev => ({ ...prev, vehicle_model: e.target.value }))}
                placeholder="e.g., Civic"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">License Plate</label>
              <input
                type="text"
                value={formData.license_plate}
                onChange={(e) => setFormData(prev => ({ ...prev, license_plate: e.target.value.toUpperCase() }))}
                placeholder="e.g., ABC1234"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
            </div>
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
            className="px-4 py-2 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 disabled:opacity-50 flex items-center gap-2"
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            Report Violation
          </button>
        </div>
      </form>
    </Modal>
  );
};

// Space Detail Modal
interface SpaceDetailModalProps {
  space: ParkingSpace;
  onClose: () => void;
  onAssign: () => void;
  onUnassign: () => void;
  onDelete: () => void;
}

const SpaceDetailModal: React.FC<SpaceDetailModalProps> = ({
  space,
  onClose,
  onAssign,
  onUnassign,
  onDelete
}) => {
  const typeConfig = spaceTypeConfig[space.space_type];
  const TypeIcon = typeConfig.icon;
  const status = statusConfig[space.status];

  return (
    <Modal isOpen={true} onClose={onClose} title="Parking Space Details" size="md">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center gap-4">
            <div className={`p-4 rounded-xl ${typeConfig.color}`}>
              <TypeIcon size={32} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">#{space.space_number}</h3>
              <p className="text-gray-500">{space.location}</p>
            </div>
          </div>
          <Badge className={status.color}>{status.label}</Badge>
        </div>

        {/* Details */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-3">
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-500">Property</span>
              <span className="font-medium text-gray-900">{space.property_name}</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-500">Type</span>
              <Badge className={typeConfig.color}>{typeConfig.label}</Badge>
            </div>
            {space.level && (
              <div className="flex justify-between py-2 border-b">
                <span className="text-gray-500">Level</span>
                <span className="font-medium text-gray-900">{space.level}</span>
              </div>
            )}
          </div>
          <div className="space-y-3">
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-500">Monthly Rate</span>
              <span className="font-bold text-emerald-600">${space.monthly_rate}/mo</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-500">Covered</span>
              <span className="font-medium text-gray-900">{space.is_covered ? 'Yes' : 'No'}</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-500">EV Charger</span>
              <span className="font-medium text-gray-900">{space.has_ev_charger ? 'Yes' : 'No'}</span>
            </div>
          </div>
        </div>

        {/* Current Assignment */}
        {space.current_assignment && (
          <div className="p-4 bg-blue-50 rounded-lg">
            <h4 className="font-medium text-blue-800 mb-3">Current Assignment</h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-blue-600">Tenant</p>
                <p className="font-medium text-blue-800">{space.current_assignment.tenant_name}</p>
                {space.current_assignment.unit_number && (
                  <p className="text-blue-600">Unit {space.current_assignment.unit_number}</p>
                )}
              </div>
              <div>
                <p className="text-blue-600">Vehicle</p>
                <p className="font-medium text-blue-800">
                  {space.current_assignment.vehicle.year} {space.current_assignment.vehicle.make} {space.current_assignment.vehicle.model}
                </p>
                <p className="text-blue-600">{space.current_assignment.vehicle.color}</p>
              </div>
              <div>
                <p className="text-blue-600">License Plate</p>
                <p className="font-bold text-blue-800">{space.current_assignment.vehicle.license_plate}</p>
              </div>
              <div>
                <p className="text-blue-600">Since</p>
                <p className="font-medium text-blue-800">
                  {format(parseISO(space.current_assignment.start_date), 'MMM d, yyyy')}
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
            Delete Space
          </button>
          <div className="flex gap-2">
            {space.status === 'available' && (
              <button
                onClick={onAssign}
                className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700"
              >
                Assign
              </button>
            )}
            {space.status === 'assigned' && (
              <button
                onClick={onUnassign}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
              >
                Unassign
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

export default ParkingManagement;
