// Key & Access Management Component
// src/features/access/KeyAccessManagement.tsx

import React, { useState, useEffect, useMemo } from 'react';
import {
  Key,
  Plus,
  Search,
  Filter,
  Eye,
  Edit,
  Trash2,
  Building,
  User,
  AlertTriangle,
  CheckCircle,
  Clock,
  Loader2,
  Download,
  QrCode,
  Smartphone,
  CreditCard,
  Lock,
  Unlock,
  RefreshCw,
  History,
  Copy,
  Send,
  Shield,
  Wifi,
  Hash,
  Calendar,
  DoorOpen,
  DoorClosed
} from 'lucide-react';
import { format, parseISO, differenceInDays } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface AccessDevice {
  id: string;
  property_id: string;
  property_name: string;
  device_type: 'key' | 'fob' | 'card' | 'code' | 'smart_lock' | 'gate_remote';
  device_id: string;
  serial_number?: string;
  access_areas: string[];
  status: 'available' | 'assigned' | 'lost' | 'damaged' | 'deactivated';
  current_assignment?: DeviceAssignment;
  cost?: number;
  notes?: string;
  created_at: string;
  updated_at: string;
}

interface DeviceAssignment {
  id: string;
  device_id: string;
  tenant_id: string;
  tenant_name: string;
  unit_number?: string;
  issued_date: string;
  returned_date?: string;
  issued_by: string;
  deposit_amount?: number;
  deposit_collected: boolean;
  acknowledgement_signed: boolean;
  notes?: string;
}

interface AccessCode {
  id: string;
  property_id: string;
  property_name: string;
  code_type: 'gate' | 'door' | 'mailbox' | 'amenity' | 'temporary' | 'master';
  code_value: string;
  access_area: string;
  valid_from?: string;
  valid_until?: string;
  is_active: boolean;
  assigned_to?: {
    tenant_id: string;
    tenant_name: string;
    unit_number?: string;
  };
  usage_count: number;
  last_used?: string;
  created_at: string;
}

interface AccessLog {
  id: string;
  device_id?: string;
  code_id?: string;
  property_id: string;
  property_name: string;
  access_point: string;
  accessed_by?: string;
  access_type: 'entry' | 'exit' | 'denied';
  timestamp: string;
  method: 'key' | 'fob' | 'card' | 'code' | 'smart_lock' | 'manual';
}

interface AccessSummary {
  total_devices: number;
  available_devices: number;
  assigned_devices: number;
  lost_devices: number;
  active_codes: number;
  expiring_codes: number;
  pending_returns: number;
  deposits_held: number;
}

const accessApi = {
  getDevices: async (propertyId?: string): Promise<AccessDevice[]> => {
    const response = await apiClient.get('/access/devices', { params: { property_id: propertyId } });
    return response.data;
  },
  getDevice: async (id: string): Promise<AccessDevice> => {
    const response = await apiClient.get(`/access/devices/${id}`);
    return response.data;
  },
  createDevice: async (data: Partial<AccessDevice>): Promise<AccessDevice> => {
    const response = await apiClient.post('/access/devices', data);
    return response.data;
  },
  updateDevice: async (id: string, data: Partial<AccessDevice>): Promise<AccessDevice> => {
    const response = await apiClient.patch(`/access/devices/${id}`, data);
    return response.data;
  },
  deleteDevice: async (id: string): Promise<void> => {
    await apiClient.delete(`/access/devices/${id}`);
  },
  assignDevice: async (deviceId: string, assignment: Partial<DeviceAssignment>): Promise<DeviceAssignment> => {
    const response = await apiClient.post(`/access/devices/${deviceId}/assign`, assignment);
    return response.data;
  },
  returnDevice: async (deviceId: string, notes?: string): Promise<void> => {
    await apiClient.post(`/access/devices/${deviceId}/return`, { notes });
  },
  reportLost: async (deviceId: string): Promise<void> => {
    await apiClient.post(`/access/devices/${deviceId}/report-lost`);
  },
  getCodes: async (propertyId?: string): Promise<AccessCode[]> => {
    const response = await apiClient.get('/access/codes', { params: { property_id: propertyId } });
    return response.data;
  },
  createCode: async (data: Partial<AccessCode>): Promise<AccessCode> => {
    const response = await apiClient.post('/access/codes', data);
    return response.data;
  },
  deactivateCode: async (id: string): Promise<void> => {
    await apiClient.post(`/access/codes/${id}/deactivate`);
  },
  regenerateCode: async (id: string): Promise<AccessCode> => {
    const response = await apiClient.post(`/access/codes/${id}/regenerate`);
    return response.data;
  },
  getAccessLogs: async (limit?: number): Promise<AccessLog[]> => {
    const response = await apiClient.get('/access/logs', { params: { limit } });
    return response.data;
  },
  getSummary: async (): Promise<AccessSummary> => {
    const response = await apiClient.get('/access/summary');
    return response.data;
  }
};

