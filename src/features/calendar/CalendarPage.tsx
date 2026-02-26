// Calendar Page Component
// src/features/calendar/CalendarPage.tsx

import React, { useState, useEffect, useMemo } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Plus,
  Filter,
  RefreshCw,
  Loader2,
  Clock,
  Building,
  User,
  Wrench,
  FileText,
  DollarSign,
  Home,
  ClipboardCheck,
  Eye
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
  isToday,
  parseISO
} from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Badge, Button } from '../../components/common';

// Event Types
interface CalendarEvent {
  id: string;
  type: EventType;
  title: string;
  date: string;
  time?: string;
  end_time?: string;
  property_name?: string;
  unit_number?: string;
  description?: string;
  status?: string;
  priority?: string;
  link?: string;
}

type EventType = 
  | 'lease_start'
  | 'lease_end'
  | 'lease_expiring'
  | 'move_in'
  | 'move_out'
  | 'inspection'
  | 'work_order'
  | 'payment_due'
  | 'showing'
  | 'meeting'
  | 'reminder';

type ViewMode = 'month' | 'week' | 'day' | 'agenda';

const eventTypeConfig: Record<EventType, { 
  icon: React.ElementType; 
  color: string; 
  bg: string; 
  label: string 
}> = {
  lease_start: { icon: FileText, color: 'text-emerald-700', bg: 'bg-emerald-100', label: 'Lease Start' },
  lease_end: { icon: FileText, color: 'text-red-700', bg: 'bg-red-100', label: 'Lease End' },
  lease_expiring: { icon: FileText, color: 'text-amber-700', bg: 'bg-amber-100', label: 'Lease Expiring' },
  move_in: { icon: Home, color: 'text-blue-700', bg: 'bg-blue-100', label: 'Move In' },
  move_out: { icon: Home, color: 'text-orange-700', bg: 'bg-orange-100', label: 'Move Out' },
  inspection: { icon: ClipboardCheck, color: 'text-violet-700', bg: 'bg-violet-100', label: 'Inspection' },
  work_order: { icon: Wrench, color: 'text-cyan-700', bg: 'bg-cyan-100', label: 'Work Order' },
  payment_due: { icon: DollarSign, color: 'text-green-700', bg: 'bg-green-100', label: 'Payment Due' },
  showing: { icon: Eye, color: 'text-pink-700', bg: 'bg-pink-100', label: 'Showing' },
  meeting: { icon: User, color: 'text-indigo-700', bg: 'bg-indigo-100', label: 'Meeting' },
  reminder: { icon: Clock, color: 'text-gray-700', bg: 'bg-gray-100', label: 'Reminder' }
};

// Mock data - replace with API call
const mockEvents: CalendarEvent[] = [
  { id: '1', type: 'lease_start', title: 'New Lease - Smith', date: '2026-01-15', property_name: 'Sunset Apartments', unit_number: '101' },
  { id: '2', type: 'inspection', title: 'Annual Inspection', date: '2026-01-16', time: '10:00', property_name: 'Oak Grove', unit_number: '205' },
  { id: '3', type: 'payment_due', title: 'Rent Due', date: '2026-01-01' },
  { id: '4', type: 'move_out', title: 'Move Out - Johnson', date: '2026-01-20', property_name: 'Pine Valley', unit_number: '304' },
  { id: '5', type: 'work_order', title: 'HVAC Repair', date: '2026-01-18', time: '14:00', property_name: 'Sunset Apartments', unit_number: '102', priority: 'high' },
  { id: '6', type: 'showing', title: 'Property Showing', date: '2026-01-16', time: '15:30', property_name: 'Oak Grove', unit_number: '210' },
  { id: '7', type: 'lease_expiring', title: 'Lease Expiring - Davis', date: '2026-02-15', property_name: 'Pine Valley', unit_number: '401' },
];

