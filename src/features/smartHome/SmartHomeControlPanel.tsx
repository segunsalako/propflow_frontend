// Smart Home Control Panel
// frontend/src/features/smartHome/SmartHomeControlPanel.tsx

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Lock,
  Unlock,
  Thermometer,
  Droplets,
  Flame,
  AlertTriangle,
  Battery,
  Wifi,
  WifiOff,
  Clock,
  Plus,
  Trash2,
  RefreshCw,
  Settings,
  Home,
  Building,
  Key,
  Activity,
} from 'lucide-react';
import { smartHomeAPI } from '../../services/api';

interface SmartHomeControlPanelProps {
  propertyId: string;
  unitId?: string;
}

export default function SmartHomeControlPanel({ propertyId, unitId }: SmartHomeControlPanelProps) {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'locks' | 'thermostats' | 'sensors'>('locks');
  const [showAccessCodeModal, setShowAccessCodeModal] = useState(false);
  const [selectedLock, setSelectedLock] = useState<any>(null);

  // Fetch devices
  const { data: locks, isLoading: loadingLocks } = useQuery({
    queryKey: ['smartLocks', propertyId, unitId],
    queryFn: () => smartHomeAPI.getLocks(propertyId, unitId),
  });

  const { data: thermostats, isLoading: loadingThermostats } = useQuery({
    queryKey: ['smartThermostats', propertyId, unitId],
    queryFn: () => smartHomeAPI.getThermostats(propertyId, unitId),
  });

  const { data: sensors, isLoading: loadingSensors } = useQuery({
    queryKey: ['smartSensors', propertyId, unitId],
    queryFn: () => smartHomeAPI.getSensors(propertyId, unitId),
  });

  // Lock/Unlock mutation
  const lockMutation = useMutation({
    mutationFn: ({ lockId, action }: { lockId: string; action: 'lock' | 'unlock' }) =>
      action === 'lock' ? smartHomeAPI.lockDevice(lockId) : smartHomeAPI.unlockDevice(lockId),
    onSuccess: () => {
      queryClient.invalidateQueries(['smartLocks']);
    },
  });

  // Temperature mutation
  const temperatureMutation = useMutation({
    mutationFn: ({ thermostatId, temperature }: { thermostatId: string; temperature: number }) =>
      smartHomeAPI.setTemperature(thermostatId, temperature),
    onSuccess: () => {
      queryClient.invalidateQueries(['smartThermostats']);
    },
  });

  const tabs = [
    { id: 'locks', label: 'Smart Locks', icon: Lock, count: locks?.length || 0 },
    { id: 'thermostats', label: 'Thermostats', icon: Thermometer, count: thermostats?.length || 0 },
    { id: 'sensors', label: 'Sensors', icon: Activity, count: sensors?.length || 0 },
  ];

  return (
    <div className="bg-white rounded-xl shadow-sm">
      {/* Header */}
      <div className="p-6 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
              <Home className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Smart Home Control</h2>
              <p className="text-sm text-gray-500">Manage connected devices</p>
            </div>
          </div>
          <button
            onClick={() => queryClient.invalidateQueries(['smartLocks', 'smartThermostats', 'smartSensors'])}
            className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
          >
            <RefreshCw className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mt-6">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === tab.id
                  ? 'bg-indigo-100 text-indigo-700'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span>{tab.label}</span>
              <span className={`px-2 py-0.5 text-xs rounded-full ${
                activeTab === tab.id ? 'bg-indigo-200' : 'bg-gray-200'
              }`}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {/* Locks Tab */}
        {activeTab === 'locks' && (
          <div className="space-y-4">
            {loadingLocks ? (
              <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
              </div>
            ) : locks?.length === 0 ? (
              <div className="text-center py-12">
                <Lock className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">No smart locks configured</p>
              </div>
            ) : (
              locks?.map((lock: any) => (
                <LockCard
                  key={lock.id}
                  lock={lock}
                  onToggle={(action) => lockMutation.mutate({ lockId: lock.id, action })}
                  onManageAccess={() => {
                    setSelectedLock(lock);
                    setShowAccessCodeModal(true);
                  }}
                  isLoading={lockMutation.isLoading}
                />
              ))
            )}
          </div>
        )}

        {/* Thermostats Tab */}
        {activeTab === 'thermostats' && (
          <div className="space-y-4">
            {loadingThermostats ? (
              <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
              </div>
            ) : thermostats?.length === 0 ? (
              <div className="text-center py-12">
                <Thermometer className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">No thermostats configured</p>
              </div>
            ) : (
              thermostats?.map((thermostat: any) => (
                <ThermostatCard
                  key={thermostat.id}
                  thermostat={thermostat}
                  onSetTemperature={(temp) =>
                    temperatureMutation.mutate({ thermostatId: thermostat.id, temperature: temp })
                  }
                  isLoading={temperatureMutation.isLoading}
                />
              ))
            )}
          </div>
        )}

        {/* Sensors Tab */}
        {activeTab === 'sensors' && (
          <div className="space-y-4">
            {loadingSensors ? (
              <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
              </div>
            ) : sensors?.length === 0 ? (
              <div className="text-center py-12">
                <Activity className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">No sensors configured</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {sensors?.map((sensor: any) => (
                  <SensorCard key={sensor.id} sensor={sensor} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Access Code Modal */}
      {showAccessCodeModal && selectedLock && (
        <AccessCodeModal
          lock={selectedLock}
          onClose={() => {
            setShowAccessCodeModal(false);
            setSelectedLock(null);
          }}
        />
      )}
    </div>
  );
}

// Lock Card Component
function LockCard({ lock, onToggle, onManageAccess, isLoading }: any) {
  const isLocked = lock.status === 'locked';
  const isOnline = lock.online !== false;
  const batteryLevel = lock.battery_level || 100;

  return (
    <div className="border border-gray-200 rounded-xl p-4 hover:border-indigo-200 transition-colors">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${
            isLocked ? 'bg-green-100' : 'bg-amber-100'
          }`}>
            {isLocked ? (
              <Lock className="w-7 h-7 text-green-600" />
            ) : (
              <Unlock className="w-7 h-7 text-amber-600" />
            )}
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">{lock.name}</h3>
            <p className="text-sm text-gray-500">{lock.unit_number || lock.location}</p>
            <div className="flex items-center gap-3 mt-1">
              <span className={`flex items-center gap-1 text-xs ${
                isOnline ? 'text-green-600' : 'text-red-500'
              }`}>
                {isOnline ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
                {isOnline ? 'Online' : 'Offline'}
              </span>
              <span className={`flex items-center gap-1 text-xs ${
                batteryLevel > 20 ? 'text-gray-500' : 'text-red-500'
              }`}>
                <Battery className="w-3 h-3" />
                {batteryLevel}%
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onManageAccess}
            className="px-3 py-2 text-sm font-medium text-indigo-600 hover:bg-indigo-50 rounded-lg"
          >
            <Key className="w-4 h-4 inline mr-1" />
            Access Codes
          </button>
          <button
            onClick={() => onToggle(isLocked ? 'unlock' : 'lock')}
            disabled={isLoading || !isOnline}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              isLocked
                ? 'bg-amber-100 text-amber-700 hover:bg-amber-200'
                : 'bg-green-100 text-green-700 hover:bg-green-200'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {isLoading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : isLocked ? (
              'Unlock'
            ) : (
              'Lock'
            )}
          </button>
        </div>
      </div>

      {/* Recent Activity */}
      {lock.last_activity && (
        <div className="mt-4 pt-4 border-t border-gray-100">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Clock className="w-4 h-4" />
            <span>Last activity: {lock.last_activity}</span>
          </div>
        </div>
      )}
    </div>
  );
}

// Thermostat Card Component
function ThermostatCard({ thermostat, onSetTemperature, isLoading }: any) {
  const [targetTemp, setTargetTemp] = useState(thermostat.target_temperature || 72);
  const currentTemp = thermostat.current_temperature || 72;
  const mode = thermostat.mode || 'auto';
  const isOnline = thermostat.online !== false;

  const adjustTemp = (delta: number) => {
    const newTemp = targetTemp + delta;
    if (newTemp >= 55 && newTemp <= 85) {
      setTargetTemp(newTemp);
      onSetTemperature(newTemp);
    }
  };

  return (
    <div className="border border-gray-200 rounded-xl p-6 hover:border-indigo-200 transition-colors">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h3 className="font-semibold text-gray-900">{thermostat.name}</h3>
          <p className="text-sm text-gray-500">{thermostat.unit_number || thermostat.location}</p>
        </div>
        <span className={`flex items-center gap-1 text-xs ${
          isOnline ? 'text-green-600' : 'text-red-500'
        }`}>
          {isOnline ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
          {isOnline ? 'Online' : 'Offline'}
        </span>
      </div>

      <div className="flex items-center justify-between">
        {/* Current Temperature */}
        <div className="text-center">
          <p className="text-sm text-gray-500 mb-1">Current</p>
          <p className="text-3xl font-bold text-gray-900">{currentTemp}°</p>
        </div>

        {/* Temperature Control */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => adjustTemp(-1)}
            disabled={isLoading || !isOnline}
            className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 hover:bg-blue-200 flex items-center justify-center font-bold text-xl disabled:opacity-50"
          >
            -
          </button>
          <div className="text-center">
            <p className="text-sm text-gray-500 mb-1">Target</p>
            <p className="text-3xl font-bold text-indigo-600">{targetTemp}°</p>
          </div>
          <button
            onClick={() => adjustTemp(1)}
            disabled={isLoading || !isOnline}
            className="w-10 h-10 rounded-full bg-red-100 text-red-600 hover:bg-red-200 flex items-center justify-center font-bold text-xl disabled:opacity-50"
          >
            +
          </button>
        </div>
      </div>

      {/* Mode */}
      <div className="flex items-center justify-center gap-2 mt-6 pt-4 border-t border-gray-100">
        <button className={`px-3 py-1 rounded-full text-sm font-medium ${
          mode === 'heat' ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-500'
        }`}>
          <Flame className="w-3 h-3 inline mr-1" />
          Heat
        </button>
        <button className={`px-3 py-1 rounded-full text-sm font-medium ${
          mode === 'cool' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-500'
        }`}>
          <Droplets className="w-3 h-3 inline mr-1" />
          Cool
        </button>
        <button className={`px-3 py-1 rounded-full text-sm font-medium ${
          mode === 'auto' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
        }`}>
          Auto
        </button>
      </div>
    </div>
  );
}

// Sensor Card Component
function SensorCard({ sensor }: any) {
  const getSensorIcon = () => {
    switch (sensor.sensor_type) {
      case 'leak':
        return <Droplets className="w-6 h-6" />;
      case 'smoke':
        return <Flame className="w-6 h-6" />;
      case 'temperature':
        return <Thermometer className="w-6 h-6" />;
      default:
        return <Activity className="w-6 h-6" />;
    }
  };

  const getStatusColor = () => {
    if (sensor.alert_status === 'alert') return 'bg-red-100 text-red-600';
    if (sensor.alert_status === 'warning') return 'bg-amber-100 text-amber-600';
    return 'bg-green-100 text-green-600';
  };

  return (
    <div className={`border rounded-xl p-4 ${
      sensor.alert_status === 'alert' ? 'border-red-300 bg-red-50' : 'border-gray-200'
    }`}>
      <div className="flex items-center justify-between mb-3">
        <div className={`w-10 h-10 rounded-lg ${getStatusColor()} flex items-center justify-center`}>
          {getSensorIcon()}
        </div>
        {sensor.alert_status === 'alert' && (
          <AlertTriangle className="w-5 h-5 text-red-500 animate-pulse" />
        )}
      </div>
      <h4 className="font-medium text-gray-900">{sensor.name}</h4>
      <p className="text-sm text-gray-500">{sensor.location}</p>
      {sensor.current_reading && (
        <p className="text-lg font-semibold text-gray-900 mt-2">
          {sensor.current_reading}{sensor.unit}
        </p>
      )}
      <p className={`text-xs mt-2 ${
        sensor.online ? 'text-green-600' : 'text-red-500'
      }`}>
        {sensor.online ? 'Online' : 'Offline'}
      </p>
    </div>
  );
}

// Access Code Modal
function AccessCodeModal({ lock, onClose }: any) {
  const queryClient = useQueryClient();
  const [showNewCode, setShowNewCode] = useState(false);
  const [newCodeData, setNewCodeData] = useState({
    name: '',
    code: '',
    type: 'permanent',
    valid_from: '',
    valid_until: '',
    single_use: false,
  });

  const { data: accessCodes } = useQuery({
    queryKey: ['lockAccessCodes', lock.id],
    queryFn: () => smartHomeAPI.getAccessCodes(lock.id),
  });

  const createCodeMutation = useMutation({
    mutationFn: (data: any) => smartHomeAPI.createAccessCode(lock.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['lockAccessCodes']);
      setShowNewCode(false);
      setNewCodeData({ name: '', code: '', type: 'permanent', valid_from: '', valid_until: '', single_use: false });
    },
  });

  const deleteCodeMutation = useMutation({
    mutationFn: (codeId: string) => smartHomeAPI.deleteAccessCode(codeId),
    onSuccess: () => {
      queryClient.invalidateQueries(['lockAccessCodes']);
    },
  });

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl max-w-lg w-full mx-4 max-h-[80vh] overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Access Codes</h3>
              <p className="text-sm text-gray-500">{lock.name}</p>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
              ✕
            </button>
          </div>
        </div>

        <div className="p-6 overflow-y-auto max-h-96">
          {/* Existing Codes */}
          <div className="space-y-3 mb-6">
            {accessCodes?.map((code: any) => (
              <div key={code.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">{code.name}</p>
                  <p className="text-sm text-gray-500">
                    {code.type === 'temporary' && code.valid_until
                      ? `Expires: ${new Date(code.valid_until).toLocaleDateString()}`
                      : 'Permanent'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <code className="px-2 py-1 bg-gray-200 rounded text-sm font-mono">
                    {code.code}
                  </code>
                  <button
                    onClick={() => deleteCodeMutation.mutate(code.id)}
                    className="p-1 text-red-500 hover:bg-red-100 rounded"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Add New Code */}
          {showNewCode ? (
            <div className="border border-gray-200 rounded-lg p-4 space-y-4">
              <input
                type="text"
                placeholder="Code name (e.g., Cleaning Service)"
                value={newCodeData.name}
                onChange={(e) => setNewCodeData({ ...newCodeData, name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              />
              <input
                type="text"
                placeholder="Access code (4-8 digits)"
                value={newCodeData.code}
                onChange={(e) => setNewCodeData({ ...newCodeData, code: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                maxLength={8}
              />
              <select
                value={newCodeData.type}
                onChange={(e) => setNewCodeData({ ...newCodeData, type: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              >
                <option value="permanent">Permanent</option>
                <option value="temporary">Temporary</option>
              </select>
              {newCodeData.type === 'temporary' && (
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="datetime-local"
                    placeholder="Valid from"
                    value={newCodeData.valid_from}
                    onChange={(e) => setNewCodeData({ ...newCodeData, valid_from: e.target.value })}
                    className="px-3 py-2 border border-gray-300 rounded-lg"
                  />
                  <input
                    type="datetime-local"
                    placeholder="Valid until"
                    value={newCodeData.valid_until}
                    onChange={(e) => setNewCodeData({ ...newCodeData, valid_until: e.target.value })}
                    className="px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
              )}
              <div className="flex gap-2">
                <button
                  onClick={() => createCodeMutation.mutate(newCodeData)}
                  disabled={!newCodeData.name || !newCodeData.code}
                  className="flex-1 bg-indigo-600 text-white py-2 rounded-lg font-medium disabled:bg-gray-300"
                >
                  Create Code
                </button>
                <button
                  onClick={() => setShowNewCode(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setShowNewCode(true)}
              className="w-full flex items-center justify-center gap-2 py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-indigo-300 hover:text-indigo-600"
            >
              <Plus className="w-5 h-5" />
              Add Access Code
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