const deviceTypeConfig = {
  key: { label: 'Physical Key', icon: Key, color: 'bg-amber-100 text-amber-700' },
  fob: { label: 'Key Fob', icon: Wifi, color: 'bg-blue-100 text-blue-700' },
  card: { label: 'Access Card', icon: CreditCard, color: 'bg-violet-100 text-violet-700' },
  code: { label: 'Access Code', icon: Hash, color: 'bg-emerald-100 text-emerald-700' },
  smart_lock: { label: 'Smart Lock', icon: Smartphone, color: 'bg-cyan-100 text-cyan-700' },
  gate_remote: { label: 'Gate Remote', icon: DoorOpen, color: 'bg-pink-100 text-pink-700' }
};

const statusConfig = {
  available: { label: 'Available', color: 'bg-emerald-100 text-emerald-700' },
  assigned: { label: 'Assigned', color: 'bg-blue-100 text-blue-700' },
  lost: { label: 'Lost', color: 'bg-red-100 text-red-700' },
  damaged: { label: 'Damaged', color: 'bg-amber-100 text-amber-700' },
  deactivated: { label: 'Deactivated', color: 'bg-gray-100 text-gray-500' }
};

const codeTypeConfig = {
  gate: { label: 'Gate Code', color: 'bg-blue-100 text-blue-700' },
  door: { label: 'Door Code', color: 'bg-violet-100 text-violet-700' },
  mailbox: { label: 'Mailbox', color: 'bg-amber-100 text-amber-700' },
  amenity: { label: 'Amenity', color: 'bg-emerald-100 text-emerald-700' },
  temporary: { label: 'Temporary', color: 'bg-pink-100 text-pink-700' },
  master: { label: 'Master', color: 'bg-red-100 text-red-700' }
};

