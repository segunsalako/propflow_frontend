// Maintenance Scheduling Calendar Component
// src/features/maintenance/MaintenanceCalendar.tsx

import React, { useState, useEffect, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Calendar as CalendarIcon,
  Clock,
  MapPin,
  User,
  Wrench,
  Loader2,
  Filter,
  List,
  Grid,
  AlertTriangle
} from 'lucide-react';
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  addMonths,
  subMonths,
  parseISO,
  isToday
} from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface ScheduledMaintenance {
  id: string;
  work_order_id: string;
  title: string;
  description?: string;
  property_name: string;
  unit_number?: string;
  address: string;
  scheduled_date: string;
  scheduled_time?: string;
  estimated_duration: number; // in minutes
  priority: 'low' | 'medium' | 'high' | 'emergency';
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  technician?: {
    id: string;
    name: string;
    avatar_url?: string;
  };
  category: string;
}

const maintenanceCalendarApi = {
  getScheduledMaintenance: async (start: string, end: string): Promise<ScheduledMaintenance[]> => {
    const response = await apiClient.get('/maintenance/scheduled', {
      params: { start_date: start, end_date: end }
    });
    return response.data;
  },
  reschedule: async (id: string, date: string, time?: string): Promise<void> => {
    await apiClient.patch(`/maintenance/${id}/reschedule`, { scheduled_date: date, scheduled_time: time });
  },
  getTechnicians: async (): Promise<Array<{ id: string; name: string; avatar_url?: string }>> => {
    const response = await apiClient.get('/technicians');
    return response.data;
  }
};

const priorityColors = {
  low: 'bg-gray-100 text-gray-700 border-gray-300',
  medium: 'bg-blue-100 text-blue-700 border-blue-300',
  high: 'bg-amber-100 text-amber-700 border-amber-300',
  emergency: 'bg-red-100 text-red-700 border-red-300'
};

const statusColors = {
  scheduled: 'bg-violet-100 text-violet-700',
  in_progress: 'bg-blue-100 text-blue-700',
  completed: 'bg-emerald-100 text-emerald-700',
  cancelled: 'bg-gray-100 text-gray-500'
};

