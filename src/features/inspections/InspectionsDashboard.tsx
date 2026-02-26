// Inspections Dashboard
// Move-in/move-out, periodic inspections, scheduling
// frontend/src/features/inspections/InspectionsDashboard.tsx

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ClipboardCheck,
  Calendar,
  Camera,
  Home,
  User,
  Clock,
  CheckCircle,
  AlertTriangle,
  Plus,
  Search,
  Filter,
  Download,
  ChevronRight,
  Eye,
  FileText,
  ArrowRight,
  ArrowLeft,
  Star,
} from 'lucide-react';
import { format, addDays } from 'date-fns';
import api from '../../services/api';

interface Inspection {
  id: string;
  property_name: string;
  unit_number: string;
  tenant_name: string;
  inspection_type: string;
  scheduled_date: string;
  status: string;
  overall_condition: number;
  items_needing_repair: number;
  total_repair_estimate: number;
  inspector_name: string;
}

const TYPE_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  move_in: { label: 'Move-In', color: 'text-green-600', bg: 'bg-green-100' },
  move_out: { label: 'Move-Out', color: 'text-red-600', bg: 'bg-red-100' },
  periodic: { label: 'Periodic', color: 'text-blue-600', bg: 'bg-blue-100' },
  annual: { label: 'Annual', color: 'text-purple-600', bg: 'bg-purple-100' },
  pre_lease: { label: 'Pre-Lease', color: 'text-orange-600', bg: 'bg-orange-100' },
  drive_by: { label: 'Drive-By', color: 'text-gray-600', bg: 'bg-gray-100' },
};

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  scheduled: { label: 'Scheduled', color: 'text-blue-600', bg: 'bg-blue-100' },
  in_progress: { label: 'In Progress', color: 'text-yellow-600', bg: 'bg-yellow-100' },
  completed: { label: 'Completed', color: 'text-green-600', bg: 'bg-green-100' },
  cancelled: { label: 'Cancelled', color: 'text-gray-600', bg: 'bg-gray-100' },
};

