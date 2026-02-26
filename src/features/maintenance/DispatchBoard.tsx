// Dispatch Board Page Component
// src/features/maintenance/DispatchBoard.tsx

import React, { useState, useEffect, useMemo } from 'react';
import {
  Calendar,
  User,
  Clock,
  MapPin,
  Wrench,
  AlertCircle,
  AlertTriangle,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  Plus,
  Filter,
  RefreshCw,
  Loader2,
  Phone,
  Building,
  GripVertical
} from 'lucide-react';
import { format, startOfWeek, addDays, isSameDay, parseISO } from 'date-fns';
import { maintenanceApi, WorkOrder } from '../../api/maintenanceApi';
import { vendorApi } from '../../api/vendorApi';
import { useToast } from '../../hooks/useToast';
import { Badge } from '../../components/common';

interface Technician {
  id: string;
  name: string;
  phone: string;
  email: string;
  specialty: string[];
  avatar?: string;
  color: string;
  workOrders: WorkOrder[];
}

const priorityConfig: Record<string, { color: string; bg: string; border: string }> = {
  emergency: { color: 'text-red-700', bg: 'bg-red-100', border: 'border-red-500' },
  high: { color: 'text-orange-700', bg: 'bg-orange-100', border: 'border-orange-500' },
  medium: { color: 'text-amber-700', bg: 'bg-amber-100', border: 'border-amber-500' },
  low: { color: 'text-blue-700', bg: 'bg-blue-100', border: 'border-blue-500' }
};

const technicianColors = [
  'bg-violet-500',
  'bg-blue-500',
  'bg-emerald-500',
  'bg-amber-500',
  'bg-rose-500',
  'bg-cyan-500',
  'bg-purple-500',
  'bg-green-500'
];