export const CalendarPage: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<ViewMode>('month');
  const [events, setEvents] = useState<CalendarEvent[]>(mockEvents);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [filterTypes, setFilterTypes] = useState<EventType[]>([]);
  const [showFilters, setShowFilters] = useState(false);

  // Generate calendar days
  const calendarDays = useMemo(() => {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(currentDate);
    const calendarStart = startOfWeek(monthStart, { weekStartsOn: 0 });
    const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });
    
    return eachDayOfInterval({ start: calendarStart, end: calendarEnd });
  }, [currentDate]);

  // Filter events by type
  const filteredEvents = useMemo(() => {
    if (filterTypes.length === 0) return events;
    return events.filter(e => filterTypes.includes(e.type));
  }, [events, filterTypes]);

  // Get events for a specific day
  const getEventsForDay = (date: Date) => {
    return filteredEvents.filter(event => 
      isSameDay(parseISO(event.date), date)
    );
  };

  // Navigation
  const navigateMonth = (direction: number) => {
    setCurrentDate(prev => direction > 0 ? addMonths(prev, 1) : subMonths(prev, 1));
  };

  const goToToday = () => {
    setCurrentDate(new Date());
    setSelectedDate(new Date());
  };

  // Toggle event type filter
  const toggleFilter = (type: EventType) => {
    setFilterTypes(prev => 
      prev.includes(type) 
        ? prev.filter(t => t !== type)
        : [...prev, type]
    );
  };

  // Event Card Component
  const EventCard: React.FC<{ event: CalendarEvent; compact?: boolean }> = ({ event, compact }) => {
    const config = eventTypeConfig[event.type] || eventTypeConfig.reminder;
    const Icon = config.icon;

    if (compact) {
      return (
        <button
          onClick={(e) => {
            e.stopPropagation();
            setSelectedEvent(event);
          }}
          className={`w-full text-left px-1.5 py-0.5 rounded text-xs truncate ${config.bg} ${config.color} hover:opacity-80`}
        >
          {event.time && <span className="font-medium">{event.time} </span>}
          {event.title}
        </button>
      );
    }

    return (
      <div
        onClick={() => setSelectedEvent(event)}
        className={`p-3 rounded-lg border cursor-pointer hover:shadow-md transition ${config.bg} border-opacity-50`}
      >
        <div className="flex items-start gap-3">
          <div className={`p-2 rounded-lg bg-white ${config.color}`}>
            <Icon size={16} />
          </div>
          <div className="flex-1 min-w-0">
            <p className={`font-medium ${config.color}`}>{event.title}</p>
            {event.time && (
              <p className="text-sm text-gray-600 mt-0.5">
                <Clock size={12} className="inline mr-1" />
                {event.time}{event.end_time && ` - ${event.end_time}`}
              </p>
            )}
            {event.property_name && (
              <p className="text-sm text-gray-500 mt-0.5">
                {event.property_name}{event.unit_number && ` - Unit ${event.unit_number}`}
              </p>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Calendar</h1>
            <p className="text-gray-500 mt-1">View all scheduled events and activities</p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="secondary" onClick={() => setShowFilters(!showFilters)}>
              <Filter size={18} className="mr-2" />
              Filters
              {filterTypes.length > 0 && (
                <Badge variant="primary" size="sm" className="ml-2">{filterTypes.length}</Badge>
              )}
            </Button>
            <Button variant="primary">
              <Plus size={18} className="mr-2" />
              Add Event
            </Button>
          </div>
        </div>

        {/* Filters */}
        {showFilters && (
          <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
            <p className="text-sm font-medium text-gray-700 mb-3">Filter by event type</p>
            <div className="flex flex-wrap gap-2">
              {Object.entries(eventTypeConfig).map(([type, config]) => {
                const Icon = config.icon;
                const isActive = filterTypes.includes(type as EventType);
                
                return (
                  <button
                    key={type}
                    onClick={() => toggleFilter(type as EventType)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition ${
                      isActive ? `${config.bg} ${config.color}` : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    <Icon size={14} />
                    {config.label}
                  </button>
                );
              })}
              {filterTypes.length > 0 && (
                <button
                  onClick={() => setFilterTypes([])}
                  className="px-3 py-1.5 text-sm text-gray-500 hover:text-gray-700"
                >
                  Clear all
                </button>
              )}
            </div>
          </div>
        )}

        <div className="grid grid-cols-4 gap-6">
          {/* Calendar */}
          <div className="col-span-3">
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              {/* Calendar Header */}
              <div className="px-6 py-4 border-b flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => navigateMonth(-1)}
                    className="p-2 hover:bg-gray-100 rounded-lg"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <h2 className="text-xl font-semibold text-gray-900">
                    {format(currentDate, 'MMMM yyyy')}
                  </h2>
                  <button
                    onClick={() => navigateMonth(1)}
                    className="p-2 hover:bg-gray-100 rounded-lg"
                  >
                    <ChevronRight size={20} />
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={goToToday}
                    className="px-3 py-1.5 text-sm font-medium text-violet-600 hover:bg-violet-50 rounded-lg"
                  >
                    Today
                  </button>
                  <select
                    value={viewMode}
                    onChange={(e) => setViewMode(e.target.value as ViewMode)}
                    className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm"
                  >
                    <option value="month">Month</option>
                    <option value="week">Week</option>
                    <option value="day">Day</option>
                    <option value="agenda">Agenda</option>
                  </select>
                </div>
              </div>

              {/* Day Headers */}
              <div className="grid grid-cols-7 border-b">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                  <div key={day} className="px-2 py-3 text-center text-sm font-medium text-gray-500">
                    {day}
                  </div>
                ))}
              </div>

              {/* Calendar Grid */}
              <div className="grid grid-cols-7">
                {calendarDays.map((day, idx) => {
                  const dayEvents = getEventsForDay(day);
                  const isCurrentMonth = isSameMonth(day, currentDate);
                  const isSelected = selectedDate && isSameDay(day, selectedDate);
                  const hasMore = dayEvents.length > 3;

                  return (
                    <div
                      key={idx}
                      onClick={() => setSelectedDate(day)}
                      className={`min-h-[120px] p-2 border-b border-r cursor-pointer transition ${
                        isCurrentMonth ? 'bg-white' : 'bg-gray-50'
                      } ${isSelected ? 'ring-2 ring-inset ring-violet-500' : ''} hover:bg-gray-50`}
                    >
                      <div className={`text-sm font-medium mb-1 ${
                        isToday(day) 
                          ? 'w-7 h-7 bg-violet-600 text-white rounded-full flex items-center justify-center'
                          : isCurrentMonth ? 'text-gray-900' : 'text-gray-400'
                      }`}>
                        {format(day, 'd')}
                      </div>
                      <div className="space-y-1">
                        {dayEvents.slice(0, 3).map(event => (
                          <EventCard key={event.id} event={event} compact />
                        ))}
                        {hasMore && (
                          <button className="text-xs text-violet-600 hover:text-violet-700 font-medium">
                            +{dayEvents.length - 3} more
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Selected Date Events */}
            <div className="bg-white rounded-xl shadow-sm p-4">
              <h3 className="font-semibold text-gray-900 mb-3">
                {selectedDate 
                  ? format(selectedDate, 'EEEE, MMMM d')
                  : 'Select a date'
                }
              </h3>
              {selectedDate && (
                <div className="space-y-3">
                  {getEventsForDay(selectedDate).length > 0 ? (
                    getEventsForDay(selectedDate).map(event => (
                      <EventCard key={event.id} event={event} />
                    ))
                  ) : (
                    <p className="text-gray-500 text-sm text-center py-4">
                      No events scheduled
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Upcoming Events */}
            <div className="bg-white rounded-xl shadow-sm p-4">
              <h3 className="font-semibold text-gray-900 mb-3">Upcoming</h3>
              <div className="space-y-3">
                {filteredEvents
                  .filter(e => new Date(e.date) >= new Date())
                  .slice(0, 5)
                  .map(event => {
                    const config = eventTypeConfig[event.type];
                    const Icon = config.icon;
                    
                    return (
                      <div
                        key={event.id}
                        onClick={() => setSelectedEvent(event)}
                        className="flex items-start gap-3 p-2 rounded-lg hover:bg-gray-50 cursor-pointer"
                      >
                        <div className={`p-1.5 rounded ${config.bg}`}>
                          <Icon size={14} className={config.color} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">{event.title}</p>
                          <p className="text-xs text-gray-500">
                            {format(parseISO(event.date), 'MMM d')}
                            {event.time && ` at ${event.time}`}
                          </p>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>

            {/* Mini Calendar Legend */}
            <div className="bg-white rounded-xl shadow-sm p-4">
              <h3 className="font-semibold text-gray-900 mb-3">Legend</h3>
              <div className="space-y-2">
                {Object.entries(eventTypeConfig).slice(0, 6).map(([type, config]) => {
                  const Icon = config.icon;
                  return (
                    <div key={type} className="flex items-center gap-2 text-sm">
                      <div className={`p-1 rounded ${config.bg}`}>
                        <Icon size={12} className={config.color} />
                      </div>
                      <span className="text-gray-600">{config.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Event Detail Modal */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div 
            className="absolute inset-0 bg-black/50" 
            onClick={() => setSelectedEvent(null)}
          />
          <div className="relative bg-white rounded-xl shadow-xl max-w-md w-full mx-4 p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">{selectedEvent.title}</h2>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <CalendarIcon className="text-gray-400" size={18} />
                <span>{format(parseISO(selectedEvent.date), 'EEEE, MMMM d, yyyy')}</span>
              </div>
              {selectedEvent.time && (
                <div className="flex items-center gap-3">
                  <Clock className="text-gray-400" size={18} />
                  <span>{selectedEvent.time}{selectedEvent.end_time && ` - ${selectedEvent.end_time}`}</span>
                </div>
              )}
              {selectedEvent.property_name && (
                <div className="flex items-center gap-3">
                  <Building className="text-gray-400" size={18} />
                  <span>{selectedEvent.property_name}{selectedEvent.unit_number && ` - Unit ${selectedEvent.unit_number}`}</span>
                </div>
              )}
              {selectedEvent.description && (
                <p className="text-gray-600 pt-2 border-t">{selectedEvent.description}</p>
              )}
            </div>
            <div className="flex gap-3 mt-6">
              <Button variant="primary" className="flex-1">View Details</Button>
              <Button variant="secondary" onClick={() => setSelectedEvent(null)}>Close</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CalendarPage;