export const MaintenanceCalendar: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [events, setEvents] = useState<ScheduledMaintenance[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<ScheduledMaintenance | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [view, setView] = useState<'month' | 'week' | 'list'>('month');
  const [filterTechnician, setFilterTechnician] = useState<string>('');
  const [filterPriority, setFilterPriority] = useState<string>('');
  const [technicians, setTechnicians] = useState<Array<{ id: string; name: string }>>([]);

  useEffect(() => {
    loadData();
  }, [currentMonth]);

  const loadData = async () => {
    try {
      setLoading(true);
      const start = format(startOfMonth(currentMonth), 'yyyy-MM-dd');
      const end = format(endOfMonth(currentMonth), 'yyyy-MM-dd');
      
      const [eventsData, techsData] = await Promise.all([
        maintenanceCalendarApi.getScheduledMaintenance(start, end),
        maintenanceCalendarApi.getTechnicians()
      ]);
      
      setEvents(eventsData);
      setTechnicians(techsData);
    } catch (error) {
      showToast('Failed to load maintenance schedule', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleReschedule = async (event: ScheduledMaintenance, newDate: Date) => {
    try {
      await maintenanceCalendarApi.reschedule(
        event.id,
        format(newDate, 'yyyy-MM-dd'),
        event.scheduled_time
      );
      showToast('Maintenance rescheduled', 'success');
      loadData();
    } catch (error) {
      showToast('Failed to reschedule', 'error');
    }
  };

  // Calendar calculations
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = endOfWeek(monthEnd);
  const calendarDays = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

  // Filter events
  const filteredEvents = useMemo(() => {
    return events.filter(event => {
      if (filterTechnician && event.technician?.id !== filterTechnician) return false;
      if (filterPriority && event.priority !== filterPriority) return false;
      return true;
    });
  }, [events, filterTechnician, filterPriority]);

  // Get events for a specific date
  const getEventsForDate = (date: Date) => {
    return filteredEvents.filter(event => 
      isSameDay(parseISO(event.scheduled_date), date)
    );
  };

  // Stats
  const stats = useMemo(() => {
    const scheduled = events.filter(e => e.status === 'scheduled').length;
    const inProgress = events.filter(e => e.status === 'in_progress').length;
    const emergency = events.filter(e => e.priority === 'emergency').length;
    return { scheduled, inProgress, emergency };
  }, [events]);

  const goToPreviousMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  const goToNextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const goToToday = () => setCurrentMonth(new Date());

  if (loading) {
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
          <h1 className="text-2xl font-bold text-gray-900">Maintenance Calendar</h1>
          <p className="text-gray-500 mt-1">Schedule and manage maintenance appointments</p>
        </div>
        <button
          className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
        >
          <Plus size={18} />
          Schedule Maintenance
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-2xl font-bold text-gray-900">{events.length}</p>
          <p className="text-sm text-gray-500">Total This Month</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-2xl font-bold text-violet-600">{stats.scheduled}</p>
          <p className="text-sm text-gray-500">Scheduled</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-2xl font-bold text-blue-600">{stats.inProgress}</p>
          <p className="text-sm text-gray-500">In Progress</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-2xl font-bold text-red-600">{stats.emergency}</p>
          <p className="text-sm text-gray-500">Emergency</p>
        </div>
      </div>

      {/* Calendar Controls */}
      <div className="bg-white rounded-xl shadow-sm p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <button
                onClick={goToPreviousMonth}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <ChevronLeft size={20} />
              </button>
              <h2 className="text-lg font-semibold text-gray-900 w-40 text-center">
                {format(currentMonth, 'MMMM yyyy')}
              </h2>
              <button
                onClick={goToNextMonth}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <ChevronRight size={20} />
              </button>
            </div>
            <button
              onClick={goToToday}
              className="px-3 py-1 text-sm text-violet-600 hover:bg-violet-50 rounded-lg"
            >
              Today
            </button>
          </div>

          <div className="flex items-center gap-4">
            {/* Filters */}
            <select
              value={filterTechnician}
              onChange={(e) => setFilterTechnician(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
            >
              <option value="">All Technicians</option>
              {technicians.map(tech => (
                <option key={tech.id} value={tech.id}>{tech.name}</option>
              ))}
            </select>

            <select
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
            >
              <option value="">All Priorities</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="emergency">Emergency</option>
            </select>

            {/* View Toggle */}
            <div className="flex items-center border rounded-lg overflow-hidden">
              <button
                onClick={() => setView('month')}
                className={`p-2 ${view === 'month' ? 'bg-violet-100 text-violet-600' : 'hover:bg-gray-100'}`}
              >
                <Grid size={18} />
              </button>
              <button
                onClick={() => setView('list')}
                className={`p-2 ${view === 'list' ? 'bg-violet-100 text-violet-600' : 'hover:bg-gray-100'}`}
              >
                <List size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Calendar Grid */}
      {view === 'month' && (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          {/* Week Headers */}
          <div className="grid grid-cols-7 bg-gray-50 border-b">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="px-4 py-3 text-sm font-medium text-gray-500 text-center">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Days */}
          <div className="grid grid-cols-7">
            {calendarDays.map((day, index) => {
              const dayEvents = getEventsForDate(day);
              const isCurrentMonth = isSameMonth(day, currentMonth);
              const isSelected = selectedDate && isSameDay(day, selectedDate);

              return (
                <div
                  key={index}
                  onClick={() => setSelectedDate(day)}
                  className={`
                    min-h-[120px] border-b border-r p-2 cursor-pointer transition
                    ${!isCurrentMonth ? 'bg-gray-50' : 'hover:bg-gray-50'}
                    ${isSelected ? 'bg-violet-50' : ''}
                    ${index % 7 === 6 ? 'border-r-0' : ''}
                  `}
                >
                  <div className={`
                    w-7 h-7 rounded-full flex items-center justify-center text-sm
                    ${isToday(day) ? 'bg-violet-600 text-white' : 
                      !isCurrentMonth ? 'text-gray-400' : 'text-gray-700'}
                  `}>
                    {format(day, 'd')}
                  </div>

                  <div className="mt-1 space-y-1">
                    {dayEvents.slice(0, 3).map(event => (
                      <button
                        key={event.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedEvent(event);
                        }}
                        className={`
                          w-full text-left px-2 py-1 rounded text-xs truncate border-l-2
                          ${priorityColors[event.priority]}
                        `}
                      >
                        {event.scheduled_time && (
                          <span className="font-medium">{event.scheduled_time} </span>
                        )}
                        {event.title}
                      </button>
                    ))}
                    {dayEvents.length > 3 && (
                      <p className="text-xs text-gray-500 px-2">
                        +{dayEvents.length - 3} more
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* List View */}
      {view === 'list' && (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          {filteredEvents.length === 0 ? (
            <div className="text-center py-12">
              <CalendarIcon className="mx-auto text-gray-300 mb-4" size={48} />
              <h3 className="font-semibold text-gray-900">No Scheduled Maintenance</h3>
              <p className="text-gray-500 mt-1">No maintenance appointments for this month</p>
            </div>
          ) : (
            <div className="divide-y">
              {filteredEvents
                .sort((a, b) => new Date(a.scheduled_date).getTime() - new Date(b.scheduled_date).getTime())
                .map(event => (
                <div
                  key={event.id}
                  onClick={() => setSelectedEvent(event)}
                  className="p-4 hover:bg-gray-50 cursor-pointer"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className="text-center">
                        <p className="text-sm text-gray-500">
                          {format(parseISO(event.scheduled_date), 'EEE')}
                        </p>
                        <p className="text-2xl font-bold text-gray-900">
                          {format(parseISO(event.scheduled_date), 'd')}
                        </p>
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-gray-900">{event.title}</h3>
                          <Badge className={priorityColors[event.priority]} size="sm">
                            {event.priority}
                          </Badge>
                          <Badge className={statusColors[event.status]} size="sm">
                            {event.status.replace('_', ' ')}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                          <span className="flex items-center gap-1">
                            <MapPin size={14} />
                            {event.property_name}
                            {event.unit_number && ` #${event.unit_number}`}
                          </span>
                          {event.scheduled_time && (
                            <span className="flex items-center gap-1">
                              <Clock size={14} />
                              {event.scheduled_time}
                            </span>
                          )}
                          {event.technician && (
                            <span className="flex items-center gap-1">
                              <User size={14} />
                              {event.technician.name}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="text-gray-400" size={20} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Event Detail Modal */}
      {selectedEvent && (
        <EventDetailModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          onReschedule={handleReschedule}
        />
      )}
    </div>
  );
};

// Event Detail Modal
interface EventDetailModalProps {
  event: ScheduledMaintenance;
  onClose: () => void;
  onReschedule: (event: ScheduledMaintenance, newDate: Date) => void;
}

const EventDetailModal: React.FC<EventDetailModalProps> = ({
  event,
  onClose,
  onReschedule
}) => {
  return (
    <Modal isOpen={true} onClose={onClose} title="Maintenance Details" size="md">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">{event.title}</h3>
            <p className="text-sm text-gray-500 mt-1">{event.category}</p>
          </div>
          <div className="flex items-center gap-2">
            <Badge className={priorityColors[event.priority]}>
              {event.priority}
            </Badge>
            <Badge className={statusColors[event.status]}>
              {event.status.replace('_', ' ')}
            </Badge>
          </div>
        </div>

        {/* Details */}
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <CalendarIcon className="text-gray-400 mt-0.5" size={18} />
            <div>
              <p className="font-medium text-gray-900">
                {format(parseISO(event.scheduled_date), 'EEEE, MMMM d, yyyy')}
              </p>
              {event.scheduled_time && (
                <p className="text-sm text-gray-500">{event.scheduled_time}</p>
              )}
            </div>
          </div>

          <div className="flex items-start gap-3">
            <MapPin className="text-gray-400 mt-0.5" size={18} />
            <div>
              <p className="font-medium text-gray-900">{event.property_name}</p>
              {event.unit_number && (
                <p className="text-sm text-gray-500">Unit {event.unit_number}</p>
              )}
              <p className="text-sm text-gray-500">{event.address}</p>
            </div>
          </div>

          {event.technician && (
            <div className="flex items-start gap-3">
              <User className="text-gray-400 mt-0.5" size={18} />
              <div>
                <p className="font-medium text-gray-900">{event.technician.name}</p>
                <p className="text-sm text-gray-500">Assigned Technician</p>
              </div>
            </div>
          )}

          <div className="flex items-start gap-3">
            <Clock className="text-gray-400 mt-0.5" size={18} />
            <div>
              <p className="font-medium text-gray-900">
                {Math.floor(event.estimated_duration / 60)}h {event.estimated_duration % 60}m
              </p>
              <p className="text-sm text-gray-500">Estimated Duration</p>
            </div>
          </div>

          {event.description && (
            <div className="pt-4 border-t">
              <p className="text-sm text-gray-600">{event.description}</p>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            Close
          </button>
          <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
            Reschedule
          </button>
          <button className="px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700">
            View Work Order
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default MaintenanceCalendar;