export const DispatchBoard: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<'day' | 'week'>('week');
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [unassignedWorkOrders, setUnassignedWorkOrders] = useState<WorkOrder[]>([]);
  const [draggedWorkOrder, setDraggedWorkOrder] = useState<WorkOrder | null>(null);
  const [selectedProperty, setSelectedProperty] = useState<string>('');

  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const hours = Array.from({ length: 12 }, (_, i) => i + 7); // 7 AM to 6 PM

  useEffect(() => {
    loadDispatchData();
  }, [currentDate, selectedProperty]);

  const loadDispatchData = async () => {
    try {
      setLoading(true);
      
      // Load work orders and vendors
      const [workOrdersData, vendorsData] = await Promise.all([
        maintenanceApi.getWorkOrders({
          status: ['open', 'assigned', 'in_progress'],
          scheduled_date_start: format(weekStart, 'yyyy-MM-dd'),
          scheduled_date_end: format(addDays(weekStart, 6), 'yyyy-MM-dd'),
          property_id: selectedProperty || undefined
        }),
        vendorApi.getVendors({ status: 'active', limit: 50 })
      ]);

      // Separate assigned and unassigned work orders
      const unassigned = workOrdersData.work_orders.filter(wo => !wo.assigned_vendor_id);
      setUnassignedWorkOrders(unassigned);

      // Group work orders by technician
      const techMap = new Map<string, Technician>();
      vendorsData.vendors.forEach((vendor, idx) => {
        techMap.set(vendor.id, {
          id: vendor.id,
          name: vendor.name,
          phone: vendor.phone,
          email: vendor.email,
          specialty: vendor.services || [],
          color: technicianColors[idx % technicianColors.length],
          workOrders: []
        });
      });

      workOrdersData.work_orders.forEach(wo => {
        if (wo.assigned_vendor_id && techMap.has(wo.assigned_vendor_id)) {
          techMap.get(wo.assigned_vendor_id)!.workOrders.push(wo);
        }
      });

      setTechnicians(Array.from(techMap.values()).filter(t => t.workOrders.length > 0 || true));
    } catch (error) {
      showToast('Failed to load dispatch data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDragStart = (e: React.DragEvent, workOrder: WorkOrder) => {
    setDraggedWorkOrder(workOrder);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = async (e: React.DragEvent, technicianId: string, date: Date, hour?: number) => {
    e.preventDefault();
    if (!draggedWorkOrder) return;

    try {
      const scheduledDate = hour 
        ? new Date(date.setHours(hour, 0, 0, 0)).toISOString()
        : format(date, 'yyyy-MM-dd');

      await maintenanceApi.assignWorkOrder(draggedWorkOrder.id, {
        vendor_id: technicianId,
        scheduled_date: scheduledDate
      });

      showToast('Work order assigned', 'success');
      loadDispatchData();
    } catch (error) {
      showToast('Failed to assign work order', 'error');
    }

    setDraggedWorkOrder(null);
  };

  const navigateWeek = (direction: number) => {
    setCurrentDate(prev => addDays(prev, direction * 7));
  };

  const WorkOrderCard: React.FC<{ workOrder: WorkOrder; compact?: boolean }> = ({ workOrder, compact }) => {
    const priority = priorityConfig[workOrder.priority] || priorityConfig.medium;

    return (
      <div
        draggable
        onDragStart={(e) => handleDragStart(e, workOrder)}
        className={`
          ${compact ? 'p-2' : 'p-3'} rounded-lg border-l-4 ${priority.border} bg-white shadow-sm
          cursor-move hover:shadow-md transition group
        `}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1 mb-1">
              <GripVertical size={14} className="text-gray-400 opacity-0 group-hover:opacity-100" />
              <span className="font-mono text-xs text-gray-500">#{workOrder.work_order_number}</span>
            </div>
            <p className={`font-medium text-gray-900 ${compact ? 'text-xs truncate' : 'text-sm'}`}>
              {workOrder.title}
            </p>
            {!compact && (
              <div className="mt-1 text-xs text-gray-500 space-y-0.5">
                <p className="flex items-center gap-1">
                  <Building size={12} />
                  {workOrder.property_name} {workOrder.unit_number && `- ${workOrder.unit_number}`}
                </p>
                {workOrder.scheduled_time && (
                  <p className="flex items-center gap-1">
                    <Clock size={12} />
                    {workOrder.scheduled_time}
                  </p>
                )}
              </div>
            )}
          </div>
          <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${priority.bg} ${priority.color}`}>
            {workOrder.priority.charAt(0).toUpperCase()}
          </span>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="animate-spin text-violet-600" size={32} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Dispatch Board</h1>
            <p className="text-gray-500 mt-1">Schedule and assign work orders to technicians</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={loadDispatchData}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
            >
              <RefreshCw size={20} />
            </button>
            <select
              value={viewMode}
              onChange={(e) => setViewMode(e.target.value as 'day' | 'week')}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              <option value="week">Week View</option>
              <option value="day">Day View</option>
            </select>
          </div>
        </div>

        <div className="flex gap-6">
          {/* Unassigned Work Orders */}
          <div className="w-80 flex-shrink-0">
            <div className="bg-white rounded-xl shadow-sm">
              <div className="px-4 py-3 border-b flex items-center justify-between">
                <h2 className="font-semibold text-gray-900">Unassigned</h2>
                <Badge variant="warning">{unassignedWorkOrders.length}</Badge>
              </div>
              <div className="p-3 space-y-2 max-h-[calc(100vh-250px)] overflow-y-auto">
                {unassignedWorkOrders.length === 0 ? (
                  <p className="text-center text-gray-500 py-8">All work orders assigned</p>
                ) : (
                  unassignedWorkOrders.map(wo => (
                    <WorkOrderCard key={wo.id} workOrder={wo} />
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Calendar */}
          <div className="flex-1 min-w-0">
            {/* Week Navigation */}
            <div className="bg-white rounded-xl shadow-sm mb-4">
              <div className="px-4 py-3 flex items-center justify-between">
                <button
                  onClick={() => navigateWeek(-1)}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                >
                  <ChevronLeft size={20} />
                </button>
                <div className="text-center">
                  <h3 className="font-semibold text-gray-900">
                    {format(weekStart, 'MMMM d')} - {format(addDays(weekStart, 6), 'MMMM d, yyyy')}
                  </h3>
                </div>
                <button
                  onClick={() => navigateWeek(1)}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                >
                  <ChevronRight size={20} />
                </button>
              </div>

              {/* Day Headers */}
              <div className="grid grid-cols-7 border-t">
                {weekDays.map((day, idx) => (
                  <div
                    key={idx}
                    className={`px-2 py-3 text-center border-r last:border-r-0 ${
                      isSameDay(day, new Date()) ? 'bg-violet-50' : ''
                    }`}
                  >
                    <p className="text-xs text-gray-500 uppercase">{format(day, 'EEE')}</p>
                    <p className={`text-lg font-semibold ${
                      isSameDay(day, new Date()) ? 'text-violet-600' : 'text-gray-900'
                    }`}>
                      {format(day, 'd')}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Technician Rows */}
            <div className="space-y-3">
              {technicians.map(tech => (
                <div key={tech.id} className="bg-white rounded-xl shadow-sm overflow-hidden">
                  <div className="flex">
                    {/* Technician Info */}
                    <div className="w-48 flex-shrink-0 p-3 border-r bg-gray-50">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 ${tech.color} rounded-full flex items-center justify-center text-white font-medium`}>
                          {tech.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-gray-900 truncate">{tech.name}</p>
                          <p className="text-xs text-gray-500 truncate">{tech.specialty.slice(0, 2).join(', ')}</p>
                        </div>
                      </div>
                      <div className="mt-2 flex items-center gap-2 text-xs text-gray-500">
                        <span>{tech.workOrders.length} jobs</span>
                        <a href={`tel:${tech.phone}`} className="flex items-center gap-1 hover:text-violet-600">
                          <Phone size={12} />
                        </a>
                      </div>
                    </div>

                    {/* Day Slots */}
                    <div className="flex-1 grid grid-cols-7">
                      {weekDays.map((day, dayIdx) => {
                        const dayWorkOrders = tech.workOrders.filter(wo => 
                          wo.scheduled_date && isSameDay(parseISO(wo.scheduled_date), day)
                        );

                        return (
                          <div
                            key={dayIdx}
                            className={`min-h-[100px] p-2 border-r last:border-r-0 ${
                              isSameDay(day, new Date()) ? 'bg-violet-50/50' : ''
                            }`}
                            onDragOver={handleDragOver}
                            onDrop={(e) => handleDrop(e, tech.id, day)}
                          >
                            <div className="space-y-1">
                              {dayWorkOrders.map(wo => (
                                <WorkOrderCard key={wo.id} workOrder={wo} compact />
                              ))}
                            </div>
                            {dayWorkOrders.length === 0 && (
                              <div className="h-full flex items-center justify-center text-gray-300 text-xs">
                                Drop here
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ))}

              {technicians.length === 0 && (
                <div className="bg-white rounded-xl shadow-sm p-12 text-center">
                  <User className="mx-auto text-gray-300 mb-4" size={48} />
                  <p className="text-gray-500">No technicians available</p>
                  <p className="text-sm text-gray-400 mt-1">Add vendors to start dispatching work orders</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DispatchBoard;