export default function InspectionsDashboard() {
  const [selectedProperty, setSelectedProperty] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);

  const queryClient = useQueryClient();

  // Fetch properties
  const { data: properties } = useQuery({
    queryKey: ['properties-list'],
    queryFn: () => api.get('/properties').then(res => res.data),
  });

  // Fetch inspections
  const { data: inspections, isLoading } = useQuery<Inspection[]>({
    queryKey: ['inspections', selectedProperty, selectedType, selectedStatus],
    queryFn: () => api.get('/inspections', {
      params: {
        property_id: selectedProperty !== 'all' ? selectedProperty : undefined,
        type: selectedType !== 'all' ? selectedType : undefined,
        status: selectedStatus !== 'all' ? selectedStatus : undefined,
      },
    }).then(res => res.data),
  });

  // Fetch upcoming inspections
  const { data: upcomingInspections } = useQuery({
    queryKey: ['upcoming-inspections'],
    queryFn: () => api.get('/inspections/upcoming', { params: { days: 7 } }).then(res => res.data),
  });

  // Stats
  const stats = {
    scheduled: inspections?.filter(i => i.status === 'scheduled').length || 0,
    inProgress: inspections?.filter(i => i.status === 'in_progress').length || 0,
    completedThisMonth: inspections?.filter(i => i.status === 'completed').length || 0,
    upcoming7Days: upcomingInspections?.length || 0,
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount || 0);
  };

  const renderConditionStars = (condition: number) => {
    return (
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={14}
            className={star <= condition ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}
          />
        ))}
        <span className="ml-1 text-sm text-gray-600">{condition?.toFixed(1) || '-'}</span>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-violet-600 to-purple-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold">Inspections</h1>
              <p className="mt-1 text-violet-100">
                Move-in, move-out, and periodic inspections
              </p>
            </div>
            <div className="flex gap-3">
              <button className="flex items-center gap-2 px-4 py-2 bg-white/10 rounded-lg hover:bg-white/20 transition">
                <Download size={18} />
                Export
              </button>
              <button
                onClick={() => setShowCreateModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg text-violet-600 hover:bg-violet-50 transition"
              >
                <Plus size={18} />
                Schedule Inspection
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
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <Calendar className="text-blue-600" size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-500">Scheduled</p>
                <p className="text-xl font-bold text-gray-900">{stats.scheduled}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
                <Clock className="text-yellow-600" size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-500">In Progress</p>
                <p className="text-xl font-bold text-gray-900">{stats.inProgress}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <CheckCircle className="text-green-600" size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-500">Completed (Month)</p>
                <p className="text-xl font-bold text-gray-900">{stats.completedThisMonth}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <AlertTriangle className="text-purple-600" size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-500">Next 7 Days</p>
                <p className="text-xl font-bold text-gray-900">{stats.upcoming7Days}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Upcoming Inspections Alert */}
        {upcomingInspections && upcomingInspections.length > 0 && (
          <div className="bg-violet-50 border border-violet-200 rounded-xl p-4 mb-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Calendar className="text-violet-600" size={20} />
                <span className="font-medium text-violet-900">
                  {upcomingInspections.length} inspections scheduled in the next 7 days
                </span>
              </div>
              <button className="text-violet-600 hover:text-violet-700 text-sm font-medium">
                View Calendar
              </button>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex-1 min-w-[200px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Search by unit or tenant..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                />
              </div>
            </div>

            <select
              value={selectedProperty}
              onChange={(e) => setSelectedProperty(e.target.value)}
              className="border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-violet-500"
            >
              <option value="all">All Properties</option>
              {properties?.map((p: any) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>

            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-violet-500"
            >
              <option value="all">All Types</option>
              {Object.entries(TYPE_CONFIG).map(([key, config]) => (
                <option key={key} value={key}>{config.label}</option>
              ))}
            </select>

            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-violet-500"
            >
              <option value="all">All Statuses</option>
              {Object.entries(STATUS_CONFIG).map(([key, config]) => (
                <option key={key} value={key}>{config.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Inspections List */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Property / Unit
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Tenant
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Scheduled
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Condition
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                    Repairs
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {isLoading ? (
                  <tr>
                    <td colSpan={8} className="px-6 py-12 text-center text-gray-500">
                      Loading inspections...
                    </td>
                  </tr>
                ) : inspections?.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-6 py-12 text-center text-gray-500">
                      No inspections found
                    </td>
                  </tr>
                ) : (
                  inspections?.map((inspection) => {
                    const typeConfig = TYPE_CONFIG[inspection.inspection_type] || TYPE_CONFIG.periodic;
                    const statusConfig = STATUS_CONFIG[inspection.status] || STATUS_CONFIG.scheduled;

                    return (
                      <tr key={inspection.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div>
                            <p className="font-medium text-gray-900">{inspection.property_name}</p>
                            <p className="text-sm text-gray-500">Unit {inspection.unit_number}</p>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-gray-600">
                          {inspection.tenant_name || '-'}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${typeConfig.bg} ${typeConfig.color}`}>
                            {typeConfig.label}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-gray-600">
                          {inspection.scheduled_date
                            ? format(new Date(inspection.scheduled_date), 'MMM d, yyyy h:mm a')
                            : '-'}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${statusConfig.bg} ${statusConfig.color}`}>
                            {statusConfig.label}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          {inspection.overall_condition
                            ? renderConditionStars(inspection.overall_condition)
                            : <span className="text-gray-400">-</span>}
                        </td>
                        <td className="px-6 py-4 text-right">
                          {inspection.items_needing_repair > 0 ? (
                            <div>
                              <p className="font-medium text-gray-900">
                                {inspection.items_needing_repair} items
                              </p>
                              <p className="text-sm text-gray-500">
                                {formatCurrency(inspection.total_repair_estimate)}
                              </p>
                            </div>
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {inspection.status === 'scheduled' && (
                              <button className="px-3 py-1.5 text-sm text-violet-600 hover:bg-violet-50 rounded-lg">
                                Start
                              </button>
                            )}
                            <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg">
                              <Eye size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Compare Inspections Section */}
        <div className="mt-8 bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Compare Inspections</h3>
          <p className="text-gray-500 mb-4">
            Compare move-in and move-out inspections to assess damages and calculate charges.
          </p>
          <div className="flex items-center gap-4">
            <select className="flex-1 border border-gray-300 rounded-lg px-4 py-2">
              <option>Select Move-In Inspection</option>
            </select>
            <ArrowRight className="text-gray-400" size={20} />
            <select className="flex-1 border border-gray-300 rounded-lg px-4 py-2">
              <option>Select Move-Out Inspection</option>
            </select>
            <button className="px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700">
              Compare
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