export const KeyAccessManagement: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [devices, setDevices] = useState<AccessDevice[]>([]);
  const [codes, setCodes] = useState<AccessCode[]>([]);
  const [accessLogs, setAccessLogs] = useState<AccessLog[]>([]);
  const [summary, setSummary] = useState<AccessSummary | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDevice, setSelectedDevice] = useState<AccessDevice | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showCodeModal, setShowCodeModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'devices' | 'codes' | 'logs'>('devices');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [devicesData, codesData, logsData, summaryData] = await Promise.all([
        accessApi.getDevices(),
        accessApi.getCodes(),
        accessApi.getAccessLogs(50),
        accessApi.getSummary()
      ]);
      setDevices(devicesData);
      setCodes(codesData);
      setAccessLogs(logsData);
      setSummary(summaryData);
    } catch (error) {
      showToast('Failed to load access data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAssign = async (assignment: Partial<DeviceAssignment>) => {
    if (!selectedDevice) return;
    
    try {
      await accessApi.assignDevice(selectedDevice.id, assignment);
      showToast('Device assigned', 'success');
      setShowAssignModal(false);
      setSelectedDevice(null);
      loadData();
    } catch (error) {
      showToast('Failed to assign device', 'error');
    }
  };

  const handleReturn = async (device: AccessDevice) => {
    if (!confirm('Mark this device as returned?')) return;
    
    try {
      await accessApi.returnDevice(device.id);
      showToast('Device returned', 'success');
      loadData();
    } catch (error) {
      showToast('Failed to return device', 'error');
    }
  };

  const handleReportLost = async (device: AccessDevice) => {
    if (!confirm('Report this device as lost? This will deactivate its access.')) return;
    
    try {
      await accessApi.reportLost(device.id);
      showToast('Device reported as lost', 'success');
      loadData();
    } catch (error) {
      showToast('Failed to report device', 'error');
    }
  };

  const handleDeactivateCode = async (code: AccessCode) => {
    if (!confirm('Deactivate this access code?')) return;
    
    try {
      await accessApi.deactivateCode(code.id);
      showToast('Code deactivated', 'success');
      loadData();
    } catch (error) {
      showToast('Failed to deactivate code', 'error');
    }
  };

  const handleRegenerateCode = async (code: AccessCode) => {
    if (!confirm('Generate a new code? The old code will stop working.')) return;
    
    try {
      await accessApi.regenerateCode(code.id);
      showToast('New code generated', 'success');
      loadData();
    } catch (error) {
      showToast('Failed to regenerate code', 'error');
    }
  };

  const filteredDevices = useMemo(() => {
    return devices.filter(device => {
      if (statusFilter !== 'all' && device.status !== statusFilter) return false;
      if (typeFilter !== 'all' && device.device_type !== typeFilter) return false;
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return (
          device.device_id.toLowerCase().includes(query) ||
          device.property_name.toLowerCase().includes(query) ||
          device.current_assignment?.tenant_name.toLowerCase().includes(query) ||
          device.serial_number?.toLowerCase().includes(query)
        );
      }
      return true;
    });
  }, [devices, statusFilter, typeFilter, searchQuery]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  // Get expiring codes
  const expiringCodes = codes.filter(c => {
    if (!c.valid_until || !c.is_active) return false;
    const daysUntilExpiry = differenceInDays(parseISO(c.valid_until), new Date());
    return daysUntilExpiry <= 7 && daysUntilExpiry > 0;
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
          <h1 className="text-2xl font-bold text-gray-900">Key & Access Management</h1>
          <p className="text-gray-500 mt-1">Track keys, fobs, cards, and access codes</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowCodeModal(true)}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2"
          >
            <Hash size={18} />
            New Code
          </button>
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
          >
            <Plus size={18} />
            Add Device
          </button>
        </div>
      </div>

      {/* Alerts */}
      {summary && summary.lost_devices > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <AlertTriangle className="text-red-500" size={24} />
              <div>
                <p className="font-medium text-red-800">
                  {summary.lost_devices} Lost Device{summary.lost_devices > 1 ? 's' : ''}
                </p>
                <p className="text-sm text-red-600">Access may need to be revoked</p>
              </div>
            </div>
            <button
              onClick={() => setStatusFilter('lost')}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
            >
              View Lost
            </button>
          </div>
        </div>
      )}

      {expiringCodes.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Clock className="text-amber-500" size={24} />
              <div>
                <p className="font-medium text-amber-800">
                  {expiringCodes.length} Code{expiringCodes.length > 1 ? 's' : ''} Expiring Soon
                </p>
                <p className="text-sm text-amber-600">Will expire within 7 days</p>
              </div>
            </div>
            <button
              onClick={() => setActiveTab('codes')}
              className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700"
            >
              View Codes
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
                <p className="text-sm text-gray-500">Total Devices</p>
                <p className="text-2xl font-bold text-gray-900">{summary.total_devices}</p>
              </div>
              <div className="p-3 bg-gray-100 rounded-xl">
                <Key className="text-gray-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Available</p>
                <p className="text-2xl font-bold text-emerald-600">{summary.available_devices}</p>
              </div>
              <div className="p-3 bg-emerald-100 rounded-xl">
                <Unlock className="text-emerald-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Assigned</p>
                <p className="text-2xl font-bold text-blue-600">{summary.assigned_devices}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-xl">
                <User className="text-blue-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Lost</p>
                <p className="text-2xl font-bold text-red-600">{summary.lost_devices}</p>
              </div>
              <div className="p-3 bg-red-100 rounded-xl">
                <AlertTriangle className="text-red-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Active Codes</p>
                <p className="text-2xl font-bold text-violet-600">{summary.active_codes}</p>
              </div>
              <div className="p-3 bg-violet-100 rounded-xl">
                <Hash className="text-violet-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Deposits Held</p>
                <p className="text-2xl font-bold text-cyan-600">{formatCurrency(summary.deposits_held)}</p>
              </div>
              <div className="p-3 bg-cyan-100 rounded-xl">
                <Shield className="text-cyan-600" size={20} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-4 border-b">
        <button
          onClick={() => setActiveTab('devices')}
          className={`px-4 py-3 font-medium border-b-2 -mb-px ${
            activeTab === 'devices'
              ? 'border-violet-500 text-violet-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          Devices ({devices.length})
        </button>
        <button
          onClick={() => setActiveTab('codes')}
          className={`px-4 py-3 font-medium border-b-2 -mb-px flex items-center gap-2 ${
            activeTab === 'codes'
              ? 'border-violet-500 text-violet-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          Access Codes ({codes.length})
          {expiringCodes.length > 0 && (
            <span className="px-2 py-0.5 text-xs bg-amber-500 text-white rounded-full">
              {expiringCodes.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('logs')}
          className={`px-4 py-3 font-medium border-b-2 -mb-px ${
            activeTab === 'logs'
              ? 'border-violet-500 text-violet-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          Access Logs
        </button>
      </div>

      {/* Devices Tab */}
      {activeTab === 'devices' && (
        <>
          {/* Filters */}
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="text"
                  placeholder="Search devices, tenants..."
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
                {Object.entries(deviceTypeConfig).map(([key, config]) => (
                  <option key={key} value={key}>{config.label}</option>
                ))}
              </select>

              <div className="flex items-center gap-2">
                {['all', 'available', 'assigned', 'lost'].map(status => (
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

          {/* Devices Table */}
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Device</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Property</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Access Areas</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Assigned To</th>
                  <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Status</th>
                  <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredDevices.map(device => {
                  const typeConfig = deviceTypeConfig[device.device_type];
                  const TypeIcon = typeConfig.icon;
                  const status = statusConfig[device.status];

                  return (
                    <tr key={device.id} className="hover:bg-gray-50">
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg ${typeConfig.color}`}>
                            <TypeIcon size={20} />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{device.device_id}</p>
                            <p className="text-sm text-gray-500">{typeConfig.label}</p>
                            {device.serial_number && (
                              <p className="text-xs text-gray-400">SN: {device.serial_number}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <p className="text-gray-600">{device.property_name}</p>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex flex-wrap gap-1">
                          {device.access_areas.slice(0, 2).map(area => (
                            <Badge key={area} className="bg-gray-100 text-gray-600 text-xs">
                              {area}
                            </Badge>
                          ))}
                          {device.access_areas.length > 2 && (
                            <Badge className="bg-gray-100 text-gray-600 text-xs">
                              +{device.access_areas.length - 2}
                            </Badge>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        {device.current_assignment ? (
                          <div>
                            <p className="font-medium text-gray-900">{device.current_assignment.tenant_name}</p>
                            {device.current_assignment.unit_number && (
                              <p className="text-sm text-gray-500">Unit {device.current_assignment.unit_number}</p>
                            )}
                            <p className="text-xs text-gray-400">
                              Since {format(parseISO(device.current_assignment.issued_date), 'MMM d, yyyy')}
                            </p>
                          </div>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                      <td className="px-4 py-4 text-center">
                        <Badge className={status.color}>{status.label}</Badge>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center justify-end gap-1">
                          {device.status === 'available' && (
                            <button
                              onClick={() => {
                                setSelectedDevice(device);
                                setShowAssignModal(true);
                              }}
                              className="px-3 py-1.5 text-sm bg-violet-600 text-white rounded-lg hover:bg-violet-700"
                            >
                              Assign
                            </button>
                          )}
                          {device.status === 'assigned' && (
                            <>
                              <button
                                onClick={() => handleReturn(device)}
                                className="px-3 py-1.5 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
                              >
                                Return
                              </button>
                              <button
                                onClick={() => handleReportLost(device)}
                                className="px-3 py-1.5 text-sm bg-red-100 text-red-700 rounded-lg hover:bg-red-200"
                              >
                                Lost
                              </button>
                            </>
                          )}
                          <button
                            onClick={() => setSelectedDevice(device)}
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

            {filteredDevices.length === 0 && (
              <div className="text-center py-12">
                <Key className="mx-auto text-gray-300 mb-4" size={48} />
                <h3 className="font-semibold text-gray-900">No Devices Found</h3>
                <p className="text-gray-500 mt-1">Add your first access device</p>
              </div>
            )}
          </div>
        </>
      )}

      {/* Codes Tab */}
      {activeTab === 'codes' && (
        <AccessCodesTable
          codes={codes}
          onDeactivate={handleDeactivateCode}
          onRegenerate={handleRegenerateCode}
        />
      )}

      {/* Logs Tab */}
      {activeTab === 'logs' && (
        <AccessLogsTable logs={accessLogs} />
      )}

      {/* Create Device Modal */}
      {showCreateModal && (
        <CreateDeviceModal
          onClose={() => setShowCreateModal(false)}
          onCreated={() => {
            setShowCreateModal(false);
            loadData();
          }}
        />
      )}

      {/* Assign Device Modal */}
      {showAssignModal && selectedDevice && (
        <AssignDeviceModal
          device={selectedDevice}
          onClose={() => {
            setShowAssignModal(false);
            setSelectedDevice(null);
          }}
          onAssign={handleAssign}
        />
      )}

      {/* Create Code Modal */}
      {showCodeModal && (
        <CreateCodeModal
          onClose={() => setShowCodeModal(false)}
          onCreated={() => {
            setShowCodeModal(false);
            loadData();
          }}
        />
      )}

      {/* Device Detail Modal */}
      {selectedDevice && !showAssignModal && (
        <DeviceDetailModal
          device={selectedDevice}
          onClose={() => setSelectedDevice(null)}
          onAssign={() => setShowAssignModal(true)}
          onReturn={() => {
            handleReturn(selectedDevice);
            setSelectedDevice(null);
          }}
          onReportLost={() => {
            handleReportLost(selectedDevice);
            setSelectedDevice(null);
          }}
        />
      )}
    </div>
  );
};

// Access Codes Table Component
interface AccessCodesTableProps {
  codes: AccessCode[];
  onDeactivate: (code: AccessCode) => void;
  onRegenerate: (code: AccessCode) => void;
}

const AccessCodesTable: React.FC<AccessCodesTableProps> = ({ codes, onDeactivate, onRegenerate }) => {
  const { showToast } = useToast();
  const [showCode, setShowCode] = useState<string | null>(null);

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    showToast('Code copied to clipboard', 'success');
  };

  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
      <table className="w-full">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Code</th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Property</th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Access Area</th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Assigned To</th>
            <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Valid Until</th>
            <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Usage</th>
            <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Status</th>
            <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {codes.map(code => {
            const typeConfig = codeTypeConfig[code.code_type];
            const isExpiring = code.valid_until && 
              differenceInDays(parseISO(code.valid_until), new Date()) <= 7 &&
              differenceInDays(parseISO(code.valid_until), new Date()) > 0;

            return (
              <tr key={code.id} className="hover:bg-gray-50">
                <td className="px-4 py-4">
                  <div className="flex items-center gap-3">
                    <Badge className={typeConfig.color}>{typeConfig.label}</Badge>
                    <div className="flex items-center gap-2">
                      {showCode === code.id ? (
                        <span className="font-mono font-bold text-gray-900">{code.code_value}</span>
                      ) : (
                        <span className="font-mono text-gray-400">••••••</span>
                      )}
                      <button
                        onClick={() => setShowCode(showCode === code.id ? null : code.id)}
                        className="p-1 text-gray-400 hover:text-gray-600"
                      >
                        <Eye size={14} />
                      </button>
                      <button
                        onClick={() => copyCode(code.code_value)}
                        className="p-1 text-gray-400 hover:text-gray-600"
                      >
                        <Copy size={14} />
                      </button>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-4">
                  <p className="text-gray-600">{code.property_name}</p>
                </td>
                <td className="px-4 py-4">
                  <p className="text-gray-600">{code.access_area}</p>
                </td>
                <td className="px-4 py-4">
                  {code.assigned_to ? (
                    <div>
                      <p className="text-gray-900">{code.assigned_to.tenant_name}</p>
                      {code.assigned_to.unit_number && (
                        <p className="text-sm text-gray-500">Unit {code.assigned_to.unit_number}</p>
                      )}
                    </div>
                  ) : (
                    <span className="text-gray-400">Shared</span>
                  )}
                </td>
                <td className="px-4 py-4 text-center">
                  {code.valid_until ? (
                    <span className={isExpiring ? 'text-amber-600 font-medium' : 'text-gray-600'}>
                      {format(parseISO(code.valid_until), 'MMM d, yyyy')}
                    </span>
                  ) : (
                    <span className="text-gray-400">No expiry</span>
                  )}
                </td>
                <td className="px-4 py-4 text-center">
                  <p className="text-gray-600">{code.usage_count}</p>
                  {code.last_used && (
                    <p className="text-xs text-gray-400">
                      Last: {format(parseISO(code.last_used), 'MMM d')}
                    </p>
                  )}
                </td>
                <td className="px-4 py-4 text-center">
                  <Badge className={code.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'}>
                    {code.is_active ? 'Active' : 'Inactive'}
                  </Badge>
                </td>
                <td className="px-4 py-4">
                  <div className="flex items-center justify-end gap-1">
                    {code.is_active && (
                      <>
                        <button
                          onClick={() => onRegenerate(code)}
                          className="p-2 text-gray-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg"
                          title="Generate new code"
                        >
                          <RefreshCw size={16} />
                        </button>
                        <button
                          onClick={() => onDeactivate(code)}
                          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                          title="Deactivate"
                        >
                          <Lock size={16} />
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {codes.length === 0 && (
        <div className="text-center py-12">
          <Hash className="mx-auto text-gray-300 mb-4" size={48} />
          <h3 className="font-semibold text-gray-900">No Access Codes</h3>
          <p className="text-gray-500 mt-1">Create your first access code</p>
        </div>
      )}
    </div>
  );
};

// Access Logs Table Component
interface AccessLogsTableProps {
  logs: AccessLog[];
}

const AccessLogsTable: React.FC<AccessLogsTableProps> = ({ logs }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
      <table className="w-full">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Time</th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Property</th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Access Point</th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">User</th>
            <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Method</th>
            <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Type</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {logs.map(log => (
            <tr key={log.id} className="hover:bg-gray-50">
              <td className="px-4 py-4">
                <p className="text-gray-900">{format(parseISO(log.timestamp), 'MMM d, yyyy')}</p>
                <p className="text-sm text-gray-500">{format(parseISO(log.timestamp), 'h:mm:ss a')}</p>
              </td>
              <td className="px-4 py-4">
                <p className="text-gray-600">{log.property_name}</p>
              </td>
              <td className="px-4 py-4">
                <p className="text-gray-600">{log.access_point}</p>
              </td>
              <td className="px-4 py-4">
                <p className="text-gray-600">{log.accessed_by || 'Unknown'}</p>
              </td>
              <td className="px-4 py-4 text-center">
                <Badge className={deviceTypeConfig[log.method]?.color || 'bg-gray-100 text-gray-600'}>
                  {log.method}
                </Badge>
              </td>
              <td className="px-4 py-4 text-center">
                <Badge className={
                  log.access_type === 'entry' ? 'bg-emerald-100 text-emerald-700' :
                  log.access_type === 'exit' ? 'bg-blue-100 text-blue-700' :
                  'bg-red-100 text-red-700'
                }>
                  {log.access_type === 'entry' ? <DoorOpen size={12} className="mr-1" /> :
                   log.access_type === 'exit' ? <DoorClosed size={12} className="mr-1" /> :
                   <Lock size={12} className="mr-1" />}
                  {log.access_type}
                </Badge>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {logs.length === 0 && (
        <div className="text-center py-12">
          <History className="mx-auto text-gray-300 mb-4" size={48} />
          <h3 className="font-semibold text-gray-900">No Access Logs</h3>
          <p className="text-gray-500 mt-1">Access activity will appear here</p>
        </div>
      )}
    </div>
  );
};

// Create Device Modal
interface CreateDeviceModalProps {
  onClose: () => void;
  onCreated: () => void;
}

const CreateDeviceModal: React.FC<CreateDeviceModalProps> = ({ onClose, onCreated }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    property_id: '',
    device_type: 'key' as const,
    device_id: '',
    serial_number: '',
    access_areas: [] as string[],
    cost: ''
  });
  const [newArea, setNewArea] = useState('');

  const handleAddArea = () => {
    if (newArea && !formData.access_areas.includes(newArea)) {
      setFormData(prev => ({
        ...prev,
        access_areas: [...prev.access_areas, newArea]
      }));
      setNewArea('');
    }
  };

  const handleRemoveArea = (area: string) => {
    setFormData(prev => ({
      ...prev,
      access_areas: prev.access_areas.filter(a => a !== area)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      await accessApi.createDevice({
        ...formData,
        cost: formData.cost ? parseFloat(formData.cost) : undefined
      });
      showToast('Device added', 'success');
      onCreated();
    } catch (error) {
      showToast('Failed to add device', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Add Access Device" size="md">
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
            <label className="block text-sm font-medium text-gray-700 mb-1">Device Type *</label>
            <select
              value={formData.device_type}
              onChange={(e) => setFormData(prev => ({ ...prev, device_type: e.target.value as any }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              {Object.entries(deviceTypeConfig).filter(([k]) => k !== 'code').map(([key, config]) => (
                <option key={key} value={key}>{config.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Device ID *</label>
            <input
              type="text"
              value={formData.device_id}
              onChange={(e) => setFormData(prev => ({ ...prev, device_id: e.target.value }))}
              required
              placeholder="e.g., KEY-001"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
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
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Access Areas *</label>
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              value={newArea}
              onChange={(e) => setNewArea(e.target.value)}
              placeholder="e.g., Main Entrance"
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddArea();
                }
              }}
            />
            <button
              type="button"
              onClick={handleAddArea}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
            >
              Add
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {formData.access_areas.map(area => (
              <Badge
                key={area}
                className="bg-violet-100 text-violet-700 cursor-pointer"
                onClick={() => handleRemoveArea(area)}
              >
                {area} ×
              </Badge>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Replacement Cost</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">$</span>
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
            disabled={loading || formData.access_areas.length === 0}
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50 flex items-center gap-2"
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            Add Device
          </button>
        </div>
      </form>
    </Modal>
  );
};

// Assign Device Modal
interface AssignDeviceModalProps {
  device: AccessDevice;
  onClose: () => void;
  onAssign: (assignment: Partial<DeviceAssignment>) => void;
}

const AssignDeviceModal: React.FC<AssignDeviceModalProps> = ({ device, onClose, onAssign }) => {
  const typeConfig = deviceTypeConfig[device.device_type];
  const [formData, setFormData] = useState({
    tenant_id: '',
    issued_date: format(new Date(), 'yyyy-MM-dd'),
    deposit_amount: device.cost?.toString() || '',
    deposit_collected: false,
    acknowledgement_signed: false,
    notes: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAssign({
      tenant_id: formData.tenant_id,
      issued_date: formData.issued_date,
      deposit_amount: formData.deposit_amount ? parseFloat(formData.deposit_amount) : undefined,
      deposit_collected: formData.deposit_collected,
      acknowledgement_signed: formData.acknowledgement_signed,
      notes: formData.notes || undefined
    });
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Assign Device" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${typeConfig.color}`}>
              {React.createElement(typeConfig.icon, { size: 20 })}
            </div>
            <div>
              <p className="font-medium text-gray-900">{device.device_id}</p>
              <p className="text-sm text-gray-500">{typeConfig.label}</p>
            </div>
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
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Issue Date *</label>
          <input
            type="date"
            value={formData.issued_date}
            onChange={(e) => setFormData(prev => ({ ...prev, issued_date: e.target.value }))}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Key Deposit</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">$</span>
            <input
              type="number"
              value={formData.deposit_amount}
              onChange={(e) => setFormData(prev => ({ ...prev, deposit_amount: e.target.value }))}
              placeholder="0.00"
              step="0.01"
              className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
        </div>

        <div className="space-y-3">
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={formData.deposit_collected}
              onChange={(e) => setFormData(prev => ({ ...prev, deposit_collected: e.target.checked }))}
              className="w-5 h-5 rounded text-violet-600 focus:ring-violet-500"
            />
            <span className="text-gray-700">Deposit collected</span>
          </label>
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={formData.acknowledgement_signed}
              onChange={(e) => setFormData(prev => ({ ...prev, acknowledgement_signed: e.target.checked }))}
              className="w-5 h-5 rounded text-violet-600 focus:ring-violet-500"
            />
            <span className="text-gray-700">Key acknowledgement form signed</span>
          </label>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
          <textarea
            value={formData.notes}
            onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
            rows={2}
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
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700"
          >
            Assign Device
          </button>
        </div>
      </form>
    </Modal>
  );
};

// Create Code Modal
interface CreateCodeModalProps {
  onClose: () => void;
  onCreated: () => void;
}

const CreateCodeModal: React.FC<CreateCodeModalProps> = ({ onClose, onCreated }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    property_id: '',
    code_type: 'gate' as const,
    code_value: '',
    access_area: '',
    valid_until: '',
    tenant_id: ''
  });

  const generateCode = () => {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setFormData(prev => ({ ...prev, code_value: code }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      await accessApi.createCode({
        ...formData,
        valid_until: formData.valid_until || undefined,
        assigned_to: formData.tenant_id ? {
          tenant_id: formData.tenant_id,
          tenant_name: 'Selected Tenant'
        } : undefined
      });
      showToast('Access code created', 'success');
      onCreated();
    } catch (error) {
      showToast('Failed to create code', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Create Access Code" size="md">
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
            <label className="block text-sm font-medium text-gray-700 mb-1">Code Type *</label>
            <select
              value={formData.code_type}
              onChange={(e) => setFormData(prev => ({ ...prev, code_type: e.target.value as any }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              {Object.entries(codeTypeConfig).map(([key, config]) => (
                <option key={key} value={key}>{config.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Access Code *</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={formData.code_value}
              onChange={(e) => setFormData(prev => ({ ...prev, code_value: e.target.value }))}
              required
              placeholder="Enter code"
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500 font-mono"
            />
            <button
              type="button"
              onClick={generateCode}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 flex items-center gap-2"
            >
              <RefreshCw size={16} />
              Generate
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Access Area *</label>
          <input
            type="text"
            value={formData.access_area}
            onChange={(e) => setFormData(prev => ({ ...prev, access_area: e.target.value }))}
            required
            placeholder="e.g., Main Gate, Pool Area"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Expires On</label>
          <input
            type="date"
            value={formData.valid_until}
            onChange={(e) => setFormData(prev => ({ ...prev, valid_until: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
          <p className="text-xs text-gray-500 mt-1">Leave empty for no expiration</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Assign To (Optional)</label>
          <select
            value={formData.tenant_id}
            onChange={(e) => setFormData(prev => ({ ...prev, tenant_id: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            <option value="">Shared code (all tenants)</option>
            <option value="1">John Smith - Unit 101</option>
            <option value="2">Sarah Johnson - Unit 202</option>
          </select>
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
            Create Code
          </button>
        </div>
      </form>
    </Modal>
  );
};

// Device Detail Modal
interface DeviceDetailModalProps {
  device: AccessDevice;
  onClose: () => void;
  onAssign: () => void;
  onReturn: () => void;
  onReportLost: () => void;
}

const DeviceDetailModal: React.FC<DeviceDetailModalProps> = ({
  device,
  onClose,
  onAssign,
  onReturn,
  onReportLost
}) => {
  const typeConfig = deviceTypeConfig[device.device_type];
  const TypeIcon = typeConfig.icon;
  const status = statusConfig[device.status];

  return (
    <Modal isOpen={true} onClose={onClose} title="Device Details" size="md">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center gap-4">
            <div className={`p-4 rounded-xl ${typeConfig.color}`}>
              <TypeIcon size={32} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">{device.device_id}</h3>
              <p className="text-gray-500">{typeConfig.label}</p>
            </div>
          </div>
          <Badge className={status.color}>{status.label}</Badge>
        </div>

        {/* Details */}
        <div className="space-y-3">
          <div className="flex justify-between py-2 border-b">
            <span className="text-gray-500">Property</span>
            <span className="font-medium text-gray-900">{device.property_name}</span>
          </div>
          {device.serial_number && (
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-500">Serial Number</span>
              <span className="font-mono text-gray-900">{device.serial_number}</span>
            </div>
          )}
          {device.cost && (
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-500">Replacement Cost</span>
              <span className="font-medium text-gray-900">${device.cost}</span>
            </div>
          )}
        </div>

        {/* Access Areas */}
        <div>
          <h4 className="font-medium text-gray-900 mb-2">Access Areas</h4>
          <div className="flex flex-wrap gap-2">
            {device.access_areas.map(area => (
              <Badge key={area} className="bg-violet-100 text-violet-700">{area}</Badge>
            ))}
          </div>
        </div>

        {/* Current Assignment */}
        {device.current_assignment && (
          <div className="p-4 bg-blue-50 rounded-lg">
            <h4 className="font-medium text-blue-800 mb-3">Current Assignment</h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-blue-600">Tenant</p>
                <p className="font-medium text-blue-800">{device.current_assignment.tenant_name}</p>
                {device.current_assignment.unit_number && (
                  <p className="text-blue-600">Unit {device.current_assignment.unit_number}</p>
                )}
              </div>
              <div>
                <p className="text-blue-600">Issued Date</p>
                <p className="font-medium text-blue-800">
                  {format(parseISO(device.current_assignment.issued_date), 'MMM d, yyyy')}
                </p>
              </div>
              {device.current_assignment.deposit_amount && (
                <div>
                  <p className="text-blue-600">Deposit</p>
                  <p className="font-medium text-blue-800">
                    ${device.current_assignment.deposit_amount}
                    {device.current_assignment.deposit_collected && (
                      <CheckCircle size={14} className="inline ml-1 text-emerald-500" />
                    )}
                  </p>
                </div>
              )}
              <div>
                <p className="text-blue-600">Acknowledgement</p>
                <p className="font-medium text-blue-800">
                  {device.current_assignment.acknowledgement_signed ? (
                    <span className="text-emerald-600">Signed</span>
                  ) : (
                    <span className="text-amber-600">Not signed</span>
                  )}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-between pt-4 border-t">
          {device.status === 'assigned' && (
            <button
              onClick={onReportLost}
              className="px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg"
            >
              Report Lost
            </button>
          )}
          <div className="flex gap-2 ml-auto">
            {device.status === 'available' && (
              <button
                onClick={onAssign}
                className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700"
              >
                Assign
              </button>
            )}
            {device.status === 'assigned' && (
              <button
                onClick={onReturn}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
              >
                Mark Returned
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

export default KeyAccessManagement;
